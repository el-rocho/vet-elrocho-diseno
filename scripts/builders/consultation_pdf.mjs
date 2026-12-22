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
  function pdf(inv) {
    const doc=new jspdf.jsPDF({unit:'mm',format:'a4'});
    doc.setProperties({title:'Factura '+inv.id});
    const parties=inv.parties || billing.identities(state,getClientById(inv.payerClientId));
    const date=d=>formatIsoDateEs(billing.iso(d)) || d || '—';
    let y;
    function start() {
      doc.setFillColor(22,67,113).rect(0,0,210,25,'F');
      doc.setFont('helvetica','bold').setFontSize(15).setTextColor(255).text('FACTURA',15,16).text(inv.id,195,16,{align:'right'});
      doc.setFont('helvetica','normal').setFontSize(10).setTextColor(40,54,75); y=36;
    }
    function space(h) { if(y+h>275){doc.addPage();start();} }
    function text(value,x=15,width=179) {
      for(const part of doc.splitTextToSize(String(value||''),width)){space(5);doc.text(part,x,y);y+=5;}
    }
    function fields(values){
      doc.text(values[0],15,y);
      values.slice(1).forEach((value,i)=>doc.text(String(value),[111,141,160,195][i],y,{align:'right'})); y+=6;
    }
    function heading(){doc.setFillColor(235,242,250).rect(12,y-5,186,8,'F');fields(['Concepto','Ud.','PVP','IVA','Importe']);y+=3;}
    start();
    const recap=inv.documentType==='Recapitulativa';
    text('Expedición: '+date(inv.date)+(recap?'     /     Recapitulativa mensual':'     /     Operación: '+date(inv.operationDate||inv.date)));
    if(inv.status==='Anulada')text('FACTURA ANULADA');
    y+=4;
    for(const [label,lines] of [['Emisor',parties.issuer],['Destinatario',parties.recipient]]) {
      doc.setFont('helvetica','bold'); text(label); doc.setFont('helvetica','normal');
      lines.filter(Boolean).forEach(line=>text(line)); y+=3;
    }
    text('Paciente: '+(inv.petLabel || '—'));y+=6;heading();
    for(const it of inv.items) {
      const desc=doc.splitTextToSize(String(it.desc || it.name || '—'),87),price=Number(it.unitPrice??it.pvp??it.total),qty=Number(it.qty||1);
      if(y+Math.min(desc.length*6+4,219)>275){doc.addPage();start();heading();}
      fields([desc.shift()||'',qty,fmtEuro(price),it.iva+' %',fmtEuro(qty*price)]);
      for(const line of desc){space(6);doc.text(line,15,y);y+=6;}y+=1;
    }
    space(37);y+=4;
    const br=calcInvoiceBreakdown(inv.items);
    for(const rate of [10,21]) if(br['base'+rate]) text(`Base ${rate} %: ${fmtEuro(br['base'+rate])}     /     IVA: ${fmtEuro(br['iva'+rate])}`,90,105);
    y+=5; doc.setFont('helvetica','bold').setFontSize(13).text('Total   '+fmtEuro(br.total),195,y,{align:'right'});
    y+=12;doc.setFont('helvetica','normal').setTextColor(95).setFontSize(8);text(parties.footer);
    const count=doc.getNumberOfPages();
    for(let i=1;i<=count;i++){doc.setPage(i);doc.setFontSize(8).text(`${inv.id}   ·   ${i} / ${count}`,195,287,{align:'right'});}
    return doc.output('blob');
  }
  function save(blob,name) {
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  const name=inv=>inv.id.replace(/[^\w.-]/g,'_')+'.pdf';
  dialog.querySelector('#close-pdf').onclick=()=>dialog.close();
  dialog.onclose=()=>{URL.revokeObjectURL(frame.src);frame.removeAttribute('src');};
  let busy=false;
  return async function show(invoices,preview=false) {
    const docs=[...new Map(invoices.filter(i=>i && !i.isDraft).map(i=>[i.id,i])).values()];
    if(!docs.length || busy) return;
    busy=true;
    try {
      notice('Preparando PDF…');
      await Promise.all([load('jspdf','jspdf@3.0.4/dist/jspdf.umd.min.js'),docs.length>1 && load('JSZip','jszip@3.10.1/dist/jszip.min.js')]);
      if(docs.length===1){
        const inv=docs[0], blob=pdf(inv);
        if(preview){
          dialog.querySelector('h2').textContent='Factura '+inv.id;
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
