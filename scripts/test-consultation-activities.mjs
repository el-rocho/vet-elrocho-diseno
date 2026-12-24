import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const baseUrl = process.argv[2] || 'http://localhost:4173/';
const tag = process.argv[3] || 'multi-act';

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.setDefaultTimeout(8000);
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  const go = rel => p.goto(new URL('screens/' + rel + (rel.includes('?') ? '&' : '?') + 'v=' + tag, baseUrl).href);
  const getState = () => p.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')));
  const checkNoOverflow = async label => {
    const ov = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(ov, false, `Sin desbordamiento horizontal en ${label}`);
  };

  // =========================================================================
  // 1. SERVICIOS: actividad económica configurable por tipo de servicio
  // =========================================================================
  await go('servicios/Servicios.html');
  await checkNoOverflow('Servicios');
  await p.click('#new-service-type-btn');
  await p.fill('#stm-name', 'Estética felina');
  await p.selectOption('#stm-activity', 'grooming');
  await p.click('#service-type-form [type=submit]');
  let st = await getState();
  const newType = st.serviceTypes.find(t => t.name === 'Estética felina');
  assert.equal(newType?.activityId, 'grooming', 'Tipo de servicio guarda activityId=grooming');
  assert.equal(st.serviceTypes.find(t => t.id === 'st-pel')?.activityId, 'grooming');
  assert.equal(st.serviceTypes.find(t => t.id === 'st-con')?.activityId, 'vet');

  // =========================================================================
  // 2. SERIES DIFERENCIADAS: separación automática + sincronización + cobro conjunto
  // =========================================================================
  await go('consulta-visita/ConsultaVisita.html?mode=new&petId=pet1');
  await p.click('#confirm-visit-start');
  await p.waitForURL('**/*visitId=*');
  const vid1 = new URL(p.url()).searchParams.get('visitId');
  await p.click('[data-vtab="billing"]');
  await checkNoOverflow('ConsultaVisita Conceptos (Series diferenciadas)');

  const before = await getState();
  const prod1Stock0 = before.products.find(x => x.id === 'prod1').stock;
  const prod9Stock0 = before.products.find(x => x.id === 'prod9').stock;

  // 2a. Añadir Material clínico (prod9) -> debe quedarse en Veterinaria (NO Tienda)
  await p.selectOption('#c-kind', 'Venta');
  await p.selectOption('#c-preset', 'prod9');
  await p.click('#add-concept-form [type=submit]');
  st = await getState();
  assert.equal(st.sales.length, before.sales.length, 'Material clínico no crea venta en Tienda');
  assert.equal(st.visits.find(v => v.id === vid1).concepts.length, 2, 'Material clínico entra en Veterinaria');
  assert.equal(st.products.find(x => x.id === 'prod9').stock, prod9Stock0 - 1, 'Stock de material clínico descontado');

  // 2b. Añadir producto comercial (prod1, Royal Canin) -> debe crear venta vinculada en Tienda
  await p.selectOption('#c-preset', 'prod1');
  await p.click('#add-concept-form [type=submit]');
  st = await getState();
  const visit1 = st.visits.find(v => v.id === vid1);
  assert.ok(visit1.linkedSaleId, 'Se vincula una venta a la consulta');
  const linkedSale = st.sales.find(s => s.id === visit1.linkedSaleId);
  assert.equal(linkedSale.fromVisitId, vid1, 'La venta referencia la consulta de origen');
  assert.equal(st.products.find(x => x.id === 'prod1').stock, prod1Stock0 - 1, 'Stock de producto tienda descontado');
  const saleDraft = st.invoices.find(i => i.id === linkedSale.invoiceId);
  assert.equal(saleDraft.activityId, 'shop', 'Borrador de tienda con activityId=shop');
  assert.equal(saleDraft.isDraft, true);

  // 2c. Añadir servicio de Peluquería (srv22) -> debe crear trabajo vinculado en Peluquería
  await p.selectOption('#c-kind', 'Peluqueria');
  await p.selectOption('#c-preset', 'srv22');
  await p.click('#add-concept-form [type=submit]');
  st = await getState();
  const visit1b = st.visits.find(v => v.id === vid1);
  assert.ok(visit1b.linkedGroomingId, 'Se vincula un trabajo de peluquería a la consulta');
  const linkedGr = st.groomings.find(g => g.id === visit1b.linkedGroomingId);
  assert.equal(linkedGr.fromVisitId, vid1, 'Peluquería referencia la consulta de origen');
  const grDraft = st.invoices.find(i => i.id === linkedGr.invoiceId);
  assert.equal(grDraft.activityId, 'grooming', 'Borrador de peluquería con activityId=grooming');

  // Verificar los 3 bloques visuales en ConsultaVisita
  assert.equal(await p.locator('[data-activity-block="vet"]').count(), 1);
  assert.equal(await p.locator('[data-activity-block="shop"]').count(), 1);
  assert.equal(await p.locator('[data-activity-block="grooming"]').count(), 1);
  assert.equal(await p.locator('#side-activity-breakdown').isVisible(), true);
  assert.equal(await p.locator('#create-invoice-btn').isDisabled(), true, 'Botón global deshabilitado antes de finalizar consulta');
  assert.equal(await p.locator('[data-block-issue="shop"]').isEnabled(), true, 'Tienda se puede emitir individualmente por bloque');
  await checkNoOverflow('ConsultaVisita 3 bloques');

  // 2d. Verificar insignias "Desde Consulta" y profesional vacío en Ventas y Peluquería
  assert.equal(linkedSale.staff, '', 'Venta vinculada desde Consulta mantiene profesional vacío');
  assert.equal(linkedGr.staff, '', 'Peluquería vinculada desde Consulta mantiene profesional vacío');
  await go('ventas/Ventas.html');
  await checkNoOverflow('Ventas listado');
  assert.ok(await p.locator(`[data-sale-id="${linkedSale.id}"] a:has-text("Desde Consulta ${vid1}")`).count() > 0, 'Insignia Desde Consulta en listado Ventas');
  await p.click(`[data-sid="${linkedSale.id}"]`);
  assert.ok(await p.locator(`#se-from-visit-badge:has-text("Desde Consulta ${vid1}")`).isVisible(), 'Insignia Desde Consulta en editor Ventas');

  await go('peluqueria/Peluqueria.html');
  await checkNoOverflow('Peluquería listado');
  assert.ok(await p.locator(`[data-grooming-id="${linkedGr.id}"] a:has-text("Desde Consulta ${vid1}")`).count() > 0, 'Insignia Desde Consulta en listado Peluquería');

  // 2e. Volver a Consulta / Visita y probar Cobro conjunto + detección de otros borradores de hoy
  await go(`consulta-visita/ConsultaVisita.html?visitId=${encodeURIComponent(vid1)}&tab=billing`);
  await p.click('#side-checkout-btn');
  await p.waitForSelector('#checkout-modal:not([hidden])');
  // Carlos Mendoza / Kira ya tiene en la semilla del 17 dic 2026 borradores abiertos de Ventas (V-2026-089) y Peluquería (PEL-2026-046)
  assert.equal(await p.locator('#co-today-extras-box').isVisible(), true, 'Detecta otros borradores pendientes de hoy');
  const extrasCount = await p.locator('.co-extra-chk').count();
  assert.ok(extrasCount >= 1, 'Muestra al menos un borrador pendiente de hoy para incluir');
  const extraDraftId = await p.locator('.co-extra-chk').first().getAttribute('data-extra-id');
  // Incluir ese borrador extra de hoy en el mismo pago
  await p.locator('.co-extra-chk').first().check();
  await p.click('#co-preset-current');
  await p.click('#checkout-form [type=submit]');
  await p.waitForSelector('#checkout-modal', { state: 'hidden' });

  st = await getState();
  const vetDocAfterPay = st.invoices.find(i => i.id === st.visits.find(v => v.id === vid1).invoiceId);
  const shopDocAfterPay = st.invoices.find(i => i.id === st.sales.find(s => s.id === linkedSale.id).invoiceId);
  const grDocAfterPay = st.invoices.find(i => i.id === st.groomings.find(g => g.id === linkedGr.id).invoiceId);
  const extraDocAfterPay = st.invoices.find(i => i.id === extraDraftId);
  assert.ok(vetDocAfterPay.paidAmount > 0, 'Borrador Veterinaria cobrado');
  assert.ok(shopDocAfterPay.paidAmount > 0, 'Borrador Tienda cobrado');
  assert.ok(grDocAfterPay.paidAmount > 0, 'Borrador Peluquería cobrado');
  assert.ok(extraDocAfterPay.paidAmount > 0, 'Borrador extra del día incluido y cobrado');

  // Cerrar vista previa del recibo
  await p.click('#done-preview-btn');

  // 2f. Emitir Tienda por bloque antes de finalizar consulta -> solo se bloquea Tienda
  await p.click('[data-block-issue="shop"]');
  st = await getState();
  const issuedShop = st.invoices.find(i => i.id === st.sales.find(s => s.id === linkedSale.id).invoiceId);
  assert.equal(issuedShop.isDraft, false, 'Factura de Tienda emitida');
  assert.match(issuedShop.id, /^FT2026-/, 'Serie FT2026 aplicada a Tienda');
  assert.equal(issuedShop.status, 'Pagada', 'Conserva cobro previo tras emitir');
  assert.equal(await p.locator('[data-block-pdf-view="shop"]').count(), 1, 'Botón Ver PDF visible en bloque Tienda emitido');

  // 2g. Seleccionar profesional, finalizar consulta y emitir las 2 facturas restantes (Veterinaria + Peluquería) en un solo clic
  await p.selectOption('#visit-vet-select', 'Dra. Marta Gómez');
  await p.click('#finish-visit-btn');
  assert.equal(await p.locator('#create-invoice-btn').isEnabled(), true);
  assert.match(await p.locator('#create-invoice-btn').innerText(), /Generar facturas \(2\)/);
  await p.click('#create-invoice-btn');

  st = await getState();
  const issuedVet = st.invoices.find(i => i.id === st.visits.find(v => v.id === vid1).invoiceId);
  const issuedGr = st.invoices.find(i => i.id === st.groomings.find(g => g.id === linkedGr.id).invoiceId);
  assert.equal(issuedVet.isDraft, false);
  assert.match(issuedVet.id, /^FV2026-/, 'Serie FV2026 aplicada a Veterinaria');
  assert.equal(issuedVet.status, 'Pagada');
  assert.equal(issuedGr.isDraft, false);
  assert.match(issuedGr.id, /^FP2026-/, 'Serie FP2026 aplicada a Peluquería');
  assert.equal(issuedGr.status, 'Pagada');

  // =========================================================================
  // 3. SERIE ÚNICA: todos los conceptos en 1 único borrador y 1 única factura
  // =========================================================================
  await go('configuracion-clinica/ConfiguracionClinica.html');
  await p.click('#clinic-tab-billing');
  await p.check('#cl-series-mode-single');
  await p.click('#clinic-panel-billing button[type="submit"]');
  st = await getState();
  assert.equal(st.clinic.separateSeriesByActivity, false, 'Serie única guardada en Configuración -> Clínica');

  const beforeSingle = await getState();
  await go('consulta-visita/ConsultaVisita.html?mode=new&petId=pet2');
  await p.waitForURL('**/*visitId=*');
  const vid2 = new URL(p.url()).searchParams.get('visitId');
  await p.click('[data-vtab="billing"]');

  // Añadir producto tienda y servicio peluquería en Serie única
  await p.selectOption('#c-kind', 'Venta');
  await p.selectOption('#c-preset', 'prod1');
  await p.click('#add-concept-form [type=submit]');
  await p.selectOption('#c-kind', 'Peluqueria');
  await p.selectOption('#c-preset', 'srv28');
  await p.click('#add-concept-form [type=submit]');

  st = await getState();
  const visit2 = st.visits.find(v => v.id === vid2);
  assert.equal(st.sales.length, beforeSingle.sales.length, 'En serie única no crea venta separada');
  assert.equal(st.groomings.length, beforeSingle.groomings.length, 'En serie única no crea peluquería separada');
  assert.equal(visit2.concepts.length, 3, 'Todos los conceptos se agrupan en 1 única consulta');
  assert.equal(await p.locator('[data-activity-block]').count(), 0, 'Sin bloques separados en serie única');

  await p.selectOption('#visit-vet-select', 'Dra. Marta Gómez');
  await p.click('#finish-visit-btn');
  await p.click('#create-invoice-btn');
  st = await getState();
  const singleInv = st.invoices.find(i => i.id === st.visits.find(v => v.id === vid2).invoiceId);
  assert.equal(singleInv.isDraft, false);
  assert.match(singleInv.id, /^F2026-/, 'Serie única F2026 aplicada');
  assert.equal(singleInv.items.length, 3, 'La factura única incluye las 3 líneas');
  await checkNoOverflow('ConsultaVisita Serie única');

  assert.deepEqual(errors, [], 'Sin errores de consola ni de página');
  console.log('OK: separación por actividad (Series diferenciadas), sincronización Ventas/Peluquería/Facturación, cobro conjunto con detección de borradores del día, emisión individual/conjunta y modo Serie única.');
} finally {
  await browser.close();
}
