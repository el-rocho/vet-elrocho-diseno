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
// 16. SERVICIOS (380px detail panel · xl:grid compact · 8 tipos veterinarios · tarifas + IVA)
// ============================================================================
const serviciosHtml = `${renderHead("Servicios")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("servicios")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div class="space-y-0.5">
                  <div class="flex items-center gap-gutter-sm flex-wrap">
                    <h1 class="font-headline text-headline-lg text-light-on-surface">Servicios</h1>
                    <span id="srv-summary-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-md font-mono">0 activos</span>
                  </div>
                  <p class="text-body-sm text-light-outline">Catálogo de actos clínicos y servicios clasificados por tipo. Alimenta Consulta / Visita, Peluquería, Lotes y Hospitalización.</p>
                </div>
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <input id="srv-search-input" type="search" placeholder="Buscar código, servicio o protocolo..." class="h-9 w-56 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                  <select id="srv-status-filter" aria-label="Filtrar por estado" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface">
                    <option value="active">Solo activos</option>
                    <option value="all">Todos</option>
                    <option value="inactive">Inactivos</option>
                  </select>
                  <button type="button" id="new-service-type-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nuevo tipo</span>
                  </button>
                  <button type="button" id="new-service-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nuevo servicio</span>
                  </button>
                </div>
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <!-- Clasificación por tipos de servicio -->
                <div id="srv-type-chips" class="flex flex-wrap items-center gap-1.5 px-gutter-md py-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/40"></div>

                <div class="hidden xl:grid xl:grid-cols-[72px_minmax(0,1.45fr)_154px_68px_90px_68px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                  <span>Código</span>
                  <span>Servicio</span>
                  <span>Tipo</span>
                  <span>Duración</span>
                  <span class="text-right">PVP</span>
                  <span class="text-right">Estado</span>
                </div>
                <div id="srv-list" class="divide-y divide-light-outline-variant"></div>
                <div id="srv-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
              </div>
            </section>

            <!-- Panel derecho (380px): Detalle del servicio + gestión de tipos de servicio -->
            <aside class="space-y-gutter-lg">
              <div id="service-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="font-headline text-title-md text-light-on-surface">Tipos de servicio</h2>
                  <span id="srv-types-count-badge" class="text-label-sm font-mono text-light-outline">0 tipos</span>
                </div>
                <div id="service-types-manage-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden"></div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Nuevo / Editar servicio -->
    <div id="service-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="service-modal-title" class="w-full max-w-2xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between shrink-0">
          <h2 id="service-modal-title" class="font-headline text-headline-md text-light-on-surface">Nuevo servicio</h2>
          <button type="button" id="close-service-modal-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="service-form" class="flex-1 min-h-0 flex flex-col">
          <input type="hidden" id="sv-id" />
          <div class="p-gutter-xl overflow-y-auto flex-1 space-y-gutter-md">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <div>
                <label for="sv-code" class="block text-label-md text-light-on-surface mb-1">Código <span class="text-status-urgent-fg">*</span></label>
                <input id="sv-code" type="text" required placeholder="CON-05" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
              </div>
              <div class="sm:col-span-2">
                <label for="sv-type" class="block text-label-md text-light-on-surface mb-1">Tipo de servicio <span class="text-status-urgent-fg">*</span></label>
                <select id="sv-type" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
              </div>
              <div class="sm:col-span-3">
                <label for="sv-name" class="block text-label-md text-light-on-surface mb-1">Nombre del servicio <span class="text-status-urgent-fg">*</span></label>
                <input id="sv-name" type="text" required placeholder="Ej. Ecocardiografía Doppler, Consulta dermatológica..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
              </div>
              <div>
                <label for="sv-pvp" class="block text-label-md text-light-on-surface mb-1">PVP (€ IVA incl.) <span class="text-status-urgent-fg">*</span></label>
                <input id="sv-pvp" type="number" step="0.01" min="0" required placeholder="38.00" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
              </div>
              <div>
                <label for="sv-iva" class="block text-label-md text-light-on-surface mb-1">Tipo de IVA <span class="text-status-urgent-fg">*</span></label>
                <select id="sv-iva" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                  <option value="21">21 % · General clínica</option>
                  <option value="10">10 % · Ganadería / reducido</option>
                  <option value="0">0 % · Exento</option>
                </select>
              </div>
              <div>
                <label for="sv-shelter-pvp" class="block text-label-md text-light-on-surface mb-1">Tarifa protectora (€)</label>
                <input id="sv-shelter-pvp" type="number" step="0.01" min="0" placeholder="Opcional" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
              </div>
              <div class="sm:col-span-2 flex items-center justify-between px-gutter-md py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                <span class="text-light-outline">Base imponible estimada:</span>
                <strong id="sv-base-preview" class="font-mono text-light-on-surface">0,00 €</strong>
              </div>
              <div>
                <label for="sv-duration" class="block text-label-md text-light-on-surface mb-1">Duración (min)</label>
                <input id="sv-duration" type="number" step="5" min="0" value="30" placeholder="0 = estancia/sin cita" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
              </div>
            </div>

            <div class="space-y-gutter-xs pt-gutter-xs border-t border-light-outline-variant">
              <label for="sv-req-vet" class="flex items-start gap-2.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
                <input id="sv-req-vet" type="checkbox" checked class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                <span>
                  <span class="block text-body-sm font-medium text-light-on-surface">Acto exclusivo de veterinario</span>
                  <span class="block text-[11px] leading-[15px] font-normal text-light-outline">Desmárcalo si puede realizarlo un ATV, auxiliar o peluquería sin consulta veterinaria.</span>
                </span>
              </label>
              <label for="sv-req-consent" class="flex items-start gap-2.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
                <input id="sv-req-consent" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                <span>
                  <span class="block text-body-sm font-medium text-light-on-surface">Requiere consentimiento informado firmado</span>
                  <span class="block text-[11px] leading-[15px] font-normal text-light-outline">Recomendado para cirugías, sedaciones, anestesia general y hospitalizaciones.</span>
                </span>
              </label>
              <label for="sv-active" class="flex items-start gap-2.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
                <input id="sv-active" type="checkbox" checked class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                <span>
                  <span class="block text-body-sm font-medium text-light-on-surface">Servicio activo en catálogo</span>
                  <span class="block text-[11px] leading-[15px] font-normal text-light-outline">Si se desactiva, deja de ofrecerse en nuevas consultas o lotes conservando el histórico.</span>
                </span>
              </label>
            </div>

            <div>
              <label for="sv-notes" class="block text-label-md text-light-on-surface mb-1">Qué incluye / Notas para el equipo</label>
              <textarea id="sv-notes" rows="2" placeholder="Protocolo breve, material incluido, preparación previa..." class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>
            </div>
            <p id="sv-error" hidden class="text-label-sm text-status-urgent-fg"></p>
          </div>
          <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/40 flex justify-end gap-gutter-sm shrink-0">
            <button type="button" id="cancel-service-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar servicio</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Nuevo / Editar tipo de servicio -->
    <div id="service-type-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="service-type-modal-title" class="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="service-type-modal-title" class="font-headline text-headline-md text-light-on-surface">Nuevo tipo de servicio</h2>
          <button type="button" id="close-service-type-modal-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="service-type-form" class="p-gutter-xl space-y-gutter-md">
          <input type="hidden" id="stm-id" />
          <div>
            <label for="stm-name" class="block text-label-md text-light-on-surface mb-1">Nombre del tipo de servicio <span class="text-status-urgent-fg">*</span></label>
            <input id="stm-name" type="text" required placeholder="Ej. Fisioterapia y rehabilitación, Etología..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
          </div>
          <div>
            <label for="stm-prefix" class="block text-label-md text-light-on-surface mb-1">Prefijo de código <span class="text-status-urgent-fg">*</span></label>
            <input id="stm-prefix" type="text" required maxlength="5" placeholder="Ej. FIS, ETO, DOM..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
            <p class="text-[11px] leading-[15px] font-normal text-light-outline mt-1">Se utiliza para autogenerar el código al crear servicios nuevos de este tipo (ej. FIS-01).</p>
          </div>
          <div>
            <label for="stm-activity" class="block text-label-md text-light-on-surface mb-1">Actividad económica</label>
            <select id="stm-activity" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
              <option value="vet">Veterinaria</option>
              <option value="grooming">Peluquería de mascotas</option>
            </select>
            <p class="text-[11px] leading-[15px] font-normal text-light-outline mt-1">Determina en qué actividad y serie se facturan estos servicios al añadirlos en Consulta / Visita.</p>
          </div>
          <p id="stm-error" hidden class="text-label-sm text-status-urgent-fg"></p>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-service-type-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar tipo</button>
          </div>
        </form>
      </div>
    </div>

    <script>
${renderCoreRuntimeJs()}
      initShell();

      let activeTypeFilter = 'all';
      let currentPage = 1;
      const PAGE_SIZE = 9;
      let selectedServiceId = (state.services && state.services[0] ? state.services[0].id : null);

      function serviceTypeBadgeClass(type) {
        switch (type) {
          case 'Consultas': return 'bg-light-secondary-container text-light-on-secondary-container';
          case 'Medicina preventiva': return 'bg-status-confirmed-bg text-status-confirmed-fg';
          case 'Diagnóstico por imagen': return 'bg-status-consulting-bg text-status-consulting-fg';
          case 'Laboratorio y análisis': return 'bg-status-consulting-bg text-status-consulting-fg';
          case 'Cirugía y anestesia': return 'bg-light-error-container text-light-on-error-container';
          case 'Curas y procedimientos': return 'bg-status-waiting-bg text-status-waiting-fg';
          case 'Hospitalización': return 'bg-status-waiting-bg text-status-waiting-fg';
          case 'Peluquería y bienestar': return 'bg-status-scheduled-bg text-status-scheduled-fg';
          default: return 'bg-light-surface-container text-light-on-surface-variant';
        }
      }

      function serviceTypeShortLabel(type) {
        const map = {
          'Consultas': 'Consultas',
          'Medicina preventiva': 'Prevención',
          'Diagnóstico por imagen': 'Imagen',
          'Laboratorio y análisis': 'Laboratorio',
          'Cirugía y anestesia': 'Cirugía',
          'Curas y procedimientos': 'Curas',
          'Hospitalización': 'Hospitaliz.',
          'Peluquería y bienestar': 'Peluquería',
        };
        return map[type] || type;
      }

      function formatDurationLabel(srv) {
        const d = Number(srv.duration) || 0;
        if (d > 0) return d + ' min';
        if (srv.type === 'Hospitalización') return '24 h';
        return '—';
      }

      function nextCodeForType(typeName) {
        const found = getServiceTypesCatalog().find(t => t.name === typeName);
        const prefix = (found && found.prefix ? found.prefix : 'SRV').toUpperCase();
        const nums = (state.services || [])
          .map(s => String(s.code || '').match(new RegExp('^' + prefix + '-(\\\\d+)$', 'i')))
          .filter(Boolean)
          .map(m => Number(m[1]));
        const next = (nums.length ? Math.max(...nums) : 0) + 1;
        return prefix + '-' + String(next).padStart(2, '0');
      }

      function countServicesForType(typeName) {
        return (state.services || []).filter(s => s.type === typeName).length;
      }

      function getFilteredServices() {
        const q = document.getElementById('srv-search-input').value.trim().toLowerCase();
        const stFilter = document.getElementById('srv-status-filter').value;
        return (state.services || []).filter(s => {
          if (stFilter === 'active' && s.active === false) return false;
          if (stFilter === 'inactive' && s.active !== false) return false;
          if (activeTypeFilter !== 'all' && s.type !== activeTypeFilter) return false;
          if (!q) return true;
          return [s.code, s.name, s.type, s.notes].some(v => String(v || '').toLowerCase().includes(q));
        });
      }

      function renderTypeChips() {
        const stFilter = document.getElementById('srv-status-filter').value;
        const base = (state.services || []).filter(s => stFilter === 'all' ? true : (stFilter === 'active' ? s.active !== false : s.active === false));
        const catalog = getServiceTypesCatalog();
        const chips = [{ key: 'all', label: 'Todos' }, ...catalog.map(t => ({ key: t.name, label: serviceTypeShortLabel(t.name), full: t.name }))];
        const bar = document.getElementById('srv-type-chips');
        bar.innerHTML = chips.map(ch => {
          const count = ch.key === 'all' ? base.length : base.filter(s => s.type === ch.key).length;
          const on = activeTypeFilter === ch.key;
          return \`<button type="button" data-stype="\${escHtml(ch.key)}" title="\${escHtml(ch.full || ch.label)}" class="srv-type-btn h-7 px-2.5 rounded-sm border text-label-sm inline-flex items-center gap-1 transition-colors \${on ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container' : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary/50'}">
            <span>\${escHtml(ch.label)}</span>
            <span class="font-mono text-[11px] opacity-80">\${count}</span>
          </button>\`;
        }).join('');
        bar.querySelectorAll('.srv-type-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            activeTypeFilter = btn.dataset.stype;
            currentPage = 1;
            renderAll();
          });
        });
      }

      function renderServiceList() {
        const all = state.services || [];
        const typesCount = getServiceTypesCatalog().length;
        const actCount = all.filter(s => s.active !== false).length;
        const inactCount = all.length - actCount;
        document.getElementById('srv-summary-count').textContent = typesCount + (typesCount === 1 ? ' tipo' : ' tipos') + ' · ' + actCount + (actCount === 1 ? ' activo' : ' activos') + (inactCount ? ' · ' + inactCount + (inactCount === 1 ? ' inactivo' : ' inactivos') : '');

        const filtered = getFilteredServices();
        const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;
        const slice = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

        if (filtered.length && !filtered.some(s => s.id === selectedServiceId)) {
          selectedServiceId = slice[0]?.id || filtered[0].id;
        }

        const listEl = document.getElementById('srv-list');
        if (!slice.length) {
          listEl.innerHTML = '<div class="p-gutter-xl text-center text-body-sm text-light-outline">No hay servicios que coincidan con este filtro.</div>';
        } else {
          listEl.innerHTML = slice.map(s => {
            const sel = s.id === selectedServiceId;
            const isActive = s.active !== false;
            return \`<button type="button" data-srv-id="\${escHtml(s.id)}" class="srv-row-btn w-full text-left grid grid-cols-1 xl:grid-cols-[72px_minmax(0,1.45fr)_154px_68px_90px_68px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low/60'} \${isActive ? '' : 'opacity-65'}">
              <span class="font-mono text-label-md text-light-outline whitespace-nowrap">\${escHtml(s.code)}</span>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 min-w-0">
                  <p class="text-body-md font-medium text-light-on-surface truncate">\${escHtml(s.name)}</p>
                  \${s.requiresConsent ? '<span class="px-1.5 py-0.5 rounded-sm bg-status-waiting-bg text-status-waiting-fg text-[10px] font-medium shrink-0" title="Requiere consentimiento informado">Consent.</span>' : ''}
                </div>
                <p class="text-label-sm text-light-outline truncate">\${s.shelterPvp != null ? 'Protectora: ' + fmtEuro(s.shelterPvp) : (s.requiresVet ? 'Acto veterinario' : 'Veterinario / ATV')}</p>
              </div>
              <div class="min-w-0">
                <span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-medium truncate max-w-full \${serviceTypeBadgeClass(s.type)}">\${escHtml(s.type)}</span>
              </div>
              <span class="font-mono text-label-md text-light-on-surface-variant whitespace-nowrap">\${escHtml(formatDurationLabel(s))}</span>
              <div class="xl:text-right">
                <p class="font-mono text-title-md text-light-on-surface">\${fmtEuro(s.pvp)}</p>
                <p class="text-[11px] font-mono text-light-outline">IVA \${Number(s.iva) ?? 21}%</p>
              </div>
              <div class="xl:text-right">
                <span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-semibold \${isActive ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${isActive ? 'Activo' : 'Inactivo'}</span>
              </div>
            </button>\`;
          }).join('');

          listEl.querySelectorAll('.srv-row-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              selectedServiceId = btn.dataset.srvId;
              renderAll();
            });
          });
        }

        const pagEl = document.getElementById('srv-pagination');
        const start = filtered.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
        const end = Math.min(filtered.length, currentPage * PAGE_SIZE);
        pagEl.innerHTML = \`
          <span>Mostrando \${start}–\${end} de \${filtered.length} servicios</span>
          <div class="flex items-center gap-1.5">
            <button type="button" id="srv-prev-page" \${currentPage <= 1 ? 'disabled' : ''} class="h-7 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm disabled:opacity-40 hover:bg-light-surface-container-low">Anterior</button>
            <span class="font-mono text-label-sm px-1">\${currentPage} / \${totalPages}</span>
            <button type="button" id="srv-next-page" \${currentPage >= totalPages ? 'disabled' : ''} class="h-7 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm disabled:opacity-40 hover:bg-light-surface-container-low">Siguiente</button>
          </div>
        \`;
        document.getElementById('srv-prev-page')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderServiceList(); } });
        document.getElementById('srv-next-page')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; renderServiceList(); } });
      }

      function renderDetailPanel() {
        const panel = document.getElementById('service-detail-panel');
        const srv = (state.services || []).find(s => s.id === selectedServiceId) || (state.services || [])[0];
        if (!srv) {
          panel.innerHTML = '<p class="text-body-sm text-light-outline">Añade un servicio para configurar el catálogo tarifario.</p>';
          return;
        }
        const isActive = srv.active !== false;
        const ivaRate = Number(srv.iva ?? 21);
        const baseAmt = (Number(srv.pvp) || 0) / (1 + ivaRate / 100);
        const ivaAmt = (Number(srv.pvp) || 0) - baseAmt;
        const shelterDisc = srv.shelterPvp != null && srv.pvp > 0
          ? Math.round((1 - srv.shelterPvp / srv.pvp) * 100)
          : null;

        panel.innerHTML = \`
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface font-mono text-label-sm">\${escHtml(srv.code)}</span>
              <span class="px-2 py-0.5 rounded-sm text-[11px] font-medium \${serviceTypeBadgeClass(srv.type)}">\${escHtml(srv.type)}</span>
              <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${isActive ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${isActive ? 'Activo' : 'Inactivo'}</span>
            </div>
            <h2 class="font-headline text-headline-md text-light-on-surface">\${escHtml(srv.name)}</h2>
          </div>

          <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-1.5 text-body-sm">
            <div class="flex items-baseline justify-between gap-2">
              <span class="text-label-md text-light-outline">Tarifa general (PVP)</span>
              <strong class="font-mono text-headline-md text-light-primary">\${fmtEuro(srv.pvp)}</strong>
            </div>
            <p class="flex justify-between text-label-md text-light-on-surface-variant"><span>Base imponible:</span><span class="font-mono">\${fmtEuro(baseAmt)}</span></p>
            <p class="flex justify-between text-label-md text-light-on-surface-variant"><span>IVA (\${ivaRate}%):</span><span class="font-mono">\${fmtEuro(ivaAmt)}</span></p>
            \${srv.shelterPvp != null ? \`<div class="pt-1.5 mt-1 border-t border-light-outline-variant flex items-center justify-between gap-2">
              <span class="text-label-md text-light-on-surface">Tarifa convenio / protectora:</span>
              <span class="font-mono font-semibold text-status-confirmed-fg">\${fmtEuro(srv.shelterPvp)}\${shelterDisc > 0 ? ' (−' + shelterDisc + '%)' : ''}</span>
            </div>\` : '<p class="pt-1 mt-1 border-t border-light-outline-variant text-label-sm text-light-outline">Sin tarifa especial de protectora configurada.</p>'}
          </div>

          <div class="space-y-1.5 text-body-sm">
            <p class="flex justify-between gap-2"><span class="text-light-outline">Actividad económica:</span><span class="text-light-on-surface font-medium">\${escHtml(getActivityBadgeMeta(getServiceActivityId(srv)).fullLabel)}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Duración estimada:</span><span class="font-mono text-light-on-surface">\${escHtml(formatDurationLabel(srv))}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Profesional:</span><span class="text-light-on-surface">\${srv.requiresVet ? 'Requiere veterinario' : 'Veterinario / ATV / Peluquería'}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Consentimiento informado:</span><span class="text-light-on-surface">\${srv.requiresConsent ? 'Requerido' : 'No requerido'}</span></p>
          </div>

          \${srv.notes ? \`<div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface-variant">
            <p class="text-label-sm text-light-outline mb-0.5">Qué incluye / Protocolo</p>
            <p>\${escHtml(srv.notes)}</p>
          </div>\` : ''}

          <div class="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-xs">
            <button type="button" id="rp-edit-srv-btn" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">edit</span>
              <span>Editar servicio</span>
            </button>
            <button type="button" id="rp-dup-srv-btn" class="w-full h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[16px]">content_copy</span>
              <span>Duplicar como variante</span>
            </button>
            <div class="grid grid-cols-2 gap-gutter-xs">
              <button type="button" id="rp-toggle-srv-btn" class="h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">\${isActive ? 'visibility_off' : 'visibility'}</span>
                <span>\${isActive ? 'Desactivar' : 'Activar'}</span>
              </button>
              <button type="button" id="rp-del-srv-btn" class="h-8 rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg/50 inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">delete</span>
                <span>Eliminar</span>
              </button>
            </div>
          </div>
        \`;

        document.getElementById('rp-edit-srv-btn')?.addEventListener('click', () => openServiceModal(srv, false));
        document.getElementById('rp-dup-srv-btn')?.addEventListener('click', () => openServiceModal(srv, true));
        document.getElementById('rp-toggle-srv-btn')?.addEventListener('click', () => {
          srv.active = srv.active === false;
          saveState(state);
          renderAll();
          if (window.showGlobalToast) window.showGlobalToast(srv.active ? ('Servicio «' + srv.name + '» activado.') : ('Servicio «' + srv.name + '» desactivado.'));
        });
        document.getElementById('rp-del-srv-btn')?.addEventListener('click', () => {
          if (!confirm('¿Eliminar el servicio «' + srv.name + '» del catálogo?')) return;
          state.services = (state.services || []).filter(x => x.id !== srv.id);
          selectedServiceId = state.services[0]?.id || null;
          saveState(state);
          renderAll();
          if (window.showGlobalToast) window.showGlobalToast('Servicio eliminado del catálogo.');
        });
      }

      function renderServiceTypesManageList() {
        const catalog = getServiceTypesCatalog();
        document.getElementById('srv-types-count-badge').textContent = catalog.length + (catalog.length === 1 ? ' tipo' : ' tipos');
        const el = document.getElementById('service-types-manage-list');
        el.innerHTML = catalog.map(t => {
          const cnt = countServicesForType(t.name);
          const actMeta = getActivityBadgeMeta(getServiceTypeActivityId(t.name));
          return \`<div class="px-gutter-md py-2 flex items-center justify-between gap-2 text-body-sm bg-light-surface-container-lowest">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 min-w-0">
                <p class="font-medium text-light-on-surface truncate">\${escHtml(t.name)}</p>
                <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-outline font-mono text-[10px] shrink-0">\${escHtml(t.prefix || 'SRV')}</span>
              </div>
              <p class="text-label-sm text-light-outline flex items-center gap-1.5 mt-0.5"><span>\${cnt} \${cnt === 1 ? 'servicio' : 'servicios'}</span><span>·</span><span class="px-1.5 py-0.5 rounded-sm text-[10px] font-medium \${actMeta.cls}">\${escHtml(actMeta.label)}</span></p>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-edit-st="\${escHtml(t.id)}" aria-label="Editar tipo de servicio" title="Editar tipo" class="st-edit-btn w-7 h-7 rounded border border-light-outline-variant hover:bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
                <span class="material-symbols-outlined text-[15px]">edit</span>
              </button>
              <button type="button" data-del-st="\${escHtml(t.id)}" \${cnt > 0 ? 'disabled title="Tiene servicios asociados"' : 'title="Eliminar tipo"'} aria-label="Eliminar tipo de servicio" class="st-del-btn w-7 h-7 rounded border border-light-outline-variant hover:bg-status-cancelled-bg text-status-cancelled-fg disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center">
                <span class="material-symbols-outlined text-[15px]">delete</span>
              </button>
            </div>
          </div>\`;
        }).join('');

        el.querySelectorAll('.st-edit-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const t = getServiceTypesCatalog().find(x => x.id === btn.dataset.editSt);
            if (t) openServiceTypeModal(t);
          });
        });
        el.querySelectorAll('.st-del-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const t = getServiceTypesCatalog().find(x => x.id === btn.dataset.delSt);
            if (!t || countServicesForType(t.name) > 0) return;
            state.serviceTypes = getServiceTypesCatalog().filter(x => x.id !== t.id);
            if (activeTypeFilter === t.name) activeTypeFilter = 'all';
            saveState(state);
            renderAll();
            if (window.showGlobalToast) window.showGlobalToast('Tipo de servicio eliminado: ' + t.name + '.');
          });
        });
      }

      // Modal Nuevo / Editar servicio
      const srvModal = document.getElementById('service-modal');
      const svTypeSel = document.getElementById('sv-type');
      const svCodeInp = document.getElementById('sv-code');
      const svPvpInp = document.getElementById('sv-pvp');
      const svIvaSel = document.getElementById('sv-iva');
      const svBasePrev = document.getElementById('sv-base-preview');
      const svError = document.getElementById('sv-error');
      let isNewService = true;

      function populateServiceTypeSelect(selectedName) {
        const catalog = getServiceTypesCatalog();
        const names = catalog.map(t => t.name);
        if (selectedName && !names.includes(selectedName)) names.push(selectedName);
        svTypeSel.innerHTML = names.map(n => \`<option value="\${escHtml(n)}">\${escHtml(n)}</option>\`).join('');
        svTypeSel.value = selectedName && names.includes(selectedName) ? selectedName : (names[0] || 'Consultas');
      }

      function syncBasePreview() {
        const pvp = Math.max(0, parseFloat(svPvpInp.value) || 0);
        const iva = Number(svIvaSel.value) || 0;
        const base = pvp / (1 + iva / 100);
        svBasePrev.textContent = fmtEuro(base) + ' (+ ' + fmtEuro(pvp - base) + ' IVA)';
      }
      svPvpInp.addEventListener('input', syncBasePreview);
      svIvaSel.addEventListener('change', syncBasePreview);
      svTypeSel.addEventListener('change', () => {
        if (isNewService) {
          svCodeInp.value = nextCodeForType(svTypeSel.value);
          document.getElementById('sv-req-vet').checked = !['Curas y procedimientos', 'Peluquería y bienestar', 'Laboratorio y análisis'].includes(svTypeSel.value);
          document.getElementById('sv-req-consent').checked = ['Cirugía y anestesia', 'Hospitalización'].includes(svTypeSel.value);
          if (svTypeSel.value === 'Hospitalización') document.getElementById('sv-duration').value = '0';
        }
      });

      function openServiceModal(existing, asDuplicate) {
        const srv = existing || null;
        isNewService = !srv || Boolean(asDuplicate);
        svError.hidden = true;
        svError.textContent = '';
        const catalog = getServiceTypesCatalog();
        const defaultType = srv ? srv.type : (activeTypeFilter !== 'all' ? activeTypeFilter : (catalog[0]?.name || 'Consultas'));
        document.getElementById('service-modal-title').textContent = asDuplicate
          ? 'Duplicar servicio'
          : (srv ? ('Editar servicio · ' + srv.code) : 'Nuevo servicio');
        document.getElementById('sv-id').value = (srv && !asDuplicate) ? srv.id : '';
        populateServiceTypeSelect(defaultType);
        svCodeInp.value = (srv && !asDuplicate) ? srv.code : nextCodeForType(svTypeSel.value);
        document.getElementById('sv-name').value = srv ? (asDuplicate ? (srv.name + ' (variante)') : srv.name) : '';
        svPvpInp.value = srv ? Number(srv.pvp || 0).toFixed(2) : '';
        svIvaSel.value = srv ? String(srv.iva ?? 21) : '21';
        document.getElementById('sv-shelter-pvp').value = (srv && srv.shelterPvp != null) ? Number(srv.shelterPvp).toFixed(2) : '';
        document.getElementById('sv-duration').value = srv ? String(srv.duration ?? 30) : (defaultType === 'Hospitalización' ? '0' : '30');
        document.getElementById('sv-req-vet').checked = srv ? !!srv.requiresVet : !['Curas y procedimientos', 'Peluquería y bienestar'].includes(defaultType);
        document.getElementById('sv-req-consent').checked = srv ? !!srv.requiresConsent : ['Cirugía y anestesia', 'Hospitalización'].includes(defaultType);
        document.getElementById('sv-active').checked = srv ? (srv.active !== false) : true;
        document.getElementById('sv-notes').value = srv ? (srv.notes || '') : '';
        syncBasePreview();
        srvModal.hidden = false;
        setTimeout(() => document.getElementById('sv-name').focus(), 20);
      }

      const closeSrvModal = () => { srvModal.hidden = true; };
      document.getElementById('new-service-btn').addEventListener('click', () => openServiceModal(null, false));
      document.getElementById('close-service-modal-btn').addEventListener('click', closeSrvModal);
      document.getElementById('cancel-service-modal-btn').addEventListener('click', closeSrvModal);

      document.getElementById('service-form').addEventListener('submit', (e) => {
        e.preventDefault();
        svError.hidden = true;
        const id = document.getElementById('sv-id').value;
        const code = svCodeInp.value.trim().toUpperCase();
        const name = document.getElementById('sv-name').value.trim();
        const pvp = parseFloat(svPvpInp.value);
        if (!code || !name || !Number.isFinite(pvp) || pvp < 0) {
          svError.textContent = 'Completa el código, el nombre y un PVP válido.';
          svError.hidden = false;
          return;
        }
        const dupCode = (state.services || []).find(s => s.id !== id && String(s.code || '').toUpperCase() === code);
        if (dupCode) {
          svError.textContent = 'Ya existe otro servicio con el código ' + code + '.';
          svError.hidden = false;
          return;
        }
        const rawShelter = document.getElementById('sv-shelter-pvp').value.trim();
        const shelterPvp = rawShelter === '' ? null : Math.max(0, Number((parseFloat(rawShelter) || 0).toFixed(2)));

        const payload = {
          code,
          name,
          type: svTypeSel.value,
          pvp: Number(pvp.toFixed(2)),
          iva: Number(svIvaSel.value) || 0,
          shelterPvp,
          duration: Math.max(0, parseInt(document.getElementById('sv-duration').value, 10) || 0),
          requiresVet: document.getElementById('sv-req-vet').checked,
          requiresConsent: document.getElementById('sv-req-consent').checked,
          active: document.getElementById('sv-active').checked,
          notes: document.getElementById('sv-notes').value.trim(),
        };

        state.services = state.services || [];
        if (id) {
          const ex = state.services.find(s => s.id === id);
          if (ex) {
            Object.assign(ex, payload);
            selectedServiceId = ex.id;
          }
        } else {
          const newRec = { id: 'srv-' + Date.now(), ...payload };
          state.services.unshift(newRec);
          selectedServiceId = newRec.id;
          currentPage = 1;
        }

        saveState(state);
        closeSrvModal();
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast(id ? ('Servicio «' + name + '» actualizado.') : ('Servicio «' + name + '» añadido al catálogo.'));
      });

      // Modal Nuevo / Editar tipo de servicio
      const stModal = document.getElementById('service-type-modal');
      const stmNameInp = document.getElementById('stm-name');
      const stmPrefixInp = document.getElementById('stm-prefix');
      const stmActSel = document.getElementById('stm-activity');
      const stmError = document.getElementById('stm-error');
      let stmPrefixTouched = false;

      function suggestPrefixFromName(name) {
        const letters = String(name || '')
          .normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')
          .replace(/[^a-zA-Z]/g, '')
          .toUpperCase();
        return (letters.slice(0, 3) || 'SRV');
      }

      stmPrefixInp.addEventListener('input', () => { stmPrefixTouched = true; });
      stmNameInp.addEventListener('input', () => {
        if (!document.getElementById('stm-id').value && !stmPrefixTouched) {
          stmPrefixInp.value = suggestPrefixFromName(stmNameInp.value);
        }
      });

      function openServiceTypeModal(existingType) {
        const t = existingType || null;
        stmPrefixTouched = Boolean(t);
        stmError.hidden = true;
        stmError.textContent = '';
        document.getElementById('service-type-modal-title').textContent = t ? ('Editar tipo · ' + t.name) : 'Nuevo tipo de servicio';
        document.getElementById('stm-id').value = t ? t.id : '';
        stmNameInp.value = t ? t.name : '';
        stmPrefixInp.value = t ? (t.prefix || 'SRV') : '';
        stmActSel.value = t ? getServiceTypeActivityId(t.name) : 'vet';
        stModal.hidden = false;
        setTimeout(() => stmNameInp.focus(), 20);
      }

      const closeStModal = () => { stModal.hidden = true; };
      document.getElementById('new-service-type-btn').addEventListener('click', () => openServiceTypeModal(null));
      document.getElementById('close-service-type-modal-btn').addEventListener('click', closeStModal);
      document.getElementById('cancel-service-type-modal-btn').addEventListener('click', closeStModal);

      document.getElementById('service-type-form').addEventListener('submit', (e) => {
        e.preventDefault();
        stmError.hidden = true;
        const id = document.getElementById('stm-id').value;
        const name = stmNameInp.value.trim();
        const prefix = stmPrefixInp.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
        if (!name || !prefix) {
          stmError.textContent = 'Indica un nombre y un prefijo de código válido.';
          stmError.hidden = false;
          return;
        }
        state.serviceTypes = getServiceTypesCatalog();
        const dup = state.serviceTypes.some(x => x.id !== id && x.name.trim().toLowerCase() === name.toLowerCase());
        if (dup) {
          stmError.textContent = 'Ya existe un tipo de servicio con ese nombre.';
          stmError.hidden = false;
          return;
        }
        if (id) {
          const ex = state.serviceTypes.find(x => x.id === id);
          if (ex) {
            const oldName = ex.name;
            ex.name = name;
            ex.prefix = prefix;
            ex.activityId = stmActSel.value === 'grooming' ? 'grooming' : 'vet';
            (state.services || []).forEach(s => { if (s.type === oldName) s.type = name; });
            if (activeTypeFilter === oldName) activeTypeFilter = name;
          }
        } else {
          state.serviceTypes.push({ id: 'st-' + Date.now(), name, prefix, activityId: stmActSel.value === 'grooming' ? 'grooming' : 'vet' });
          activeTypeFilter = name;
          currentPage = 1;
        }
        saveState(state);
        closeStModal();
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast(id ? ('Tipo de servicio actualizado: ' + name + '.') : ('Tipo de servicio añadido: ' + name + '.'));
      });

      document.getElementById('srv-search-input').addEventListener('input', () => { currentPage = 1; renderServiceList(); });
      document.getElementById('srv-status-filter').addEventListener('change', () => { currentPage = 1; renderAll(); });

      function renderAll() {
        renderTypeChips();
        renderServiceList();
        renderDetailPanel();
        renderServiceTypesManageList();
      }

      renderAll();
    </script>
  </body>
</html>`;

writeScreen("screens/servicios/Servicios.html", serviciosHtml);
