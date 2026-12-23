// Libro registro anual de Ingresos / Facturas expedidas en PDF (A4 horizontal) y CSV estándar (UTF-8 BOM, ';').
// Adaptado a la configuración de facturación de Configuración -> Clínica.
export async function exportIncomeBook({ format, year, rows, clinic }) {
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

  const fmtDate = d => {
    if (!d) return '—';
    if (typeof formatIsoDateEs === 'function') return formatIsoDateEs(d);
    const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : String(d);
  };
  const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
  const eur = n => r2(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const csvNum = n => r2(n).toFixed(2).replace('.', ',');
  const csvCell = v => {
    const s = String(v ?? '');
    const safe = /^[=+@]/.test(s) ? "'" + s : s;
    return /[;"\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  };
  const saveBlob = (blob, filename) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };

  const cfg = clinic || {};
  const legalName = cfg.legalName || cfg.name || 'Clínica veterinaria';
  const tradeName = cfg.name || '';
  const cif = cfg.cif || '—';
  const fullAddress = [cfg.streetAddress, [cfg.postalCode, cfg.city].filter(Boolean).join(' '), cfg.province].filter(Boolean).join(' · ') || cfg.address || '';
  const legalForm = cfg.legalForm || 'Autónomo / Persona física (IRPF)';
  const isCompany = /Sociedad mercantil|Impuesto sobre Sociedades/i.test(legalForm);
  const differentiatedSectors = !!cfg.differentiatedSectors;
  const separateSeries = !!cfg.separateSeriesByActivity;
  const periodicity = cfg.seriesPeriodicity === 'monthly' ? 'monthly' : 'annual';
  const splitByAct = differentiatedSectors || separateSeries;
  const generatedStr = new Date().toLocaleDateString('es-ES');
  const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  const ordered = [...(rows || [])]
    .filter(r => !r.isDraft)
    .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.number || '').localeCompare(String(b.number || '')));

  const activeRows = ordered.filter(r => !r.isCancelled);
  const sum = (list, k) => r2(list.reduce((s, x) => s + (Number(x[k]) || 0), 0));

  const title = isCompany
    ? `LIBRO REGISTRO ANUAL DE FACTURAS EXPEDIDAS E INGRESOS · ${year}`
    : `LIBRO REGISTRO ANUAL DE VENTAS, INGRESOS Y FACTURAS EXPEDIDAS · ${year}`;
  const subtitle = isCompany
    ? `Impuesto sobre Sociedades (IS) e IVA · ${separateSeries ? 'Series diferenciadas por actividad' : 'Serie única'}`
    : `IRPF e IVA · ${differentiatedSectors ? 'Sectores diferenciados de IVA' : (separateSeries ? 'Series diferenciadas por actividad' : 'Serie única')}`;

  // ---- FORMATO CSV ESTÁNDAR (UTF-8 BOM, separador ';') ----
  if (format === 'csv') {
    const headers = [
      'N.º orden', 'Ejercicio', 'Trimestre', 'Fecha expedición', 'Fecha operación', 'N.º factura',
      'Tipo documento', 'Estado', 'Actividad económica', 'Cliente pagador', 'NIF / CIF',
      'Base 0 %', 'Base 10 %', 'IVA 10 %', 'Base 21 %', 'IVA 21 %',
      'Base imponible total', 'IVA repercutido total', 'Total factura', 'Cobrado', 'Pendiente', 'Medio de pago', 'Rectifica a',
    ];
    const lines = [headers.map(csvCell).join(';')];
    ordered.forEach((r, i) => {
      const m = r.date ? Number(r.date.slice(5, 7)) : 1;
      const qn = Math.ceil(m / 3);
      lines.push([
        i + 1, year, 'T' + qn, fmtDate(r.date), fmtDate(r.opDate || r.date), r.number,
        r.docTypeLabel, r.isCancelled ? 'Anulada' : 'Vigente', r.activityLabel,
        r.payerName, r.payerNif || '',
        csvNum(r.isCancelled ? 0 : r.base0), csvNum(r.isCancelled ? 0 : r.base10), csvNum(r.isCancelled ? 0 : r.iva10),
        csvNum(r.isCancelled ? 0 : r.base21), csvNum(r.isCancelled ? 0 : r.iva21),
        csvNum(r.isCancelled ? 0 : r.base), csvNum(r.isCancelled ? 0 : r.vat), csvNum(r.isCancelled ? 0 : r.total),
        csvNum(r.isCancelled ? 0 : r.paid), csvNum(r.isCancelled ? 0 : r.pending), r.method || '', r.corrects || '',
      ].map(csvCell).join(';'));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    saveBlob(blob, `Libro_Ingresos_Anual_${year}.csv`);
    return;
  }

  // ---- FORMATO PDF VECTORIAL (A4 HORIZONTAL) ----
  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const doc = new jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.setProperties({ title, creator: tradeName || legalName || 'VetElRocho' });

  const PW = 297, PH = 210, ML = 12, MR = 12, W = PW - ML - MR, MAX_Y = PH - 16;
  let y = 0;

  function drawHeader() {
    doc.setFillColor(22, 79, 140);
    doc.rect(0, 0, PW, 17, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(11.5).setTextColor(255, 255, 255);
    doc.text(title, ML, 7.8);
    doc.setFont('helvetica', 'normal').setFontSize(8.2).setTextColor(218, 234, 248);
    doc.text(subtitle, ML, 13.2);
    doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(255, 255, 255);
    doc.text(tradeName || legalName, PW - MR, 7.8, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(218, 234, 248);
    doc.text(`NIF/CIF ${cif} · Generado ${generatedStr}`, PW - MR, 13.2, { align: 'right' });
    doc.setTextColor(33, 53, 59);
    y = 23;
  }
  function ensureSpace(h) { if (y + h > MAX_Y) { doc.addPage(); drawHeader(); } }
  function secHead(t, sub = '') {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold').setFontSize(10.5).setTextColor(22, 79, 140);
    doc.text(t, ML, y);
    if (sub) { doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(88, 105, 112); doc.text(sub, PW - MR, y, { align: 'right' }); }
    y += 2;
    doc.setDrawColor(200, 214, 224).setLineWidth(0.3);
    doc.line(ML, y, PW - MR, y);
    y += 4;
    doc.setTextColor(33, 53, 59);
  }
  function drawTable(cols, body, fontSize = 7.5) {
    const lineH = 3.5;
    const drawHead = () => {
      doc.setFillColor(236, 243, 249);
      doc.rect(ML, y, W, 6.5, 'F');
      doc.setFont('helvetica', 'bold').setFontSize(fontSize).setTextColor(24, 56, 82);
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
    ensureSpace(14);
    drawHead();
    body.forEach((row, idx) => {
      const isTot = !!row._total;
      const cells = Array.isArray(row) ? row : row.cells;
      doc.setFont('helvetica', isTot ? 'bold' : 'normal').setFontSize(fontSize);
      const wrapped = cols.map((c, ci) => doc.splitTextToSize(String(cells[ci] ?? ''), Math.max(6, c.w - 3)));
      const rowH = Math.max(1, ...wrapped.map(w => w.length)) * lineH + 3.2;
      if (y + rowH > MAX_Y) { doc.addPage(); drawHeader(); drawHead(); doc.setFont('helvetica', isTot ? 'bold' : 'normal').setFontSize(fontSize); }
      if (isTot) { doc.setFillColor(232, 242, 252); doc.rect(ML, y, W, rowH, 'F'); }
      else if (idx % 2 === 1) { doc.setFillColor(248, 250, 252); doc.rect(ML, y, W, rowH, 'F'); }
      doc.setTextColor(isTot ? 0 : 33, isTot ? 65 : 53, isTot ? 115 : 59);
      let x = ML;
      cols.forEach((c, ci) => {
        const align = c.align || 'left';
        const tx = align === 'right' ? x + c.w - 1.5 : x + 1.5;
        wrapped[ci].forEach((part, li) => doc.text(part, tx, y + 1.6 + lineH * (li + 0.78), { align }));
        x += c.w;
      });
      doc.setDrawColor(220, 227, 232).setLineWidth(0.18);
      doc.line(ML, y + rowH, ML + W, y + rowH);
      y += rowH;
    });
    y += 4;
  }

  drawHeader();

  // 1. Identificación fiscal
  secHead('1. Identificación fiscal y configuración aplicada', `Ejercicio ${year}`);
  doc.setFillColor(246, 249, 252); doc.setDrawColor(210, 222, 232);
  doc.roundedRect(ML, y, W, 16, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(33, 53, 59);
  doc.text(`Titular / Razón social: ${legalName}   ·   NIF/CIF: ${cif}   ·   Domicilio: ${fullAddress || '—'}`, ML + 3, y + 5.2);
  doc.text(`Forma jurídica: ${legalForm}   ·   Series: ${separateSeries ? 'Diferenciadas por actividad' : 'Serie única'} (${periodicity === 'monthly' ? 'mensual' : 'anual'})   ·   Sectores diferenciados: ${differentiatedSectors ? 'Sí' : 'No'}`, ML + 3, y + 10.2);
  doc.text(`Facturas expedidas vigentes: ${activeRows.length}   ·   Anuladas: ${ordered.length - activeRows.length}   ·   Total facturado: ${eur(sum(activeRows, 'total'))}`, ML + 3, y + 14.2);
  y += 21;

  // 2. Resumen trimestral
  secHead('2. Resumen anual por trimestres fiscales', 'Facturas vigentes (excluye borradores y anuladas)');
  const qCols = [
    { label: 'Trimestre', w: 41 },
    { label: 'Facturas', w: 20, align: 'right' },
    { label: 'Base 0 %', w: 28, align: 'right' },
    { label: 'Base 10 %', w: 28, align: 'right' },
    { label: 'IVA 10 %', w: 25, align: 'right' },
    { label: 'Base 21 %', w: 28, align: 'right' },
    { label: 'IVA 21 %', w: 25, align: 'right' },
    { label: 'Base total', w: 27, align: 'right' },
    { label: 'IVA total', w: 25, align: 'right' },
    { label: 'Total', w: 26, align: 'right' },
  ];
  const byQ = [1, 2, 3, 4].map(qn => {
    const list = activeRows.filter(r => Math.ceil((Number((r.date || '').slice(5, 7)) || 1) / 3) === qn);
    return [`${qn}.º trimestre`, String(list.length), eur(sum(list, 'base0')), eur(sum(list, 'base10')), eur(sum(list, 'iva10')), eur(sum(list, 'base21')), eur(sum(list, 'iva21')), eur(sum(list, 'base')), eur(sum(list, 'vat')), eur(sum(list, 'total'))];
  });
  byQ.push({ _total: true, cells: [`TOTAL ${year}`, String(activeRows.length), eur(sum(activeRows, 'base0')), eur(sum(activeRows, 'base10')), eur(sum(activeRows, 'iva10')), eur(sum(activeRows, 'base21')), eur(sum(activeRows, 'iva21')), eur(sum(activeRows, 'base')), eur(sum(activeRows, 'vat')), eur(sum(activeRows, 'total'))] });
  drawTable(qCols, byQ);

  let nextSec = 3;
  if (periodicity === 'monthly') {
    secHead('2b. Resumen mensual (periodicidad mensual configurada)');
    const mRows = months.map((mn, i) => {
      const list = activeRows.filter(r => Number((r.date || '').slice(5, 7)) === i + 1);
      if (!list.length) return null;
      return [mn, String(list.length), eur(sum(list, 'base0')), eur(sum(list, 'base10')), eur(sum(list, 'iva10')), eur(sum(list, 'base21')), eur(sum(list, 'iva21')), eur(sum(list, 'base')), eur(sum(list, 'vat')), eur(sum(list, 'total'))];
    }).filter(Boolean);
    if (mRows.length) drawTable(qCols, mRows);
  }

  if (splitByAct) {
    secHead(`${nextSec++}. Resumen por actividad económica`);
    const actMap = new Map();
    for (const r of activeRows) {
      const k = r.activityLabel || 'Veterinaria';
      if (!actMap.has(k)) actMap.set(k, []);
      actMap.get(k).push(r);
    }
    const aCols = [
      { label: 'Actividad económica', w: 69 },
      { label: 'Facturas', w: 22, align: 'right' },
      { label: 'Base imponible', w: 36, align: 'right' },
      { label: 'IVA 10 %', w: 30, align: 'right' },
      { label: 'IVA 21 %', w: 30, align: 'right' },
      { label: 'Total facturado', w: 34, align: 'right' },
      { label: 'Cobrado', w: 26, align: 'right' },
      { label: 'Pendiente', w: 26, align: 'right' },
    ];
    drawTable(aCols, [
      ...[...actMap.entries()].map(([lbl, list]) => [lbl, String(list.length), eur(sum(list, 'base')), eur(sum(list, 'iva10')), eur(sum(list, 'iva21')), eur(sum(list, 'total')), eur(sum(list, 'paid')), eur(sum(list, 'pending'))]),
      { _total: true, cells: ['TOTAL', String(activeRows.length), eur(sum(activeRows, 'base')), eur(sum(activeRows, 'iva10')), eur(sum(activeRows, 'iva21')), eur(sum(activeRows, 'total')), eur(sum(activeRows, 'paid')), eur(sum(activeRows, 'pending'))] },
    ]);
  }

  // Registro cronológico
  secHead(`${nextSec++}. Registro cronológico de facturas expedidas`, `${ordered.length} documentos`);
  const regCols = [
    { label: 'N.º', w: 10, align: 'right' },
    { label: 'Fecha', w: 21 },
    { label: 'Factura', w: 28 },
    { label: 'Tipo', w: 24 },
    { label: 'Actividad', w: 26 },
    { label: 'Cliente / NIF', w: 58 },
    { label: 'Base', w: 24, align: 'right' },
    { label: 'IVA', w: 22, align: 'right' },
    { label: 'Total', w: 24, align: 'right' },
    { label: 'Cobrado', w: 20, align: 'right' },
    { label: 'Estado', w: 16 },
  ];
  const regBody = ordered.map((r, i) => [
    String(i + 1),
    fmtDate(r.date),
    r.number,
    r.docTypeLabel,
    r.activityLabel,
    r.payerNif ? `${r.payerName} (${r.payerNif})` : r.payerName,
    r.isCancelled ? '0,00 €' : eur(r.base),
    r.isCancelled ? '0,00 €' : eur(r.vat),
    r.isCancelled ? '0,00 €' : eur(r.total),
    r.isCancelled ? '0,00 €' : eur(r.paid),
    r.isCancelled ? 'Anulada' : r.payLabel,
  ]);
  regBody.push({ _total: true, cells: ['TOT', '', `${activeRows.length} vig.`, '', '', '', eur(sum(activeRows, 'base')), eur(sum(activeRows, 'vat')), eur(sum(activeRows, 'total')), eur(sum(activeRows, 'paid')), ''] });
  drawTable(regCols, regBody, 7.1);

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PH - 11, PW - MR, PH - 11);
    doc.setFont('helvetica', 'normal').setFontSize(7.5).setTextColor(95, 108, 118);
    doc.text(`${legalName} (${cif}) · Libro de ingresos anual ${year} · Uso orientativo`, ML, PH - 6.8);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 6.8, { align: 'right' });
  }

  saveBlob(doc.output('blob'), `Libro_Ingresos_Anual_${year}.pdf`);
}
