// Se serializa con la pantalla. Las bibliotecas solo se solicitan al descargar.
export async function exportBook(rows,period,sales,cash){
  function load(key,path){
    if(window[key])return;
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.onload=()=>resolve();script.onerror=reject;
      script.src='https://cdn.jsdelivr.net/npm/'+path;document.head.append(script);
    });
  }
  await Promise.all([load('ExcelJS','exceljs@4.4.0/dist/exceljs.min.js'),period&&load('JSZip','jszip@3.10.1/dist/jszip.min.js'),period&&load('jspdf','jspdf@3.0.4/dist/jspdf.umd.min.js')]);
  const book=new ExcelJS.Workbook();
  function sheet(name,head,lines){
    const s=book.addWorksheet(name,{views:[{state:'frozen',ySplit:1}]});s.addRows([head,...lines]);
    s.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};s.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF186763'}};
    s.columns.forEach(c=>{c.width=Math.min(60,Math.max(14,...c.values.filter(Boolean).map(v=>String(v).length+3)))});
  }
  const columns=['Fecha','Año fiscal','Trimestre fiscal','Factura','Proveedor','Actividad','Concepto IRPF'];
  const common=x=>[x.date,x.fy,x.fq,x.number,x.supplier,x.activityName,x.concept];
  sheet('Libro de gastos',[...columns,'Bien de inversión','Base','IVA','Recargo','Retención','A pagar'],rows.map(x=>[...common(x),x.asset?'Sí':'No',x.base/100,x.vat/100,x.re/100,x.ret/100,x.total/100]));
  sheet('Líneas de gasto',[...columns,'Descripción','Cantidad','Bruto sin IVA','PVP con IVA','Base','IVA (%)','IVA','RE (%)','Recargo','Total antes de retención'],rows.flatMap(x=>x.lines.map(l=>[...common(x),l.desc,l.qty,l.price/100,(l.pvp??Math.round(l.price*(100+l.rate))/100)/100,l.base/100,l.rate,l.vat/100,l.reRate,l.re/100,l.total/100])));
  const assets=rows.filter(x=>x.asset);
  if(assets.length)sheet('Bienes de inversión',[...columns,'Descripción','Tipo de bien','% Amortización','Años regularización','Observaciones','Baja','Fecha de baja'],assets.map(x=>[...common(x),x.asset.assetDesc,x.asset.assetType,x.asset.amort,x.asset.yearsRE,x.asset.notes,x.asset.offDate?'Sí':'No',x.asset.offDate]));
  function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
  if(!period)return save(new Blob([await book.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'Gastos.xlsx');
  sheet('Facturas',['Fecha','Factura','Base','IVA','Total'],sales.map(x=>[x.date,x.number,x.base/100,x.vat/100,x.total/100]));
  sheet('Cobros',['Fecha factura','Factura','Medio','Cobrado acumulado'],sales.filter(x=>x.paid).map(x=>[x.date,x.number,x.method,x.paid/100]));
  sheet('Arqueos de caja',['Fecha','Cierre','Previsto','Contado','Diferencia','Total cobrado'],cash.map(x=>[x.date,x.id,x.expectedCash,x.countedCash,x.diff,x.totalCollected]));
  const zip=new JSZip();zip.file('Contabilidad.xlsx',await book.xlsx.writeBuffer());
  const eur=n=>(n/100).toFixed(2).replace('.',',')+' €',sum=(a,k)=>eur(a.reduce((n,x)=>n+x[k],0));
  function pdf(name,lines){
    const doc=new jspdf.jsPDF();let y=0;
    function start(){doc.setTextColor(22,99,96).setFontSize(16).text(name+' · '+period,15,20);doc.setFontSize(10).setTextColor(60).text('VetElRocho   /   Documento orientativo',15,28);y=42}
    start();for(const line of lines.length?lines:['Sin registros']){
      const parts=doc.splitTextToSize(line,179);if(y+parts.length*5>280){doc.addPage();start()}
      doc.text(parts,15,y);y+=parts.length*5+5;
    }
    zip.file(name+'.pdf',doc.output('arraybuffer'));
  }
  pdf('Resumen fiscal',['Ingresos sin IVA: '+sum(sales,'base'),'IVA repercutido: '+sum(sales,'vat'),'Gastos sin IVA: '+sum(rows,'base'),'IVA soportado: '+sum(rows,'vat'),'Recargo de equivalencia: '+sum(rows,'re'),'Retenciones en gastos: '+sum(rows,'ret'),'Cobros: acumulado de las facturas emitidas en el trimestre, no por fecha de pago.']);
  const line=x=>`${formatIsoDateEs(x.date)}  |  ${x.number}  |  Base ${eur(x.base)}  |  IVA ${eur(x.vat)}`;
  pdf('Facturas emitidas',sales.map(x=>`${line(x)}  |  Total ${eur(x.total)}`));
  pdf('Facturas de gastos',rows.map(x=>`${x.supplier} · ${x.activityName} · ${x.concept}\n${line(x)}  |  RE ${eur(x.re)}  |  Ret. ${eur(x.ret)}  |  A pagar ${eur(x.total)}`));
  save(await zip.generateAsync({type:'blob'}),`Dossier-${period}.zip`);
}
