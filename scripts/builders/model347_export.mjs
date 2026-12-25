// Informe y exportación del Modelo 347 (Declaración anual de operaciones con terceras personas)
// Soporta Clave A (compras/gastos), Clave B (ventas/ingresos) y modo unificado 'both' (A + B).
// Las funciones se serializan inline en Informes.html; no dependen de variables externas del módulo.

export function buildModel347Data({
  mode = 'both',
  year,
  records = [],
  excludeWithheld = true,
  excludeIntracommunity = true,
  includeBelowThreshold = false,
}) {
  const THRESHOLD = 3005.06;
  const CASH_THRESHOLD = 6000.0;
  const targetYear = Number(year);
  const keyCodeDefault = mode === 'income' ? 'B' : (mode === 'expenses' ? 'A' : 'AB');
  const keyLabel = mode === 'income'
    ? 'B · Entregas de bienes y prestaciones de servicios'
    : (mode === 'expenses'
      ? 'A · Adquisiciones de bienes y servicios'
      : 'A · Adquisiciones (Compras) y B · Entregas (Ventas)');

  const groups = new Map();
  let excludedWithheldCount = 0;
  let excludedIntraCount = 0;
  let excludedOtherCount = 0;

  for (const rec of records) {
    if (!rec || Number(rec.year) !== targetYear) continue;
    if (rec.isInternal || rec.isCancelled || rec.isDraft) {
      excludedOtherCount++;
      continue;
    }
    const recKey = rec.operationKey || (mode === 'income' ? 'B' : 'A');
    if (mode === 'expenses' && recKey !== 'A') continue;
    if (mode === 'income' && recKey !== 'B') continue;

    if (excludeWithheld && Number(rec.withholding || 0) > 0.004) {
      excludedWithheldCount++;
      continue;
    }
    if (excludeIntracommunity && rec.isIntracommunity) {
      excludedIntraCount++;
      continue;
    }

    const rawNif = String(rec.nif || '').trim().toUpperCase();
    const rawName = String(rec.name || 'Sin identificar').trim();
    const groupKey = recKey + '|' + (rawNif ? 'NIF:' + rawNif : 'NAME:' + rawName.toLowerCase());

    let g = groups.get(groupKey);
    if (!g) {
      const cp = String(rec.postalCode || '').trim();
      const country = String(rec.country || 'España').trim();
      const isSpain = !country || /^españa$/i.test(country) || /^es$/i.test(country);
      const provCode = isSpain && /^\d{5}$/.test(cp) ? cp.slice(0, 2) : (isSpain ? '—' : '99');
      g = {
        key: groupKey,
        nif: rawNif || 'Sin NIF',
        hasNif: !!rawNif,
        name: rawName,
        province: String(rec.province || '').trim() || '—',
        postalCode: cp,
        provinceCode: provCode,
        country: country || 'España',
        operationKey: recKey,
        q1: 0,
        q2: 0,
        q3: 0,
        q4: 0,
        total: 0,
        cashTotal: 0,
        invoiceCount: 0,
        hasRE: false,
        invoices: [],
      };
      groups.set(groupKey, g);
    }

    const qNum = Math.min(4, Math.max(1, Number(rec.quarter) || 1));
    const amt = Number(rec.grossTotal) || 0;
    g['q' + qNum] = Math.round((g['q' + qNum] + amt) * 100) / 100;
    g.total = Math.round((g.total + amt) * 100) / 100;
    if (recKey === 'B' && Number(rec.cashPaid || 0) > 0) {
      g.cashTotal = Math.round((g.cashTotal + Number(rec.cashPaid)) * 100) / 100;
    }
    if (rec.hasRE) g.hasRE = true;
    g.invoiceCount++;
    g.invoices.push({
      date: rec.date || '',
      quarter: qNum,
      number: rec.number || '',
      grossTotal: Math.round(amt * 100) / 100,
      cashPaid: Math.round((Number(rec.cashPaid) || 0) * 100) / 100,
      docType: rec.docType || '',
    });
  }

  const allParties = [...groups.values()]
    .map(g => ({
      ...g,
      declarable: Math.abs(g.total) > THRESHOLD,
      cashOver6000: g.cashTotal > CASH_THRESHOLD,
    }))
    .sort((a, b) => a.operationKey.localeCompare(b.operationKey) || Math.abs(b.total) - Math.abs(a.total) || a.name.localeCompare(b.name, 'es'));

  const declarable = allParties.filter(p => p.declarable);
  const belowThreshold = allParties.filter(p => !p.declarable);
  const visibleRows = includeBelowThreshold ? allParties : declarable;

  const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
  const sumField = (list, k) => r2(list.reduce((s, x) => s + (Number(x[k]) || 0), 0));

  return {
    mode,
    year: targetYear,
    keyCode: keyCodeDefault,
    keyLabel,
    threshold: THRESHOLD,
    cashThreshold: CASH_THRESHOLD,
    excludeWithheld,
    excludeIntracommunity,
    includeBelowThreshold,
    excludedWithheldCount,
    excludedIntraCount,
    excludedOtherCount,
    allParties,
    declarable,
    belowThreshold,
    rows: visibleRows,
    totals: {
      declarableCount: declarable.length,
      declarableCountA: declarable.filter(p => p.operationKey === 'A').length,
      declarableCountB: declarable.filter(p => p.operationKey === 'B').length,
      declarableTotalA: sumField(declarable.filter(p => p.operationKey === 'A'), 'total'),
      declarableTotalB: sumField(declarable.filter(p => p.operationKey === 'B'), 'total'),
      visibleCount: visibleRows.length,
      q1: sumField(visibleRows, 'q1'),
      q2: sumField(visibleRows, 'q2'),
      q3: sumField(visibleRows, 'q3'),
      q4: sumField(visibleRows, 'q4'),
      total: sumField(visibleRows, 'total'),
      cashTotal: sumField(visibleRows, 'cashTotal'),
      cashOver6000Count: visibleRows.filter(p => p.cashOver6000).length,
      declarableTotal: sumField(declarable, 'total'),
    },
  };
}

