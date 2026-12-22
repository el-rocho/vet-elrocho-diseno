// Se serializa en el runtime común. El origen edita; el documento conserva su cobro.
export function economicDrafts(st) {
  const docFor = record => st.invoices.find(i => i.id===record?.invoiceId);
  const sources = doc => !doc ? [] : [...st.visits,...st.sales,...(st.groomings||[])].filter(r=>r.invoiceId===doc.id);
  const shared = doc => !!doc && (sources(doc).length>1 || doc.items.some(l=>l.visitId && l.visitId!==doc.visitId));
  const paid = doc => Number(doc?.paidAmount)||0;
  const stateOf = doc => doc?.isDraft ? 'Borrador' : 'Facturada';
  const settlement = doc => paid(doc)>0 ? (paid(doc)>=getInvoiceTotal(doc)-0.005?'Pagada':'Parcial') : 'Pendiente';
  const summary = doc => !doc ? '' : doc.status==='Anulada' ? 'Factura anulada' : `Cobrado: ${fmtEuro(paid(doc))} · Por cobrar: ${fmtEuro(getInvoicePending(doc))}`;
  const keyFor = id => `vetelrocho:individual:${getActiveUserStaff()?.id||'local'}:${id}`;
  function fresh(){
    const stored=JSON.parse(localStorage.getItem(STORAGE_KEY));
    if(stored && ['invoices','sales','groomings','products','medications','nextInvoiceSeq','nextSaleSeq','nextGroomingSeq'].every(k=>JSON.stringify(stored[k])===JSON.stringify(st[k])))return true;
    window.showGlobalToast?.('Los datos han cambiado en otra pestaña. Recarga antes de continuar.');return false;
  }
  function locked(r){
    const doc=docFor(r);
    if(doc) return !doc.isDraft || shared(doc);
    return !!r.invoiceId || r.status==='Facturada' || ['Facturada','Pagada','Cobrada','Parcial','Pendiente','Sin cargo','Anulada'].includes(r.billingStatus);
  }
  function sync(r, mode=false){
    const kind=mode==='grooming'?'grooming':mode?'sale':'visit';
    const isLineItems=kind!=='visit';
    if(locked(r))return docFor(r);
    let doc=docFor(r);
    const lines=isLineItems?r.items:r.concepts;
    const items=(lines||[]).map(i=>({desc:i.name||i.desc,qty:i.qty,unitPrice:i.unitPrice??i.pvp,iva:i.iva}));
    const total=Number(calcInvoiceBreakdown(items).total.toFixed(2));
    if(total<paid(doc))throw new Error('El total no puede ser inferior al importe ya cobrado.');
    if(!isLineItems){r.billingStatus='Borrador';r.total=total;}
    if(!items.length){
      if(doc)st.invoices.splice(st.invoices.indexOf(doc),1);
      r.invoiceId=null;return null;
    }
    const originPrefix=kind==='grooming'?'Peluquería · ':kind==='sale'?'Venta mostrador · ':'Consulta / Visita · ';
    const linkField=kind==='grooming'?'groomingId':kind==='sale'?'saleId':'visitId';
    if(!doc){
      const prefix='draft-'+(kind==='grooming'?'grooming-':kind==='sale'?'sale-':'visit-')+r.id;
      let id=prefix, n=1;while(st.invoices.some(x=>x.id===id))id=prefix+'-'+n++;
      doc={id,isDraft:true,method:'—',paidAmount:0,date:r.date,origin:originPrefix+r.id};
      st.invoices.unshift(doc);r.invoiceId=id;
    }
    const pet=st.pets.find(p=>p.id===r.petId);
    Object.assign(doc,{[linkField]:r.id,documentType:'Borrador',status:'Borrador',
      ownerClientId:r.clientId,payerClientId:r.payerClientId||r.clientId,petId:r.petId,
      petLabel:pet ? `${pet.name} (${pet.species})` : '—',items});
    if(isLineItems)doc.note=r.note;
    return doc;
  }
  function migrate(){
    let changed=false;
    if(!st._economicDraftsV1){
    // Los borradores anteriores pudieron editarse en Facturación. Recuperar sus líneas antes de editar el origen.
    const doc=st.invoices.find(d=>d.id==='draft-1' && d.isDraft && !paid(d));
    const sale=st.sales.find(s=>s.id==='V-2026-087' && s.invoiceId===doc?.id && s.status==='Borrador');
    // La semilla antigua agrupaba material de mostrador y tres consultas en un único borrador.
    if(doc && sale && shared(doc) && doc.items.filter(l=>!l.visitId).length===1){
      const material=doc.items.find(l=>!l.visitId);
      if(material.desc==='Gasas estériles + vendas cohesivas (botiquín)' && Math.abs(calcInvoiceBreakdown(sale.items).total-material.unitPrice)<0.005){
        doc.items=doc.items.filter(l=>l!==material);sale.invoiceId=null;
      }
    }
    for(const sale of [false,true])for(const r of sale?st.sales:st.visits){
      if(!sale && (r.type==='Gestión administrativa'||r.billingStatus==='Sin cargo'))continue;
      const link=sale?'saleId':'visitId';
      const candidates=st.invoices.filter(d=>d.id===r.invoiceId || d[link]===r.id || d.origin===(sale?'Venta mostrador · ':'Consulta / Visita · ')+r.id);
      if(candidates.length>1)continue;
      const d=candidates[0];
      if(!d){
        if(!r.invoiceId && (sale?r.status==='Borrador':r.billingStatus==='Borrador') && (sale?r.items:r.concepts)?.length)sync(r,sale);
        continue;
      }
      r.invoiceId=d.id;r[sale?'status':'billingStatus']=stateOf(d);
      if(!d.isDraft)continue;
      d.status='Borrador';
      if(shared(d))continue;
      d[link]=r.id;r.payerClientId=d.payerClientId||r.clientId;
      const prev=(sale?r.items:r.concepts)||[];
      const restored=d.items.map((it,i)=>{
        const name=it.desc||it.name;
        const match=prev.find(l=>l.name===name);
        const common={name,qty:it.qty,iva:it.iva};
        return sale?{...match,...common,pvp:it.unitPrice??it.pvp}:{id:r.id+'-'+i,kind:'Servicio',...match,...common,unitPrice:it.unitPrice??it.pvp};
      });
      if(sale)r.items=restored;
      else {r.concepts=restored;r.total=Number(getInvoiceTotal(d).toFixed(2));}
    }
    st._economicDraftsV1=true;changed=true;
    }
    if(!st._groomingDraftsV1){
      for(const r of (st.groomings||[])){
        const candidates=st.invoices.filter(d=>d.id===r.invoiceId || d.groomingId===r.id || d.origin==='Peluquería · '+r.id);
        if(candidates.length>1)continue;
        const d=candidates[0];
        if(!d){
          if(!r.invoiceId && r.status==='Borrador' && r.items?.length)sync(r,'grooming');
          continue;
        }
        r.invoiceId=d.id;r.status=stateOf(d);
        if(d.isDraft && !shared(d)){d.status='Borrador';d.groomingId=r.id;r.payerClientId=d.payerClientId||r.clientId;}
      }
      st._groomingDraftsV1=true;changed=true;
    }
    return changed;
  }
  function canIssue(doc){
    if(!doc?.isDraft || !doc.items.length || getInvoiceTotal(doc)<=0 || paid(doc)>getInvoiceTotal(doc)+0.005)return false;
    return !shared(doc) && !st.visits.some(v=>v.invoiceId===doc.id && v.status!=='Finalizada');
  }
  function number(data,doc,operationDate){
    const today=new Date(),date=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
    if(!Number.isSafeInteger(data.nextInvoiceSeq))throw new Error('Numeración no disponible');
    const previous=doc.id;
    let id;do{id='F-'+date.slice(0,4)+'-'+data.nextInvoiceSeq++;}while(data.invoices.some(d=>d.id===id));
    Object.assign(doc,{id,date,operationDate:operationDate||doc.operationDate||doc.date,isDraft:false,documentType:'Ordinaria',status:settlement(doc),draftRef:previous});
    for(const v of data.visits)if(v.invoiceId===previous){v.invoiceId=id;v.billingStatus='Facturada';}
    for(const s of data.sales)if(s.invoiceId===previous){s.invoiceId=id;s.status='Facturada';}
    for(const g of (data.groomings||[]))if(g.invoiceId===previous){g.invoiceId=id;g.status='Facturada';}
    return id;
  }
  function issue(doc,done){
    if(!canIssue(doc)||!fresh())return;
    const payer=getClientById(doc.payerClientId);
    function commit(remember){
      if(!canIssue(doc)||!fresh())return;
      number(st,doc);saveState(st);
      if(remember)sessionStorage.setItem(keyFor(payer.id),'yes');done(doc);
    }
    if(!payer.monthlyRecapBilling || sessionStorage.getItem(keyFor(payer.id))==='yes')return commit(false);
    const modal=document.createElement('dialog');modal.className='m-auto p-6 rounded-lg shadow-xl max-w-md text-body-md';
    modal.innerHTML=`<h2 class="text-title-lg">Facturación recapitulativa mensual</h2><p class="my-3">${escHtml(payer.name)} · Si facturas ahora, este trabajo quedará fuera de la recapitulativa.</p><label><input type="checkbox"> No avisar para este cliente durante esta sesión</label><div class="mt-5 flex justify-end gap-4"><button autofocus>Cancelar</button><button class="rounded px-3 py-2 bg-light-primary text-white">Facturar individualmente</button></div>`;
    const [cancel,accept]=modal.querySelectorAll('button');cancel.onclick=()=>modal.close();accept.onclick=()=>{modal.close();commit(modal.querySelector('input').checked);};
    modal.onclose=()=>modal.remove();document.body.append(modal);modal.showModal();
  }
  function checkout(doc,done){
    if(!doc||(doc.isDraft&&shared(doc))||!getInvoicePending(doc)||!fresh())return;
    openCheckoutModal({payerClientId:doc.payerClientId,ownerClientId:doc.ownerClientId,petName:doc.petLabel,
      currentDocId:doc.id,currentDocLabel:doc.origin,currentAmount:getInvoicePending(doc),onConfirmed:done});
  }
  return {docFor,sources,shared,locked,paid,summary,stateOf,settlement,sync,migrate,canIssue,issue,checkout,fresh,keyFor};
}
