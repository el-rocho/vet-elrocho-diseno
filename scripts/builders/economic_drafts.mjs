// Se serializa en el runtime común. El origen edita; el documento conserva su cobro.
export function economicDrafts(st) {
  const docFor = record => st.invoices.find(i => i.id===record?.invoiceId);
  const sources = doc => !doc ? [] : [...st.visits,...st.sales,...(st.groomings||[])].filter(r=>r.invoiceId===doc.id);
  const isBatchDoc = doc => Boolean(doc?.batchId);
  const shared = doc => !!doc && (sources(doc).length>1 || doc.items.some(l=>l.visitId && l.visitId!==doc.visitId));
  const paid = doc => Number(doc?.paidAmount)||0;
  const stateOf = doc => doc?.isDraft ? 'Borrador' : 'Facturada';
  const settlement = doc => paid(doc)>0 ? (paid(doc)>=getInvoiceTotal(doc)-0.005?'Pagada':'Parcial') : 'Pendiente';
  const summary = doc => !doc ? '' : doc.status==='Anulada' ? 'Factura anulada' : `Cobrado: ${fmtEuro(paid(doc))} · Por cobrar: ${fmtEuro(getInvoicePending(doc))}`;
  const keyFor = id => `vetelrocho:individual:${getActiveUserStaff()?.id||'local'}:${id}`;

  function activityOf(doc, data = st) {
    if (!doc) return 'vet';
    if (['vet', 'shop', 'grooming'].includes(doc.activityId)) return doc.activityId;
    if (doc.corrects) {
      const orig = (data.invoices || []).find(i => i.id === doc.corrects);
      if (orig && orig !== doc) return activityOf(orig, data);
    }
    if (doc.groomingId || /^(FP|RP|RECP)/i.test(String(doc.id || '')) || /peluquer/i.test(String(doc.origin || ''))) return 'grooming';
    if (doc.saleId || /^(FT|RT|RECT|FS)/i.test(String(doc.id || '')) || doc.documentType === 'Simplificada' || /venta mostrador|tienda/i.test(String(doc.origin || ''))) return 'shop';
    return 'vet';
  }

  function seriesPrefix(data, { activityId = 'vet', docKind = 'ordinary', dateIso } = {}) {
    const clinic = data?.clinic || {};
    const now = new Date();
    const iso = /^\d{4}-\d{2}-\d{2}$/.test(String(dateIso || ''))
      ? dateIso
      : [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    const year = iso.slice(0, 4), month = iso.slice(5, 7);
    const periodicity = clinic.seriesPeriodicity === 'monthly' ? 'monthly' : 'annual';
    const separate = !!clinic.separateSeriesByActivity;
    const acts = Array.isArray(clinic.economicActivities) ? clinic.economicActivities : [];
    const act = acts.find(a => a.id === activityId);
    const codeMap = { vet: 'V', shop: 'T', grooming: 'P' };
    const code = codeMap[activityId] || 'V';
    let raw = '';
    if (docKind === 'quote') {
      raw = clinic.quotePrefix || ('P' + year);
    } else if (docKind === 'rectifying') {
      raw = separate ? (act?.rectifyingPrefix || ('R' + code + year)) : (clinic.rectifyingPrefix || ('R' + year));
    } else if (docKind === 'recap') {
      raw = separate ? (act?.recapPrefix || ('REC' + code + year)) : (clinic.recapPrefix || ('REC' + year));
    } else {
      raw = separate ? (act?.invoicePrefix || ('F' + code + year)) : (clinic.invoicePrefix || ('F' + year));
    }
    const clean = String(raw || 'F' + year).toUpperCase().replace(/[^A-Z0-9]/g, '');
    const stem = clean.replace(/20\d{2}(?:\d{2})?$/, '') || (docKind === 'quote' ? 'P' : 'F');
    return periodicity === 'monthly' ? `${stem}${year}${month}` : `${stem}${year}`;
  }

  function nextNumber(data, opts = {}) {
    const docKind = opts.docKind || 'ordinary';
    const prefix = seriesPrefix(data, opts);
    const list = docKind === 'quote' ? (data.quotes || []) : (data.invoices || []);
    const re = new RegExp('^' + prefix + '-?(\\d+)$', 'i');
    let maxSeq = Number(data.seriesCounters?.[prefix]) || 0;
    for (const item of list) {
      const m = re.exec(String(item.id || ''));
      if (m) maxSeq = Math.max(maxSeq, Number(m[1]) || 0);
    }
    if (docKind === 'quote' && Number.isSafeInteger(data.nextQuoteSeq)) {
      maxSeq = Math.max(maxSeq, data.nextQuoteSeq - 1);
    }
    data.seriesCounters = data.seriesCounters || {};
    let seq = maxSeq + 1, id;
    do {
      id = `${prefix}-${String(seq++).padStart(4, '0')}`;
    } while (list.some(d => d.id === id));
    data.seriesCounters[prefix] = seq - 1;
    if (docKind === 'quote') {
      data.nextQuoteSeq = Math.max(Number(data.nextQuoteSeq) || 1, seq);
    } else if (Number.isSafeInteger(data.nextInvoiceSeq)) {
      data.nextInvoiceSeq++;
    }
    return id;
  }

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
    const activityId=kind==='grooming'?'grooming':kind==='sale'?'shop':'vet';
    const isLineItems=kind!=='visit';
    if(locked(r))return docFor(r);
    let doc=docFor(r);
    const lines=isLineItems?r.items:r.concepts;
    const items=(lines||[]).map(i=>{
      const out={desc:i.name||i.desc,qty:i.qty,unitPrice:i.unitPrice??i.pvp,iva:i.iva};
      if(i.activityId) out.activityId=i.activityId;
      else if(i.kind) out.kind=i.kind;
      if(i.prodId) out.prodId=i.prodId;
      if(i.serviceId) out.serviceId=i.serviceId;
      const dp=typeof clampDiscountPct==='function'?clampDiscountPct(i.discountPct):Math.max(0,Math.min(100,Number(i.discountPct)||0));
      if(dp>0){out.discountPct=dp;if(i.discountMode)out.discountMode=i.discountMode;if(i.discountReason)out.discountReason=i.discountReason;}
      if(i.tariffId) out.tariffId=i.tariffId;
      if(i.tariffName) out.tariffName=i.tariffName;
      if(i.catalogPvp!=null) out.catalogPvp=i.catalogPvp;
      return out;
    });
    const draftCtx = { ...(doc || {}), isDraft: true, activityId, payerClientId: r.payerClientId || r.clientId, ownerClientId: r.clientId };
    const total=Number(calcInvoiceBreakdown(items, draftCtx).payableTotal.toFixed(2));
    if(total<paid(doc)-0.005)throw new Error('El total a pagar no puede ser inferior al importe ya cobrado.');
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
      doc={id,isDraft:true,activityId,method:'—',paidAmount:0,date:r.date,origin:originPrefix+r.id};
      st.invoices.unshift(doc);r.invoiceId=id;
    }
    const pet=st.pets.find(p=>p.id===r.petId);
    Object.assign(doc,{[linkField]:r.id,activityId,documentType:'Borrador',status:'Borrador',
      ownerClientId:r.clientId,payerClientId:r.payerClientId||r.clientId,petId:r.petId,
      petLabel:pet ? `${pet.name} (${pet.species})` : '—',items});
    if(isLineItems){doc.note=r.note;if(r.fromVisitId)doc.fromVisitId=r.fromVisitId;else delete doc.fromVisitId;}
    return doc;
  }
  function findLinkedSale(visit){
    if(!visit)return null;
    return (st.sales||[]).find(s=>(visit.linkedSaleId && s.id===visit.linkedSaleId) || s.fromVisitId===visit.id) || null;
  }
  function findLinkedGrooming(visit){
    if(!visit)return null;
    return (st.groomings||[]).find(g=>(visit.linkedGroomingId && g.id===visit.linkedGroomingId) || g.fromVisitId===visit.id) || null;
  }
  function ensureLinkedSale(visit){
    let s=findLinkedSale(visit);
    if(s){visit.linkedSaleId=s.id;return s;}
    if(!Array.isArray(st.sales))st.sales=[];
    if(!Number.isSafeInteger(st.nextSaleSeq))st.nextSaleSeq=90;
    const year=String(visit.date||'').match(/\b(20\d{2})\b/)?.[1] || String(new Date().getFullYear());
    let id;
    do { id=`V-${year}-${String(st.nextSaleSeq++).padStart(3,'0')}`; } while(st.sales.some(x=>x.id===id));
    s={id,date:visit.date,time:visit.time||new Date().toTimeString().slice(0,5),clientId:visit.clientId,
      payerClientId:visit.payerClientId||visit.clientId,petId:visit.petId||null,staff:'',fromVisitId:visit.id,
      status:'Borrador',invoiceId:null,items:[],note:'Desde Consulta / Visita · '+visit.id};
    st.sales.unshift(s);visit.linkedSaleId=id;
    return s;
  }
  function ensureLinkedGrooming(visit){
    let g=findLinkedGrooming(visit);
    if(g){visit.linkedGroomingId=g.id;return g;}
    if(!Array.isArray(st.groomings))st.groomings=[];
    if(!Number.isSafeInteger(st.nextGroomingSeq))st.nextGroomingSeq=47;
    const year=String(visit.date||'').match(/\b(20\d{2})\b/)?.[1] || String(new Date().getFullYear());
    let id;
    do { id=`PEL-${year}-${String(st.nextGroomingSeq++).padStart(3,'0')}`; } while(st.groomings.some(x=>x.id===id));
    g={id,date:visit.date,time:visit.time||new Date().toTimeString().slice(0,5),clientId:visit.clientId,
      payerClientId:visit.payerClientId||visit.clientId,petId:visit.petId||null,staff:'',fromVisitId:visit.id,
      status:'Borrador',invoiceId:null,items:[],note:'Desde Consulta / Visita · '+visit.id};
    st.groomings.unshift(g);visit.linkedGroomingId=id;
    return g;
  }
  function cleanupLinked(visit,kind){
    const rec=kind==='grooming'?findLinkedGrooming(visit):findLinkedSale(visit);
    if(!rec || rec.items?.length || locked(rec) || paid(docFor(rec)))return false;
    sync(rec,kind==='grooming'?'grooming':true);
    if(kind==='grooming'){
      st.groomings=(st.groomings||[]).filter(x=>x!==rec);
      if(visit.linkedGroomingId===rec.id)visit.linkedGroomingId=null;
    } else {
      st.sales=(st.sales||[]).filter(x=>x!==rec);
      if(visit.linkedSaleId===rec.id)visit.linkedSaleId=null;
    }
    return true;
  }
  function syncVisitLinks(visit){
    if(!visit)return;
    for(const [rec,mode] of [[findLinkedSale(visit),true],[findLinkedGrooming(visit),'grooming']]){
      if(!rec || locked(rec) || paid(docFor(rec)))continue;
      rec.payerClientId=visit.payerClientId||visit.clientId;
      rec.petId=visit.petId||null;
      sync(rec,mode);
    }
  }
  function visitBlocks(visit){
    if(!visit)return [];
    const out=[];
    const sale=findLinkedSale(visit), gr=findLinkedGrooming(visit);
    const vDoc=docFor(visit);
    if((visit.concepts||[]).length || vDoc || (!sale && !gr)){
      const items=visit.concepts||[];
      out.push({activityId:'vet',kind:'visit',record:visit,doc:vDoc,items,locked:locked(visit),shared:shared(vDoc),
        canIssue:canIssue(vDoc),paid:paid(vDoc),total:vDoc?getInvoiceTotal(vDoc):calcInvoiceBreakdown(items,{isDraft:true,activityId:'vet',payerClientId:visit.payerClientId||visit.clientId}).payableTotal,
        pending:vDoc?getInvoicePending(vDoc):0});
    }
    if(sale){
      const sDoc=docFor(sale), items=sale.items||[];
      out.push({activityId:'shop',kind:'sale',record:sale,doc:sDoc,items,locked:locked(sale),shared:shared(sDoc),
        canIssue:canIssue(sDoc),paid:paid(sDoc),total:sDoc?getInvoiceTotal(sDoc):calcInvoiceBreakdown(items,{isDraft:true,activityId:'shop',payerClientId:sale.payerClientId||sale.clientId}).payableTotal,
        pending:sDoc?getInvoicePending(sDoc):0});
    }
    if(gr){
      const gDoc=docFor(gr), items=gr.items||[];
      out.push({activityId:'grooming',kind:'grooming',record:gr,doc:gDoc,items,locked:locked(gr),shared:shared(gDoc),
        canIssue:canIssue(gDoc),paid:paid(gDoc),total:gDoc?getInvoiceTotal(gDoc):calcInvoiceBreakdown(items,{isDraft:true,activityId:'grooming',payerClientId:gr.payerClientId||gr.clientId}).payableTotal,
        pending:gDoc?getInvoicePending(gDoc):0});
    }
    return out;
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
        if(Number(it.discountPct)>0){common.discountPct=it.discountPct;if(it.discountMode)common.discountMode=it.discountMode;if(it.discountReason)common.discountReason=it.discountReason;}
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
        if(d.isDraft && !shared(d)){d.status='Borrador';d.groomingId=r.id;d.activityId='grooming';r.payerClientId=d.payerClientId||r.clientId;}
      }
      st._groomingDraftsV1=true;changed=true;
    }
    if(!st._invoiceActivitiesV1){
      for(const inv of (st.invoices||[])){
        if(!inv.activityId) inv.activityId=activityOf(inv,st);
      }
      st._invoiceActivitiesV1=true;changed=true;
    }
    if(!st._splitLegacyDraft1V1){
      const legacy=st.invoices.find(d=>d.id==='draft-1' && d.isDraft && !paid(d) && !d.batchId);
      if(legacy){
        const linkedVisits=st.visits.filter(v=>v.invoiceId==='draft-1' || (legacy.items||[]).some(it=>it.visitId===v.id));
        const migratedIds=new Set();
        for(const v of linkedVisits){
          const ownItems=(legacy.items||[]).filter(it=>it.visitId===v.id);
          if(!(v.concepts||[]).length && ownItems.length){
            v.concepts=ownItems.map((it,i)=>({id:v.id+'-'+i,kind:'Servicio',name:it.desc||it.name,qty:it.qty,unitPrice:it.unitPrice??it.pvp,iva:it.iva}));
          }
          if(v.invoiceId==='draft-1') v.invoiceId=null;
          if((v.concepts||[]).length && v.billingStatus==='Borrador'){
            sync(v,false);
            migratedIds.add(v.id);
          }
        }
        legacy.items=(legacy.items||[]).filter(it=>!it.visitId || !migratedIds.has(it.visitId));
        if(!legacy.items.length){
          st.invoices=st.invoices.filter(d=>d!==legacy);
        }
        for(const b of (st.batchHistory||[])){
          if(b.invoiceId==='draft-1' || (Array.isArray(b.invoiceIds) && b.invoiceIds.includes('draft-1'))){
            const newIds=(b.visitIds||[]).map(vid=>st.visits.find(v=>v.id===vid)?.invoiceId).filter(Boolean);
            const unique=[...new Set(newIds)];
            if(unique.length){
              b.invoiceId=unique[0];
              b.invoiceIds=unique;
            }
          }
        }
      }
      st._splitLegacyDraft1V1=true;changed=true;
    }
    return changed;
  }
  function canIssue(doc){
    if(!doc?.isDraft || !doc.items.length || getInvoiceTotal(doc)<=0 || paid(doc)>getInvoiceTotal(doc)+0.005)return false;
    return (!shared(doc) || isBatchDoc(doc)) && !st.visits.some(v=>v.invoiceId===doc.id && v.status!=='Finalizada');
  }
  function number(data,doc,operationDate,opts={}){
    const today=new Date(),date=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
    if(!Number.isSafeInteger(data.nextInvoiceSeq))throw new Error('Numeración no disponible');
    const previous=doc.id;
    const actId=opts.activityId||activityOf(doc,data);
    doc.activityId=actId;
    if(typeof snapshotInvoiceIrpf==='function') snapshotInvoiceIrpf(doc,data);
    const id=nextNumber(data,{activityId:actId,docKind:opts.docKind||'ordinary',dateIso:date});
    Object.assign(doc,{id,date,operationDate:operationDate||doc.operationDate||doc.date,activityId:actId,isDraft:false,
      documentType:opts.documentType||'Ordinaria',status:settlement(doc),draftRef:previous});
    for(const v of data.visits)if(v.invoiceId===previous){v.invoiceId=id;v.billingStatus='Facturada';}
    for(const s of data.sales)if(s.invoiceId===previous){s.invoiceId=id;s.status='Facturada';}
    for(const g of (data.groomings||[]))if(g.invoiceId===previous){g.invoiceId=id;g.status='Facturada';}
    for(const b of (data.batchHistory||[])){
      if(b.invoiceId===previous) b.invoiceId=id;
      if(Array.isArray(b.invoiceIds)) b.invoiceIds=b.invoiceIds.map(x=>x===previous?id:x);
    }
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
  function issueMany(docs,done){
    const ready=(docs||[]).filter(d=>canIssue(d));
    if(!ready.length||!fresh())return;
    const monthlyPayers=[];
    const seen=new Set();
    for(const d of ready){
      const p=getClientById(d.payerClientId);
      if(p?.monthlyRecapBilling && !seen.has(p.id) && sessionStorage.getItem(keyFor(p.id))!=='yes'){
        seen.add(p.id);monthlyPayers.push(p);
      }
    }
    function commit(remember){
      const valid=ready.filter(d=>canIssue(d));
      if(!valid.length||!fresh())return;
      for(const d of valid)number(st,d);
      saveState(st);
      if(remember)for(const p of monthlyPayers)sessionStorage.setItem(keyFor(p.id),'yes');
      done(valid);
    }
    if(!monthlyPayers.length)return commit(false);
    const modal=document.createElement('dialog');modal.className='m-auto p-6 rounded-lg shadow-xl max-w-md text-body-md';
    const names=monthlyPayers.map(p=>escHtml(p.name)).join(', ');
    modal.innerHTML=`<h2 class="text-title-lg">Facturación recapitulativa mensual</h2><p class="my-3">${names} · Si facturas ahora (${ready.length} ${ready.length===1?'documento':'documentos'}), ${ready.length===1?'este trabajo quedará':'estos trabajos quedarán'} fuera de la recapitulativa.</p><label><input type="checkbox"> No avisar para ${monthlyPayers.length===1?'este cliente':'estos clientes'} durante esta sesión</label><div class="mt-5 flex justify-end gap-4"><button autofocus>Cancelar</button><button class="rounded px-3 py-2 bg-light-primary text-white">Facturar individualmente</button></div>`;
    const [cancel,accept]=modal.querySelectorAll('button');cancel.onclick=()=>modal.close();accept.onclick=()=>{modal.close();commit(modal.querySelector('input').checked);};
    modal.onclose=()=>modal.remove();document.body.append(modal);modal.showModal();
  }
  function checkout(doc,done){
    if(!doc||(doc.isDraft&&shared(doc)&&!isBatchDoc(doc))||!getInvoicePending(doc)||!fresh())return;
    openCheckoutModal({payerClientId:doc.payerClientId,ownerClientId:doc.ownerClientId,petId:doc.petId,petName:doc.petLabel,
      currentDocId:doc.id,currentDocLabel:doc.origin,currentAmount:getInvoicePending(doc),onConfirmed:done});
  }
  function checkoutMany(docs,opts,done){
    const payable=(docs||[]).filter(d=>d&&!(d.isDraft&&shared(d)&&!isBatchDoc(d))&&getInvoicePending(d)>0.005);
    if(!payable.length||!fresh())return;
    const first=payable[0];
    openCheckoutModal({
      payerClientId:opts?.payerClientId||first.payerClientId,
      ownerClientId:opts?.ownerClientId||first.ownerClientId,
      petId:opts?.petId||first.petId,
      petName:opts?.petName||first.petLabel,
      currentDocs:payable.map(d=>({id:d.id,label:d.origin||d.id,activityId:activityOf(d,st),amount:getInvoicePending(d),date:d.date})),
      detectTodayDrafts:opts?.detectTodayDrafts!==false,
      referenceDate:opts?.referenceDate||first.date,
      onConfirmed:done,
    });
  }
  return {docFor,sources,isBatchDoc,shared,locked,paid,summary,stateOf,settlement,activityOf,seriesPrefix,nextNumber,number,sync,migrate,canIssue,issue,issueMany,checkout,checkoutMany,findLinkedSale,findLinkedGrooming,ensureLinkedSale,ensureLinkedGrooming,cleanupLinked,syncVisitLinks,visitBlocks,fresh,keyFor};
}
