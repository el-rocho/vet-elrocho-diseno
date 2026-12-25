// Vista previa y descarga usan el mismo PDF; carga diferida como en el dossier de Gastos.
export function consultationPdf(billing, notice) {
  const dialog=document.getElementById('pdf-dialog'), frame=dialog.querySelector('iframe');
  const pending=new Map();
  function load(key,path) {
    if(window[key]) return Promise.resolve();
    if(!pending.has(key)) pending.set(key,new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://cdn.jsdelivr.net/npm/'+path;
      script.onload=resolve; script.onerror=reject; document.head.append(script);
    }).finally(()=>pending.delete(key)));
    return pending.get(key);
  }
  function docHeading(inv) {
    if(inv.isQuote) return 'PRESUPUESTO';
    if(inv.isDraft) return 'BORRADOR';
    const map={Simplificada:'FACTURA SIMPLIFICADA',Recapitulativa:'FACTURA RECAPITULATIVA',Rectificativa:'FACTURA RECTIFICATIVA'};
    return map[inv.documentType] || 'FACTURA';
  }
  function activityLabel(inv) {
    const id = inv.activityId || (typeof drafts?.activityOf==='function' ? drafts.activityOf(inv) : 'vet');
    return id==='shop' ? 'Tienda de mascotas' : id==='grooming' ? 'Peluquería de mascotas' : 'Veterinaria';
  }
  function pdf(inv) {
    const doc=new jspdf.jsPDF({unit:'mm',format:'a4'});
    const headingTitle=docHeading(inv);
    doc.setProperties({title:headingTitle+' '+inv.id});
    const parties=inv.parties || billing.identities(state,getClientById(inv.payerClientId));
    const date=d=>formatIsoDateEs(billing.iso(d)) || d || '—';
    let y;
    function start() {
      doc.setFillColor(22,67,113).rect(0,0,210,25,'F');
      doc.setFont('helvetica','bold').setFontSize(14).setTextColor(255).text(headingTitle,15,16).text(inv.isDraft?'Sin numerar':String(inv.id),195,16,{align:'right'});
      doc.setFont('helvetica','normal').setFontSize(10).setTextColor(40,54,75); y=34;
    }
    function space(h) { if(y+h>275){doc.addPage();start();} }
    function text(value,x=15,width=179) {
      for(const part of doc.splitTextToSize(String(value||''),width)){space(5);doc.text(part,x,y);y+=5;}
    }
    function fields(values){
      doc.text(values[0],15,y);
      values.slice(1).forEach((value,i)=>doc.text(String(value),[104,130,149,166,195][i],y,{align:'right'})); y+=6;
    }
    function heading(){doc.setFillColor(235,242,250).rect(12,y-5,186,8,'F');fields(['Concepto','Ud.','Bruto','Dto.','IVA','Importe']);y+=3;}
    start();
    if(inv.isQuote){
      text('Fecha de emisión: '+date(inv.date)+'     /     Válido hasta: '+date(inv.validUntil)+'     /     Estado: '+(inv.status||'Borrador'));
    } else if(inv.isDraft){
      text('Fecha del borrador: '+date(inv.date)+'     /     Actividad: '+activityLabel(inv));
      doc.setFont('helvetica','bold');text('Documento en borrador sin numeración ni validez fiscal.');doc.setFont('helvetica','normal');
    } else {
      const recap=inv.documentType==='Recapitulativa';
      text('Expedición: '+date(inv.date)+(recap?'     /     Recapitulativa mensual':'     /     Operación: '+date(inv.operationDate||inv.date))+'     /     Actividad: '+activityLabel(inv));
      if(inv.documentType==='Rectificativa' && inv.corrects){
        text('Rectifica a la factura: '+inv.corrects+(inv.rectificationReason?' · Motivo: '+inv.rectificationReason:''));
      }
      if(inv.status==='Anulada'){doc.setFont('helvetica','bold');text('FACTURA ANULADA');doc.setFont('helvetica','normal');}
    }
    y+=3;
    for(const [label,lines] of [['Emisor',parties.issuer],['Destinatario',parties.recipient]]) {
      doc.setFont('helvetica','bold'); text(label); doc.setFont('helvetica','normal');
      lines.filter(Boolean).forEach(line=>text(line)); y+=3;
    }
    text('Paciente: '+(inv.petLabel || '—'));
    const appliedTariffs = typeof getInvoiceAppliedTariffNames === 'function' ? getInvoiceAppliedTariffNames(inv) : [];
    if (appliedTariffs.length) {
      doc.setFont('helvetica', 'bold');
      text('Tarifa aplicada: ' + appliedTariffs.join(', '));
      doc.setFont('helvetica', 'normal');
    }
    y+=5;heading();
    for(const it of (inv.items||[])) {
      const desc=doc.splitTextToSize(String(it.desc || it.name || '—'),82);
      const p=typeof calcLinePricing==='function'?calcLinePricing(it):{qty:Number(it.qty||1),unitBase:(Number(it.unitPrice??it.pvp??it.total)||0)/(1+(Number(it.iva??21))/100),iva:Number(it.iva??21),hasDiscount:false,discountPct:0,netBase:(Number(it.qty||1)*(Number(it.unitPrice??it.pvp??it.total)||0))/(1+(Number(it.iva??21))/100)};
      const dtoTxt=p.hasDiscount?('-'+fmtDiscountPct(p.discountPct)):'—';
      if(y+Math.min(desc.length*6+4,219)>275){doc.addPage();start();heading();}
      fields([desc.shift()||'',p.qty,fmtEuro(p.unitBase),dtoTxt,p.iva+' %',fmtEuro(p.netBase)]);
      for(const line of desc){space(6);doc.text(line,15,y);y+=6;}y+=1;
    }
    space(56);y+=4;
    const br=calcInvoiceBreakdown(inv.items, inv);
    const fmtPct = r => typeof fmtTaxRate==='function' ? fmtTaxRate(r) : String(r);
    if(Math.abs(br.discountBase||0)>0.005){
      text(`Importe bruto (sin IVA): ${fmtEuro(br.grossBase)}`,90,105);
      text(`Descuentos aplicados (sobre bruto): ${fmtEuro(-br.discountBase)}`,90,105);
    }
    for(const b of (br.vatBuckets || [])){
      if(Math.abs(b.base)<=0.0005 && Math.abs(b.vat)<=0.0005) continue;
      if(b.rate===0) text(`Base exenta (0 %): ${fmtEuro(b.base)}`,90,105);
      else text(`Base ${fmtPct(b.rate)} %: ${fmtEuro(b.base)}     /     IVA ${fmtPct(b.rate)} %: ${fmtEuro(b.vat)}`,90,105);
    }
    if(br.irpfApplies && Math.abs(br.irpfAmount)>0.004){
      text(`Total factura (IVA incl.): ${fmtEuro(br.total)}`,90,105);
      const baseNote = Math.abs(br.irpfBase - br.base) > 0.01 ? ` s/ ${fmtEuro(br.irpfBase)}` : '';
      text(`Retención IRPF (-${fmtPct(br.irpfRate)} %${baseNote}): ${fmtEuro(-br.irpfAmount)}`,90,105);
      y+=5; doc.setFont('helvetica','bold').setFontSize(13).text((inv.isQuote?'Total estimado a pagar   ':'Total a pagar   ')+fmtEuro(br.payableTotal),195,y,{align:'right'});
    } else {
      y+=5; doc.setFont('helvetica','bold').setFontSize(13).text((inv.isQuote?'Total estimado   ':'Total   ')+fmtEuro(br.total),195,y,{align:'right'});
    }
    y+=6; doc.setFont('helvetica','normal').setFontSize(9).setTextColor(65,78,92);
    if(!inv.isQuote && inv.status!=='Anulada'){
      const pendingAmt=getInvoicePending(inv);
      text(`Cobrado: ${fmtEuro(Number(inv.paidAmount)||0)}     /     Pendiente: ${fmtEuro(pendingAmt)}`+(inv.method&&inv.method!=='—'?'     /     Medio: '+inv.method:''));
      if(pendingAmt>0 && state.clinic?.iban) text('Transferencia bancaria (IBAN): '+state.clinic.iban);
    }
    if(inv.notes) text('Observaciones: '+inv.notes);
    y+=6;doc.setFont('helvetica','normal').setTextColor(95).setFontSize(8);text(parties.footer);
    const count=doc.getNumberOfPages();
    for(let i=1;i<=count;i++){doc.setPage(i);doc.setFontSize(8).text(`${inv.isDraft?'Borrador':inv.id}   ·   ${i} / ${count}`,195,287,{align:'right'});}
    return doc.output('blob');
  }
  function save(blob,name) {
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  const name=inv=>(inv.isDraft?'Borrador_'+inv.id:inv.id).replace(/[^\w.-]/g,'_')+'.pdf';
  dialog.querySelector('#close-pdf').onclick=()=>dialog.close();
  dialog.onclose=()=>{URL.revokeObjectURL(frame.src);frame.removeAttribute('src');};
  let busy=false;
  return async function show(invoices,preview=false,opts={}) {
    const allowDraft=!!opts.allowDraft;
    const docs=[...new Map(invoices.filter(i=>i && (allowDraft || i.isQuote || !i.isDraft)).map(i=>[i.id,i])).values()];
    if(!docs.length || busy) return;
    busy=true;
    try {
      notice('Preparando PDF…');
      await Promise.all([load('jspdf','jspdf@3.0.4/dist/jspdf.umd.min.js'),docs.length>1 && load('JSZip','jszip@3.10.1/dist/jszip.min.js')]);
      if(docs.length===1){
        const inv=docs[0], blob=pdf(inv);
        if(preview){
          const headingEl=dialog.querySelector('#pdf-title, h1, h2');
          if(headingEl) headingEl.textContent=(inv.isQuote?'Presupuesto ':inv.isDraft?'Borrador · ':'Factura ')+inv.id;
          dialog.querySelector('#save-pdf').onclick=()=>save(blob,name(inv));
          frame.src=URL.createObjectURL(blob);dialog.showModal();
        }else save(blob,name(inv));
      }else{
        const zip=new JSZip();
        for(const [i,inv] of docs.entries()){
          zip.file(name(inv),await pdf(inv).arrayBuffer());
          if(i%20===0){notice(`Preparando ${i+1} de ${docs.length}…`);await new Promise(r=>setTimeout(r,0));}
        }
        save(await zip.generateAsync({type:'blob'}),'Facturas-'+billing.day()+'.zip');
      }
      notice('');
    } catch {notice('No se pudo preparar el PDF. Comprueba la conexión e inténtalo de nuevo.');}
    finally {busy=false;}
  };
}
