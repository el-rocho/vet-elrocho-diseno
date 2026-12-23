// Libro registro de recetas prescritas en PDF (A4 horizontal) y CSV estándar (UTF-8 BOM, ';').
export async function exportRxBook({ format, rows, clinic, filterSummary }) {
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

  const cfg = clinic || {};
  const legalName = cfg.legalName || cfg.name || 'Clínica veterinaria';
  const tradeName = cfg.name || '';
  const cif = cfg.cif || '—';
  const regSan = cfg.sanitaryRegistry || '—';
  const today = new Date().toLocaleDateString('sv-SE');
  const generatedStr = new Date().toLocaleDateString('es-ES');
  const list = Array.isArray(rows) ? rows : [];

  if (format === 'csv') {
    const headers = [
      'N.º Receta', 'Fecha', 'Medicamento', 'N.º Registro CIMAVet', 'Clasificación',
      'Paciente', 'Especie / Raza', 'Microchip', 'Propietario', 'NIF / DNI',
      'Posología', 'Facultativo', 'N.º Colegiado', 'Control / Estado', 'Observaciones',
    ];
    const lines = [headers.map(csvCell).join(';')];
    for (const r of list) {
      lines.push([
        r.id, r.date, r.medName, r.regNumber || '', r.medType || '',
        r.petName || '', r.petSpeciesBreed || '', r.petChip || '',
        r.clientName || '', r.clientDni || '',
        r.dosage || '', r.vet || '', r.vetCol || '', r.status || '', r.notes || '',
      ].map(csvCell).join(';'));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    saveBlob(blob, `Libro_Recetas_${today}.csv`);
    return;
  }

  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const doc = new jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const title = 'LIBRO REGISTRO DE RECETAS VETERINARIAS PRESCRITAS';
  doc.setProperties({ title, creator: tradeName || legalName || 'VetElRocho' });

  const PW = 297, PH = 210, ML = 12, MR = 12, W = PW - ML - MR, MAX_Y = PH - 16;
  let y = 0;

  function drawHeader() {
    doc.setFillColor(0, 92, 85);
    doc.rect(0, 0, PW, 17, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(11.5).setTextColor(255, 255, 255);
    doc.text(title, ML, 7.8);
    doc.setFont('helvetica', 'normal').setFontSize(8.2).setTextColor(218, 240, 238);
    doc.text(`${filterSummary || 'Listado de recetas'} · ${list.length} receta${list.length === 1 ? '' : 's'}`, ML, 13.2);
    doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(255, 255, 255);
    doc.text(tradeName || legalName, PW - MR, 7.8, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(218, 240, 238);
    doc.text(`NIF/CIF ${cif} · Reg. Sanitario ${regSan} · ${generatedStr}`, PW - MR, 13.2, { align: 'right' });
    doc.setTextColor(33, 53, 59);
    y = 23;
  }

  drawHeader();

  const cols = [
    { label: 'N.º Receta', w: 22 },
    { label: 'Fecha', w: 21 },
    { label: 'Medicamento / Reg.', w: 46 },
    { label: 'Clasificación', w: 24 },
    { label: 'Paciente / Chip', w: 34 },
    { label: 'Propietario / NIF', w: 38 },
    { label: 'Posología', w: 40 },
    { label: 'Facultativo', w: 28 },
    { label: 'Control', w: 20 },
  ];

  const drawHead = () => {
    doc.setFillColor(235, 245, 244);
    doc.rect(ML, y, W, 6.5, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(7.4).setTextColor(18, 68, 64);
    let x = ML;
    for (const c of cols) {
      doc.text(c.label, x + 1.4, y + 4.4);
      x += c.w;
    }
    doc.setDrawColor(190, 214, 212).setLineWidth(0.25);
    doc.line(ML, y + 6.5, ML + W, y + 6.5);
    y += 6.5;
  };
  drawHead();

  if (!list.length) {
    doc.setFont('helvetica', 'italic').setFontSize(8.5).setTextColor(95, 108, 118);
    doc.text('No hay recetas que coincidan con el filtro aplicado.', ML + 2, y + 6);
  } else {
    list.forEach((r, idx) => {
      const cells = [
        r.id || '—',
        r.date || '—',
        `${r.medName || '—'}${r.regNumber ? ' (' + r.regNumber + ')' : ''}`,
        r.medType || '—',
        `${r.petName || '—'}${r.petChip ? ' · ' + r.petChip : ''}`,
        `${r.clientName || '—'}${r.clientDni ? ' (' + r.clientDni + ')' : ''}`,
        r.dosage || '—',
        `${r.vet || '—'}${r.vetCol ? ' (' + r.vetCol + ')' : ''}`,
        r.status || '—',
      ];
      doc.setFont('helvetica', 'normal').setFontSize(7.2);
      const wrapped = cols.map((c, ci) => doc.splitTextToSize(String(cells[ci]), Math.max(6, c.w - 2.8)));
      const rowH = Math.max(1, ...wrapped.map(w => w.length)) * 3.4 + 3;
      if (y + rowH > MAX_Y) { doc.addPage(); drawHeader(); drawHead(); doc.setFont('helvetica', 'normal').setFontSize(7.2); }
      if (idx % 2 === 1) { doc.setFillColor(248, 251, 251); doc.rect(ML, y, W, rowH, 'F'); }
      doc.setTextColor(33, 53, 59);
      let x = ML;
      cols.forEach((c, ci) => {
        wrapped[ci].forEach((part, li) => doc.text(part, x + 1.4, y + 1.5 + 3.4 * (li + 0.78)));
        x += c.w;
      });
      doc.setDrawColor(220, 229, 229).setLineWidth(0.18);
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
    doc.text(`${legalName} (${cif}) · Libro registro de recetas veterinarias · Uso orientativo`, ML, PH - 6.8);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 6.8, { align: 'right' });
  }

  saveBlob(doc.output('blob'), `Libro_Recetas_${today}.pdf`);
}
