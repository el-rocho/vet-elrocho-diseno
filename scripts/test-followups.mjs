// Ejecutar con Playwright disponible o PLAYWRIGHT_PATH apuntando al paquete.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const base = process.argv[2] || 'http://localhost:4173/';
  await page.goto(new URL('screens/agenda-principal/AgendaPrincipal.html?tab=seguimientos', base).href);
  assert.deepEqual(errors, []);
  const results = await page.evaluate(() => {
    // Estado efímero aislado. No guardar en el navegador.
    const f = { id: 'TEST', petId: 'patient', title: 'Control', status: 'En seguimiento', due: '2099-01-10' };
    state.followups = [f, { ...f, id: 'TEST2' }, { ...f, id: 'TEST3', status: 'Alta médica' }];
    const a = { id: 'test-apt', date: f.due, time: '10:00', petId: f.petId, followupId: f.id, status: 'Confirmada' };
    state.appointments = [a];
    const check = changes => { Object.assign(a, changes); return followSituation(f); };
    const cases = [activeFollowups(f.petId).length, check({}), check({ status: 'Inasistencia' }),
      check({ status: 'Cancelada' }), check({ status: 'Finalizada' }),
      check({ status: 'Confirmada', followupId: 'TEST2' }), check({ followupId: f.id, petId: 'other' }),
      check({ petId: f.petId, date: '2099-01-11' })];
    state.appointments = [];
    f.due = '2020-01-01'; cases.push(followSituation(f));
    f.due = ''; cases.push(followSituation(f));
    return cases;
  });
  assert.deepEqual(results, [2, 'Con cita', 'Sin cita', 'Sin cita', 'Sin cita', 'Sin cita', 'Sin cita', 'Fuera de plazo', 'Vencida', 'Sin fecha']);
  console.log('Seguimientos: estados, aislamiento de paciente y proceso correctos.');
} finally { await browser.close(); }
