import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderHead,
  renderSidebar,
  renderHeader,
  renderPetModalHtml,
  renderCheckoutModalHtml,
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
// 13. HOSPITALIZACIÓN (Mapa de jaulas + Ingresos y altas + Ajuste físico de jaulas · 380px detail panel)
// ============================================================================
const hospitalizacionHtml = `${renderHead("Hospitalización")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("hospitalizacion")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <!-- Pestañas superiores unificadas + acciones principales -->
              <div class="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-0">
                <div role="tablist" aria-label="Vistas de hospitalización" class="flex items-center gap-gutter-xl">
                  <button type="button" role="tab" id="hosp-tab-cages" data-htab="cages" aria-selected="true" class="hosp-tab-btn pb-2.5 border-b-2 border-light-primary font-headline text-title-md text-light-primary inline-flex items-center gap-1.5">
                    <span>Mapa de jaulas</span>
                    <span id="hosp-cages-badge" class="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">0/0</span>
                  </button>
                  <button type="button" role="tab" id="hosp-tab-stays" data-htab="stays" aria-selected="false" class="hosp-tab-btn pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5">
                    <span>Ingresos y altas</span>
                    <span id="hosp-stays-badge" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                  </button>
                </div>
                <div class="flex flex-wrap items-center gap-gutter-sm pb-2">
                  <button type="button" id="open-cage-config-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">tune</span>
                    <span>Ajustar jaulas</span>
                  </button>
                  <button type="button" id="new-admission-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nuevo ingreso</span>
                  </button>
                </div>
              </div>

              <!-- Franja compacta de ocupación de la clínica -->
              <div id="hosp-kpi-bar" class="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md"></div>

              <!-- PESTAÑA 1: Mapa de jaulas -->
              <div id="hosp-panel-cages" role="tabpanel" aria-labelledby="hosp-tab-cages" class="space-y-gutter-md">
                <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div id="cage-area-chips" class="flex flex-wrap items-center gap-1.5"></div>
                  <div class="flex items-center gap-gutter-xs">
                    <select id="cage-status-filter" aria-label="Filtrar jaulas por estado" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                      <option value="all">Todos los estados</option>
                      <option value="Ocupada">Ocupadas</option>
                      <option value="Disponible">Disponibles</option>
                      <option value="Limpieza / Desinfección">En limpieza</option>
                      <option value="Mantenimiento">En mantenimiento</option>
                    </select>
                  </div>
                </div>
                <div id="cages-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md"></div>
              </div>

              <!-- PESTAÑA 2: Ingresos y altas -->
              <div id="hosp-panel-stays" role="tabpanel" aria-labelledby="hosp-tab-stays" hidden class="space-y-gutter-md">
                <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <input id="stay-search-input" type="search" placeholder="Paciente, propietario, jaula o motivo..." class="h-9 w-72 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                  <select id="stay-status-filter" aria-label="Filtrar ingresos por estado" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                    <option value="active">Solo ingresos activos</option>
                    <option value="all">Todos (activos y altas)</option>
                    <option value="Crítico">Críticos</option>
                    <option value="Observación">En observación</option>
                    <option value="Ingresado">Ingresados</option>
                    <option value="Alta pendiente">Alta pendiente</option>
                    <option value="Alta médica">Alta médica (histórico)</option>
                  </select>
                </div>
                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div class="hidden xl:grid xl:grid-cols-[84px_minmax(0,1.2fr)_minmax(0,1fr)_120px_112px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span>Jaula</span>
                    <span>Paciente / Motivo</span>
                    <span>Propietario / Vet</span>
                    <span>Ingreso</span>
                    <span class="text-right">Estado</span>
                  </div>
                  <div id="stays-table-list" class="divide-y divide-light-outline-variant"></div>
                </div>
              </div>
            </section>

            <!-- Panel derecho (380px): Ficha del ingreso activo o detalle de jaula -->
            <aside id="hosp-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-lg"></aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Ajuste de jaulas físicas disponibles en la clínica -->
    <div id="cage-config-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="cage-config-title" class="w-full max-w-3xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-2 shrink-0">
          <div>
            <h2 id="cage-config-title" class="font-headline text-headline-md text-light-on-surface">Ajustar jaulas físicas de la clínica</h2>
            <p class="text-body-sm text-light-outline">Configura el número de jaulas y boxes disponibles por zona o edita cada unidad individualmente.</p>
          </div>
          <button type="button" id="close-cage-config-btn" aria-label="Cerrar ajuste de jaulas" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low shrink-0">
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div class="p-gutter-xl overflow-y-auto flex-1 space-y-gutter-lg">
          <!-- Bloque 1: Ajuste rápido de capacidad por zona -->
          <div class="space-y-gutter-sm">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-title-md text-light-on-surface">Capacidad rápida por zona</h3>
              <span id="cfg-total-cages" class="px-2 py-0.5 rounded-sm bg-light-surface-container font-mono text-label-sm text-light-on-surface-variant">0 jaulas</span>
            </div>
            <div id="cfg-zone-counters" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-sm"></div>
          </div>

          <!-- Bloque 2: Añadir jaula personalizada -->
          <form id="add-cage-form" class="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/50 space-y-gutter-sm">
            <h3 class="text-title-md text-light-on-surface">Añadir jaula o box personalizado</h3>
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-gutter-sm items-end">
              <div class="sm:col-span-2">
                <label for="ac-code" class="block text-label-sm text-light-outline mb-1">Código *</label>
                <input id="ac-code" type="text" required placeholder="J-07" class="w-full h-9 px-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm uppercase" />
              </div>
              <div class="sm:col-span-4">
                <label for="ac-name" class="block text-label-sm text-light-outline mb-1">Nombre *</label>
                <input id="ac-name" type="text" required placeholder="Jaula Mixta 7" class="w-full h-9 px-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
              </div>
              <div class="sm:col-span-3">
                <label for="ac-area" class="block text-label-sm text-light-outline mb-1">Zona / Uso</label>
                <select id="ac-area" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                  <option value="Mixta (Perros / Gatos)" selected>Mixta (Perros / Gatos)</option>
                  <option value="Perros">Solo Perros</option>
                  <option value="Gatos">Solo Gatos</option>
                  <option value="UCI / Cuidados Intensivos">UCI / Cuidados Intensivos</option>
                  <option value="Aislamiento / Infecciosos">Aislamiento / Infecciosos</option>
                  <option value="Exóticos">Exóticos</option>
                </select>
              </div>
              <div class="sm:col-span-3">
                <label for="ac-size" class="block text-label-sm text-light-outline mb-1">Tamaño</label>
                <select id="ac-size" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                  <option value="Pequeña">Pequeña</option>
                  <option value="Mediana" selected>Mediana</option>
                  <option value="Grande">Grande</option>
                  <option value="Box suelo">Box suelo</option>
                </select>
              </div>
              <div class="sm:col-span-9">
                <label for="ac-notes" class="block text-label-sm text-light-outline mb-1">Equipamiento / Notas</label>
                <input id="ac-notes" type="text" placeholder="Ej. Toma de oxígeno, manta térmica, soporte bomba de infusión..." class="w-full h-9 px-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
              </div>
              <div class="sm:col-span-3">
                <button type="submit" class="w-full h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1">
                  <span class="material-symbols-outlined text-[17px]">add</span>
                  <span>Añadir</span>
                </button>
              </div>
            </div>
            <p class="text-[11px] leading-[15px] font-normal text-light-outline">Box suelo: Jaula a nivel de suelo, ideal para perros grandes o con movilidad reducida.</p>
            <p id="ac-error" hidden class="text-label-sm text-status-urgent-fg"></p>
          </form>

          <!-- Bloque 3: Listado editable de todas las jaulas físicas -->
          <div class="space-y-gutter-sm">
            <h3 class="text-title-md text-light-on-surface">Inventario de jaulas físicas</h3>
            <div class="border border-light-outline-variant rounded overflow-hidden">
              <div class="hidden sm:grid sm:grid-cols-[74px_minmax(0,1fr)_150px_96px_138px_40px] gap-gutter-sm px-gutter-md py-1.5 bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                <span>Código</span><span>Nombre / Notas</span><span>Zona</span><span>Tamaño</span><span>Estado</span><span></span>
              </div>
              <div id="cfg-cages-list" class="divide-y divide-light-outline-variant"></div>
            </div>
          </div>
        </div>

        <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/40 flex justify-end shrink-0">
          <button type="button" id="done-cage-config-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Listo</button>
        </div>
      </div>
    </div>

    <!-- Modal: Nuevo ingreso hospitalario -->
    <div id="admission-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="admission-modal-title" class="w-full max-w-xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between shrink-0">
          <h2 id="admission-modal-title" class="font-headline text-headline-md text-light-on-surface">Nuevo ingreso en hospitalización</h2>
          <button type="button" id="close-admission-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="admission-form" class="p-gutter-xl overflow-y-auto space-y-gutter-md">
          <div class="relative">
            <label for="adm-pet-search" class="block text-label-md mb-1">Paciente (mascota / propietario) *</label>
            <input type="hidden" id="adm-pet-id" />
            <div class="relative">
              <span class="material-symbols-outlined text-[16px] text-light-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">pets</span>
              <input id="adm-pet-search" type="search" required autocomplete="off" placeholder="Buscar mascota por nombre, microchip o propietario..." class="w-full h-9 pl-8 pr-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
            </div>
            <div id="adm-pet-results" hidden class="absolute left-0 right-0 mt-1 max-h-44 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded shadow-sm z-30 divide-y divide-light-outline-variant"></div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div>
              <label for="adm-cage" class="block text-label-md mb-1">Jaula física disponible *</label>
              <select id="adm-cage" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
            </div>
            <div>
              <label for="adm-vet" class="block text-label-md mb-1">Veterinario responsable *</label>
              <select id="adm-vet" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
            </div>
            <div>
              <label for="adm-status" class="block text-label-md mb-1">Nivel de vigilancia</label>
              <select id="adm-status" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                <option value="Ingresado">Ingresado</option>
                <option value="Observación">Observación</option>
                <option value="Crítico">Crítico</option>
              </select>
            </div>
            <div>
              <label for="adm-rate" class="block text-label-md mb-1">Tarifa diaria estimada (€)</label>
              <input id="adm-rate" type="number" step="0.5" min="0" value="58.00" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" />
            </div>
            <div class="sm:col-span-2">
              <label for="adm-reason" class="block text-label-md mb-1">Motivo del ingreso / Diagnóstico *</label>
              <input id="adm-reason" type="text" required placeholder="Ej. Fluidoterapia postquirúrgica, monitorización 24 h..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
            </div>
            <div class="sm:col-span-2">
              <label for="adm-fluid" class="block text-label-md mb-1">Fluidoterapia / Vía</label>
              <input id="adm-fluid" type="text" placeholder="Ej. Ringer Lactato 25 ml/h · Catéter cefálica izq." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
            </div>
            <div class="sm:col-span-2">
              <label for="adm-diet" class="block text-label-md mb-1">Pauta de alimentación</label>
              <input id="adm-diet" type="text" placeholder="Ej. Ayuno hasta 18:00; dieta blanda digestiva" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
            </div>
          </div>

          <p id="adm-error" hidden class="text-label-sm text-status-urgent-fg"></p>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-admission-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Confirmar ingreso</button>
          </div>
        </form>
      </div>
    </div>

${renderPetModalHtml()}
${renderCheckoutModalHtml()}
${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

      const CAGE_AREAS = [
        { name: 'Mixta (Perros / Gatos)', shortLabel: 'Mixta (Perros/Gatos)', prefix: 'J', defaultSize: 'Mediana' },
        { name: 'Perros', shortLabel: 'Solo Perros', prefix: 'P', defaultSize: 'Grande' },
        { name: 'Gatos', shortLabel: 'Solo Gatos', prefix: 'G', defaultSize: 'Pequeña' },
        { name: 'UCI / Cuidados Intensivos', shortLabel: 'UCI', prefix: 'UCI', defaultSize: 'Mediana' },
        { name: 'Aislamiento / Infecciosos', shortLabel: 'Aislamiento', prefix: 'AIS', defaultSize: 'Grande' },
        { name: 'Exóticos', shortLabel: 'Exóticos', prefix: 'EXO', defaultSize: 'Pequeña' },
      ];

      function areaShortLabel(areaName) {
        const found = CAGE_AREAS.find(a => a.name === areaName);
        return found ? found.shortLabel : (areaName || '').split('/')[0].trim();
      }

      let activeTab = 'cages';
      let areaFilter = 'all';
      let selectedCageId = (state.hospitalCages.find(c => c.id === 'cage-uci1') || state.hospitalCages[0])?.id || '';
      let selectedStayId = '';

      const initStayParam = urlParams.get('stayId');
      const initCageParam = urlParams.get('cageId');
      const initPetParam = urlParams.get('petId');
      if (initStayParam) {
        const matchStay = (state.hospitalStays || []).find(s => s.id === initStayParam);
        if (matchStay) {
          selectedStayId = matchStay.id;
          if (matchStay.status !== 'Alta médica' && matchStay.cageId) selectedCageId = matchStay.cageId;
          else activeTab = 'stays';
        }
      } else if (initCageParam && (state.hospitalCages || []).some(c => c.id === initCageParam)) {
        selectedCageId = initCageParam;
      } else if (initPetParam) {
        const matchStay = (state.hospitalStays || []).find(s => s.petId === initPetParam && s.status !== 'Alta médica');
        if (matchStay) { selectedStayId = matchStay.id; selectedCageId = matchStay.cageId; }
      }

      function getActiveStayForCage(cageId) {
        return (state.hospitalStays || []).find(s => s.cageId === cageId && s.status !== 'Alta médica') || null;
      }

      function syncCageStatuses() {
        (state.hospitalCages || []).forEach(c => {
          const active = getActiveStayForCage(c.id);
          if (active) c.status = 'Ocupada';
          else if (c.status === 'Ocupada') c.status = 'Disponible';
        });
      }

      function stayBadgeCls(status) {
        if (status === 'Crítico') return 'bg-light-error-container text-light-on-error-container';
        if (status === 'Observación') return 'bg-status-waiting-bg text-status-waiting-fg';
        if (status === 'Alta pendiente' || status === 'Alta médica') return 'bg-status-confirmed-bg text-status-confirmed-fg';
        return 'bg-status-consulting-bg text-status-consulting-fg';
      }

      function cageBadgeCls(status) {
        if (status === 'Disponible') return 'bg-status-confirmed-bg text-status-confirmed-fg';
        if (status === 'Ocupada') return 'bg-status-consulting-bg text-status-consulting-fg';
        if (status === 'Limpieza / Desinfección') return 'bg-status-waiting-bg text-status-waiting-fg';
        return 'bg-light-surface-container text-light-outline';
      }

      function setHospTab(tab) {
        activeTab = tab === 'stays' ? 'stays' : 'cages';
        document.querySelectorAll('.hosp-tab-btn').forEach(btn => {
          const on = btn.dataset.htab === activeTab;
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
          btn.className = 'hosp-tab-btn pb-2.5 border-b-2 font-headline text-title-md inline-flex items-center gap-1.5 '
            + (on ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface');
        });
        document.getElementById('hosp-panel-cages').hidden = activeTab !== 'cages';
        document.getElementById('hosp-panel-stays').hidden = activeTab !== 'stays';
        renderAll();
      }
      document.querySelectorAll('.hosp-tab-btn').forEach(b => b.addEventListener('click', () => setHospTab(b.dataset.htab)));

      function renderKpis() {
        syncCageStatuses();
        const cages = state.hospitalCages || [];
        const activeStays = (state.hospitalStays || []).filter(s => s.status !== 'Alta médica');
        const occupied = cages.filter(c => c.status === 'Ocupada').length;
        const available = cages.filter(c => c.status === 'Disponible').length;
        const cleaningMaint = cages.filter(c => c.status === 'Limpieza / Desinfección' || c.status === 'Mantenimiento').length;
        const critical = activeStays.filter(s => s.status === 'Crítico').length;

        document.getElementById('hosp-cages-badge').textContent = occupied + '/' + cages.length;
        document.getElementById('hosp-stays-badge').textContent = String(activeStays.length);

        document.getElementById('hosp-kpi-bar').innerHTML = \`
          <div class="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
            <p class="text-label-sm text-light-outline">Jaulas ocupadas</p>
            <p class="font-mono text-headline-md text-light-on-surface mt-0.5">\${occupied} <span class="text-body-sm font-normal text-light-outline">de \${cages.length}</span></p>
          </div>
          <div class="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
            <p class="text-label-sm text-light-outline">Disponibles ahora</p>
            <p class="font-mono text-headline-md text-status-confirmed-fg mt-0.5">\${available}</p>
          </div>
          <div class="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
            <p class="text-label-sm text-light-outline">Limpieza / Mant.</p>
            <p class="font-mono text-headline-md text-status-waiting-fg mt-0.5">\${cleaningMaint}</p>
          </div>
          <div class="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
            <p class="text-label-sm text-light-outline">Pacientes críticos</p>
            <p class="font-mono text-headline-md \${critical > 0 ? 'text-status-cancelled-fg' : 'text-light-outline'} mt-0.5">\${critical}</p>
          </div>
        \`;
      }

      function renderAreaChips() {
        const cages = state.hospitalCages || [];
        const areas = ['all', ...CAGE_AREAS.map(a => a.name)];
        const wrap = document.getElementById('cage-area-chips');
        wrap.innerHTML = areas.map(a => {
          const cnt = a === 'all' ? cages.length : cages.filter(c => c.area === a).length;
          if (a !== 'all' && cnt === 0) return '';
          const on = areaFilter === a;
          const label = a === 'all' ? 'Todas las zonas' : areaShortLabel(a);
          return \`<button type="button" data-area="\${escHtml(a)}" class="area-chip h-8 px-gutter-md rounded-sm border text-label-md transition-colors \${on ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container' : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low'}">\${escHtml(label)} <span class="font-mono text-label-sm opacity-75">(\${cnt})</span></button>\`;
        }).join('');
        wrap.querySelectorAll('.area-chip').forEach(btn => {
          btn.addEventListener('click', () => { areaFilter = btn.dataset.area; renderCagesGrid(); renderAreaChips(); });
        });
      }

      function renderCagesGrid() {
        const stFilter = document.getElementById('cage-status-filter').value;
        const cages = (state.hospitalCages || []).filter(c => {
          if (areaFilter !== 'all' && c.area !== areaFilter) return false;
          if (stFilter !== 'all' && c.status !== stFilter) return false;
          return true;
        });

        const grid = document.getElementById('cages-grid');
        if (!cages.length) {
          grid.innerHTML = '<div class="md:col-span-2 xl:col-span-3 p-gutter-xl rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center text-body-sm text-light-outline">Sin jaulas para el filtro seleccionado. Puedes añadir más en <strong>Ajustar jaulas</strong>.</div>';
          return;
        }

        grid.innerHTML = cages.map(c => {
          const stay = getActiveStayForCage(c.id);
          const sel = activeTab === 'cages' && c.id === selectedCageId;
          const borderCls = sel
            ? 'border-light-primary ring-2 ring-light-primary/20 bg-light-secondary-container/20'
            : (stay && stay.status === 'Crítico' ? 'border-status-cancelled-fg/40 bg-light-surface-container-lowest hover:border-light-primary' : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary');

          if (stay) {
            const pet = getPetById(stay.petId);
            const owner = getClientById(stay.clientId);
            const doneCount = (stay.treatments || []).filter(t => t.done).length;
            const totalCount = (stay.treatments || []).length;
            return \`<div data-cage-card="\${c.id}" class="cage-card cursor-pointer rounded-md border \${borderCls} p-gutter-md space-y-gutter-sm transition-colors">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container font-mono text-label-md text-light-on-surface whitespace-nowrap shrink-0">\${escHtml(c.code)}</span>
                  <span class="text-label-sm text-light-outline truncate">\${escHtml(areaShortLabel(c.area))} · \${escHtml(c.size)}</span>
                </div>
                <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold shrink-0 \${stayBadgeCls(stay.status)}">\${escHtml(stay.status)}</span>
              </div>
              <div class="min-w-0">
                <p class="font-headline text-title-md text-light-on-surface truncate">\${escHtml(pet ? pet.name : 'Paciente')} <span class="font-body font-normal text-body-sm text-light-outline">· \${escHtml(pet ? pet.species + ' · ' + pet.breed : '')}</span></p>
                <p class="text-label-sm text-light-on-surface-variant truncate">\${escHtml(owner.name)} · \${escHtml(stay.vet)}</p>
              </div>
              <p class="text-body-sm text-light-on-surface-variant line-clamp-2 min-h-[36px]">\${escHtml(stay.reason)}</p>
              <div class="pt-gutter-xs border-t border-light-outline-variant flex items-center justify-between text-label-sm text-light-outline">
                <span class="inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">medication</span><span>Pautas: <strong class="font-mono text-light-on-surface">\${doneCount}/\${totalCount}</strong></span></span>
                <span class="font-mono">\${escHtml(stay.admittedAt.split('·')[0].trim())}</span>
              </div>
            </div>\`;
          }

          return \`<div data-cage-card="\${c.id}" class="cage-card cursor-pointer rounded-md border \${borderCls} p-gutter-md flex flex-col justify-between gap-gutter-sm transition-colors">
            <div class="space-y-1.5">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container font-mono text-label-md text-light-on-surface whitespace-nowrap shrink-0">\${escHtml(c.code)}</span>
                  <span class="text-label-sm text-light-outline truncate">\${escHtml(areaShortLabel(c.area))}</span>
                </div>
                <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold shrink-0 \${cageBadgeCls(c.status)}">\${escHtml(c.status)}</span>
              </div>
              <p class="text-title-md text-light-on-surface truncate">\${escHtml(c.name)}</p>
              <p class="text-label-sm text-light-outline">Tamaño: \${escHtml(c.size)}\${c.notes ? ' · ' + escHtml(c.notes) : ''}</p>
            </div>
            <div class="pt-gutter-xs border-t border-light-outline-variant flex items-center justify-end gap-1.5">
              \${c.status === 'Disponible'
                ? '<button type="button" data-admit-cage="' + c.id + '" class="cage-quick-admit h-7 px-2.5 rounded border border-light-primary text-label-sm text-light-primary hover:bg-light-secondary-container/40 inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">add</span><span>Ingresar aquí</span></button>'
                : '<button type="button" data-ready-cage="' + c.id + '" class="cage-quick-ready h-7 px-2.5 rounded border border-light-outline-variant text-label-sm text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">check_circle</span><span>Marcar disponible</span></button>'
              }
            </div>
          </div>\`;
        }).join('');

        grid.querySelectorAll('.cage-card').forEach(card => {
          card.addEventListener('click', (e) => {
            if (e.target.closest('.cage-quick-admit') || e.target.closest('.cage-quick-ready')) return;
            selectedCageId = card.dataset.cageCard;
            const st = getActiveStayForCage(selectedCageId);
            selectedStayId = st ? st.id : '';
            renderCagesGrid();
            renderDetailPanel();
          });
        });
        grid.querySelectorAll('.cage-quick-admit').forEach(btn => {
          btn.addEventListener('click', () => openAdmissionModal(btn.dataset.admitCage));
        });
        grid.querySelectorAll('.cage-quick-ready').forEach(btn => {
          btn.addEventListener('click', () => {
            const c = state.hospitalCages.find(x => x.id === btn.dataset.readyCage);
            if (c) {
              c.status = 'Disponible';
              saveState(state);
              renderAll();
              if (window.showGlobalToast) window.showGlobalToast(c.code + ' marcada como disponible.');
            }
          });
        });
      }

      function renderStaysTable() {
        const q = document.getElementById('stay-search-input').value.trim().toLowerCase();
        const stf = document.getElementById('stay-status-filter').value;
        const rows = (state.hospitalStays || []).filter(s => {
          if (stf === 'active' && s.status === 'Alta médica') return false;
          if (stf !== 'active' && stf !== 'all' && s.status !== stf) return false;
          if (!q) return true;
          const pet = getPetById(s.petId);
          const owner = getClientById(s.clientId);
          const cage = (state.hospitalCages || []).find(c => c.id === s.cageId);
          return (pet?.name || '').toLowerCase().includes(q)
            || owner.name.toLowerCase().includes(q)
            || (cage?.code || '').toLowerCase().includes(q)
            || (s.reason || '').toLowerCase().includes(q);
        });

        if (activeTab === 'stays' && !rows.some(r => r.id === selectedStayId) && rows[0]) {
          selectedStayId = rows[0].id;
        }

        const list = document.getElementById('stays-table-list');
        list.innerHTML = rows.length ? rows.map(s => {
          const pet = getPetById(s.petId);
          const owner = getClientById(s.clientId);
          const cage = (state.hospitalCages || []).find(c => c.id === s.cageId);
          const sel = s.id === selectedStayId;
          return \`<button type="button" data-sid="\${s.id}" class="stay-row w-full text-left grid grid-cols-1 xl:grid-cols-[84px_minmax(0,1.2fr)_minmax(0,1fr)_120px_112px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/45' : 'hover:bg-light-surface-container-low/70'}">
            <span class="font-mono text-label-md text-light-on-surface">\${escHtml(cage ? cage.code : '—')}</span>
            <div class="min-w-0">
              <p class="text-title-md text-light-on-surface truncate">\${escHtml(pet ? pet.name : 'Paciente')} <span class="font-normal text-body-sm text-light-outline">· \${escHtml(pet ? pet.species : '')}</span></p>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(s.reason)}</p>
            </div>
            <div class="min-w-0">
              <p class="text-body-sm text-light-on-surface truncate">\${escHtml(owner.name)}</p>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(s.vet)}</p>
            </div>
            <span class="font-mono text-label-sm text-light-outline">\${escHtml(s.admittedAt)}</span>
            <div class="xl:text-right"><span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm \${stayBadgeCls(s.status)}">\${escHtml(s.status)}</span></div>
          </button>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin ingresos para este filtro.</div>';

        list.querySelectorAll('.stay-row').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedStayId = btn.dataset.sid;
            const st = state.hospitalStays.find(x => x.id === selectedStayId);
            if (st && st.status !== 'Alta médica') selectedCageId = st.cageId;
            renderStaysTable();
            renderDetailPanel();
          });
        });
      }

      function renderDetailPanel() {
        const panel = document.getElementById('hosp-detail-panel');
        const stay = activeTab === 'stays'
          ? (state.hospitalStays.find(s => s.id === selectedStayId) || null)
          : getActiveStayForCage(selectedCageId);

        if (stay) {
          const pet = getPetById(stay.petId);
          const owner = getClientById(stay.clientId);
          const cage = (state.hospitalCages || []).find(c => c.id === stay.cageId);
          const isDischarged = stay.status === 'Alta médica';
          const availCages = (state.hospitalCages || []).filter(c => c.status === 'Disponible' || c.id === stay.cageId);

          panel.innerHTML = \`
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <h2 class="font-headline text-headline-md text-light-on-surface truncate">\${escHtml(pet ? pet.name : 'Paciente')}</h2>
                  <span class="px-2 py-0.5 rounded-sm text-label-sm \${stayBadgeCls(stay.status)}">\${escHtml(stay.status)}</span>
                </div>
                <p class="text-label-md text-light-outline mt-0.5">\${escHtml(stay.id)} · Jaula <strong class="font-mono text-light-on-surface">\${escHtml(cage ? cage.code : '—')}</strong> · \${escHtml(pet ? pet.species + ' · ' + pet.breed : '')}</p>
              </div>
              \${pet ? '<button type="button" id="hosp-edit-pet-btn" class="h-8 px-gutter-sm rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1 shrink-0"><span class="material-symbols-outlined text-[15px]">pets</span><span>Mascota</span></button>' : ''}
            </div>

            <div class="flex flex-wrap items-center gap-gutter-xs">
              \${pet ? '<a href="../historial-clinico/HistorialClinico.html?petId=' + pet.id + '&from=mascotas" class="flex-1 h-8 px-gutter-sm rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1"><span class="material-symbols-outlined text-[15px]">medical_information</span><span>Historial</span></a>' : ''}
              <a href="../clientes/Clientes.html?clientId=\${owner.id}" class="flex-1 h-8 px-gutter-sm rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1"><span class="material-symbols-outlined text-[15px]">group</span><span>Propietario</span></a>
            </div>

            \${!isDischarged ? \`<div class="grid grid-cols-2 gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
              <div>
                <label for="det-stay-status" class="block text-label-sm text-light-outline mb-1">Estado clínico</label>
                <select id="det-stay-status" class="w-full h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-label-md">
                  <option value="Ingresado" \${stay.status === 'Ingresado' ? 'selected' : ''}>Ingresado</option>
                  <option value="Observación" \${stay.status === 'Observación' ? 'selected' : ''}>Observación</option>
                  <option value="Crítico" \${stay.status === 'Crítico' ? 'selected' : ''}>Crítico</option>
                  <option value="Alta pendiente" \${stay.status === 'Alta pendiente' ? 'selected' : ''}>Alta pendiente</option>
                </select>
              </div>
              <div>
                <label for="det-stay-cage" class="block text-label-sm text-light-outline mb-1">Jaula asignada</label>
                <select id="det-stay-cage" class="w-full h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-label-md font-mono">
                  \${availCages.map(ac => \`<option value="\${ac.id}" \${ac.id === stay.cageId ? 'selected' : ''}>\${escHtml(ac.code)} · \${escHtml(areaShortLabel(ac.area))}</option>\`).join('')}
                </select>
              </div>
            </div>\` : ''}

            <div class="space-y-1 text-body-sm border-t border-light-outline-variant pt-gutter-md">
              <p><span class="text-light-outline">Propietario:</span> <strong>\${escHtml(owner.name)}</strong> <span class="font-mono text-label-sm text-light-outline">(\${escHtml(owner.phone)})</span></p>
              <p><span class="text-light-outline">Ingreso:</span> <span class="font-mono text-label-md">\${escHtml(stay.admittedAt)}</span> · \${escHtml(stay.vet)}</p>
              \${stay.dischargedAt ? '<p><span class="text-light-outline">Alta:</span> <span class="font-mono text-label-md text-status-confirmed-fg">' + escHtml(stay.dischargedAt) + '</span></p>' : ''}
              <p><span class="text-light-outline">Motivo:</span> \${escHtml(stay.reason)}</p>
              \${stay.fluidRate ? '<p><span class="text-light-outline">Fluidoterapia:</span> ' + escHtml(stay.fluidRate) + '</p>' : ''}
              \${stay.dietPlan ? '<p><span class="text-light-outline">Dieta:</span> ' + escHtml(stay.dietPlan) + '</p>' : ''}
            </div>

            <!-- Hoja de pautas / medicación -->
            <div class="space-y-gutter-sm border-t border-light-outline-variant pt-gutter-md">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-title-md text-light-on-surface">Pautas y cuidados</h3>
                \${!isDischarged ? '<button type="button" id="toggle-add-tr-btn" class="text-label-sm text-light-primary hover:underline">+ Añadir pauta</button>' : ''}
              </div>
              <form id="add-tr-form" hidden class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant space-y-1.5">
                <div class="grid grid-cols-3 gap-1.5">
                  <input id="tr-time" type="time" value="18:00" required class="h-8 px-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
                  <input id="tr-label" type="text" required placeholder="Fármaco o cuidado" class="col-span-2 h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                </div>
                <div class="flex items-center gap-1.5">
                  <input id="tr-dose" type="text" placeholder="Dosis / vía (ej. 1 mg/kg IV)" class="flex-1 h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                  <button type="submit" class="h-8 px-2.5 rounded bg-light-primary text-light-on-primary text-label-sm">Añadir</button>
                </div>
              </form>
              <div class="space-y-1.5">
                \${(stay.treatments || []).length ? stay.treatments.map(t => \`<div class="p-gutter-sm rounded border border-light-outline-variant flex items-center justify-between gap-2 \${t.done ? 'bg-light-surface-container/60' : 'bg-light-surface-container-lowest'}">
                  <div class="min-w-0">
                    <p class="text-body-sm \${t.done ? 'line-through text-light-outline' : 'text-light-on-surface font-medium'} truncate"><span class="font-mono text-label-sm mr-1">\${escHtml(t.time)}</span>\${escHtml(t.label)}</p>
                    <p class="text-label-sm text-light-outline truncate">\${escHtml(t.dose)}\${t.route ? ' · ' + escHtml(t.route) : ''}\${t.done && t.doneAt ? ' · Adm. ' + escHtml(t.doneAt) : ''}</p>
                  </div>
                  \${!isDischarged ? '<button type="button" data-tr-id="' + t.id + '" class="tr-toggle-btn h-7 px-2 rounded border text-label-sm shrink-0 ' + (t.done ? 'border-light-outline-variant text-light-outline hover:bg-light-surface-container-lowest' : 'border-light-primary text-light-primary hover:bg-light-secondary-container/40') + '">' + (t.done ? 'Hecha' : 'Administrar') + '</button>' : ''}
                </div>\`).join('') : '<p class="text-body-sm text-light-outline">Sin pautas programadas.</p>'}
              </div>
            </div>

            <!-- Constantes y evolución -->
            <div class="space-y-gutter-sm border-t border-light-outline-variant pt-gutter-md">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-title-md text-light-on-surface">Constantes y evolución</h3>
                \${!isDischarged ? '<button type="button" id="toggle-add-vital-btn" class="text-label-sm text-light-primary hover:underline">+ Registrar</button>' : ''}
              </div>
              <form id="add-vital-form" hidden class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant space-y-1.5">
                <div class="grid grid-cols-4 gap-1.5">
                  <input id="v-temp" type="text" placeholder="Tª °C" class="h-8 px-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
                  <input id="v-hr" type="text" placeholder="FC lpm" class="h-8 px-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
                  <input id="v-rr" type="text" placeholder="FR rpm" class="h-8 px-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
                  <input id="v-weight" type="text" placeholder="Peso kg" class="h-8 px-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
                </div>
                <div class="flex items-center gap-1.5">
                  <input id="v-note" type="text" required placeholder="Evolución, apetito, diuresis..." class="flex-1 h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                  <button type="submit" class="h-8 px-2.5 rounded bg-light-primary text-light-on-primary text-label-sm">Guardar</button>
                </div>
              </form>
              <div class="space-y-1.5">
                \${(stay.vitalsLog || []).slice(0, 3).map(v => \`<div class="p-gutter-sm rounded bg-light-surface-container-low text-body-sm space-y-0.5">
                  <div class="flex items-center justify-between gap-2 font-mono text-label-sm text-light-outline">
                    <span>\${escHtml(v.time)} · Tª \${escHtml(v.temp || '—')}° · FC \${escHtml(v.hr || '—')} · FR \${escHtml(v.rr || '—')}\${v.weight ? ' · ' + escHtml(v.weight) + ' kg' : ''}</span>
                  </div>
                  <p class="text-light-on-surface">\${escHtml(v.note)}</p>
                </div>\`).join('')}
              </div>
            </div>

            \${!isDischarged ? \`<div class="pt-gutter-md border-t border-light-outline-variant flex items-center gap-gutter-sm">
              <button type="button" id="discharge-stay-btn" class="flex-1 h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">logout</span>
                <span>Registrar alta médica</span>
              </button>
            </div>\` : ''}
          \`;

          document.getElementById('hosp-edit-pet-btn')?.addEventListener('click', () => {
            openUnifiedPetModal({ petId: stay.petId, onSaved: () => renderAll() });
          });
          document.getElementById('det-stay-status')?.addEventListener('change', (e) => {
            stay.status = e.target.value;
            saveState(state);
            renderAll();
          });
          document.getElementById('det-stay-cage')?.addEventListener('change', (e) => {
            const oldCage = state.hospitalCages.find(c => c.id === stay.cageId);
            const newCage = state.hospitalCages.find(c => c.id === e.target.value);
            if (!newCage || newCage.id === stay.cageId) return;
            if (oldCage) oldCage.status = 'Limpieza / Desinfección';
            stay.cageId = newCage.id;
            newCage.status = 'Ocupada';
            selectedCageId = newCage.id;
            saveState(state);
            renderAll();
            if (window.showGlobalToast) window.showGlobalToast('Paciente trasladado a ' + newCage.code + ' (jaula anterior en limpieza).');
          });
          document.getElementById('toggle-add-tr-btn')?.addEventListener('click', () => {
            const f = document.getElementById('add-tr-form');
            f.hidden = !f.hidden;
            if (!f.hidden) document.getElementById('tr-label').focus();
          });
          document.getElementById('add-tr-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            stay.treatments = stay.treatments || [];
            stay.treatments.push({
              id: 'tr-' + Date.now(),
              time: document.getElementById('tr-time').value || '18:00',
              label: document.getElementById('tr-label').value.trim(),
              dose: document.getElementById('tr-dose').value.trim() || 'Según pauta',
              route: '',
              done: false,
              doneBy: '',
              doneAt: '',
            });
            saveState(state);
            renderAll();
          });
          panel.querySelectorAll('.tr-toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              const t = (stay.treatments || []).find(x => x.id === btn.dataset.trId);
              if (!t) return;
              t.done = !t.done;
              t.doneAt = t.done ? new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : '';
              t.doneBy = t.done ? getActiveUserStaff().name : '';
              saveState(state);
              renderAll();
            });
          });
          document.getElementById('toggle-add-vital-btn')?.addEventListener('click', () => {
            const f = document.getElementById('add-vital-form');
            f.hidden = !f.hidden;
            if (!f.hidden) document.getElementById('v-temp').focus();
          });
          document.getElementById('add-vital-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const wStr = document.getElementById('v-weight').value.trim();
            const nowT = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
            stay.vitalsLog = stay.vitalsLog || [];
            stay.vitalsLog.unshift({
              time: nowT,
              temp: document.getElementById('v-temp').value.trim(),
              hr: document.getElementById('v-hr').value.trim(),
              rr: document.getElementById('v-rr').value.trim(),
              weight: wStr,
              note: document.getElementById('v-note').value.trim(),
              by: getActiveUserStaff().name,
            });
            if (wStr && pet) {
              const wn = parseFloat(wStr.replace(',', '.'));
              if (Number.isFinite(wn) && wn > 0) pet.weight = wn;
            }
            saveState(state);
            renderAll();
          });
          document.getElementById('discharge-stay-btn')?.addEventListener('click', () => {
            const nowT = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
            stay.status = 'Alta médica';
            stay.dischargedAt = '17 dic 2026 · ' + nowT;
            if (cage) cage.status = 'Limpieza / Desinfección';
            // Registrar alta en el historial clínico
            if (pet) {
              state.visits = state.visits || [];
              const dischargeVisitId = nextClinicalId('visits', 'V-HOSP-', 999);
              const draftId = 'draft-' + dischargeVisitId;
              state.visits.unshift({
                id: dischargeVisitId,
                petId: pet.id,
                clientId: stay.clientId,
                date: '17 dic 2026',
                time: nowT,
                vet: stay.vet,
                type: 'Hospitalización',
                reason: 'Alta de hospitalización (' + stay.id + ') · ' + stay.reason,
                status: 'Finalizada',
                billingStatus: 'Borrador',
                invoiceId: draftId,
                anamnesis: 'Estancia hospitalaria en jaula ' + (cage ? cage.code : '—') + '. Fluidoterapia: ' + (stay.fluidRate || '—') + '.',
                exploration: (stay.vitalsLog && stay.vitalsLog[0]) ? stay.vitalsLog[0].note : '',
                diagnosis: stay.reason,
                treatment: 'Pautas administradas: ' + (stay.treatments || []).filter(t => t.done).length + '/' + (stay.treatments || []).length + '. Dieta: ' + (stay.dietPlan || '—'),
                prescriptions: [],
                attachments: [],
                concepts: [{id:dischargeVisitId+'-1',kind:'Servicio',name:'Estancia hospitalización · ' + stay.id + ' (' + (cage ? cage.code : '') + ')',qty:1,unitPrice:Number(stay.estimatedDailyRate)||58,iva:21}],
                total:Number(stay.estimatedDailyRate)||58,
                vitals: { weight: pet.weight || '', temp: stay.vitalsLog?.[0]?.temp || '', fc: stay.vitalsLog?.[0]?.hr || '', fr: stay.vitalsLog?.[0]?.rr || '', trc: '', mucosas: '' },
              });
              // Crear borrador en facturación
              state.invoices.unshift({
                id: draftId,
                visitId: dischargeVisitId,
                activityId: 'vet',
                isDraft: true,
                documentType: 'Borrador',
                date: '17 dic 2026',
                origin: 'Hospitalización · ' + dischargeVisitId,
                ownerClientId: stay.clientId,
                payerClientId: stay.clientId,
                petId: pet.id,
                petLabel: pet.name + ' (' + pet.species + ')',
                status: 'Borrador',
                method: '—',
                paidAmount: 0,
                items: [{ desc: 'Estancia hospitalización · ' + stay.id + ' (' + (cage ? cage.code : '') + ')', qty: 1, unitPrice: Number(stay.estimatedDailyRate) || 58, iva: 21 }],
              });
            }
            saveState(state);
            renderAll();
            if (window.showGlobalToast) window.showGlobalToast('Alta registrada para ' + (pet ? pet.name : 'el paciente') + '. Jaula ' + (cage ? cage.code : '') + ' pasada a limpieza y borrador creado en Facturación.');
          });
          return;
        }

        // Vista de jaula vacía (disponible / limpieza / mantenimiento)
        const cage = (state.hospitalCages || []).find(c => c.id === selectedCageId) || state.hospitalCages[0];
        if (!cage) {
          panel.innerHTML = '<p class="text-body-sm text-light-outline">Sin jaulas configuradas. Pulsa <strong>Ajustar jaulas</strong> para añadir las jaulas físicas de tu clínica.</p>';
          return;
        }
        panel.innerHTML = \`
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="text-label-sm uppercase tracking-wide text-light-outline">Jaula física</p>
              <h2 class="font-headline text-headline-md text-light-on-surface">\${escHtml(cage.code)} · \${escHtml(cage.name)}</h2>
              <p class="text-label-md text-light-outline mt-0.5">\${escHtml(cage.area)} · Tamaño \${escHtml(cage.size)}</p>
            </div>
            <span class="px-2 py-0.5 rounded-sm text-label-sm shrink-0 \${cageBadgeCls(cage.status)}">\${escHtml(cage.status)}</span>
          </div>

          <div class="space-y-gutter-sm border-t border-light-outline-variant pt-gutter-md text-body-sm">
            <p><span class="text-light-outline">Equipamiento / Notas:</span> \${escHtml(cage.notes || 'Sin observaciones')}</p>
            <div>
              <label for="empty-cage-status" class="block text-label-sm text-light-outline mb-1">Cambiar estado de la jaula</label>
              <select id="empty-cage-status" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                <option value="Disponible" \${cage.status === 'Disponible' ? 'selected' : ''}>Disponible</option>
                <option value="Limpieza / Desinfección" \${cage.status === 'Limpieza / Desinfección' ? 'selected' : ''}>Limpieza / Desinfección</option>
                <option value="Mantenimiento" \${cage.status === 'Mantenimiento' ? 'selected' : ''}>Mantenimiento</option>
              </select>
            </div>
          </div>

          <div class="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant">
            \${cage.status === 'Disponible' ? '<button type="button" id="panel-admit-cage-btn" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5"><span class="material-symbols-outlined text-[18px]">add</span><span>Ingresar paciente en ' + escHtml(cage.code) + '</span></button>' : ''}
            <button type="button" id="panel-open-cfg-btn" class="w-full h-9 rounded border border-light-outline-variant text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">tune</span>
              <span>Ajustar jaulas de la clínica</span>
            </button>
          </div>
        \`;

        document.getElementById('empty-cage-status')?.addEventListener('change', (e) => {
          cage.status = e.target.value;
          saveState(state);
          renderAll();
        });
        document.getElementById('panel-admit-cage-btn')?.addEventListener('click', () => openAdmissionModal(cage.id));
        document.getElementById('panel-open-cfg-btn')?.addEventListener('click', openCageConfigModal);
      }

      // --- Modal: Ajuste de jaulas físicas ---
      const cfgModal = document.getElementById('cage-config-modal');
      function nextCodeForArea(areaObj) {
        const prefix = areaObj.prefix;
        const existingNums = (state.hospitalCages || [])
          .map(c => {
            const m = String(c.code || '').match(new RegExp('^' + prefix + '-(\\\\d+)$', 'i'));
            return m ? Number(m[1]) : 0;
          })
          .filter(n => n > 0);
        const next = existingNums.length ? Math.max(...existingNums) + 1 : 1;
        return prefix + '-' + String(next).padStart(2, '0');
      }

      function renderCageConfigModal() {
        syncCageStatuses();
        const cages = state.hospitalCages || [];
        document.getElementById('cfg-total-cages').textContent = cages.length + (cages.length === 1 ? ' jaula total' : ' jaulas totales');

        const zonesEl = document.getElementById('cfg-zone-counters');
        zonesEl.innerHTML = CAGE_AREAS.map(a => {
          const zoneCages = cages.filter(c => c.area === a.name);
          const occCount = zoneCages.filter(c => c.status === 'Ocupada').length;
          const freeCount = zoneCages.length - occCount;
          return \`<div class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-between gap-2">
            <div class="min-w-0">
              <p class="text-label-lg text-light-on-surface truncate">\${escHtml(a.shortLabel)}</p>
              <p class="text-label-sm text-light-outline">\${occCount} ocup. · \${freeCount} libres</p>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-zone-dec="\${escHtml(a.name)}" \${freeCount <= 0 ? 'disabled' : ''} aria-label="Quitar una jaula en \${escHtml(a.name)}" class="zone-dec-btn w-7 h-7 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center font-mono text-title-md">−</button>
              <span class="w-7 text-center font-mono text-title-md text-light-on-surface">\${zoneCages.length}</span>
              <button type="button" data-zone-inc="\${escHtml(a.name)}" aria-label="Añadir una jaula en \${escHtml(a.name)}" class="zone-inc-btn w-7 h-7 rounded border border-light-primary bg-light-secondary-container/40 text-light-primary hover:bg-light-secondary-container flex items-center justify-center font-mono text-title-md">+</button>
            </div>
          </div>\`;
        }).join('');

        zonesEl.querySelectorAll('.zone-inc-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const areaObj = CAGE_AREAS.find(a => a.name === btn.dataset.zoneInc);
            if (!areaObj) return;
            const code = nextCodeForArea(areaObj);
            const num = code.split('-')[1];
            state.hospitalCages.push({
              id: 'cage-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
              code,
              name: (areaObj.prefix === 'J' ? 'Jaula Mixta ' : 'Jaula ' + areaObj.shortLabel + ' ') + Number(num),
              area: areaObj.name,
              size: areaObj.defaultSize,
              status: 'Disponible',
              notes: '',
            });
            saveState(state);
            renderCageConfigModal();
            renderAll();
          });
        });

        zonesEl.querySelectorAll('.zone-dec-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const areaName = btn.dataset.zoneDec;
            const freeInZone = state.hospitalCages.filter(c => c.area === areaName && c.status !== 'Ocupada');
            if (!freeInZone.length) return;
            const target = freeInZone[freeInZone.length - 1];
            state.hospitalCages = state.hospitalCages.filter(c => c.id !== target.id);
            if (selectedCageId === target.id) selectedCageId = state.hospitalCages[0]?.id || '';
            saveState(state);
            renderCageConfigModal();
            renderAll();
          });
        });

        const listEl = document.getElementById('cfg-cages-list');
        listEl.innerHTML = cages.map(c => {
          const isOcc = c.status === 'Ocupada';
          return \`<div class="grid grid-cols-1 sm:grid-cols-[74px_minmax(0,1fr)_150px_96px_138px_40px] gap-gutter-sm px-gutter-md py-2 items-center text-body-sm bg-light-surface-container-lowest">
            <span class="font-mono text-label-md text-light-on-surface">\${escHtml(c.code)}</span>
            <div class="min-w-0">
              <input type="text" data-edit-name="\${c.id}" value="\${escHtml(c.name)}" aria-label="Nombre jaula \${escHtml(c.code)}" class="cfg-name-inp w-full h-7 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
            </div>
            <select data-edit-area="\${c.id}" aria-label="Zona jaula \${escHtml(c.code)}" class="cfg-area-sel h-7 px-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm">
              \${CAGE_AREAS.map(a => '<option value="' + escHtml(a.name) + '" ' + (c.area === a.name ? 'selected' : '') + '>' + escHtml(a.shortLabel) + '</option>').join('')}
            </select>
            <select data-edit-size="\${c.id}" aria-label="Tamaño jaula \${escHtml(c.code)}" class="cfg-size-sel h-7 px-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm">
              \${['Pequeña','Mediana','Grande','Box suelo'].map(sz => '<option value="' + sz + '" ' + (c.size === sz ? 'selected' : '') + '>' + sz + '</option>').join('')}
            </select>
            <div>
              \${isOcc
                ? '<span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm bg-status-consulting-bg text-status-consulting-fg">Ocupada</span>'
                : '<select data-edit-status="' + c.id + '" aria-label="Estado jaula ' + escHtml(c.code) + '" class="cfg-status-sel w-full h-7 px-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm">' + ['Disponible','Limpieza / Desinfección','Mantenimiento'].map(st => '<option value="' + st + '" ' + (c.status === st ? 'selected' : '') + '>' + st + '</option>').join('') + '</select>'
              }
            </div>
            <button type="button" data-del-cage="\${c.id}" \${isOcc ? 'disabled title="Jaula ocupada"' : 'title="Eliminar jaula"'} aria-label="Eliminar jaula \${escHtml(c.code)}" class="cfg-del-btn w-7 h-7 rounded border border-light-outline-variant text-status-cancelled-fg hover:bg-status-cancelled-bg disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center">
              <span class="material-symbols-outlined text-[15px]">delete</span>
            </button>
          </div>\`;
        }).join('');

        listEl.querySelectorAll('.cfg-name-inp').forEach(inp => {
          inp.addEventListener('change', () => {
            const c = state.hospitalCages.find(x => x.id === inp.dataset.editName);
            if (c && inp.value.trim()) { c.name = inp.value.trim(); saveState(state); renderAll(); }
          });
        });
        listEl.querySelectorAll('.cfg-area-sel').forEach(sel => {
          sel.addEventListener('change', () => {
            const c = state.hospitalCages.find(x => x.id === sel.dataset.editArea);
            if (c) { c.area = sel.value; saveState(state); renderCageConfigModal(); renderAll(); }
          });
        });
        listEl.querySelectorAll('.cfg-size-sel').forEach(sel => {
          sel.addEventListener('change', () => {
            const c = state.hospitalCages.find(x => x.id === sel.dataset.editSize);
            if (c) { c.size = sel.value; saveState(state); renderAll(); }
          });
        });
        listEl.querySelectorAll('.cfg-status-sel').forEach(sel => {
          sel.addEventListener('change', () => {
            const c = state.hospitalCages.find(x => x.id === sel.dataset.editStatus);
            if (c) { c.status = sel.value; saveState(state); renderCageConfigModal(); renderAll(); }
          });
        });
        listEl.querySelectorAll('.cfg-del-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.delCage;
            const c = state.hospitalCages.find(x => x.id === id);
            if (!c || c.status === 'Ocupada') return;
            state.hospitalCages = state.hospitalCages.filter(x => x.id !== id);
            if (selectedCageId === id) selectedCageId = state.hospitalCages[0]?.id || '';
            saveState(state);
            renderCageConfigModal();
            renderAll();
          });
        });
      }

      function openCageConfigModal() {
        document.getElementById('ac-error').hidden = true;
        renderCageConfigModal();
        cfgModal.hidden = false;
      }
      document.getElementById('open-cage-config-btn').addEventListener('click', openCageConfigModal);
      const closeCfgModal = () => { cfgModal.hidden = true; };
      document.getElementById('close-cage-config-btn').addEventListener('click', closeCfgModal);
      document.getElementById('done-cage-config-btn').addEventListener('click', closeCfgModal);

      document.getElementById('add-cage-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const code = document.getElementById('ac-code').value.trim().toUpperCase();
        const name = document.getElementById('ac-name').value.trim();
        const area = document.getElementById('ac-area').value;
        const size = document.getElementById('ac-size').value;
        const notes = document.getElementById('ac-notes').value.trim();
        const err = document.getElementById('ac-error');
        if (!code || !name) return;
        if (state.hospitalCages.some(c => c.code.toLowerCase() === code.toLowerCase())) {
          err.textContent = 'Ya existe una jaula con el código ' + code + '.';
          err.hidden = false;
          return;
        }
        err.hidden = true;
        state.hospitalCages.push({ id: 'cage-' + Date.now(), code, name, area, size, status: 'Disponible', notes });
        saveState(state);
        document.getElementById('ac-code').value = '';
        document.getElementById('ac-name').value = '';
        document.getElementById('ac-notes').value = '';
        renderCageConfigModal();
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast('Jaula añadida: ' + code + ' (' + area + ').');
      });

      // --- Modal: Nuevo ingreso ---
      const admModal = document.getElementById('admission-modal');
      const admPetSearch = document.getElementById('adm-pet-search');
      const admPetResults = document.getElementById('adm-pet-results');
      const admPetId = document.getElementById('adm-pet-id');

      function renderAdmPetMatches(q) {
        const term = (q || '').trim().toLowerCase();
        const activePetIds = new Set((state.hospitalStays || []).filter(s => s.status !== 'Alta médica').map(s => s.petId));
        const list = state.pets.filter(p => !activePetIds.has(p.id));
        const hits = (term ? list.filter(p => {
          const owner = getClientById(p.clientId);
          return p.name.toLowerCase().includes(term) || (p.chip || '').toLowerCase().includes(term) || owner.name.toLowerCase().includes(term);
        }) : list).slice(0, 8);
        admPetResults.innerHTML = hits.length ? hits.map(p => {
          const owner = getClientById(p.clientId);
          return \`<button type="button" data-apid="\${p.id}" class="adm-pet-opt w-full text-left px-gutter-md py-1.5 hover:bg-light-surface-container-low flex items-center justify-between gap-2">
            <div class="min-w-0">
              <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(p.name)} <span class="font-normal text-light-outline">· \${escHtml(p.species)} · \${escHtml(p.breed)}</span></p>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(owner.name)}</p>
            </div>
            <span class="font-mono text-label-sm text-light-outline shrink-0">\${escHtml(p.chip)}</span>
          </button>\`;
        }).join('') : '<div class="px-gutter-md py-2 text-label-sm text-light-outline">Sin pacientes disponibles para ingreso.</div>';
        admPetResults.hidden = false;
        admPetResults.querySelectorAll('.adm-pet-opt').forEach(btn => {
          btn.addEventListener('click', () => {
            const p = getPetById(btn.dataset.apid);
            if (!p) return;
            const owner = getClientById(p.clientId);
            admPetId.value = p.id;
            admPetSearch.value = p.name + ' (' + p.species + ' · ' + owner.name + ')';
            admPetResults.hidden = true;
          });
        });
      }

      admPetSearch.addEventListener('focus', () => renderAdmPetMatches(admPetSearch.value));
      admPetSearch.addEventListener('input', () => { admPetId.value = ''; renderAdmPetMatches(admPetSearch.value); });

      function openAdmissionModal(preselectedCageId) {
        syncCageStatuses();
        const avail = (state.hospitalCages || []).filter(c => c.status === 'Disponible');
        const cageSel = document.getElementById('adm-cage');
        cageSel.innerHTML = avail.length
          ? avail.map(c => \`<option value="\${c.id}" \${c.id === preselectedCageId ? 'selected' : ''}>\${escHtml(c.code)} · \${escHtml(c.name)} (\${escHtml(areaShortLabel(c.area))})</option>\`).join('')
          : '<option value="">Sin jaulas disponibles (ajusta jaulas)</option>';

        const vetSel = document.getElementById('adm-vet');
        vetSel.innerHTML = buildStaffOptionsHtml(getVeterinarianStaff(), getActiveUserStaff().name, { valueField: 'name', showRole: true });

        admPetId.value = '';
        admPetSearch.value = '';
        admPetResults.hidden = true;
        const hospSrv = getActiveServices('Hospitalización')[0];
        document.getElementById('adm-status').value = 'Ingresado';
        document.getElementById('adm-rate').value = hospSrv ? Number(hospSrv.pvp || 58).toFixed(2) : '58.00';
        document.getElementById('adm-reason').value = '';
        document.getElementById('adm-fluid').value = '';
        document.getElementById('adm-diet').value = '';
        document.getElementById('adm-error').hidden = true;
        admModal.hidden = false;
        admPetSearch.focus();
      }

      document.getElementById('new-admission-btn').addEventListener('click', () => openAdmissionModal(''));
      const closeAdmModal = () => { admPetResults.hidden = true; admModal.hidden = true; };
      document.getElementById('close-admission-btn').addEventListener('click', closeAdmModal);
      document.getElementById('cancel-admission-btn').addEventListener('click', closeAdmModal);

      document.getElementById('admission-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const err = document.getElementById('adm-error');
        const pet = getPetById(admPetId.value);
        const cageId = document.getElementById('adm-cage').value;
        const cage = (state.hospitalCages || []).find(c => c.id === cageId && c.status === 'Disponible');
        if (!pet) { err.textContent = 'Selecciona un paciente de la lista desplegable.'; err.hidden = false; return; }
        if (!cage) { err.textContent = 'No hay ninguna jaula disponible seleccionada.'; err.hidden = false; return; }
        err.hidden = true;

        const nowT = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        const stayId = 'H-2026-' + String(state.nextHospitalSeq++).padStart(4, '0');
        const created = {
          id: stayId,
          cageId: cage.id,
          petId: pet.id,
          clientId: pet.clientId,
          vet: document.getElementById('adm-vet').value,
          admittedAt: '17 dic 2026 · ' + nowT,
          expectedDischarge: '18 dic 2026',
          dischargedAt: '',
          status: document.getElementById('adm-status').value,
          reason: document.getElementById('adm-reason').value.trim(),
          fluidRate: document.getElementById('adm-fluid').value.trim(),
          dietPlan: document.getElementById('adm-diet').value.trim(),
          estimatedDailyRate: parseFloat(document.getElementById('adm-rate').value) || 58,
          treatments: [],
          vitalsLog: [{ time: nowT, temp: '', hr: '', rr: '', weight: pet.weight ? String(pet.weight).replace('.', ',') : '', note: 'Ingreso registrado en jaula ' + cage.code + '.', by: (state.clinic?.activeUser?.name) || 'Dra. Marta Gómez' }],
        };
        cage.status = 'Ocupada';
        state.hospitalStays.unshift(created);
        selectedCageId = cage.id;
        selectedStayId = created.id;
        saveState(state);
        closeAdmModal();
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast('Ingreso ' + stayId + ' registrado en ' + cage.code + ' para ' + pet.name + '.');
      });

      document.getElementById('cage-status-filter').addEventListener('change', renderCagesGrid);
      document.getElementById('stay-search-input').addEventListener('input', renderStaysTable);
      document.getElementById('stay-status-filter').addEventListener('change', renderStaysTable);

      function renderAll() {
        renderKpis();
        renderAreaChips();
        renderCagesGrid();
        renderStaysTable();
        renderDetailPanel();
      }

      renderAll();
    </script>
  </body>
</html>`;

writeScreen("screens/hospitalizacion/Hospitalizacion.html", hospitalizacionHtml);
