// Funciones serializadas en Consultas. El listado y la emisión usan las mismas reglas.
export function consultationBilling() {
  const months = 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ');
  function iso(value) {
    const s = String(value || '').trim().toLowerCase();
    const es = s.match(/^(\d{1,2})[ /-]([a-záéíóú]+|\d{1,2})\.?[ /-](\d{4})$/);
    const n = es && (Number(es[2]) || months.indexOf(es[2].slice(0,3))+1);
    const key = es ? `${es[3]}-${String(n).padStart(2,'0')}-${es[1].padStart(2,'0')}` : s.slice(0,10);
    const date = new Date(key+'T12:00:00Z');
    return Number.isFinite(+date) && date.toISOString().slice(0,10)===key ? key : '';
  }
  function day(d = new Date()) {
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  function identities(st, payer) {
    const c=st.clinic;
    return {issuer:[c.name,[c.legalName,c.cif].filter(Boolean).join(' · '),c.address || [c.streetAddress,c.postalCode,c.city].filter(Boolean).join(' ')],
      recipient:[payer?.name,payer?.dni,formatClientAddress(payer)],footer:c.invoiceFooter};
  }
  function index(st) {
    const clients=new Map(st.clients.map(c=>[c.id,c])), pets=new Map(st.pets.map(p=>[p.id,p]));
    const invoices=new Map(), byVisit=new Map(), counts=new Map(), ids=new Set(), duplicates=new Set();
    for(const v of st.visits){if(ids.has(v.id))duplicates.add(v.id);ids.add(v.id);}
    function link(id,doc) {
      if(!id)return;
      if(!byVisit.has(id)) byVisit.set(id,new Set());
      byVisit.get(id).add(doc);
    }
    for(const doc of st.invoices) {
      invoices.set(doc.id,doc); link(doc.visitId,doc);
      link(doc.origin?.match(/^(?:Consulta \/ Visita|Hospitalización) · (.+)$/)?.[1],doc);
      for(const it of doc.items || []) link(it.visitId,doc);
    }
    for(const v of st.visits) {
      if(invoices.has(v.invoiceId)) link(v.id,invoices.get(v.invoiceId));
      for(const doc of byVisit.get(v.id)||[]) counts.set(doc,(counts.get(doc)||0)+1);
    }
    return st.visits.filter(v=>v.type!=='Gestión administrativa').map(v=>{
      const docs=byVisit.get(v.id), doc=docs?.size===1 ? [...docs][0] : null;
      const owner=clients.get(v.clientId), pet=pets.get(v.petId), payer=clients.get(v.payerClientId || doc?.payerClientId || v.clientId);
      const date=iso(v.date), monthly=!!payer?.monthlyRecapBilling;
      const issued=doc && !doc.isDraft;
      const shared=doc && (counts.get(doc)>1 || doc.items?.some(i=>i.visitId) || doc.batchId || doc.origin?.startsWith('Tareas en lote') || doc.origin?.startsWith('Consultas en Lote'));
      const source=v.concepts?.length ? v.concepts : v.billingItems?.length ? v.billingItems : v.items || [];
      const own=source.map(i=>{
        const out={desc:i.name || i.desc,qty:Number(i.qty??1),unitPrice:Number(i.unitPrice??i.pvp??i.total),iva:Number(i.iva??21)};
        if(Number(i.discountPct)>0){out.discountPct=Number(i.discountPct);if(i.discountMode)out.discountMode=i.discountMode;if(i.discountReason)out.discountReason=i.discountReason;}
        return out;
      });
      const tagged=doc?.items?.filter(i=>i.visitId===v.id) || [];
      const items=shared ? (tagged.length ? tagged : own) : doc ? doc.items || [] : own;
      const total=items.length ? calcInvoiceBreakdown(items).total : Number(v.total)||0;
      let reason='';
      if(!v.id || duplicates.has(v.id)) reason='Revisar identificador de consulta';
      else if(docs?.size>1) reason='Varios documentos vinculados';
      else if(v.invoiceId && !doc) reason='Documento no localizado';
      else if(!doc && ['Cobrada','Pagada','Parcial','Facturada','Emitida','Anulada','Pendiente'].includes(v.billingStatus)) reason='Revisar vínculo de factura';
      else if(doc?.paidAmount>0 && (shared || doc.paidAmount>total+0.005)) reason='Revisar cobro del borrador';
      else if(v.status!=='Finalizada') reason='Consulta sin finalizar';
      else if(!date || !payer || !pet) reason='Faltan datos de la consulta';
      else if(doc?.payerClientId && doc.payerClientId!==payer.id) reason='Revisar pagador del borrador';
      else if(shared && !tagged.length) reason='Revisar borrador compartido';
      else if(!items.length || total<=0 || items.some(i=>!i.desc?.trim() || !(i.qty>0) || !Number.isFinite(Number(i.unitPrice)) || ![0,10,21].includes(Number(i.iva)))) reason='Revisar conceptos';
      const kind=issued ? 'issued' : v.billingStatus==='Sin cargo' ? 'free' : reason ? 'other' : 'pending';
      return {v,doc,owner,pet,payer,date,monthly,shared,items,total,reason,kind};
    }).sort((a,b)=>b.date.localeCompare(a.date)||String(b.v.time||'').localeCompare(String(a.v.time||'')));
  }
  function emit(st, rows) {
    const api=economicDrafts(st), today=day();
    if(!Number.isSafeInteger(st.nextInvoiceSeq) || st.nextInvoiceSeq<1)throw new Error('Numeración no disponible');
    const created=[], retired=new Set();
    for(const r of rows) {
      if(r.kind!=='pending') continue;
      const {v,doc,items,pet,payer}=r;
      const id=api.nextNumber(st,{activityId:'vet',docKind:'ordinary',dateIso:today});
      // Nunca emitir otras líneas de un borrador combinado al seleccionar una mascota.
      if(r.shared) {
        doc.items=doc.items.filter(i=>i.visitId!==v.id);
        if(!doc.items.length) retired.add(doc);
      }
      const inv=doc && !r.shared ? doc : {};
      if(inv!==doc) created.push(inv);
        if(inv===doc)inv.draftRef=doc.id;
        Object.assign(inv,{id,activityId:'vet',isDraft:false,documentType:'Ordinaria',date:today,operationDate:r.date,visitId:v.id,
          origin:'Consulta / Visita · '+v.id,ownerClientId:v.clientId,payerClientId:payer.id,
          petId:v.petId,petLabel:[pet.name,pet.species].filter(Boolean).join(' · '),
          method:inv.method||'—',paidAmount:Number(inv.paidAmount)||0,items,parties:identities(st,payer)});
        inv.status=api.settlement(inv);
        v.invoiceId=id; v.billingStatus='Facturada'; v.total=r.total;
    }
    st.invoices=created.concat(st.invoices.filter(d=>!retired.has(d)));
  }
  return {index,emit,day,iso,identities};
}
