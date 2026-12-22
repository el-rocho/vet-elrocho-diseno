import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch({channel:'msedge'});
try {
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  const base = new URL('screens/',process.argv[2]||'http://localhost:4173/');
  async function go(path) {
    const url = new URL(path,base);
    url.searchParams.set('v',process.argv[3]||'local');
    await page.goto(url.href);
    await page.evaluate(()=>document.fonts.ready);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await go('agenda-principal/AgendaPrincipal.html');
  const tabs=page.locator('[role=tab][id^=agenda-tab-]');
  assert.deepEqual(await tabs.evaluateAll(es=>es.map(e=>e.id)),['agenda-tab-citas','agenda-tab-seguimientos','agenda-tab-tareas']);
  for(const tab of await tabs.all()) {
    await tab.click();
    assert.equal(await tab.getAttribute('aria-selected'),'true');
  }
  const bg = async selector=>page.locator(selector).evaluate(el=>getComputedStyle(el).backgroundColor);
  const pink='rgb(255, 240, 245)', white='rgb(255, 255, 255)';
  const card='#cita-followup-active-count >> xpath=ancestor::section[1]';
  const states=page.locator('.cita-state-btn');
  for (const query of ['mode=new&petId=pet1&clientId=cli1','appointmentId=C-2026-1152']) {
    await go('cita/Cita.html?'+query);
    assert.equal(await states.count(),7);
    for (const button of await states.all()) {
      await button.click();
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      assert.equal(await page.locator('.cita-state-btn[aria-pressed=true]').count(),1);
      assert.equal(await button.getAttribute('aria-pressed'),'true');
      assert.equal(await button.evaluate(e=>getComputedStyle(e).backgroundColor),await bg('#cita-status-badge'));
      assert(await states.evaluateAll(es=>es.every(e=>{
        const s=getComputedStyle(e),active=e.getAttribute('aria-pressed')==='true';
        return s.backgroundColor!=='rgba(0, 0, 0, 0)' && s.backgroundColor!=='rgb(255, 255, 255)' && (s.borderColor==='rgb(0, 0, 0)')===active && (Number(s.fontWeight)>=600)===active;
      })));
    }
    assert.equal(await bg(card),pink);
  }
  await go('cita/Cita.html?mode=new');
  assert.equal(await bg(card),white);
  for (const [id,color] of [['pet1',pink],['pet3',white],['pet1',pink]]) {
    await page.selectOption('#c-client',await page.evaluate(id=>getPetById(id).clientId,id));
    await page.selectOption('#c-pet',id);
    assert.equal(await bg(card),color);
    assert.equal(await page.inputValue('#c-followup'),'');
  }
  for (const [id,color] of [['pet1',pink],['pet2',white]]) {
    if (id==='pet1') {
      await go('consulta-visita/ConsultaVisita.html?mode=new&petId=pet1');
      await page.click('#confirm-visit-start');
    } else {
      await page.goto(new URL('consulta-visita/ConsultaVisita.html?mode=new&petId=pet2&v='+(process.argv[3]||'local'),base).href,{waitUntil:'commit'});
    }
    await page.waitForURL('**/*visitId=*');
    await page.waitForSelector('#followup-card');
    assert.equal(await bg('#followup-card'),color);
    assert.equal(await page.evaluate(()=>visit.followupId),null);
  }
  assert.deepEqual(errors,[]);
  console.log('OK: orden y navegación, siete estados en alta y edición, seguimiento activo, cerrado y ausente, cambio de paciente sin vincular');
} finally { await browser.close(); }
