// Adaptador para el listado común de Peluquería. Nunca atribuir cobros de consultas o ventas a peluquería.
export function groomingBilling(){
  const base=consultationBilling();
  function index(st){
    const api=economicDrafts(st), clients=new Map(st.clients.map(c=>[c.id,c])), pets=new Map(st.pets.map(p=>[p.id,p]));
    clients.set('walkin',getClientById('walkin'));
    return (st.groomings||[]).map(v=>{
      const owner=clients.get(v.clientId), pet=pets.get(v.petId), items=v.items||[], total=calcInvoiceBreakdown(items).total;
      const doc=api.docFor(v), payer=clients.get(v.payerClientId||v.clientId), date=base.iso(v.date);
      const conflict=st.invoices.some(d=>d!==doc&&(d.groomingId===v.id||d.origin==='Peluquería · '+v.id||d.id===v.invoiceId));
      const valid=doc && payer && !conflict && !api.shared(doc) && !doc.visitId && !doc.saleId &&
        (!doc.groomingId||doc.groomingId===v.id) && (doc.groomingId===v.id||doc.origin==='Peluquería · '+v.id) &&
        doc.payerClientId===payer.id && Math.abs(getInvoiceTotal(doc)-total)<.005;
      const empty=!items.length&&!doc&&!conflict&&!api.locked(v);
      const kind=valid&&!doc.isDraft?'issued':valid&&date&&api.canIssue(doc)?'pending':empty?'empty':'other';
      const payment=!valid?'':doc.status==='Anulada'?'Anulada':api.settlement(doc);
      return {v,pet,owner,payer,items,total,date,kind,doc:valid?doc:null,payment,monthly:!!payer?.monthlyRecapBilling,
        unsafe:!valid&&!empty,search:[v.id,v.date,v.staff,owner?.name,payer?.name,pet?.name,v.note,v.invoiceId,...items.map(i=>i.name)].join(' ')};
    }).sort((a,b)=>b.date.localeCompare(a.date)||String(b.v.time||'').localeCompare(a.v.time||''));
  }
  function emit(st,rows){
    const api=economicDrafts(st), today=base.day();
    for(const r of rows){
      if(!api.canIssue(r.doc)||!Number.isSafeInteger(st.nextInvoiceSeq))throw new Error('Revisar borrador');
      const previous=r.doc.id;
      const id=api.nextNumber(st,{activityId:'grooming',docKind:'ordinary',dateIso:today});
      Object.assign(r.doc,{id,activityId:'grooming',date:today,operationDate:r.date,isDraft:false,documentType:'Ordinaria',status:api.settlement(r.doc),draftRef:previous,parties:base.identities(st,r.payer)});
      r.v.invoiceId=id;r.v.status='Facturada';
    }
  }
  return {...base,index,emit};
}

export function groomingRow(r,selected,action){
  const {v,owner,payer,pet,items,date,doc,payment,monthly,kind}=r,esc=escHtml;
  const services=items.map(i=>`${i.qty}× ${i.name}`).join(', ')||'Sin servicios';
  const status={issued:'Facturada',pending:'Borrador',empty:'Sin servicios',other:'Revisar'}[kind];
  const detail=kind==='issued'?doc.id:kind==='other'?'Comprobar vínculo':doc?.paidAmount?'Cobrado: '+fmtEuro(doc.paidAmount):'';
  const pay=doc&&getInvoicePending(doc)?action('pay','Cobrar · '+v.id,'payments'):'';
  const buttons=kind==='pending'?action('issue','Facturar · '+v.id,'receipt_long'):kind==='issued'?action('view','Ver factura '+doc.id,'visibility')+action('download','Descargar PDF '+doc.id,'download'):'';
  const client=owner&&owner.id!=='walkin'?`<a class="block truncate" href="../clientes/Clientes.html?clientId=${encodeURIComponent(owner.id)}" title="${esc(owner.name)}">${esc(owner.name)}</a>`:esc(owner?.name||'Sin cliente');
  const petLabel=[pet?[pet.name,pet.species].filter(Boolean).join(' · '):'Sin mascota asociada',v.staff||''].filter(Boolean).join(' · ');
  const fromVisitBadge=v.fromVisitId?`<a href="../consulta-visita/ConsultaVisita.html?visitId=${encodeURIComponent(v.fromVisitId)}&tab=billing" class="monthly" title="Creada desde Consulta / Visita ${esc(v.fromVisitId)}"><span class="material-symbols-outlined">stethoscope</span> Desde Consulta ${esc(v.fromVisitId)}</a>`:'';
  return `<article data-grooming-id="${esc(v.id)}" class="visit-row hover:bg-light-surface-container-low">
    <input type="checkbox" aria-label="Seleccionar ${esc(v.id)}" ${selected?'checked':''}>
    <div class="date">${esc(formatIsoDateEs(date)||v.date||'Sin fecha')}<small>${esc(v.time||'')}</small></div>
    <div><button class="text-left text-light-primary font-medium hover:underline block w-full" data-sid="${esc(v.id)}"><span>${esc(v.id)}</span><small class="truncate" title="${esc(services)}">${esc(services)}</small><small class="truncate">${esc(petLabel)}</small></button>${fromVisitBadge}</div>
    <div>${client}${payer&&payer.id!==v.clientId?`<small class="truncate" title="${esc(payer.name)}">Paga: ${esc(payer.name)}</small>`:''}${monthly?'<span class="monthly"><span class="material-symbols-outlined">calendar_month</span> Mensual</span>':''}</div>
    <div class="clinical">${payment?`<span class="text-label-sm rounded px-1.5 py-0.5 ${badgeClassFor(payment)}">${payment}</span>`:'—'}</div>
    <span class="price">${fmtEuro(r.total)}</span>
    <div class="bill ${kind}">${status}<small class="font-normal">${esc(detail)}</small></div>
    <div class="actions flex justify-end gap-1">${pay}${buttons}</div>
  </article>`;
}
