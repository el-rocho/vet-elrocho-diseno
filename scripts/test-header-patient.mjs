import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch({ channel: 'msedge' });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const url = new URL('screens/agenda-principal/AgendaPrincipal.html', process.argv[2] || 'http://localhost:4173/');
  if (process.argv[3]) url.searchParams.set('v', process.argv[3]);
  const input = page.locator('#global-search-input');
  for (const action of ['cita', 'visit']) {
    await page.goto(url.href);
    await page.evaluate(() => document.fonts.ready);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const button = page.locator('#header-new-' + action + '-btn');
    const blocked = async () => {
      await button.click();
      assert.equal(page.url(), url.href, action + ': navegación sin paciente');
      assert(await page.isVisible('#select-patient-alert-modal'));
      await page.click('#focus-search-spa-btn');
      assert(await input.evaluate(el => el === document.activeElement));
    };
    await blocked();
    const { name, id, clientId, owner } = await page.evaluate(() => {
      const p = state.pets.find((p, i) => state.pets.findIndex(q => q.clientId === p.clientId) < i);
      return { ...p, owner: getClientById(p.clientId).name };
    });
    await input.fill(owner);
    await page.locator('.gs-select-btn').filter({ hasText: owner }).last().click();
    await blocked();
    const select = async () => {
      await input.fill(name);
      await page.click('[data-sel-pet="' + id + '"]');
    };
    await select();
    await input.fill('otra búsqueda');
    await blocked();
    await select();
    await button.click();
    await page.waitForURL(action === 'cita' ? '**/Cita.html?*' : '**/ConsultaVisita.html?*');
    const params = new URL(page.url()).searchParams;
    assert.equal(params.get('petId'), id);
    assert.equal(params.get('clientId'), clientId);
    assert.equal(params.get('mode'), 'new');
    if (action === 'cita') {
      assert.equal(await page.inputValue('#c-client'), clientId);
      assert.equal(await page.inputValue('#c-pet'), id);
    }
    console.log(action, owner, name, 'OK');
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
