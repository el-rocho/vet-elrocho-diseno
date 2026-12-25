// Exportación CSV estándar (UTF-8 BOM, separador ';') de facturas emitidas y borradores.
export async function exportBillingCsv(rows, clinicName, notice) {
  if (!rows || !rows.length) return;
  try {
    const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
    const csvNum = n => r2(n).toFixed(2).replace('.', ',');
    const csvCell = v => {
      const s = String(v ?? '');
      const safe = /^[=+@]/.test(s) ? "'" + s : s;
      return /[;"\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
    };
    const headers = [
      'Documento', 'Tipo', 'Actividad', 'Fecha expedición', 'Fecha operación',
      'Cliente pagador', 'NIF / CIF', 'Paciente / Origen', 'Descuentos (base)',
      'Base 0%', 'Base 10%', 'IVA 10%', 'Base 21%', 'IVA 21%',
      'Total', 'Cobrado', 'Pendiente', 'Estado cobro', 'Medio pago', 'Rectifica a',
    ];
    const lines = [headers.map(csvCell).join(';')];
    for (const r of rows) {
      lines.push([
        r.inv.isDraft ? 'Borrador (' + r.inv.id + ')' : r.inv.id,
        r.docTypeLabel,
        r.activityLabel,
        r.date ? formatIsoDateEs(r.date) : (r.inv.date || ''),
        r.opDate ? formatIsoDateEs(r.opDate) : '',
        r.payer?.name || '',
        r.payer?.dni || '',
        r.inv.petLabel || r.inv.origin || '',
        csvNum(r.br.discountBase),
        csvNum(r.br.base0),
        csvNum(r.br.base10),
        csvNum(r.br.iva10),
        csvNum(r.br.base21),
        csvNum(r.br.iva21),
        csvNum(r.br.total),
        csvNum(r.paid),
        csvNum(r.pending),
        r.payLabel,
        r.inv.method || '—',
        r.inv.corrects || '',
      ].map(csvCell).join(';'));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    const today = new Date().toLocaleDateString('sv-SE');
    a.href = URL.createObjectURL(blob);
    a.download = `Facturacion-${today}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    if (notice) notice('');
  } catch {
    if (notice) notice('No se pudo exportar el archivo CSV. Inténtalo de nuevo.');
  }
}
