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
  assert.match(await p.innerText('#annualPdf'), /Libro anual 2026 \(PDF\)/);
  assert.match(await p.innerText('#annualExcel'), /Libro anual 2026 \(Excel\)/);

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

  // 5. Pestaña Bienes de inversión (plurianual) + generador automático de amortizaciones trimestrales
  await p.click('#tab-assets');
  assert.match(await p.innerText('#assetsRows'), /Ecógrafo portátil Doppler veterinario/);
  assert.match(await p.innerText('#assetsRows'), /Autoclave de sobremesa Clase B 18L/);
  await p.click('#openAmortBtn');
  await p.waitForSelector('#amortDialog[open]');
  await p.selectOption('#amortYear', '2026');
  await p.selectOption('#amortQuarter', '1');
  assert.match(await p.innerText('#amortPreviewRows'), /Prorrateo/); // Autoclave adquirido 18/03/2026 en T1
  assert.match(await p.innerText('#amortPreviewRows'), /Trimestre completo/); // Ecógrafo 2025
  await p.click('#confirmAmortBtn');
  await p.waitForSelector('#amortDialog', { state: 'hidden' });

  // Volver a abrir generador para 2026 T1 -> debe detectar que ya están registradas
  await p.click('#openAmortBtn');
  await p.waitForSelector('#amortDialog[open]');
  await p.selectOption('#amortYear', '2026');
  await p.selectOption('#amortQuarter', '1');
  assert.match(await p.innerText('#amortPreviewRows'), /Ya registrada/);
  assert.equal(await p.isDisabled('#confirmAmortBtn'), true, 'Evita duplicar amortizaciones del mismo trimestre');
  await p.click('#amortDialog [data-close]');
  await p.waitForSelector('#amortDialog', { state: 'hidden' });

  // 6. Pestaña Gastos recurrentes: generar pendientes del mes
  await p.click('#tab-recurring');
  assert.match(await p.innerText('#recurringRows'), /Alquiler local clínica/);
  await p.click('#genDueRecurring');
  await p.click('#tab-invoices');
  await p.fill('#search', 'Alquiler local');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(1\)/);
  await p.click('#clear');

  // 7. Informe Modelo 347 en Gastos (Clave A) + descarga PDF y Excel
  await p.click('#open347');
  await p.waitForSelector('#m347Dialog[open]');
  assert.match(await p.innerText('#m347Rows'), /B\. Braun VetCare/); // > 3.005,06 €
  const [dl347Pdf] = await Promise.all([p.waitForEvent('download'), p.click('#m347Pdf')]);
  assert.equal(dl347Pdf.suggestedFilename(), 'Modelo347_Gastos_2026.pdf');
  assert.equal(readFileSync(await dl347Pdf.path()).subarray(0, 5).toString('utf8'), '%PDF-');
  const [dl347Xlsx] = await Promise.all([p.waitForEvent('download'), p.click('#m347Excel')]);
  assert.equal(dl347Xlsx.suggestedFilename(), 'Modelo347_Gastos_2026.xlsx');
  const x347 = readZipEntryNames(readFileSync(await dl347Xlsx.path()));
  assert.ok(x347.sheetNames.includes('Modelo 347'));
  assert.ok(x347.sheetNames.includes('Detalle facturas'));
  await p.click('#m347Dialog [data-close]');

  // 8. Libro anual PDF y Excel con Configuración A (Autónomo IRPF + Sectores diferenciados)
  const [dlPdfA] = await Promise.all([p.waitForEvent('download'), p.click('#annualPdf')]);
  assert.equal(dlPdfA.suggestedFilename(), 'Libro_Gastos_Anual_2026.pdf');
  const pdfTextA = pdfToText(await dlPdfA.path());
  if (pdfTextA) {
    assert.match(pdfTextA, /LIBRO REGISTRO ANUAL DE COMPRAS, GASTOS Y FACTURAS RECIBIDAS/);
    assert.match(pdfTextA, /Sectores diferenciados/);
  }
  const [dlXlsxA] = await Promise.all([p.waitForEvent('download'), p.click('#annualExcel')]);
  const xlsxA = readZipEntryNames(readFileSync(await dlXlsxA.path()));
  assert.ok(xlsxA.sheetNames.includes('Resumen anual'));
  assert.ok(xlsxA.sheetNames.some(n => /^Sector - Veterinaria/.test(n)));
  assert.ok(xlsxA.sheetNames.includes('Bienes de inversión'));

  // 9. Verificar Modelo 347 equivalente en Facturación (Ingresos · Clave B)
  await go('facturacion/Facturacion.html');
  await p.evaluate(() => document.fonts.ready);
  assert.ok(await p.isVisible('#open-347-btn'), 'Botón Modelo 347 visible en Facturación');
  await p.click('#open-347-btn');
  await p.waitForSelector('#m347-dialog[open]');
  await p.check('#m347-all');
  assert.match(await p.innerText('#m347-rows'), /B/);
  const [dlBill347Pdf] = await Promise.all([p.waitForEvent('download'), p.click('#m347-pdf-btn')]);
  assert.equal(dlBill347Pdf.suggestedFilename(), 'Modelo347_Ingresos_2026.pdf');
  assert.equal(readFileSync(await dlBill347Pdf.path()).subarray(0, 5).toString('utf8'), '%PDF-');
  const [dlBill347Xlsx] = await Promise.all([p.waitForEvent('download'), p.click('#m347-excel-btn')]);
  assert.equal(dlBill347Xlsx.suggestedFilename(), 'Modelo347_Ingresos_2026.xlsx');
  await p.click('#close-347-btn');

  // 10. Cambiar configuración de facturación a Sociedad mercantil (IS) + serie única mensual y comprobar libro anual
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
  const [dlXlsxB] = await Promise.all([p.waitForEvent('download'), p.click('#annualExcel')]);
  const xlsxB = readZipEntryNames(readFileSync(await dlXlsxB.path()));
  assert.ok(!xlsxB.sheetNames.some(n => /^Sector -/.test(n)));
  assert.match(xlsxB.textBlob, /RESUMEN MENSUAL/);

  assert.deepEqual(errors, [], 'Cero errores de consola');
  console.log('OK Gastos + Facturación: pago/Caja, adjunto pantalla partida, tipos doc/ISP, duplicado, recurrentes, bienes plurianuales + amortizaciones trimestrales, tarjeta modelos fiscales y Modelo 347 (Gastos e Ingresos)');
} finally {
  await browser.close();
}
