import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import zlib from 'node:zlib';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

function readZipEntryNames(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  assert.ok(eocd >= 0, 'Archivo ZIP/XLSX válido');
  const cdOffset = buf.readUInt32LE(eocd + 16);
  const count = buf.readUInt16LE(eocd + 10);
  let pos = cdOffset;
  const entries = new Map();
  for (let i = 0; i < count; i++) {
    assert.equal(buf.readUInt32LE(pos), 0x02014b50);
    const method = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOffset = buf.readUInt32LE(pos + 42);
    const name = buf.subarray(pos + 46, pos + 46 + nameLen).toString('utf8');
    entries.set(name, { method, compSize, localOffset });
    pos += 46 + nameLen + extraLen + commentLen;
  }
  const readText = (entryName) => {
    const e = entries.get(entryName);
    if (!e) return '';
    const lNameLen = buf.readUInt16LE(e.localOffset + 26);
    const lExtraLen = buf.readUInt16LE(e.localOffset + 28);
    const dataStart = e.localOffset + 30 + lNameLen + lExtraLen;
    const slice = buf.subarray(dataStart, dataStart + e.compSize);
    return (e.method === 8 ? zlib.inflateRawSync(slice) : slice).toString('utf8');
  };
  const wbXml = readText('xl/workbook.xml');
  const sheetNames = [...wbXml.matchAll(/<sheet[^>]*name="([^"]+)"/g)].map(m => m[1]);
  const sharedStrings = readText('xl/sharedStrings.xml');
  const sheet1Xml = readText('xl/worksheets/sheet1.xml');
  return { sheetNames, textBlob: sharedStrings + '\n' + sheet1Xml };
}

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

  await go('gastos/Gastos.html');
  await p.evaluate(() => document.fonts.ready);

  // 1. Verificar estructura, pestañas, tarjeta de modelos fiscales y cero desbordamiento
  assert.equal(await p.title(), 'Almacén · Gastos — VetElRocho');
  assert.match(await p.innerText('#fiscalScope'), /Autónomo \(IRPF\)/);
  assert.match(await p.innerText('#taxModelsGrid'), /Modelo 303/);
  assert.match(await p.innerText('#taxModelsGrid'), /Modelo 130/);
  assert.match(await p.innerText('#taxModelsGrid'), /Modelos 111 y 115/);
  assert.match(await p.innerText('#annualBookBtn'), /Libro de Gastos/);
  assert.match(await p.innerText('#tab-recurring'), /Plantillas Gastos Recurrentes/);

  for (const width of [1440, 1280, 1100]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(100);
    const noOverflow = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(noOverflow, true, `Sin desbordamiento horizontal en Gastos a ${width}px`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });

  // 2. Probar filtros (Bien de inversión, Actividad, Impuestos, Estado de pago, Buscar)
  assert.match(await p.innerText('#scope'), /Listado filtrado \(16\)/);
  await p.selectOption('#assetFilter', 'only');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(1\)/);
  assert.match(await p.innerText('#rows'), /Autoclave de sobremesa Clase B 18L/);
  await p.selectOption('#assetFilter', 'exclude');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(15\)/);
  await p.click('#clear');

  await p.selectOption('#payFilter', 'Pendiente');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(1\)/);
  await p.click('#clear');

  // 3. Registrar factura pagada en Efectivo + verificar registro en Caja + adjunto opcional en pantalla partida + rectificativa
  await p.click('#add');
  await p.waitForSelector('#entry[open]');
  await p.fill('#supplier', 'Envialia Clínicas');
  await p.fill('#number', 'FV-CASH-01');
  await p.fill('#date', '2026-12-20');
  await p.selectOption('#docType', 'Ticket / Simplificada');
  await p.selectOption('#operationType', 'Nacional');
  await p.selectOption('#concept', 'Otros servicios exteriores.');
  await p.selectOption('#paymentStatus', 'Pagada');
  await p.selectOption('#paymentMethod', 'Efectivo');
  assert.equal(await p.isVisible('#cashSyncWrap'), true, 'Opción Registrar salida en Caja visible en efectivo');
  assert.equal(await p.isChecked('#syncCash'), true, 'Marcada por defecto en efectivo');

  // Adjuntar imagen PNG 1x1 y verificar pantalla partida
  const tinyPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await p.setInputFiles('#attachFile', { name: 'ticket-demo.png', mimeType: 'image/png', buffer: tinyPng });
  await p.waitForSelector('#docPreviewPane:not([hidden])');
  assert.equal(await p.evaluate(() => document.getElementById('entry').classList.contains('split-open')), true, 'Pantalla partida activa al adjuntar');
  await p.click('#hideSplitBtn');
  assert.equal(await p.isVisible('#docPreviewPane'), false, 'Vista previa ocultable');

  await p.fill('#lines .desc', 'Mensajería urgente muestras');
  await p.fill('#lines .price', '25');
  await p.click('#invoice button.primary');
  await p.waitForSelector('#entry', { state: 'hidden' });

  // Verificar que aparece en Caja como salida de efectivo
  const cashHasMove = await p.evaluate(() => {
    const st = JSON.parse(localStorage.getItem('vetelrocho_state_v2'));
    return (st.cashSession?.movements || []).some(m => m.type === 'cash_out' && m.docRef === 'FV-CASH-01' && m.amount === -30.25);
  });
  assert.equal(cashHasMove, true, 'Salida de 30,25 € registrada en Caja');

  // 4. Duplicar factura y convertir en Factura rectificativa / abono en negativo
  await p.fill('#search', 'FV-CASH-01');
  await p.click('#rows button[data-dup]');
  await p.waitForSelector('#entry[open]');
  await p.fill('#number', 'RECT-CASH-01');
  await p.selectOption('#docType', 'Factura rectificativa / abono');
  await p.selectOption('#paymentMethod', 'Transferencia');
  await p.click('#invertSignBtn');
  await p.click('#invoice button.primary');
  await p.waitForSelector('#entry', { state: 'hidden' });
  await p.click('#clear');
  await p.selectOption('#taxFilter', 'rect');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(1\)/);
  assert.match(await p.innerText('#rows'), /Rectificativa/);
  await p.click('#clear');

  // 5. Pestaña Bienes de inversión (plurianual) + Libro de Bienes de Inversión (PDF/CSV) + generador amortizaciones
  await p.click('#tab-assets');
  assert.match(await p.innerText('#assetsRows'), /Ecógrafo portátil Doppler veterinario/);
  assert.match(await p.innerText('#assetsRows'), /Autoclave de sobremesa Clase B 18L/);

  // Libro de Bienes de Inversión (PDF y CSV)
  await p.click('#assetsBookBtn');
  await p.waitForSelector('#bookExportDialog[open]');
  const [dlAssetsPdf] = await Promise.all([p.waitForEvent('download'), p.click('#bookExportPdfBtn')]);
  assert.match(dlAssetsPdf.suggestedFilename(), /^Libro_Bienes_Inversion_.*\.pdf$/);
  assert.equal(readFileSync(await dlAssetsPdf.path()).subarray(0, 5).toString('utf8'), '%PDF-');
  await p.click('#assetsBookBtn');
  await p.waitForSelector('#bookExportDialog[open]');
  const [dlAssetsCsv] = await Promise.all([p.waitForEvent('download'), p.click('#bookExportCsvBtn')]);
  assert.match(dlAssetsCsv.suggestedFilename(), /^Libro_Bienes_Inversion_.*\.csv$/);
  const assetsCsvText = readFileSync(await dlAssetsCsv.path(), 'utf8');
  assert.match(assetsCsvText, /Autoclave de sobremesa Clase B 18L/);
  assert.match(assetsCsvText, /Ecógrafo portátil Doppler veterinario/);

  await p.click('#openAmortBtn');
  await p.waitForSelector('#amortDialog[open]');
  await p.selectOption('#amortYear', '2026');
  await p.selectOption('#amortQuarter', '1');
  assert.match(await p.innerText('#amortPreviewRows'), /Prorrateo/); // Autoclave adquirido 18/03/2026 en T1
  assert.match(await p.innerText('#amortPreviewRows'), /Trimestre completo/); // Ecógrafo 2025
  await p.click('#confirmAmortBtn');
  await p.waitForSelector('#amortDialog', { state: 'hidden' });

  // Volver a abrir generador para 2026 T1 -> debe detectar que ya están registradas y ofrecer Revisar / Ajustar
  await p.click('#openAmortBtn');
  await p.waitForSelector('#amortDialog[open]');
  await p.selectOption('#amortYear', '2026');
  await p.selectOption('#amortQuarter', '1');
  assert.match(await p.innerText('#amortPreviewRows'), /Ya registrada/);
  assert.equal(await p.isDisabled('#confirmAmortBtn'), true, 'Evita duplicar amortizaciones del mismo trimestre');

  // 5b. Revisar / Ajustar una amortización automática directamente desde el generador
  await p.click('#amortPreviewRows [data-amort-review]');
  await p.waitForSelector('#amortFormDialog[open]');
  await p.fill('#afAmount', '125');
  await p.fill('#afNote', 'Ajuste por criterio de asesoría fiscal');
  await p.click('#afSubmitBtn');
  await p.waitForSelector('#amortFormDialog', { state: 'hidden' });
  await p.click('#amortDialog [data-close]');
  await p.waitForSelector('#amortDialog', { state: 'hidden' });

  // 5c. Abrir Cuadro de amortizaciones de un bien y crear una amortización manual con validaciones
  await p.click('#assetsRows button[data-view-amorts]');
  await p.waitForSelector('#assetAmortDialog[open]');
  assert.match(await p.innerText('#assetAmortRows'), /AMORT-2026-T1/);
  await p.click('#assetAmortAddBtn');
  await p.waitForSelector('#amortFormDialog[open]');
  await p.selectOption('#afQuarter', '2');
  await p.fill('#afAmount', '99999');
  await p.click('#afSubmitBtn');
  assert.match(await p.innerText('#afErr'), /supera el valor pendiente/);
  await p.click('#afQuickBtns [data-quick-cents]'); // Cuota trimestral
  await p.fill('#afNote', 'Amortización acelerada (ERD / pyme)');
  await p.click('#afSubmitBtn');
  await p.waitForSelector('#amortFormDialog', { state: 'hidden' });
  assert.match(await p.innerText('#assetAmortRows'), /Manual/);
  assert.match(await p.innerText('#assetAmortRows'), /Amortización acelerada/);
  await p.click('#assetAmortDialog [data-close]');
  await p.waitForSelector('#assetAmortDialog', { state: 'hidden' });

  // 5d. Subvista Amortizaciones registradas (filtros + edición + eliminación) y Subvista Regularizaciones de IVA
  await p.click('#asub-amortizations');
  assert.match(await p.innerText('#amortListRows'), /Ajustada/);
  assert.match(await p.innerText('#amortListRows'), /Manual/);
  await p.selectOption('#amortListOrigin', 'manual');
  assert.match(await p.innerText('#amortListSummary'), /1 asiento mostrado/);
  // Eliminar la amortización manual desde el listado global
  await p.click('#amortListRows [data-del-amort]');
  await p.waitForSelector('#remove[open]');
  assert.match(await p.innerText('#removeTitle'), /Eliminar asiento de amortización/);
  await p.click('#confirmRemove');
  await p.waitForSelector('#remove', { state: 'hidden' });
  await p.click('#clearAmortFilters');

  // 5e. Tercer conmutador: Regularizaciones de IVA (Art. 107, Art. 110, revisión/ajuste, Modelo 303 Cas. 43 y Libro de Bienes)
  await p.click('#asub-ivareg');
  const noOverflowIva = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  assert.equal(noOverflowIva, true, 'Sin desbordamiento en subvista Regularizaciones de IVA');

  // Calcular regularización anual 2026 con prorrata definitiva 80 % (Ecógrafo IVA 798 €, 100% -> 80%, N=5 => -31,92 €)
  await p.click('#openIvaRegBtn');
  await p.waitForSelector('#ivaRegDialog[open]');
  await p.selectOption('#irYear', '2026');
  await p.fill('#irDefProrrata', '100');
  assert.match(await p.innerText('#irPreviewRows'), /No procede/);
  await p.fill('#irDefProrrata', '80');
  assert.match(await p.innerText('#irPreviewRows'), /Art\. 107/);
  assert.equal(await p.inputValue('#irPreviewRows input[data-ir-amt]:not([disabled])'), '-31.92');
  await p.click('#confirmIvaRegBtn');
  await p.waitForSelector('#ivaRegDialog', { state: 'hidden' });
  assert.match(await p.innerText('#ivaRegRows'), /REGIVA-2026-01/);
  assert.match(await p.innerText('#ivaRegRows'), /31,92/);

  // Reabrir asistente -> detecta ya registrada y permite Revisar / Ajustar
  await p.click('#openIvaRegBtn');
  await p.waitForSelector('#ivaRegDialog[open]');
  await p.selectOption('#irYear', '2026');
  assert.match(await p.innerText('#irPreviewRows'), /Ya registrada/);
  await p.click('#irPreviewRows [data-ir-review]');
  await p.waitForSelector('#ivaRegFormDialog[open]');
  await p.fill('#irfAmount', '-35');
  await p.fill('#irfNote', 'Ajuste por criterio de asesoría fiscal');
  await p.click('#irfSubmitBtn');
  await p.waitForSelector('#ivaRegFormDialog', { state: 'hidden' });
  await p.click('#ivaRegDialog [data-close]');
  await p.waitForSelector('#ivaRegDialog', { state: 'hidden' });
  assert.match(await p.innerText('#ivaRegRows'), /Ajustada/);
  assert.match(await p.innerText('#ivaRegRows'), /35,00/);

  // Alta manual con Art. 110 (baja / entrega exenta 0 % => -638,40 €) y posterior eliminación confirmada
  await p.click('#newManualIvaRegBtn');
  await p.waitForSelector('#ivaRegFormDialog[open]');
  await p.selectOption('#irfAsset', 'ast-ecografo-2025');
  await p.selectOption('#irfKind', 'disposal');
  await p.fill('#irfYear', '2026');
  await p.click('#irfDisposalQuick [data-disp-pct="0"]');
  assert.equal(await p.inputValue('#irfAmount'), '-638.40');
  await p.click('#irfSubmitBtn');
  await p.waitForSelector('#ivaRegFormDialog', { state: 'hidden' });
  assert.match(await p.innerText('#ivaRegRows'), /Art\. 110/);
  await p.selectOption('#ivaRegOriginFilter', 'manual');
  await p.click('#ivaRegRows [data-del-ivareg]');
  await p.waitForSelector('#remove[open]');
  assert.match(await p.innerText('#removeTitle'), /Eliminar regularización de IVA/);
  await p.click('#confirmRemove');
  await p.waitForSelector('#remove', { state: 'hidden' });
  await p.click('#clearIvaRegFilters');

  // Abrir pestaña Regularizaciones IVA del modal del bien al pulsar la etiqueta en Inventario
  await p.click('#asub-inventory');
  await p.click('#assetsRows button[data-view-ivareg] >> nth=1');
  await p.waitForSelector('#assetAmortDialog[open]');
  assert.equal(await p.getAttribute('#amTab-ivareg', 'aria-selected'), 'true');
  assert.match(await p.innerText('#assetIvaRegRows'), /REGIVA-2026-01/);
  await p.click('#assetAmortDialog [data-close]');
  await p.waitForSelector('#assetAmortDialog', { state: 'hidden' });

  // Descargar Libro de Bienes de Inversión (CSV y PDF) con la regularización de IVA incluida
  await p.click('#assetsBookBtn');
  await p.waitForSelector('#bookExportDialog[open]');
  const [dlAssetsCsvReg] = await Promise.all([p.waitForEvent('download'), p.click('#bookExportCsvBtn')]);
  const assetsCsvRegText = readFileSync(await dlAssetsCsvReg.path(), 'utf8');
  assert.match(assetsCsvRegText, /Ajuste IVA acumulado \(Cas\. 43\)/);
  assert.match(assetsCsvRegText, /-35,00/);
  await p.click('#assetsBookBtn');
  await p.waitForSelector('#bookExportDialog[open]');
  const [dlAssetsPdfReg] = await Promise.all([p.waitForEvent('download'), p.click('#bookExportPdfBtn')]);
  assert.equal(readFileSync(await dlAssetsPdfReg.path()).subarray(0, 5).toString('utf8'), '%PDF-');

  // Verificar reflejo en Modelo 303 (T4 · Casilla 43) sin mezclarla en Facturas de gasto
  await p.click('#tab-invoices');
  await p.selectOption('#taxModelsPeriod', 'T4');
  assert.match(await p.innerText('#taxModelsGrid'), /Regularización bienes inversión \(Cas\. 43\)/);
  assert.match(await p.innerText('#taxModelsGrid'), /35,00/);
  await p.fill('#search', 'REGIVA-2026-01');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(0\)/);
  await p.click('#clear');

  // Comprobar que al editar un asiento de amortización desde Facturas de gasto abre el modal dedicado (#amortFormDialog)
  await p.selectOption('#taxFilter', 'amort');
  await p.click('#rows button[data-edit]');
  await p.waitForSelector('#amortFormDialog[open]');
  assert.equal(await p.isVisible('#entry'), false, 'Editar amortización desde Facturas de gasto no abre el modal de factura');
  await p.click('#amortFormDialog [data-close]');
  await p.click('#clear');

  // 6. Pestaña Gastos recurrentes: generar pendientes del mes
  await p.click('#tab-recurring');
  assert.match(await p.innerText('#recurringRows'), /Alquiler local clínica/);
  await p.click('#genDueRecurring');
  await p.click('#tab-invoices');
  await p.fill('#search', 'Alquiler local');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(1\)/);
  await p.click('#clear');

  // 7. Informe Modelo 347 en Gastos (Clave A) + descarga PDF y CSV
  await p.click('#open347');
  await p.waitForSelector('#m347Dialog[open]');
  assert.match(await p.innerText('#m347Rows'), /B\. Braun VetCare/); // > 3.005,06 €
  const [dl347Pdf] = await Promise.all([p.waitForEvent('download'), p.click('#m347Pdf')]);
  assert.equal(dl347Pdf.suggestedFilename(), 'Modelo347_Gastos_2026.pdf');
  assert.equal(readFileSync(await dl347Pdf.path()).subarray(0, 5).toString('utf8'), '%PDF-');
  const [dl347Csv] = await Promise.all([p.waitForEvent('download'), p.click('#m347Csv')]);
  assert.equal(dl347Csv.suggestedFilename(), 'Modelo347_Gastos_2026.csv');
  assert.match(readFileSync(await dl347Csv.path(), 'utf8'), /B\. Braun VetCare/);
  await p.click('#m347Dialog [data-close]');

  // 8. Libro de Gastos (diálogo unificado PDF y CSV) con Configuración A (Autónomo IRPF + Sectores diferenciados)
  await p.click('#annualBookBtn');
  await p.waitForSelector('#bookExportDialog[open]');
  const [dlPdfA] = await Promise.all([p.waitForEvent('download'), p.click('#bookExportPdfBtn')]);
  assert.equal(dlPdfA.suggestedFilename(), 'Libro_Gastos_Anual_2026.pdf');
  const pdfTextA = pdfToText(await dlPdfA.path());
  if (pdfTextA) {
    assert.match(pdfTextA, /LIBRO REGISTRO ANUAL DE COMPRAS, GASTOS Y FACTURAS RECIBIDAS/);
    assert.match(pdfTextA, /Sectores diferenciados/);
  }
  await p.click('#annualBookBtn');
  await p.waitForSelector('#bookExportDialog[open]');
  const [dlCsvA] = await Promise.all([p.waitForEvent('download'), p.click('#bookExportCsvBtn')]);
  assert.equal(dlCsvA.suggestedFilename(), 'Libro_Gastos_Anual_2026.csv');
  const csvA = readFileSync(await dlCsvA.path(), 'utf8');
  assert.match(csvA, /IVA deducible orient\./);
  assert.match(csvA, /Autoclave|FV-26-1055/);

  // 9. Verificar Libro de Ingresos (PDF/CSV) y Modelo 347 (PDF/CSV) en Facturación
  await go('facturacion/Facturacion.html');
  await p.evaluate(() => document.fonts.ready);
  assert.match(await p.innerText('#income-book-pdf-btn'), /Libro de Ingresos/);
  await p.click('#income-book-pdf-btn');
  await p.waitForSelector('#income-book-dialog[open]');
  const [dlIncPdf] = await Promise.all([p.waitForEvent('download'), p.click('#income-book-download-pdf')]);
  assert.equal(dlIncPdf.suggestedFilename(), 'Libro_Ingresos_Anual_2026.pdf');
  assert.equal(readFileSync(await dlIncPdf.path()).subarray(0, 5).toString('utf8'), '%PDF-');
  await p.click('#income-book-pdf-btn');
  await p.waitForSelector('#income-book-dialog[open]');
  const [dlIncCsv] = await Promise.all([p.waitForEvent('download'), p.click('#income-book-download-csv')]);
  assert.equal(dlIncCsv.suggestedFilename(), 'Libro_Ingresos_Anual_2026.csv');
  assert.match(readFileSync(await dlIncCsv.path(), 'utf8'), /Base imponible total;IVA repercutido total/);

  assert.ok(await p.isVisible('#open-347-btn'), 'Botón Modelo 347 visible en Facturación');
  await p.click('#open-347-btn');
  await p.waitForSelector('#m347-dialog[open]');
  await p.check('#m347-all');
  assert.match(await p.innerText('#m347-rows'), /B/);
  const [dlBill347Pdf] = await Promise.all([p.waitForEvent('download'), p.click('#m347-pdf-btn')]);
  assert.equal(dlBill347Pdf.suggestedFilename(), 'Modelo347_Ingresos_2026.pdf');
  assert.equal(readFileSync(await dlBill347Pdf.path()).subarray(0, 5).toString('utf8'), '%PDF-');
  const [dlBill347Csv] = await Promise.all([p.waitForEvent('download'), p.click('#m347-csv-btn')]);
  assert.equal(dlBill347Csv.suggestedFilename(), 'Modelo347_Ingresos_2026.csv');
  await p.click('#close-347-btn');

  // 9b. Verificar Libro de Recetas (PDF/CSV) en Medicamentos -> Recetas
  await go('medicamentos/Medicamentos.html?tab=recetas');
  await p.evaluate(() => document.fonts.ready);
  assert.match(await p.innerText('#rx-print-register-btn'), /Libro de Recetas/);
  await p.click('#rx-print-register-btn');
  await p.waitForSelector('#rx-book-dialog[open]');
  const [dlRxPdf] = await Promise.all([p.waitForEvent('download'), p.click('#rx-book-pdf-btn')]);
  assert.match(dlRxPdf.suggestedFilename(), /^Libro_Recetas_.*\.pdf$/);
  assert.equal(readFileSync(await dlRxPdf.path()).subarray(0, 5).toString('utf8'), '%PDF-');
  await p.click('#rx-print-register-btn');
  await p.waitForSelector('#rx-book-dialog[open]');
  const [dlRxCsv] = await Promise.all([p.waitForEvent('download'), p.click('#rx-book-csv-btn')]);
  assert.match(dlRxCsv.suggestedFilename(), /^Libro_Recetas_.*\.csv$/);
  assert.match(readFileSync(await dlRxCsv.path(), 'utf8'), /N\.º Receta;Fecha;Medicamento/);

  // 10. Cambiar configuración de facturación a Sociedad mercantil (IS) + serie única mensual y comprobar Libro de Gastos CSV
  await go('configuracion-clinica/ConfiguracionClinica.html?tab=actividades');
  await p.selectOption('#cl-legal-form', 'Sociedad mercantil / S.L. / S.L.P. (Impuesto sobre Sociedades)');
  await p.click('#clinic-tab-billing');
  await p.check('#cl-series-mode-single');
  await p.check('#cl-series-period-monthly');
  if (await p.isChecked('#cl-diff-sectors')) await p.uncheck('#cl-diff-sectors');
  await p.click('#clinic-panel-billing button[type="submit"]');
  await p.waitForTimeout(150);

  await go('gastos/Gastos.html');
  assert.match(await p.innerText('#fiscalScope'), /Sociedad mercantil \(IS\)/);
  assert.match(await p.innerText('#taxModelsGrid'), /Resultado acumulado · IS/);
  await p.click('#annualBookBtn');
  await p.waitForSelector('#bookExportDialog[open]');
  const [dlCsvB] = await Promise.all([p.waitForEvent('download'), p.click('#bookExportCsvBtn')]);
  const csvB = readFileSync(await dlCsvB.path(), 'utf8');
  assert.doesNotMatch(csvB, /IVA deducible orient\./);
  assert.match(csvB, /Concepto de gasto/);

  assert.deepEqual(errors, [], 'Cero errores de consola');
  console.log('OK Libros oficiales PDF/CSV (Gastos, Bienes de inversión, Ingresos, Recetas y Modelo 347) + Plantillas Gastos Recurrentes');
} finally {
  await browser.close();
}
