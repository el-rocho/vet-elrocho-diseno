// Exportación Excel (.xlsx) de facturas emitidas y borradores en carga diferida (ExcelJS).
export async function exportBillingExcel(rows, clinicName, notice) {
  function load(key, path) {
    if (window[key]) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/' + path;
      s.onload = resolve;
      s.onerror = reject;
      document.head.append(s);
    });
  }
  if (!rows.length) return;
  try {
    notice('Preparando Excel…');
    await load('ExcelJS', 'exceljs@4.4.0/dist/exceljs.min.js');
    const wb = new ExcelJS.Workbook();
    wb.creator = clinicName || 'VetElRocho';
    wb.created = new Date();

    function addSheet(name, headers, dataRows) {
      const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
      ws.addRows([headers, ...dataRows]);
      ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF164F8C' } };
      ws.columns.forEach(col => {
        const maxLen = Math.max(12, ...col.values.filter(Boolean).map(v => String(v).length + 3));
        col.width = Math.min(52, maxLen);
      });
    }

    const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
    addSheet(
      'Facturas',
      ['Documento', 'Tipo', 'Actividad', 'Fecha expedición', 'Fecha operación', 'Cliente pagador', 'NIF / CIF', 'Paciente / Origen', 'Descuentos (base)', 'Base 0%', 'Base 10%', 'IVA 10%', 'Base 21%', 'IVA 21%', 'Total', 'Cobrado', 'Pendiente', 'Estado cobro', 'Medio pago', 'Rectifica a'],
      rows.map(r => [
        r.inv.isDraft ? 'Borrador (' + r.inv.id + ')' : r.inv.id,
        r.docTypeLabel,
        r.activityLabel,
        r.date ? formatIsoDateEs(r.date) : (r.inv.date || ''),
        r.opDate ? formatIsoDateEs(r.opDate) : '',
        r.payer?.name || '',
        r.payer?.dni || '',
        r.inv.petLabel || r.inv.origin || '',
        r2(r.br.discountBase),
        r2(r.br.base0),
        r2(r.br.base10),
        r2(r.br.iva10),
        r2(r.br.base21),
        r2(r.br.iva21),
        r2(r.br.total),
        r2(r.paid),
        r2(r.pending),
        r.payLabel,
        r.inv.method || '—',
        r.inv.corrects || '',
      ])
    );

    const byAct = new Map();
    for (const r of rows) {
      if (r.inv.isDraft || r.inv.status === 'Anulada') continue;
      const cur = byAct.get(r.activityLabel) || { count: 0, base: 0, iva10: 0, iva21: 0, total: 0, paid: 0, pending: 0 };
      cur.count++;
      cur.base += r.br.base;
      cur.iva10 += r.br.iva10;
      cur.iva21 += r.br.iva21;
      cur.total += r.br.total;
      cur.paid += r.paid;
      cur.pending += r.pending;
      byAct.set(r.activityLabel, cur);
    }
    addSheet(
      'Resumen por actividad',
      ['Actividad económica', 'Facturas vigentes', 'Base imponible', 'IVA 10%', 'IVA 21%', 'Total facturado', 'Cobrado', 'Por cobrar'],
      [...byAct.entries()].map(([label, v]) => [label, v.count, r2(v.base), r2(v.iva10), r2(v.iva21), r2(v.total), r2(v.paid), r2(v.pending)])
    );

    const paidRows = rows.filter(r => r.paid > 0 && r.inv.status !== 'Anulada');
    addSheet(
      'Cobros',
      ['Documento', 'Fecha', 'Actividad', 'Cliente pagador', 'Medio de pago', 'Total documento', 'Importe cobrado', 'Pendiente'],
      paidRows.map(r => [
        r.inv.isDraft ? 'Borrador (' + r.inv.id + ')' : r.inv.id,
        r.date ? formatIsoDateEs(r.date) : (r.inv.date || ''),
        r.activityLabel,
        r.payer?.name || '',
        r.inv.method || '—',
        r2(r.br.total),
        r2(r.paid),
        r2(r.pending),
      ])
    );

    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const a = document.createElement('a');
    const today = new Date().toLocaleDateString('sv-SE');
    a.href = URL.createObjectURL(blob);
    a.download = `Facturacion-${today}.xlsx`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    notice('');
  } catch {
    notice('No se pudo exportar el archivo Excel. Comprueba la conexión e inténtalo de nuevo.');
  }
}
