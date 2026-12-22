import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser=await chromium.launch({channel:'msedge'});
try {
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.setDefaultTimeout(10000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{ if(m.type()==='error')errors.push(m.text()); });
  const url=path=>new URL('screens/'+path+'?v='+(process.argv[3]||'local'),process.argv[2]||'http://localhost:4173/').href;
  const key='vetelrocho_state_v2';
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const examples=a=>a.filter(i=>i.exampleSet==='billing-v1');
  const total=d=>Math.round(d.items.reduce((s,l)=>s+l.qty*l.unitPrice,0)*100)/100;
  const group=(a,k)=>a.reduce((r,x)=>{r[x[k]]=(r[x[k]]||0)+1;return r;},{});
  await page.goto(url('consultas/Consultas.html'));
  const st=await saved(), docs=examples(st.invoices), visits=examples(st.visits);
  assert.equal(docs.length,30,'30 documentos nuevos');
  assert.equal(docs.filter(d=>d.isDraft).length,6);
  assert.equal(new Set(st.invoices.map(d=>d.id)).size,st.invoices.length);
  assert.equal(new Set(st.visits.map(v=>v.id)).size,st.visits.length);
  assert.equal(visits.length,30);
  assert.deepEqual(group(docs,'documentType'),{Ordinaria:18,Recapitulativa:2,Simplificada:2,Rectificativa:2,Borrador:6});
  assert.deepEqual(new Set(docs.map(i=>i.status)),new Set(['Borrador','Pendiente','Parcial','Pagada','Anulada']));
  for(const d of docs){
    const rows=visits.filter(v=>v.invoiceId===d.id);
    assert.ok(st.clients.some(c=>c.id===d.payerClientId)||d.payerClientId==='walkin');
    assert.ok(d.items.every(l=>[10,21].includes(l.iva) && l.qty>0 && l.unitPrice>0));
    assert.ok(total(d)>0);
    if(d.status==='Parcial')assert.ok(d.paidAmount>0 && d.paidAmount<total(d));
    else assert.equal(d.paidAmount,d.status==='Pagada'?total(d):0);
    if(d.documentType==='Recapitulativa'){
      assert.equal(rows.length,3); assert.ok(rows.every(v=>v.date.slice(0,7)===d.date.slice(0,7)&&v.payerClientId===d.payerClientId));
      assert.equal(new Set(rows.map(v=>v.date)).size,3);
    } else if(d.documentType==='Rectificativa'){
      assert.ok(docs.some(x=>x.id===d.corrects && x.payerClientId===d.payerClientId && x.date<=d.date));
    } else if(d.documentType!=='Simplificada') assert.equal(rows.length,1);
    for(const v of rows){
      assert.ok(st.pets.some(p=>p.id===v.petId));assert.equal(v.status,'Finalizada');
      assert.equal(v.total,total({items:d.items.filter(i=>!i.visitId||i.visitId===v.id)}));
    }
  }
  await page.fill('#consultation-search','demo');
  assert.match(await page.innerText('#consultation-pagination-count'),/de 30$/);
  await page.click('#select-all');
  assert.equal(await page.innerText('#batch-issue'),'Facturar (6)');
  assert.equal(await page.innerText('#batch-download'),'Descargar (20)');
  await page.click('#batch-issue');await page.waitForSelector('#monthly-dialog[open]');await page.click('#cancel-monthly');
  await page.selectOption('#mode','monthly');await page.click('[data-card="pending"]');
  assert.equal(await page.locator('#consultations-list article').count(),3);
  await page.goto(url('facturacion/Facturacion.html'));
  const search=page.locator('#invoice-search-input');await search.fill('demo');
  assert.equal(await page.innerText('#invoices-count'),'30 documentos');
  for(const type of ['Rectificativa','Recapitulativa','Simplificada']){
    await search.fill(type); assert.equal(await page.innerText('#invoices-count'),'2 documentos');
  }
  await search.fill('demo');
  assert.equal(await page.getByText('Nuevo borrador',{exact:true}).count(),0);
  const typeFilter=page.locator('#invoice-status-filter'), payment=page.locator('#invoice-payment-filter');
  assert.deepEqual(await typeFilter.locator('option').allTextContents(),['Todos los documentos','Borrador','Factura','Factura anulada']);
  for(const type of ['all','drafts','numbered','cancelled']){
    await typeFilter.selectOption(type);
    for(const pay of ['all','unpaid','partial','paid']){
      await payment.selectOption(pay);
      const expected=docs.filter(d=>(type==='all'||type===(d.isDraft?'drafts':d.status==='Anulada'?'cancelled':'numbered')) && (pay==='all'||(d.status!=='Anulada' && pay===(d.paidAmount===0?'unpaid':d.paidAmount<total(d)?'partial':'paid'))));
      assert.equal(parseInt(await page.innerText('#invoices-count')),expected.length,type+'/'+pay);
      if(!expected.length)assert.equal(await page.locator('#invoice-detail-panel button').count(),0);
    }
  }
  await page.click('[data-section=presupuestos]');assert.ok(await payment.isHidden());assert.ok(await page.getByRole('button',{name:/Nuevo presupuesto/}).isVisible());
  await page.click('[data-section=facturacion]');assert.ok(await page.getByRole('button',{name:/Nuevo presupuesto/}).isHidden());
  assert.equal(await payment.inputValue(),'all');assert.equal(await typeFilter.inputValue(),'all');
  assert.deepEqual((await saved()).invoices,st.invoices);
  // Reproducir un navegador anterior con cambios privados sin tocar la sesión de escritorio.
  const old=await saved();
  old.invoices=old.invoices.filter(d=>!d.exampleSet);old.visits=old.visits.filter(v=>!v.exampleSet);delete old._billingExamplesV1;
  old.invoices[0].items[0].desc='Cambio de prueba persistente'; old.nextInvoiceSeq=1729;
  await page.evaluate(([k,o])=>localStorage.setItem(k,JSON.stringify(o)),[key,old]);await page.reload();
  const upgraded=await saved();assert.equal(examples(upgraded.invoices).length,30);
  assert.deepEqual(upgraded.invoices.filter(i=>!i.exampleSet),old.invoices);assert.deepEqual(upgraded.visits.filter(v=>!v.exampleSet),old.visits);
  assert.equal(upgraded.nextInvoiceSeq,1729);assert.deepEqual(upgraded.cashSession,old.cashSession);
  const removed=upgraded.invoices.find(d=>d.exampleSet&&d.isDraft);
  upgraded.invoices=upgraded.invoices.filter(d=>d!==removed);
  await page.evaluate(([k,o])=>localStorage.setItem(k,JSON.stringify(o)),[key,upgraded]);await page.reload();
  assert.equal(examples((await saved()).invoices).length,29,'un borrador eliminado no se repone');
  assert.deepEqual(errors,[]);
  console.log({documents:docs.length,states:group(docs,'status'),types:group(docs,'documentType'),visits:visits.length,checks:'OK: filtros, vínculos, IVA/total, migración y recargas'});
}finally{await browser.close();}
