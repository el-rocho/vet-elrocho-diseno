import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderHead,
  renderSidebar,
  renderHeader,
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
// CONFIGURACIÓN · IMPUESTOS (3 pestañas: Tipos de IVA | Recargo de equivalencia (RE) | Retenciones IRPF · panel derecho 380px)
// ============================================================================
const configImpuestosHtml = `${renderHead("Configuración · Impuestos")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("impuestos")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <!-- Pestañas superiores unificadas -->
              <div class="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-0">
                <div role="tablist" aria-label="Configuración de impuestos" class="flex flex-wrap items-center gap-x-5 gap-y-1">
                  <button type="button" role="tab" id="tax-tab-iva" data-taxtab="iva" aria-selected="true" class="tax-tab-btn pb-2.5 border-b-2 border-light-primary font-headline text-title-md text-light-primary inline-flex items-center gap-1.5">
                    <span>Tipos de IVA</span>
                    <span id="tax-count-iva" class="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">0</span>
                  </button>
                  <button type="button" role="tab" id="tax-tab-re" data-taxtab="re" aria-selected="false" class="tax-tab-btn pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5">
                    <span>Recargo de equivalencia (RE)</span>
                    <span id="tax-count-re" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                  </button>
                  <button type="button" role="tab" id="tax-tab-irpf" data-taxtab="irpf" aria-selected="false" class="tax-tab-btn pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5">
                    <span>Retenciones IRPF</span>
                    <span id="tax-count-irpf" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                  </button>
                </div>
                <div class="flex items-center gap-gutter-sm pb-2">
                  <button type="button" id="tax-restore-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[16px]">restart_alt</span>
                    <span>Restaurar tipos AEAT</span>
                  </button>
                  <button type="button" id="tax-new-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span id="tax-new-btn-label">Nuevo tipo de IVA</span>
                  </button>
                </div>
              </div>

              <!-- Nota de integridad histórica -->
              <div class="p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low/70 text-[12px] leading-[17px] text-light-on-surface-variant flex items-start gap-2.5">
                <span class="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5">verified_user</span>
                <span><strong>Integridad histórica garantizada:</strong> los cambios que realices aquí se aplican a nuevos registros, catálogos y borradores. Las facturas emitidas y los gastos ya registrados conservan siempre los porcentajes vigentes en su fecha de expedición.</span>
              </div>

              <!-- Filtros y búsqueda -->
              <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por estado">
                  <button type="button" data-tax-status="active" class="tax-status-btn h-8 px-3 rounded border text-label-md border-light-primary bg-light-secondary-container text-light-on-secondary-container">Activos</button>
                  <button type="button" data-tax-status="all" class="tax-status-btn h-8 px-3 rounded border text-label-md border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant">Todos</button>
                  <button type="button" data-tax-status="inactive" class="tax-status-btn h-8 px-3 rounded border text-label-md border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant">Inactivos</button>
                  <select id="tax-scope-filter" hidden aria-label="Filtrar por ámbito" class="h-8 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface">
                    <option value="all">Todos los ámbitos</option>
                    <option value="sales">Facturas emitidas</option>
                    <option value="purchases">Gastos y proveedores</option>
                  </select>
                </div>
                <div class="relative w-full sm:w-64">
                  <span class="material-symbols-outlined text-[18px] text-light-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">search</span>
                  <input id="tax-search" type="search" placeholder="Buscar código, nombre o %..." class="w-full h-8 pl-8 pr-3 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary" />
                </div>
              </div>

              <!-- Listado principal -->
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div id="tax-table-head" class="hidden xl:grid xl:grid-cols-[minmax(0,1.5fr)_84px_minmax(0,1fr)_96px_88px_90px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline"></div>
                <div id="tax-list" class="divide-y divide-light-outline-variant"></div>
              </div>
            </section>

            <!-- Panel derecho (380px): Editor y resumen fiscal -->
            <aside class="space-y-gutter-md lg:sticky lg:top-[72px]">
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <h2 id="tax-editor-title" class="font-headline text-title-md text-light-on-surface truncate">Detalle del tipo</h2>
                    <p id="tax-editor-subtitle" class="text-label-sm text-light-outline truncate"></p>
                  </div>
                  <span id="tax-editor-badge" class="px-2 py-0.5 rounded-sm text-label-sm font-medium shrink-0"></span>
                </div>

                <form id="tax-editor-form" novalidate class="p-gutter-lg space-y-gutter-md">
                  <input type="hidden" id="tx-id" />
                  <div class="grid grid-cols-2 gap-gutter-sm">
                    <div>
                      <label for="tx-code" class="block text-label-sm text-light-on-surface mb-1">Código <span class="text-status-urgent-fg">*</span></label>
                      <input id="tx-code" type="text" required maxlength="16" placeholder="Ej. IVA21" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm uppercase" />
                    </div>
                    <div>
                      <label for="tx-rate" class="block text-label-sm text-light-on-surface mb-1">Porcentaje (%) <span class="text-status-urgent-fg">*</span></label>
                      <div class="relative">
                        <input id="tx-rate" type="number" required min="0" max="100" step="0.01" class="w-full h-9 pl-gutter-sm pr-7 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" />
                        <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-label-sm font-mono text-light-outline pointer-events-none">%</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label for="tx-name" class="block text-label-sm text-light-on-surface mb-1">Denominación <span class="text-status-urgent-fg">*</span></label>
                    <input id="tx-name" type="text" required maxlength="64" placeholder="Ej. IVA General" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                  </div>

                  <div id="tx-scope-wrap">
                    <label for="tx-scope" class="block text-label-sm text-light-on-surface mb-1">Ámbito de uso</label>
                    <select id="tx-scope" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                      <option value="both">Facturas emitidas y gastos</option>
                      <option value="sales">Solo facturas emitidas</option>
                      <option value="purchases">Solo gastos y proveedores</option>
                    </select>
                  </div>

                  <div id="tx-linked-iva-wrap" hidden>
                    <label for="tx-linked-iva" class="block text-label-sm text-light-on-surface mb-1">Tipo de IVA asociado automáticamente</label>
                    <select id="tx-linked-iva" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
                    <p class="text-[11px] leading-[15px] text-light-outline mt-1">Se sugiere automáticamente en Gastos y en la valoración de Stock de Tienda en recargo de equivalencia.</p>
                  </div>

                  <div id="tx-aeat-wrap" hidden>
                    <label for="tx-aeat-model" class="block text-label-sm text-light-on-surface mb-1">Modelo AEAT asociado (en gastos)</label>
                    <select id="tx-aeat-model" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                      <option value="111">Modelo 111 / 190 (Profesionales y actividades)</option>
                      <option value="115">Modelo 115 / 180 (Arrendamientos de inmuebles)</option>
                      <option value="none">Sin modelo (0 %)</option>
                    </select>
                  </div>

                  <div>
                    <label for="tx-valid-from" class="block text-label-sm text-light-on-surface mb-1">Vigente desde</label>
                    <input id="tx-valid-from" type="date" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" />
                  </div>

                  <div class="space-y-1.5 pt-1 border-t border-light-outline-variant">
                    <label class="flex items-start gap-2 text-body-sm cursor-pointer">
                      <input id="tx-active" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary" />
                      <span>
                        <span class="block font-medium text-light-on-surface">Tipo activo</span>
                        <span class="block text-[11px] leading-[15px] text-light-outline">Si se desactiva, deja de ofrecerse en nuevos documentos conservando los registros históricos.</span>
                      </span>
                    </label>
                    <label id="tx-default-sales-wrap" class="flex items-center gap-2 text-body-sm cursor-pointer">
                      <input id="tx-default-sales" type="checkbox" class="rounded border-light-outline-variant text-light-primary" />
                      <span id="tx-default-sales-label">Tipo habitual por defecto en ventas / facturas</span>
                    </label>
                  </div>

                  <div>
                    <label for="tx-notes" class="block text-label-sm text-light-on-surface mb-1">Notas / referencia normativa</label>
                    <textarea id="tx-notes" rows="2" placeholder="Ej. Art. 90 LIVA, cambio por Real Decreto..." class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></textarea>
                  </div>

                  <div id="tx-usage-box" class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm text-light-on-surface-variant"></div>
                  <p id="tx-form-error" hidden class="text-label-sm text-status-urgent-fg"></p>

                  <div class="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                    <button type="button" id="tx-delete-btn" class="h-9 px-gutter-md rounded border border-status-cancelled-fg/30 text-status-cancelled-fg hover:bg-status-cancelled-bg/50 disabled:opacity-40 disabled:cursor-not-allowed text-label-md inline-flex items-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">delete</span>
                      <span>Eliminar</span>
                    </button>
                    <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-label-lg inline-flex items-center gap-1.5 ml-auto">
                      <span class="material-symbols-outlined text-[18px]">save</span>
                      <span id="tx-save-label">Guardar cambios</span>
                    </button>
                  </div>
                </form>
              </div>

              <!-- Resumen de reglas fiscales activas -->
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-sm">
                <div class="flex items-center justify-between gap-2">
                  <h3 class="font-headline text-title-sm text-light-on-surface">Reglas fiscales de la clínica</h3>
                  <a href="../configuracion-clinica/ConfiguracionClinica.html?tab=actividades" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5"><span>Configurar</span><span aria-hidden="true" class="material-symbols-outlined text-[13px]">open_in_new</span></a>
                </div>
                <div id="tax-clinic-summary" class="space-y-1.5 text-[12px] leading-[17px] text-light-on-surface-variant"></div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal de transición al cambiar el porcentaje de un impuesto en uso -->
    <dialog id="tax-transition-dialog" class="m-auto p-0 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest shadow-xl max-w-lg w-[calc(100%-24px)] text-light-on-surface">
      <form id="tax-transition-form" method="dialog" class="divide-y divide-light-outline-variant">
        <div class="px-gutter-lg py-gutter-md bg-light-surface-container-low/60 flex items-center justify-between gap-2">
          <h2 class="font-headline text-title-md">Actualizar elementos que usan este tipo</h2>
          <button type="button" id="tax-tr-close" class="w-8 h-8 rounded border border-light-outline-variant bg-white flex items-center justify-center text-light-on-surface-variant" aria-label="Cerrar"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <div class="p-gutter-lg space-y-gutter-md text-body-sm">
          <p id="tax-tr-desc" class="text-light-on-surface-variant leading-relaxed"></p>
          <div id="tax-tr-options" class="space-y-2"></div>
          <p class="text-[11px] leading-[16px] text-light-outline">Las facturas emitidas y los gastos ya contabilizados nunca se modifican; conservan el tipo original de su fecha.</p>
        </div>
        <div class="px-gutter-lg py-gutter-md flex justify-end gap-gutter-sm bg-light-surface-container-low/40">
          <button type="button" id="tax-tr-cancel" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-white text-label-lg">Cancelar</button>
          <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg">Aplicar cambio</button>
        </div>
      </form>
    </dialog>

    <script>
${renderCoreRuntimeJs()}
      initShell();
      ensureTaxConfig(state);

      const taxUrlParams = new URLSearchParams(window.location.search);
      const tabParam = taxUrlParams.get('tab');
      let activeTab = tabParam === 're' ? 're' : (tabParam === 'irpf' ? 'irpf' : 'iva');
      let statusFilter = 'active';
      let scopeFilter = 'all';
      let selectedId = null;
      let isCreating = false;
      let pendingTransition = null;

      function getListForTab(tab = activeTab) {
        const cfg = getTaxConfig(state);
        if (tab === 're') return cfg.reRates;
        if (tab === 'irpf') return cfg.irpfRates;
        return cfg.ivaRates;
      }

      function setListForTab(tab, list) {
        const cfg = getTaxConfig(state);
        if (tab === 're') cfg.reRates = list;
        else if (tab === 'irpf') cfg.irpfRates = list;
        else cfg.ivaRates = list;
      }

      function computeUsage(tab, item) {
        if (!item) return { total: 0, details: [], historical: 0 };
        const rate = Number(item.rate);
        const details = [];
        let catalogCount = 0;
        let historical = 0;

        if (tab === 'iva') {
          const srvCnt = (state.services || []).filter(s => Math.abs(Number(s.iva ?? 21) - rate) < 1e-6).length;
          const medCnt = (state.medications || []).filter(m => Math.abs(Number(m.iva ?? 10) - rate) < 1e-6).length;
          const prodCnt = (state.products || []).filter(p => Math.abs(Number(p.iva ?? 21) - rate) < 1e-6).length;
          const reLinked = (getTaxConfig(state).reRates || []).filter(r => r.linkedIvaId === item.id).length;
          const invLines = (state.invoices || []).filter(inv => (inv.items || []).some(it => Math.abs(Number(it.iva ?? 21) - rate) < 1e-6)).length;
          const expLines = (state.expenses || []).filter(ex => (ex.lines || []).some(l => Math.abs(Number(l.rate ?? 21) - rate) < 1e-6)).length;
          if (srvCnt) details.push(srvCnt + ' servicio(s)');
          if (medCnt) details.push(medCnt + ' medicamento(s)');
          if (prodCnt) details.push(prodCnt + ' producto(s)');
          if (reLinked) details.push(reLinked + ' tipo(s) de RE asociado(s)');
          catalogCount = srvCnt + medCnt + prodCnt;
          historical = invLines + expLines;
          if (invLines) details.push(invLines + ' factura(s)/borrador(es)');
          if (expLines) details.push(expLines + ' gasto(s)');
        } else if (tab === 're') {
          const expCnt = (state.expenses || []).filter(ex => (ex.lines || []).some(l => Math.abs(Number(l.reRate || 0) - rate) < 1e-6 && rate > 0)).length;
          if (expCnt) details.push(expCnt + ' factura(s) de gasto');
          historical = expCnt;
        } else if (tab === 'irpf') {
          const actsCnt = (state.clinic?.economicActivities || []).filter(a => a.irpfTaxId === item.id || (rate > 0 && Math.abs(Number(a.irpfRate || 0) - rate) < 1e-6)).length;
          const supCnt = (state.suppliers || []).filter(s => s.applyIrpf && Math.abs(Number(s.irpfRate || 0) - rate) < 1e-6).length;
          const invCnt = (state.invoices || []).filter(inv => Math.abs(Number(inv.irpfRate || 0) - rate) < 1e-6 && rate > 0).length;
          if (actsCnt) details.push(actsCnt + ' actividad(es) de la clínica');
          if (supCnt) details.push(supCnt + ' proveedor(es)');
          if (invCnt) details.push(invCnt + ' factura(s) con retención');
          catalogCount = actsCnt + supCnt;
          historical = invCnt;
        }
        return { total: catalogCount + historical, catalogCount, historical, details };
      }

      function scopeLabel(scope) {
        if (scope === 'sales') return 'Solo emitidas';
        if (scope === 'purchases') return 'Gastos / prov.';
        return 'Emitidas y gastos';
      }

      function renderCounts() {
        const cfg = getTaxConfig(state);
        document.getElementById('tax-count-iva').textContent = String((cfg.ivaRates || []).filter(r => r.active !== false).length);
        document.getElementById('tax-count-re').textContent = String((cfg.reRates || []).filter(r => r.active !== false).length);
        document.getElementById('tax-count-irpf').textContent = String((cfg.irpfRates || []).filter(r => r.active !== false).length);
      }

      function renderClinicSummary() {
        const el = document.getElementById('tax-clinic-summary');
        const c = state.clinic || {};
        const comp = isClinicCompany(state);
        const acts = (c.economicActivities || []).filter(a => a.enabled !== false);
        const reActs = acts.filter(a => a.ivaRegime === 'Recargo de equivalencia');
        const irpfActs = acts.filter(a => getActivityIrpfRate(a.id, state) > 0);
        const irpfClients = (state.clients || []).filter(cl => cl.applyIrpf).length;
        el.innerHTML = ''
          + '<p><strong class="text-light-on-surface">Forma jurídica:</strong> ' + escHtml(c.legalForm || 'Autónomo / Persona física (IRPF)') + '</p>'
          + '<p><strong class="text-light-on-surface">IRPF en emitidas:</strong> '
          + (comp
            ? 'No aplica en Sociedades mercantiles (IS).'
            : (irpfActs.length
              ? irpfActs.map(a => escHtml(a.name) + ' (' + fmtTaxRate(getActivityIrpfRate(a.id, state)) + ' %)').join(', ') + ' · ' + irpfClients + ' cliente(s) con «Aplicar IRPF»'
              : 'Ninguna actividad tiene retención configurada (0 %).'))
          + '</p>'
          + '<p><strong class="text-light-on-surface">Recargo de equivalencia:</strong> '
          + (reActs.length ? reActs.map(a => escHtml(a.name)).join(', ') : 'Sin actividades en recargo de equivalencia.')
          + '</p>';
      }

      function populateLinkedIvaSelect(selectedIvaId) {
        const sel = document.getElementById('tx-linked-iva');
        const ivaList = getIvaRates({ activeOnly: false, st: state });
        sel.innerHTML = '<option value="">Sin vínculo automático (manual)</option>'
          + ivaList.map(v => '<option value="' + escHtml(v.id) + '"' + (v.id === selectedIvaId ? ' selected' : '') + '>' + escHtml(fmtTaxRate(v.rate) + ' % · ' + v.name + (v.active === false ? ' (Inactivo)' : '')) + '</option>').join('');
      }

      function renderTable() {
        const head = document.getElementById('tax-table-head');
        const listEl = document.getElementById('tax-list');
        const q = (document.getElementById('tax-search').value || '').trim().toLowerCase();

        if (activeTab === 'iva') {
          head.innerHTML = '<span>Tipo de IVA</span><span class="text-right">Tipo %</span><span>Ámbito</span><span>Vigencia</span><span class="text-right">Uso</span><span class="text-right">Estado</span>';
        } else if (activeTab === 're') {
          head.innerHTML = '<span>Recargo de equivalencia</span><span class="text-right">RE %</span><span>IVA asociado</span><span>Vigencia</span><span class="text-right">Uso</span><span class="text-right">Estado</span>';
        } else {
          head.innerHTML = '<span>Tipo de retención IRPF</span><span class="text-right">IRPF %</span><span>Ámbito / Modelo</span><span>Vigencia</span><span class="text-right">Uso</span><span class="text-right">Estado</span>';
        }

        const raw = getListForTab(activeTab);
        const filtered = raw.filter(r => {
          if (statusFilter === 'active' && r.active === false) return false;
          if (statusFilter === 'inactive' && r.active !== false) return false;
          if (activeTab === 'irpf' && scopeFilter !== 'all' && r.scope !== 'both' && r.scope !== scopeFilter) return false;
          if (q) {
            const hay = (String(r.code || '') + ' ' + String(r.name || '') + ' ' + fmtTaxRate(r.rate) + ' ' + String(r.notes || '')).toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        }).sort((a, b) => Number(b.rate) - Number(a.rate) || String(a.code || '').localeCompare(String(b.code || '')));

        if (!isCreating && (!selectedId || !raw.some(r => r.id === selectedId))) {
          selectedId = filtered[0]?.id || raw[0]?.id || null;
        }

        if (!filtered.length) {
          listEl.innerHTML = '<div class="p-gutter-xl text-center text-body-sm text-light-outline">No hay tipos impositivos que coincidan con el filtro actual.</div>';
          return;
        }

        const ivaById = new Map((getTaxConfig(state).ivaRates || []).map(v => [v.id, v]));

        listEl.innerHTML = filtered.map(r => {
          const isSel = !isCreating && r.id === selectedId;
          const usage = computeUsage(activeTab, r);
          const isOn = r.active !== false;
          let midCol = '';
          if (activeTab === 'iva') {
            midCol = '<span class="text-label-sm text-light-on-surface-variant">' + escHtml(scopeLabel(r.scope || 'both')) + '</span>';
          } else if (activeTab === 're') {
            const linked = r.linkedIvaId ? ivaById.get(r.linkedIvaId) : null;
            midCol = linked
              ? '<span class="inline-flex items-center px-2 py-0.5 rounded-sm bg-light-surface-container text-label-sm font-mono text-light-on-surface">IVA ' + fmtTaxRate(linked.rate) + ' %</span>'
              : (r.linkedIvaRate !== null && r.linkedIvaRate !== undefined
                ? '<span class="inline-flex items-center px-2 py-0.5 rounded-sm bg-light-surface-container text-label-sm font-mono text-light-on-surface">IVA ' + fmtTaxRate(r.linkedIvaRate) + ' %</span>'
                : '<span class="text-label-sm text-light-outline">Manual</span>');
          } else {
            const modTag = r.aeatModel && r.aeatModel !== 'none' ? (' · Mod. ' + r.aeatModel) : '';
            midCol = '<span class="text-label-sm text-light-on-surface-variant">' + escHtml(scopeLabel(r.scope || 'both') + modTag) + '</span>';
          }
          return \`<button type="button" data-tax-id="\${escHtml(r.id)}" class="w-full text-left px-gutter-md py-gutter-sm grid grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_84px_minmax(0,1fr)_96px_88px_90px] gap-gutter-sm items-center transition-colors \${isSel ? 'bg-light-secondary-container/40' : 'hover:bg-light-surface-container-low/70'}">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-mono text-label-sm px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant">\${escHtml(r.code || '—')}</span>
                <span class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(r.name)}</span>
                \${r.isDefaultSales ? '<span class="px-1.5 py-0.5 rounded-sm text-[10px] font-semibold bg-light-secondary-container text-light-on-secondary-container">Habitual</span>' : ''}
              </div>
              \${r.notes ? '<p class="text-[11px] leading-[15px] text-light-outline truncate mt-0.5">' + escHtml(r.notes) + '</p>' : ''}
            </div>
            <div class="font-mono text-title-sm font-semibold text-light-primary xl:text-right">\${fmtTaxRate(r.rate)} %</div>
            <div class="min-w-0">\${midCol}</div>
            <div class="font-mono text-label-sm text-light-outline">\${r.validFrom ? escHtml(formatIsoDateEs(r.validFrom)) : '—'}</div>
            <div class="font-mono text-label-sm text-light-on-surface-variant xl:text-right">\${usage.total} \${usage.total === 1 ? 'uso' : 'usos'}</div>
            <div class="xl:text-right">
              <span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm \${isOn ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${isOn ? 'Activo' : 'Inactivo'}</span>
            </div>
          </button>\`;
        }).join('');

        listEl.querySelectorAll('[data-tax-id]').forEach(btn => {
          btn.addEventListener('click', () => {
            isCreating = false;
            selectedId = btn.dataset.taxId;
            renderTable();
            renderEditor();
          });
        });
      }

      function renderEditor() {
        const list = getListForTab(activeTab);
        const item = isCreating ? null : (list.find(r => r.id === selectedId) || null);
        const errEl = document.getElementById('tax-form-error');
        if (errEl) errEl.hidden = true;

        const kindTitle = activeTab === 'iva' ? 'tipo de IVA' : (activeTab === 're' ? 'tipo de RE' : 'tipo de IRPF');
        document.getElementById('tax-editor-title').textContent = isCreating ? ('Nuevo ' + kindTitle) : (item ? item.name : 'Selecciona un tipo');
        document.getElementById('tax-editor-subtitle').textContent = isCreating ? 'Se añadirá al catálogo fiscal activo' : (item ? (item.code + ' · ' + fmtTaxRate(item.rate) + ' %') : '');
        const badge = document.getElementById('tax-editor-badge');
        if (isCreating) {
          badge.textContent = 'Nuevo';
          badge.className = 'px-2 py-0.5 rounded-sm text-label-sm font-medium shrink-0 bg-light-secondary-container text-light-on-secondary-container';
        } else if (item) {
          badge.textContent = item.active !== false ? 'Activo' : 'Inactivo';
          badge.className = 'px-2 py-0.5 rounded-sm text-label-sm font-medium shrink-0 ' + (item.active !== false ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline');
        } else {
          badge.textContent = '';
        }

        document.getElementById('tx-scope-wrap').hidden = activeTab === 're';
        document.getElementById('tx-linked-iva-wrap').hidden = activeTab !== 're';
        document.getElementById('tx-aeat-wrap').hidden = activeTab !== 'irpf';
        document.getElementById('tx-default-sales-wrap').hidden = activeTab === 're';
        document.getElementById('tx-default-sales-label').textContent = activeTab === 'iva'
          ? 'IVA habitual por defecto en nuevos conceptos'
          : 'Retención IRPF por defecto en actividades profesionales';

        if (activeTab === 're') {
          populateLinkedIvaSelect(item?.linkedIvaId || '');
        }

        document.getElementById('tx-id').value = item ? item.id : '';
        document.getElementById('tx-code').value = item ? (item.code || '') : '';
        document.getElementById('tx-rate').value = item ? String(item.rate) : '';
        document.getElementById('tx-name').value = item ? (item.name || '') : '';
        document.getElementById('tx-scope').value = item ? (item.scope || 'both') : 'both';
        document.getElementById('tx-aeat-model').value = item ? (item.aeatModel || '111') : '111';
        document.getElementById('tx-valid-from').value = item ? (item.validFrom || '') : getTodayIso();
        document.getElementById('tx-active').checked = item ? (item.active !== false) : true;
        document.getElementById('tx-default-sales').checked = item ? !!item.isDefaultSales : false;
        document.getElementById('tx-notes').value = item ? (item.notes || '') : '';
        document.getElementById('tx-save-label').textContent = isCreating ? 'Crear tipo' : 'Guardar cambios';

        const usageBox = document.getElementById('tx-usage-box');
        const delBtn = document.getElementById('tx-delete-btn');
        if (isCreating || !item) {
          usageBox.innerHTML = '<strong>Nuevo registro fiscal:</strong> estará disponible inmediatamente en los desplegables de la aplicación.';
          delBtn.disabled = true;
          delBtn.title = 'Guarda primero el tipo para poder gestionarlo.';
        } else {
          const usage = computeUsage(activeTab, item);
          const activeCount = list.filter(x => x.active !== false).length;
          const isLastActive = item.active !== false && activeCount <= 1;
          usageBox.innerHTML = usage.details.length
            ? '<strong>Uso actual:</strong> ' + escHtml(usage.details.join(' · ')) + '.'
            : '<strong>Sin uso actual:</strong> ningún catálogo ni documento usa todavía este porcentaje.';
          delBtn.disabled = usage.total > 0 || isLastActive;
          delBtn.title = usage.total > 0
            ? 'No se puede eliminar porque está en uso o tiene historial. Desactívalo en su lugar.'
            : (isLastActive ? 'Debe quedar al menos un tipo activo.' : 'Eliminar este tipo impositivo');
        }
      }

      function applyCatalogTransition(tab, oldRate, newRate, mode, item) {
        if (mode === 'none') return 0;
        let updated = 0;
        if (tab === 'iva') {
          const oldFactor = 1 + oldRate / 100;
          const newFactor = 1 + newRate / 100;
          const updateRec = (rec, pvpField) => {
            if (Math.abs(Number(rec.iva ?? 21) - oldRate) > 1e-6) return;
            rec.iva = newRate;
            if (mode === 'keep-base' && rec[pvpField] != null) {
              const base = Number(rec[pvpField]) / oldFactor;
              rec[pvpField] = Math.round(base * newFactor * 100) / 100;
            }
            updated++;
          };
          (state.services || []).forEach(s => {
            const hadMatch = Math.abs(Number(s.iva ?? 21) - oldRate) <= 1e-6;
            if (hadMatch) {
              if (mode === 'keep-base' && s.shelterPvp != null) {
                s.shelterPvp = Math.round((Number(s.shelterPvp) / oldFactor) * newFactor * 100) / 100;
              }
              updateRec(s, 'pvp');
            }
          });
          (state.medications || []).forEach(m => updateRec(m, 'pvp'));
          (state.products || []).forEach(p => updateRec(p, 'pvp'));
          // Actualizar linkedIvaRate en RE asociados a este IVA
          (getTaxConfig(state).reRates || []).forEach(re => {
            if (re.linkedIvaId === item.id) re.linkedIvaRate = newRate;
          });
        } else if (tab === 'irpf') {
          (state.clinic?.economicActivities || []).forEach(a => {
            if (a.irpfTaxId === item.id || (oldRate > 0 && Math.abs(Number(a.irpfRate || 0) - oldRate) < 1e-6)) {
              a.irpfTaxId = item.id;
              a.irpfRate = newRate;
              a.irpfWithholding = newRate > 0 ? (fmtTaxRate(newRate) + ' % (' + item.name + ')') : 'No aplica (0 %)';
              updated++;
            }
          });
          (state.suppliers || []).forEach(s => {
            if (s.applyIrpf && Math.abs(Number(s.irpfRate || 0) - oldRate) < 1e-6) {
              s.irpfRate = newRate;
              updated++;
            }
          });
        }
        return updated;
      }

      function commitSave(payload, transitionMode = 'none') {
        const list = getListForTab(activeTab);
        let savedItem = null;
        let oldRate = null;
        if (isCreating) {
          const idPrefix = activeTab === 'iva' ? 'iva-' : (activeTab === 're' ? 're-' : 'irpf-');
          savedItem = { id: idPrefix + Date.now(), ...payload };
          list.push(savedItem);
        } else {
          const idx = list.findIndex(r => r.id === selectedId);
          if (idx < 0) return;
          oldRate = Number(list[idx].rate);
          savedItem = { ...list[idx], ...payload };
          list[idx] = savedItem;
        }
        if (payload.isDefaultSales && activeTab !== 're') {
          list.forEach(r => { if (r.id !== savedItem.id) r.isDefaultSales = false; });
        }
        // Si es RE y se vincula a un IVA, desvincular otros RE del mismo IVA para evitar ambigüedad
        if (activeTab === 're' && savedItem.linkedIvaId && savedItem.active !== false) {
          list.forEach(r => {
            if (r.id !== savedItem.id && r.linkedIvaId === savedItem.linkedIvaId) {
              r.linkedIvaId = '';
              r.linkedIvaRate = null;
            }
          });
        }
        let updatedCount = 0;
        if (oldRate !== null && Math.abs(oldRate - Number(savedItem.rate)) > 1e-6) {
          updatedCount = applyCatalogTransition(activeTab, oldRate, Number(savedItem.rate), transitionMode, savedItem);
        }
        setListForTab(activeTab, list);
        saveState(state);
        isCreating = false;
        selectedId = savedItem.id;
        renderCounts();
        renderTable();
        renderEditor();
        renderClinicSummary();
        const extra = updatedCount ? (' · ' + updatedCount + ' registro(s) actualizados') : '';
        if (window.showGlobalToast) window.showGlobalToast('Tipo impositivo guardado (' + savedItem.code + ' · ' + fmtTaxRate(savedItem.rate) + ' %)' + extra + '.');
      }

      document.getElementById('tax-editor-form').addEventListener('submit', e => {
        e.preventDefault();
        const errEl = document.getElementById('tx-form-error');
        errEl.hidden = true;
        const code = (document.getElementById('tx-code').value || '').trim().toUpperCase();
        const name = (document.getElementById('tx-name').value || '').trim();
        const rawRate = parseFloat(document.getElementById('tx-rate').value);
        const rate = Number.isFinite(rawRate) ? Math.round(rawRate * 100) / 100 : NaN;
        const active = document.getElementById('tx-active').checked;
        if (!code || !name || !Number.isFinite(rate) || rate < 0 || rate > 100) {
          errEl.textContent = 'Completa el código, la denominación y un porcentaje válido entre 0 y 100.';
          errEl.hidden = false;
          return;
        }
        const list = getListForTab(activeTab);
        const current = isCreating ? null : list.find(r => r.id === selectedId);
        if (list.some(r => r.id !== current?.id && String(r.code || '').toUpperCase() === code)) {
          errEl.textContent = 'Ya existe otro tipo con el código ' + code + '.';
          errEl.hidden = false;
          return;
        }
        if (!active && current && current.active !== false && list.filter(r => r.active !== false).length <= 1) {
          errEl.textContent = 'Debe permanecer al menos un tipo activo en esta tabla.';
          errEl.hidden = false;
          return;
        }

        const payload = {
          code,
          name,
          rate,
          active,
          validFrom: document.getElementById('tx-valid-from').value || '',
          notes: (document.getElementById('tx-notes').value || '').trim(),
        };
        if (activeTab === 're') {
          const linkedId = document.getElementById('tx-linked-iva').value || '';
          const linkedObj = linkedId ? (getTaxConfig(state).ivaRates || []).find(v => v.id === linkedId) : null;
          payload.linkedIvaId = linkedId;
          payload.linkedIvaRate = linkedObj ? Number(linkedObj.rate) : null;
        } else {
          payload.scope = document.getElementById('tx-scope').value || 'both';
          payload.isDefaultSales = document.getElementById('tx-default-sales').checked;
          if (activeTab === 'irpf') {
            payload.aeatModel = document.getElementById('tx-aeat-model').value || '111';
          }
        }

        // Si se cambia el porcentaje de un tipo de IVA o IRPF que ya usan catálogos/actividades/proveedores, abrir asistente de transición
        if (current && Math.abs(Number(current.rate) - rate) > 1e-6 && (activeTab === 'iva' || activeTab === 'irpf')) {
          const usage = computeUsage(activeTab, current);
          if (usage.catalogCount > 0) {
            pendingTransition = { payload, oldRate: Number(current.rate), newRate: rate, usage };
            const dlg = document.getElementById('tax-transition-dialog');
            document.getElementById('tax-tr-desc').innerHTML = 'Estás cambiando <strong>' + escHtml(current.name) + '</strong> de <strong class="font-mono">' + fmtTaxRate(current.rate) + ' %</strong> a <strong class="font-mono">' + fmtTaxRate(rate) + ' %</strong>. Actualmente lo usan: <strong>' + escHtml(usage.details.join(', ')) + '</strong>.';
            const optsEl = document.getElementById('tax-tr-options');
            if (activeTab === 'iva') {
              optsEl.innerHTML = ''
                + '<label class="flex items-start gap-2.5 p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low/40 cursor-pointer"><input type="radio" name="tax-tr-mode" value="keep-pvp" checked class="mt-0.5 text-light-primary"><span><strong class="block">Actualizar catálogos manteniendo el PVP actual</strong><span class="text-label-sm text-light-outline">Cambia el IVA en servicios, medicamentos y productos manteniendo el precio final al cliente (recalcula base).</span></span></label>'
                + '<label class="flex items-start gap-2.5 p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low/40 cursor-pointer"><input type="radio" name="tax-tr-mode" value="keep-base" class="mt-0.5 text-light-primary"><span><strong class="block">Actualizar catálogos manteniendo la Base imponible</strong><span class="text-label-sm text-light-outline">Cambia el IVA y recalcula el PVP de venta al público proporcionalmente.</span></span></label>'
                + '<label class="flex items-start gap-2.5 p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low/40 cursor-pointer"><input type="radio" name="tax-tr-mode" value="none" class="mt-0.5 text-light-primary"><span><strong class="block">Solo guardar el cambio en Impuestos</strong><span class="text-label-sm text-light-outline">No modifica los artículos existentes; los actualizarás manualmente.</span></span></label>';
            } else {
              optsEl.innerHTML = ''
                + '<label class="flex items-start gap-2.5 p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low/40 cursor-pointer"><input type="radio" name="tax-tr-mode" value="update-refs" checked class="mt-0.5 text-light-primary"><span><strong class="block">Actualizar actividades económicas y proveedores asociados</strong><span class="text-label-sm text-light-outline">Aplica el nuevo ' + fmtTaxRate(rate) + ' % en nuevos borradores y gastos (las facturas ya emitidas no cambian).</span></span></label>'
                + '<label class="flex items-start gap-2.5 p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low/40 cursor-pointer"><input type="radio" name="tax-tr-mode" value="none" class="mt-0.5 text-light-primary"><span><strong class="block">Solo guardar en Impuestos</strong><span class="text-label-sm text-light-outline">Deja las actividades y proveedores sin modificar por ahora.</span></span></label>';
            }
            dlg.showModal();
            return;
          }
        }
        commitSave(payload, 'none');
      });

      document.getElementById('tax-transition-form').addEventListener('submit', e => {
        e.preventDefault();
        const dlg = document.getElementById('tax-transition-dialog');
        const mode = dlg.querySelector('input[name="tax-tr-mode"]:checked')?.value || 'none';
        dlg.close();
        if (pendingTransition) {
          const p = pendingTransition.payload;
          pendingTransition = null;
          commitSave(p, mode);
        }
      });
      document.getElementById('tax-tr-close').onclick = () => { pendingTransition = null; document.getElementById('tax-transition-dialog').close(); };
      document.getElementById('tax-tr-cancel').onclick = () => { pendingTransition = null; document.getElementById('tax-transition-dialog').close(); };

      document.getElementById('tx-delete-btn').addEventListener('click', () => {
        if (isCreating || !selectedId) return;
        const list = getListForTab(activeTab);
        const item = list.find(r => r.id === selectedId);
        if (!item) return;
        const usage = computeUsage(activeTab, item);
        if (usage.total > 0) return;
        const next = list.filter(r => r.id !== selectedId);
        setListForTab(activeTab, next);
        saveState(state);
        selectedId = next[0]?.id || null;
        renderCounts();
        renderTable();
        renderEditor();
        renderClinicSummary();
        if (window.showGlobalToast) window.showGlobalToast('Tipo impositivo eliminado: ' + item.name);
      });

      document.getElementById('tax-new-btn').addEventListener('click', () => {
        isCreating = true;
        renderTable();
        renderEditor();
        document.getElementById('tx-code').focus();
      });

      document.getElementById('tax-restore-btn').addEventListener('click', () => {
        const cfg = getTaxConfig(state);
        let added = 0;
        for (const [k, seedArr] of [['ivaRates', SEED_DATA.taxConfig.ivaRates], ['reRates', SEED_DATA.taxConfig.reRates], ['irpfRates', SEED_DATA.taxConfig.irpfRates]]) {
          const cur = cfg[k] || [];
          seedArr.forEach(s => {
            if (!cur.some(x => x.id === s.id || String(x.code || '').toUpperCase() === String(s.code || '').toUpperCase())) {
              cur.push(clone(s));
              added++;
            }
          });
          cfg[k] = cur;
        }
        saveState(state);
        renderCounts();
        renderTable();
        renderEditor();
        renderClinicSummary();
        if (window.showGlobalToast) window.showGlobalToast(added ? ('Se restauraron ' + added + ' tipos oficiales AEAT faltantes.') : 'Todos los tipos oficiales AEAT ya están presentes.');
      });

      function setTaxTab(tab) {
        activeTab = tab;
        isCreating = false;
        selectedId = null;
        document.querySelectorAll('.tax-tab-btn').forEach(btn => {
          const on = btn.dataset.taxtab === tab;
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
          btn.className = on
            ? 'tax-tab-btn pb-2.5 border-b-2 border-light-primary font-headline text-title-md text-light-primary inline-flex items-center gap-1.5'
            : 'tax-tab-btn pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5';
        });
        document.getElementById('tax-scope-filter').hidden = tab !== 'irpf';
        document.getElementById('tax-new-btn-label').textContent = tab === 'iva' ? 'Nuevo tipo de IVA' : (tab === 're' ? 'Nuevo tipo de RE' : 'Nuevo tipo de IRPF');
        renderTable();
        renderEditor();
      }

      document.querySelectorAll('.tax-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => setTaxTab(btn.dataset.taxtab));
      });
      document.querySelectorAll('.tax-status-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          statusFilter = btn.dataset.taxStatus;
          document.querySelectorAll('.tax-status-btn').forEach(b => {
            const on = b === btn;
            b.className = on
              ? 'tax-status-btn h-8 px-3 rounded border text-label-md border-light-primary bg-light-secondary-container text-light-on-secondary-container'
              : 'tax-status-btn h-8 px-3 rounded border text-label-md border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant';
          });
          renderTable();
          renderEditor();
        });
      });
      document.getElementById('tax-scope-filter').addEventListener('change', e => {
        scopeFilter = e.target.value;
        renderTable();
        renderEditor();
      });
      document.getElementById('tax-search').addEventListener('input', () => {
        renderTable();
        renderEditor();
      });

      renderCounts();
      renderClinicSummary();
      setTaxTab(activeTab);
    </script>
  </body>
</html>`;

writeScreen("screens/configuracion-impuestos/ConfiguracionImpuestos.html", configImpuestosHtml);