export async function exportModel347({ format, report, clinic }) {
  function load(key, path) {
    if (window[key]) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.onload = () => resolve();
      script.onerror = reject;
      script.src = 'https://cdn.jsdelivr.net/npm/' + path;
      document.head.append(script);
    });
  }

  const isIncome = report.mode === 'income';
  const isBoth = report.mode === 'both';
  const partyLabel = isBoth ? 'Tercero (Proveedor / Cliente)' : (isIncome ? 'Cliente' : 'Proveedor');
  const scopeLabel = isBoth ? 'Completo (Claves A y B)' : (isIncome ? 'Ingresos (Clave B)' : 'Gastos (Clave A)');
  const title = `INFORME MODELO 347 · ${scopeLabel.toUpperCase()} · EJERCICIO ${report.year}`;
  const cfg = clinic || {};
  const legalName = cfg.legalName || cfg.name || 'Clínica veterinaria';
  const tradeName = cfg.name || '';
  const cif = cfg.cif || '—';
  const generatedStr = new Date().toLocaleDateString('es-ES');
  const eur = n => (Number(n) || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const saveBlob = (blob, filename) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };

  const fileTag = isBoth ? 'Completo' : (isIncome ? 'Ingresos' : 'Gastos');
  const baseFile = `Modelo347_${fileTag}_${report.year}`;

  if (format === 'csv') {
    const csvNum = n => (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).replace('.', ',');
    const csvCell = v => {
      const s = String(v ?? '');
      const safe = /^[=+@]/.test(s) ? "'" + s : s;
      return /[;"\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
    };
    const headers = [
      'Ejercicio', 'NIF / CIF', `Apellidos / Razón social (${partyLabel})`, 'Cód. Provincia', 'Provincia',
      'Clave', 'Supera 3.005,06 €', 'Facturas', '1T', '2T', '3T', '4T', 'Total anual',
      ...(isBoth ? ['Cobros efectivo', 'Metálico > 6.000 €', 'Recargo eq.'] : (isIncome ? ['Cobros efectivo', 'Metálico > 6.000 €'] : ['Recargo eq.'])),
    ];
    const lines = [headers.map(csvCell).join(';')];
    for (const r of report.rows) {
      lines.push([
        report.year, r.nif === 'Sin NIF' ? '' : r.nif, r.name, r.provinceCode === '—' ? '' : r.provinceCode,
        r.province === '—' ? '' : r.province, r.operationKey, r.declarable ? 'Sí' : 'No', r.invoiceCount,
        csvNum(r.q1), csvNum(r.q2), csvNum(r.q3), csvNum(r.q4), csvNum(r.total),
        ...(isBoth
          ? [r.operationKey === 'B' ? csvNum(r.cashTotal) : '0,00', r.cashOver6000 ? 'Sí' : 'No', r.hasRE ? 'Sí' : 'No']
          : (isIncome ? [csvNum(r.cashTotal), r.cashOver6000 ? 'Sí' : 'No'] : [r.hasRE ? 'Sí' : 'No'])),
      ].map(csvCell).join(';'));
    }
    saveBlob(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' }), baseFile + '.csv');
    return;
  }

  // PDF A4 horizontal
  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const doc = new jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.setProperties({ title, creator: tradeName || legalName || 'VetElRocho' });

  const PW = 297, PH = 210, ML = 12, MR = 12, W = PW - ML - MR, MAX_Y = PH - 16;
  let y = 0;

  function drawHeader() {
    doc.setFillColor(0, 79, 136);
    doc.rect(0, 0, PW, 17, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(11.5).setTextColor(255, 255, 255);
    doc.text(title, ML, 7.8);
    doc.setFont('helvetica', 'normal').setFontSize(8.2).setTextColor(218, 234, 248);
    doc.text(`Clave ${report.keyLabel} · Umbral legal > 3.005,06 € (IVA incluido)`, ML, 13.2);
    doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(255, 255, 255);
    doc.text(tradeName || legalName, PW - MR, 7.8, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(218, 234, 248);
    doc.text(`NIF/CIF ${cif} · Generado ${generatedStr}`, PW - MR, 13.2, { align: 'right' });
    doc.setTextColor(33, 53, 59);
    y = 23;
  }
  function ensureSpace(h) { if (y + h > MAX_Y) { doc.addPage(); drawHeader(); } }

  drawHeader();

  doc.setFillColor(246, 249, 252);
  doc.setDrawColor(215, 224, 232);
  doc.roundedRect(ML, y, W, 19, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold').setFontSize(8.2).setTextColor(0, 79, 136);
  doc.text(`Declarante: ${legalName} (${cif})`, ML + 3, y + 5.2);
  doc.setFont('helvetica', 'normal').setFontSize(7.8).setTextColor(55, 70, 76);
  const criteria = [
    report.excludeWithheld ? 'Excluye facturas con retención IRPF (Mod. 180/190)' : 'Incluye facturas con retención IRPF',
    !isIncome && report.excludeIntracommunity ? 'Excluye intracomunitarias (Mod. 349)' : '',
    report.includeBelowThreshold ? 'Incluye terceros <= 3.005,06 €' : 'Solo terceros > 3.005,06 €',
  ].filter(Boolean).join(' · ');
  doc.text(`Criterios: ${criteria}`, ML + 3, y + 10.6);
  const kpiText = isBoth
    ? `Declarables: ${report.totals.declarableCount} (A: ${report.totals.declarableCountA} · ${eur(report.totals.declarableTotalA)} | B: ${report.totals.declarableCountB} · ${eur(report.totals.declarableTotalB)})`
    : `Declarables (> 3.005,06 €): ${report.totals.declarableCount}   |   Importe anual declarable: ${eur(report.totals.declarableTotal)}` + (isIncome ? `   |   Cobros efectivo > 6.000 €: ${report.totals.cashOver6000Count}` : '');
  doc.text(kpiText, ML + 3, y + 15.8);
  y += 24;

  const showCash = isIncome || isBoth;
  const cols = [
    { label: 'NIF / CIF', w: 24 },
    { label: `Apellidos / Razón social (${partyLabel})`, w: showCash ? 68 : 80 },
    { label: 'Prov.', w: 13 },
    { label: 'Clave', w: 12 },
    { label: 'Fact.', w: 11, align: 'right' },
    { label: '1T', w: 24, align: 'right' },
    { label: '2T', w: 24, align: 'right' },
    { label: '3T', w: 24, align: 'right' },
    { label: '4T', w: 24, align: 'right' },
    { label: 'Total anual', w: 27, align: 'right' },
    ...(showCash ? [{ label: 'Efectivo', w: 22, align: 'right' }] : [{ label: 'Nota', w: 22 }]),
  ];
  cols[1].w += W - cols.reduce((a, c) => a + c.w, 0);

  const drawHead = () => {
    doc.setFillColor(232, 241, 250);
    doc.rect(ML, y, W, 6.4, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(7.6).setTextColor(0, 62, 108);
    let x = ML;
    for (const c of cols) {
      if (c.align === 'right') doc.text(c.label, x + c.w - 1.5, y + 4.3, { align: 'right' });
      else doc.text(c.label, x + 1.5, y + 4.3);
      x += c.w;
    }
    doc.setDrawColor(192, 210, 226).setLineWidth(0.25);
    doc.line(ML, y + 6.4, ML + W, y + 6.4);
    y += 6.4;
  };
  drawHead();

  const printRow = (cells, { bold = false, fill = null } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(7.6);
    const wrapped = cells.map((t, i) => doc.splitTextToSize(String(t ?? ''), cols[i].w - 2.6));
    const maxL = Math.max(1, ...wrapped.map(a => a.length));
    const rh = Math.max(5.8, maxL * 3.5 + 2.2);
    if (y + rh > MAX_Y) { doc.addPage(); drawHeader(); drawHead(); }
    if (fill) { doc.setFillColor(...fill); doc.rect(ML, y, W, rh, 'F'); }
    doc.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(7.6).setTextColor(33, 53, 59);
    let x = ML;
    cells.forEach((_, i) => {
      const lines = wrapped[i];
      const tx = cols[i].align === 'right' ? x + cols[i].w - 1.5 : x + 1.5;
      lines.forEach((ln, li) => {
        doc.text(ln, tx, y + 3.8 + li * 3.5, cols[i].align === 'right' ? { align: 'right' } : undefined);
      });
      x += cols[i].w;
    });
    doc.setDrawColor(232, 238, 244).setLineWidth(0.15);
    doc.line(ML, y + rh, ML + W, y + rh);
    y += rh;
  };

  if (!report.rows.length) {
    ensureSpace(10);
    doc.setFont('helvetica', 'italic').setFontSize(8.5).setTextColor(95, 108, 118);
    doc.text(`Ningún tercero supera los 3.005,06 € en el ejercicio ${report.year} con los criterios seleccionados.`, ML + 2, y + 6);
    y += 10;
  } else {
    report.rows.forEach((r, idx) => {
      const note = !r.declarable ? '<= 3.005 €' : (r.hasRE ? 'Con RE' : 'Declarable');
      const lastCol = showCash
        ? (r.operationKey === 'B' && r.cashTotal > 0 ? eur(r.cashTotal) + (r.cashOver6000 ? ' *' : '') : (r.hasRE ? 'Con RE' : '—'))
        : note;
      printRow([
        r.nif,
        r.name + (!r.declarable ? ' (<= 3.005 €)' : ''),
        r.provinceCode,
        r.operationKey,
        String(r.invoiceCount),
        eur(r.q1),
        eur(r.q2),
        eur(r.q3),
        eur(r.q4),
        eur(r.total),
        lastCol,
      ], { fill: idx % 2 ? [250, 252, 254] : null });
    });
    printRow([
      'TOTAL',
      `${report.rows.length} tercero${report.rows.length === 1 ? '' : 's'}`,
      '', report.keyCode,
      String(report.rows.reduce((s, r) => s + r.invoiceCount, 0)),
      eur(report.totals.q1),
      eur(report.totals.q2),
      eur(report.totals.q3),
      eur(report.totals.q4),
      eur(report.totals.total),
      showCash ? eur(report.totals.cashTotal) : '',
    ], { bold: true, fill: [234, 242, 250] });
  }

  ensureSpace(12);
  y += 4;
  doc.setFont('helvetica', 'normal').setFontSize(7.4).setTextColor(95, 108, 118);
  doc.text('Documento orientativo para la preparación del Modelo 347 (AEAT). Contrasta con tu asesoría las operaciones en Recargo de equivalencia, arrendamientos con retención (Mod. 180) y entregas intracomunitarias (Mod. 349).', ML, y, { maxWidth: W });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PH - 11, PW - MR, PH - 11);
    doc.setFont('helvetica', 'normal').setFontSize(7.4).setTextColor(95, 108, 118);
    doc.text(`${legalName} (${cif}) · Informe Modelo 347 (${report.year}) · Uso orientativo`, ML, PH - 6.8);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 6.8, { align: 'right' });
  }

  saveBlob(doc.output('blob'), baseFile + '.pdf');
}
