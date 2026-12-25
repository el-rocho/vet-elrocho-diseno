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
    const fmtPct = r => {
      const n = Math.round((Number(r) || 0) * 100) / 100;
      return Math.abs(n - Math.round(n)) < 1e-6 ? String(Math.round(n)) : n.toFixed(2).replace(/0$/, '').replace('.', ',');
    };
    const rateSet = new Set([0, 10, 21]);
    for (const r of rows) {
      for (const b of (r.br?.vatBuckets || [])) rateSet.add(Number(b.rate));
    }
    const rates = [...rateSet].sort((a, b) => a - b);
    const vatHeaders = rates.flatMap(rt => rt === 0 ? ['Base 0%'] : [`Base ${fmtPct(rt)}%`, `IVA ${fmtPct(rt)}%`]);
    const headers = [
      'Documento', 'Tipo', 'Actividad', 'Fecha expedición', 'Fecha operación',
      'Cliente pagador', 'NIF / CIF', 'Paciente / Origen', 'Descuentos (base)',
      ...vatHeaders,
      'Base imponible total', 'IVA total', 'Total factura (IVA incl.)',
      'Retención IRPF (%)', 'Retención IRPF (€)', 'Total a pagar',
      'Cobrado', 'Pendiente', 'Estado cobro', 'Medio pago', 'Rectifica a',
    ];
    const lines = [headers.map(csvCell).join(';')];
    for (const r of rows) {
      const bMap = new Map((r.br?.vatBuckets || []).map(b => [Number(b.rate), b]));
      const vatCells = rates.flatMap(rt => {
        const b = bMap.get(rt) || { base: 0, vat: 0 };
        return rt === 0 ? [csvNum(b.base)] : [csvNum(b.base), csvNum(b.vat)];
      });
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
        ...vatCells,
        csvNum(r.br.base),
        csvNum(r.br.iva),
        csvNum(r.br.total),
        r.br.irpfRate ? fmtPct(r.br.irpfRate) : '0',
        csvNum(r.br.irpfAmount || 0),
        csvNum(r.br.payableTotal ?? r.br.total),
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
