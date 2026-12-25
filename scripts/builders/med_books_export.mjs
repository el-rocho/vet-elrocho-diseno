// Registros sanitarios oficiales de medicamentos (PDF A4 horizontal y CSV UTF-8 BOM ';')
// 1) Registro de Medicamentos Controlados (Estupefacientes RD 1675/2012, Psicótropos RD 2829/1977 y Otros controles especiales)
// 2) Registro Informatizado de Transacciones de Medicamentos Veterinarios (Art. 23 RD 666/2023 · conservación 5 años)
// Compartido entre Almacén -> Medicamentos y Informes (Libros Oficiales + Gestión y Economía).

export function buildMedTransactionsData(state, { controlledOnly = false, includeAntibiotics = false, typeFilter = 'all', dateFrom = '', dateTo = '' } = {}) {
  const CONTROLLED_TYPES = new Set(['Estupefaciente', 'Psicótropo', 'Otros controles especiales']);
  if (includeAntibiotics) CONTROLLED_TYPES.add('Antibiótico');

  const meds = Array.isArray(state?.medications) ? state.medications : [];
  const rxs = Array.isArray(state?.prescriptions) ? state.prescriptions : [];
  const movs = Array.isArray(state?.stockMovements) ? state.stockMovements : [];
  const visits = Array.isArray(state?.visits) ? state.visits : [];
  const pets = Array.isArray(state?.pets) ? state.pets : [];
  const clients = Array.isArray(state?.clients) ? state.clients : [];
  const suppliers = Array.isArray(state?.suppliers) ? state.suppliers : [];
  const staff = Array.isArray(state?.staff) ? state.staff : [];

  const medById = new Map(meds.map(m => [m.id, m]));
  const medByName = new Map(meds.map(m => [String(m.name || '').toLowerCase(), m]));
  const petById = new Map(pets.map(p => [p.id, p]));
  const cliById = new Map(clients.map(c => [c.id, c]));
  const supById = new Map(suppliers.map(s => [s.id, s]));
  const staffByName = new Map(staff.map(s => [String(s.name || '').toLowerCase(), s]));

  const normIso = (d) => {
    if (!d) return '';
    const s = String(d).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (m) return `${m[3]}-${m[2]}-${m[1]}`;
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const p = s.toLowerCase().split(/\s+/);
    if (p.length >= 3) {
      const mi = months.findIndex(x => p[1].startsWith(x));
      if (mi >= 0) return `${p[2]}-${String(mi + 1).padStart(2, '0')}-${String(p[0]).padStart(2, '0')}`;
    }
    return '';
  };

  const matchType = (t) => {
    const type = t || 'Ordinario';
    if (controlledOnly && !CONTROLLED_TYPES.has(type)) return false;
    if (typeFilter && typeFilter !== 'all' && type !== typeFilter) return false;
    return true;
  };
  const matchDate = (iso) => {
    if (!iso) return !dateFrom && !dateTo;
    if (dateFrom && iso < dateFrom) return false;
    if (dateTo && iso > dateTo) return false;
    return true;
  };

  const inventoryRows = meds
    .filter(m => matchType(m.type))
    .map(m => {
      const sup = supById.get(m.supplierId);
      return {
        id: m.id,
        name: m.name || '—',
        active: m.active || '',
        presentation: m.presentation || '',
        regNumber: m.regNumber || '',
        type: m.type || 'Ordinario',
        subtype: m.subtype || '',
        lab: m.lab || '',
        supplierName: sup?.name || m.lab || '—',
        batch: m.batch || '—',
        expiry: m.expiry || '—',
        stock: Number(m.stock) || 0,
        minStock: Number(m.minStock) || 0,
        location: m.location || 'Botiquín clínico',
        controlNote: m.controlNote || '',
      };
    });

  const transactions = [];

  // 1) Movimientos de stock de medicamentos (entradas, reposiciones, ajustes, bajas)
  for (const mv of movs) {
    if (mv.kind !== 'med') continue;
    const med = medById.get(mv.itemId) || medByName.get(String(mv.itemName || '').toLowerCase());
    const medType = med?.type || 'Ordinario';
    if (!matchType(medType)) continue;
    const iso = normIso(mv.dateIso || mv.date);
    if (!matchDate(iso)) continue;
    const delta = Number(mv.delta) || 0;
    const sup = med ? supById.get(med.supplierId) : null;
    transactions.push({
      dateIso: iso,
      txType: delta > 0 ? 'Entrada / Compra' : (delta < 0 ? 'Salida / Ajuste' : 'Recuento'),
      medName: med?.name || mv.itemName || '—',
      presentation: med?.presentation || '',
      regNumber: med?.regNumber || '',
      medType,
      batch: med?.batch || '—',
      expiry: med?.expiry || '—',
      qtyLabel: (delta > 0 ? '+' : '') + delta + ' ud.',
      balanceAfter: mv.newStock != null ? String(mv.newStock) + ' ud.' : '',
      party: delta > 0 ? (sup?.name || med?.lab || 'Proveedor') : 'Botiquín interno',
      partyId: delta > 0 ? (sup?.cif || '') : '',
      patient: '—',
      vet: mv.user || 'Equipo clínica',
      vetCol: staffByName.get(String(mv.user || '').toLowerCase())?.collegiateNumber || '',
      ref: mv.id || 'MOV',
      notes: [mv.reason, mv.note].filter(Boolean).join(' · '),
    });
  }

  // 2) Prescripciones / Recetas
  for (const rx of rxs) {
    const med = medById.get(rx.medId) || medByName.get(String(rx.medName || '').toLowerCase());
    const medType = rx.medType || med?.type || 'Ordinario';
    if (!matchType(medType)) continue;
    const iso = normIso(rx.dateIso || rx.date);
    if (!matchDate(iso)) continue;
    const pet = petById.get(rx.petId);
    const cli = cliById.get(rx.clientId || pet?.clientId);
    transactions.push({
      dateIso: iso,
      txType: 'Prescripción / Receta',
      medName: rx.medName || med?.name || '—',
      presentation: med?.presentation || '',
      regNumber: rx.regNumber || med?.regNumber || '',
      medType,
      batch: rx.batch || med?.batch || '—',
      expiry: med?.expiry || '—',
      qtyLabel: rx.dosage || '1 env./pauta',
      balanceAfter: med ? String(med.stock) + ' ud.' : '',
      party: cli?.name || 'Propietario',
      partyId: cli?.dni || '',
      patient: pet ? `${pet.name}${pet.chip ? ' · ' + pet.chip : ''}` : '—',
      vet: rx.vet || '—',
      vetCol: rx.vetCol || staffByName.get(String(rx.vet || '').toLowerCase())?.collegiateNumber || '',
      ref: rx.id || 'RX',
      notes: [rx.status, rx.notes].filter(Boolean).join(' · '),
    });
  }

  // 3) Administraciones en clínica registradas en consultas (concepts / clinicMed)
  for (const v of visits) {
    const iso = normIso(v.date);
    if (!matchDate(iso)) continue;
    const pet = petById.get(v.petId);
    const cli = cliById.get(v.clientId || pet?.clientId);
    const vetStaff = staffByName.get(String(v.vet || '').toLowerCase());
    const usedIds = new Set();
    for (const c of (v.concepts || [])) {
      const med = (c.medId && medById.get(c.medId)) || meds.find(m => c.desc && String(c.desc).toLowerCase().includes(String(m.name || '').toLowerCase()));
      if (!med || usedIds.has(med.id)) continue;
      if (!matchType(med.type)) continue;
      usedIds.add(med.id);
      transactions.push({
        dateIso: iso,
        txType: 'Administración clínica',
        medName: med.name,
        presentation: med.presentation || '',
        regNumber: med.regNumber || '',
        medType: med.type || 'Ordinario',
        batch: med.batch || '—',
        expiry: med.expiry || '—',
        qtyLabel: `${c.qty || 1} ud./dosis`,
        balanceAfter: String(med.stock) + ' ud.',
        party: cli?.name || 'Propietario',
        partyId: cli?.dni || '',
        patient: pet ? `${pet.name}${pet.chip ? ' · ' + pet.chip : ''}` : '—',
        vet: v.vet || '—',
        vetCol: vetStaff?.collegiateNumber || '',
        ref: v.id || 'VIS',
        notes: v.reason || 'Botiquín clínica (Art. 32.1 RD 666/2023)',
      });
    }
  }

  transactions.sort((a, b) => String(b.dateIso || '').localeCompare(String(a.dateIso || '')) || String(a.ref || '').localeCompare(String(b.ref || '')));

  return { inventoryRows, transactions };
}

