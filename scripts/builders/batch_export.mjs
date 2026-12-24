// Parte resumen de Consultas en Lote en PDF (A4 horizontal) y CSV estándar (UTF-8 BOM, ';').
// Ideal para entrega a protectoras / núcleos zoológicos y volcado de microchips/pasaportes a RIAC.
export async function exportBatchReport({ format, batch, clinic, client, payer, staffCol }) {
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

  const b = batch || {};
  const cfg = clinic || {};
  const legalName = cfg.legalName || cfg.name || 'Clínica veterinaria';
  const tradeName = cfg.name || '';
  const cif = cfg.cif || '—';
  const regSan = cfg.sanitaryRegistry || '—';
  const dateTag = b.dateIso || new Date().toLocaleDateString('sv-SE');
  const safeId = String(b.id || 'LOTE').replace(/[^A-Za-z0-9_-]/g, '');
  const tasks = Array.isArray(b.tasks) ? b.tasks : [];
  const rows = Array.isArray(b.rows) ? b.rows : [];

  function summarizeRow(r) {
    const skipped = new Set(r.skippedTaskIds || []);
    const applied = tasks.filter(t => !skipped.has(t.id));
    const medDetails = [];
    const testDetails = [];
    const actLabels = [];
    applied.forEach(t => {
      actLabels.push(t.label);
      if (t.type === 'Vacunación' || t.type === 'Desparasitación') {
        const lot = (r.lots && r.lots[t.id]) || t.commonLot || '';
        medDetails.push(t.label + (lot ? ' (Lote ' + lot + ')' : '') + (t.nextDate ? ' · Próx. ' + t.nextDate : ''));
      }
      if (t.type === 'Test rápido / Analítica') {
        const res = (r.testResults && r.testResults[t.id]) || 'Negativo';
        testDetails.push(t.label + ': ' + res);
      }
    });
    return {
      appliedText: actLabels.join(' + ') || '—',
      medText: medDetails.join(' · ') || '—',
      testText: testDetails.join(' · ') || '—',
    };
  }

  if (format === 'csv') {
    const headers = [
      'Lote', 'Fecha', 'Cliente / Entidad', 'NIF/CIF Cliente', 'Pagador', 'Profesional',
      'N.º Colegiado', 'Tipo de visita', 'Mascota', 'Especie', 'Raza', 'Peso (kg)',
      'Microchip', 'Pasaporte', 'Actos aplicados', 'Vacunas / Medicamentos y Lote',
      'Pruebas / Resultados', 'Estado consulta', 'ID Consulta', 'Observaciones',
    ];
    const lines = [headers.map(csvCell).join(';')];
    for (const r of rows) {
      const s = summarizeRow(r);
      lines.push([
        b.id || '', b.date || b.dateIso || '', client?.name || '', client?.dni || '',
        payer?.name || client?.name || '', b.vet || '', staffCol || '', b.visitType || '',
        r.petName || '', r.species || '', r.breed || '', r.weight || '',
        r.newChip || '', r.passportNo || '', s.appliedText, s.medText,
        s.testText, r.status || 'Finalizada', r.visitId || '', r.note || '',
      ].map(csvCell).join(';'));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    saveBlob(blob, `Parte_Lote_${safeId}_${dateTag}.csv`);
    return;
  }

  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const doc = new jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const title = `PARTE RESUMEN DE CONSULTAS EN LOTE · ${b.id || ''}`;
  doc.setProperties({ title, creator: tradeName || legalName || 'VetElRocho' });

  const PW = 297, PH = 210, ML = 12, MR = 12, W = PW - ML - MR, MAX_Y = PH - 22;
  let y = 0;

  function drawHeader() {
    doc.setFillColor(0, 79, 136);
    doc.rect(0, 0, PW, 18, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(11.5).setTextColor(255, 255, 255);
    doc.text(title, ML, 7.8);
    doc.setFont('helvetica', 'normal').setFontSize(8.2).setTextColor(219, 234, 250);
    doc.text(
      `Fecha: ${b.date || dateTag} · Profesional: ${b.vet || '—'}${staffCol ? ' (' + staffCol + ')' : ''} · ${rows.length} mascota${rows.length === 1 ? '' : 's'}`,
      ML, 13.5
    );
    doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(255, 255, 255);
    doc.text(tradeName || legalName, PW - MR, 7.8, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(219, 234, 250);
    doc.text(`NIF/CIF ${cif} · Reg. Sanitario ${regSan}`, PW - MR, 13.5, { align: 'right' });
    doc.setTextColor(27, 45, 64);
    y = 22;
  }

  drawHeader();

  // Bloque de datos comunes del lote (solo en primera página)
  doc.setFillColor(244, 248, 252);
  doc.setDrawColor(208, 221, 235);
  doc.roundedRect(ML, y, W, 17, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold').setFontSize(8.2).setTextColor(22, 79, 140);
  doc.text(`Cliente / Entidad: ${client?.name || '—'}${client?.dni ? ' (' + client.dni + ')' : ''}`, ML + 3, y + 5.2);
  if (payer && client && payer.id !== client.id) {
    doc.setFont('helvetica', 'normal').setFontSize(7.8).setTextColor(75, 92, 110);
    doc.text(`Pagador: ${payer.name} (${payer.dni || '—'})`, ML + 145, y + 5.2);
  }
  doc.setFont('helvetica', 'normal').setFontSize(7.8).setTextColor(40, 56, 72);
  doc.text(`Tipo de visita: ${b.visitType || '—'} · Motivo: ${b.reason || '—'}`, ML + 3, y + 10.2, { maxWidth: W - 6 });
  doc.text(`Exploración común: ${b.commonExam || 'Sin observaciones adicionales.'}`, ML + 3, y + 14.8, { maxWidth: W - 6 });
  y += 21;

  const cols = [
    { label: '#', w: 8 },
    { label: 'Mascota / Especie y Raza', w: 42 },
    { label: 'Microchip', w: 34 },
    { label: 'Pasaporte', w: 28 },
    { label: 'Peso', w: 14 },
    { label: 'Actos veterinarios · Lotes y Resultados', w: 84 },
    { label: 'Consulta / Estado', w: 26 },
    { label: 'Observaciones', w: 37 },
  ];

  const drawHead = () => {
    doc.setFillColor(232, 241, 251);
    doc.rect(ML, y, W, 6.8, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(7.4).setTextColor(22, 79, 140);
    let x = ML;
    for (const c of cols) {
      doc.text(c.label, x + 1.4, y + 4.5);
      x += c.w;
    }
    doc.setDrawColor(186, 207, 229).setLineWidth(0.25);
    doc.line(ML, y + 6.8, ML + W, y + 6.8);
    y += 6.8;
  };
  drawHead();

  if (!rows.length) {
    doc.setFont('helvetica', 'italic').setFontSize(8.5).setTextColor(95, 108, 118);
    doc.text('Sin mascotas registradas en este lote.', ML + 2, y + 6);
  } else {
    rows.forEach((r, idx) => {
      const s = summarizeRow(r);
      const detailParts = [s.appliedText];
      if (s.medText !== '—') detailParts.push(s.medText);
      if (s.testText !== '—') detailParts.push(s.testText);
      const cells = [
        String(idx + 1),
        `${r.petName || '—'}\n${[r.species, r.breed].filter(Boolean).join(' · ')}`,
        r.newChip || '—',
        r.passportNo || '—',
        r.weight ? `${r.weight} kg` : '—',
        detailParts.join('\n'),
        `${r.visitId || '—'}\n${r.status || 'Finalizada'}`,
        r.note || '—',
      ];
      doc.setFont('helvetica', 'normal').setFontSize(7.2);
      const wrapped = cols.map((c, ci) => doc.splitTextToSize(String(cells[ci]), Math.max(5, c.w - 2.6)));
      const rowH = Math.max(1, ...wrapped.map(w => w.length)) * 3.4 + 3.2;
      if (y + rowH > MAX_Y) {
        doc.addPage();
        drawHeader();
        drawHead();
        doc.setFont('helvetica', 'normal').setFontSize(7.2);
      }
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 253);
        doc.rect(ML, y, W, rowH, 'F');
      }
      doc.setTextColor(27, 45, 64);
      let x = ML;
      cols.forEach((c, ci) => {
        wrapped[ci].forEach((part, li) => doc.text(part, x + 1.4, y + 1.6 + 3.4 * (li + 0.78)));
        x += c.w;
      });
      doc.setDrawColor(220, 228, 236).setLineWidth(0.18);
      doc.line(ML, y + rowH, ML + W, y + rowH);
      y += rowH;
    });
  }

  // Bloque de firmas en última página si cabe
  if (y + 18 > PH - 14) {
    doc.addPage();
    drawHeader();
  }
  const sigY = Math.min(PH - 24, y + 8);
  doc.setDrawColor(195, 208, 222).setLineWidth(0.25);
  doc.line(ML, sigY + 9, ML + 85, sigY + 9);
  doc.line(ML + 105, sigY + 9, ML + 190, sigY + 9);
  doc.setFont('helvetica', 'normal').setFontSize(7.5).setTextColor(80, 96, 112);
  doc.text(`Facultativo: ${b.vet || '—'}${staffCol ? ' · ' + staffCol : ''}`, ML, sigY + 12.5);
  doc.text(`Conforme entidad / propietario: ${client?.name || '—'}`, ML + 105, sigY + 12.5);

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PH - 10, PW - MR, PH - 10);
    doc.setFont('helvetica', 'normal').setFontSize(7.4).setTextColor(95, 108, 118);
    doc.text(`${legalName} (${cif}) · Parte de Consultas en Lote ${b.id || ''}`, ML, PH - 6);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 6, { align: 'right' });
  }

  saveBlob(doc.output('blob'), `Parte_Lote_${safeId}_${dateTag}.pdf`);
}
