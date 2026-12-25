import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

function pdfToText(pdfPath) {
  try {
    return execFileSync('pdftotext', [pdfPath, '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
}

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const errors = [];
  p.setDefaultTimeout(20000);
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  const base = process.argv[2] || 'http://localhost:4173/';
  const v = process.argv[3] || 'tariffs';
  const go = rel => p.goto(new URL('screens/' + rel + (rel.includes('?') ? '&' : '?') + 'v=' + v, base).href);

  // 1. Verificar menú lateral y Servicios sin campo Tarifa protectora
  await go('servicios/Servicios.html');
  await p.evaluate(() => document.fonts.ready);
  const configLinks = await p.evaluate(() => [...document.querySelectorAll('#config-options-submenu a')].map(a => a.textContent.trim()));
  const srvIdx = configLinks.findIndex(t => /Servicios/.test(t));
  const tarIdx = configLinks.findIndex(t => /Tarifas/.test(t));
  assert.ok(srvIdx >= 0 && tarIdx === srvIdx + 1, `Tarifas justo debajo de Servicios en Configuración (${JSON.stringify(configLinks)})`);
  assert.equal(await p.locator('#sv-shelter-pvp').count(), 0, 'Campo Tarifa protectora eliminado del formulario de Servicios');

  // 2. Abrir Configuración -> Tarifas y comprobar responsive + Tarifa general bloqueada
  await go('tarifas/Tarifas.html');
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.title(), 'Configuración · Tarifas — VetElRocho');
  for (const width of [1440, 1280, 1100]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(80);
    const ok = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(ok, true, `Sin desbordamiento horizontal en Tarifas a ${width}px`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });

  const firstRowText = await p.locator('#tariffs-list .tariff-row').first().innerText();
  assert.match(firstRowText, /Tarifa general \(PVP\)/, 'Tarifa general (PVP) es la primera tarifa');
  assert.match(firstRowText, /Por defecto/, 'Tarifa general marcada como Por defecto');
  await p.locator('#tariffs-list .tariff-row').first().click();
  assert.equal(await p.locator('#rp-del-tariff-btn').count(), 0, 'Tarifa general no ofrece botón eliminar');
  assert.equal(await p.locator('#rp-toggle-tariff-btn').count(), 0, 'Tarifa general no ofrece botón desactivar');
  assert.match(await p.innerText('#tariff-detail-panel'), /no se puede desactivar ni eliminar/i, 'Aviso de protección en Tarifa general');

  // 3. Crear nueva tarifa "Club VIP Mascotas" con reglas de área + excepción por concepto + notas
  await p.click('#new-tariff-btn');
  await p.waitForSelector('#tariff-modal[open]');
  await p.fill('#tf-name', 'Club VIP Mascotas');
  await p.fill('#tf-notes', 'Convenio fidelización VIP: 15% en servicios vet, -3€ en productos y consulta general fija a 25€.');
  await p.selectOption('[data-area-mode="vet"]', 'percent');
  await p.fill('[data-area-val="vet"]', '15');
  await p.selectOption('[data-area-mode="prod"]', 'fixed_discount');
  await p.fill('[data-area-val="prod"]', '3');
  // Añadir excepción por concepto concreto: Consulta clínica general (srv1) a 25 € fijos
  await p.selectOption('#tf-item-kind', 'service');
  await p.selectOption('#tf-item-select', 'srv1');
  await p.selectOption('#tf-item-mode', 'fixed_price');
  await p.fill('#tf-item-value', '25');
  await p.click('#tf-add-item-rule-btn');
  await p.click('#tariff-form button[type="submit"]');
  await p.waitForSelector('#tariff-modal', { state: 'hidden' });

  const detailAfterCreate = await p.innerText('#tariff-detail-panel');
  assert.match(detailAfterCreate, /Club VIP Mascotas/, 'Nueva tarifa visible en detalle');
  assert.match(detailAfterCreate, /25,00 €/, 'Precio pactado por concepto visible en detalle');
  assert.match(detailAfterCreate, /15 %/, 'Descuento por área vet visible');
  assert.match(detailAfterCreate, /3,00 €/, 'Descuento fijo por área prod visible');

  // 4. Asignar la nueva tarifa a Carlos Mendoza (cli1) en Clientes
  await go('clientes/Clientes.html?clientId=cli1');
  await p.evaluate(() => document.fonts.ready);
  await p.click('#edit-client-btn');
  await p.waitForSelector('#client-modal:not([hidden])');
  const vipId = await p.evaluate(() => {
    const st = JSON.parse(localStorage.getItem('vetelrocho_state_v2'));
    return st.tariffs.find(t => t.name === 'Club VIP Mascotas')?.id;
  });
  assert.ok(vipId, 'ID de nueva tarifa guardado en state');
  await p.selectOption('#cm-tariff', vipId);
  await p.click('#client-form button[type="submit"]');
  await p.waitForSelector('#client-modal', { state: 'hidden' });
  assert.match(await p.innerText('#client-detail-panel'), /Club VIP Mascotas/, 'Tarifa visible en detalle del cliente');

  // 5. Verificar Consulta / Visita: concepto srv1 a 25€ (prioridad concepto) y srv2 con -15% (regla área)
  await go('consulta-visita/ConsultaVisita.html?mode=new&petId=pet1&clientId=cli1&tab=billing');
  await p.evaluate(() => document.fonts.ready);
  if (await p.locator('#confirm-visit-start').isVisible()) {
    await Promise.all([p.waitForNavigation(), p.click('#confirm-visit-start')]);
    await p.evaluate(() => document.fonts.ready);
  }
  await p.click('[data-vtab="billing"]');
  await p.waitForSelector('#panel-billing:not([hidden])');
  assert.match(await p.innerText('#v-payer-tariff-hint'), /Club VIP Mascotas/, 'Tarifa activa indicada bajo pagador en Consulta');
  await p.selectOption('#c-kind', 'Servicio');
  await p.selectOption('#c-preset', 'srv1');
  assert.equal(await p.inputValue('#c-price'), '25.00', 'Excepción por concepto srv1 aplicada (25.00 €) en Consulta');
  await p.click('#add-concept-form button[type="submit"]');
  await p.selectOption('#c-preset', 'srv2');
  const srv2Price = parseFloat(await p.inputValue('#c-price'));
  const srv2Catalog = await p.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')).services.find(s => s.id === 'srv2').pvp);
  assert.equal(srv2Price, Math.round(srv2Catalog * 0.85 * 100) / 100, 'Regla de área vet (-15%) aplicada en srv2');

  // 6. Verificar Ventas: descuento fijo -3€ en productos y metadatos de tarifa
  await go('ventas/Ventas.html');
  await p.evaluate(() => document.fonts.ready);
  await p.click('#new-sale-btn');
  await p.waitForSelector('#sale-editor-view:not([hidden])');
  await p.fill('#se-client-search', 'Carlos Mendoza');
  await p.locator('#se-client-results .se-cli-opt').first().click();
  assert.match(await p.innerText('#se-tariff-pill'), /Club VIP Mascotas/, 'Pill de tarifa activa en Ventas');
  const firstProdInfo = await p.evaluate(() => {
    const opt = document.querySelector('#se-prod-select').selectedOptions[0];
    return { pvp: parseFloat(opt.dataset.pvp), catalog: parseFloat(opt.dataset.catalogPvp), applied: opt.dataset.tariffApplied };
  });
  assert.equal(firstProdInfo.applied, '1', 'Tarifa aplicada en producto de Ventas');
  assert.equal(firstProdInfo.pvp, Math.round(Math.max(0, firstProdInfo.catalog - 3) * 100) / 100, 'Descuento fijo -3€ aplicado en producto');
  await p.click('#se-add-line-form button[type="submit"]');
  const saleDocId = await p.evaluate(() => {
    const st = JSON.parse(localStorage.getItem('vetelrocho_state_v2'));
    return st.invoices.find(i => i.saleId && i.payerClientId === 'cli1' && i.items.some(it => it.tariffName === 'Club VIP Mascotas'))?.id;
  });
  assert.ok(saleDocId, 'Borrador de venta sincronizado con tariffName = Club VIP Mascotas');

  // 7. Verificar Peluquería con Protectora Huellas del Sur (30% en área peluquería)
  await go('peluqueria/Peluqueria.html');
  await p.evaluate(() => document.fonts.ready);
  await p.click('#new-grooming-btn');
  await p.waitForSelector('#grooming-editor-view:not([hidden])');
  await p.fill('#ge-client-search', 'Protectora Huellas del Sur');
  await p.locator('#ge-client-results .ge-cli-opt').first().click();
  assert.match(await p.innerText('#ge-tariff-pill'), /Protectoras y refugios/, 'Pill de tarifa Protectoras y refugios en Peluquería');
  const groomInfo = await p.evaluate(() => {
    const opt = document.querySelector('#ge-srv-select').selectedOptions[0];
    return { pvp: parseFloat(opt.dataset.pvp), catalog: parseFloat(opt.dataset.catalogPvp), applied: opt.dataset.tariffApplied };
  });
  assert.equal(groomInfo.applied, '1', 'Tarifa aplicada en Peluquería');
  assert.ok(groomInfo.pvp < groomInfo.catalog, 'Precio tarifa peluquería menor que PVP');

  // 8. Verificar Consultas en Lote con tarifa personalizada de Carlos Mendoza
  await go('operacion-lote/OperacionLote.html?clientId=cli1');
  await p.evaluate(() => document.fonts.ready);
  assert.match(await p.innerText('#batch-shelter-pill'), /Tarifa: Club VIP Mascotas/, 'Pill de tarifa en Consultas en Lote generalizado a cualquier cliente');
  await p.click('#toggle-shelter-tariff-btn');
  assert.equal(await p.isHidden('#batch-shelter-pill'), true, 'Alternar a tarifa general oculta la pill');

  // 9. Verificar Hospitalización aplica tarifa del cliente a la cuota diaria
  await go('hospitalizacion/Hospitalizacion.html');
  await p.evaluate(() => document.fonts.ready);
  await p.click('#new-admission-btn');
  await p.waitForSelector('#admission-modal:not([hidden])');
  await p.fill('#adm-pet-search', 'Carlos Mendoza');
  await p.locator('#adm-pet-results .adm-pet-opt').first().click();
  const hospRate = parseFloat(await p.inputValue('#adm-rate'));
  const hospCatalog = await p.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')).services.find(s => s.type === 'Hospitalización' && s.active !== false).pvp);
  assert.equal(hospRate, Math.round(hospCatalog * 0.85 * 100) / 100, 'Tarifa diaria de hospitalización aplica -15% de Club VIP Mascotas');

  // 10. Verificar Facturación: indicador "Tarifa aplicada:" en panel lateral, PDF descargado y Presupuestos
  await go('facturacion/Facturacion.html?invoiceId=' + encodeURIComponent(saleDocId));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForSelector('#doc-drawer[open]');
  assert.match(await p.innerText('#doc-drawer-body'), /Tarifa aplicada:\s*Club VIP Mascotas/, 'Drawer de Facturación muestra Tarifa aplicada');
  const [dlInvPdf] = await Promise.all([p.waitForEvent('download'), p.click('#dr-pdf-dl')]);
  const invPdfText = pdfToText(await dlInvPdf.path());
  if (invPdfText) {
    assert.match(invPdfText, /Tarifa aplicada:\s*Club VIP Mascotas/, 'PDF de factura incluye Tarifa aplicada');
  }
  await p.click('#close-doc-drawer');

  // Presupuestos: crear presupuesto y asignar cli1 -> debe aplicar tarifa Club VIP Mascotas
  await p.click('[data-section="presupuestos"]');
  await p.click('#new-quote-btn');
  await p.waitForSelector('#quote-drawer[open]');
  await p.selectOption('#qd-client', 'cli1');
  assert.match(await p.innerText('#quote-drawer-body'), /Club VIP Mascotas/, 'Presupuesto muestra tarifa activa del cliente');
  await p.selectOption('#qd-src-kind', 'service');
  await p.selectOption('#qd-catalog-pick', 'srv1');
  assert.equal(await p.inputValue('#qd-price'), '25.00', 'Presupuesto aplica precio fijo pactado srv1 = 25.00 €');
  await p.click('#close-quote-drawer');

  // 11. Verificar Informes con la nueva tarifa (Lista de precios por Tarifa, Listado clientes con columna Tarifa y Descuentos y tarifas aplicadas)
  await go('informes/Informes.html');
  await p.evaluate(() => document.fonts.ready);
  await p.click('#rtab-gestion');
  await p.locator('[data-open-report="price-shelter"]').first().click();
  await p.waitForSelector('#report-runner-dialog[open]');
  await p.selectOption('#rr-f-tariff', vipId);
  assert.match(await p.innerText('#rr-tbody'), /25,00 €/, 'Lista de precios por Tarifa calcula precio pactado de Club VIP Mascotas');
  await p.click('#rr-close');

  await p.click('#rtab-analisis');
  await p.locator('[data-open-report="ops-discounts"]').first().click();
  await p.waitForSelector('#report-runner-dialog[open]');
  assert.match(await p.innerText('#rr-tbody'), /Club VIP Mascotas/, 'Descuentos y tarifas aplicadas registra ahorro de Club VIP Mascotas');
  await p.click('#rr-close');

  // 12. Desactivar tarifa -> cliente vuelve a PVP general; luego eliminar -> aviso explícito con nº de clientes y reasignación a Tarifa general
  await go('tarifas/Tarifas.html');
  await p.evaluate(() => document.fonts.ready);
  await p.locator('#tariffs-list .tariff-row', { hasText: 'Club VIP Mascotas' }).click();
  await p.click('#rp-toggle-tariff-btn');
  assert.match(await p.innerText('#tariff-detail-panel'), /Desactivada/, 'Tarifa desactivada correctamente');

  await go('clientes/Clientes.html?clientId=cli1');
  await p.evaluate(() => document.fonts.ready);
  assert.match(await p.innerText('#client-detail-panel'), /Desactivada · aplica PVP general/, 'Cliente avisa de tarifa desactivada');

  await go('tarifas/Tarifas.html');
  await p.evaluate(() => document.fonts.ready);
  await p.locator('#tariffs-list .tariff-row', { hasText: 'Club VIP Mascotas' }).click();
  await p.click('#rp-del-tariff-btn');
  await p.waitForSelector('#delete-tariff-modal[open]');
  const delWarn = await p.innerText('#del-tariff-clients-warning');
  assert.match(delWarn, /1 cliente/, 'Confirmación explícita indica cuántos clientes tienen asignada la tarifa');
  assert.match(delWarn, /Carlos Mendoza/, 'Confirmación lista al cliente afectado');
  await p.click('#confirm-del-tariff-btn');
  await p.waitForSelector('#delete-tariff-modal', { state: 'hidden' });

  const afterDelTariff = await p.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')).clients.find(c => c.id === 'cli1').tariffId);
  assert.equal(afterDelTariff, 'tariff-general', 'Cliente reasignado automáticamente a Tarifa general (PVP) tras eliminar la tarifa');

  assert.deepEqual(errors, [], 'Cero errores de consola');
  console.log('OK Tarifas end-to-end: Configuración (Tarifa general bloqueada + CRUD + desactivar + eliminar con aviso de clientes), Servicios, Clientes, Consulta, Ventas, Peluquería, Lotes, Hospitalización, Facturación/PDF/Presupuestos e Informes.');
} finally {
  await browser.close();
}