export async function exportMedRegisterBook({ kind = 'transactions', format = 'pdf', inventoryRows = [], transactions = [], clinic, filterSummary = '' }) {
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

  const isControlled = kind === 'controlled';
  const csvCell = v => {
    const s = String(v ?? '');
    const safe = /^[=+@]/.test(s) ? "'" + s : s;
    return /[;"\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  };
  const fmtDate = iso => {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : (iso || '—');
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
  const todayIso = new Date().toLocaleDateString('sv-SE');
  const generatedStr = new Date().toLocaleDateString('es-ES');
  const fileBase = isControlled
    ? `Registro_Medicamentos_Controlados_${todayIso}`
    : `Registro_Transacciones_Medicamentos_RD666_${todayIso}`;

  if (format === 'csv') {
    const headers = [
      'Fecha', 'Tipo de transacción', 'Medicamento', 'Presentación', 'N.º Registro CIMAVet',
      'Clasificación', 'Lote', 'Caducidad', 'Cantidad / Posología', 'Saldo stock',
      'Proveedor / Propietario', 'NIF / CIF', 'Paciente / Microchip',
      'Facultativo', 'N.º Colegiado', 'Referencia / N.º Receta', 'Observaciones',
    ];
    const lines = [headers.map(csvCell).join(';')];
    for (const r of transactions) {
      lines.push([
        fmtDate(r.dateIso), r.txType, r.medName, r.presentation || '', r.regNumber || '',
        r.medType || '', r.batch || '', r.expiry || '', r.qtyLabel || '', r.balanceAfter || '',
        r.party || '', r.partyId || '', r.patient || '',
        r.vet || '', r.vetCol || '', r.ref || '', r.notes || '',
      ].map(csvCell).join(';'));
    }
    if (!transactions.length && inventoryRows.length) {
      for (const m of inventoryRows) {
        lines.push([
          generatedStr, 'Existencias en botiquín', m.name, m.presentation, m.regNumber,
          m.type, m.batch, m.expiry, String(m.stock) + ' ud.', String(m.stock) + ' ud.',
          m.supplierName, '', '—', '—', '', m.id, m.controlNote || m.location,
        ].map(csvCell).join(';'));
      }
    }
    saveBlob(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' }), fileBase + '.csv');
    return;
  }

  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const doc = new jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const title = isControlled
    ? 'LIBRO REGISTRO DE MEDICAMENTOS CONTROLADOS (ESTUPEFACIENTES Y PSICÓTROPOS)'
    : 'REGISTRO INFORMATIZADO DE TRANSACCIONES DE MEDICAMENTOS VETERINARIOS (RD 666/2023)';
  const subtitle = isControlled
    ? `RD 1675/2012 · RD 2829/1977 · ${filterSummary || 'Sustancias sometidas a control especial'}`
    : `Art. 23 RD 666/2023 · Conservación obligatoria 5 años · ${filterSummary || 'Entradas, salidas y prescripciones'}`;
  doc.setProperties({ title, creator: tradeName || 'VetElRocho' });

  const PW = 297, PH = 210, ML = 12, MR = 12, W = PW - ML - MR, MAX_Y = PH - 16;
  const headerRgb = isControlled ? [122, 42, 42] : [0, 92, 85];
  let y = 0;

  function drawHeader() {
    doc.setFillColor(...headerRgb);
    doc.rect(0, 0, PW, 17, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(10.8).setTextColor(255, 255, 255);
    doc.text(title, ML, 7.6);
    doc.setFont('helvetica', 'normal').setFontSize(7.9).setTextColor(235, 240, 242);
    doc.text(subtitle, ML, 13.2);
    doc.setFont('helvetica', 'bold').setFontSize(9.2).setTextColor(255, 255, 255);
    doc.text(tradeName, PW - MR, 7.6, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(7.8).setTextColor(235, 240, 242);
    doc.text(`NIF/CIF ${cif} · Reg. Sanitario ${regSan} · ${generatedStr}`, PW - MR, 13.2, { align: 'right' });
    doc.setTextColor(33, 53, 59);
    y = 22.5;
  }
  function ensureSpace(h) { if (y + h > MAX_Y) { doc.addPage(); drawHeader(); } }
  function secHead(t, sub = '') {
    ensureSpace(13);
    doc.setFont('helvetica', 'bold').setFontSize(9.8).setTextColor(...headerRgb);
    doc.text(t, ML, y);
    if (sub) { doc.setFont('helvetica', 'normal').setFontSize(7.8).setTextColor(90, 104, 112); doc.text(sub, PW - MR, y, { align: 'right' }); }
    y += 1.8;
    doc.setDrawColor(200, 210, 218).setLineWidth(0.28);
    doc.line(ML, y, PW - MR, y);
    y += 3.5;
    doc.setTextColor(33, 53, 59);
  }
  function drawTable(cols, rows) {
    const drawTh = () => {
      doc.setFillColor(238, 243, 247);
      doc.rect(ML, y, W, 6.2, 'F');
      doc.setFont('helvetica', 'bold').setFontSize(7.2).setTextColor(30, 50, 62);
      let x = ML;
      for (const c of cols) {
        if (c.align === 'right') doc.text(c.label, x + c.w - 1.3, y + 4.2, { align: 'right' });
        else doc.text(c.label, x + 1.3, y + 4.2);
        x += c.w;
      }
      doc.setDrawColor(196, 208, 218).setLineWidth(0.25);
      doc.line(ML, y + 6.2, ML + W, y + 6.2);
      y += 6.2;
    };
    ensureSpace(12);
    drawTh();
    if (!rows.length) {
      doc.setFont('helvetica', 'italic').setFontSize(8.2).setTextColor(100, 112, 120);
      doc.text('Sin registros en el ámbito seleccionado.', ML + 2, y + 5.2);
      y += 9;
      return;
    }
    rows.forEach((cells, idx) => {
      doc.setFont('helvetica', 'normal').setFontSize(7.1);
      const wrapped = cells.map((t, i) => doc.splitTextToSize(String(t ?? ''), cols[i].w - 2.2));
      const maxL = Math.max(1, ...wrapped.map(a => a.length));
      const rh = Math.max(5.5, maxL * 3.3 + 2);
      if (y + rh > MAX_Y) { doc.addPage(); drawHeader(); drawTh(); }
      if (idx % 2) { doc.setFillColor(250, 252, 254); doc.rect(ML, y, W, rh, 'F'); }
      doc.setTextColor(33, 53, 59);
      let x = ML;
      cells.forEach((_, i) => {
        const tx = cols[i].align === 'right' ? x + cols[i].w - 1.3 : x + 1.3;
        wrapped[i].forEach((ln, li) => {
          doc.text(ln, tx, y + 3.6 + li * 3.3, cols[i].align === 'right' ? { align: 'right' } : undefined);
        });
        x += cols[i].w;
      });
      doc.setDrawColor(232, 238, 244).setLineWidth(0.15);
      doc.line(ML, y + rh, ML + W, y + rh);
      y += rh;
    });
    y += 4;
  }

  drawHeader();

  // Bloque 1: Registro cronológico de transacciones / movimientos y salidas
  secHead('1. Registro cronológico de transacciones, prescripciones y movimientos', `${transactions.length} registro${transactions.length === 1 ? '' : 's'}`);
  const txCols = [
    { label: 'Fecha', w: 19 },
    { label: 'Tipo', w: 28 },
    { label: 'Medicamento / Reg. CIMAVet', w: 48 },
    { label: 'Clasificación', w: 23 },
    { label: 'Lote / Cad.', w: 25 },
    { label: 'Cant. / Pauta', w: 29 },
    { label: 'Proveedor / Propietario', w: 35 },
    { label: 'Paciente / Chip', w: 28 },
    { label: 'Facultativo / Ref.', w: 0 },
  ];
  txCols[txCols.length - 1].w = W - txCols.slice(0, -1).reduce((a, c) => a + c.w, 0);
  drawTable(txCols, transactions.map(r => [
    fmtDate(r.dateIso),
    r.txType,
    `${r.medName}${r.regNumber ? ' (' + r.regNumber + ')' : ''}`,
    r.medType,
    `${r.batch}${r.expiry && r.expiry !== '—' ? ' · ' + r.expiry : ''}`,
    `${r.qtyLabel}${r.balanceAfter ? ' [Saldo ' + r.balanceAfter + ']' : ''}`,
    `${r.party}${r.partyId ? ' (' + r.partyId + ')' : ''}`,
    r.patient,
    `${r.vet}${r.vetCol ? ' · ' + r.vetCol : ''}${r.ref ? ' · ' + r.ref : ''}`,
  ]));

  // Bloque 2: Saldo actual de existencias en botiquín
  secHead(isControlled ? '2. Existencias actuales de medicamentos controlados en botiquín' : '2. Situación actual de existencias en botiquín', `${inventoryRows.length} referencia${inventoryRows.length === 1 ? '' : 's'}`);
  const invCols = [
    { label: 'Medicamento / Principio activo', w: 58 },
    { label: 'Reg. CIMAVet', w: 26 },
    { label: 'Clasificación / Subtipo', w: 38 },
    { label: 'Lote', w: 22 },
    { label: 'Caducidad', w: 20 },
    { label: 'Stock', w: 16, align: 'right' },
    { label: 'Ubicación / Custodia', w: 42 },
    { label: 'Proveedor / Lab.', w: 0 },
  ];
  invCols[invCols.length - 1].w = W - invCols.slice(0, -1).reduce((a, c) => a + c.w, 0);
  drawTable(invCols, inventoryRows.map(m => [
    `${m.name}${m.active ? ' · ' + m.active : ''}`,
    m.regNumber || '—',
    `${m.type}${m.subtype ? ' · ' + m.subtype : ''}`,
    m.batch,
    m.expiry,
    String(m.stock) + ' ud.',
    [m.location, m.controlNote].filter(Boolean).join(' · '),
    m.supplierName,
  ]));

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PH - 11, PW - MR, PH - 11);
    doc.setFont('helvetica', 'normal').setFontSize(7.3).setTextColor(95, 108, 118);
    doc.text(`${legalName} (${cif}) · Reg. Sanitario ${regSan} · Conservar a disposición de las autoridades sanitarias durante 5 años (RD 666/2023)`, ML, PH - 6.8);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 6.8, { align: 'right' });
  }

  saveBlob(doc.output('blob'), fileBase + '.pdf');
}
