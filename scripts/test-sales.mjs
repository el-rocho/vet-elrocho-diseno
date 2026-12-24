import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({channel:'msedge'});
try {
 const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const click=s=>p.click(s),fill=(s,v)=>p.fill(s,v),count=s=>p.locator(s).count(),row=n=>`[data-sale-id="V-2026-0${n}"]`;
 await p.goto(new URL('screens/ventas/Ventas.html?v='+(process.argv[3]||'test'),process.argv[2]||'http://localhost:4173/').href);
 await p.evaluate(()=>document.fonts.ready);
 assert.equal(await count('[data-card]'),4,'Tarjetas de ventas');
 assert.equal(await count('#sale-detail-panel'),0);
 const rows='article[data-sale-id]';assert.equal(await count(rows),8);
 for(const width of [1440,1280,1100]){
  await p.setViewportSize({width,height:900});await p.waitForTimeout(150);
  assert.deepEqual(await p.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth,...Array.from(document.querySelectorAll('.visit-row>* ,#filters select,#filters input')).filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+1&&!el.classList.contains('truncate')).map(el=>el.outerHTML.slice(0,100))]),[true]);
 }
 await p.setViewportSize({width:1440,height:900});
 const todayD=new Date(), yestD=new Date(todayD.getFullYear(),todayD.getMonth(),todayD.getDate()-1);
 const todayIso=todayD.toLocaleDateString('sv-SE'), yestIso=yestD.toLocaleDateString('sv-SE');
 await click('[data-range=today]');assert.ok(await p.inputValue('#sale-date-from'));
 await fill('#sale-date-from',todayIso);await fill('#sale-date-to',yestIso);assert.equal(await count(rows),0);assert.ok(await p.isVisible('#sale-filter-note'));
 await fill('#sale-date-to',todayIso);assert.equal(await count(rows),3);
 await p.selectOption('#sale-pet-filter','without');assert.equal(await count(rows),2);
 await p.selectOption('#mode','monthly');assert.equal(await count(rows),1);assert.ok(await p.isVisible(row(87)));
 await click('#sale-reset');await fill('#sale-pet-search','Kira');await p.press('#sale-pet-search','ArrowDown');await p.press('#sale-pet-search','Enter');await fill('#sale-client-filter','Mendoza');await fill('#sale-search-input','probiotico');assert.equal(await count(rows),1);
 await click(row(89)+' [data-sid]');assert.match(await p.innerText('#se-heading'),/089/);await click('#back-to-sales-btn');assert.equal(await count(rows),1);
 await click('#sale-reset');await click('[data-card=other]');assert.equal(await count(rows),4);assert.equal(await count('article [data-pay],article [data-issue],article [data-download]'),0);
 await click('[data-card=all]');await p.selectOption('#sale-status-filter','Pagada');assert.ok(await p.isVisible(row(88)));await click('#sale-reset');
 await click(row(89)+' [data-pay]');await click('#co-preset-current');await fill('#co-paid-amount','10');await click('#checkout-form [type=submit]');await p.waitForSelector('#checkout-form',{state:'hidden'});await click('#close-preview-modal-btn');
 assert.match(await p.innerText(row(89)),/Parcial/);
 await click('#select-all');assert.equal(await p.innerText('#batch-issue'),'Facturar (3)');await click('#batch-issue');await click('#cancel-monthly');assert.equal(await count('[data-issue]'),3);
 await click('#batch-issue');await click('#exclude-monthly');assert.equal(await count('[data-issue]'),1);assert.match(await p.innerText(row(89)),/Parcial/);
 await click(row(87)+' [data-issue]');await click('#issue-monthly');assert.equal(await count('[data-issue]'),0);
 await click(row(89)+' [data-view]');await p.waitForSelector('#pdf-dialog[open]');await click('#close-pdf');
 const download=async sel=>{const [file]=await Promise.all([p.waitForEvent('download'),click(sel)]);return file.path()};
 const pdf=await download(row(89)+' [data-download]');
 assert.equal(readFileSync(pdf).subarray(0,4).toString(),'%PDF');
 try{assert.match(execFileSync('pdftotext',['-layout','-enc','UTF-8',pdf,'-'],{encoding:'utf8'}),/Royal Canin/);}catch(err){if(err.code!=='ENOENT')throw err;}
 const zip=await download('#batch-download');await p.evaluate(()=>{let i=document.createElement('input');i.type='file';i.id='archive';document.body.append(i)});await p.setInputFiles('#archive',zip);
 assert.equal(await p.evaluate(async()=>Object.keys((await JSZip.loadAsync(document.getElementById('archive').files[0])).files).filter(n=>n.endsWith('.pdf')).length),3);
 await p.evaluate(()=>{for(let i=0;i<15;i++)state.sales.push({...state.sales[0],id:'empty-'+i,status:'Borrador',items:[],invoiceId:null});saveState(state)});await p.reload();await click('#select-all');await click('#sale-next');assert.equal(await count('article input:checked'),11);await fill('#sale-search-input','no-existe-xyz');assert.equal(await count(rows),0);assert.ok(await p.isHidden('#batch'));assert.deepEqual(errors,[]);
 console.log('OK Ventas: filtros, editor, cobro parcial, emisión mensual, PDF, ZIP, paginación y anchos');
} finally {await browser.close()}
