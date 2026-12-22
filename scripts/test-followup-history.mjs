import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser=await chromium.launch({channel:'msedge'});
try {
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.setDefaultTimeout(5500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const url=new URL('screens/historial-clinico/HistorialClinico.html?petId=pet1&v='+(process.argv[3]||'local'),process.argv[2]||'http://localhost:4173/');
  await page.goto(url.href);
  await page.reload(); // Completar migraciones de la demo antes de sustituir los casos.
  const sample=await page.evaluate(()=>state.followups.find(f=>f.petId==='pet1'));
  const active=page.locator('#hc-follow-list > div');
  const open=page.locator('#hc-follow-previous');
  const dialog=page.locator('#hc-follow-history');
  const rows=dialog.locator('#hc-previous-list > div');
  const y=async()=>page.locator('#hc-visits-list').evaluate(e=>Math.round(e.getBoundingClientRect().top));
  async function seed(total,live) {
    await page.evaluate(({total,live,sample})=>{
      state.followups=state.followups.filter(f=>f.petId!=='pet1');
      for(let i=1;i<=total;i++){
        const date='2026-10-'+String(i).padStart(2,'0');
        state.followups.push({...sample,id:'test-'+i,title:'Caso '+i,start:'2026-09-01',events:[],closedAt:i<=live?'':date,status:i<=live?'En seguimiento':i%2?'Alta médica':'Cerrado sin alta'});
      }
      saveState(state);
    },{total,live,sample});
    await page.reload();await page.evaluate(()=>document.fonts.ready);
    assert.equal(await active.count(),live);
    assert.equal(await open.isVisible(),total>live);
    assert.equal(await dialog.isVisible(),false);
    assert((await y())<900);
    console.log({total,live,top:await y()});
  }
  await seed(1,1);const baseline=await y();
  await seed(20,1);assert.equal(await y(),baseline);
  await seed(20,2);
  assert.equal(await open.innerText(),'Ver seguimientos anteriores (18)');
  for(const width of [1100,1280,1440]){
    await page.setViewportSize({width,height:900});await open.click();
    assert.equal(await rows.count(),18);
    assert.deepEqual(await rows.locator('strong').allTextContents(),Array.from({length:18},(_,i)=>'Caso '+(20-i)));
    assert(await dialog.evaluate(d=>d.offsetHeight<=innerHeight && d.scrollWidth<=d.clientWidth));
    assert(await page.locator('#hc-previous-list').evaluate(e=>e.scrollHeight>e.clientHeight && e.scrollWidth<=e.clientWidth));
    await page.keyboard.press('Escape');assert(!await dialog.isVisible());
  }
  await open.click();await rows.first().getByText('Ver evolución').click();
  await page.waitForSelector('#follow-evolution-modal');assert(!await dialog.isVisible());
  await page.keyboard.press('Escape');
  await seed(20,0);
  await open.click();await dialog.getByRole('button',{name:'Cerrar',exact:true}).click();
  await open.click();await rows.first().getByText('Reabrir').click();
  await page.fill('#follow-manage-reason','Prueba de reapertura');
  await Promise.all([page.waitForNavigation(),page.click('#follow-manage-form button[type=submit]')]);
  assert.equal(await active.count(),1);assert.equal(await active.locator('strong').innerText(),'Caso 20');
  assert.equal(await open.innerText(),'Ver seguimientos anteriores (19)');
  await active.getByText('Cerrar seguimiento').click();
  await Promise.all([page.waitForNavigation(),page.click('#follow-manage-submit')]);
  assert.equal(await active.count(),0);assert.equal(await open.innerText(),'Ver seguimientos anteriores (20)');
  await seed(0,0);assert(!await page.isVisible('#hc-follow'));
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
