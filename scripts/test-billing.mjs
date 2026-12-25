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
  const v = process.argv[3] || 'test';
  const go = rel => p.goto(new URL('screens/' + rel + (rel.includes('?') ? '&' : '?') + 'v=' + v, base).href);
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')));
  const count = s => p.locator(s).count();

  await go('facturacion/Facturacion.html');
  await p.evaluate(() => document.fonts.ready);

  // 1. Estructura principal: ancho completo, sin panel derecho fijo, 4 tarjetas KPI, botón Libro registro PDF sin funcionalidad
  assert.equal(await p.title(), 'Facturación — VetElRocho');
  assert.equal(await count('#invoice-detail-panel'), 0, 'Sin panel lateral fijo');
  assert.equal(await count('#bill-mode-filter'), 0, 'Desplegable de modalidad eliminado');
  assert.equal(await count('#billing-summary [data-card]'), 4, '4 tarjetas KPI');
  assert.ok(await p.isVisible('#open-recap-btn'), 'Botón Recapitulativa mensual');
  assert.ok(await p.isVisible('#income-book-pdf-btn'), 'Botón Libro registro PDF');
  assert.equal(await count('#open-347-btn'), 0, 'Botón Modelo 347 retirado de Facturación (movido a Informes)');
  assert.ok(await p.isVisible('#export-csv-btn'), 'Botón Exportar CSV');
  assert.equal(await p.isDisabled('#export-csv-btn'), true, 'Exportar CSV deshabilitado sin selección');
  await p.locator('#invoices-list article input[type="checkbox"]').first().check();
  assert.equal(await p.isDisabled('#export-csv-btn'), false, 'Exportar CSV habilitado al seleccionar filas');
  const [dlBillCsv] = await Promise.all([p.waitForEvent('download'), p.click('#export-csv-btn')]);
  assert.match(dlBillCsv.suggestedFilename(), /^Facturacion-.*\.csv$/);
  await p.click('#bill-clear-selection');
  assert.equal(await p.isDisabled('#export-csv-btn'), true, 'Exportar CSV deshabilitado al deseleccionar');

  // Click en Libro de Ingresos: abre diálogo con descarga PDF y CSV sin mutar estado
  const beforeBook = await state();
  await p.click('#income-book-pdf-btn');
  await p.waitForSelector('#income-book-dialog[open]');
  assert.ok(await p.isVisible('#income-book-download-pdf'), 'Opción PDF en Libro de Ingresos');
  assert.ok(await p.isVisible('#income-book-download-csv'), 'Opción CSV en Libro de Ingresos');
  await p.click('#close-income-book-btn');
  await p.waitForSelector('#income-book-dialog', { state: 'hidden' });
  assert.deepEqual(await state(), beforeBook, 'Libro de Ingresos no altera el estado');

  // 2. Cero desbordamiento horizontal en 1440, 1280 y 1100
  for (const width of [1440, 1280, 1100]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(120);
    const ok = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(ok, true, `Sin desbordamiento horizontal a ${width}px`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });

  // 3. Filtros por actividad económica (Veterinaria, Tienda, Peluquería)
  await p.click('[data-activity="grooming"]');
  const groomCount = parseInt(await p.innerText('#invoices-count'), 10);
  assert.ok(groomCount >= 3, `Facturas/borradores de Peluquería (${groomCount})`);
  await p.click('[data-activity="shop"]');
  const shopCount = parseInt(await p.innerText('#invoices-count'), 10);
  assert.ok(shopCount >= 3, `Facturas/borradores de Tienda (${shopCount})`);
  await p.click('[data-activity="vet"]');
  const vetCount = parseInt(await p.innerText('#invoices-count'), 10);
  assert.ok(vetCount >= 10, `Facturas/borradores de Veterinaria (${vetCount})`);
  await p.click('#billing-reset');

  // 4. Emisión individual usando series diferenciadas configuradas en Clínica (FV2026 / FT2026 / FP2026)
  await p.click('[data-activity="grooming"]');
  await p.click('#billing-summary [data-card="drafts"]');
  const firstGroomDraft = p.locator('#invoices-list article[data-invoice-id]').first();
  const groomDraftId = await firstGroomDraft.getAttribute('data-invoice-id');
  await firstGroomDraft.locator('[data-act="issue"]').click();
  // Si era mensual, confirmar
  if (await p.locator('#monthly-dialog[open]').count()) await p.click('#issue-monthly');
  const stAfterGroom = await state();
  const emittedGroom = stAfterGroom.invoices.find(i => i.draftRef === groomDraftId);
  assert.ok(emittedGroom, 'Borrador de peluquería emitido');
  assert.match(emittedGroom.id, /^FP\d{4}-\d{4}$/, `Serie de peluquería respetada: ${emittedGroom.id}`);

  // 5. Abrir Drawer lateral de detalle, descargar PDF real y emitir Factura Rectificativa
  await p.click('#billing-reset');
  await p.fill('#invoice-search-input', emittedGroom.id);
  await p.locator(`article[data-invoice-id="${emittedGroom.id}"]`).click();
  await p.waitForSelector('#doc-drawer[open]');
  assert.equal(await p.innerText('#doc-drawer-title'), emittedGroom.id);

  // Ver PDF y descargar PDF
  await p.click('#dr-pdf-view');
  await p.waitForSelector('#pdf-dialog[open] iframe[src^="blob:"]');
  await p.click('#close-pdf');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#dr-pdf-dl')]);
  const pdfBytes = readFileSync(await dl.path());
  assert.equal(pdfBytes.subarray(0, 4).toString(), '%PDF', 'PDF generado válido');

  // Emitir rectificativa total (serie RP2026-XXXX al ser peluquería con series diferenciadas)
  await p.click('#dr-rectify-btn');
  await p.waitForSelector('#rectify-dialog[open]');
  await p.fill('#rect-reason-note', 'Prueba abono total');
  await p.click('#rectify-form [type="submit"]');
  await p.waitForSelector('#rectify-dialog', { state: 'hidden' });
  const stAfterRect = await state();
  const rectInv = stAfterRect.invoices.find(i => i.corrects === emittedGroom.id);
  assert.ok(rectInv, 'Factura rectificativa creada');
  assert.equal(rectInv.documentType, 'Rectificativa');
  assert.match(rectInv.id, /^RP\d{4}-\d{4}$/, `Serie rectificativa por actividad respetada: ${rectInv.id}`);
  assert.ok(rectInv.items[0].unitPrice < 0, 'Abono con importe negativo');
  await p.click('#close-doc-drawer');

  // 6. Asistente de Facturación Recapitulativa Mensual (Protectora Huellas del Sur)
  await p.click('#billing-reset');
  // Verificar botones de acción sin recorte y 'Borrador' sin font-mono
  const uiChecks = await p.evaluate(() => {
    const actBtns = [...document.querySelectorAll('#invoices-list .actions button')];
    const iconsOk = actBtns.length > 0 && actBtns.every(b => {
      const cs = getComputedStyle(b);
      const ic = b.querySelector('.material-symbols-outlined');
      return cs.paddingLeft === '0px' && ic && ic.getBoundingClientRect().width >= 16;
    });
    const draftSpan = [...document.querySelectorAll('#invoices-list article span')].find(s => s.textContent.trim() === 'Borrador');
    const draftNotMono = draftSpan ? !draftSpan.classList.contains('font-mono') : true;
    return { iconsOk, draftNotMono };
  });
  assert.equal(uiChecks.iconsOk, true, 'Iconos de acción sin recorte horizontal');
  assert.equal(uiChecks.draftNotMono, true, 'Borrador sin font-mono');

  await p.click('#open-recap-btn');
  await p.waitForSelector('#recap-dialog[open]');
  assert.equal(await p.locator('select#recap-year').count(), 1, 'Selector de año en recapitulativa');
  assert.equal(await p.locator('select#recap-month').count(), 1, 'Selector de mes en recapitulativa');
  const recapCount = parseInt(await p.innerText('#recap-candidates-count'), 10);
  assert.ok(recapCount >= 1, `Borradores elegibles para recapitulativa (${recapCount})`);
  await p.click('#confirm-recap-btn');
  await p.waitForSelector('#recap-dialog', { state: 'hidden' });
  const stAfterRecap = await state();
  const newRecap = stAfterRecap.invoices.find(i => i.documentType === 'Recapitulativa' && /^RECV\d{4}-\d{4}$/.test(i.id));
  assert.ok(newRecap, 'Factura recapitulativa emitida con serie RECV según Clínica');
  const recapYm = newRecap.origin.match(/20\d{2}-\d{2}/)[0];
  await p.click('#close-doc-drawer');

  // 6B. Detectar recapitulativa ya existente sin borradores pendientes
  await p.click('#open-recap-btn');
  await p.waitForSelector('#recap-dialog[open]');
  await p.selectOption('#recap-year', recapYm.slice(0, 4));
  await p.selectOption('#recap-month', recapYm.slice(5, 7));
  await p.selectOption('#recap-activity', 'vet');
  assert.ok(await p.isVisible('#recap-existing-alert'), 'Aviso de recapitulativa ya existente visible');
  assert.match(await p.innerText('#recap-existing-alert'), new RegExp(newRecap.id));
  await p.click('#close-recap-btn');

  // 6C. Inyectar dos borradores pendientes en ese mismo mes y probar: incluir en existente + emitir rectificativa
  await p.evaluate((ym) => {
    const st = JSON.parse(localStorage.getItem('vetelrocho_state_v2'));
    st.invoices.unshift(
      { id: 'draft-extra-1', activityId: 'vet', isDraft: true, documentType: 'Borrador', date: ym + '-20', origin: 'Consulta / Visita · EXTRA1', ownerClientId: 'cli-shelter', payerClientId: 'cli-shelter', petId: 'pet5', petLabel: 'Canela (Perro)', status: 'Borrador', method: '—', paidAmount: 0, items: [{ desc: 'Cura extra 1', qty: 1, unitPrice: 25, iva: 21 }] },
      { id: 'draft-extra-2', activityId: 'vet', isDraft: true, documentType: 'Borrador', date: ym + '-21', origin: 'Consulta / Visita · EXTRA2', ownerClientId: 'cli-shelter', payerClientId: 'cli-shelter', petId: 'pet6', petLabel: 'Bruma (Gato)', status: 'Borrador', method: '—', paidAmount: 0, items: [{ desc: 'Cura extra 2', qty: 1, unitPrice: 30, iva: 21 }] }
    );
    localStorage.setItem('vetelrocho_state_v2', JSON.stringify(st));
  }, recapYm);
  await p.reload();
  await p.click('#open-recap-btn');
  await p.waitForSelector('#recap-dialog[open]');
  await p.selectOption('#recap-year', recapYm.slice(0, 4));
  await p.selectOption('#recap-month', recapYm.slice(5, 7));
  await p.selectOption('#recap-activity', 'vet');
  const alertTxt = await p.innerText('#recap-existing-alert');
  assert.match(alertTxt, /día 15 del mes siguiente/i, 'Menciona el plazo del día 15 del mes siguiente');
  // Desmarcar el segundo borrador para incluir primero solo draft-extra-1 en la recapitulativa existente
  await p.locator('.recap-item-chk[value="draft-extra-2"]').uncheck();
  await p.click('#confirm-recap-btn');
  await p.waitForSelector('#recap-dialog', { state: 'hidden' });
  const stAfterInclude = await state();
  const updatedRecap = stAfterInclude.invoices.find(i => i.id === newRecap.id);
  assert.ok(updatedRecap.items.some(it => /Cura extra 1/.test(it.desc)), 'Borrador incluido en la recapitulativa existente');
  await p.click('#close-doc-drawer');

  // Ahora emitir rectificativa con el segundo borrador pendiente (draft-extra-2)
  await p.click('#open-recap-btn');
  await p.waitForSelector('#recap-dialog[open]');
  await p.selectOption('#recap-year', recapYm.slice(0, 4));
  await p.selectOption('#recap-month', recapYm.slice(5, 7));
  await p.selectOption('#recap-activity', 'vet');
  await p.locator('input[name="recap-existing-action"][value="rectify"]').check();
  await p.click('#confirm-recap-btn');
  await p.waitForSelector('#recap-dialog', { state: 'hidden' });
  const stAfterRecapRect = await state();
  const recapRect = stAfterRecapRect.invoices.find(i => i.documentType === 'Rectificativa' && i.corrects === newRecap.id);
  assert.ok(recapRect, 'Rectificativa emitida desde el asistente recapitulativo');
  await p.click('#close-doc-drawer');

  // 7. Cambiar Configuración → Clínica a Serie Única + Periodicidad Mensual y comprobar numeración
  await go('configuracion-clinica/ConfiguracionClinica.html');
  await p.click('#clinic-tab-billing');
  await p.click('#cl-series-mode-single');
  await p.click('#cl-series-period-monthly');
  await p.click('#clinic-panel-billing button[type="submit"]');

  await go('facturacion/Facturacion.html');
  await p.click('#billing-summary [data-card="drafts"]');
  const nextDraftRow = p.locator('#invoices-list article[data-invoice-id]:has([data-act="issue"])').first();
  const nextDraftId = await nextDraftRow.getAttribute('data-invoice-id');
  await nextDraftRow.locator('[data-act="issue"]').click();
  if (await p.locator('#monthly-dialog[open]').count()) await p.click('#issue-monthly');
  const stMonthly = await state();
  const monthlyIssued = stMonthly.invoices.find(i => i.draftRef === nextDraftId);
  assert.ok(monthlyIssued, 'Borrador emitido tras cambiar configuración de serie');
  assert.match(monthlyIssued.id, /^F\d{6}-\d{4}$/, `Serie única mensual aplicada: ${monthlyIssued.id}`);

  // 8. Pestaña Presupuestos renovada: nuevo presupuesto, añadir servicio del catálogo, PDF y convertir a borrador
  await p.click('[data-section="presupuestos"]');
  assert.equal(await count('#quotes-summary [data-qcard]'), 4, '4 tarjetas KPI en Presupuestos');
  await p.click('#new-quote-btn');
  await p.waitForSelector('#quote-drawer[open]');
  const qId = await p.innerText('#quote-drawer-title');
  assert.match(qId, /^P\d{6}-\d{4}$/, `Serie de presupuesto sincronizada con periodicidad mensual: ${qId}`);
  await p.click('#qd-add-form [type="submit"]');
  await p.click('#qd-convert-btn');
  await p.waitForSelector('#doc-drawer[open]');
  assert.equal(await p.innerText('#doc-drawer-title'), 'Borrador sin numerar');
  await p.click('#close-doc-drawer');

  assert.deepEqual(errors, [], 'Cero errores de consola/página');
  console.log('OK Facturación: ancho completo, actividades, series dinámicas (anual/mensual/diferenciada/única), drawer, PDF, rectificativa, recapitulativa, Presupuestos y Libro registro PDF.');
} finally {
  await browser.close();
}
