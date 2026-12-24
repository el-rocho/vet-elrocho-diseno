import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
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
  const click = s => p.click(s), fill = (s, val) => p.fill(s, val), count = s => p.locator(s).count();
  const row = id => `[data-grooming-id="${id}"]`;

  // 1. Abrir Peluquería y comprobar orden del menú, listado y ausencia de desbordamiento
  await go('peluqueria/Peluqueria.html');
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.title(), 'Peluquería — VetElRocho');
  assert.deepEqual(
    await p.locator('#app-sidebar nav > a .nav-label').evaluateAll(ns => ns.slice(4, 7).map(n => n.textContent.trim())),
    ['Consultas', 'Peluquería', 'Ventas']
  );
  assert.equal(await p.locator('a[aria-current="page"] .nav-label').innerText(), 'Peluquería');
  assert.equal(await count('[data-card]'), 4, 'Tarjetas resumen de peluquería');
  assert.equal(await count('#grooming-pet-filter'), 0, 'Sin filtro de con o sin mascota en Peluquería');
  assert.equal(await count('article[data-grooming-id]'), 6, 'Registros semilla de peluquería');

  for (const width of [1440, 1280, 1100]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(150);
    assert.deepEqual(await p.evaluate(() => [
      document.documentElement.scrollWidth <= innerWidth,
      ...Array.from(document.querySelectorAll('.visit-row>* ,#filters select,#filters input'))
        .filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1 && !el.classList.contains('truncate'))
        .map(el => el.outerHTML.slice(0, 100))
    ]), [true], `Sin desbordamiento a ${width}px`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });

  // 2. Filtros básicos (fecha real de hoy)
  const todayIso = new Date().toLocaleDateString('sv-SE');
  await fill('#grooming-date-from', todayIso);
  await fill('#grooming-date-to', todayIso);
  assert.equal(await count('article[data-grooming-id]'), 3);
  await p.selectOption('#mode', 'monthly');
  assert.equal(await count('article[data-grooming-id]'), 1);
  assert.ok(await p.isVisible(row('PEL-2026-044')));
  await click('#grooming-reset');
  assert.equal(await count('article[data-grooming-id]'), 6);

  // 3. Crear nuevo servicio de peluquería, comprobar profesional vacío + descuento global, cobrar parcialmente, facturar y descargar PDF
  await click('#new-grooming-btn');
  await p.waitForSelector('#grooming-editor-view:not([hidden])');
  assert.equal(await p.locator('#ge-staff-select').inputValue(), '', 'Profesional vacío por defecto en nueva peluquería');
  assert.equal(await p.locator('#ge-type-filter').inputValue(), 'Peluquería y bienestar');
  const pelOptions = await p.locator('#ge-srv-select option').count();
  assert.ok(pelOptions >= 10, `Catálogo de peluquería ampliado (${pelOptions})`);
  await p.selectOption('#ge-srv-select', 'srv26'); // Corte a tijera 52,00 €
  await click('#ge-add-line-form [type=submit]');
  assert.equal(await p.locator('#ge-lines-count').innerText(), '1');
  await fill('#ge-note', 'Corte de verano a tijera');

  // Probar descuento global y quitar descuento en Peluquería
  await click('#ge-global-disc-btn');
  await p.waitForSelector('#global-discount-dialog[open]');
  await click('[data-gdm-preset="10"]');
  await click('#gdm-apply-btn');
  await p.waitForSelector('#global-discount-dialog', { state: 'hidden' });
  assert.match(await p.locator('#ge-global-disc-btn').innerText(), /−10%/);
  await click('#ge-global-disc-btn');
  await p.waitForSelector('#global-discount-dialog[open]');
  await click('#gdm-remove-btn');
  await p.waitForSelector('#global-discount-dialog', { state: 'hidden' });

  // Cobro parcial de 20 €
  await click('#ge-checkout-btn');
  await click('#co-preset-current');
  await fill('#co-paid-amount', '20');
  await click('#checkout-form [type=submit]');
  await p.waitForSelector('#checkout-form', { state: 'hidden' });
  await click('#close-preview-modal-btn');
  assert.ok(await p.isDisabled('#ge-delete-draft-btn'), 'No permite eliminar con cobros');

  // Exige profesional antes de facturar desde editor
  await click('#ge-gen-invoice-btn');
  assert.match(await p.locator('#ge-status-badge').innerText(), /Borrador/, 'No emite sin profesional');
  await p.selectOption('#ge-staff-select', 'Paula Serrano');
  await click('#ge-gen-invoice-btn');
  const newId = new URL(p.url()).searchParams.get('groomingId');
  assert.match(await p.locator('#ge-status-badge').innerText(), /Facturada/);
  await click('#back-to-grooming-btn');
  assert.match(await p.locator(row(newId)).innerText(), /Parcial/);

  // Ver y descargar PDF
  await click(row(newId) + ' [data-view]');
  await p.waitForSelector('#pdf-dialog[open]');
  await click('#close-pdf');
  const [dl] = await Promise.all([p.waitForEvent('download'), click(row(newId) + ' [data-download]')]);
  const pdfPath = await dl.path();
  const pdfBytes = readFileSync(pdfPath);
  assert.equal(pdfBytes.subarray(0, 4).toString(), '%PDF', 'PDF válido descargado');
  try {
    assert.match(execFileSync('pdftotext', ['-layout', '-enc', 'UTF-8', pdfPath, '-'], { encoding: 'utf8' }), /Corte a tijera/);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }

  // 4. Comprobar en Configuración -> Servicios que aparecen los 10 servicios de Peluquería y bienestar
  await go('servicios/Servicios.html');
  await click('[data-stype="Peluquería y bienestar"]');
  const srvRows = await count('#srv-list .srv-row-btn');
  assert.ok(srvRows >= 9, `Servicios de peluquería visibles en Configuración -> Servicios (${srvRows})`);

  // 5. Comprobar visibilidad condicional de Ventas y Peluquería en Configuración -> Clínica -> Actividades económicas
  await go('configuracion-clinica/ConfiguracionClinica.html');
  await click('#clinic-tab-activities');
  const navGrooming = p.locator('#app-sidebar [data-nav-activity="grooming"]');
  const navShop = p.locator('#app-sidebar [data-nav-activity="shop"]');
  assert.equal(await navGrooming.isVisible(), true);
  assert.equal(await navShop.isVisible(), true);

  // Desactivar Peluquería de mascotas y guardar
  await p.locator('#act-grooming-enabled').uncheck();
  await click('#clinic-panel-activities button[type="submit"]');
  assert.equal(await navGrooming.isVisible(), false, 'Peluquería oculta al desactivar actividad');
  assert.equal(await navShop.isVisible(), true, 'Ventas sigue visible');

  // Desactivar también Tienda de mascotas y navegar a Agenda para verificar persistencia
  await p.locator('#act-shop-enabled').uncheck();
  await click('#clinic-panel-activities button[type="submit"]');
  assert.equal(await navShop.isVisible(), false, 'Ventas oculta al desactivar actividad');

  await go('agenda-principal/AgendaPrincipal.html');
  assert.equal(await p.locator('#app-sidebar [data-nav-activity="grooming"]').isVisible(), false, 'Peluquería oculta en Agenda');
  assert.equal(await p.locator('#app-sidebar [data-nav-activity="shop"]').isVisible(), false, 'Ventas oculta en Agenda');

  // Reactivar ambas actividades y comprobar que reaparecen
  await go('configuracion-clinica/ConfiguracionClinica.html');
  await click('#clinic-tab-activities');
  await p.locator('#act-grooming-enabled').check();
  await p.locator('#act-shop-enabled').check();
  await click('#clinic-panel-activities button[type="submit"]');
  assert.equal(await navGrooming.isVisible(), true, 'Peluquería vuelve a mostrarse');
  assert.equal(await navShop.isVisible(), true, 'Ventas vuelve a mostrarse');

  // 6. Comprobar empleado peluquero por defecto en Equipo -> Personal
  await go('equipo-personal/EquipoPersonal.html');
  assert.match(await p.locator('#staff-list').innerText(), /Paula Serrano/, 'Peluquera de ejemplo presente');

  // 7. Comprobar configuración de Opciones de gastos comunes en Clínica -> Facturación y reflejo automático en Gastos
  await go('configuracion-clinica/ConfiguracionClinica.html');
  await click('#clinic-tab-billing');
  assert.match(await p.locator('#cl-common-groups-list').innerText(), /todas las actividades/i);
  await p.locator('#cl-cg-activities input[value="vet"]').check();
  await p.locator('#cl-cg-activities input[value="grooming"]').check();
  await click('#cl-cg-add-btn');
  assert.match(await p.locator('#cl-common-groups-list').innerText(), /Veterinaria \+ Peluquería de mascotas/);

  await go('gastos/Gastos.html');
  await click('#add');
  const expOpts = await p.locator('#activity option').allTextContents();
  assert.ok(expOpts.some(t => /todas las actividades/i.test(t)), 'Opción común 3 actividades en Gastos');
  assert.ok(expOpts.some(t => /Veterinaria \+ Peluquería de mascotas/.test(t)), 'Nueva combinación común disponible en Gastos');

  // 8. Comprobar accesos directos a ficha de cliente y mascota en Cita, Consulta y Agenda (vista rápida)
  await go('cita/Cita.html?appointmentId=C-2026-1142');
  assert.match(await p.locator('#cita-client-link').getAttribute('href'), /Clientes\.html\?clientId=/);
  assert.match(await p.locator('#cita-pet-link').getAttribute('href'), /Mascotas\.html\?petId=/);

  await go('consulta-visita/ConsultaVisita.html?visitId=V-2026-0413');
  assert.match(await p.locator('#visit-client-btn').getAttribute('href'), /Clientes\.html\?clientId=/);
  assert.match(await p.locator('#visit-pet-btn').getAttribute('href'), /Mascotas\.html\?petId=/);
  assert.match(await p.locator('#side-pet').getAttribute('href'), /Mascotas\.html\?petId=/);
  assert.match(await p.locator('#side-owner-link').getAttribute('href'), /Clientes\.html\?clientId=/);

  await go('agenda-principal/AgendaPrincipal.html');
  await p.locator('.open-qp-btn').first().click();
  await p.waitForSelector('#quick-patient-modal:not([hidden])');
  assert.match(await p.locator('#qp-client-link').getAttribute('href'), /Clientes\.html\?clientId=/);
  assert.match(await p.locator('#qp-pet-link').getAttribute('href'), /Mascotas\.html\?petId=/);

  assert.deepEqual(errors, [], 'Cero errores de consola');
  console.log('OK Peluquería + peluquero + gastos comunes configurables + accesos cliente/mascota');
} finally {
  await browser.close();
}
