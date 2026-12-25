// Motor de analítica, gráficos SVG interactivos (sin dependencias externas) y exportación
// del Resumen Ejecutivo (PDF / CSV) para Informes -> Análisis y Gráficos (Fase 2).
// Autocontenido para serialización inline en Informes.html.

export function buildAnalyticsModule() {
  const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
  const eur = n => r2(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const eurCompact = n => {
    const v = Number(n) || 0;
    if (Math.abs(v) >= 1000) return (v / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + 'k €';
    return Math.round(v).toLocaleString('es-ES') + ' €';
  };
  const pct = (part, tot) => tot > 0 ? Math.round((part / tot) * 1000) / 10 : 0;
  const csvNum = n => r2(n).toFixed(2).replace('.', ',');
  const monthsShort = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const monthsLower = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  function normIso(d) {
    if (!d) return '';
    const s = String(d).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (m) return `${m[3]}-${m[2]}-${m[1]}`;
    const p = s.toLowerCase().split(/\s+/);
    if (p.length >= 3) {
      const mi = monthsLower.findIndex(x => p[1].startsWith(x));
      if (mi >= 0) return `${p[2]}-${String(mi + 1).padStart(2, '0')}-${String(Number(p[0]) || 1).padStart(2, '0')}`;
    }
    return '';
  }

  function computeAnalytics(state, { yearFilter = String(new Date().getFullYear()), activityFilter = 'all' } = {}) {
    const clinicCfg = state.clinic || {};
    const allActs = clinicCfg.economicActivities || [];
    const actById = new Map(allActs.map(a => [a.id, a]));
    const isAllYears = yearFilter === 'all';
    const targetYear = isAllYears ? new Date().getFullYear() : Number(yearFilter);

    // 1. Facturas emitidas vigentes
    const invAll = (state.invoices || []).map(inv => {
      const br = calcInvoiceBreakdown(inv.items || [], inv);
      const actId = inv.activityId || (inv.saleId ? 'shop' : (inv.groomingId ? 'grooming' : 'vet'));
      const dateIso = normIso(inv.date);
      const y = dateIso ? Number(dateIso.slice(0, 4)) : targetYear;
      const m = dateIso ? Number(dateIso.slice(5, 7)) : 1;
      const isDraft = !!inv.isDraft || inv.status === 'Borrador';
      const isCancelled = inv.status === 'Anulada';
      const paid = r2(inv.paidAmount || 0);
      const pending = isCancelled ? 0 : Math.max(0, r2(br.payableTotal - paid));
      return { inv, br, actId, dateIso, y, m, isDraft, isCancelled, paid, pending };
    });

    const invIssued = invAll.filter(r =>
      !r.isDraft && !r.isCancelled &&
      (isAllYears || r.y === targetYear) &&
      (activityFilter === 'all' || r.actId === activityFilter)
    );

    // 2. Gastos
    const expFiltered = (state.expenses || []).map(x => {
      const iso = normIso(x.date);
      const fy = Number(x.fy ?? (iso ? Number(iso.slice(0, 4)) : targetYear));
      const m = iso ? Number(iso.slice(5, 7)) : 1;
      return { ...x, iso, fy, m, baseEur: (Number(x.base) || 0) / 100, totalEur: (Number(x.total) || 0) / 100 };
    }).filter(x =>
      (isAllYears || x.fy === targetYear) &&
      (activityFilter === 'all' || x.activity === activityFilter || x.activity === 'common')
    );

    const incomeBase = r2(invIssued.reduce((s, r) => s + r.br.base, 0));
    const incomeTotal = r2(invIssued.reduce((s, r) => s + r.br.total, 0));
    const collectedTotal = r2(invIssued.reduce((s, r) => s + r.paid, 0));
    const pendingTotal = r2(invAll.filter(r => !r.isCancelled && (activityFilter === 'all' || r.actId === activityFilter)).reduce((s, r) => s + r.pending, 0));
    const expenseBase = r2(expFiltered.reduce((s, x) => s + x.baseEur, 0));
    const netMargin = r2(incomeBase - expenseBase);
    const marginPct = incomeBase > 0 ? Math.round((netMargin / incomeBase) * 1000) / 10 : 0;
    const avgTicket = invIssued.length ? r2(incomeTotal / invIssued.length) : 0;

    // Evolución mensual (12 meses)
    const monthly = monthsShort.map((label, idx) => {
      const m = idx + 1;
      const inc = r2(invIssued.filter(r => r.m === m).reduce((s, r) => s + r.br.base, 0));
      const exp = r2(expFiltered.filter(x => x.m === m).reduce((s, x) => s + x.baseEur, 0));
      return { month: m, label, income: inc, expense: exp, net: r2(inc - exp) };
    });

    // Facturación por actividad económica
    const actPalette = { vet: '#164f8c', shop: '#0f766e', grooming: '#6d28d9' };
    const byActivity = ['vet', 'shop', 'grooming'].map(id => {
      const list = invIssued.filter(r => r.actId === id);
      const val = r2(list.reduce((s, r) => s + r.br.base, 0));
      return {
        id,
        label: actById.get(id)?.name || (id === 'vet' ? 'Veterinaria' : id === 'shop' ? 'Tienda de mascotas' : 'Peluquería de mascotas'),
        color: actPalette[id],
        count: list.length,
        value: val,
        share: pct(val, incomeBase),
      };
    }).filter(x => x.value > 0 || activityFilter === 'all');

    // Top conceptos de gasto
    const expMap = new Map();
    for (const x of expFiltered) {
      const k = (x.concept || 'Sin clasificar').replace(/\.$/, '');
      expMap.set(k, r2((expMap.get(k) || 0) + x.baseEur));
    }
    const topExpenses = [...expMap.entries()]
      .map(([label, value]) => ({ label, value, share: pct(value, expenseBase) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    // Cobros por medio de pago
    const payMap = new Map();
    for (const r of invIssued) {
      if (r.paid <= 0) continue;
      const m = r.inv.method && r.inv.method !== '—' ? r.inv.method : 'Sin especificar';
      payMap.set(m, r2((payMap.get(m) || 0) + r.paid));
    }
    const payColors = { 'Tarjeta': '#164f8c', 'Efectivo': '#0f766e', 'Transferencia': '#6d28d9', 'Bizum': '#d97706' };
    const byPaymentMethod = [...payMap.entries()]
      .map(([label, value]) => ({ label, value, share: pct(value, collectedTotal), color: payColors[label] || '#64748b' }))
      .sort((a, b) => b.value - a.value);

    // Productividad por profesional (consultas + peluquerías + ventas + hospitalizaciones)
    const staffStatsMap = new Map();
    const touchStaff = (name, category = '') => {
      const k = String(name || '').trim();
      if (!k || k === '—') return null;
      if (!staffStatsMap.has(k)) {
        const stObj = (state.staff || []).find(s => s.name === k);
        staffStatsMap.set(k, { name: k, category: stObj?.category || category || 'Equipo', acts: 0, visits: 0, groomings: 0, sales: 0, stays: 0, revenue: 0 });
      }
      return staffStatsMap.get(k);
    };
    const invById = new Map(invAll.map(r => [r.inv.id, r]));
    for (const v of (state.visits || [])) {
      const iso = normIso(v.date);
      if (!isAllYears && iso && Number(iso.slice(0, 4)) !== targetYear) continue;
      const rec = touchStaff(v.vet, 'Veterinario');
      if (!rec) continue;
      rec.visits++;
      rec.acts++;
      const linked = v.invoiceId ? invById.get(v.invoiceId) : null;
      const amt = linked ? linked.br.total : (Number(v.total) || 0);
      rec.revenue = r2(rec.revenue + amt);
    }
    for (const g of (state.groomings || [])) {
      const iso = normIso(g.date);
      if (!isAllYears && iso && Number(iso.slice(0, 4)) !== targetYear) continue;
      const rec = touchStaff(g.staff, 'Peluquería');
      if (!rec) continue;
      rec.groomings++;
      rec.acts++;
      const amt = calcInvoiceBreakdown(g.items || []).total;
      rec.revenue = r2(rec.revenue + amt);
    }
    for (const sl of (state.sales || [])) {
      const iso = normIso(sl.date);
      if (!isAllYears && iso && Number(iso.slice(0, 4)) !== targetYear) continue;
      const rec = touchStaff(sl.staff, 'Recepción / Tienda');
      if (!rec) continue;
      rec.sales++;
      rec.acts++;
      const amt = calcInvoiceBreakdown(sl.items || []).total;
      rec.revenue = r2(rec.revenue + amt);
    }
    for (const h of (state.hospitalStays || [])) {
      const rec = touchStaff(h.vet, 'Veterinario');
      if (rec) { rec.stays++; rec.acts++; }
    }
    const staffRanking = [...staffStatsMap.values()]
      .map(s => ({ ...s, avgTicket: s.acts ? r2(s.revenue / s.acts) : 0 }))
      .sort((a, b) => b.revenue - a.revenue || b.acts - a.acts);

    // Agenda y tasa de inasistencias
    const appts = (state.appointments || []).filter(a => {
      const iso = normIso(a.date);
      return isAllYears || !iso || Number(iso.slice(0, 4)) === targetYear;
    });
    const apptCounts = {
      attended: appts.filter(a => ['Finalizada', 'En consulta', 'En espera'].includes(a.status)).length,
      scheduled: appts.filter(a => ['Confirmada', 'Programada'].includes(a.status)).length,
      cancelled: appts.filter(a => a.status === 'Cancelada').length,
      noshow: appts.filter(a => a.status === 'Inasistencia').length,
    };
    const closedAppts = apptCounts.attended + apptCounts.cancelled + apptCounts.noshow;
    const attendanceRate = closedAppts > 0 ? Math.round((apptCounts.attended / closedAppts) * 1000) / 10 : 100;
    const noshowRate = closedAppts > 0 ? Math.round((apptCounts.noshow / closedAppts) * 1000) / 10 : 0;

    // Hospitalización
    const cages = state.hospitalCages || [];
    const activeStays = (state.hospitalStays || []).filter(h => !h.dischargedAt && !/alta médica|alta voluntaria|deriv|fallec|anul/i.test(h.status || ''));
    const cageOccPct = cages.length ? Math.round((activeStays.length / cages.length) * 100) : 0;

    // Presupuestos y conversión
    const quotes = (state.quotes || []).filter(q => {
      const iso = normIso(q.date);
      return isAllYears || !iso || Number(iso.slice(0, 4)) === targetYear;
    });
    const qAccepted = quotes.filter(q => /acept|convert/i.test(q.status || ''));
    const qDecided = quotes.filter(q => !/borrador/i.test(q.status || ''));
    const quoteConvRate = qDecided.length ? Math.round((qAccepted.length / qDecided.length) * 1000) / 10 : 0;
    const quoteTotalEur = r2(quotes.reduce((s, q) => s + calcInvoiceBreakdown(q.items || []).total, 0));
    const quoteAcceptedEur = r2(qAccepted.reduce((s, q) => s + calcInvoiceBreakdown(q.items || []).total, 0));

    // Captación de clientes por origen
    const refMap = new Map();
    for (const c of (state.clients || [])) {
      const src = (c.referralSource || '').trim() || 'No indicado';
      refMap.set(src, (refMap.get(src) || 0) + 1);
    }
    const referralStats = [...refMap.entries()]
      .map(([label, count]) => ({ label, count, share: pct(count, (state.clients || []).length) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    // Demografía de pacientes y estado vacunal
    const activePets = (state.pets || []).filter(p => p.status !== 'Baja');
    const spMap = new Map();
    for (const p of activePets) {
      const sp = p.species || 'Otra';
      spMap.set(sp, (spMap.get(sp) || 0) + 1);
    }
    const spPalette = ['#164f8c', '#0f766e', '#d97706', '#6d28d9', '#64748b'];
    const speciesStats = [...spMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, count], i) => ({ label, count, share: pct(count, activePets.length), color: spPalette[i % spPalette.length] }));

    const vacOk = activePets.filter(p => /al día|vigente/i.test(p.vaccineStatus || '')).length;
    const vacSoon = activePets.filter(p => /próxim|pendiente/i.test(p.vaccineStatus || '')).length;
    const vacLate = activePets.filter(p => /vencid|caduc|atras/i.test(p.vaccineStatus || '')).length;
    const vacOther = Math.max(0, activePets.length - vacOk - vacSoon - vacLate);

    // Salud del almacén y márgenes medios
    const meds = state.medications || [];
    const prods = state.products || [];
    const allStock = [...meds, ...prods];
    const stockOut = allStock.filter(x => (Number(x.stock) || 0) <= 0).length;
    const stockLow = allStock.filter(x => (Number(x.stock) || 0) > 0 && (Number(x.stock) || 0) <= (Number(x.minStock) || 0)).length;
    const stockExp = meds.filter(m => /caduc/i.test(m.status || '')).length;
    const stockOk = Math.max(0, allStock.length - stockOut - stockLow);
    const stockCostVal = r2(allStock.reduce((s, x) => s + (Number(x.stock) || 0) * (Number(x.cost) || 0), 0));
    const stockPvpVal = r2(allStock.reduce((s, x) => s + (Number(x.stock) || 0) * (Number(x.pvp) || 0), 0));
    const avgMarginPct = stockPvpVal > 0 ? Math.round(((stockPvpVal - stockCostVal) / stockPvpVal) * 1000) / 10 : 0;

    return {
      yearFilter, activityFilter,
      periodLabel: isAllYears ? 'Histórico completo' : `Ejercicio ${targetYear}`,
      activityLabel: activityFilter === 'all' ? 'Todas las actividades' : (actById.get(activityFilter)?.name || activityFilter),
      kpis: {
        incomeBase, incomeTotal, invoiceCount: invIssued.length,
        expenseBase, expenseCount: expFiltered.length,
        netMargin, marginPct, avgTicket, collectedTotal, pendingTotal,
        attendanceRate, noshowRate, totalAppts: appts.length,
        quoteConvRate, quoteCount: quotes.length, quoteAcceptedCount: qAccepted.length, quoteTotalEur, quoteAcceptedEur,
        activeStaysCount: activeStays.length, totalCages: cages.length, cageOccPct,
        activeClients: (state.clients || []).filter(c => c.status !== 'Inactivo').length,
        activePets: activePets.length,
      },
      monthly, byActivity, topExpenses, byPaymentMethod,
      staffRanking, apptCounts, referralStats, speciesStats,
      vaccines: { ok: vacOk, soon: vacSoon, late: vacLate, other: vacOther, total: activePets.length },
      stock: { total: allStock.length, ok: stockOk, low: stockLow, out: stockOut, exp: stockExp, costVal: stockCostVal, pvpVal: stockPvpVal, avgMarginPct },
    };
  }

  // ---- Generadores de gráficos SVG accesibles y nítidos ----
  function renderMonthlyBarLineSvg(monthly, esc) {
    const W = 640, H = 228, ML = 54, MR = 16, MT = 18, MB = 30;
    const cw = W - ML - MR, ch = H - MT - MB;
    const maxVal = Math.max(100, ...monthly.map(m => Math.max(m.income, m.expense)));
    const minVal = Math.min(0, ...monthly.map(m => m.net));
    const span = maxVal - minVal || 1;
    const yOf = v => MT + ((maxVal - v) / span) * ch;
    const zeroY = yOf(0);
    const step = cw / 12;
    const bw = Math.max(7, Math.min(14, step * 0.32));

    const gridVals = [maxVal, maxVal * 0.5, 0];
    if (minVal < -10) gridVals.push(minVal);
    const gridHtml = gridVals.map(v => {
      const y = yOf(v);
      return `<line x1="${ML}" y1="${y.toFixed(1)}" x2="${W - MR}" y2="${y.toFixed(1)}" stroke="${v === 0 ? '#9eb2c4' : '#e6edf4'}" stroke-width="${v === 0 ? 1.2 : 1}"/>
        <text x="${ML - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748b">${esc(eurCompact(v))}</text>`;
    }).join('');

    const barsHtml = monthly.map((m, i) => {
      const cx = ML + step * i + step / 2;
      const ih = Math.max(0, zeroY - yOf(m.income));
      const eh = Math.max(0, zeroY - yOf(m.expense));
      return `<g class="chart-col">
        <title>${esc(m.label)}: Ingresos ${esc(eur(m.income))} · Gastos ${esc(eur(m.expense))} · Margen ${esc(eur(m.net))}</title>
        <rect x="${(cx - bw - 1.5).toFixed(1)}" y="${(zeroY - ih).toFixed(1)}" width="${bw}" height="${ih.toFixed(1)}" rx="2" fill="#164f8c" opacity="0.9"/>
        <rect x="${(cx + 1.5).toFixed(1)}" y="${(zeroY - eh).toFixed(1)}" width="${bw}" height="${eh.toFixed(1)}" rx="2" fill="#d97706" opacity="0.78"/>
        <text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="10.5" fill="#475569">${esc(m.label)}</text>
      </g>`;
    }).join('');

    const pts = monthly.map((m, i) => `${(ML + step * i + step / 2).toFixed(1)},${yOf(m.net).toFixed(1)}`).join(' ');
    const dots = monthly.map((m, i) => {
      const cx = ML + step * i + step / 2, cy = yOf(m.net);
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.2" fill="#0f766e" stroke="#fff" stroke-width="1.3"><title>${esc(m.label)} · Resultado neto: ${esc(eur(m.net))}</title></circle>`;
    }).join('');

    return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto" role="img" aria-label="Evolución mensual de ingresos, gastos y resultado neto">
      ${gridHtml}
      ${barsHtml}
      <polyline fill="none" stroke="#0f766e" stroke-width="2" points="${pts}"/>
      ${dots}
    </svg>`;
  }

  function renderDonutSvg(slices, centerTop, centerSub, esc) {
    const total = slices.reduce((s, x) => s + (Number(x.value ?? x.count) || 0), 0);
    const R = 52, C = 2 * Math.PI * R;
    let offset = 0;
    const arcs = total > 0
      ? slices.filter(s => (Number(s.value ?? s.count) || 0) > 0).map(s => {
          const val = Number(s.value ?? s.count) || 0;
          const len = (val / total) * C;
          const el = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${s.color}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 70 70)"><title>${esc(s.label)}: ${esc(s.value != null ? eur(s.value) : String(s.count))} (${s.share} %)</title></circle>`;
          offset += len;
          return el;
        }).join('')
      : `<circle cx="70" cy="70" r="${R}" fill="none" stroke="#e2e8f0" stroke-width="18"/>`;
    return `<svg viewBox="0 0 140 140" class="w-[136px] h-[136px] shrink-0" role="img" aria-label="${esc(centerTop)}">
      ${arcs}
      <text x="70" y="67" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1b2f40">${esc(centerTop)}</text>
      <text x="70" y="82" text-anchor="middle" font-size="9.5" fill="#64748b">${esc(centerSub)}</text>
    </svg>`;
  }

  function renderHBarList(items, { valueFmt = v => eur(v), color = '#164f8c', emptyText = 'Sin datos en este periodo.' } = {}, esc) {
    if (!items.length) return `<p class="text-xs text-light-outline py-4 text-center">${esc(emptyText)}</p>`;
    const max = Math.max(1, ...items.map(i => Number(i.value ?? i.count) || 0));
    return `<div class="space-y-2.5">${items.map(it => {
      const raw = Number(it.value ?? it.count) || 0;
      const w = Math.max(2, Math.round((raw / max) * 100));
      return `<div class="space-y-1">
        <div class="flex items-baseline justify-between gap-2 text-xs">
          <span class="font-medium text-light-on-surface truncate" title="${esc(it.label)}">${esc(it.label)}</span>
          <span class="font-mono text-[11.5px] font-semibold text-light-on-surface shrink-0">${esc(valueFmt(raw))}${it.sub ? ` <span class="text-light-outline font-normal">${esc(it.sub)}</span>` : (it.share != null ? ` <span class="text-light-outline font-normal">(${it.share}%)</span>` : '')}</span>
        </div>
        <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full rounded-full" style="width:${w}%;background:${it.color || color}"></div></div>
      </div>`;
    }).join('')}</div>`;
  }

  function renderAnalyticsView(a, esc) {
    const k = a.kpis;
    const kpiHtml = `
      <div class="kpi-card"><span class="text-label-sm text-light-outline">Facturación sin IVA</span><strong class="block text-xl text-light-primary mt-1">${eur(k.incomeBase)}</strong><span class="text-[11px] text-light-outline">${k.invoiceCount} facturas · Total IVA incl. ${eur(k.incomeTotal)}</span></div>
      <div class="kpi-card"><span class="text-label-sm text-light-outline">Gastos sin IVA</span><strong class="block text-xl text-light-on-surface mt-1">${eur(k.expenseBase)}</strong><span class="text-[11px] text-light-outline">${k.expenseCount} registros de gasto</span></div>
      <div class="kpi-card"><span class="text-label-sm text-light-outline">Margen neto orientativo</span><strong class="block text-xl ${k.netMargin >= 0 ? 'text-emerald-700' : 'text-red-700'} mt-1">${eur(k.netMargin)}</strong><span class="text-[11px] text-light-outline">Margen sobre ingresos: ${k.marginPct} %</span></div>
      <div class="kpi-card"><span class="text-label-sm text-light-outline">Ticket medio (ACT)</span><strong class="block text-xl text-light-primary mt-1">${eur(k.avgTicket)}</strong><span class="text-[11px] text-light-outline">Cartera pendiente: <b class="${k.pendingTotal > 0 ? 'text-amber-800' : 'text-emerald-700'}">${eur(k.pendingTotal)}</b></span></div>
      <div class="kpi-card"><span class="text-label-sm text-light-outline">Asistencia en agenda</span><strong class="block text-xl text-teal-800 mt-1">${k.attendanceRate} %</strong><span class="text-[11px] text-light-outline">${k.totalAppts} citas · Inasistencias (no-shows): ${k.noshowRate} %</span></div>
      <div class="kpi-card"><span class="text-label-sm text-light-outline">Presupuestos y hospitalización</span><strong class="block text-xl text-purple-800 mt-1">${k.quoteConvRate} % conv.</strong><span class="text-[11px] text-light-outline">${k.quoteAcceptedCount}/${k.quoteCount} presup. · Jaulas ocupadas: ${k.activeStaysCount}/${k.totalCages} (${k.cageOccPct}%)</span></div>
    `;

    const actLegend = a.byActivity.map(x => `
      <div class="flex items-center justify-between gap-2 text-xs">
        <span class="inline-flex items-center gap-1.5 min-w-0"><span class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:${x.color}"></span><span class="truncate font-medium">${esc(x.label)}</span></span>
        <span class="font-mono font-semibold shrink-0">${eur(x.value)} <span class="text-light-outline font-normal">(${x.share}%)</span></span>
      </div>
    `).join('');

    const spLegend = a.speciesStats.map(x => `
      <div class="flex items-center justify-between gap-2 text-xs">
        <span class="inline-flex items-center gap-1.5 min-w-0"><span class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:${x.color}"></span><span class="truncate font-medium">${esc(x.label)}</span></span>
        <span class="font-mono font-semibold shrink-0">${x.count} <span class="text-light-outline font-normal">(${x.share}%)</span></span>
      </div>
    `).join('');

    const apTot = Math.max(1, k.totalAppts);
    const apBar = [
      { label: 'Atendidas / en curso', n: a.apptCounts.attended, color: '#0f766e' },
      { label: 'Programadas / confirmadas', n: a.apptCounts.scheduled, color: '#164f8c' },
      { label: 'Canceladas', n: a.apptCounts.cancelled, color: '#94a3b8' },
      { label: 'Inasistencias', n: a.apptCounts.noshow, color: '#dc2626' },
    ];

    const vacTot = Math.max(1, a.vaccines.total);
    const vacBars = [
      { label: 'Al día', n: a.vaccines.ok, color: '#0f766e' },
      { label: 'Próxima / pendiente', n: a.vaccines.soon, color: '#d97706' },
      { label: 'Vencida / caducada', n: a.vaccines.late, color: '#dc2626' },
    ];

    const chartsHtml = `
      <!-- Fila 1: Evolución mensual (2/3) + Facturación por actividad (1/3) -->
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <article class="box p-4 xl:col-span-2 min-w-0 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="font-headline text-title-md text-light-on-surface">Evolución mensual: Ingresos vs Gastos y Resultado</h3>
              <p class="text-[11.5px] text-light-outline">Bases imponibles mensuales (${esc(a.periodLabel)} · ${esc(a.activityLabel)})</p>
            </div>
            <div class="flex items-center gap-3 text-[11.5px] text-light-on-surface-variant">
              <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:#164f8c"></span>Ingresos</span>
              <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:#d97706"></span>Gastos</span>
              <span class="inline-flex items-center gap-1"><span class="w-2.5 h-1 inline-block" style="background:#0f766e"></span>Margen neto</span>
            </div>
          </div>
          ${renderMonthlyBarLineSvg(a.monthly, esc)}
        </article>

        <article class="box p-4 min-w-0 flex flex-col justify-between gap-3">
          <div>
            <h3 class="font-headline text-title-md text-light-on-surface">Facturación por actividad</h3>
            <p class="text-[11.5px] text-light-outline">Distribución de base imponible por sector</p>
          </div>
          <div class="flex flex-wrap sm:flex-nowrap items-center gap-3.5">
            ${renderDonutSvg(a.byActivity, eurCompact(k.incomeBase), `${k.invoiceCount} fact.`, esc)}
            <div class="flex-1 min-w-0 space-y-2">${actLegend}</div>
          </div>
          <div class="pt-2 border-t border-light-outline-variant/70 text-[11.5px] text-light-outline flex flex-wrap justify-between gap-2">
            <span>Cobrado: <b class="text-emerald-700">${eur(k.collectedTotal)}</b></span>
            <span>Pendiente: <b class="${k.pendingTotal > 0 ? 'text-amber-800' : 'text-light-on-surface'}">${eur(k.pendingTotal)}</b></span>
          </div>
        </article>
      </div>

      <!-- Fila 2: Top gastos + Cobros por medio de pago + Productividad del equipo -->
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <article class="box p-4 min-w-0 space-y-3">
          <div>
            <h3 class="font-headline text-title-md text-light-on-surface">Distribución de gastos</h3>
            <p class="text-[11.5px] text-light-outline">Principales partidas por concepto fiscal</p>
          </div>
          ${renderHBarList(a.topExpenses, { color: '#d97706', emptyText: 'Sin gastos registrados en el periodo.' }, esc)}
        </article>

        <article class="box p-4 min-w-0 space-y-3">
          <div>
            <h3 class="font-headline text-title-md text-light-on-surface">Cobros por medio de pago</h3>
            <p class="text-[11.5px] text-light-outline">Importe cobrado en facturas emitidas</p>
          </div>
          ${renderHBarList(a.byPaymentMethod, { emptyText: 'Sin cobros registrados en el periodo.' }, esc)}
        </article>

        <article class="box p-4 min-w-0 space-y-3">
          <div>
            <h3 class="font-headline text-title-md text-light-on-surface">Productividad por profesional</h3>
            <p class="text-[11.5px] text-light-outline">Facturación atribuida y n.º de actos atendidos</p>
          </div>
          ${renderHBarList(a.staffRanking.slice(0, 6).map(s => ({ label: s.name, value: s.revenue, sub: `(${s.acts} actos)`, color: '#164f8c' })), { emptyText: 'Sin actividad asignada a profesionales.' }, esc)}
        </article>
      </div>

      <!-- Fila 3: Agenda & Hospitalización + Captación de clientes + Pacientes & Almacén -->
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <article class="box p-4 min-w-0 space-y-3">
          <div>
            <h3 class="font-headline text-title-md text-light-on-surface">Agenda, inasistencias y jaulas</h3>
            <p class="text-[11.5px] text-light-outline">${k.totalAppts} citas registradas · Ocupación hospitalización ${k.cageOccPct}%</p>
          </div>
          <div class="h-3 rounded-full bg-slate-100 overflow-hidden flex">
            ${apBar.map(b => b.n ? `<div style="width:${Math.max(4, Math.round((b.n / apTot) * 100))}%;background:${b.color}" title="${esc(b.label)}: ${b.n}"></div>` : '').join('')}
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            ${apBar.map(b => `<div class="flex items-center justify-between gap-1 p-2 rounded bg-light-surface-container-low min-w-0"><span class="inline-flex items-center gap-1.5 min-w-0 truncate"><span class="w-2 h-2 rounded-full shrink-0" style="background:${b.color}"></span><span class="truncate">${esc(b.label)}</span></span><b class="shrink-0">${b.n}</b></div>`).join('')}
          </div>
          <div class="pt-2 border-t border-light-outline-variant/70 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="text-light-outline">Presupuestos aceptados: <b class="text-light-on-surface">${eur(k.quoteAcceptedEur)}</b> de ${eur(k.quoteTotalEur)}</span>
            <span class="pill pill-blue">${k.quoteConvRate} %</span>
          </div>
        </article>

        <article class="box p-4 min-w-0 space-y-3">
          <div>
            <h3 class="font-headline text-title-md text-light-on-surface">Captación de clientes</h3>
            <p class="text-[11.5px] text-light-outline">Origen declarado por los clientes (${k.activeClients} activos)</p>
          </div>
          ${renderHBarList(a.referralStats.map(r => ({ label: r.label, count: r.count, share: r.share, color: '#0f766e' })), { valueFmt: v => `${v} cli.`, emptyText: 'Sin canales de captación registrados.' }, esc)}
        </article>

        <article class="box p-4 min-w-0 space-y-3">
          <div>
            <h3 class="font-headline text-title-md text-light-on-surface">Pacientes y salud de almacén</h3>
            <p class="text-[11.5px] text-light-outline">${k.activePets} pacientes activos · ${a.stock.total} referencias en almacén</p>
          </div>
          <div class="flex flex-wrap sm:flex-nowrap items-center gap-3.5">
            ${renderDonutSvg(a.speciesStats, String(k.activePets), 'pacientes', esc)}
            <div class="flex-1 min-w-0 space-y-1.5">${spLegend}</div>
          </div>
          <div class="space-y-1.5 pt-2 border-t border-light-outline-variant/70 text-xs">
            <div class="flex justify-between"><span>Vacunación (${a.vaccines.ok} al día · ${a.vaccines.soon} próx. · ${a.vaccines.late} venc.)</span></div>
            <div class="h-2 rounded-full bg-slate-100 overflow-hidden flex">
              ${vacBars.map(v => v.n ? `<div style="width:${Math.round((v.n / vacTot) * 100)}%;background:${v.color}" title="${esc(v.label)}: ${v.n}"></div>` : '').join('')}
            </div>
            <div class="flex flex-wrap justify-between gap-2 pt-1 text-[11.5px] text-light-outline">
              <span>Stock: <b class="text-emerald-700">${a.stock.ok} OK</b> · <b class="text-amber-700">${a.stock.low} bajo</b> · <b class="text-red-700">${a.stock.out} agot.</b></span>
              <span>Margen catálogo: <b class="text-light-primary">${a.stock.avgMarginPct}%</b></span>
            </div>
          </div>
        </article>
      </div>
    `;

    return { kpiHtml, chartsHtml };
  }

  async function exportExecutiveSummary({ format, analytics, clinic, exportGenericReport }) {
    const k = analytics.kpis;
    await exportGenericReport({
      format,
      filenameBase: `Resumen_Ejecutivo_Analisis_${analytics.yearFilter}`,
      title: `RESUMEN EJECUTIVO DE ANÁLISIS DE EMPRESA · ${analytics.periodLabel.toUpperCase()}`,
      subtitle: `${analytics.activityLabel} · Indicadores financieros, clínica, equipo y almacén`,
      clinic,
      accentRgb: [22, 79, 140],
      summaryCards: [
        { label: 'Facturación sin IVA', value: eur(k.incomeBase) },
        { label: 'Gastos sin IVA', value: eur(k.expenseBase) },
        { label: 'Margen neto orient.', value: `${eur(k.netMargin)} (${k.marginPct}%)` },
        { label: 'Ticket medio (ACT)', value: eur(k.avgTicket) },
      ],
      sections: [
        {
          heading: '1. Evolución mensual (Ingresos base, Gastos base y Resultado neto)',
          columns: [
            { label: 'Mes', w: 30 }, { label: 'Ingresos base', w: 55, align: 'right' },
            { label: 'Gastos base', w: 55, align: 'right' }, { label: 'Resultado neto', w: 55, align: 'right' },
          ],
          rows: [
            ...analytics.monthly.map(m => [m.label, eur(m.income), eur(m.expense), eur(m.net)]),
            { _total: true, cells: ['TOTAL PERIODO', eur(k.incomeBase), eur(k.expenseBase), eur(k.netMargin)] },
          ],
        },
        {
          heading: '2. Facturación por actividad económica y productividad del equipo',
          columns: [
            { label: 'Actividad / Profesional', w: 95 }, { label: 'Bloque', w: 45 },
            { label: 'Actos / Fact.', w: 30, align: 'right' }, { label: 'Importe', w: 50, align: 'right' }, { label: 'Peso / Ticket', w: 53, align: 'right' },
          ],
          rows: [
            ...analytics.byActivity.map(x => [x.label, 'Actividad económica', String(x.count), eur(x.value), x.share + ' %']),
            ...analytics.staffRanking.map(s => [s.name, s.category, String(s.acts), eur(s.revenue), 'ACT ' + eur(s.avgTicket)]),
          ],
        },
        {
          heading: '3. Indicadores de agenda, presupuestos, clientes y almacén',
          columns: [{ label: 'Indicador', w: 120 }, { label: 'Valor', w: 60, align: 'right' }, { label: 'Detalle', w: 93 }],
          rows: [
            ['Asistencia en agenda', k.attendanceRate + ' %', `${k.totalAppts} citas · Inasistencias: ${k.noshowRate} %`],
            ['Conversión de presupuestos', k.quoteConvRate + ' %', `${k.quoteAcceptedCount} aceptados de ${k.quoteCount} (${eur(k.quoteAcceptedEur)})`],
            ['Hospitalización (ocupación actual)', k.cageOccPct + ' %', `${k.activeStaysCount} de ${k.totalCages} jaulas ocupadas`],
            ['Cartera activa y vacunación', `${k.activeClients} cli. / ${k.activePets} masc.`, `Vacunas al día: ${analytics.vaccines.ok} · Próximas: ${analytics.vaccines.soon} · Vencidas: ${analytics.vaccines.late}`],
            ['Salud del almacén', eur(analytics.stock.costVal) + ' coste', `${analytics.stock.total} ref. · ${analytics.stock.low} bajo mín. · ${analytics.stock.out} agotados · Margen medio ${analytics.stock.avgMarginPct}%`],
          ],
        },
      ],
      csvHeaders: ['Bloque', 'Indicador / Mes', 'Cantidad / Fact.', 'Importe / Base (€)', 'Gastos / Detalle', 'Resultado / %'],
      csvRows: [
        ...analytics.monthly.map(m => ['Evolución mensual', m.label, '', csvNum(m.income), csvNum(m.expense), csvNum(m.net)]),
        ...analytics.byActivity.map(x => ['Actividad', x.label, x.count, csvNum(x.value), '', x.share + '%']),
        ...analytics.staffRanking.map(s => ['Productividad', s.name, s.acts, csvNum(s.revenue), s.category, csvNum(s.avgTicket)]),
        ['KPI', 'Asistencia agenda', k.totalAppts, '', `No-shows ${k.noshowRate}%`, k.attendanceRate + '%'],
        ['KPI', 'Conversión presupuestos', k.quoteCount, csvNum(k.quoteAcceptedEur), `${k.quoteAcceptedCount} aceptados`, k.quoteConvRate + '%'],
        ['KPI', 'Almacén valoración coste', analytics.stock.total, csvNum(analytics.stock.costVal), `PVP ${csvNum(analytics.stock.pvpVal)}`, analytics.stock.avgMarginPct + '%'],
      ],
    });
  }

  return { computeAnalytics, renderAnalyticsView, exportExecutiveSummary };
}
