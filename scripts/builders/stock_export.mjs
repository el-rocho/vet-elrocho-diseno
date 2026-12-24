// Relación valorada de existencias (PDF A4 horizontal y CSV UTF-8 BOM ';')
// y Hoja de recuento físico de inventario (PDF A4 vertical).
// Se serializa dentro de Stock.html; jsPDF solo se carga bajo demanda al descargar PDF.

export async function exportStockValuation({ format, asOfDate, rows, summary, clinic, options }) {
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

  const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
  const eur = n => r2(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const csvNum = n => r2(n).toFixed(2).replace('.', ',');
  const csvCell = v => {
    const s = String(v ?? '');
    const safe = /^[=+@]/.test(s) ? "'" + s : s;
    return /[;"\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  };
  const fmtDateEs = iso => {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : (iso || new Date().toLocaleDateString('es-ES'));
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
  const tradeName = cfg.name || legalName;
  const cif = cfg.cif || '—';
  const regSan = cfg.sanitaryRegistry || '—';
  const fullAddress = [cfg.streetAddress, [cfg.postalCode, cfg.city].filter(Boolean).join(' '), cfg.province].filter(Boolean).join(' · ') || cfg.address || '';
  const legalForm = cfg.legalForm || 'Autónomo / Persona física (IRPF)';
  const dateIso = asOfDate || new Date().toLocaleDateString('sv-SE');
  const dateEs = fmtDateEs(dateIso);
  const generatedEs = new Date().toLocaleDateString('es-ES');
  const list = Array.isArray(rows) ? rows : [];
  const opts = options || {};
  const includePvp = !!opts.includePvp;
  const includeShopRE = !!opts.includeShopRE;
  const scopeLabel = opts.scopeLabel || 'Todo el almacén';
  const criterionText = includeShopRE
    ? 'Precio de adquisición sin IVA (Veterinaria · Régimen general) e IVA + Recargo de equivalencia no deducible en mercaderías de Tienda.'
    : 'Precio de adquisición sin IVA (base neta unitaria por existencias disponibles).';

  // ---- CSV ESTÁNDAR (UTF-8 BOM, ';') ----
  if (format === 'csv') {
    const headers = [
      'N.º orden', 'Fecha valoración', 'Tipo', 'Sector / Actividad', 'Referencia / Registro',
      'Artículo', 'Presentación / Formato', 'Clasificación / Categoría', 'Lote', 'Caducidad',
      'Ubicación', 'Proveedor habitual', 'Existencias (ud.)', 'Stock mínimo',
      'IVA (%)', 'RE (%)', 'Coste unit. base (€)', 'Coste unit. valoración (€)', 'Valoración total (€)',
    ];
    if (includePvp) headers.push('PVP unit. (€)', 'Valoración PVP (€)');

    const lines = [headers.map(csvCell).join(';')];
    list.forEach((r, idx) => {
      const row = [
        idx + 1, dateEs, r.kind, r.sectorLabel, r.code || '',
        r.name, r.sub || '', r.group || '', r.batch || '', r.expiry || '',
        r.location || '', r.supplierName || '', r.stock, r.minStock,
        r.iva, r.reApplied ? r.reRate : 0, csvNum(r.costNet), csvNum(r.unitCost), csvNum(r.totalCost),
      ];
      if (includePvp) row.push(csvNum(r.pvp), csvNum(r.totalPvp));
      lines.push(row.map(csvCell).join(';'));
    });

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    saveBlob(blob, `Relacion_Valorada_Existencias_${dateIso}.csv`);
    return;
  }

  // ---- PDF VECTORIAL (A4 HORIZONTAL) ----
  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const doc = new jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const title = 'RELACIÓN VALORADA DE EXISTENCIAS';
  doc.setProperties({ title: `${title} · ${dateEs}`, creator: tradeName || 'VetElRocho' });

  const PW = 297, PH = 210, ML = 12, MR = 12, W = PW - ML - MR, MAX_Y = PH - 16;
  let y = 0;

  function drawHeader() {
    doc.setFillColor(0, 92, 85);
    doc.rect(0, 0, PW, 17, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(11.5).setTextColor(255, 255, 255);
    doc.text(`${title} · A FECHA ${dateEs}`, ML, 7.8);
    doc.setFont('helvetica', 'normal').setFontSize(8.1).setTextColor(218, 240, 238);
    doc.text(`${scopeLabel} · ${list.length} referencia${list.length === 1 ? '' : 's'} · ${summary.totalUnits} ud.`, ML, 13.2);
    doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(255, 255, 255);
    doc.text(tradeName, PW - MR, 7.8, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(218, 240, 238);
    doc.text(`NIF/CIF ${cif} · Reg. Sanitario ${regSan} · Emitido ${generatedEs}`, PW - MR, 13.2, { align: 'right' });
    doc.setTextColor(33, 53, 59);
    y = 22.5;
  }
  function ensureSpace(h) { if (y + h > MAX_Y) { doc.addPage(); drawHeader(); } }
  function secHead(t, sub = '') {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(0, 92, 85);
    doc.text(t, ML, y);
    if (sub) {
      doc.setFont('helvetica', 'normal').setFontSize(7.8).setTextColor(88, 105, 112);
      doc.text(sub, PW - MR, y, { align: 'right' });
    }
    y += 1.8;
    doc.setDrawColor(190, 214, 212).setLineWidth(0.3);
    doc.line(ML, y, PW - MR, y);
    y += 3.8;
    doc.setTextColor(33, 53, 59);
  }

  function drawTable(cols, body, fontSize = 7.3) {
    const lineH = 3.4;
    const drawHead = () => {
      doc.setFillColor(235, 245, 244);
      doc.rect(ML, y, W, 6.4, 'F');
      doc.setFont('helvetica', 'bold').setFontSize(fontSize).setTextColor(18, 68, 64);
      let x = ML;
      for (const c of cols) {
        const align = c.align || 'left';
        doc.text(c.label, align === 'right' ? x + c.w - 1.4 : x + 1.4, y + 4.3, { align });
        x += c.w;
      }
      doc.setDrawColor(190, 214, 212).setLineWidth(0.25);
      doc.line(ML, y + 6.4, ML + W, y + 6.4);
      y += 6.4;
    };
    ensureSpace(14);
    drawHead();
    body.forEach((row, idx) => {
      const isTot = !!row._total;
      const cells = Array.isArray(row) ? row : row.cells;
      doc.setFont('helvetica', isTot ? 'bold' : 'normal').setFontSize(fontSize);
      const wrapped = cols.map((c, ci) => doc.splitTextToSize(String(cells[ci] ?? ''), Math.max(6, c.w - 2.8)));
      const rowH = Math.max(1, ...wrapped.map(w => w.length)) * lineH + 3;
      if (y + rowH > MAX_Y) {
        doc.addPage();
        drawHeader();
        drawHead();
        doc.setFont('helvetica', isTot ? 'bold' : 'normal').setFontSize(fontSize);
      }
      if (isTot) { doc.setFillColor(227, 242, 240); doc.rect(ML, y, W, rowH, 'F'); }
      else if (idx % 2 === 1) { doc.setFillColor(248, 251, 251); doc.rect(ML, y, W, rowH, 'F'); }
      doc.setTextColor(isTot ? 0 : 33, isTot ? 78 : 53, isTot ? 72 : 59);
      let x = ML;
      cols.forEach((c, ci) => {
        const align = c.align || 'left';
        const tx = align === 'right' ? x + c.w - 1.4 : x + 1.4;
        wrapped[ci].forEach((part, li) => doc.text(part, tx, y + 1.5 + lineH * (li + 0.78), { align }));
        x += c.w;
      });
      doc.setDrawColor(220, 229, 229).setLineWidth(0.18);
      doc.line(ML, y + rowH, ML + W, y + rowH);
      y += rowH;
    });
    y += 4;
  }

  drawHeader();

  // 1. Identificación fiscal y criterio
  secHead('1. Identificación fiscal y criterio de valoración', `Fecha de inventario: ${dateEs}`);
  doc.setFillColor(246, 250, 250);
  doc.setDrawColor(208, 224, 222);
  doc.roundedRect(ML, y, W, 17, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'normal').setFontSize(7.9).setTextColor(33, 53, 59);
  doc.text(`Titular / Razón social: ${legalName}   ·   NIF/CIF: ${cif}   ·   Domicilio: ${fullAddress || '—'}`, ML + 3, y + 5);
  doc.text(`Forma jurídica: ${legalForm}   ·   Ámbito: ${scopeLabel}${opts.excludeZero ? ' (solo con stock > 0)' : ' (incluye agotados)'}`, ML + 3, y + 9.8);
  const critLines = doc.splitTextToSize(`Criterio de valoración: ${criterionText}`, W - 6);
  doc.text(critLines[0] || '', ML + 3, y + 14.5);
  y += 21.5;

  // 2. Resumen por grupo / actividad
  secHead('2. Resumen de valoración por bloque de existencias', 'Totales calculados sobre existencias incluidas');
  const sumCols = includePvp
    ? [
        { label: 'Bloque / Actividad', w: 92 },
        { label: 'Tratamiento fiscal aplicado', w: 69 },
        { label: 'Referencias', w: 24, align: 'right' },
        { label: 'Unidades', w: 24, align: 'right' },
        { label: 'Valoración coste', w: 32, align: 'right' },
        { label: 'Valoración PVP (inf.)', w: 32, align: 'right' },
      ]
    : [
        { label: 'Bloque / Actividad', w: 102 },
        { label: 'Tratamiento fiscal aplicado', w: 85 },
        { label: 'Referencias', w: 26, align: 'right' },
        { label: 'Unidades', w: 26, align: 'right' },
        { label: 'Valoración coste', w: 34, align: 'right' },
      ];
  const sumBody = (summary.groups || []).map(g => includePvp
    ? [g.label, g.taxNote, String(g.refs), String(g.units), eur(g.totalCost), eur(g.totalPvp)]
    : [g.label, g.taxNote, String(g.refs), String(g.units), eur(g.totalCost)]
  );
  sumBody.push({
    _total: true,
    cells: includePvp
      ? ['TOTAL EXISTENCIAS VALORADAS', '', String(summary.totalRefs), String(summary.totalUnits), eur(summary.totalCost), eur(summary.totalPvp)]
      : ['TOTAL EXISTENCIAS VALORADAS', '', String(summary.totalRefs), String(summary.totalUnits), eur(summary.totalCost)],
  });
  drawTable(sumCols, sumBody, 7.6);

  // 3. Relación detallada
  secHead('3. Detalle de existencias valoradas', `${list.length} artículos`);
  const detCols = includePvp
    ? [
        { label: 'Ref. / Reg.', w: 25 },
        { label: 'Artículo / Formato', w: 61 },
        { label: 'Bloque / Cat.', w: 30 },
        { label: 'Lote / Cad.', w: 31 },
        { label: 'Ubicación', w: 36 },
        { label: 'Ud.', w: 12, align: 'right' },
        { label: 'Coste u.', w: 21, align: 'right' },
        { label: 'Valor coste', w: 24, align: 'right' },
        { label: 'PVP u.', w: 16, align: 'right' },
        { label: 'Valor PVP', w: 17, align: 'right' },
      ]
    : [
        { label: 'Ref. / Reg.', w: 28 },
        { label: 'Artículo / Formato', w: 71 },
        { label: 'Bloque / Categoría', w: 35 },
        { label: 'Lote / Caducidad', w: 36 },
        { label: 'Ubicación', w: 43 },
        { label: 'Ud.', w: 14, align: 'right' },
        { label: 'Coste unit.', w: 22, align: 'right' },
        { label: 'Valoración', w: 24, align: 'right' },
      ];

  const detBody = list.map(r => {
    const art = r.sub ? `${r.name}\n${r.sub}` : r.name;
    const lotCad = r.batch || r.expiry ? [r.batch, r.expiry].filter(Boolean).join(' · ') : '—';
    const grp = `${r.kind === 'Medicamento' ? 'Med.' : 'Prod.'} · ${r.group || '—'}${r.reApplied ? ' (IVA+RE)' : ''}`;
    return includePvp
      ? [r.code || '—', art, grp, lotCad, r.location || '—', String(r.stock), eur(r.unitCost), eur(r.totalCost), eur(r.pvp), eur(r.totalPvp)]
      : [r.code || '—', art, grp, lotCad, r.location || '—', String(r.stock), eur(r.unitCost), eur(r.totalCost)];
  });
  if (detBody.length) {
    detBody.push({
      _total: true,
      cells: includePvp
        ? ['TOTAL', `${list.length} referencias`, '', '', '', String(summary.totalUnits), '', eur(summary.totalCost), '', eur(summary.totalPvp)]
        : ['TOTAL', `${list.length} referencias`, '', '', '', String(summary.totalUnits), '', eur(summary.totalCost)],
    });
  } else {
    detBody.push(detCols.map((_, i) => (i === 1 ? 'No hay artículos con el filtro seleccionado.' : '')));
  }
  drawTable(detCols, detBody, 7.1);

  // 4. Conformidad y firma de inventario
  ensureSpace(24);
  doc.setFillColor(248, 251, 251);
  doc.setDrawColor(208, 224, 222);
  doc.roundedRect(ML, y, W, 20, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold').setFontSize(8).setTextColor(18, 68, 64);
  doc.text('Conformidad del inventario físico y valoración de existencias', ML + 3, y + 5.2);
  doc.setFont('helvetica', 'normal').setFontSize(7.6).setTextColor(65, 82, 90);
  doc.text(`En ${cfg.city || '________________'}, a ${dateEs}. El titular / responsable declara que las existencias relacionadas corresponden al recuento de almacén a la fecha indicada.`, ML + 3, y + 10.2);
  doc.text(`Firma del titular / responsable: ____________________________________________`, ML + 3, y + 16.5);
  doc.text(`Total inventario a coste: ${eur(summary.totalCost)}`, PW - MR - 3, y + 16.5, { align: 'right' });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PH - 11, PW - MR, PH - 11);
    doc.setFont('helvetica', 'normal').setFontSize(7.4).setTextColor(95, 108, 118);
    doc.text(`${legalName} (${cif}) · Relación valorada de existencias a ${dateEs} · Documento de soporte contable y fiscal`, ML, PH - 6.8);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 6.8, { align: 'right' });
  }

  saveBlob(doc.output('blob'), `Relacion_Valorada_Existencias_${dateIso}.pdf`);
}

export async function exportCountSheetPdf({ rows, clinic, filterLabel, includeTheoretical }) {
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
  const saveBlob = (blob, filename) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };

  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const doc = new jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const cfg = clinic || {};
  const tradeName = cfg.name || cfg.legalName || 'Clínica veterinaria';
  const todayIso = new Date().toLocaleDateString('sv-SE');
  const todayEs = new Date().toLocaleDateString('es-ES');
  const list = Array.isArray(rows) ? rows : [];
  const title = 'HOJA DE RECUENTO FÍSICO DE INVENTARIO';
  doc.setProperties({ title: `${title} · ${todayEs}`, creator: tradeName });

  const PW = 210, PH = 297, ML = 12, MR = 12, W = PW - ML - MR, MAX_Y = PH - 18;
  let y = 0;

  function drawHeader() {
    doc.setFillColor(0, 92, 85);
    doc.rect(0, 0, PW, 17, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(255, 255, 255);
    doc.text(title, ML, 7.8);
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(218, 240, 238);
    doc.text(`${filterLabel || 'Todo el almacén'} · ${list.length} artículos · ${includeTheoretical ? 'Con stock teórico' : 'Conteo ciego'}`, ML, 13.2);
    doc.setFont('helvetica', 'bold').setFontSize(9).setTextColor(255, 255, 255);
    doc.text(tradeName, PW - MR, 7.8, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(218, 240, 238);
    doc.text(`Fecha: ${todayEs}`, PW - MR, 13.2, { align: 'right' });
    doc.setTextColor(33, 53, 59);
    y = 22;
  }

  const cols = includeTheoretical
    ? [
        { label: 'Ubicación', w: 36 },
        { label: 'Ref. / Reg.', w: 23 },
        { label: 'Artículo / Formato', w: 57 },
        { label: 'Lote / Cad.', w: 26 },
        { label: 'Teórico', w: 14, align: 'right' },
        { label: 'Contado', w: 15, align: 'center' },
        { label: 'Notas', w: 15 },
      ]
    : [
        { label: 'Ubicación', w: 39 },
        { label: 'Ref. / Reg.', w: 25 },
        { label: 'Artículo / Formato', w: 63 },
        { label: 'Lote / Cad.', w: 27 },
        { label: 'Contado', w: 16, align: 'center' },
        { label: 'Notas', w: 16 },
      ];

  function drawHead() {
    doc.setFillColor(235, 245, 244);
    doc.rect(ML, y, W, 6.5, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(7.4).setTextColor(18, 68, 64);
    let x = ML;
    for (const c of cols) {
      const align = c.align || 'left';
      const tx = align === 'right' ? x + c.w - 1.3 : (align === 'center' ? x + c.w / 2 : x + 1.3);
      doc.text(c.label, tx, y + 4.4, { align });
      x += c.w;
    }
    doc.setDrawColor(190, 214, 212).setLineWidth(0.25);
    doc.line(ML, y + 6.5, ML + W, y + 6.5);
    y += 6.5;
  }

  drawHeader();
  drawHead();

  list.forEach((r, idx) => {
    const lotCad = r.batch || r.expiry ? [r.batch, r.expiry].filter(Boolean).join('\n') : '—';
    const art = r.sub ? `${r.name}\n${r.sub}` : r.name;
    const cells = includeTheoretical
      ? [r.location || 'Sin ubicación', r.code || '—', art, lotCad, String(r.stock), '', '']
      : [r.location || 'Sin ubicación', r.code || '—', art, lotCad, '', ''];
    doc.setFont('helvetica', 'normal').setFontSize(7.2);
    const wrapped = cols.map((c, ci) => doc.splitTextToSize(String(cells[ci]), Math.max(6, c.w - 2.6)));
    const rowH = Math.max(7.2, Math.max(1, ...wrapped.map(w => w.length)) * 3.3 + 2.8);
    if (y + rowH > MAX_Y) {
      doc.addPage();
      drawHeader();
      drawHead();
      doc.setFont('helvetica', 'normal').setFontSize(7.2);
    }
    if (idx % 2 === 1) { doc.setFillColor(248, 251, 251); doc.rect(ML, y, W, rowH, 'F'); }
    doc.setTextColor(33, 53, 59);
    let x = ML;
    cols.forEach((c, ci) => {
      if (c.label === 'Contado') {
        doc.setDrawColor(165, 185, 185).setLineWidth(0.25);
        doc.rect(x + 1.5, y + 1.2, c.w - 3, rowH - 2.4);
      } else {
        const align = c.align || 'left';
        const tx = align === 'right' ? x + c.w - 1.3 : x + 1.3;
        wrapped[ci].forEach((part, li) => doc.text(part, tx, y + 1.5 + 3.3 * (li + 0.78), { align }));
      }
      x += c.w;
    });
    doc.setDrawColor(220, 229, 229).setLineWidth(0.18);
    doc.line(ML, y + rowH, ML + W, y + rowH);
    y += rowH;
  });

  if (y + 18 > MAX_Y) { doc.addPage(); drawHeader(); }
  y += 5;
  doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(65, 82, 90);
  doc.text('Responsable del recuento: ____________________________   Fecha: ____________   Firma: ______________________', ML, y + 5);

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PH - 11, PW - MR, PH - 11);
    doc.setFont('helvetica', 'normal').setFontSize(7.4).setTextColor(95, 108, 118);
    doc.text(`${tradeName} · Hoja de recuento físico de inventario · ${todayEs}`, ML, PH - 6.8);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 6.8, { align: 'right' });
  }

  saveBlob(doc.output('blob'), `Hoja_Recuento_Stock_${todayIso}.pdf`);
}

export async function exportReplenishment({ format, groups, clinic, dateIso, filenameSuffix }) {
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
  const tradeName = cfg.name || cfg.legalName || 'Clínica veterinaria';
  const cif = cfg.cif || '—';
  const todayIso = dateIso || new Date().toLocaleDateString('sv-SE');
  const todayEs = new Date().toLocaleDateString('es-ES');
  const slug = filenameSuffix
    ? '_' + String(filenameSuffix).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 32)
    : '';
  const listGroups = (Array.isArray(groups) ? groups : []).filter(g => g.items && g.items.length > 0);

  if (format === 'csv') {
    const headers = [
      'Proveedor', 'Teléfono', 'Email pedidos', 'Tipo', 'Referencia / Registro',
      'Artículo', 'Presentación / Formato', 'Situación', 'Stock actual', 'Stock mínimo',
      'Cantidad a pedir', 'Coste unit. (€)', 'Coste estimado (€)',
    ];
    const lines = [headers.map(csvCell).join(';')];
    for (const g of listGroups) {
      for (const it of g.items) {
        lines.push([
          g.supplierName, g.phone || '', g.email || '', it.kind, it.code || '',
          it.name, it.sub || '', it.alertLabel || '', it.stock, it.minStock,
          it.orderQty, csvNum(it.cost), csvNum(it.estCost),
        ].map(csvCell).join(';'));
      }
    }
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    saveBlob(blob, `Reposicion${slug}_${todayIso}.csv`);
    return;
  }

  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const doc = new jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const title = listGroups.length === 1
    ? `PROPUESTA DE REPOSICIÓN · ${listGroups[0].supplierName.toUpperCase()}`
    : 'PROPUESTA DE REPOSICIÓN POR PROVEEDOR';
  doc.setProperties({ title: `${title} · ${todayEs}`, creator: tradeName });

  const PW = 210, PH = 297, ML = 12, MR = 12, W = PW - ML - MR, MAX_Y = PH - 18;
  let y = 0;

  const totalItems = listGroups.reduce((s, g) => s + g.items.length, 0);
  const totalUnits = listGroups.reduce((s, g) => s + g.totalUnits, 0);
  const totalEst = r2(listGroups.reduce((s, g) => s + g.totalEst, 0));

  function drawHeader() {
    doc.setFillColor(0, 92, 85);
    doc.rect(0, 0, PW, 17, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(10.5).setTextColor(255, 255, 255);
    doc.text(title.slice(0, 62), ML, 7.8);
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(218, 240, 238);
    doc.text(`${listGroups.length} proveedor${listGroups.length === 1 ? '' : 'es'} · ${totalItems} referencia${totalItems === 1 ? '' : 's'} · ${totalUnits} ud. a pedir`, ML, 13.2);
    doc.setFont('helvetica', 'bold').setFontSize(9).setTextColor(255, 255, 255);
    doc.text(tradeName, PW - MR, 7.8, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(218, 240, 238);
    doc.text(`NIF/CIF ${cif} · ${todayEs}`, PW - MR, 13.2, { align: 'right' });
    doc.setTextColor(33, 53, 59);
    y = 22;
  }
  function ensureSpace(h) { if (y + h > MAX_Y) { doc.addPage(); drawHeader(); } }

  const cols = [
    { label: 'Ref. / Reg.', w: 25 },
    { label: 'Artículo / Formato', w: 72 },
    { label: 'Situación', w: 23 },
    { label: 'Stock / Mín.', w: 20, align: 'right' },
    { label: 'Pedir', w: 14, align: 'right' },
    { label: 'Coste u.', w: 16, align: 'right' },
    { label: 'Estimado', w: 16, align: 'right' },
  ];

  drawHeader();

  for (const g of listGroups) {
    ensureSpace(26);
    doc.setFillColor(235, 245, 244);
    doc.setDrawColor(190, 214, 212);
    doc.roundedRect(ML, y, W, 12.5, 1.2, 1.2, 'FD');
    doc.setFont('helvetica', 'bold').setFontSize(9.2).setTextColor(18, 68, 64);
    doc.text(g.supplierName, ML + 3, y + 5);
    doc.setFont('helvetica', 'bold').setFontSize(8.5).setTextColor(0, 92, 85);
    doc.text(`Est.: ${eur(g.totalEst)} (${g.totalUnits} ud.)`, PW - MR - 3, y + 5, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(7.6).setTextColor(70, 90, 96);
    const meta = [
      g.phone ? 'Tel. ' + g.phone : '',
      g.email ? g.email : '',
      g.deliveryDays ? 'Entrega: ' + g.deliveryDays : '',
      g.minOrder > 0 ? 'Pedido mín.: ' + eur(g.minOrder) : '',
    ].filter(Boolean).join('   ·   ') || 'Sin datos de contacto registrados';
    doc.text(meta, ML + 3, y + 10);
    y += 14.5;

    const drawHead = () => {
      doc.setFillColor(244, 248, 248);
      doc.rect(ML, y, W, 6, 'F');
      doc.setFont('helvetica', 'bold').setFontSize(7.2).setTextColor(33, 53, 59);
      let x = ML;
      for (const c of cols) {
        const align = c.align || 'left';
        doc.text(c.label, align === 'right' ? x + c.w - 1.2 : x + 1.2, y + 4.1, { align });
        x += c.w;
      }
      doc.setDrawColor(200, 216, 216).setLineWidth(0.2);
      doc.line(ML, y + 6, ML + W, y + 6);
      y += 6;
    };
    drawHead();

    g.items.forEach((it, idx) => {
      const art = it.sub ? `${it.name}\n${it.sub}` : it.name;
      const cells = [
        it.code || '—',
        art,
        it.alertLabel || '—',
        `${it.stock} / ${it.minStock}`,
        `${it.orderQty} ud.`,
        eur(it.cost),
        eur(it.estCost),
      ];
      doc.setFont('helvetica', 'normal').setFontSize(7.2);
      const wrapped = cols.map((c, ci) => doc.splitTextToSize(String(cells[ci]), Math.max(6, c.w - 2.4)));
      const rowH = Math.max(1, ...wrapped.map(w => w.length)) * 3.3 + 2.8;
      if (y + rowH > MAX_Y) {
        doc.addPage();
        drawHeader();
        drawHead();
        doc.setFont('helvetica', 'normal').setFontSize(7.2);
      }
      if (idx % 2 === 1) { doc.setFillColor(249, 252, 252); doc.rect(ML, y, W, rowH, 'F'); }
      doc.setTextColor(33, 53, 59);
      let x = ML;
      cols.forEach((c, ci) => {
        const align = c.align || 'left';
        const tx = align === 'right' ? x + c.w - 1.2 : x + 1.2;
        if (ci === 4) doc.setFont('helvetica', 'bold');
        else doc.setFont('helvetica', 'normal');
        wrapped[ci].forEach((part, li) => doc.text(part, tx, y + 1.4 + 3.3 * (li + 0.78), { align }));
        x += c.w;
      });
      doc.setDrawColor(224, 232, 232).setLineWidth(0.16);
      doc.line(ML, y + rowH, ML + W, y + rowH);
      y += rowH;
    });
    y += 5;
  }

  ensureSpace(14);
  doc.setFillColor(227, 242, 240);
  doc.roundedRect(ML, y, W, 9, 1.2, 1.2, 'F');
  doc.setFont('helvetica', 'bold').setFontSize(8.8).setTextColor(0, 78, 72);
  doc.text(`TOTAL PROPUESTA DE REPOSICIÓN · ${totalItems} referencias · ${totalUnits} ud.`, ML + 3, y + 5.8);
  doc.text(`Coste est. (sin IVA): ${eur(totalEst)}`, PW - MR - 3, y + 5.8, { align: 'right' });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PH - 11, PW - MR, PH - 11);
    doc.setFont('helvetica', 'normal').setFontSize(7.4).setTextColor(95, 108, 118);
    doc.text(`${tradeName} · Propuesta orientativa de reposición · ${todayEs}`, ML, PH - 6.8);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 6.8, { align: 'right' });
  }

  saveBlob(doc.output('blob'), `Reposicion${slug}_${todayIso}.pdf`);
}
