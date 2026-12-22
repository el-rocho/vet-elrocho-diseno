import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch({channel:'msedge'});
try {
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  const url = new URL('screens/agenda-principal/AgendaPrincipal.html?v='+(process.argv[3]||'local'),process.argv[2]||'http://localhost:4173/');
  const input = page.locator('#global-search-input');
  await page.goto(url.href);
  assert.equal(await page.locator('#header-new-cita-btn,#header-new-visit-btn').count(),0);
  await page.click('#header-new-task-btn');
  assert(await page.isVisible('#new-task-modal'));
  await page.keyboard.press('Escape');
  const pet = await page.evaluate(()=>state.pets.find((p,i)=>state.pets.findIndex(q=>q.clientId===p.clientId)<i && !state.appointments.some(a=>a.petId===p.id) && !state.visits.some(v=>v.petId===p.id)));
  for(const width of [1100,1280,1440]) {
    await page.setViewportSize({width,height:900});
    await page.goto(url.href);
    await page.evaluate(()=>document.fonts.ready);
    await page.keyboard.press('Control+k');
    assert(await input.evaluate(e=>document.activeElement===e));
    await input.fill(pet.name);
    const row = page.locator('[data-sel-pet="'+pet.id+'"]').locator('..');
    assert.deepEqual(await row.locator('a').allInnerTexts(),['Historial','+ Nueva cita','+ Nueva Consulta / Visita']);
    assert(await row.evaluate(e=>e.scrollWidth<=e.clientWidth && e.querySelector('button').clientWidth>100));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const form = await page.locator('#global-search-form').boundingBox();
    const header = await page.locator('header').first().boundingBox();
    console.log(width,form.width,form.x+form.width/2-header.x-header.width/2);
    assert(Math.abs(form.x+form.width/2-header.x-header.width/2)<4);
    assert(await page.evaluate(()=>document.querySelector('#notifications-btn').getBoundingClientRect().left > document.querySelector('#global-search-form').getBoundingClientRect().right));
    if(width===1440) assert(form.width>450);
    const i = [1100,1280,1440].indexOf(width);
    await row.locator('a').nth(i).click();
    await page.waitForURL(['**/HistorialClinico.html?*','**/Cita.html?*','**/ConsultaVisita.html?*visitId=*'][i]);
    assert.equal(new URL(page.url()).searchParams.get('petId'),pet.id);
    if(i===1){assert.equal(await page.inputValue('#c-client'),pet.clientId);assert.equal(await page.inputValue('#c-pet'),pet.id);}
  }
  assert.deepEqual(errors,[]);
  console.log('OK: Ctrl K, tres acciones por mascota, tarea, acceso directo');
} finally { await browser.close(); }
