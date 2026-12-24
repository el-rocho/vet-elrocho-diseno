import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.setDefaultTimeout(12000);
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  const base = process.argv[2] || 'http://localhost:4173/';
  const v = process.argv[3] || 'batchtest';
  const go = rel => p.goto(new URL('screens/' + rel + (rel.includes('?') ? '&' : '?') + 'v=' + v, base).href);
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')));

  await go('operacion-lote/OperacionLote.html');
  await p.evaluate(() => document.fonts.ready);

  // 1. Título, menú activo "Consultas en Lote", solo actos veterinarios y 0 desbordamiento horizontal
  assert.equal(await p.title(), 'Consultas en Lote — VetElRocho');
  assert.equal(await p.locator('a[aria-current="page"] .nav-label').innerText(), 'Consultas en Lote');
  const taskTypes = await p.locator('#bt-type option').allTextContents();
  assert.ok(!taskTypes.some(t => /venta|producto|peluquer/i.test(t)), 'Solo servicios y actos veterinarios');
  const srvOpts = await p.locator('#bt-srv-select option').allTextContents();
  assert.ok(!srvOpts.some(t => /peluquer/i.test(t)), 'Catálogo de servicios filtrado a Veterinaria');
  for (const w of [1440, 1280, 1100]) {
    await p.setViewportSize({ width: w, height: 900 });
    await p.waitForTimeout(80);
    const ok = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(ok, true, `Sin desbordamiento horizontal a ${w}px`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });

  // 1b. Al entrar desde el menú: formulario vacío sin insignia azul "En curso" junto al título
  assert.equal(await p.isVisible('#batch-status-badge'), false, 'Sin insignia azul fija "En curso" junto al título');
  assert.equal(await p.locator('#b-client-search').inputValue(), '', 'Cliente vacío por defecto');
  assert.equal(await p.locator('#batch-tasks-list > div').count(), 0, 'Sin actuaciones prerrellenadas');
  assert.equal(await p.locator('#batch-rows-list > div').count(), 0, 'Sin mascotas prerrellenadas');
  assert.equal(await p.isDisabled('#save-batch-draft-btn'), true, 'Guardar lote en curso deshabilitado sin cliente');
  assert.equal(await p.isDisabled('#confirm-batch-btn'), true, 'Confirmar deshabilitado con formulario vacío');

  // 2. Seleccionar Protectora Huellas del Sur + aplicar protocolo Microchip + Pasaporte + añadir 3 mascotas
  await p.fill('#b-client-search', 'Protectora Huellas del Sur');
  await p.locator('#b-client-results .ac-opt').first().click();
  await p.locator('[data-apply-tpl="tpl-id-pass"]').click();
  // Seleccionar las 3 primeras mascotas (Bruma, Canela, Duke o orden alfabético)
  await p.fill('#scan-pet-input', 'Canela'); await p.locator('#scan-suggestions .scan-opt').first().click();
  await p.fill('#scan-pet-input', 'Bruma'); await p.locator('#scan-suggestions .scan-opt').first().click();
  await p.fill('#scan-pet-input', 'Duke'); await p.locator('#scan-suggestions .scan-opt').first().click();
  assert.equal(await p.locator('#b-billing-dest').inputValue(), 'per-visit-draft', 'Preselecciona 1 borrador por consulta para pagador mensual');
  assert.ok(await p.isVisible('#batch-shelter-pill'), 'Insignia tarifa convenio protectora visible');
  assert.ok(await p.isVisible('#batch-monthly-pill'), 'Insignia facturación mensual visible');
  const initPvps = await p.locator('.bt-inline-pvp').evaluateAll(els => els.map(e => Number(e.value)));
  assert.deepEqual(initPvps, [25, 16], 'Tarifas convenio protectora aplicadas en Microchip + Pasaporte');

  // 2b. Filtro unificado: aplica tanto al selector superior como a la lista de mascotas ya seleccionadas (incluso con el selector oculto)
  await p.click('#toggle-picker-btn');
  assert.equal(await p.isVisible('#pet-picker-panel'), false, 'Selector oculto');
  assert.equal(await p.isVisible('#batch-pet-filter-bar'), true, 'Barra de filtro sigue visible con selector oculto');
  await p.fill('#picker-search', 'Bruma');
  assert.equal(await p.locator('#batch-rows-list > div').count(), 1, 'Lista seleccionada filtrada a 1 mascota (Bruma)');
  assert.equal(await p.innerText('#selected-count-heading'), '1 / 3', 'Contador refleja visibles / totales en el lote');
  assert.ok(await p.isVisible('#batch-rows-filter-banner'), 'Aviso de filtro activo visible');
  assert.equal(await p.innerText('#sum-count'), '3', 'El resumen mantiene las 3 mascotas del lote aunque haya filtro');
  // Personalizar observación de Bruma filtrada y limpiar filtro
  await p.locator('#batch-rows-list input[data-field="note"]').first().fill('Observación filtrada para Bruma');
  await p.click('#picker-clear-filters-btn');
  assert.equal(await p.locator('#batch-rows-list > div').count(), 3, 'Todas las mascotas vuelven a mostrarse al limpiar filtro');
  assert.equal(await p.locator('#batch-rows-list input[data-field="note"]').nth(1).inputValue(), 'Observación filtrada para Bruma', 'Dato editado en la fila correcta');
  await p.click('#toggle-picker-btn');

  // 3. Fecha real, pasaporte correlativo, excepción por mascota, dejar 1 consulta abierta y confirmar
  await p.fill('#b-date', '2026-12-20');
  await p.fill('#b-common-exam', 'Exploración física grupal sin incidencias.');
  // Introducir pasaporte en fila 0 y propagar correlativo
  await p.locator('.pass-row-input').first().fill('ES2800990001');
  await p.locator('.prop-pass-btn').first().click();
  const passVals = await p.locator('.pass-row-input').evaluateAll(els => els.map(e => e.value));
  assert.deepEqual(passVals, ['ES2800990001', 'ES2800990002', 'ES2800990003'], 'Pasaportes correlativos generados');

  // Marcar la 3ª mascota para dejar su consulta abierta (En consulta)
  await p.locator('[data-toggle-open="2"]').click();
  assert.match(await p.innerText('#sum-count'), /1 abierta/);

  // Comprobar conflicto de microchip duplicado contra censo existente (chip de Kira)
  await p.locator('.chip-row-input').first().fill('941000024819204');
  assert.ok(await p.isVisible('#sum-dup-warning'), 'Detecta microchip ya asignado en el censo');
  assert.equal(await p.isDisabled('#confirm-batch-btn'), true, 'Bloquea confirmación con chip duplicado');
  // Corregir chip válido único
  await p.locator('.chip-row-input').first().fill('941000099900001');
  await p.locator('.chip-row-input').nth(1).fill('941000099900002');
  await p.locator('.chip-row-input').nth(2).fill('941000099900003');
  assert.equal(await p.isDisabled('#confirm-batch-btn'), false);

  // Verificar que el profesional empieza vacío y bloquea confirmación hasta elegirlo
  assert.equal(await p.locator('#b-vet').inputValue(), '', 'Profesional vacío por defecto en nuevo lote');
  await p.click('#confirm-batch-btn');
  assert.equal(await p.locator('#batch-result-box').isHidden(), true, 'No registra lote sin profesional');
  await p.selectOption('#b-vet', 'Dra. Marta Gómez');

  await p.click('#confirm-batch-btn');
  await p.waitForSelector('#batch-result-box:not([hidden])');
  const st1 = await state();
  const batch1 = st1.batchHistory[0];
  assert.equal(batch1.dateIso, '2026-12-20', 'Fecha real respetada');
  assert.equal(batch1.visitIds.length, 3, 'Se generan 3 consultas (1 por mascota)');
  const visits1 = batch1.visitIds.map(id => st1.visits.find(v => v.id === id));
  assert.equal(visits1.filter(v => v.status === 'Finalizada').length, 2);
  assert.equal(visits1.filter(v => v.status === 'En consulta').length, 1);
  assert.ok(visits1.every(v => v.temp === ''), 'No inventa temperatura vital');
  assert.ok(visits1.every(v => v.exam.includes('Exploración física grupal')), 'Guarda exploración común en exam');
  assert.ok(visits1.every(v => v.invoiceId && v.invoiceId.startsWith('draft-visit-')), '1 borrador individual por consulta');

  // Descargar parte PDF y CSV desde resultado
  const [dlCsv] = await Promise.all([p.waitForEvent('download'), p.click('#batch-res-csv-btn')]);
  const csvText = readFileSync(await dlCsv.path(), 'utf8');
  assert.ok(csvText.includes('ES2800990001') && csvText.includes('941000099900001'), 'Parte CSV contiene chips y pasaportes');
  const [dlPdf] = await Promise.all([p.waitForEvent('download'), p.click('#batch-res-pdf-btn')]);
  const pdfBytes = readFileSync(await dlPdf.path());
  assert.equal(pdfBytes.subarray(0, 4).toString(), '%PDF', 'Parte PDF válido');

  // 4. Pestaña Historial de lotes
  await p.click('#tab-btn-historial');
  await p.waitForSelector('#panel-historial:not([hidden])');
  assert.ok((await p.locator('#hist-list .hist-row').count()) >= 2, 'Historial muestra lotes registrados');
  assert.ok(await p.isVisible('#hd-pdf-btn') && await p.isVisible('#hd-csv-btn'), 'Acciones de parte en historial');

  // 5. Segundo lote: cliente ordinario (Carlos Mendoza) -> preselecciona 1 borrador conjunto, emitable y cobrable en Facturación!
  await p.click('#tab-btn-nuevo');
  await p.click('#new-empty-batch-btn');
  await p.fill('#b-client-search', 'Carlos Mendoza');
  await p.locator('#b-client-results .ac-opt').first().click();
  assert.equal(await p.locator('#b-billing-dest').inputValue(), 'batch-draft', 'Preselecciona 1 borrador conjunto para cliente ordinario');
  // Aplicar protocolo rápido "Campaña vacunación anual"
  await p.locator('[data-apply-tpl="tpl-annual-vax"]').click();
  // Añadir mascota de Carlos (Kira)
  await p.click('#picker-select-all-btn');
  await p.click('#picker-add-checked-btn');
  // Verificar que el profesional empieza vacío y bloquea confirmación hasta elegirlo
  assert.equal(await p.locator('#b-vet').inputValue(), '', 'Profesional vacío por defecto en nuevo lote');
  await p.click('#confirm-batch-btn');
  assert.equal(await p.locator('#batch-result-box').isHidden(), true, 'No registra lote sin profesional');
  await p.selectOption('#b-vet', 'Dra. Marta Gómez');

  await p.click('#confirm-batch-btn');
  await p.waitForSelector('#batch-result-box:not([hidden])');
  const st2 = await state();
  const batch2 = st2.batchHistory[0];
  const jointDraft = st2.invoices.find(i => i.id === batch2.invoiceId);
  assert.ok(jointDraft && jointDraft.isDraft && jointDraft.batchId === batch2.id, 'Borrador conjunto vinculado al lote');

  // Ir a Facturación y comprobar que el borrador conjunto de lote ES EMITIBLE (sin bloqueo "Lote compartido")
  await go('facturacion/Facturacion.html?invoiceId=' + encodeURIComponent(jointDraft.id));
  await p.waitForSelector('#doc-drawer[open]');
  assert.equal(await p.isDisabled('#dr-emit-btn'), false, 'Borrador conjunto de lote se puede emitir en Facturación');
  assert.ok(await p.locator('#doc-drawer a:has-text("Abrir lote")').count() >= 1, 'Enlace directo al lote desde Facturación');
  await p.click('#dr-emit-btn');
  const st3 = await state();
  const issuedBatchInv = st3.invoices.find(i => i.draftRef === jointDraft.id);
  assert.ok(issuedBatchInv && !issuedBatchInv.isDraft && /^FV\d{4}-\d{4}$/.test(issuedBatchInv.id), 'Factura de lote emitida en serie Veterinaria: ' + issuedBatchInv?.id);
  assert.equal(st3.batchHistory.find(b => b.id === batch2.id)?.invoiceId, issuedBatchInv.id, 'Historial de lote actualizado con nº factura');

  // 5b. Lotes en curso simultáneos de distintos profesionales en Historial de lotes (guardar, crear otro, retomar y confirmar)
  await go('operacion-lote/OperacionLote.html');
  await p.fill('#b-client-search', 'Protectora Huellas del Sur');
  await p.locator('#b-client-results .ac-opt').first().click();
  await p.locator('[data-apply-tpl="tpl-id-pass"]').click();
  await p.selectOption('#b-vet', 'Dra. Elena Pastor');
  await p.click('#save-batch-draft-btn');
  assert.ok(await p.isVisible('#goto-in-progress-btn'), 'Botón rápido de lotes en curso visible');
  assert.equal(await p.innerText('#tab-count-inprogress'), '1 en curso');
  // Al recargar o volver al menú, la insignia azul junto al título NO aparece, solo la amarilla "1 en curso"
  await go('operacion-lote/OperacionLote.html');
  assert.equal(await p.isVisible('#batch-status-badge'), false, 'Al volver al menú no aparece insignia azul junto al título');
  assert.equal(await p.isVisible('#goto-in-progress-btn'), true, 'Sí aparece la etiqueta amarilla "1 en curso" arriba a la derecha');
  // Iniciar un segundo lote en curso de otro profesional/cliente directamente en el formulario vacío
  await p.fill('#b-client-search', 'Carlos Mendoza');
  await p.locator('#b-client-results .ac-opt').first().click();
  await p.locator('[data-apply-tpl="tpl-annual-vax"]').click();
  await p.selectOption('#b-vet', 'Dr. Alejandro Vidal');
  await p.click('#picker-select-all-btn');
  await p.click('#picker-add-checked-btn');
  await p.click('#save-batch-draft-btn');
  assert.equal(await p.innerText('#tab-count-inprogress'), '2 en curso', 'Dos lotes en curso guardados simultáneamente');
  // Ir a Historial de lotes filtrado por En curso y retomar el de Dra. Elena Pastor
  await p.click('#goto-in-progress-btn');
  await p.waitForSelector('#panel-historial:not([hidden])');
  assert.equal(await p.locator('#hist-status-filter').inputValue(), 'in_progress');
  assert.equal(await p.locator('#hist-list .hist-row').count(), 2, 'Historial muestra ambos lotes en curso');
  await p.selectOption('#hist-vet-filter', 'Dra. Elena Pastor');
  assert.equal(await p.locator('#hist-list .hist-row').count(), 1, 'Filtro por profesional en historial');
  await p.click('#hd-resume-btn');
  await p.waitForSelector('#panel-nuevo:not([hidden])');
  assert.equal(await p.locator('#b-vet').inputValue(), 'Dra. Elena Pastor', 'Profesional restaurado al retomar lote en curso');
  // Descartar el otro lote en curso desde el historial
  await p.click('#tab-btn-historial');
  await p.selectOption('#hist-vet-filter', 'Dr. Alejandro Vidal');
  await p.click('#hd-delete-draft-btn');
  await p.waitForSelector('#delete-draft-dialog[open]');
  await p.click('#delete-draft-confirm');
  assert.equal(await p.innerText('#tab-count-inprogress'), '1 en curso', 'Lote en curso eliminado correctamente');

  // 6. Accesos contextuales en Clientes y Consultas
  await go('clientes/Clientes.html?clientId=cli-shelter');
  assert.ok(await p.locator('main a:has-text("Consultas en Lote")').isVisible(), 'Acceso directo en Clientes para protectora');
  await go('consultas/Consultas.html');
  assert.ok(await p.locator('main a:has-text("Consultas en Lote")').isVisible(), 'Acceso directo en cabecera de Consultas');

  assert.deepEqual(errors, [], 'Cero errores de consola');
  console.log('OK: Consultas en Lote (protocolos, tarifa protectora, pasaporte correlativo, consulta abierta, borradores individuales y conjuntos emitibles en Facturación, historial, PDF/CSV y accesos).');
} finally {
  await browser.close();
}
