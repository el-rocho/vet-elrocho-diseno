import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch({ channel: 'msedge' });
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = [];
  p.setDefaultTimeout(10000);
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  const base = process.argv[2] || 'http://localhost:4173/';
  const v = process.argv[3] || 'test';
  const go = path => p.goto(new URL('screens/' + path + (path.includes('?') ? '&' : '?') + 'v=' + v, base).href);

  // 1. Verificar que todos los empleados tienen horario por defecto en Equipo -> Horario
  await go('equipo-horario/EquipoHorario.html');
  const staffSchedules = await p.evaluate(() => {
    const st = JSON.parse(localStorage.getItem('vetelrocho_state_v2'));
    return st.staff.map(s => ({
      id: s.id,
      name: s.name,
      slots: (st.staffSchedules?.[s.id] || []).reduce((n, day) => n + (day?.length || 0), 0),
    }));
  });
  assert.ok(staffSchedules.length >= 7, 'Equipo completo con peluquera');
  for (const s of staffSchedules) {
    assert.ok(s.slots > 0, `Horario precargado para ${s.name}`);
  }

  // 2. Agenda: fijar fechas deterministas de prueba (laborable jueves, ausencia viernes, vacaciones martes, festivo 25 dic)
  await go('agenda-principal/AgendaPrincipal.html');
  const curY = new Date().getFullYear();
  const holIso = `${curY}-12-25`;
  // Seleccionar un jueves/viernes/sábado/martes del mes actual sin coincidir con Navidad para probar horarios y descansos en cualquier fecha del año
  await p.evaluate(({ curY, holIso }) => {
    const st = JSON.parse(localStorage.getItem('vetelrocho_state_v2'));
    st.restEvents = [
      { id: 't-hol', kind: 'holiday', staffId: '', startDate: holIso, endDate: holIso, title: 'Natividad del Señor (Navidad)', notes: '' },
      { id: 't-abs', kind: 'absence', staffId: 'vet1', startDate: '2026-11-13', endDate: '2026-11-13', title: 'Formación', notes: '' },
      { id: 't-vac', kind: 'vacation', staffId: 'vet3', startDate: '2026-11-17', endDate: '2026-11-19', title: 'Vacaciones de invierno', notes: '' },
    ];
    localStorage.setItem('vetelrocho_state_v2', JSON.stringify(st));
  }, { curY, holIso });
  await p.reload();

  // Festivo (25 dic)
  await p.selectOption('#calendar-year-select', String(curY));
  await p.selectOption('#calendar-month-select', '11');
  await p.locator(`[data-cal-date="${holIso}"]`).click();
  assert.match(await p.locator('#agenda-availability-banner').innerText(), /Festivo.*Navidad/i);
  assert.equal(await p.locator('#agenda-empty-new-cita').isHidden(), true, 'Oculta Programar cita en festivo');

  // Ausencia de Dra. Marta (viernes 13 nov 2026) y laborable (jueves 12 nov 2026)
  await p.selectOption('#calendar-year-select', '2026');
  await p.selectOption('#calendar-month-select', '10');
  await p.selectOption('#filter-professional', 'Dra. Marta Gómez');
  await p.locator('[data-cal-date="2026-11-13"]').click();
  assert.match(await p.locator('#agenda-availability-banner').innerText(), /ausencia.*Formación/i);
  assert.equal(await p.locator('#agenda-empty-new-cita').isHidden(), true, 'Oculta Programar cita en ausencia del profesional');

  await p.locator('[data-cal-date="2026-11-12"]').click();
  assert.match(await p.locator('#agenda-availability-banner').innerText(), /09:00–14:00 y 16:00–19:30/);

  // 3. Cita: bloqueos por festivo, ausencia, vacaciones, día libre y fuera de horario (+ profesional vacío por defecto)
  await go('cita/Cita.html?mode=new');
  assert.equal(await p.locator('#c-vet').inputValue(), '', 'Profesional vacío por defecto en nueva cita');
  await go('cita/Cita.html?mode=new&date=2026-11-12&vet=' + encodeURIComponent('Dra. Marta Gómez'));
  assert.equal(await p.isDisabled('#save-cita-btn'), false, 'Disponible en horario laboral 12:00');
  assert.match(await p.locator('#cita-availability-box').innerText(), /09:00–14:00 y 16:00–19:30/);

  // Fuera de horario (descanso de mediodía 15:00)
  await p.fill('#c-time', '15:00');
  await p.dispatchEvent('#c-time', 'change');
  assert.equal(await p.isDisabled('#save-cita-btn'), true, 'Bloqueado a las 15:00 fuera de turno');
  assert.match(await p.locator('#cita-availability-box').innerText(), /fuera de su horario/i);

  // Solapa fin de turno (19:15 + 30 min = 19:45 > 19:30)
  await p.fill('#c-time', '19:15');
  await p.selectOption('#c-duration', '30');
  assert.equal(await p.isDisabled('#save-cita-btn'), true, 'Bloqueado si la duración excede la hora de salida');

  // Día de ausencia (13 nov para Dra. Marta Gómez)
  await p.fill('#c-date', '2026-11-13');
  await p.fill('#c-time', '10:00');
  await p.dispatchEvent('#c-date', 'change');
  assert.equal(await p.isDisabled('#save-cita-btn'), true, 'Bloqueado en día de ausencia');
  assert.match(await p.locator('#cita-availability-box').innerText(), /ausencia.*Formación/i);

  // Cambiar a Dr. Alejandro Vidal el 13 nov -> sí trabaja 09:00–14:30
  await p.selectOption('#c-vet', 'Dr. Alejandro Vidal');
  assert.equal(await p.isDisabled('#save-cita-btn'), false, 'Dr. Alejandro disponible el 13 nov a las 10:00');

  // Día libre (sábado 14 nov para Dr. Alejandro Vidal)
  await p.fill('#c-date', '2026-11-14');
  await p.dispatchEvent('#c-date', 'change');
  assert.equal(await p.isDisabled('#save-cita-btn'), true, 'Bloqueado en día libre (sábado)');
  assert.match(await p.locator('#cita-availability-box').innerText(), /día libre/i);

  // Vacaciones (18 nov para Dra. Elena Pastor)
  await p.fill('#c-date', '2026-11-18');
  await p.selectOption('#c-vet', 'Dra. Elena Pastor');
  assert.equal(await p.isDisabled('#save-cita-btn'), true, 'Bloqueado en vacaciones');
  assert.match(await p.locator('#cita-availability-box').innerText(), /vacaciones/i);

  // Festivo nacional (25 dic para cualquier profesional)
  await p.fill('#c-date', holIso);
  await p.selectOption('#c-vet', 'Dra. Marta Gómez');
  assert.equal(await p.isDisabled('#save-cita-btn'), true, 'Bloqueado en festivo');
  assert.match(await p.locator('#cita-availability-box').innerText(), /festivo/i);

  assert.deepEqual(errors, [], 'Cero errores de consola');
  console.log('OK Bloqueos de Agenda y Cita por Equipo -> Horario y Equipo -> Descanso');
} finally {
  await browser.close();
}
