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
  const v = process.argv[3] || 'test';
  const go = rel => p.goto(new URL('screens/' + rel + (rel.includes('?') ? '&' : '?') + 'v=' + v, base).href);

  // 1. Abrir directamente Informes SIN haber visitado Gastos antes -> verificar semilla centralizada de expenses
  await go('informes/Informes.html');
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.title(), 'Informes — VetElRocho');

  const seededExpensesCount = await p.evaluate(() => (JSON.parse(localStorage.getItem('vetelrocho_state_v2')).expenses || []).length);
  assert.ok(seededExpensesCount >= 18, `Semilla de gastos disponible sin abrir Gastos antes (${seededExpensesCount})`);

  // 2. Cero desbordamiento horizontal a 1440, 1280 y 1100
  for (const width of [1440, 1280, 1100]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(100);
    const noOverflow = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(noOverflow, true, `Sin desbordamiento horizontal en Informes a ${width}px`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });

  // 3. Verificar orden y títulos definitivos de las 5 pestañas (AEAT activa por defecto)
  const tabLabels = await p.evaluate(() => [...document.querySelectorAll('#reports-tablist [role="tab"]')].map(b => b.querySelector('span:nth-child(2)').textContent.trim()));
  assert.deepEqual(tabLabels, ['AEAT', 'Libros Oficiales', 'Gestión económica', 'Directorios', 'Análisis y Gráficos'], 'Orden y títulos de pestañas');
  assert.equal(await p.getAttribute('#rtab-aeat', 'aria-selected'), 'true', 'AEAT activa por defecto');

  async function testRunnerDownload(reportId, expectedPdfRx, expectedCsvRx, csvContentRx) {
    await p.locator(`[data-open-report="${reportId}"]`).first().click();
    await p.waitForSelector('#report-runner-dialog[open]');
    const [dlPdf] = await Promise.all([p.waitForEvent('download'), p.click('#rr-pdf')]);
    assert.match(dlPdf.suggestedFilename(), expectedPdfRx, `PDF filename ${reportId}`);
    const pdfPath = await dlPdf.path();
    assert.equal(readFileSync(pdfPath).subarray(0, 5).toString('utf8'), '%PDF-', `PDF válido ${reportId}`);
    const [dlCsv] = await Promise.all([p.waitForEvent('download'), p.click('#rr-csv')]);
    assert.match(dlCsv.suggestedFilename(), expectedCsvRx, `CSV filename ${reportId}`);
    const csvTxt = readFileSync(await dlCsv.path(), 'utf8');
    if (csvContentRx) assert.match(csvTxt, csvContentRx, `CSV content ${reportId}`);
    await p.click('#rr-close');
    await p.waitForSelector('#report-runner-dialog', { state: 'hidden' });
    return { pdfText: pdfToText(pdfPath), csvTxt };
  }

  // 4. Pestaña 1 · AEAT: tarjetas fiscales movidas de Gastos, 349 presente, sin 200/202, y Modelo 347 unificado (A+B)
  await p.waitForSelector('#rpanel-aeat:not([hidden])');
  const aeatText = await p.innerText('#rpanel-aeat');
  assert.match(aeatText, /Modelo 303/);
  assert.match(aeatText, /Modelo 130/);
  assert.match(aeatText, /Modelos 111 y 115/);
  assert.match(aeatText, /Modelo 349/);
  assert.match(aeatText, /Modelo 190/);
  assert.match(aeatText, /Modelo 180/);
  assert.match(aeatText, /Modelo 390/);
  assert.match(aeatText, /Modelo 100/);
  assert.doesNotMatch(aeatText, /Modelo 200|Modelo 202/, 'Sin Modelos 200/202 de Sociedades');

  await p.click('[data-open-report="aeat-347"]');
  await p.waitForSelector('#m347-dialog[open]');
  assert.match(await p.innerText('#m347-rows'), /B\. Braun VetCare/);
  await p.check('#m347-all');
  const m347RowsText = await p.innerText('#m347-rows');
  assert.match(m347RowsText, /\bA\b/);
  assert.match(m347RowsText, /\bB\b/);
  const [dl347Pdf] = await Promise.all([p.waitForEvent('download'), p.click('#m347-pdf')]);
  assert.equal(dl347Pdf.suggestedFilename(), 'Modelo347_Completo_2026.pdf');
  assert.equal(readFileSync(await dl347Pdf.path()).subarray(0, 5).toString('utf8'), '%PDF-');
  const [dl347Csv] = await Promise.all([p.waitForEvent('download'), p.click('#m347-csv')]);
  assert.equal(dl347Csv.suggestedFilename(), 'Modelo347_Completo_2026.csv');
  await p.click('#m347-close');
  await p.waitForSelector('#m347-dialog', { state: 'hidden' });

  // 5. Pestaña 2 · Libros Oficiales (7 libros)
  await p.click('#rtab-libros');
  await p.waitForSelector('#rpanel-libros:not([hidden])');
  assert.equal(await p.locator('#rpanel-libros [data-report-card]').count(), 7, '7 libros oficiales en Libros Oficiales');
  await testRunnerDownload('book-income', /^Libro_Ingresos_Anual_\d{4}\.pdf$/, /^Libro_Ingresos_Anual_\d{4}\.csv$/, /Base imponible total;IVA repercutido total/);
  await testRunnerDownload('book-expenses', /^Libro_Gastos_Anual_\d{4}\.pdf$/, /^Libro_Gastos_Anual_\d{4}\.csv$/, /Autoclave|FV-26-1055/);
  await testRunnerDownload('book-assets', /^Libro_Bienes_Inversion_.*\.pdf$/, /^Libro_Bienes_Inversion_.*\.csv$/, /Ecógrafo/);
  await testRunnerDownload('book-stock-valuation', /^Relacion_Valorada_Existencias_.*\.pdf$/, /^Relacion_Valorada_Existencias_.*\.csv$/, /Valoración total/);
  await testRunnerDownload('book-rx', /^Libro_Recetas_.*\.pdf$/, /^Libro_Recetas_.*\.csv$/, /N\.º Receta/);
  await testRunnerDownload('book-controlled-meds', /^Registro_Medicamentos_Controlados_.*\.pdf$/, /^Registro_Medicamentos_Controlados_.*\.csv$/, /Estupefaciente|Psicótropo|Otros controles/);
  const txRes = await testRunnerDownload('book-med-transactions', /^Registro_Transacciones_Medicamentos_RD666_.*\.pdf$/, /^Registro_Transacciones_Medicamentos_RD666_.*\.csv$/, /Tipo de transacción/);
  if (txRes.pdfText) assert.match(txRes.pdfText, /RD 666\/2023/);

  // 6. Pestaña 3 · Gestión económica (9 tarjetas: resúmenes, cuadros, listados y listas de precios; sin RD 666 ni operativos Fase 2)
  await p.click('#rtab-gestion');
  await p.waitForSelector('#rpanel-gestion:not([hidden])');
  assert.equal(await p.locator('#rpanel-gestion [data-report-card]').count(), 9, '9 informes en Gestión económica');
  assert.equal(await p.locator('#rpanel-gestion [data-report-card="mgmt-med-transactions-dup"]').count(), 0, 'Registro RD 666/2023 eliminado de Gestión económica');
  assert.equal(await p.locator('#rpanel-gestion #mgmt-ops-grid').count(), 0, 'Operativos Fase 2 movidos fuera de Gestión económica');
  assert.equal(await p.locator('#rpanel-gestion #dir-prices-grid [data-report-card]').count(), 2, 'Listas de precios movidas a Gestión económica');
  await testRunnerDownload('mgmt-income-summary', /^Resumen_Anual_Ingresos_2026\.pdf$/, /^Resumen_Anual_Ingresos_2026\.csv$/, /Base 21 %/);
  await testRunnerDownload('mgmt-expenses-summary', /^Resumen_Anual_Gastos_2026\.pdf$/, /^Resumen_Anual_Gastos_2026\.csv$/, /IVA deducible/);
  await testRunnerDownload('mgmt-amort-schedule', /^Cuadro_Amortizaciones_2026\.pdf$/, /^Cuadro_Amortizaciones_2026\.csv$/, /Ecógrafo/);
  await testRunnerDownload('mgmt-ivareg-schedule', /^Cuadro_Regularizaciones_IVA_.*\.pdf$/, /^Cuadro_Regularizaciones_IVA_.*\.csv$/, /Prorrata/);
  await testRunnerDownload('mgmt-invoices-list', /^Listado_Facturas_Ingresos_.*\.pdf$/, /^Listado_Facturas_Ingresos_.*\.csv$/, /Cliente pagador/);
  await testRunnerDownload('mgmt-expenses-list', /^Listado_Facturas_Gastos_.*\.pdf$/, /^Listado_Facturas_Gastos_.*\.csv$/, /Proveedor/);
  await testRunnerDownload('mgmt-stock-list', /^Listado_Stock_Disponible_.*\.pdf$/, /^Listado_Stock_Disponible_.*\.csv$/, /Stock mínimo/);
  await testRunnerDownload('price-public', /^Lista_Precios_PVP_.*\.pdf$/, /^Lista_Precios_PVP_.*\.csv$/, /PVP Público/);
  await testRunnerDownload('price-shelter', /^Tarifa_Protectoras_Convenios_.*\.pdf$/, /^Tarifa_Protectoras_Convenios_.*\.csv$/, /Tarifa Convenio/);

  // 7. Pestaña 4 · Directorios (4 directorios maestros)
  await p.click('#rtab-directorios');
  await p.waitForSelector('#rpanel-directorios:not([hidden])');
  assert.equal(await p.locator('#rpanel-directorios [data-report-card]').count(), 4, '4 directorios maestros en Directorios');
  await testRunnerDownload('dir-clients', /^Listado_Clientes_.*\.pdf$/, /^Listado_Clientes_.*\.csv$/, /Protectora Huellas del Sur/);
  await testRunnerDownload('dir-pets', /^Listado_Mascotas_.*\.pdf$/, /^Listado_Mascotas_.*\.csv$/, /Microchip/);
  await testRunnerDownload('dir-suppliers', /^Listado_Proveedores_.*\.pdf$/, /^Listado_Proveedores_.*\.csv$/, /CIF \/ VAT/);
  await testRunnerDownload('dir-users', /^Listado_Usuarios_Personal_.*\.pdf$/, /^Listado_Usuarios_Personal_.*\.csv$/, /administrador/);

  // 8. Buscador universal entre pestañas
  await p.fill('#reports-search-input', '347');
  await p.waitForSelector('#reports-search-view:not([hidden])');
  assert.match(await p.innerText('#reports-search-grid'), /Modelo 347/);
  await p.fill('#reports-search-input', 'protectora');
  assert.match(await p.innerText('#reports-search-grid'), /Tarifa para Protectoras/);
  await p.click('#reports-search-clear');
  await p.waitForSelector('#reports-search-view', { state: 'hidden' });

  // 9. Pestaña 5 · Análisis y Gráficos (Fase 2 completa: 6 KPIs, gráficos SVG, resumen ejecutivo PDF/CSV y 7 informes operativos PDF/CSV)
  await p.click('#rtab-analisis');
  await p.waitForSelector('#rpanel-analisis:not([hidden])');
  assert.equal(await p.locator('#analysis-kpi-strip .kpi-card').count(), 6, '6 KPIs ejecutivos en Análisis y Gráficos');
  assert.ok((await p.locator('#analysis-charts-container svg').count()) >= 3, 'Gráficos SVG renderizados');
  assert.equal(await p.locator('#rpanel-analisis #mgmt-ops-grid [data-report-card]').count(), 7, '7 informes operativos activos en Análisis y Gráficos');

  // Verificar filtros del cuadro de mando y cero desbordamiento en Análisis y Gráficos
  await p.selectOption('#an-act-filter', 'vet');
  await p.selectOption('#an-year-filter', 'all');
  for (const width of [1440, 1280, 1100]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(80);
    const ok = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(ok, true, `Sin desbordamiento horizontal en Análisis y Gráficos a ${width}px`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.selectOption('#an-act-filter', 'all');
  await p.selectOption('#an-year-filter', '2026');

  // Descargar Resumen ejecutivo PDF e Indicadores CSV
  const [dlExecPdf] = await Promise.all([p.waitForEvent('download'), p.click('#an-pdf-btn')]);
  assert.match(dlExecPdf.suggestedFilename(), /^Resumen_Ejecutivo_Analisis_2026\.pdf$/);
  assert.equal(readFileSync(await dlExecPdf.path()).subarray(0, 5).toString('utf8'), '%PDF-');
  const [dlExecCsv] = await Promise.all([p.waitForEvent('download'), p.click('#an-csv-btn')]);
  assert.match(dlExecCsv.suggestedFilename(), /^Resumen_Ejecutivo_Analisis_2026\.csv$/);
  assert.match(readFileSync(await dlExecCsv.path(), 'utf8'), /Evolución mensual;Ene/);

  // Probar los 7 informes operativos en PDF y CSV
  await testRunnerDownload('ops-debt', /^Cartera_Cobros_Morosidad_.*\.pdf$/, /^Cartera_Cobros_Morosidad_.*\.csv$/, /Tramo;Actividad/);
  await testRunnerDownload('ops-cash', /^Resumen_Cierres_Caja_.*\.pdf$/, /^Resumen_Cierres_Caja_.*\.csv$/, /ID Cierre;Responsable/);
  await testRunnerDownload('ops-productivity', /^Productividad_Equipo_.*\.pdf$/, /^Productividad_Equipo_.*\.csv$/, /Ticket medio/);
  await testRunnerDownload('ops-quotes', /^Presupuestos_Conversion_.*\.pdf$/, /^Presupuestos_Conversion_.*\.csv$/, /Presupuesto;Fecha/);
  await testRunnerDownload('ops-discounts', /^Descuentos_Tarifa_Protectora_.*\.pdf$/, /^Descuentos_Tarifa_Protectora_.*\.csv$/, /Motivo interno/);
  await testRunnerDownload('ops-preventive', /^Control_Preventivo_Reactivacion_.*\.pdf$/, /^Control_Preventivo_Reactivacion_.*\.csv$/, /Acepta recordatorios/);
  await testRunnerDownload('ops-margins', /^Compras_Proveedores_Margenes_.*\.pdf$/, /^Compras_Proveedores_Margenes_.*\.csv$/, /Margen catálogo/);

  // 9. Verificar accesos sanitarios añadidos en Almacén -> Medicamentos
  await go('medicamentos/Medicamentos.html');
  await p.evaluate(() => document.fonts.ready);
  assert.ok(await p.isVisible('#open-controlled-book-btn'), 'Botón Controlados visible en Medicamentos');
  assert.ok(await p.isVisible('#open-tx-book-btn'), 'Botón Transacciones RD 666 visible en Medicamentos');
  await p.click('#open-tx-book-btn');
  await p.waitForSelector('#med-reg-dialog[open]');
  const [dlMedTx] = await Promise.all([p.waitForEvent('download'), p.click('#med-reg-csv-btn')]);
  assert.match(dlMedTx.suggestedFilename(), /^Registro_Transacciones_Medicamentos_RD666_.*\.csv$/);

  assert.deepEqual(errors, [], 'Cero errores de consola');
  console.log('OK Informes (Fase 1 + Fase 2): 5 pestañas, buscador global, AEAT (347 unificado + tarjetas fiscales), 7 libros oficiales, Gestión económica (resúmenes/cuadros/listados/precios), Directorios, Análisis y Gráficos (6 KPIs, gráficos SVG, resumen ejecutivo y 7 informes operativos PDF/CSV) y registros sanitarios en Medicamentos.');
} finally {
  await browser.close();
}
