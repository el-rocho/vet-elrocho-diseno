import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import zlib from 'node:zlib';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

function readZipEntryNames(buf) {
  // Minimal ZIP central directory reader for verifying XLSX sheet names without external deps
  const names = [];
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
    names.push(name);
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

  // 1. Verificar cabecera, botones del libro anual y cero desbordamiento horizontal
  assert.equal(await p.title(), 'Almacén · Gastos — VetElRocho');
  assert.match(await p.innerText('#fiscalScope'), /Autónomo \(IRPF\)/);
  assert.match(await p.innerText('#fiscalScope'), /Sectores diferenciados/);
  assert.match(await p.innerText('#annualPdf'), /Libro anual 2026 \(PDF\)/);
  assert.match(await p.innerText('#annualExcel'), /Libro anual 2026 \(Excel\)/);

  for (const width of [1440, 1280, 1100]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(100);
    const noOverflow = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(noOverflow, true, `Sin desbordamiento horizontal a ${width}px`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });

  // 2. Probar filtros nuevos: Bien de inversión, Actividad económica, Impuestos/Retención y Buscar
  const totalInitial = await p.innerText('#scope');
  assert.match(totalInitial, /Listado filtrado \(16\)/, `Esperadas 16 facturas iniciales, visto: ${totalInitial}`);

  // 2a. Bien de inversión
  await p.selectOption('#assetFilter', 'only');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(1\)/);
  assert.match(await p.innerText('#rows'), /Autoclave de sobremesa Clase B 18L/);

  await p.selectOption('#assetFilter', 'active');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(1\)/);

  await p.selectOption('#assetFilter', 'off');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(0\)/);

  await p.selectOption('#assetFilter', 'exclude');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(15\)/);

  // Marcar baja en el bien de inversión para validar filtro 'off'
  await p.selectOption('#assetFilter', 'only');
  await p.click('#rows button[data-edit]');
  await p.waitForSelector('#entry[open]');
  await p.check('#off');
  await p.fill('#offDate', '2026-11-15');
  await p.click('#invoice button.primary');
  await p.waitForSelector('#entry', { state: 'hidden' });

  await p.selectOption('#assetFilter', 'off');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(1\)/);
  assert.match(await p.innerText('#rows'), /Bien de inversión · Baja/);

  // Quitar la baja para dejarlo activo de nuevo
  await p.click('#rows button[data-edit]');
  await p.waitForSelector('#entry[open]');
  await p.uncheck('#off');
  await p.click('#invoice button.primary');
  await p.waitForSelector('#entry', { state: 'hidden' });

  // 2b. Actividad económica
  await p.selectOption('#activityFilter', 'grooming');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(1\)/);
  assert.match(await p.innerText('#rows'), /FV-26-1056/);

  await p.selectOption('#activityFilter', 'shop');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(2\)/);

  await p.selectOption('#activityFilter', 'common');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(4\)/);

  await p.click('#clear');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(16\)/);

  // 2c. Impuestos / Retención
  await p.selectOption('#taxFilter', 'with-ret');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(2\)/);

  await p.selectOption('#taxFilter', 'with-re');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(2\)/);

  await p.click('#clear');

  // 2d. Buscador libre
  await p.fill('#search', 'Autoclave');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(1\)/);
  assert.match(await p.innerText('#rows'), /FV-26-1055/);
  await p.click('#clear');
  assert.match(await p.innerText('#scope'), /Listado filtrado \(16\)/);

  // 3. Descarga Libro anual PDF y Excel con Configuración A (Autónomo IRPF + Sectores diferenciados + Series diferenciadas)
  const [dlPdfA] = await Promise.all([p.waitForEvent('download'), p.click('#annualPdf')]);
  assert.equal(dlPdfA.suggestedFilename(), 'Libro_Gastos_Anual_2026.pdf');
  const pdfPathA = await dlPdfA.path();
  const pdfBytesA = readFileSync(pdfPathA);
  assert.equal(pdfBytesA.subarray(0, 5).toString('utf8'), '%PDF-', 'PDF A válido');
  const pdfTextA = pdfToText(pdfPathA);
  if (pdfTextA) {
    assert.match(pdfTextA, /LIBRO REGISTRO ANUAL DE COMPRAS, GASTOS Y FACTURAS RECIBIDAS/);
    assert.match(pdfTextA, /Sectores diferenciados/);
    assert.match(pdfTextA, /sector diferenciado/i);
    assert.match(pdfTextA, /Autoclave de sobremesa Clase B 18L/);
    assert.match(pdfTextA, /Libro registro de bienes de inversi/i);
    assert.match(pdfTextA, /Página 1 \//);
  }

  const [dlXlsxA] = await Promise.all([p.waitForEvent('download'), p.click('#annualExcel')]);
  assert.equal(dlXlsxA.suggestedFilename(), 'Libro_Gastos_Anual_2026.xlsx');
  const xlsxPathA = await dlXlsxA.path();
  const xlsxA = readZipEntryNames(readFileSync(xlsxPathA));
  assert.ok(xlsxA.sheetNames.includes('Resumen anual'), 'Hoja Resumen anual');
  assert.ok(xlsxA.sheetNames.includes('Libro anual gastos'), 'Hoja Libro anual gastos');
  assert.ok(xlsxA.sheetNames.some(n => /^Sector - Veterinaria/.test(n)), `Hoja Sector Veterinaria (${xlsxA.sheetNames.join(', ')})`);
  assert.ok(xlsxA.sheetNames.some(n => /^Sector - Tienda/.test(n)), 'Hoja Sector Tienda');
  assert.ok(xlsxA.sheetNames.includes('Desglose IVA'), 'Hoja Desglose IVA');
  assert.ok(xlsxA.sheetNames.includes('Bienes de inversión'), 'Hoja Bienes de inversión');
  assert.match(xlsxA.textBlob, /Sectores diferenciados de IVA/);

  // 4. Cambiar configuración de facturación en Clínica -> Sociedad mercantil (IS), actividad unificada, serie única, periodicidad mensual
  await go('configuracion-clinica/ConfiguracionClinica.html?tab=actividades');
  await p.selectOption('#cl-legal-form', 'Sociedad mercantil / S.L. / S.L.P. (Impuesto sobre Sociedades)');
  await p.click('#clinic-tab-billing');
  await p.check('#cl-series-mode-single');
  await p.check('#cl-series-period-monthly');
  const diffChecked = await p.isChecked('#cl-diff-sectors');
  if (diffChecked) await p.uncheck('#cl-diff-sectors');
  await p.click('#clinic-panel-billing button[type="submit"]');
  await p.waitForTimeout(150);

  // Volver a Gastos y verificar adaptación visual y documental
  await go('gastos/Gastos.html');
  assert.match(await p.innerText('#fiscalScope'), /Sociedad mercantil \(IS\)/);
  assert.match(await p.innerText('#fiscalScope'), /Actividad unificada/);
  assert.match(await p.innerText('#fiscalScope'), /Serie única/);
  assert.match(await p.innerText('#fiscalScope'), /Periodicidad mensual/);
  assert.equal((await p.innerText('#categoryLabel')).trim(), 'Concepto de gasto');

  const [dlPdfB] = await Promise.all([p.waitForEvent('download'), p.click('#annualPdf')]);
  const pdfPathB = await dlPdfB.path();
  const pdfTextB = pdfToText(pdfPathB);
  if (pdfTextB) {
    assert.match(pdfTextB, /LIBRO REGISTRO ANUAL DE FACTURAS RECIBIDAS Y GASTOS/);
    assert.match(pdfTextB, /Impuesto sobre Sociedades \(IS\)/);
    assert.match(pdfTextB, /Resumen mensual/);
    assert.doesNotMatch(pdfTextB, /por sector diferenciado/i);
  }

  const [dlXlsxB] = await Promise.all([p.waitForEvent('download'), p.click('#annualExcel')]);
  const xlsxB = readZipEntryNames(readFileSync(await dlXlsxB.path()));
  assert.ok(!xlsxB.sheetNames.some(n => /^Sector -/.test(n)), `Sin hojas separadas por sector en serie única (${xlsxB.sheetNames.join(', ')})`);
  assert.match(xlsxB.textBlob, /RESUMEN MENSUAL/);
  assert.match(xlsxB.textBlob, /Serie única/);

  assert.deepEqual(errors, [], 'Cero errores de consola');
  console.log('OK Gastos: filtros completos + Libro anual PDF y Excel adaptados a configuración de facturación (IRPF sectores diferenciados e IS serie única mensual)');
} finally {
  await browser.close();
}
