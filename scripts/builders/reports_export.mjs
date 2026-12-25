// Exportadores PDF (jsPDF bajo demanda) y CSV estándar (UTF-8 BOM, separador ';')
// para los informes de Gestión y Economía, Directorios y Listas de Precios de Informes.html.
// Cada función es autocontenida para poder serializarse inline en el HTML estático.

export async function exportGenericReport({
  format = 'pdf',
  filenameBase = 'Informe',
  title = 'INFORME',
  subtitle = '',
  orientation = 'landscape',
  accentRgb = [22, 79, 140],
  clinic = {},
  summaryCards = [],
  sections = [],
  csvHeaders = [],
  csvRows = [],
  footerNote = '',
}) {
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

  if (format === 'csv') {
    const lines = [csvHeaders.map(csvCell).join(';')];
    for (const r of csvRows) {
      lines.push(r.map(csvCell).join(';'));
    }
    saveBlob(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' }), filenameBase + '.csv');
    return;
  }

  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const isPortrait = orientation === 'portrait';
  const doc = new jspdf.jsPDF({ orientation: isPortrait ? 'portrait' : 'landscape', unit: 'mm', format: 'a4' });
  const cfg = clinic || {};
  const legalName = cfg.legalName || cfg.name || 'Clínica veterinaria';
  const tradeName = cfg.name || legalName;
  const cif = cfg.cif || '—';
  const generatedStr = new Date().toLocaleDateString('es-ES');
  doc.setProperties({ title, creator: tradeName || 'VetElRocho' });

  const PW = isPortrait ? 210 : 297;
  const PH = isPortrait ? 297 : 210;
  const ML = 12, MR = 12, W = PW - ML - MR, MAX_Y = PH - 16;
  let y = 0;

  function drawHeader() {
    doc.setFillColor(...accentRgb);
    doc.rect(0, 0, PW, 17, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(isPortrait ? 11 : 11.5).setTextColor(255, 255, 255);
    doc.text(title, ML, 7.6);
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(225, 238, 248);
    doc.text(subtitle || `Generado ${generatedStr}`, ML, 13.1);
    doc.setFont('helvetica', 'bold').setFontSize(9.2).setTextColor(255, 255, 255);
    doc.text(tradeName, PW - MR, 7.6, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(7.8).setTextColor(225, 238, 248);
    doc.text(`NIF/CIF ${cif} · ${generatedStr}`, PW - MR, 13.1, { align: 'right' });
    doc.setTextColor(33, 53, 59);
    y = 22.5;
  }
  function ensureSpace(h) { if (y + h > MAX_Y) { doc.addPage(); drawHeader(); } }

  drawHeader();

  if (summaryCards.length) {
    const n = Math.min(4, summaryCards.length);
    const gap = 3;
    const cw = (W - gap * (n - 1)) / n;
    for (let i = 0; i < summaryCards.length; i += n) {
      ensureSpace(16);
      const chunk = summaryCards.slice(i, i + n);
      chunk.forEach((c, idx) => {
        const x = ML + idx * (cw + gap);
        doc.setFillColor(246, 249, 252);
        doc.setDrawColor(215, 224, 232);
        doc.roundedRect(x, y, cw, 13.5, 1.5, 1.5, 'FD');
        doc.setFont('helvetica', 'normal').setFontSize(7.2).setTextColor(88, 102, 114);
        doc.text(String(c.label || ''), x + 2.8, y + 4.8);
        doc.setFont('helvetica', 'bold').setFontSize(9.6).setTextColor(...accentRgb);
        doc.text(String(c.value ?? '—'), x + 2.8, y + 10.6);
      });
      y += 16.5;
    }
  }

  for (const sec of sections) {
    ensureSpace(14);
    if (sec.heading) {
      doc.setFont('helvetica', 'bold').setFontSize(9.8).setTextColor(...accentRgb);
      doc.text(sec.heading, ML, y);
      if (sec.meta) {
        doc.setFont('helvetica', 'normal').setFontSize(7.8).setTextColor(90, 104, 114);
        doc.text(sec.meta, PW - MR, y, { align: 'right' });
      }
      y += 1.8;
      doc.setDrawColor(198, 212, 224).setLineWidth(0.26);
      doc.line(ML, y, PW - MR, y);
      y += 3.5;
    }
    if (sec.note) {
      doc.setFont('helvetica', 'normal').setFontSize(7.8).setTextColor(75, 90, 102);
      const nLines = doc.splitTextToSize(sec.note, W);
      ensureSpace(nLines.length * 3.8 + 2);
      doc.text(nLines, ML, y);
      y += nLines.length * 3.8 + 2.5;
    }
    const cols = (sec.columns || []).map(c => ({ ...c }));
    if (cols.length) {
      const fixedSum = cols.reduce((a, c) => a + (c.w || 0), 0);
      const flexCols = cols.filter(c => !c.w);
      if (flexCols.length) {
        const each = Math.max(14, (W - fixedSum) / flexCols.length);
        flexCols.forEach(c => { c.w = each; });
      } else if (Math.abs(fixedSum - W) > 0.5) {
        const scale = W / fixedSum;
        cols.forEach(c => { c.w = c.w * scale; });
      }

      const drawHead = () => {
        doc.setFillColor(235, 242, 249);
        doc.rect(ML, y, W, 6.2, 'F');
        doc.setFont('helvetica', 'bold').setFontSize(7.2).setTextColor(25, 48, 66);
        let x = ML;
        for (const c of cols) {
          if (c.align === 'right') doc.text(c.label, x + c.w - 1.4, y + 4.2, { align: 'right' });
          else doc.text(c.label, x + 1.4, y + 4.2);
          x += c.w;
        }
        doc.setDrawColor(196, 210, 224).setLineWidth(0.25);
        doc.line(ML, y + 6.2, ML + W, y + 6.2);
        y += 6.2;
      };
      ensureSpace(12);
      drawHead();

      const rows = sec.rows || [];
      if (!rows.length) {
        doc.setFont('helvetica', 'italic').setFontSize(8.1).setTextColor(100, 112, 120);
        doc.text(sec.emptyText || 'Sin registros para los filtros seleccionados.', ML + 2, y + 5.2);
        y += 9;
      } else {
        rows.forEach((rowObj, idx) => {
          const isTotal = !Array.isArray(rowObj) && !!rowObj._total;
          const cells = Array.isArray(rowObj) ? rowObj : (rowObj.cells || []);
          doc.setFont('helvetica', isTotal ? 'bold' : 'normal').setFontSize(7.2);
          const wrapped = cells.map((t, i) => doc.splitTextToSize(String(t ?? ''), Math.max(8, cols[i].w - 2.4)));
          const maxL = Math.max(1, ...wrapped.map(a => a.length));
          const rh = Math.max(5.5, maxL * 3.35 + 2.1);
          if (y + rh > MAX_Y) { doc.addPage(); drawHeader(); drawHead(); }
          if (isTotal) {
            doc.setFillColor(234, 242, 250);
            doc.rect(ML, y, W, rh, 'F');
          } else if (idx % 2) {
            doc.setFillColor(250, 252, 254);
            doc.rect(ML, y, W, rh, 'F');
          }
          doc.setFont('helvetica', isTotal ? 'bold' : 'normal').setFontSize(7.2).setTextColor(33, 53, 59);
          let x = ML;
          cells.forEach((_, i) => {
            const tx = cols[i].align === 'right' ? x + cols[i].w - 1.4 : x + 1.4;
            wrapped[i].forEach((ln, li) => {
              doc.text(ln, tx, y + 3.6 + li * 3.35, cols[i].align === 'right' ? { align: 'right' } : undefined);
            });
            x += cols[i].w;
          });
          doc.setDrawColor(232, 238, 244).setLineWidth(0.15);
          doc.line(ML, y + rh, ML + W, y + rh);
          y += rh;
        });
      }
      y += 4.5;
    }
  }

  if (footerNote) {
    ensureSpace(12);
    doc.setFont('helvetica', 'normal').setFontSize(7.4).setTextColor(92, 106, 118);
    doc.text(footerNote, ML, y + 1, { maxWidth: W });
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PH - 11, PW - MR, PH - 11);
    doc.setFont('helvetica', 'normal').setFontSize(7.3).setTextColor(95, 108, 118);
    doc.text(`${legalName} (${cif}) · ${title}`, ML, PH - 6.8);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 6.8, { align: 'right' });
  }

  saveBlob(doc.output('blob'), filenameBase + '.pdf');
}

// Exportador específico de Lista de Precios dinámica (A4 vertical limpio de mostrador / convenios + CSV)
export async function exportPriceListDocument({
  format = 'pdf',
  kind = 'public', // 'public' | 'tariff' | 'shelter'
  clinic = {},
  agreementLabel = '',
  groups = [],
  footerDisclaimer = '',
}) {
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

  const isShelter = kind === 'shelter' || kind === 'tariff';
  const tariffLabel = (agreementLabel || 'Tarifa especial').trim();
  const slugify = s => String(s || 'tarifa').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 36) || 'tarifa';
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
  const legalName = cfg.legalName || tradeName;
  const cif = cfg.cif || '—';
  const contactLine = [cfg.address || cfg.streetAddress, cfg.phone, cfg.email].filter(Boolean).join(' · ');
  const todayIso = new Date().toLocaleDateString('sv-SE');
  const todayEs = new Date().toLocaleDateString('es-ES');
  const fileBase = isShelter
    ? `Lista_Precios_Tarifa_${slugify(tariffLabel)}_${todayIso}`
    : `Lista_Precios_PVP_${todayIso}`;

  if (format === 'csv') {
    const headers = isShelter
      ? ['Bloque', 'Categoría', 'Código', 'Concepto', 'IVA (%)', 'PVP General (IVA incl.)', `Tarifa ${tariffLabel} (IVA incl.)`, 'Ahorro (%)', 'Observaciones']
      : ['Bloque', 'Categoría', 'Código', 'Concepto', 'Formato / Duración', 'IVA (%)', 'PVP Público (IVA incl.)'];
    const lines = [headers.map(csvCell).join(';')];
    for (const g of groups) {
      for (const it of g.items) {
        if (isShelter) {
          const tpVal = Number(it.tariffPrice ?? it.shelterPvp ?? it.pvp) || 0;
          const discPct = it.pvp > 0 ? Math.max(0, Math.round((1 - (tpVal / it.pvp)) * 100)) : 0;
          lines.push([g.block, g.category, it.code || '', it.name, it.iva, csvNum(it.pvp), csvNum(tpVal), discPct + ' %', it.note || ''].map(csvCell).join(';'));
        } else {
          lines.push([g.block, g.category, it.code || '', it.name, it.detail || '', it.iva, csvNum(it.pvp)].map(csvCell).join(';'));
        }
      }
    }
    saveBlob(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' }), fileBase + '.csv');
    return;
  }

  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const doc = new jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const accent = isShelter ? [0, 92, 85] : [22, 79, 140];
  const docTitle = isShelter
    ? `LISTA DE PRECIOS · TARIFA ${tariffLabel.toUpperCase()}`
    : 'LISTA DE PRECIOS AL PÚBLICO (PVP)';
  doc.setProperties({ title: `${docTitle} · ${tradeName}`, creator: tradeName });

  const PW = 210, PH = 297, ML = 14, MR = 14, W = PW - ML - MR, MAX_Y = PH - 20;
  let y = 0;

  function drawHeader(isFirst) {
    doc.setFillColor(...accent);
    doc.rect(0, 0, PW, isFirst ? 26 : 16, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(isFirst ? 14 : 10.5).setTextColor(255, 255, 255);
    doc.text(tradeName, ML, isFirst ? 10 : 7.5);
    doc.setFont('helvetica', 'bold').setFontSize(isFirst ? 10.5 : 8.5).setTextColor(225, 240, 250);
    doc.text(docTitle, ML, isFirst ? 16.8 : 12.5);
    if (isFirst && contactLine) {
      doc.setFont('helvetica', 'normal').setFontSize(7.8).setTextColor(218, 234, 246);
      doc.text(contactLine, ML, 22.3);
    }
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(235, 244, 252);
    doc.text(`Actualizada: ${todayEs}`, PW - MR, isFirst ? 10 : 7.5, { align: 'right' });
    doc.text(isShelter ? 'Tarifa pactada · IVA incluido' : 'Precios PVP con impuestos incluidos', PW - MR, isFirst ? 15.8 : 12.5, { align: 'right' });
    doc.setTextColor(33, 53, 59);
    y = isFirst ? 33 : 22;
  }
  function ensureSpace(h) { if (y + h > MAX_Y) { doc.addPage(); drawHeader(false); } }

  drawHeader(true);

  for (const g of groups) {
    if (!g.items.length) continue;
    ensureSpace(16);
    doc.setFillColor(238, 244, 250);
    doc.roundedRect(ML, y, W, 7.2, 1, 1, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(9.2).setTextColor(...accent);
    doc.text(`${g.category}`, ML + 2.5, y + 4.9);
    doc.setFont('helvetica', 'normal').setFontSize(7.6).setTextColor(92, 108, 118);
    doc.text(`${g.block} · ${g.items.length} concepto${g.items.length === 1 ? '' : 's'}`, PW - MR - 2.5, y + 4.9, { align: 'right' });
    y += 9;

    // Column header subtle
    doc.setFont('helvetica', 'bold').setFontSize(7.3).setTextColor(92, 106, 118);
    if (isShelter) {
      doc.text('Concepto / Servicio', ML + 2, y);
      doc.text('PVP General', PW - MR - 48, y, { align: 'right' });
      doc.text('Precio Tarifa', PW - MR - 18, y, { align: 'right' });
      doc.text('Dto.', PW - MR - 2, y, { align: 'right' });
    } else {
      doc.text('Concepto / Servicio', ML + 2, y);
      doc.text('Detalle', PW - MR - 34, y, { align: 'right' });
      doc.text('PVP (IVA incl.)', PW - MR - 2, y, { align: 'right' });
    }
    y += 1.6;
    doc.setDrawColor(208, 218, 228).setLineWidth(0.25);
    doc.line(ML, y, PW - MR, y);
    y += 3.6;

    for (let i = 0; i < g.items.length; i++) {
      const it = g.items[i];
      const nameMaxW = isShelter ? W - 78 : W - 66;
      const lines = doc.splitTextToSize(String(it.name || ''), nameMaxW);
      const rh = Math.max(5.6, lines.length * 3.7 + 1.8);
      ensureSpace(rh + 1);
      if (i % 2) { doc.setFillColor(250, 252, 254); doc.rect(ML, y - 3.3, W, rh, 'F'); }
      doc.setFont('helvetica', 'normal').setFontSize(8.3).setTextColor(28, 44, 54);
      lines.forEach((ln, li) => doc.text(ln, ML + 2, y + li * 3.7));
      if (isShelter) {
        const tpVal = Number(it.tariffPrice ?? it.shelterPvp ?? it.pvp) || 0;
        const discPct = it.pvp > 0 ? Math.max(0, Math.round((1 - (tpVal / it.pvp)) * 100)) : 0;
        doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(110, 122, 132);
        doc.text(eur(it.pvp), PW - MR - 48, y, { align: 'right' });
        doc.setFont('helvetica', 'bold').setFontSize(8.6).setTextColor(...accent);
        doc.text(eur(tpVal), PW - MR - 18, y, { align: 'right' });
        doc.setFont('helvetica', 'normal').setFontSize(7.6).setTextColor(16, 120, 82);
        doc.text(discPct ? `-${discPct}%` : '—', PW - MR - 2, y, { align: 'right' });
      } else {
        doc.setFont('helvetica', 'normal').setFontSize(7.5).setTextColor(102, 114, 126);
        doc.text(String(it.detail || '').slice(0, 26), PW - MR - 34, y, { align: 'right' });
        doc.setFont('helvetica', 'bold').setFontSize(8.7).setTextColor(20, 38, 52);
        doc.text(eur(it.pvp), PW - MR - 2, y, { align: 'right' });
      }
      doc.setDrawColor(235, 240, 245).setLineWidth(0.15);
      doc.line(ML, y + rh - 3.3, PW - MR, y + rh - 3.3);
      y += rh;
    }
    y += 3.5;
  }

  ensureSpace(14);
  doc.setFont('helvetica', 'italic').setFontSize(7.6).setTextColor(96, 108, 120);
  doc.text(
    footerDisclaimer || (isShelter
      ? `Lista de precios para la tarifa «${tariffLabel}» con impuestos incluidos. Aplicable a los clientes con esta tarifa asignada; sujeta a valoración clínica individual.`
      : 'Todos los precios mostrados son PVP al público con impuestos incluidos. Los procedimientos complejos, urgencias y pruebas adicionales se presupuestan previa valoración clínica.'),
    ML, y + 1, { maxWidth: W }
  );

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PH - 12, PW - MR, PH - 12);
    doc.setFont('helvetica', 'normal').setFontSize(7.4).setTextColor(95, 108, 118);
    doc.text(`${legalName} (${cif}) · ${docTitle} · ${todayEs}`, ML, PH - 7.5);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 7.5, { align: 'right' });
  }

  saveBlob(doc.output('blob'), fileBase + '.pdf');
}
