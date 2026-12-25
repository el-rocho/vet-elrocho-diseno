import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderHead,
  renderSidebar,
  renderHeader,
  renderPreviewModalHtml,
  renderCoreRuntimeJs,
} from "./common_v2.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(__dirname, "../../prototype");

function writeScreen(relPath, html) {
  const full = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
  console.log("Generated:", relPath, Buffer.byteLength(html, "utf8"), "bytes");
}

// ============================================================================
// 14. CAJA (Amigable y guiada · Efectivo en cajón vs otros medios · Cierre asistido · 380px panel derecho)
// ============================================================================
const cajaHtml = `${renderHead("Caja")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("caja")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <!-- Pestañas superiores unificadas + estado de caja y acción rápida -->
              <div class="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-0">
                <div role="tablist" aria-label="Vistas de caja" class="flex items-center gap-gutter-xl">
                  <button type="button" role="tab" id="cash-tab-today" data-ctab="today" aria-selected="true" class="cash-tab-btn pb-2.5 border-b-2 border-light-primary font-headline text-title-md text-light-primary inline-flex items-center gap-1.5">
                    <span>Caja de hoy</span>
                    <span id="cash-shift-pill" hidden class="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm font-medium">Turno 2</span>
                    <span id="cash-status-pill" class="px-2 py-0.5 rounded-sm bg-status-confirmed-bg text-status-confirmed-fg text-label-sm">Abierta</span>
                  </button>
                  <button type="button" role="tab" id="cash-tab-history" data-ctab="history" aria-selected="false" class="cash-tab-btn pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5">
                    <span>Histórico de cierres</span>
                    <span id="cash-closings-badge" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                  </button>
                </div>
                <div id="cash-top-actions" class="flex flex-wrap items-center gap-gutter-sm pb-2">
                  <button type="button" id="open-movement-modal-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">swap_vert</span>
                    <span>Entrada / Salida efectivo</span>
                  </button>
                  <button type="button" id="open-new-session-btn" hidden class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">lock_open</span>
                    <span>Abrir nueva caja</span>
                  </button>
                </div>
              </div>

              <!-- PESTAÑA 1: Caja de hoy -->
              <div id="cash-panel-today" role="tabpanel" aria-labelledby="cash-tab-today" class="space-y-gutter-lg">
                <!-- Banner advertencia si la caja abierta pertenece a una jornada anterior -->
                <div id="cash-overdue-banner" hidden class="p-gutter-md rounded-md bg-status-waiting-bg/75 border border-status-waiting-fg/30 flex flex-wrap items-start justify-between gap-gutter-md"></div>

                <!-- Tarjeta de movimientos registrados con la caja cerrada (cola pendiente de incorporar) -->
                <div id="cash-pending-queue-card" hidden class="p-gutter-md rounded-md bg-status-waiting-bg/65 border border-status-waiting-fg/35 space-y-gutter-sm"></div>

                <!-- Banner informativo si la caja ya está cerrada -->
                <div id="cash-closed-banner" hidden class="p-gutter-md rounded-md bg-status-confirmed-bg/70 border border-status-confirmed-fg/20 flex flex-wrap items-center justify-between gap-gutter-md">
                  <div class="flex items-start gap-2 text-body-sm text-status-confirmed-fg">
                    <span class="material-symbols-outlined text-[20px] shrink-0 mt-0.5">task_alt</span>
                    <div>
                      <p id="cash-closed-banner-title" class="font-semibold">La caja de hoy está cerrada y archivada en el histórico.</p>
                      <p id="cash-closed-banner-sub" class="text-label-sm opacity-90">Cuando empiece el siguiente turno, pulsa «Abrir nueva caja» con el fondo de cambio que dejaste en el cajón.</p>
                    </div>
                  </div>
                </div>

                <!-- 4 tarjetas claras separando Efectivo del cajón vs Tarjeta vs Bizum/Transf. vs Total -->
                <div id="cash-kpi-grid" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"></div>

                <!-- Movimientos del día -->
                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm bg-light-surface-container-low/40">
                    <div class="flex flex-wrap items-center gap-1.5" id="cash-filter-chips">
                      <button type="button" data-mfilter="all" class="cash-mf-btn h-8 px-gutter-md rounded-sm border border-light-primary bg-light-secondary-container text-light-on-secondary-container text-label-md">Todos</button>
                      <button type="button" data-mfilter="drawer" class="cash-mf-btn h-8 px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant text-label-md">Solo cajón (efectivo)</button>
                      <button type="button" data-mfilter="Tarjeta" class="cash-mf-btn h-8 px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant text-label-md">Tarjeta</button>
                      <button type="button" data-mfilter="other" class="cash-mf-btn h-8 px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant text-label-md">Bizum / Transf.</button>
                      <button type="button" data-mfilter="manual" class="cash-mf-btn h-8 px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant text-label-md">Entradas / Salidas</button>
                    </div>
                    <input id="cash-search-input" type="search" placeholder="Buscar concepto, cliente o factura..." class="h-8 w-60 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                  </div>
                  <div id="cash-movements-head" class="hidden xl:grid xl:grid-cols-[64px_minmax(0,1.4fr)_116px_118px_104px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span id="cash-movements-time-col">Hora</span>
                    <span>Concepto y cliente</span>
                    <span>Medio</span>
                    <span>Tipo</span>
                    <span class="text-right">Importe</span>
                  </div>
                  <div id="cash-movements-list" class="divide-y divide-light-outline-variant"></div>
                </div>
              </div>

              <!-- PESTAÑA 2: Histórico de cierres -->
              <div id="cash-panel-history" role="tabpanel" aria-labelledby="cash-tab-history" hidden class="space-y-gutter-md">
                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div class="hidden xl:grid xl:grid-cols-[110px_minmax(0,1fr)_112px_112px_106px_100px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span>Fecha</span>
                    <span>Cerrada por / Notas</span>
                    <span class="text-right">Total cobrado</span>
                    <span class="text-right">Efectivo cajón</span>
                    <span class="text-right">Diferencia</span>
                    <span class="text-right">Resumen</span>
                  </div>
                  <div id="cash-closings-list" class="divide-y divide-light-outline-variant"></div>
                </div>
              </div>
            </section>

            <!-- Panel derecho (380px): Asistente guiado de recuento y cierre -->
            <aside id="cash-right-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-lg"></aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Entrada / Salida manual de efectivo del cajón -->
    <div id="cash-movement-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="cmov-title" class="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="cmov-title" class="font-headline text-headline-md text-light-on-surface">Entrada o salida de efectivo</h2>
          <button type="button" id="close-cmov-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="cash-movement-form" class="p-gutter-xl space-y-gutter-md">
          <div>
            <span class="block text-label-md text-light-on-surface mb-1">¿Qué ocurre en el cajón?</span>
            <input type="hidden" id="cmov-kind" value="cash_out" />
            <div class="grid grid-cols-2 gap-gutter-sm">
              <button type="button" data-kind="cash_out" class="cmov-kind-btn h-10 rounded border border-light-primary bg-light-secondary-container text-light-on-secondary-container text-label-lg inline-flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">arrow_upward</span>
                <span>Sacar dinero (−)</span>
              </button>
              <button type="button" data-kind="cash_in" class="cmov-kind-btn h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant text-label-lg inline-flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">arrow_downward</span>
                <span>Meter dinero (+)</span>
              </button>
            </div>
          </div>
          <div>
            <label for="cmov-amount" class="block text-label-md text-light-on-surface mb-1">Importe (€) *</label>
            <input id="cmov-amount" type="number" step="0.01" min="0.01" required placeholder="Ej. 20.00" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-title-md text-light-on-surface" />
          </div>
          <div>
            <label for="cmov-label" class="block text-label-md text-light-on-surface mb-1">Motivo *</label>
            <input id="cmov-label" type="text" required placeholder="Ej. Pago mensajería, retirada al banco, cambio añadido..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
            <div class="flex flex-wrap gap-1 mt-1.5" id="cmov-presets">
              <button type="button" data-preset="Retirada al banco" class="cmov-preset-btn px-2 py-0.5 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-label-sm text-light-on-surface-variant hover:border-light-primary">Retirada al banco</button>
              <button type="button" data-preset="Pago mensajería / proveedor" class="cmov-preset-btn px-2 py-0.5 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-label-sm text-light-on-surface-variant hover:border-light-primary">Mensajería / proveedor</button>
              <button type="button" data-preset="Compra pequeña clínica" class="cmov-preset-btn px-2 py-0.5 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-label-sm text-light-on-surface-variant hover:border-light-primary">Compra pequeña</button>
              <button type="button" data-preset="Cambio añadido al cajón" class="cmov-preset-btn px-2 py-0.5 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-label-sm text-light-on-surface-variant hover:border-light-primary">Cambio añadido</button>
            </div>
          </div>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-cmov-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Anotar movimiento</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Abrir nueva caja -->
    <div id="open-cash-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="ocm-title" class="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="ocm-title" class="font-headline text-headline-md text-light-on-surface">Abrir nueva caja</h2>
          <button type="button" id="close-ocm-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="open-cash-form" class="p-gutter-xl space-y-gutter-md">
          <p class="text-body-sm text-light-on-surface-variant">Indica el efectivo inicial que hay ahora mismo en el cajón para dar cambio durante la jornada.</p>
          <div id="ocm-same-day-shift-notice" hidden class="p-gutter-sm rounded border border-status-waiting-fg/35 bg-status-waiting-bg/70 text-body-sm text-status-waiting-fg flex items-start gap-2"></div>
          <div id="ocm-pending-notice" hidden class="p-gutter-sm rounded border border-status-waiting-fg/35 bg-status-waiting-bg/70 text-body-sm text-status-waiting-fg"></div>
          <div>
            <label for="ocm-float" class="block text-label-md text-light-on-surface mb-1">Fondo inicial en cajón (€) *</label>
            <input id="ocm-float" type="number" step="0.01" min="0" required value="150.00" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-title-md text-light-on-surface" />
          </div>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-ocm-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" id="ocm-submit-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Abrir caja</button>
          </div>
        </form>
      </div>
    </div>

${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

      let activeCashTab = 'today';
      let movFilter = 'all';
      let countedCashInputVal = '';
      let leaveFloatInputVal = '';
      let cardCheckedVal = false;
      let otherCheckedVal = false;
      let closeStaffNameVal = '';
      let closeNoteVal = '';
      let showBillHelper = false;
      let closeSplitMode = 'auto'; // 'auto' | 'combined' | 'split'
      let carryToNextDayIds = null; // Set<string> | null
      let lastLaterKey = '';
      const billCounts = { 50: 0, 20: 0, 10: 0, 5: 0, coins: 0 };

      function isEarlyMorningNextDay(m, sessionDateIso) {
        if (!m || !sessionDateIso) return false;
        const mIso = parseCashDateToIso(m.dateIso) || sessionDateIso;
        const nextIso = addDaysToIso(sessionDateIso, 1);
        if (mIso !== nextIso) return false;
        const hh = parseInt(String(m.time || '').split(':')[0], 10);
        return Number.isFinite(hh) && hh >= 0 && hh < 7;
      }

      function resolveSplitContext(info) {
        const sess = state.cashSession;
        const allMovs = Array.isArray(sess?.movements) ? sess.movements : [];
        const laterMovs = info.isOverdue ? info.laterDayMovements : [];
        const laterKey = laterMovs.map(m => m.id).join(',');
        const allLaterAreOvernight = laterMovs.length > 0 && laterMovs.every(m => isEarlyMorningNextDay(m, info.sessionDateIso));

        if (laterKey !== lastLaterKey) {
          lastLaterKey = laterKey;
          closeSplitMode = 'auto';
          const daytimeLater = laterMovs.filter(m => !isEarlyMorningNextDay(m, info.sessionDateIso));
          carryToNextDayIds = new Set((daytimeLater.length ? daytimeLater : laterMovs).map(m => m.id));
        }
        if (!(carryToNextDayIds instanceof Set)) {
          carryToNextDayIds = new Set(laterMovs.map(m => m.id));
        }

        const effectiveMode = !laterMovs.length
          ? 'normal'
          : (closeSplitMode === 'auto' ? (allLaterAreOvernight ? 'combined' : 'split') : closeSplitMode);

        const carrySet = effectiveMode === 'split' ? carryToNextDayIds : new Set();
        const includedMovs = allMovs.filter(m => !carrySet.has(m.id));
        const carriedMovs = allMovs.filter(m => carrySet.has(m.id));
        return {
          allMovs,
          laterMovs,
          allLaterAreOvernight,
          effectiveMode,
          includedMovs,
          carriedMovs,
        };
      }

      function computeCashTotals(movsOverride) {
        const sess = state.cashSession;
        const movs = Array.isArray(movsOverride) ? movsOverride : (sess.movements || []);
        let opening = 0, cashPayments = 0, cashPaymentsCount = 0, cashManualIn = 0, cashManualOut = 0;
        let cardTotal = 0, cardCount = 0, otherTotal = 0, otherCount = 0;
        movs.forEach(m => {
          const amt = Number(m.amount) || 0;
          const meth = normalizeCashMethod(m.method);
          if (m.type === 'opening') { opening += amt; }
          else if (m.type === 'cash_in') { cashManualIn += amt; }
          else if (m.type === 'cash_out') { cashManualOut += Math.abs(amt); }
          else if (m.type === 'payment') {
            if (meth === 'Efectivo') { cashPayments += amt; cashPaymentsCount++; }
            else if (meth === 'Tarjeta') { cardTotal += amt; cardCount++; }
            else { otherTotal += amt; otherCount++; }
          }
        });
        const expectedDrawer = Number((opening + cashPayments + cashManualIn - cashManualOut).toFixed(2));
        const totalCollected = Number((cashPayments + cardTotal + otherTotal).toFixed(2));
        return { opening, cashPayments, cashPaymentsCount, cashManualIn, cashManualOut, expectedDrawer, cardTotal, cardCount, otherTotal, otherCount, totalCollected };
      }

      function methodIcon(method) {
        const meth = normalizeCashMethod(method);
        if (meth === 'Efectivo') return 'payments';
        if (meth === 'Tarjeta') return 'credit_card';
        if (meth === 'Bizum') return 'smartphone';
        return 'account_balance';
      }

      function movTypeBadge(type) {
        if (type === 'opening') return '<span class="px-2 py-0.5 rounded-sm text-[11px] font-medium bg-light-surface-container text-light-on-surface-variant">Fondo inicial</span>';
        if (type === 'cash_in') return '<span class="px-2 py-0.5 rounded-sm text-[11px] font-medium bg-status-confirmed-bg text-status-confirmed-fg">Entrada cajón</span>';
        if (type === 'cash_out') return '<span class="px-2 py-0.5 rounded-sm text-[11px] font-medium bg-status-waiting-bg text-status-waiting-fg">Salida cajón</span>';
        return '<span class="px-2 py-0.5 rounded-sm text-[11px] font-medium bg-status-consulting-bg text-status-consulting-fg">Cobro</span>';
      }

      function formatClosingDateRange(c) {
        const startLabel = c.date || (c.dateIso ? formatIsoToEsShort(c.dateIso) : '—');
        if (c.periodEndDateIso && c.dateIso && c.periodEndDateIso > c.dateIso) {
          return startLabel + ' – ' + formatIsoToEsShort(c.periodEndDateIso);
        }
        return startLabel;
      }

      function getClosingsCountByDay() {
        const counts = new Map();
        (state.cashClosings || []).forEach(c => {
          if (!c) return;
          const d = parseCashDateToIso(c.dateIso || c.date) || c.date || '';
          counts.set(d, (counts.get(d) || 0) + 1);
        });
        return counts;
      }

      function closingShiftLabel(c, dayCounts) {
        const d = parseCashDateToIso(c?.dateIso || c?.date) || c?.date || '';
        const n = Math.max(1, Number(c?.shiftNumber) || 1);
        const totalDay = dayCounts ? (dayCounts.get(d) || 0) : 0;
        if (n > 1 || totalDay > 1) return 'Turno ' + n;
        return '';
      }

      function closingModeBadgeHtml(c, dayCounts) {
        const badges = [];
        const shiftLbl = closingShiftLabel(c, dayCounts);
        if (shiftLbl) {
          badges.push('<span class="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-semibold bg-light-secondary-container text-light-on-secondary-container" title="Cierre parcial o de relevo de turno en la misma jornada">' + escHtml(shiftLbl) + '</span>');
        }
        if (c.closingMode === 'overnight') {
          badges.push('<span class="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-medium bg-status-consulting-bg text-status-consulting-fg" title="Incluyó cobros de urgencia o turno nocturno pasadas las 00:00">Turno nocturno (+00:00)</span>');
        } else if (c.closingMode === 'combined' && c.periodEndDateIso && c.dateIso && c.periodEndDateIso > c.dateIso) {
          badges.push('<span class="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-medium bg-status-waiting-bg text-status-waiting-fg" title="Cierre acumulado de varias jornadas">Multijornada</span>');
        } else if (c.closingMode === 'split') {
          badges.push('<span class="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-medium bg-light-secondary-container text-light-on-secondary-container" title="Movimientos posteriores traspasados a la nueva caja">Separado → hoy</span>');
        }
        if (c.isDeferred && c.closedAtDateIso && c.dateIso && c.closedAtDateIso > c.dateIso) {
          badges.push('<span class="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-medium bg-light-surface-container text-light-on-surface-variant" title="Cerrada en una fecha posterior a la jornada">Cerrada ' + escHtml(formatIsoToEsShort(c.closedAtDateIso)) + '</span>');
        }
        return badges.join('');
      }

      function setCashTab(tab) {
        activeCashTab = tab === 'history' ? 'history' : 'today';
        document.querySelectorAll('.cash-tab-btn').forEach(btn => {
          const on = btn.dataset.ctab === activeCashTab;
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
          btn.className = 'cash-tab-btn pb-2.5 border-b-2 font-headline text-title-md inline-flex items-center gap-1.5 '
            + (on ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface');
        });
        document.getElementById('cash-panel-today').hidden = activeCashTab !== 'today';
        document.getElementById('cash-panel-history').hidden = activeCashTab !== 'history';
        renderAll();
      }
      document.querySelectorAll('.cash-tab-btn').forEach(b => b.addEventListener('click', () => setCashTab(b.dataset.ctab)));

      function renderHeaderAndKpis() {
        const sess = state.cashSession;
        const info = getCashStatusInfo();
        const t = computeCashTotals();

        const tabTodayLabel = document.querySelector('#cash-tab-today > span:first-child');
        if (tabTodayLabel) {
          tabTodayLabel.textContent = info.isOverdue ? ('Caja abierta · ' + info.sessionDateLabel) : 'Caja de hoy';
        }
        const shiftPill = document.getElementById('cash-shift-pill');
        if (shiftPill) {
          const showShift = sess.isOpen && info.currentShiftNumber > 1;
          shiftPill.hidden = !showShift;
          if (showShift) shiftPill.textContent = 'Turno ' + info.currentShiftNumber;
        }
        const pill = document.getElementById('cash-status-pill');
        if (info.isOverdue) {
          pill.textContent = 'Pendiente de cierre';
          pill.className = 'px-2 py-0.5 rounded-sm text-label-sm bg-status-waiting-bg text-status-waiting-fg font-medium';
        } else {
          pill.textContent = sess.isOpen ? 'Abierta' : 'Cerrada';
          pill.className = 'px-2 py-0.5 rounded-sm text-label-sm ' + (sess.isOpen ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container text-light-outline');
        }

        document.getElementById('cash-closings-badge').textContent = String((state.cashClosings || []).length);
        document.getElementById('open-movement-modal-btn').hidden = !sess.isOpen;
        document.getElementById('open-new-session-btn').hidden = sess.isOpen;

        // Banner caja pendiente de cierre de una jornada anterior
        const overdueBanner = document.getElementById('cash-overdue-banner');
        if (info.isOverdue) {
          const laterTxt = info.hasLaterDayMovements
            ? 'Además incluye <strong>' + info.laterDayMovements.length + ' movimiento(s) posterior(es)</strong> (p. ej. urgencias tras las 00:00 o cobros de hoy). En el panel derecho puedes elegir si incluirlos en este cierre o pasarlos automáticamente a la caja de hoy.'
            : 'Realiza el recuento y cierre de esa jornada en el panel derecho. Al terminar podrás abrir la caja de hoy (' + escHtml(info.todayLabel) + ') con el cambio dejado.';
          overdueBanner.innerHTML = \`
            <div class="flex items-start gap-2.5 text-body-sm text-light-on-surface">
              <span class="material-symbols-outlined text-[21px] text-status-waiting-fg shrink-0 mt-0.5">warning</span>
              <div class="space-y-0.5">
                <p class="font-semibold text-status-waiting-fg">Caja abierta desde el \${escHtml(info.sessionDateLabel)} pendiente de cierre</p>
                <p class="text-label-md text-light-on-surface-variant">\${laterTxt}</p>
              </div>
            </div>
          \`;
          overdueBanner.hidden = false;
        } else {
          overdueBanner.hidden = true;
          overdueBanner.innerHTML = '';
        }

        // Tarjeta de cola pendiente de incorporar (registrados con la caja cerrada)
        const pendingCard = document.getElementById('cash-pending-queue-card');
        if (info.pendingQueueCount > 0) {
          const rowsHtml = info.pendingQueue.map(m => {
            const isNeg = Number(m.amount) < 0;
            return \`<div class="flex items-center justify-between gap-2 px-gutter-sm py-1.5 rounded bg-light-surface-container-lowest/90 border border-light-outline-variant text-body-sm">
              <div class="min-w-0 flex items-center gap-2">
                <span class="font-mono text-label-sm text-light-outline shrink-0">\${escHtml(formatIsoToEsShort(m.dateIso))} · \${escHtml(m.time)}</span>
                <span class="truncate text-light-on-surface font-medium">\${escHtml(m.label)}</span>
                <span class="text-label-sm text-light-outline shrink-0">(\${escHtml(normalizeCashMethod(m.method))})</span>
              </div>
              <span class="font-mono text-label-md shrink-0 \${isNeg ? 'text-status-cancelled-fg' : 'text-status-confirmed-fg'}">\${isNeg ? '−' : '+'}\${fmtEuro(Math.abs(Number(m.amount) || 0))}</span>
            </div>\`;
          }).join('');
          const actionBtnHtml = !info.isOpen
            ? (info.canManageCash
              ? '<button type="button" id="pending-open-cash-btn" class="h-8 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center gap-1.5 shrink-0"><span class="material-symbols-outlined text-[16px]">lock_open</span><span>Abrir caja e incorporar</span></button>'
              : '<span class="text-label-sm text-status-waiting-fg font-medium">Pendiente de que un responsable abra la caja</span>')
            : (info.canManageCash
              ? '<button type="button" id="pending-merge-open-btn" class="h-8 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center gap-1.5 shrink-0"><span class="material-symbols-outlined text-[16px]">playlist_add_check</span><span>Incorporar a la caja abierta</span></button>'
              : '');
          pendingCard.innerHTML = \`
            <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div class="flex items-start gap-2 text-body-sm">
                <span class="material-symbols-outlined text-[20px] text-status-waiting-fg shrink-0 mt-0.5">schedule</span>
                <div>
                  <p class="font-semibold text-status-waiting-fg">\${info.pendingQueueCount} \${info.pendingQueueCount === 1 ? 'movimiento pendiente' : 'movimientos pendientes'} de incorporar a Caja (\${fmtEuro(info.pendingQueueTotal)})</p>
                  <p class="text-label-sm text-light-on-surface-variant">Se registraron mientras la caja estaba cerrada para no perder ningún cobro ni pago en efectivo. Entrarán automáticamente al abrir la caja.</p>
                </div>
              </div>
              \${actionBtnHtml}
            </div>
            <div class="space-y-1 max-h-40 overflow-y-auto">\${rowsHtml}</div>
          \`;
          pendingCard.hidden = false;
          document.getElementById('pending-open-cash-btn')?.addEventListener('click', openNewCashModal);
          document.getElementById('pending-merge-open-btn')?.addEventListener('click', () => {
            if (!canAction('manageCash')) return;
            const list = [...(state.pendingCashMovements || [])];
            list.forEach(m => state.cashSession.movements.push({ ...m, incorporatedFromPending: true }));
            state.pendingCashMovements = [];
            saveState(state);
            refreshCashShellIndicators();
            countedCashInputVal = '';
            renderAll();
            window.showGlobalToast?.('Se han incorporado ' + list.length + ' movimiento(s) pendiente(s) a la caja abierta.');
          });
        } else {
          pendingCard.hidden = true;
          pendingCard.innerHTML = '';
        }

        // Banner caja cerrada (cuando no hay cola pendiente)
        const closedBanner = document.getElementById('cash-closed-banner');
        if (!sess.isOpen && info.pendingQueueCount === 0) {
          closedBanner.hidden = false;
          const lastIso = info.lastClosing?.dateIso || '';
          const closedToday = lastIso === info.todayIso;
          document.getElementById('cash-closed-banner-title').textContent = closedToday
            ? 'La caja de hoy está cerrada y archivada en el histórico.'
            : ('La caja del ' + (info.lastClosing?.date || info.sessionDateLabel) + ' está cerrada · Caja de hoy (' + info.todayLabel + ') pendiente de apertura.');
          document.getElementById('cash-closed-banner-sub').textContent = closedToday
            ? 'Cuando empiece el siguiente turno, pulsa «Abrir nueva caja» con el fondo de cambio que dejaste en el cajón.'
            : 'Pulsa «Abrir nueva caja» para iniciar la jornada de hoy con el fondo de cambio (' + fmtEuro(info.lastLeftFloat) + ').';
        } else {
          closedBanner.hidden = true;
        }

        const manualNetParts = [];
        if (t.cashManualIn > 0) manualNetParts.push('+ ' + fmtEuro(t.cashManualIn) + ' entradas');
        if (t.cashManualOut > 0) manualNetParts.push('− ' + fmtEuro(t.cashManualOut) + ' salidas');
        const formula = fmtEuro(t.opening) + ' inicial + ' + fmtEuro(t.cashPayments) + ' cobros' + (manualNetParts.length ? ' ' + manualNetParts.join(' ') : '');
        const totalCardTitle = info.isOverdue ? 'Total cobrado en esta caja' : 'Total cobrado hoy';

        document.getElementById('cash-kpi-grid').innerHTML = \`
          <div class="p-gutter-md rounded-md bg-light-surface-container-lowest border-2 border-light-primary/35 space-y-1">
            <p class="text-label-sm text-light-primary flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">payments</span><span>Efectivo en el cajón</span></p>
            <p class="font-mono text-headline-md text-light-on-surface">\${fmtEuro(t.expectedDrawer)}</p>
            <p class="text-[11px] leading-[15px] font-normal text-light-outline">\${escHtml(formula)}</p>
          </div>
          <div class="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant space-y-1">
            <p class="text-label-sm text-light-outline flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">credit_card</span><span>Tarjeta / Datáfono</span></p>
            <p class="font-mono text-headline-md text-light-on-surface">\${fmtEuro(t.cardTotal)}</p>
            <p class="text-[11px] leading-[15px] font-normal text-light-outline">\${t.cardCount} \${t.cardCount === 1 ? 'cobro' : 'cobros'} · No va al cajón</p>
          </div>
          <div class="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant space-y-1">
            <p class="text-label-sm text-light-outline flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">smartphone</span><span>Bizum / Transferencia</span></p>
            <p class="font-mono text-headline-md text-light-on-surface">\${fmtEuro(t.otherTotal)}</p>
            <p class="text-[11px] leading-[15px] font-normal text-light-outline">\${t.otherCount} \${t.otherCount === 1 ? 'cobro' : 'cobros'} · Directo a banco</p>
          </div>
          <div class="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant space-y-1">
            <p class="text-label-sm text-light-outline flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">receipt_long</span><span>\${escHtml(totalCardTitle)}</span></p>
            <p class="font-mono text-headline-md text-status-confirmed-fg">\${fmtEuro(t.totalCollected)}</p>
            <p class="text-[11px] leading-[15px] font-normal text-light-outline">Suma de todos los medios (sin cambio inicial)</p>
          </div>
        \`;
      }

      function renderMovements() {
        const info = getCashStatusInfo();
        const allMovs = state.cashSession.movements || [];
        const distinctDays = new Set(allMovs.map(m => parseCashDateToIso(m.dateIso) || info.sessionDateIso));
        const showDateCol = info.isOverdue || distinctDays.size > 1;
        const gridColsCls = showDateCol
          ? 'xl:grid-cols-[106px_minmax(0,1.4fr)_116px_118px_104px]'
          : 'xl:grid-cols-[64px_minmax(0,1.4fr)_116px_118px_104px]';
        const headEl = document.getElementById('cash-movements-head');
        if (headEl) {
          headEl.className = 'hidden xl:grid ' + gridColsCls + ' gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline';
        }
        const timeColEl = document.getElementById('cash-movements-time-col');
        if (timeColEl) timeColEl.textContent = showDateCol ? 'Fecha / Hora' : 'Hora';

        const q = document.getElementById('cash-search-input').value.trim().toLowerCase();
        const movs = [...allMovs].reverse().filter(m => {
          const meth = normalizeCashMethod(m.method);
          if (movFilter === 'drawer' && meth !== 'Efectivo') return false;
          if (movFilter === 'Tarjeta' && meth !== 'Tarjeta') return false;
          if (movFilter === 'other' && !(meth === 'Bizum' || meth === 'Transferencia')) return false;
          if (movFilter === 'manual' && !(m.type === 'cash_in' || m.type === 'cash_out' || m.type === 'opening')) return false;
          if (!q) return true;
          return (m.label || '').toLowerCase().includes(q) || (m.clientName || '').toLowerCase().includes(q) || (m.docRef || '').toLowerCase().includes(q);
        });

        const el = document.getElementById('cash-movements-list');
        el.innerHTML = movs.length ? movs.map(m => {
          const meth = normalizeCashMethod(m.method);
          const isNeg = Number(m.amount) < 0;
          const sign = isNeg ? '−' : '+';
          const amtCls = isNeg ? 'text-status-cancelled-fg' : (m.type === 'opening' ? 'text-light-outline' : 'text-status-confirmed-fg');
          const docHref = m.docRef && m.docRef.startsWith('F')
            ? '../facturacion/Facturacion.html?invoiceId=' + encodeURIComponent(m.docRef)
            : (m.docRef && m.docRef.startsWith('V-') ? '../ventas/Ventas.html' : '');
          const mIso = parseCashDateToIso(m.dateIso) || info.sessionDateIso;
          const isLater = m.type !== 'opening' && mIso > info.sessionDateIso;
          const shortDay = formatIsoToEsShort(mIso).replace(/\\s+\\d{4}$/, '');
          const timeCellHtml = showDateCol
            ? \`<div class="flex xl:flex-col items-center xl:items-start gap-1">
                <span class="font-mono text-[11px] px-1.5 py-0.5 rounded-sm \${isLater ? 'bg-status-waiting-bg text-status-waiting-fg font-semibold' : 'bg-light-surface-container text-light-outline'}">\${escHtml(shortDay)}</span>
                <span class="font-mono text-label-md text-light-outline">\${escHtml(m.time)}</span>
              </div>\`
            : \`<span class="font-mono text-label-md text-light-outline">\${escHtml(m.time)}</span>\`;
          const incBadge = m.incorporatedFromPending
            ? ' <span class="inline-flex px-1.5 py-0.2 rounded-sm text-[10px] font-medium bg-light-secondary-container text-light-on-secondary-container align-middle">Incorporado</span>'
            : '';
          return \`<div class="grid grid-cols-1 \${gridColsCls} gap-gutter-sm px-gutter-md py-gutter-sm items-center text-body-sm hover:bg-light-surface-container-low/50 \${isLater ? 'bg-status-waiting-bg/20' : ''}">
            \${timeCellHtml}
            <div class="min-w-0">
              <p class="text-light-on-surface font-medium truncate">\${escHtml(m.label)}\${incBadge}</p>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(m.clientName || '')}\${docHref ? ' · <a href="' + docHref + '" class="text-light-primary hover:underline font-mono">' + escHtml(m.docRef) + '</a>' : ''}</p>
            </div>
            <span class="inline-flex items-center gap-1 text-label-md text-light-on-surface-variant">
              <span class="material-symbols-outlined text-[15px] text-light-outline">\${methodIcon(meth)}</span>
              <span>\${escHtml(meth)}</span>
            </span>
            <div>\${movTypeBadge(m.type)}</div>
            <span class="font-mono text-title-md xl:text-right \${amtCls}">\${sign}\${fmtEuro(Math.abs(Number(m.amount) || 0))}</span>
          </div>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin movimientos para este filtro.</div>';
      }

      function openClosingPreview(closingObj) {
        const diffCls = Math.abs(closingObj.diff) < 0.009
          ? 'bg-status-confirmed-bg text-status-confirmed-fg'
          : (closingObj.diff > 0 ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-light-error-container text-light-on-error-container');
        const diffLabel = Math.abs(closingObj.diff) < 0.009
          ? 'Caja cuadrada al céntimo (0,00 €)'
          : (closingObj.diff > 0 ? 'Sobra ' + fmtEuro(closingObj.diff) : 'Falta ' + fmtEuro(Math.abs(closingObj.diff)));
        const dateRange = formatClosingDateRange(closingObj);
        const dayCounts = getClosingsCountByDay();
        const shiftLbl = closingShiftLabel(closingObj, dayCounts);
        const closedDateStr = closingObj.isDeferred && closingObj.closedAtDateIso
          ? formatIsoToEsShort(closingObj.closedAtDateIso) + ' · ' + (closingObj.closedAt || '')
          : (closingObj.closedAt || '');

        openPreviewModal({
          title: 'Resumen de cierre de caja · ' + dateRange + (shiftLbl ? ' · ' + shiftLbl : ''),
          subtitle: state.clinic.name + ' · Responsable: ' + closingObj.closedBy + (closedDateStr ? ' · Cierre: ' + closedDateStr : ''),
          html: \`
            <div class="p-gutter-md rounded \${diffCls} flex flex-wrap items-center justify-between gap-2 text-label-lg">
              <span class="inline-flex items-center gap-2"><span class="material-symbols-outlined text-[20px]">\${Math.abs(closingObj.diff) < 0.009 ? 'check_circle' : 'info'}</span><span>\${escHtml(diffLabel)}</span></span>
              <span class="inline-flex flex-wrap items-center gap-1">\${closingModeBadgeHtml(closingObj, dayCounts)}</span>
            </div>
            <div class="grid grid-cols-2 gap-gutter-md text-body-sm">
              <div class="p-gutter-md rounded border border-light-outline-variant space-y-1">
                <p class="text-label-sm uppercase text-light-outline">Efectivo en cajón</p>
                <p class="flex justify-between"><span>Fondo inicial:</span><strong class="font-mono">\${fmtEuro(closingObj.openingFloat)}</strong></p>
                <p class="flex justify-between"><span>Cobros en efectivo:</span><strong class="font-mono">+\${fmtEuro(closingObj.cashIn)}</strong></p>
                <p class="flex justify-between"><span>Salidas del cajón:</span><strong class="font-mono">−\${fmtEuro(closingObj.cashOut)}</strong></p>
                <p class="flex justify-between border-t border-light-outline-variant pt-1"><span>Esperado:</span><strong class="font-mono">\${fmtEuro(closingObj.expectedCash)}</strong></p>
                <p class="flex justify-between"><span>Contado real:</span><strong class="font-mono">\${fmtEuro(closingObj.countedCash)}</strong></p>
              </div>
              <div class="p-gutter-md rounded border border-light-outline-variant space-y-1">
                <p class="text-label-sm uppercase text-light-outline">Resumen de cobros y retirada</p>
                <p class="flex justify-between"><span>Tarjeta / Datáfono:</span><strong class="font-mono">\${fmtEuro(closingObj.cardTotal)}</strong></p>
                <p class="flex justify-between"><span>Bizum / Transferencia:</span><strong class="font-mono">\${fmtEuro(closingObj.otherTotal)}</strong></p>
                <p class="flex justify-between border-t border-light-outline-variant pt-1"><span>Total cobrado:</span><strong class="font-mono text-light-primary">\${fmtEuro(closingObj.totalCollected)}</strong></p>
                <p class="flex justify-between"><span>Cambio para mañana:</span><strong class="font-mono">\${fmtEuro(closingObj.leftForNextDay)}</strong></p>
                <p class="flex justify-between"><span>Retirado (sobre/banco):</span><strong class="font-mono">\${fmtEuro(closingObj.withdrawn)}</strong></p>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm text-body-sm">
              <div class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between gap-2">
                <span class="text-light-outline">Comprobación datáfono:</span>
                <span class="px-2 py-0.5 rounded-sm text-label-sm \${closingObj.cardChecked ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container text-light-outline'}">\${closingObj.cardChecked ? 'Verificado' : 'No marcado'}</span>
              </div>
              <div class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between gap-2">
                <span class="text-light-outline">Bizum / Transferencia:</span>
                <span class="px-2 py-0.5 rounded-sm text-label-sm \${closingObj.otherChecked ? 'bg-status-confirmed-bg text-status-confirmed-fg' : ((Number(closingObj.otherTotal) || 0) > 0 ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-light-surface-container text-light-outline')}">\${closingObj.otherChecked ? 'Verificado' : 'Sin verificar'}</span>
              </div>
            </div>
            \${closingObj.note ? '<div class="p-gutter-md rounded bg-light-surface-container-low text-body-sm"><strong>Observaciones:</strong> ' + escHtml(closingObj.note) + '</div>' : ''}
          \`,
        });
      }

      function renderClosingsHistory() {
        const rows = state.cashClosings || [];
        const dayCounts = getClosingsCountByDay();
        const el = document.getElementById('cash-closings-list');
        el.innerHTML = rows.length ? rows.map(c => {
          const ok = Math.abs(c.diff) < 0.009;
          const diffText = ok ? 'Cuadrada' : ((c.diff > 0 ? '+' : '−') + fmtEuro(Math.abs(c.diff)));
          const diffCls = ok ? 'bg-status-confirmed-bg text-status-confirmed-fg' : (c.diff > 0 ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-light-error-container text-light-on-error-container');
          const dateLabel = formatClosingDateRange(c);
          return \`<div class="grid grid-cols-1 xl:grid-cols-[110px_minmax(0,1fr)_112px_112px_106px_100px] gap-gutter-sm px-gutter-md py-gutter-sm items-center text-body-sm">
            <div>
              <p class="font-mono text-label-md text-light-on-surface">\${escHtml(dateLabel)}</p>
              <p class="text-label-sm font-mono text-light-outline">\${escHtml(c.closedAt || '')}</p>
            </div>
            <div class="min-w-0 space-y-0.5">
              <div class="flex flex-wrap items-center gap-1.5">
                <p class="text-light-on-surface font-medium truncate">\${escHtml(c.closedBy)}</p>
                \${closingModeBadgeHtml(c, dayCounts)}
                <span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm text-[11px] font-medium \${c.cardChecked ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container text-light-outline'}" title="Comprobación de cierre de datáfono">Datáfono \${c.cardChecked ? '✓' : '· pendiente'}</span>
                <span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm text-[11px] font-medium \${c.otherChecked ? 'bg-status-confirmed-bg text-status-confirmed-fg' : ((Number(c.otherTotal) || 0) > 0 ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-light-surface-container text-light-outline')}" title="Verificación de cobros por Bizum o transferencia">Bizum / Transf. \${c.otherChecked ? '✓' : '· sin verificar'}</span>
              </div>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(c.note || 'Sin incidencias')}</p>
            </div>
            <span class="font-mono text-title-md xl:text-right text-light-on-surface">\${fmtEuro(c.totalCollected)}</span>
            <span class="font-mono text-body-sm xl:text-right text-light-on-surface-variant">\${fmtEuro(c.countedCash)}</span>
            <div class="xl:text-right"><span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-semibold \${diffCls}">\${escHtml(diffText)}</span></div>
            <div class="xl:text-right">
              <button type="button" data-print-closing="\${c.id}" class="print-closing-btn h-7 px-2.5 rounded border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1">
                <span class="material-symbols-outlined text-[14px]">print</span><span>PDF</span>
              </button>
            </div>
          </div>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Aún no hay cierres registrados.</div>';

        el.querySelectorAll('.print-closing-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const c = (state.cashClosings || []).find(x => x.id === btn.dataset.printClosing);
            if (c) openClosingPreview(c);
          });
        });
      }

      function renderRightPanel() {
        const panel = document.getElementById('cash-right-panel');
        const sess = state.cashSession;
        const info = getCashStatusInfo();

        if (!sess.isOpen) {
          const last = (state.cashClosings || [])[0];
          const pendingHtml = info.pendingQueueCount > 0
            ? \`<div class="p-gutter-sm rounded border border-status-waiting-fg/35 bg-status-waiting-bg/70 text-body-sm text-status-waiting-fg">
                <strong>\${info.pendingQueueCount} movimiento(s) pendiente(s)</strong> (\${fmtEuro(info.pendingQueueTotal)}) se incorporarán automáticamente al abrir la nueva caja.
              </div>\`
            : '';
          panel.innerHTML = \`
            <div class="space-y-1">
              <p class="text-label-sm uppercase tracking-wide text-light-outline">Turno cerrado</p>
              <h2 class="font-headline text-headline-md text-light-on-surface">Caja cerrada correctamente</h2>
              <p class="text-body-sm text-light-outline">Último cierre: \${escHtml(last ? formatClosingDateRange(last) + ' · ' + last.closedAt : sess.date)}</p>
            </div>
            \${pendingHtml}
            \${last ? \`<div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-1.5 text-body-sm">
              <p class="flex justify-between"><span class="text-light-outline">Cerrada por:</span><strong class="text-light-on-surface">\${escHtml(last.closedBy)}</strong></p>
              <p class="flex justify-between"><span class="text-light-outline">Total cobrado:</span><strong class="font-mono">\${fmtEuro(last.totalCollected)}</strong></p>
              <p class="flex justify-between"><span class="text-light-outline">Efectivo contado:</span><strong class="font-mono">\${fmtEuro(last.countedCash)}</strong></p>
              <p class="flex justify-between"><span class="text-light-outline">Cambio dejado en cajón:</span><strong class="font-mono text-light-primary">\${fmtEuro(last.leftForNextDay)}</strong></p>
              <p class="flex justify-between"><span class="text-light-outline">Retirado a sobre / banco:</span><strong class="font-mono">\${fmtEuro(last.withdrawn)}</strong></p>
            </div>\` : ''}
            <div class="flex flex-col gap-gutter-xs">
              \${last ? '<button type="button" id="rp-print-last-btn" class="w-full h-9 rounded border border-light-outline-variant text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1.5"><span class="material-symbols-outlined text-[18px]">print</span><span>Imprimir resumen del cierre</span></button>' : ''}
              <button type="button" id="rp-open-cash-btn" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">lock_open</span>
                <span>\${info.pendingQueueCount > 0 ? 'Abrir caja e incorporar pendientes' : 'Abrir nueva caja'}</span>
              </button>
            </div>
          \`;
          document.getElementById('rp-print-last-btn')?.addEventListener('click', () => last && openClosingPreview(last));
          document.getElementById('rp-open-cash-btn')?.addEventListener('click', openNewCashModal);
          return;
        }

        const splitCtx = resolveSplitContext(info);
        const t = computeCashTotals(splitCtx.includedMovs);

        if (countedCashInputVal === '') countedCashInputVal = t.expectedDrawer.toFixed(2);
        if (leaveFloatInputVal === '') leaveFloatInputVal = (sess.nextDayFloat ?? 150).toFixed(2);
        const staffList = getActiveStaff();
        const staffOptsHtml = buildStaffOptionsHtml(staffList, closeStaffNameVal, { valueField: 'name', showRole: true, includeEmpty: true, emptyLabel: '— Seleccionar empleado —' });

        const counted = Math.max(0, parseFloat(countedCashInputVal) || 0);
        const diff = Number((counted - t.expectedDrawer).toFixed(2));
        const leaveFloat = Math.max(0, parseFloat(leaveFloatInputVal) || 0);
        const toWithdraw = Math.max(0, Number((counted - leaveFloat).toFixed(2)));

        const diffOk = Math.abs(diff) < 0.009;
        const diffBoxCls = diffOk
          ? 'bg-status-confirmed-bg text-status-confirmed-fg'
          : (diff > 0 ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-light-error-container text-light-on-error-container');
        const diffIcon = diffOk ? 'check_circle' : (diff > 0 ? 'info' : 'warning');
        const diffMsg = diffOk
          ? '¡Caja cuadrada al céntimo!'
          : (diff > 0 ? 'Sobra ' + fmtEuro(diff) + ' respecto a lo esperado' : 'Falta ' + fmtEuro(Math.abs(diff)) + ' respecto a lo esperado');

        // Bloque selector de movimientos posteriores (urgencias tras las 00:00 o cobros del día siguiente)
        let splitSelectorHtml = '';
        if (info.isOverdue && splitCtx.laterMovs.length > 0) {
          const carriedSum = Number(splitCtx.carriedMovs.reduce((s, m) => s + (Number(m.amount) || 0), 0).toFixed(2));
          const checklistHtml = splitCtx.effectiveMode === 'split'
            ? \`<div class="mt-2 pt-2 border-t border-status-waiting-fg/20 space-y-1">
                <p class="text-[11px] text-light-on-surface-variant">Marca los que pasan a la caja de hoy (desmarca una urgencia de madrugada si pertenece al turno del \${escHtml(info.sessionDateLabel)}):</p>
                <div class="max-h-36 overflow-y-auto space-y-1">
                  \${splitCtx.laterMovs.map(m => {
                    const checked = carryToNextDayIds.has(m.id);
                    const early = isEarlyMorningNextDay(m, info.sessionDateIso);
                    const dayShort = formatIsoToEsShort(parseCashDateToIso(m.dateIso) || info.todayIso).replace(/\\s+\\d{4}$/, '');
                    return \`<label class="flex items-start justify-between gap-2 px-2 py-1 rounded bg-light-surface-container-lowest border border-light-outline-variant text-[11px] cursor-pointer">
                      <span class="flex items-start gap-1.5 min-w-0">
                        <input type="checkbox" class="carry-mov-chk mt-0.5 rounded border-light-outline-variant text-light-primary" data-mov-id="\${escHtml(m.id)}" \${checked ? 'checked' : ''} />
                        <span class="min-w-0">
                          <span class="font-mono text-light-outline">\${escHtml(dayShort)} \${escHtml(m.time)}</span>
                          \${early ? '<span class="ml-1 px-1 rounded-sm bg-status-consulting-bg text-status-consulting-fg">Madrugada</span>' : ''}
                          <span class="block text-light-on-surface truncate">\${escHtml(m.label)}</span>
                        </span>
                      </span>
                      <span class="font-mono shrink-0 text-light-on-surface">\${fmtEuro(m.amount)}</span>
                    </label>\`;
                  }).join('')}
                </div>
                <p class="text-[11px] text-light-primary font-medium">\${splitCtx.carriedMovs.length > 0 ? 'Pasarán ' + splitCtx.carriedMovs.length + ' movimiento(s) (' + fmtEuro(carriedSum) + ') a la nueva caja de hoy.' : 'Todos los movimientos quedarán incluidos en este cierre.'}</p>
              </div>\`
            : '';
          splitSelectorHtml = \`
            <div id="cash-split-box" class="p-gutter-sm rounded border border-status-waiting-fg/35 bg-status-waiting-bg/55 space-y-1.5">
              <p class="text-label-md text-status-waiting-fg flex items-center gap-1">
                <span class="material-symbols-outlined text-[16px]">event_note</span>
                <span>Hay \${splitCtx.laterMovs.length} movimiento(s) posteriores al \${escHtml(info.sessionDateLabel)}</span>
              </p>
              <label class="flex items-start gap-2 text-[12px] text-light-on-surface cursor-pointer">
                <input type="radio" name="cash-split-mode" value="combined" \${splitCtx.effectiveMode === 'combined' ? 'checked' : ''} class="mt-0.5 text-light-primary" />
                <span><strong>Incluir todo en este cierre</strong> <span class="text-light-outline">(urgencia tras 00:00 o cierre acumulado)</span></span>
              </label>
              <label class="flex items-start gap-2 text-[12px] text-light-on-surface cursor-pointer">
                <input type="radio" name="cash-split-mode" value="split" \${splitCtx.effectiveMode === 'split' ? 'checked' : ''} class="mt-0.5 text-light-primary" />
                <span><strong>Separar jornadas</strong> <span class="text-light-outline">(cerrar \${escHtml(info.sessionDateLabel)} y pasar hoy a nueva caja)</span></span>
              </label>
              \${checklistHtml}
            </div>
          \`;
        }

        const submitLabel = info.isOverdue
          ? (splitCtx.effectiveMode === 'split' && splitCtx.carriedMovs.length > 0
            ? 'Cerrar ' + info.sessionDateLabel + ' y abrir caja de hoy'
            : 'Cerrar caja del ' + info.sessionDateLabel)
          : (info.currentShiftNumber > 1 ? ('Cerrar Turno ' + info.currentShiftNumber + ' de hoy') : 'Cerrar caja de hoy');
        const rightDateBadge = sess.date + (info.currentShiftNumber > 1 ? (' · Turno ' + info.currentShiftNumber) : '');

        panel.innerHTML = \`
          <div class="space-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-headline text-headline-md text-light-on-surface">Recuento y cierre guiado</h2>
              <span class="font-mono text-label-sm \${info.isOverdue ? 'text-status-waiting-fg font-semibold' : 'text-light-outline'}">\${escHtml(rightDateBadge)}</span>
            </div>
            <p class="text-[12px] leading-[16px] font-normal text-light-outline">\${info.isOverdue ? 'Cierra esta caja pendiente de la jornada anterior para dejar el historial cuadrado.' : 'Sigue estos 3 pasos al final del día para cuadrar el cajón sin complicaciones.'}</p>
          </div>

          \${splitSelectorHtml}

          <!-- Paso 1: Contar efectivo del cajón -->
          <div class="space-y-gutter-sm border-t border-light-outline-variant pt-gutter-md">
            <div class="flex items-center justify-between gap-2">
              <p class="text-label-lg text-light-on-surface">1. Cuenta el efectivo del cajón</p>
              <button type="button" id="toggle-bill-helper-btn" class="text-label-sm text-light-primary hover:underline">\${showBillHelper ? 'Ocultar billetes' : 'Ayuda por billetes'}</button>
            </div>

            <div class="flex items-center justify-between text-body-sm bg-light-surface-container-low px-gutter-md py-1.5 rounded">
              <span class="text-light-outline">Debe haber en cajón:</span>
              <strong class="font-mono text-light-on-surface">\${fmtEuro(t.expectedDrawer)}</strong>
            </div>

            <div id="bill-helper-box" \${showBillHelper ? '' : 'hidden'} class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/60 space-y-1.5">
              <p class="text-[11px] font-normal text-light-outline">Indica cuántos billetes tienes y calculamos el total automáticamente:</p>
              <div class="grid grid-cols-5 gap-1.5 text-center">
                <div><label for="bh-50" class="block text-label-sm font-mono text-light-outline">50 €</label><input id="bh-50" data-denom="50" type="number" min="0" value="\${billCounts[50]}" class="bh-inp w-full h-8 px-1 text-center rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-md" /></div>
                <div><label for="bh-20" class="block text-label-sm font-mono text-light-outline">20 €</label><input id="bh-20" data-denom="20" type="number" min="0" value="\${billCounts[20]}" class="bh-inp w-full h-8 px-1 text-center rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-md" /></div>
                <div><label for="bh-10" class="block text-label-sm font-mono text-light-outline">10 €</label><input id="bh-10" data-denom="10" type="number" min="0" value="\${billCounts[10]}" class="bh-inp w-full h-8 px-1 text-center rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-md" /></div>
                <div><label for="bh-5" class="block text-label-sm font-mono text-light-outline">5 €</label><input id="bh-5" data-denom="5" type="number" min="0" value="\${billCounts[5]}" class="bh-inp w-full h-8 px-1 text-center rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-md" /></div>
                <div><label for="bh-coins" class="block text-label-sm font-mono text-light-outline">Mon. €</label><input id="bh-coins" data-denom="coins" type="number" step="0.01" min="0" value="\${billCounts.coins}" class="bh-inp w-full h-8 px-1 text-center rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-md" /></div>
              </div>
            </div>

            <div>
              <label for="close-counted-cash" class="block text-label-md text-light-on-surface mb-1">Efectivo real que has contado (€)</label>
              <input id="close-counted-cash" type="number" step="0.01" min="0" value="\${escHtml(countedCashInputVal)}" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-title-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
            </div>

            <div id="close-diff-box" class="px-gutter-md py-gutter-sm rounded \${diffBoxCls} flex items-center gap-1.5 text-label-md">
              <span class="material-symbols-outlined text-[17px] shrink-0">\${diffIcon}</span>
              <span id="close-diff-text">\${escHtml(diffMsg)}</span>
            </div>
          </div>

          <!-- Paso 2: Comprobar datáfono y Bizum / transferencia -->
          <div class="space-y-gutter-xs border-t border-light-outline-variant pt-gutter-md">
            <p class="text-label-lg text-light-on-surface">2. Comprueba tarjeta y Bizum / transf.</p>
            <label for="close-card-check" class="flex items-start gap-2 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
              <input id="close-card-check" type="checkbox" \${cardCheckedVal ? 'checked' : ''} class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
              <span class="text-body-sm text-light-on-surface">Total tarjeta coincide con <strong class="font-mono">\${fmtEuro(t.cardTotal)}</strong></span>
            </label>
            <label for="close-other-check" class="flex items-start gap-2 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
              <input id="close-other-check" type="checkbox" \${otherCheckedVal ? 'checked' : ''} class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
              <span class="text-body-sm text-light-on-surface">Importe Bizum / transferencia verificado (<strong class="font-mono">\${fmtEuro(t.otherTotal)}</strong>)</span>
            </label>
          </div>

          <!-- Paso 3: Cambio para mañana -->
          <div class="space-y-gutter-sm border-t border-light-outline-variant pt-gutter-md">
            <p class="text-label-lg text-light-on-surface">\${splitCtx.effectiveMode === 'split' && splitCtx.carriedMovs.length > 0 ? '3. Fondo inicial para la caja de hoy' : '3. Cambio que dejas para mañana'}</p>
            <div class="grid grid-cols-2 gap-gutter-sm items-end">
              <div>
                <label for="close-leave-float" class="block text-label-sm text-light-outline mb-1">Dejar en cajón (€)</label>
                <input id="close-leave-float" type="number" step="0.01" min="0" value="\${escHtml(leaveFloatInputVal)}" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" />
              </div>
              <div class="p-gutter-sm rounded bg-light-secondary-container/45 border border-light-primary/20">
                <p class="text-[11px] font-normal text-light-on-secondary-container">Retirar a sobre / banco</p>
                <p id="close-withdraw-val" class="font-mono text-title-md text-light-primary">\${fmtEuro(toWithdraw)}</p>
              </div>
            </div>
            <div>
              <label for="close-staff-select" class="block text-label-sm text-light-outline mb-1">Empleado que realiza el cierre *</label>
              <select id="close-staff-select" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary">
                \${staffOptsHtml}
              </select>
            </div>
            <div>
              <label for="close-note" class="block text-label-sm text-light-outline mb-1">Nota del cierre (opcional)</label>
              <input id="close-note" type="text" value="\${escHtml(closeNoteVal)}" placeholder="Ej. Todo correcto, motivo de diferencia..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
            </div>
          </div>

          <div class="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-xs">
            <button type="button" id="close-cash-submit-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">lock</span>
              <span>\${escHtml(submitLabel)}</span>
            </button>
            <button type="button" id="preview-today-cash-btn" class="w-full h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[16px]">print</span>
              <span>Vista previa / Imprimir resumen</span>
            </button>
          </div>
        \`;

        panel.querySelectorAll('input[name="cash-split-mode"]').forEach(radio => {
          radio.addEventListener('change', () => {
            closeSplitMode = radio.value;
            countedCashInputVal = '';
            renderRightPanel();
          });
        });
        panel.querySelectorAll('.carry-mov-chk').forEach(chk => {
          chk.addEventListener('change', () => {
            const id = chk.dataset.movId;
            if (chk.checked) carryToNextDayIds.add(id);
            else carryToNextDayIds.delete(id);
            countedCashInputVal = '';
            renderRightPanel();
          });
        });

        function syncCloseMathInPlace() {
          const cVal = Math.max(0, parseFloat(document.getElementById('close-counted-cash').value) || 0);
          const lVal = Math.max(0, parseFloat(document.getElementById('close-leave-float').value) || 0);
          countedCashInputVal = document.getElementById('close-counted-cash').value;
          leaveFloatInputVal = document.getElementById('close-leave-float').value;
          const d = Number((cVal - t.expectedDrawer).toFixed(2));
          const w = Math.max(0, Number((cVal - lVal).toFixed(2)));
          const ok = Math.abs(d) < 0.009;
          const box = document.getElementById('close-diff-box');
          box.className = 'px-gutter-md py-gutter-sm rounded flex items-center gap-1.5 text-label-md '
            + (ok ? 'bg-status-confirmed-bg text-status-confirmed-fg' : (d > 0 ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-light-error-container text-light-on-error-container'));
          box.querySelector('.material-symbols-outlined').textContent = ok ? 'check_circle' : (d > 0 ? 'info' : 'warning');
          document.getElementById('close-diff-text').textContent = ok
            ? '¡Caja cuadrada al céntimo!'
            : (d > 0 ? 'Sobra ' + fmtEuro(d) + ' respecto a lo esperado' : 'Falta ' + fmtEuro(Math.abs(d)) + ' respecto a lo esperado');
          document.getElementById('close-withdraw-val').textContent = fmtEuro(w);
        }

        document.getElementById('toggle-bill-helper-btn').addEventListener('click', () => {
          showBillHelper = !showBillHelper;
          renderRightPanel();
        });
        panel.querySelectorAll('.bh-inp').forEach(inp => {
          inp.addEventListener('input', () => {
            const k = inp.dataset.denom;
            billCounts[k] = Math.max(0, parseFloat(inp.value) || 0);
            const sum = (billCounts[50] * 50) + (billCounts[20] * 20) + (billCounts[10] * 10) + (billCounts[5] * 5) + billCounts.coins;
            const cInp = document.getElementById('close-counted-cash');
            cInp.value = sum.toFixed(2);
            syncCloseMathInPlace();
          });
        });
        document.getElementById('close-counted-cash').addEventListener('input', syncCloseMathInPlace);
        document.getElementById('close-leave-float').addEventListener('input', syncCloseMathInPlace);
        document.getElementById('close-card-check').addEventListener('change', (e) => { cardCheckedVal = e.target.checked; });
        document.getElementById('close-other-check').addEventListener('change', (e) => { otherCheckedVal = e.target.checked; });
        document.getElementById('close-staff-select').addEventListener('change', (e) => { closeStaffNameVal = e.target.value; });
        document.getElementById('close-note').addEventListener('input', (e) => { closeNoteVal = e.target.value; });

        function buildDraftClosingObj() {
          const cVal = Math.max(0, parseFloat(document.getElementById('close-counted-cash').value) || 0);
          const lVal = Math.max(0, parseFloat(document.getElementById('close-leave-float').value) || 0);
          const selectedStaff = document.getElementById('close-staff-select')?.value || closeStaffNameVal || '';
          const nowT = getNowTimeHHMM();
          const todayIsoNow = getTodayIso();
          const incLater = splitCtx.includedMovs.filter(m => m.type !== 'opening' && (parseCashDateToIso(m.dateIso) || info.sessionDateIso) > info.sessionDateIso);
          const maxIncIso = incLater.reduce((mx, m) => {
            const d = parseCashDateToIso(m.dateIso) || info.sessionDateIso;
            return d > mx ? d : mx;
          }, info.sessionDateIso);
          const incLaterAllOvernight = incLater.length > 0 && incLater.every(m => isEarlyMorningNextDay(m, info.sessionDateIso));
          let mode = 'normal';
          if (splitCtx.effectiveMode === 'split' && splitCtx.carriedMovs.length > 0) {
            mode = 'split';
          } else if (incLater.length > 0) {
            mode = incLaterAllOvernight ? 'overnight' : 'combined';
          }
          return {
            id: 'CIERRE-' + Date.now(),
            date: sess.date,
            dateIso: info.sessionDateIso,
            shiftNumber: info.currentShiftNumber,
            openedAt: sess.openedAt || '',
            periodEndDateIso: maxIncIso > info.sessionDateIso ? maxIncIso : '',
            closedAtDateIso: todayIsoNow,
            closedAt: nowT,
            closedBy: selectedStaff,
            openingFloat: t.opening,
            cashIn: Number((t.cashPayments + t.cashManualIn).toFixed(2)),
            cashOut: t.cashManualOut,
            expectedCash: t.expectedDrawer,
            countedCash: Number(cVal.toFixed(2)),
            diff: Number((cVal - t.expectedDrawer).toFixed(2)),
            cardTotal: t.cardTotal,
            otherTotal: t.otherTotal,
            totalCollected: t.totalCollected,
            leftForNextDay: Number(lVal.toFixed(2)),
            withdrawn: Math.max(0, Number((cVal - lVal).toFixed(2))),
            cardChecked: cardCheckedVal,
            otherChecked: otherCheckedVal,
            closingMode: mode,
            isDeferred: todayIsoNow > info.sessionDateIso,
            carriedOutCount: splitCtx.carriedMovs.length,
            note: closeNoteVal.trim(),
          };
        }

        document.getElementById('preview-today-cash-btn').addEventListener('click', () => {
          openClosingPreview(buildDraftClosingObj());
        });
        document.getElementById('close-cash-submit-btn').addEventListener('click', () => {
          if (!canAction('manageCash')) {
            window.showGlobalToast?.('Tu perfil no tiene permiso para cerrar la caja.');
            return;
          }
          const closing = buildDraftClosingObj();
          if (!closing.closedBy) {
            window.showGlobalToast?.('Selecciona el empleado que realiza el cierre de caja.');
            document.getElementById('close-staff-select')?.focus();
            return;
          }
          state.cashClosings = state.cashClosings || [];
          state.cashClosings.unshift(closing);
          const willCarry = splitCtx.effectiveMode === 'split' && splitCtx.carriedMovs.length > 0;
          if (willCarry) {
            const openedRes = openCashSessionNow({
              openingFloat: closing.leftForNextDay,
              carryMovements: splitCtx.carriedMovs,
              dateIso: getTodayIso(),
              by: closing.closedBy,
            });
            countedCashInputVal = '';
            leaveFloatInputVal = '';
            closeStaffNameVal = '';
            closeNoteVal = '';
            cardCheckedVal = false;
            otherCheckedVal = false;
            showBillHelper = false;
            closeSplitMode = 'auto';
            lastLaterKey = '';
            renderAll();
            window.showGlobalToast?.('Cierre del ' + closing.date + ' guardado. Caja de hoy abierta con ' + fmtEuro(closing.leftForNextDay) + ' y ' + openedRes.carriedCount + ' movimiento(s) traspasado(s).');
            return;
          }
          state.cashSession.isOpen = false;
          state.cashSession.nextDayFloat = closing.leftForNextDay;
          saveState(state);
          refreshCashShellIndicators();
          countedCashInputVal = '';
          leaveFloatInputVal = '';
          closeStaffNameVal = '';
          closeNoteVal = '';
          cardCheckedVal = false;
          otherCheckedVal = false;
          showBillHelper = false;
          closeSplitMode = 'auto';
          lastLaterKey = '';
          renderAll();
          if (window.showGlobalToast) window.showGlobalToast('Caja cerrada y guardada en el histórico.');
        });
      }

      // Filtros de movimientos
      document.querySelectorAll('.cash-mf-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          movFilter = btn.dataset.mfilter;
          document.querySelectorAll('.cash-mf-btn').forEach(b => {
            const on = b === btn;
            b.className = 'cash-mf-btn h-8 px-gutter-md rounded-sm border text-label-md '
              + (on ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container' : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant');
          });
          renderMovements();
        });
      });
      document.getElementById('cash-search-input').addEventListener('input', renderMovements);

      // Modal: Entrada / Salida manual de efectivo
      const cmovModal = document.getElementById('cash-movement-modal');
      function setCmovKind(kind) {
        document.getElementById('cmov-kind').value = kind;
        document.querySelectorAll('.cmov-kind-btn').forEach(b => {
          const on = b.dataset.kind === kind;
          b.className = 'cmov-kind-btn h-10 rounded border text-label-lg inline-flex items-center justify-center gap-1.5 '
            + (on ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container' : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant');
        });
      }
      document.querySelectorAll('.cmov-kind-btn').forEach(b => b.addEventListener('click', () => setCmovKind(b.dataset.kind)));
      document.querySelectorAll('.cmov-preset-btn').forEach(b => b.addEventListener('click', () => {
        document.getElementById('cmov-label').value = b.dataset.preset;
        if (b.dataset.preset.includes('Cambio añadido')) setCmovKind('cash_in');
        else setCmovKind('cash_out');
      }));

      document.getElementById('open-movement-modal-btn').addEventListener('click', () => {
        setCmovKind('cash_out');
        document.getElementById('cmov-amount').value = '';
        document.getElementById('cmov-label').value = '';
        cmovModal.hidden = false;
        document.getElementById('cmov-amount').focus();
      });
      const closeCmov = () => { cmovModal.hidden = true; };
      document.getElementById('close-cmov-btn').addEventListener('click', closeCmov);
      document.getElementById('cancel-cmov-btn').addEventListener('click', closeCmov);
      document.getElementById('cash-movement-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!canAction('manageCash')) {
          window.showGlobalToast?.('Tu perfil no tiene permiso para registrar movimientos manuales de caja.');
          return;
        }
        const kind = document.getElementById('cmov-kind').value;
        const amt = Math.abs(parseFloat(document.getElementById('cmov-amount').value) || 0);
        const label = document.getElementById('cmov-label').value.trim();
        if (!amt || !label) return;
        const nowT = getNowTimeHHMM();
        state.cashSession.movements.push({
          id: 'mov-' + Date.now(),
          dateIso: getTodayIso(),
          time: nowT,
          type: kind,
          method: 'Efectivo',
          label,
          clientName: 'Movimiento manual de caja',
          docRef: '',
          amount: kind === 'cash_out' ? -Number(amt.toFixed(2)) : Number(amt.toFixed(2)),
          by: getActiveUserStaff().name,
        });
        saveState(state);
        refreshCashShellIndicators();
        countedCashInputVal = '';
        closeCmov();
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast((kind === 'cash_out' ? 'Salida' : 'Entrada') + ' de ' + fmtEuro(amt) + ' anotada en el cajón.');
      });

      // Modal: Abrir nueva caja
      const ocmModal = document.getElementById('open-cash-modal');
      function openNewCashModal() {
        const info = getCashStatusInfo();
        document.getElementById('ocm-float').value = Number(info.lastLeftFloat ?? 150).toFixed(2);
        const shiftNotice = document.getElementById('ocm-same-day-shift-notice');
        const submitBtn = document.getElementById('ocm-submit-btn');
        if (shiftNotice) {
          if (info.todayClosingsCount > 0) {
            const lastH = info.todayClosings[0]?.closedAt ? (' (último a las ' + info.todayClosings[0].closedAt + ')') : '';
            const cierreWord = info.todayClosingsCount === 1 ? '1 cierre registrado hoy' : (info.todayClosingsCount + ' cierres registrados hoy');
            shiftNotice.innerHTML = '<span class="material-symbols-outlined text-[18px] shrink-0 mt-0.5">info</span><div><p class="font-semibold">Ya existe ' + escHtml(cierreWord) + escHtml(lastH) + '.</p><p class="text-label-sm text-light-on-surface-variant mt-0.5">Si continúas, abrirás el <strong>Turno ' + info.nextShiftNumberForToday + '</strong> del ' + escHtml(info.todayLabel) + ' (ideal para cambio de turno o urgencias). Si ya terminaste la jornada, pulsa Cancelar.</p></div>';
            shiftNotice.hidden = false;
          } else {
            shiftNotice.hidden = true;
            shiftNotice.innerHTML = '';
          }
        }
        if (submitBtn) {
          submitBtn.textContent = info.todayClosingsCount > 0 ? ('Abrir Turno ' + info.nextShiftNumberForToday) : 'Abrir caja';
        }
        const pendingNotice = document.getElementById('ocm-pending-notice');
        if (pendingNotice) {
          if (info.pendingQueueCount > 0) {
            pendingNotice.innerHTML = 'Se incorporarán automáticamente <strong>' + info.pendingQueueCount + ' movimiento(s) pendiente(s)</strong> registrados con la caja cerrada (' + fmtEuro(info.pendingQueueTotal) + ').';
            pendingNotice.hidden = false;
          } else {
            pendingNotice.hidden = true;
            pendingNotice.innerHTML = '';
          }
        }
        ocmModal.hidden = false;
        document.getElementById('ocm-float').focus();
      }
      document.getElementById('open-new-session-btn').addEventListener('click', openNewCashModal);
      const closeOcm = () => { ocmModal.hidden = true; };
      document.getElementById('close-ocm-btn').addEventListener('click', closeOcm);
      document.getElementById('cancel-ocm-btn').addEventListener('click', closeOcm);
      document.getElementById('open-cash-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!canAction('manageCash')) {
          window.showGlobalToast?.('Tu perfil no tiene permiso para abrir o cerrar caja.');
          return;
        }
        const initFloat = Math.max(0, parseFloat(document.getElementById('ocm-float').value) || 0);
        const res = openCashSessionNow({ openingFloat: initFloat });
        countedCashInputVal = '';
        leaveFloatInputVal = '';
        closeOcm();
        setCashTab('today');
        const incTxt = res.incorporatedPendingCount > 0
          ? ' y ' + res.incorporatedPendingCount + ' movimiento(s) pendiente(s) incorporado(s).'
          : '.';
        const shiftLabel = (res.shiftNumber || 1) > 1 ? (' (Turno ' + res.shiftNumber + ')') : '';
        if (window.showGlobalToast) window.showGlobalToast('Nueva caja' + shiftLabel + ' abierta con ' + fmtEuro(initFloat) + ' de fondo inicial' + incTxt);
      });

      function renderAll() {
        renderHeaderAndKpis();
        renderMovements();
        renderClosingsHistory();
        renderRightPanel();
      }

      renderAll();
    </script>
  </body>
</html>`;

writeScreen("screens/caja/Caja.html", cajaHtml);
