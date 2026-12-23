// Informe y exportación del Modelo 347 (Declaración anual de operaciones con terceras personas)
// Compartido entre Almacén -> Gastos (Clave A: compras/adquisiciones) y Facturación (Clave B: ventas/entregas).
// Las funciones se serializan inline en cada pantalla; no dependen de variables externas del módulo.

export function buildModel347Data({
  mode = 'expenses',
  year,
  records = [],
  excludeWithheld = true,
  excludeIntracommunity = true,
  includeBelowThreshold = false,
}) {
  const THRESHOLD = 3005.06;
  const CASH_THRESHOLD = 6000.0;
  const targetYear = Number(year);
  const keyCode = mode === 'income' ? 'B' : 'A';
  const keyLabel = mode === 'income'
    ? 'B · Entregas de bienes y prestaciones de servicios'
    : 'A · Adquisiciones de bienes y servicios';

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
    const groupKey = rawNif ? 'NIF:' + rawNif : 'NAME:' + rawName.toLowerCase();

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
        operationKey: keyCode,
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
    const amt = Number(rec.grossTotal) || 0; // Importe total IVA incluido (antes de retenciones)
    g['q' + qNum] = Math.round((g['q' + qNum] + amt) * 100) / 100;
    g.total = Math.round((g.total + amt) * 100) / 100;
    if (mode === 'income' && Number(rec.cashPaid || 0) > 0) {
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
    .sort((a, b) => Math.abs(b.total) - Math.abs(a.total) || a.name.localeCompare(b.name, 'es'));

  const declarable = allParties.filter(p => p.declarable);
  const belowThreshold = allParties.filter(p => !p.declarable);
  const visibleRows = includeBelowThreshold ? allParties : declarable;

  const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
  const sumField = (list, k) => r2(list.reduce((s, x) => s + (Number(x[k]) || 0), 0));

  return {
    mode,
    year: targetYear,
    keyCode,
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
  const partyLabel = isIncome ? 'Cliente' : 'Proveedor';
  const scopeLabel = isIncome ? 'Ingresos (Clave B)' : 'Gastos (Clave A)';
  const title = `INFORME MODELO 347 · ${scopeLabel.toUpperCase()} · EJERCICIO ${report.year}`;
  const cfg = clinic || {};
  const legalName = cfg.legalName || cfg.name || 'Clínica veterinaria';
  const tradeName = cfg.name || '';
  const cif = cfg.cif || '—';
  const generatedStr = new Date().toLocaleDateString('es-ES');
  const eur = n => (Number(n) || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const fmtDate = d => {
    if (!d) return '—';
    if (typeof formatIsoDateEs === 'function') return formatIsoDateEs(d);
    const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : String(d);
  };
  const saveBlob = (blob, filename) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };

  const baseFile = `Modelo347_${isIncome ? 'Ingresos' : 'Gastos'}_${report.year}`;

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
      ...(isIncome ? ['Cobros efectivo', 'Metálico > 6.000 €'] : ['Recargo eq.']),
    ];
    const lines = [headers.map(csvCell).join(';')];
    for (const r of report.rows) {
      lines.push([
        report.year, r.nif === 'Sin NIF' ? '' : r.nif, r.name, r.provinceCode === '—' ? '' : r.provinceCode,
        r.province === '—' ? '' : r.province, r.operationKey, r.declarable ? 'Sí' : 'No', r.invoiceCount,
        csvNum(r.q1), csvNum(r.q2), csvNum(r.q3), csvNum(r.q4), csvNum(r.total),
        ...(isIncome ? [csvNum(r.cashTotal), r.cashOver6000 ? 'Sí' : 'No'] : [r.hasRE ? 'Sí' : 'No']),
      ].map(csvCell).join(';'));
    }
    saveBlob(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' }), baseFile + '.csv');
    return;
  }

  if (format === 'xlsx') {
    await load('ExcelJS', 'exceljs@4.4.0/dist/exceljs.min.js');
    const wb = new ExcelJS.Workbook();
    wb.creator = tradeName || legalName || 'VetElRocho';
    wb.created = new Date();

    const styleHead = (row, color = 'FF004F88') => {
      row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } };
    };
    const styleTot = row => {
      row.font = { bold: true };
      row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAF2FA' } };
    };
    const autoFit = (ws, moneyCols = []) => {
      ws.columns.forEach((c, i) => {
        const maxLen = Math.max(11, ...c.values.filter(v => v !== null && v !== undefined).map(v => String(v).length + 3));
        c.width = Math.min(46, maxLen);
        if (moneyCols.includes(i + 1)) c.numFmt = '#,##0.00';
      });
    };

    const ws = wb.addWorksheet('Modelo 347', { views: [{ state: 'frozen', ySplit: 10 }] });
    ws.addRow([title]);
    ws.getRow(1).font = { bold: true, size: 13, color: { argb: 'FF004F88' } };
    ws.addRow([`Declarante: ${legalName} (NIF/CIF ${cif}) · Ejercicio ${report.year} · Generado ${generatedStr}`]);
    ws.addRow([`Clave de operación: ${report.keyLabel} · Umbral legal: > 3.005,06 € (IVA incluido)`]);
    ws.addRow([
      `Criterios aplicados: ${report.excludeWithheld ? 'Excluye facturas con retención IRPF (Mod. 180/190)' : 'Incluye facturas con retención IRPF'}`
      + (report.excludeIntracommunity && !isIncome ? ' · Excluye intracomunitarias (Mod. 349)' : '')
      + (report.includeBelowThreshold ? ' · Incluye terceros <= 3.005,06 €' : ' · Solo terceros > 3.005,06 €'),
    ]);
    ws.addRow([`Declarables (> 3.005,06 €): ${report.totals.declarableCount} · Importe declarable: ${eur(report.totals.declarableTotal)}`]);
    ws.addRow([]);

    const headers = [
      'NIF / CIF',
      `Apellidos / Razón social (${partyLabel})`,
      'Cód. Prov.',
      'Provincia',
      'Clave',
      'Supera 3.005,06 €',
      'Facturas',
      '1T',
      '2T',
      '3T',
      '4T',
      'Total anual',
      ...(isIncome ? ['Cobros efectivo', 'Metálico > 6.000 €'] : ['Recargo eq.']),
    ];
    styleHead(ws.addRow(headers));
    const moneyCols = [8, 9, 10, 11, 12, ...(isIncome ? [13] : [])];

    if (report.rows.length) {
      for (const r of report.rows) {
        ws.addRow([
          r.nif,
          r.name,
          r.provinceCode,
          r.province,
          r.operationKey,
          r.declarable ? 'Sí' : 'No',
          r.invoiceCount,
          r.q1,
          r.q2,
          r.q3,
          r.q4,
          r.total,
          ...(isIncome ? [r.cashTotal, r.cashOver6000 ? 'Sí' : 'No'] : [r.hasRE ? 'Sí (verificar)' : 'No']),
        ]);
      }
      styleTot(ws.addRow([
        'TOTAL',
        `${report.rows.length} ${partyLabel.toLowerCase()}${report.rows.length === 1 ? '' : 's'}`,
        '', '', '', '',
        report.rows.reduce((s, r) => s + r.invoiceCount, 0),
        report.totals.q1,
        report.totals.q2,
        report.totals.q3,
        report.totals.q4,
        report.totals.total,
        ...(isIncome ? [report.totals.cashTotal, ''] : ['']),
      ]));
    } else {
      ws.addRow([`Sin ${partyLabel.toLowerCase()}s que superen los 3.005,06 € en el ejercicio ${report.year}.`]);
    }
    ws.addRow([]);
    ws.addRow(['Nota orientativa: Revisar con asesoría exclusiones específicas (operaciones en Recargo de equivalencia, arrendamientos con retención, operaciones intracomunitarias o exentas).']);
    autoFit(ws, moneyCols);

    const wsDet = wb.addWorksheet('Detalle facturas', { views: [{ state: 'frozen', ySplit: 1 }] });
    const detHeaders = ['NIF / CIF', partyLabel, 'Clave', 'Trimestre', 'Fecha', 'N.º factura', 'Tipo', 'Importe total (IVA incl.)', ...(isIncome ? ['Cobro efectivo'] : [])];
    styleHead(wsDet.addRow(detHeaders), 'FF186763');
    for (const r of report.rows) {
      for (const inv of r.invoices) {
        wsDet.addRow([
          r.nif, r.name, r.operationKey, 'T' + inv.quarter, fmtDate(inv.date), inv.number, inv.docType || 'Ordinaria', inv.grossTotal,
          ...(isIncome ? [inv.cashPaid] : []),
        ]);
      }
    }
    autoFit(wsDet, isIncome ? [8, 9] : [8]);

    const buf = await wb.xlsx.writeBuffer();
    saveBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), baseFile + '.xlsx');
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

  drawHeader();

  // Caja resumen criterios
  doc.setFillColor(246, 249, 252);
  doc.setDrawColor(210, 222, 232);
  doc.roundedRect(ML, y, W, 17, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold').setFontSize(8.5).setTextColor(24, 56, 82);
  doc.text(`Declarante: ${legalName} (NIF/CIF ${cif})   ·   Ejercicio: ${report.year}   ·   Declarables (> 3.005,06 €): ${report.totals.declarableCount}   ·   Importe declarable: ${eur(report.totals.declarableTotal)}`, ML + 3, y + 5.5);
  doc.setFont('helvetica', 'normal').setFontSize(7.8).setTextColor(70, 86, 96);
  const filtersSummary = [
    report.excludeWithheld ? `Facturas con retención IRPF excluidas (${report.excludedWithheldCount}, Mod. 180/190)` : 'Incluye facturas con retención IRPF',
    !isIncome && report.excludeIntracommunity ? `Intracomunitarias excluidas (${report.excludedIntraCount}, Mod. 349)` : '',
    report.includeBelowThreshold ? 'Mostrando todos los terceros (también <= 3.005,06 €)' : 'Mostrando únicamente terceros > 3.005,06 €',
  ].filter(Boolean).join(' · ');
  doc.text(filtersSummary, ML + 3, y + 11.2);
  doc.text('Uso orientativo para cumplimentación del Modelo 347 (AEAT). Revisar exclusiones de recargo de equivalencia u operaciones exentas con asesoría.', ML + 3, y + 15.2);
  y += 22;

  const cols = isIncome
    ? [
        { label: 'NIF / CIF', w: 26 },
        { label: 'Cliente / Razón social', w: 54 },
        { label: 'Prov.', w: 12 },
        { label: 'Cl.', w: 9 },
        { label: 'Fact.', w: 12, align: 'right' },
        { label: '1T', w: 26, align: 'right' },
        { label: '2T', w: 26, align: 'right' },
        { label: '3T', w: 26, align: 'right' },
        { label: '4T', w: 26, align: 'right' },
        { label: 'Total anual', w: 30, align: 'right' },
        { label: 'Efectivo', w: 26, align: 'right' },
      ]
    : [
        { label: 'NIF / CIF', w: 28 },
        { label: 'Proveedor / Razón social', w: 68 },
        { label: 'Prov.', w: 14 },
        { label: 'Cl.', w: 10 },
        { label: 'Fact.', w: 13, align: 'right' },
        { label: '1T', w: 27, align: 'right' },
        { label: '2T', w: 27, align: 'right' },
        { label: '3T', w: 27, align: 'right' },
        { label: '4T', w: 27, align: 'right' },
        { label: 'Total anual', w: 32, align: 'right' },
      ];

  const drawHead = () => {
    doc.setFillColor(236, 243, 249);
    doc.rect(ML, y, W, 6.5, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(7.6).setTextColor(24, 56, 82);
    let x = ML;
    for (const c of cols) {
      const align = c.align || 'left';
      doc.text(c.label, align === 'right' ? x + c.w - 1.5 : x + 1.5, y + 4.4, { align });
      x += c.w;
    }
    doc.setDrawColor(190, 206, 220).setLineWidth(0.25);
    doc.line(ML, y + 6.5, ML + W, y + 6.5);
    y += 6.5;
  };

  drawHead();

  if (!report.rows.length) {
    doc.setFont('helvetica', 'italic').setFontSize(8.5).setTextColor(95, 108, 118);
    doc.text(`No hay ${partyLabel.toLowerCase()}s que superen el umbral de 3.005,06 € en el ejercicio ${report.year} con los criterios seleccionados.`, ML + 2, y + 6);
  } else {
    const body = [
      ...report.rows.map(r => ({
        _total: false,
        cells: isIncome
          ? [r.nif, r.name + (r.declarable ? '' : ' (< umbral)'), r.provinceCode, r.operationKey, String(r.invoiceCount), eur(r.q1), eur(r.q2), eur(r.q3), eur(r.q4), eur(r.total), r.cashTotal > 0 ? eur(r.cashTotal) + (r.cashOver6000 ? ' *' : '') : '—']
          : [r.nif, r.name + (r.hasRE ? ' [RE]' : '') + (r.declarable ? '' : ' (< umbral)'), r.provinceCode, r.operationKey, String(r.invoiceCount), eur(r.q1), eur(r.q2), eur(r.q3), eur(r.q4), eur(r.total)],
      })),
      {
        _total: true,
        cells: isIncome
          ? ['TOTAL', `${report.rows.length} clientes`, '', '', String(report.rows.reduce((s, r) => s + r.invoiceCount, 0)), eur(report.totals.q1), eur(report.totals.q2), eur(report.totals.q3), eur(report.totals.q4), eur(report.totals.total), eur(report.totals.cashTotal)]
          : ['TOTAL', `${report.rows.length} proveedores`, '', '', String(report.rows.reduce((s, r) => s + r.invoiceCount, 0)), eur(report.totals.q1), eur(report.totals.q2), eur(report.totals.q3), eur(report.totals.q4), eur(report.totals.total)],
      },
    ];

    body.forEach((row, idx) => {
      doc.setFont('helvetica', row._total ? 'bold' : 'normal').setFontSize(7.5);
      const wrapped = cols.map((c, ci) => doc.splitTextToSize(String(row.cells[ci] ?? ''), Math.max(6, c.w - 3)));
      const rowH = Math.max(1, ...wrapped.map(w => w.length)) * 3.6 + 3.2;
      if (y + rowH > MAX_Y) {
        doc.addPage();
        drawHeader();
        drawHead();
        doc.setFont('helvetica', row._total ? 'bold' : 'normal').setFontSize(7.5);
      }
      if (row._total) { doc.setFillColor(232, 242, 252); doc.rect(ML, y, W, rowH, 'F'); }
      else if (idx % 2 === 1) { doc.setFillColor(248, 250, 252); doc.rect(ML, y, W, rowH, 'F'); }
      doc.setTextColor(row._total ? 0 : 33, row._total ? 65 : 53, row._total ? 115 : 59);
      let x = ML;
      cols.forEach((c, ci) => {
        const align = c.align || 'left';
        const tx = align === 'right' ? x + c.w - 1.5 : x + 1.5;
        wrapped[ci].forEach((part, li) => doc.text(part, tx, y + 1.6 + 3.6 * (li + 0.78), { align }));
        x += c.w;
      });
      doc.setDrawColor(220, 227, 232).setLineWidth(0.18);
      doc.line(ML, y + rowH, ML + W, y + rowH);
      y += rowH;
    });
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PH - 11, PW - MR, PH - 11);
    doc.setFont('helvetica', 'normal').setFontSize(7.5).setTextColor(95, 108, 118);
    doc.text(`${legalName} (${cif}) · Informe orientativo Modelo 347 (${scopeLabel}) · Ejercicio ${report.year}`, ML, PH - 6.8);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 6.8, { align: 'right' });
  }

  saveBlob(doc.output('blob'), baseFile + '.pdf');
}
