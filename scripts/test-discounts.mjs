import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

function extractPdfText(pdfPath) {
  try {
    return execFileSync('pdftotext', ['-layout', '-enc', 'UTF-8', pdfPath, '-'], { encoding: 'utf8' });
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    const raw = readFileSync(pdfPath);
    let out = raw.toString('latin1');
    const re = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let m;
    while ((m = re.exec(out))) {
      try {
        const buf = Buffer.from(m[1], 'latin1');
        out += '\n' + inflateSync(buf).toString('latin1');
      } catch {}
    }
    return out.replace(/\\\(/g, '(').replace(/\\\)/g, ')');
  }
}

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage();
  const errors = [];
  p.setDefaultTimeout(12000);
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  const base = process.argv[2] || 'http://localhost:4173/';
  const v = process.argv[3] || 'disc';
  const go = rel => p.goto(new URL('screens/' + rel + (rel.includes('?') ? '&' : '?') + 'v=' + v, base).href);
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')));
  const noOverflow = async (label) => {
    const ok = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(ok, true, `Sin desbordamiento horizontal en ${label}`);
  };

  // 1. Consulta / Visita: descuento directo (-25% + motivo interno) y descuento inverso (importe final exacto)
  await go('consulta-visita/ConsultaVisita.html?mode=new&petId=pet1');
  if (await p.locator('#confirm-visit-start').isVisible().catch(() => false)) {
    await p.click('#confirm-visit-start');
    await p.waitForURL('**/*visitId=*');
  }
  await p.evaluate(() => document.fonts.ready);
  await p.click('[data-vtab="billing"]');
  await noOverflow('ConsultaVisita inicial');

  // Añadir segundo concepto para tener 2 líneas (ej. 38,00 € + 45,00 €)
  await p.fill('#c-price', '45.00');
  await p.click('#add-concept-form button[type="submit"]');
  const visitId = new URL(p.url()).searchParams.get('visitId');

  // Abrir modal de descuento en la línea 0 (38,00 €) -> aplicar -25% con motivo interno
  await p.locator('[data-disc-con="0"]').click();
  await p.waitForSelector('#line-discount-dialog[open]');
  await p.click('[data-ldm-preset="25"]');
  assert.equal(await p.innerText('#ldm-sum-final'), '28,50 €', 'Descuento directo -25% sobre 38,00 € = 28,50 €');
  await p.selectOption('#ldm-reason-select', 'Cortesía comercial / fidelización');
  await p.click('#ldm-apply-btn');
  await p.waitForSelector('#line-discount-dialog[open]', { state: 'detached' });

  // Abrir modal en la línea 1 (45,00 €) -> modo inverso -> importe final 40,00 € + motivo personalizado interno
  await p.locator('[data-disc-con="1"]').click();
  await p.waitForSelector('#line-discount-dialog[open]');
  await p.click('#ldm-mode-inverse');
  await p.fill('#ldm-target-input', '40.00');
  assert.equal(await p.innerText('#ldm-sum-final'), '40,00 €', 'Descuento inverso exacto a 40,00 €');
  assert.match(await p.innerText('#ldm-inverse-hint'), /11,11%/, 'Porcentaje inverso calculado sobre bruto');
  await p.selectOption('#ldm-reason-select', '__other__');
  await p.fill('#ldm-reason-custom', 'MOTIVO_SECRETO_INTERNO_999');
  await p.click('#ldm-apply-btn');
  await p.waitForSelector('#line-discount-dialog[open]', { state: 'detached' });

  // Verificar totales sincronizados en borrador y estado
  const st1 = await state();
  const visit = st1.visits.find(x => x.id === visitId);
  assert.ok(visit, 'Consulta encontrada');
  assert.equal(visit.concepts[0].discountPct, 25);
  assert.equal(visit.concepts[0].discountReason, 'Cortesía comercial / fidelización');
  assert.ok(Math.abs(visit.concepts[1].discountPct - 11.1111) < 0.001, `Pct inverso preciso: ${visit.concepts[1].discountPct}`);
  assert.equal(visit.concepts[1].discountReason, 'MOTIVO_SECRETO_INTERNO_999');
  assert.equal(visit.total, 68.5, 'Total visita 28,50 + 40,00 = 68,50');
  const draft1 = st1.invoices.find(i => i.id === visit.invoiceId);
  assert.ok(draft1, 'Borrador sincronizado');
  assert.equal(draft1.items[0].discountPct, 25);
  assert.ok(Math.abs(draft1.items[1].discountPct - 11.1111) < 0.001);
  assert.match(await p.innerText('#visit-tax-breakdown'), /Descuentos aplicados \(sobre bruto\)/);
  await noOverflow('ConsultaVisita con descuentos');

  // Probar protección contra importe ya cobrado (simulamos cobro parcial de 60,00 € en el borrador)
  await p.evaluate((invId) => {
    const s = JSON.parse(localStorage.getItem('vetelrocho_state_v2'));
    const d = s.invoices.find(i => i.id === invId);
    d.paidAmount = 60;
    d.method = 'Tarjeta';
    localStorage.setItem('vetelrocho_state_v2', JSON.stringify(s));
  }, draft1.id);
  await p.reload();
  await p.click('[data-vtab="billing"]');
  await p.locator('[data-disc-con="1"]').click();
  await p.waitForSelector('#line-discount-dialog[open]');
  await p.click('#ldm-mode-direct');
  await p.click('[data-ldm-preset="100"]'); // Gratis dejaría el total en 28,50 < 60,00
  assert.equal(await p.isVisible('#ldm-error'), true, 'Aviso visible cuando el descuento baja de lo cobrado');
  assert.equal(await p.isDisabled('#ldm-apply-btn'), true, 'Botón aplicar bloqueado si baja de lo cobrado');
  await p.click('#ldm-cancel-btn');

  // Comprobar que el profesional empieza vacío y bloquea la finalización hasta seleccionarlo
  assert.equal(await p.locator('#visit-vet-select').inputValue(), '', 'Profesional vacío por defecto en consulta nueva');
  await p.click('#finish-visit-btn');
  assert.equal((await state()).visits.find(x => x.id === visitId).status, 'En consulta', 'No finaliza consulta sin profesional');

  // Probar descuento global en Consulta / Visita (% directo e inverso) antes de emitir
  await p.locator('[data-global-disc]').first().click();
  await p.waitForSelector('#global-discount-dialog[open]');
  await p.click('[data-gdm-preset="10"]');
  await p.click('#gdm-apply-btn');
  await p.waitForSelector('#global-discount-dialog', { state: 'hidden' });
  const stGlob = await state();
  const vGlob = stGlob.visits.find(x => x.id === visitId);
  assert.equal(vGlob.concepts[0].discountPct, 10, 'Descuento global sobrescribe línea 0 al 10%');
  assert.equal(vGlob.concepts[1].discountPct, 10, 'Descuento global sobrescribe línea 1 al 10%');
  // Restaurar descuentos individuales previos para las aserciones de PDF/rectificativa
  await p.locator('[data-disc-con="0"]').click();
  await p.waitForSelector('#line-discount-dialog[open]');
  await p.click('[data-ldm-preset="25"]');
  await p.selectOption('#ldm-reason-select', 'Cortesía comercial / fidelización');
  await p.click('#ldm-apply-btn');
  await p.locator('[data-disc-con="1"]').click();
  await p.waitForSelector('#line-discount-dialog[open]');
  await p.click('#ldm-mode-inverse');
  await p.fill('#ldm-target-input', '40');
  await p.selectOption('#ldm-reason-select', '__other__');
  await p.fill('#ldm-reason-custom', 'MOTIVO_SECRETO_INTERNO_999');
  await p.click('#ldm-apply-btn');

  // Seleccionar profesional, finalizar consulta y emitir factura para comprobar PDF y Rectificativa
  await p.selectOption('#visit-vet-select', 'Dra. Marta Gómez');
  await p.click('#finish-visit-btn');
  await p.click('#create-invoice-btn');
  if (await p.locator('dialog[open] button:has-text("Facturar individualmente")').count()) {
    await p.locator('dialog[open] button:has-text("Facturar individualmente")').click();
  }
  const stIssued = await state();
  const issuedInv = stIssued.invoices.find(i => i.visitId === visitId && !i.isDraft);
  assert.ok(issuedInv, 'Factura emitida desde consulta con descuentos');
  assert.equal(await p.isDisabled('[data-disc-con="0"]'), true, 'Botón descuento bloqueado tras emitir');

  // 2. Ventas: descuento en línea con qty > 1 (inverso) + no fusionar línea descontada al añadir otra unidad
  await go('ventas/Ventas.html');
  await p.evaluate(() => document.fonts.ready);
  await p.click('#new-sale-btn');
  await p.fill('#se-qty', '3');
  await p.fill('#se-pvp', '25.00');
  await p.click('#se-add-line-form button[type="submit"]');
  await p.locator('[data-sdisc="0"]').click();
  await p.waitForSelector('#line-discount-dialog[open]');
  await p.click('#ldm-mode-inverse');
  await p.fill('#ldm-target-input', '65.00');
  assert.equal(await p.innerText('#ldm-sum-final'), '65,00 €', 'Venta 3×25€ -> inverso 65,00 €');
  assert.match(await p.innerText('#ldm-sum-final-sub'), /21,67 € \/ ud\./, 'Unitario resultante visible cuando qty > 1');
  await p.click('#ldm-apply-btn');
  await noOverflow('Ventas con descuento');

  // Añadir 1 unidad más del mismo producto al mismo PVP: no debe fusionarse con la línea descontada
  await p.fill('#se-qty', '1');
  await p.fill('#se-pvp', '25.00');
  await p.click('#se-add-line-form button[type="submit"]');
  assert.equal(await p.locator('#se-lines-table [data-sdisc]').count(), 2, 'No fusiona unidad nueva con línea descontada');

  // 3. Peluquería: descuento Gratis (100%) + quitar descuento
  await go('peluqueria/Peluqueria.html');
  await p.evaluate(() => document.fonts.ready);
  await p.click('#new-grooming-btn');
  await p.fill('#ge-pvp', '30.00');
  await p.click('#ge-add-line-form button[type="submit"]');
  await p.locator('[data-gdisc="0"]').click();
  await p.waitForSelector('#line-discount-dialog[open]');
  await p.click('[data-ldm-preset="100"]');
  assert.equal(await p.innerText('#ldm-sum-final'), '0,00 €', 'Peluquería Gratis = 0,00 €');
  await p.click('#ldm-apply-btn');
  assert.match(await p.innerText('#ge-lines-table'), /Gratis/);
  // Reabrir y quitar descuento
  await p.locator('[data-gdisc="0"]').click();
  await p.waitForSelector('#line-discount-dialog[open]');
  assert.equal(await p.isVisible('#ldm-remove-btn'), true, 'Botón Quitar descuento visible');
  await p.click('#ldm-remove-btn');
  assert.doesNotMatch(await p.innerText('#ge-lines-table'), /Gratis/);
  await noOverflow('Peluquería con descuento');

  // 4. Facturación: Drawer, descarga de PDF real (Bruto, Dto., sin motivo interno) y Rectificativa con descuento preservado
  await go('facturacion/Facturacion.html');
  await p.evaluate(() => document.fonts.ready);
  await p.fill('#invoice-search-input', issuedInv.id);
  await p.locator(`article[data-invoice-id="${issuedInv.id}"]`).click();
  await p.waitForSelector('#doc-drawer[open]');
  const drawerText = await p.innerText('#doc-drawer-body');
  assert.match(drawerText, /Descuentos \(sobre bruto\)/, 'Desglose de descuentos visible en drawer');
  assert.match(drawerText, /MOTIVO_SECRETO_INTERNO_999/, 'Motivo interno visible en el drawer');

  // Descargar PDF y comprobar contenido (pdftotext o descompresión directa)
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#dr-pdf-dl')]);
  const pdfPath = await dl.path();
  assert.ok(pdfPath && existsSync(pdfPath), 'PDF descargado correctamente');
  const pdfTxt = extractPdfText(pdfPath);
  assert.match(pdfTxt, /Bruto/, 'PDF muestra columna Bruto');
  assert.match(pdfTxt, /Dto\./, 'PDF muestra columna Dto.');
  assert.match(pdfTxt, /-25%/, 'PDF muestra porcentaje -25%');
  assert.match(pdfTxt, /-11,11%/, 'PDF muestra porcentaje -11,11%');
  assert.match(pdfTxt, /Descuentos aplicados \(sobre bruto\)/, 'PDF muestra resumen de descuentos sobre bruto');
  assert.match(pdfTxt, /68,50/, 'PDF muestra total exacto 68,50 €');
  assert.doesNotMatch(pdfTxt, /MOTIVO_SECRETO_INTERNO_999/, 'El motivo interno NO se imprime en el PDF');
  assert.doesNotMatch(pdfTxt, /Cortesía comercial/, 'El motivo interno estándar NO se imprime en el PDF');

  // Emitir Rectificativa total y verificar que el abono conserva los descuentos (total = -68,50 € y NO -83,00 €)
  await p.click('#dr-rectify-btn');
  await p.waitForSelector('#rectify-dialog[open]');
  assert.equal(await p.innerText('#rect-total-preview'), '-68,50 €', 'Rectificativa abona exactamente -68,50 € respetando descuentos');
  await p.click('#rectify-form button[type="submit"]');
  await p.waitForSelector('#rectify-dialog[open]', { state: 'detached' });
  await p.click('#close-doc-drawer');
  await p.waitForSelector('#doc-drawer[open]', { state: 'detached' });

  // 5. Presupuestos: aplicar descuento en línea y convertir a borrador conservando el descuento
  await p.click('[data-section="presupuestos"]');
  await p.click('#new-quote-btn');
  await p.waitForSelector('#quote-drawer[open]');
  await p.locator('[data-qdisc="0"]').click();
  await p.waitForSelector('#line-discount-dialog[open]');
  await p.click('[data-ldm-preset="50"]');
  await p.click('#ldm-apply-btn');
  assert.match(await p.innerText('#quote-drawer-body'), /−50%/);
  await p.click('#qd-convert-btn');
  await p.waitForSelector('#doc-drawer[open]');
  assert.match(await p.innerText('#doc-drawer-body'), /−50%/, 'Descuento conservado al convertir presupuesto a borrador');
  await noOverflow('Facturación y Presupuestos');

  assert.deepEqual(errors, [], `Sin errores de consola/página: ${errors.join(' | ')}`);
  console.log('ALL DISCOUNT TESTS PASSED (Consulta, Ventas, Peluquería, Facturación, Rectificativa, Presupuestos y PDF)!');
} finally {
  await browser.close();
}
