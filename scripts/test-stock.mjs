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
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const errors = [];
  page.setDefaultTimeout(20000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  const base = process.argv[2] || 'http://localhost:4173/';
  const v = process.argv[3] || 'test';
  const go = rel => page.goto(new URL('screens/' + rel + (rel.includes('?') ? '&' : '?') + 'v=' + v, base).href);

  await go('stock/Stock.html');
  await page.evaluate(() => document.fonts.ready);

  // 1. Verificar estructura, valoración visible y 0 desbordamiento horizontal
  assert.equal(await page.title(), 'Almacén · Stock — VetElRocho');
  const subtitle = await page.innerText('#stock-subtitle');
  assert.match(subtitle, /Valor a coste:/, 'Muestra valor total a coste en subtítulo');
  assert.match(subtitle, /€/, 'Muestra euros en valoración');
  assert.match(await page.innerText('#stock-valuation-btn'), /Relación valorada/);
  assert.match(await page.innerText('#stock-count-btn'), /Recuento físico/);
  assert.match(await page.innerText('#stock-replenish-btn'), /Reposición/);
  const repBadge = Number((await page.innerText('#stock-replenish-count')).trim());
  assert.ok(repBadge >= 3, `Debe indicar artículos pendientes de reposición (encontró ${repBadge})`);

  for (const width of [1440, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(overflow, false, `Sin desbordamiento horizontal a ${width}px`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });

  // 1b. Propuesta de reposición por proveedor habitual (agrupación, edición, copia, CSV y PDF)
  await page.click('#stock-replenish-btn');
  assert.equal(await page.locator('#stock-replenish-dialog').evaluate(d => d.open), true);
  const repText = await page.innerText('#rep-groups');
  assert.match(repText, /Distrivet|Centauro|Royal|Covetrus/i, 'Agrupa por proveedores reales');
  assert.match(repText, /Cefovecina/, 'Incluye agotados en la propuesta');
  const firstQtyInput = page.locator('#rep-groups [data-rep-qty]').first();
  await firstQtyInput.fill('10');
  await firstQtyInput.dispatchEvent('change');
  assert.match(await page.innerText('#rep-summary-pill'), /ud\. · Est\.:/);
  await page.locator('#rep-groups [data-rep-copy]').first().click();

  const [repCsvDl] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#rep-groups [data-rep-csv]').first().click(),
  ]);
  assert.match(repCsvDl.suggestedFilename(), /^Reposicion_.*\.csv$/);
  const repCsv = readFileSync(await repCsvDl.path(), 'utf8');
  assert.ok(repCsv.startsWith('\uFEFF'), 'CSV reposición lleva BOM UTF-8');
  assert.match(repCsv, /Cantidad a pedir;Coste unit\. \(€\);Coste estimado \(€\)/);

  const [repPdfDl] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#rep-pdf-all-btn'),
  ]);
  assert.match(repPdfDl.suggestedFilename(), /^Reposicion_Global_.*\.pdf$/);
  const repPdfBuf = readFileSync(await repPdfDl.path());
  assert.equal(repPdfBuf.subarray(0, 5).toString('utf8'), '%PDF-', 'PDF reposición global válido');
  await page.click('#rep-cancel-btn');
  assert.equal(await page.locator('#stock-replenish-dialog').evaluate(d => d.open), false);

  // 2. Verificar filtro de Próxima caducidad
  const expCount = Number((await page.innerText('#stock-expiry-count')).trim());
  assert.ok(expCount >= 2, `Debe detectar al menos 2 medicamentos próx. caducidad (detectó ${expCount})`);
  await page.click('#stock-expiry-filter');
  const expRows = await page.locator('#stock-list [data-stock-id]').count();
  assert.equal(expRows, expCount, 'Al activar filtro Próx. caducidad muestra exactamente esos artículos');
  assert.match(await page.innerText('#stock-detail'), /Caducidad/);
  assert.match(await page.innerText('#stock-detail'), /Lote/);
  await page.click('#stock-expiry-filter'); // desactivar

  // 3. Ajuste directo (input numérico + motivo + nota) -> refresca tarjetas resumen, computeMedStatus y movimientos
  await page.click('[data-stock-filter="agotado"]');
  const initialOutCount = Number((await page.locator('[data-stock-filter="agotado"] span').first().innerText()).trim());
  assert.ok(initialOutCount >= 1, 'Hay al menos un artículo agotado inicialmente');
  await page.click('#stock-list [data-stock-id="med7"]'); // Cefovecina (Agotado)
  assert.match(await page.innerText('#stock-detail'), /Cefovecina/);
  await page.fill('#stock-adjust-input', '5');
  await page.selectOption('#stock-adjust-reason', 'Entrada de compra');
  await page.fill('#stock-adjust-note', 'Albarán prueba #991');
  await page.click('#stock-save');

  const afterOutCount = Number((await page.locator('[data-stock-filter="agotado"] span').first().innerText()).trim());
  assert.equal(afterOutCount, initialOutCount - 1, 'La tarjeta Agotados se actualiza automáticamente tras guardar');

  // Verificar sincronización de estado en Medicamentos y deep-link ?medId=
  await page.click('[data-stock-filter="agotado"]'); // volver a todos
  await page.fill('#stock-search', 'Cefovecina');
  await page.click('#stock-list [data-stock-id="med7"]');
  const detailText = await page.innerText('#stock-detail');
  assert.match(detailText, /5 ud\./);
  assert.match(detailText, /Albarán prueba #991/);
  const medHref = await page.getAttribute('#stock-detail a[href*="Medicamentos.html"]', 'href');
  assert.match(medHref, /\?medId=med7/, 'Enlace a ficha completa incluye medId');

  // Abrir historial de movimientos completo
  await page.click('#stock-open-movements');
  assert.equal(await page.locator('#stock-movements-dialog').evaluate(d => d.open), true);
  assert.match(await page.innerText('#mov-rows'), /Albarán prueba #991/);
  await page.click('#mov-done-btn');
  await page.fill('#stock-search', '');

  // 4. Relación valorada de existencias (vista previa + CSV + PDF)
  await page.click('#stock-valuation-btn');
  assert.equal(await page.locator('#stock-valuation-dialog').evaluate(d => d.open), true);
  const fiscalText = await page.innerText('#val-fiscal-banner');
  assert.match(fiscalText, /Recargo de equivalencia/, 'Detecta Recargo de equivalencia de Tienda');
  const previewWithRe = await page.innerText('#val-preview');
  assert.match(previewWithRe, /Medicamentos/);
  assert.match(previewWithRe, /Material clínico/);
  assert.match(previewWithRe, /Tienda de mascotas/);

  // Comprobar atajo cierre 31/12 y descarga CSV
  await page.click('#val-year-end-btn');
  assert.match(await page.inputValue('#val-date'), /-12-31$/);
  await page.check('#val-include-pvp');

  const [csvDl] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#val-csv-btn'),
  ]);
  assert.match(csvDl.suggestedFilename(), /^Relacion_Valorada_Existencias_\d{4}-12-31\.csv$/);
  const csvContent = readFileSync(await csvDl.path(), 'utf8');
  assert.ok(csvContent.startsWith('\uFEFF'), 'CSV lleva BOM UTF-8');
  assert.match(csvContent, /Valoración total \(€\);PVP unit\. \(€\);Valoración PVP \(€\)/);
  assert.match(csvContent, /Cefovecina/);

  // Reabrir y descargar PDF
  await page.click('#stock-valuation-btn');
  const [pdfDl] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#val-pdf-btn'),
  ]);
  assert.match(pdfDl.suggestedFilename(), /^Relacion_Valorada_Existencias_.*\.pdf$/);
  const pdfPath = await pdfDl.path();
  const pdfBuf = readFileSync(pdfPath);
  assert.equal(pdfBuf.subarray(0, 5).toString('utf8'), '%PDF-', 'Cabecera PDF válida');
  const pdfText = pdfToText(pdfPath);
  if (pdfText) {
    assert.match(pdfText, /RELACI.*VALORADA DE EXISTENCIAS/i);
    assert.match(pdfText, /TOTAL EXISTENCIAS VALORADAS/i);
  }

  // 5. Recuento físico (hoja de conteo PDF + ajuste en bloque)
  await page.click('#stock-count-btn');
  assert.equal(await page.locator('#stock-count-dialog').evaluate(d => d.open), true);

  const [sheetDl] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#count-sheet-pdf-btn'),
  ]);
  assert.match(sheetDl.suggestedFilename(), /^Hoja_Recuento_Stock_.*\.pdf$/);
  const sheetBuf = readFileSync(await sheetDl.path());
  assert.equal(sheetBuf.subarray(0, 5).toString('utf8'), '%PDF-', 'Hoja de recuento PDF válida');

  await page.fill('[data-count-input="prod6"]', '4'); // Otoclean de 0 a 4
  await page.fill('#count-note', 'Inventario cierre anual');
  assert.match(await page.innerText('#count-stats'), /1 modificado/);
  await page.click('#count-apply-btn');
  assert.equal(await page.locator('#stock-count-dialog').evaluate(d => d.open), false);

  // Comprobar que prod6 pasó a 4 ud. y deep link ?prodId= funciona en Productos.html
  await page.fill('#stock-search', 'Otoclean');
  await page.click('#stock-list [data-stock-id="prod6"]');
  assert.match(await page.innerText('#stock-detail'), /4 ud\./);
  assert.match(await page.innerText('#stock-detail'), /Inventario cierre anual/);

  // 6. Verificar deep link ?medId=med7 en Medicamentos.html y estado actualizado (Vigente)
  await go('medicamentos/Medicamentos.html?medId=med7');
  await page.evaluate(() => document.fonts.ready);
  const medDetail = await page.innerText('#med-detail-panel');
  assert.match(medDetail, /Cefovecina/, 'Medicamentos abre directamente el artículo enlazado');
  assert.match(medDetail, /Vigente/, 'Estado de Cefovecina recalculado a Vigente al reponer desde Stock');

  // Verificar deep link ?prodId=prod6 en Productos.html
  await go('productos/Productos.html?prodId=prod6');
  await page.evaluate(() => document.fonts.ready);
  const prodDetail = await page.innerText('#prod-detail-panel');
  assert.match(prodDetail, /Otoclean/, 'Productos abre directamente el producto enlazado');
  assert.match(prodDetail, /4 ud\./, 'Stock de Otoclean actualizado a 4 ud.');

  assert.deepEqual(errors, [], 'Sin errores de consola ni excepciones: ' + errors.join(' | '));
  console.log('ALL STOCK TESTS PASSED!');
} finally {
  await browser.close();
}
