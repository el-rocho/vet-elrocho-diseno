import { typeRuntime } from './visit_types.mjs';
import { exportBatchReport } from './batch_export.mjs';
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderHead,
  renderSidebar,
  renderHeader,
  renderCheckoutModalHtml,
  renderPreviewModalHtml,
  renderPetModalHtml,
  renderCoreRuntimeJs,
} from "./common_v2.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(__dirname, "../../prototype");

const html = `${renderHead("Consultas en Lote")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("lote")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin space-y-gutter-lg">
          <!-- Cabecera + Pestañas superiores unificadas -->
          <div class="flex flex-wrap items-center justify-between gap-gutter-md">
            <div class="flex items-center gap-gutter-md min-w-0">
              <a id="batch-back-btn" href="../agenda-principal/AgendaPrincipal.html" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center gap-1.5 shrink-0">
                <span class="material-symbols-outlined text-[18px]">arrow_back</span>
                <span id="batch-back-label">Agenda</span>
              </a>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <h1 class="font-headline text-headline-lg text-light-on-surface">Consultas en Lote</h1>
                  <span id="batch-status-badge" hidden class="px-2 py-0.5 rounded-sm text-label-sm bg-status-waiting-bg text-status-waiting-fg"></span>
                </div>
                <p class="text-body-sm text-light-outline mt-0.5">Registra actuaciones veterinarias en grupo generando una Consulta / Visita por mascota con sus borradores y parte descargable.</p>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-gutter-sm">
              <button type="button" id="goto-in-progress-btn" hidden class="h-9 px-gutter-md rounded border border-amber-400/70 bg-status-waiting-bg text-label-md text-status-waiting-fg hover:brightness-95 inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[17px]">pending_actions</span>
                <span id="goto-in-progress-label">0 en curso</span>
              </button>
              <button type="button" id="new-empty-batch-btn" hidden class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[17px]">add</span>
                <span>Nuevo lote</span>
              </button>
            </div>
          </div>

          <!-- Pestañas superiores unificadas (font-headline text-title-md) -->
          <div class="border-b border-light-outline-variant flex items-center justify-between gap-gutter-md">
            <div role="tablist" aria-label="Secciones de Consultas en Lote" class="flex items-center gap-gutter-lg overflow-x-auto">
              <button type="button" role="tab" id="tab-btn-nuevo" data-btab="nuevo" aria-selected="true" class="btab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary font-headline text-title-md inline-flex items-center gap-2 whitespace-nowrap transition-colors">
                <span class="material-symbols-outlined text-[18px]">layers</span>
                <span id="tab-nuevo-label">Nuevo lote</span>
              </button>
              <button type="button" role="tab" id="tab-btn-historial" data-btab="historial" aria-selected="false" class="btab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-2 whitespace-nowrap transition-colors">
                <span class="material-symbols-outlined text-[18px]">history</span>
                <span>Historial de lotes</span>
                <span id="tab-count-inprogress" hidden class="px-1.5 py-0.5 rounded-sm bg-status-waiting-bg text-status-waiting-fg text-label-sm font-mono font-semibold">0 en curso</span>
                <span id="tab-count-historial" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono">0</span>
              </button>
            </div>
            <div id="editing-batch-banner" hidden class="pb-1.5 flex items-center gap-2 text-label-md text-status-waiting-fg">
              <span class="material-symbols-outlined text-[16px]">edit_note</span>
              <span id="editing-batch-text">Editando lote</span>
              <button type="button" id="cancel-edit-batch-btn" class="underline hover:text-light-on-surface text-label-sm">Cancelar</button>
            </div>
          </div>

          <!-- ==================== PESTAÑA 1: NUEVO LOTE ==================== -->
          <div id="panel-nuevo" role="tabpanel" aria-labelledby="tab-btn-nuevo">
            <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-gutter-xl items-start">
              <!-- Columna izquierda: 1. Datos comunes + 2. Tareas veterinarias + 3. Mascotas -->
              <div class="min-w-0 space-y-gutter-lg">
                <!-- Bloque 1: Datos comunes de la consulta del lote -->
                <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-md">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <h2 class="font-headline text-headline-md text-light-on-surface">1. Datos comunes de la consulta</h2>
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span id="batch-shelter-pill" hidden class="px-2 py-0.5 rounded-sm bg-status-confirmed-bg text-status-confirmed-fg text-label-sm font-medium">Tarifa convenio protectora</span>
                      <span id="batch-monthly-pill" hidden class="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm font-medium inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">calendar_month</span><span>Mensual</span></span>
                      <span id="batch-client-pets-pill" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0 mascotas</span>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
                    <!-- Buscador alfabético de cliente -->
                    <div class="relative sm:col-span-2 xl:col-span-1">
                      <label for="b-client-search" class="block text-label-md text-light-on-surface mb-1">Cliente / Entidad *</label>
                      <div class="flex items-center gap-1.5 h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20">
                        <span class="material-symbols-outlined text-[16px] text-light-outline shrink-0">group</span>
                        <input id="b-client-search" type="search" autocomplete="off" placeholder="Nombre o DNI/CIF..." class="min-w-0 flex-1 bg-transparent border-0 p-0 text-body-sm text-light-on-surface focus:ring-0 focus:outline-none" />
                      </div>
                      <div id="b-client-results" hidden class="absolute left-0 right-0 mt-1 max-h-52 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 divide-y divide-light-outline-variant shadow-lg"></div>
                    </div>
                    <div>
                      <label for="b-date" class="block text-label-md text-light-on-surface mb-1">Fecha *</label>
                      <input id="b-date" type="date" value="" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" />
                    </div>
                    <div>
                      <label for="b-vet" class="block text-label-md text-light-on-surface mb-1">Profesional</label>
                      <select id="b-vet" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
                    </div>
                    <div>
                      <label for="b-visit-type" class="block text-label-md text-light-on-surface mb-1">Tipo de Consulta / Visita</label>
                      <select id="b-visit-type" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                    <div>
                      <label for="b-reason" class="block text-label-sm text-light-outline mb-1">Motivo común de la consulta</label>
                      <input id="b-reason" type="text" placeholder="Se completa automáticamente con las actuaciones añadidas..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                    </div>
                    <div>
                      <label for="b-common-exam" class="block text-label-sm text-light-outline mb-1">Exploración física común (se guarda en Exploración de cada visita)</label>
                      <input id="b-common-exam" type="text" value="" placeholder="Ej. Exploración general previa sin incidencias. Paciente apto para el procedimiento." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                    </div>
                  </div>

                  <details id="b-clinical-extra" class="rounded border border-light-outline-variant bg-light-surface-container-low/40">
                    <summary class="px-gutter-md py-2 cursor-pointer select-none text-label-md text-light-primary hover:bg-light-surface-container-low/80 flex items-center justify-between gap-2">
                      <span class="inline-flex items-center gap-1.5"><span class="material-symbols-outlined text-[16px]">clinical_notes</span><span>Anamnesis, diagnóstico común e indicaciones para casa (opcional)</span></span>
                      <span class="text-label-sm text-light-outline font-normal">Constantes sin medir quedan vacías</span>
                    </summary>
                    <div class="p-gutter-md pt-2 border-t border-light-outline-variant grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
                      <div>
                        <label for="b-common-anamnesis" class="block text-label-sm text-light-outline mb-1">Anamnesis común</label>
                        <input id="b-common-anamnesis" type="text" placeholder="Ej. Acude en jornada colectiva de protectora..." class="w-full h-9 px-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                      </div>
                      <div>
                        <label for="b-common-diagnosis" class="block text-label-sm text-light-outline mb-1">Diagnóstico / valoración común</label>
                        <input id="b-common-diagnosis" type="text" placeholder="Ej. Paciente sano · Acto preventivo" class="w-full h-9 px-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                      </div>
                      <div>
                        <label for="b-common-rx" class="block text-label-sm text-light-outline mb-1">Indicaciones para casa</label>
                        <input id="b-common-rx" type="text" placeholder="Ej. Vigilar punto de punción 24 h..." class="w-full h-9 px-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                      </div>
                    </div>
                  </details>
                </section>

                <!-- Bloque 2: Protocolos rápidos y Tareas veterinarias del lote -->
                <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-md">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-gutter-sm">
                      <h2 class="font-headline text-headline-md text-light-on-surface">2. Actuaciones veterinarias del lote</h2>
                      <span id="batch-tasks-count-pill" class="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">0 tareas</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                      <button type="button" id="toggle-shelter-tariff-btn" hidden class="h-7 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-primary hover:bg-light-surface-container-low"></button>
                      <span id="batch-global-disc-slot"></span>
                      <button type="button" id="open-save-tpl-btn" class="h-8 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1 disabled:opacity-40">
                        <span class="material-symbols-outlined text-[15px]">bookmark_add</span>
                        <span>Guardar protocolo</span>
                      </button>
                    </div>
                  </div>

                  <!-- Barra de protocolos rápidos (1 clic) -->
                  <div class="space-y-1.5">
                    <p class="text-label-sm text-light-outline">Protocolos rápidos (1 clic para cargar actuaciones y textos habituales):</p>
                    <div id="batch-templates-bar" class="flex flex-wrap items-center gap-1.5"></div>
                  </div>

                  <!-- Formulario para añadir una actuación veterinaria al lote (solo Veterinaria) -->
                  <form id="add-batch-task-form" class="p-gutter-md rounded bg-light-surface-container-low/70 border border-light-outline-variant space-y-gutter-sm">
                    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[200px_minmax(0,1fr)_96px_80px] gap-gutter-sm items-end">
                      <div>
                        <label for="bt-type" class="block text-label-sm text-light-outline mb-1">Tipo de actuación *</label>
                        <select id="bt-type" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface">
                          <option value="Implantación de microchip">Implantación de microchip</option>
                          <option value="Generación de pasaporte">Generación de pasaporte</option>
                          <option value="Vacunación">Vacunación</option>
                          <option value="Desparasitación">Desparasitación</option>
                          <option value="Test rápido / Analítica">Test rápido / Analítica</option>
                          <option value="Servicio veterinario">Servicio veterinario</option>
                        </select>
                      </div>
                      <div>
                        <label for="bt-label" class="block text-label-sm text-light-outline mb-1">Concepto veterinario *</label>
                        <input id="bt-label" type="text" required value="" class="w-full h-9 px-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                      </div>
                      <div>
                        <label for="bt-pvp" class="block text-label-sm text-light-outline mb-1">PVP (€)</label>
                        <input id="bt-pvp" type="number" step="0.01" min="0" value="0.00" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-right" />
                      </div>
                      <div>
                        <label for="bt-iva" class="block text-label-sm text-light-outline mb-1">IVA</label>
                        <select id="bt-iva" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                          <option value="21">21%</option>
                          <option value="10">10%</option>
                          <option value="0">0%</option>
                        </select>
                      </div>
                    </div>

                    <!-- Servicio del catálogo (solo actividad Veterinaria) -->
                    <div id="bt-srv-fields" class="pt-1">
                      <label for="bt-srv-select" class="block text-label-sm text-light-outline mb-1">Servicio veterinario del catálogo (aplica la tarifa del pagador)</label>
                      <select id="bt-srv-select" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"></select>
                    </div>

                    <!-- Medicamento / Vacuna CIMAVet (Vacunación / Desparasitación) -->
                    <div id="bt-med-fields" hidden class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm pt-1">
                      <div>
                        <label for="bt-med-select" class="block text-label-sm text-light-outline mb-1">Vacuna / Medicamento CIMAVet</label>
                        <select id="bt-med-select" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"></select>
                      </div>
                      <div>
                        <label for="bt-common-lot" class="block text-label-sm text-light-outline mb-1">Lote común del fabricante</label>
                        <input id="bt-common-lot" type="text" value="" placeholder="Ej. NB-4821A" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm" />
                      </div>
                      <div>
                        <label for="bt-next-date" class="block text-label-sm text-light-outline mb-1">Próxima dosis recomendada</label>
                        <input id="bt-next-date" type="text" value="" placeholder="Ej. próxima revisión" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm" />
                      </div>
                    </div>

                    <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span id="bt-tariff-hint" class="text-label-sm text-light-outline">Solo servicios y actos veterinarios (serie Veterinaria).</span>
                      <button type="submit" id="add-batch-task-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                        <span class="material-symbols-outlined text-[18px]">add_task</span>
                        <span>Añadir al lote</span>
                      </button>
                    </div>
                  </form>

                  <!-- Lista de actuaciones añadidas al lote -->
                  <div id="batch-tasks-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden"></div>
                  <div id="batch-tasks-empty" hidden class="p-gutter-lg rounded border border-dashed border-light-outline-variant text-center text-body-sm text-light-outline">
                    Elige un protocolo rápido arriba o añade una actuación veterinaria para empezar el lote.
                  </div>
                </section>

                <!-- Bloque 3: Selección de mascotas + Lista editable con scroll vertical -->
                <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md">
                  <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm bg-light-surface-container-low/40 rounded-t-md">
                    <div class="flex items-center gap-gutter-sm">
                      <h2 class="font-headline text-headline-md text-light-on-surface">3. Selección de mascotas</h2>
                      <span id="selected-count-heading" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                    </div>
                    <div class="flex items-center gap-gutter-xs">
                      <button type="button" id="batch-quick-add-pet-btn" class="h-8 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1">
                        <span class="material-symbols-outlined text-[16px]">pets</span><span>+ Alta rápida mascota</span>
                      </button>
                      <button type="button" id="toggle-picker-btn" class="h-8 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center gap-1">
                        <span class="material-symbols-outlined text-[16px]">checklist</span><span id="toggle-picker-label">Ocultar selector</span>
                      </button>
                    </div>
                  </div>

                  <!-- Barra de escaneo / buscador con coincidencias en vivo -->
                  <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center gap-gutter-sm">
                    <form id="scan-add-form" class="flex-1 min-w-[260px] flex items-center gap-2 relative">
                      <div class="relative flex-1">
                        <div class="flex items-center gap-1.5 h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20">
                          <span class="material-symbols-outlined text-[18px] text-light-primary shrink-0">qr_code_scanner</span>
                          <input id="scan-pet-input" type="search" autocomplete="off" placeholder="Escanear microchip o escribir nombre de mascota..." class="min-w-0 flex-1 bg-transparent border-0 p-0 text-body-sm focus:ring-0 focus:outline-none" />
                        </div>
                        <div id="scan-suggestions" hidden class="absolute left-0 right-0 mt-1 max-h-56 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 divide-y divide-light-outline-variant shadow-lg"></div>
                      </div>
                      <button type="submit" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low shrink-0">Añadir a la lista</button>
                    </form>
                    <span id="scan-feedback" class="text-label-sm text-light-outline"></span>
                  </div>

                  <!-- Barra de filtros unificada (aplica al selector superior y a las mascotas ya seleccionadas) -->
                  <div id="batch-pet-filter-bar" class="px-gutter-xl py-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/35 flex flex-wrap items-center justify-between gap-gutter-xs">
                    <div class="flex flex-wrap items-center gap-gutter-xs flex-1 min-w-[240px]">
                      <div class="relative flex-1 min-w-[210px] max-w-sm">
                        <span class="material-symbols-outlined text-[16px] text-light-outline absolute left-2.5 top-2 pointer-events-none">filter_alt</span>
                        <input id="picker-search" type="search" placeholder="Filtrar selector y lista por nombre, chip o pasaporte..." class="w-full h-8 pl-8 pr-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                      </div>
                      <select id="picker-species" aria-label="Filtrar mascotas por especie" class="h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-label-sm">
                        <option value="all">Todas las especies</option>
                      </select>
                      <label class="inline-flex items-center gap-1.5 px-2 h-8 rounded bg-light-surface-container-lowest border border-light-outline-variant text-label-sm text-light-on-surface-variant cursor-pointer">
                        <input id="picker-no-chip" type="checkbox" class="rounded border-light-outline-variant text-light-primary focus:ring-light-primary" />
                        <span>Sin chip</span>
                      </label>
                      <label class="inline-flex items-center gap-1.5 px-2 h-8 rounded bg-light-surface-container-lowest border border-light-outline-variant text-label-sm text-light-on-surface-variant cursor-pointer">
                        <input id="picker-no-pass" type="checkbox" class="rounded border-light-outline-variant text-light-primary focus:ring-light-primary" />
                        <span>Sin pasaporte</span>
                      </label>
                    </div>
                    <button type="button" id="picker-clear-filters-btn" hidden class="h-8 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1 shrink-0">
                      <span class="material-symbols-outlined text-[15px]">filter_alt_off</span>
                      <span>Limpiar filtro</span>
                    </button>
                  </div>

                  <!-- Panel desplegable de selección múltiple de mascotas del cliente (paginado) -->
                  <div id="pet-picker-panel" class="px-gutter-xl py-gutter-md border-b border-light-outline-variant bg-light-surface-container-low/50 space-y-gutter-sm">
                    <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                      <span class="text-label-md text-light-on-surface-variant font-medium">Mascotas disponibles del cliente</span>
                      <div class="flex items-center gap-gutter-xs">
                        <button type="button" id="picker-select-all-btn" class="h-8 px-gutter-md rounded border border-light-primary text-label-sm text-light-primary hover:bg-light-secondary-container/40">Seleccionar página</button>
                        <button type="button" id="picker-add-checked-btn" class="h-8 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container">Añadir seleccionados</button>
                      </div>
                    </div>
                    <div id="picker-grid" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-1.5"></div>
                    <div id="picker-pagination" class="flex items-center justify-between text-label-sm text-light-outline pt-1"></div>
                  </div>

                  <!-- Aviso de filtro activo sobre las mascotas seleccionadas -->
                  <div id="batch-rows-filter-banner" hidden class="px-gutter-md py-1.5 bg-light-secondary-container/45 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2 text-label-sm text-light-on-secondary-container">
                    <span id="batch-rows-filter-text"></span>
                    <button type="button" id="batch-rows-clear-filter-btn" class="font-medium underline hover:opacity-80">Mostrar todas</button>
                  </div>

                  <!-- Lista editable de mascotas seleccionadas (con scroll vertical fluido para lotes grandes) -->
                  <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.2fr)_78px_minmax(0,1.4fr)_116px_32px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span>Mascota</span><span>Peso (kg)</span><span>Observación individual</span><span>Consulta</span><span></span>
                  </div>
                  <div id="batch-rows-list" class="divide-y divide-light-outline-variant max-h-[540px] overflow-y-auto"></div>
                  <div id="batch-empty" hidden class="p-section text-center text-body-sm text-light-outline">
                    Aún no hay mascotas en este lote. Usa el escáner rápido o marca mascotas en el selector superior.
                  </div>
                </section>
              </div>

              <!-- Columna derecha (340px): Resumen, Pagador, Organización en Facturación y Confirmación -->
              <aside class="space-y-gutter-lg">
                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                  <h2 class="font-headline text-title-md text-light-on-surface">Resumen del lote</h2>
                  <div class="space-y-1 text-body-sm">
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Cliente</span><span id="sum-client" class="font-medium text-right truncate">—</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Tipo visita</span><span id="sum-visit-type" class="text-right truncate">—</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Consultas a crear</span><span id="sum-count" class="font-mono font-semibold text-light-primary">0</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Actos / líneas</span><span id="sum-lines" class="font-mono">0</span></div>
                  </div>

                  <!-- Mini desglose de tareas incluidas -->
                  <div id="sum-tasks-breakdown" class="pt-gutter-sm border-t border-light-outline-variant space-y-1 text-label-md"></div>

                  <div id="sum-stock-warning" hidden class="p-gutter-sm rounded bg-status-waiting-bg text-status-waiting-fg text-label-md flex items-start gap-1.5">
                    <span class="material-symbols-outlined text-[16px] shrink-0 mt-0.5">inventory_2</span>
                    <span id="sum-stock-warning-text"></span>
                  </div>

                  <div id="sum-dup-warning" hidden class="p-gutter-sm rounded bg-status-cancelled-bg text-status-cancelled-fg text-label-md flex items-start gap-1.5">
                    <span class="material-symbols-outlined text-[16px] shrink-0 mt-0.5">error</span>
                    <span id="sum-dup-warning-text"></span>
                  </div>

                  <!-- Buscador de cliente pagador -->
                  <div class="pt-gutter-sm border-t border-light-outline-variant space-y-gutter-xs relative">
                    <label for="b-payer-search" class="block text-label-sm text-light-outline">Cliente pagador (puede diferir del propietario)</label>
                    <div class="flex items-center gap-1.5 h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant focus-within:bg-light-surface-container-lowest focus-within:border-light-primary">
                      <span class="material-symbols-outlined text-[15px] text-light-outline shrink-0">search</span>
                      <input id="b-payer-search" type="search" autocomplete="off" placeholder="Nombre, apellidos o DNI/CIF..." class="min-w-0 flex-1 bg-transparent border-0 p-0 text-body-sm focus:ring-0 focus:outline-none" />
                    </div>
                    <div id="b-payer-results" hidden class="absolute left-0 right-0 mt-1 max-h-44 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 divide-y divide-light-outline-variant shadow-lg"></div>
                    <p id="b-payer-diff-note" hidden class="text-label-sm text-status-waiting-fg">Pagador diferente al propietario de las mascotas</p>
                  </div>

                  <!-- Organización en Facturación (preseleccionada según modalidad del pagador) -->
                  <div class="space-y-1.5">
                    <label for="b-billing-dest" class="block text-label-sm text-light-outline">Organización en Facturación</label>
                    <select id="b-billing-dest" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                      <option value="per-visit-draft">1 borrador por consulta (ideal recapitulativa mensual)</option>
                      <option value="batch-draft">1 borrador conjunto para todo el lote</option>
                      <option value="batch-invoice">Emitir factura única del lote ahora</option>
                    </select>
                    <p id="b-billing-dest-hint" class="text-[11px] leading-[15px] text-light-outline"></p>
                  </div>

                  <!-- Totales multi-IVA -->
                  <div id="sum-totals-box" class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm"></div>

                  <div class="space-y-gutter-xs">
                    <button type="button" id="save-batch-draft-btn" class="w-full h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low flex items-center justify-center gap-1.5">
                      <span class="material-symbols-outlined text-[18px]">bookmark_add</span>
                      <span>Guardar lote en curso</span>
                    </button>
                    <button type="button" id="confirm-batch-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container flex items-center justify-center gap-1.5 disabled:opacity-45">
                      <span class="material-symbols-outlined text-[18px]">check_circle</span>
                      <span id="confirm-batch-label">Confirmar y registrar lote</span>
                    </button>
                  </div>

                  <div id="batch-result-box" hidden class="p-gutter-md rounded bg-status-confirmed-bg text-status-confirmed-fg space-y-gutter-sm text-body-sm">
                    <p id="batch-result-msg" class="font-medium"></p>
                    <div class="grid grid-cols-2 gap-1.5">
                      <button type="button" id="batch-res-pdf-btn" class="h-8 rounded bg-light-surface-container-lowest border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                        <span class="material-symbols-outlined text-[15px]">picture_as_pdf</span><span>Parte PDF</span>
                      </button>
                      <button type="button" id="batch-res-csv-btn" class="h-8 rounded bg-light-surface-container-lowest border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                        <span class="material-symbols-outlined text-[15px]">table_view</span><span>Parte CSV</span>
                      </button>
                    </div>
                    <div class="flex flex-col gap-1.5">
                      <a id="batch-go-invoice" href="../facturacion/Facturacion.html" class="h-8 rounded bg-light-surface-container-lowest border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                        <span class="material-symbols-outlined text-[16px]">receipt_long</span><span id="batch-go-invoice-label">Ver en Facturación</span>
                      </a>
                      <button type="button" id="batch-pay-now-btn" class="h-8 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center justify-center gap-1">
                        <span class="material-symbols-outlined text-[16px]">payments</span><span>Cobrar ahora</span>
                      </button>
                    </div>
                    <div id="batch-open-visits-links" hidden class="pt-1.5 border-t border-status-confirmed-fg/20 space-y-1"></div>
                  </div>
                </div>
              </aside>
            </div>
          </div>

          <!-- ==================== PESTAÑA 2: HISTORIAL DE LOTES ==================== -->
          <div id="panel-historial" role="tabpanel" aria-labelledby="tab-btn-historial" hidden>
            <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-gutter-xl items-start">
              <section class="min-w-0 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div class="p-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm bg-light-surface-container-low/40">
                  <div class="flex flex-wrap items-center gap-gutter-sm flex-1 min-w-[240px]">
                    <input id="hist-search" type="search" placeholder="Buscar por lote, cliente, profesional, mascota, chip o pasaporte..." class="h-9 flex-1 min-w-[200px] max-w-sm px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                    <select id="hist-status-filter" aria-label="Filtrar lotes por estado" class="h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                      <option value="all">Todos los estados</option>
                      <option value="in_progress">En curso</option>
                      <option value="confirmed">Confirmados</option>
                    </select>
                    <select id="hist-client-filter" aria-label="Filtrar lotes por cliente" class="h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                      <option value="all">Todos los clientes</option>
                    </select>
                    <select id="hist-vet-filter" aria-label="Filtrar lotes por profesional" class="h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                      <option value="all">Todos los profesionales</option>
                    </select>
                  </div>
                  <span id="hist-count-pill" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0 lotes</span>
                </div>

                <div class="hidden xl:grid xl:grid-cols-[106px_88px_minmax(0,1.4fr)_86px_124px_88px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                  <span>Lote</span><span>Fecha</span><span>Cliente y actuaciones</span><span class="text-center">Mascotas</span><span>Facturación</span><span class="text-right">Total</span>
                </div>
                <div id="hist-list" class="divide-y divide-light-outline-variant"></div>
                <div id="hist-empty" hidden class="p-section text-center text-body-sm text-light-outline">
                  No hay lotes registrados con los filtros actuales.
                </div>
              </section>

              <aside id="hist-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
            </div>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal nativo: Guardar protocolo rápido -->
    <dialog id="save-template-dialog" closedby="any" aria-labelledby="save-tpl-title" class="m-auto w-[min(460px,94vw)] rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface p-0 shadow-xl backdrop:bg-light-on-surface/40">
      <form id="save-template-form" class="p-gutter-xl space-y-gutter-md">
        <div class="flex items-center justify-between gap-2">
          <h1 id="save-tpl-title" class="font-headline text-headline-md text-light-on-surface">Guardar protocolo rápido</h1>
          <button type="button" id="close-tpl-dlg-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <p class="text-body-sm text-light-outline">Se guardarán las actuaciones veterinarias actuales y los textos clínicos comunes para reutilizarlos en 1 clic.</p>
        <div>
          <label for="tpl-name-input" class="block text-label-md text-light-on-surface mb-1">Nombre del protocolo *</label>
          <input id="tpl-name-input" type="text" required maxlength="70" autofocus placeholder="Ej. Identificación camada protectora" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
        </div>
        <div class="flex justify-end gap-gutter-sm pt-2 border-t border-light-outline-variant">
          <button type="button" id="cancel-tpl-dlg-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
          <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar protocolo</button>
        </div>
      </form>
    </dialog>

    <!-- Modal nativo: Confirmar eliminación de lote en curso -->
    <dialog id="delete-draft-dialog" closedby="any" aria-labelledby="delete-draft-title" class="m-auto w-[min(440px,94vw)] rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface p-gutter-xl shadow-xl backdrop:bg-light-on-surface/40">
      <h1 id="delete-draft-title" class="font-headline text-headline-md text-light-on-surface">Eliminar lote en curso</h1>
      <p id="delete-draft-text" class="mt-3 text-body-sm text-light-on-surface-variant"></p>
      <div class="flex justify-end gap-2 pt-4 mt-4 border-t border-light-outline-variant">
        <button type="button" id="delete-draft-cancel" autofocus class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-lg">Cancelar</button>
        <button type="button" id="delete-draft-confirm" class="h-9 px-gutter-lg rounded bg-status-cancelled-fg text-white text-label-lg">Eliminar lote</button>
      </div>
    </dialog>

    <!-- Modal nativo: Aviso de facturación recapitulativa mensual al emitir factura directa del lote -->
    <dialog id="batch-monthly-dialog" closedby="any" aria-labelledby="batch-monthly-title" class="m-auto w-[min(480px,94vw)] rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface p-gutter-xl shadow-xl backdrop:bg-light-on-surface/40">
      <h1 id="batch-monthly-title" class="font-headline text-headline-md text-light-on-surface">Facturación recapitulativa mensual</h1>
      <p id="batch-monthly-text" class="mt-3 text-body-sm text-light-on-surface-variant"></p>
      <label class="flex items-center gap-2 my-4 text-body-sm cursor-pointer">
        <input type="checkbox" id="batch-monthly-remember" class="rounded border-light-outline-variant text-light-primary" />
        <span>No volver a avisar para este cliente durante esta sesión.</span>
      </label>
      <div class="flex flex-wrap justify-end gap-2 pt-2 border-t border-light-outline-variant">
        <button type="button" id="batch-monthly-cancel" autofocus class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-lg">Cancelar</button>
        <button type="button" id="batch-monthly-switch-drafts" class="h-9 px-gutter-md rounded border border-light-primary text-label-lg text-light-primary hover:bg-light-secondary-container/40">Guardar como borradores</button>
        <button type="button" id="batch-monthly-confirm" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Emitir ahora</button>
      </div>
    </dialog>

${renderPetModalHtml()}
${renderCheckoutModalHtml()}
${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
${typeRuntime(false)}
${exportBatchReport.toString()}
      initShell();
      initPreviewModal();

      // Fallback light-dismiss para navegadores sin HTMLDialogElement.closedBy
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        const isOut = (e, d) => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
        document.querySelectorAll('dialog[closedby="any"]').forEach(d => {
          let downOut = false;
          d.addEventListener('pointerdown', e => { downOut = isOut(e, d); });
          d.addEventListener('pointerup', e => { if (downOut && isOut(e, d)) d.close(); });
        });
      }

      const PICKER_PAGE_SIZE = 6;
      const MONTHS_ES_SHORT = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
      function isoToEsShort(iso) {
        if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(String(iso || ''))) return String(iso || getTodayEsShort());
        const [y, m, d] = iso.split('-').map(Number);
        return String(d).padStart(2, '0') + ' ' + MONTHS_ES_SHORT[m - 1] + ' ' + y;
      }
      function todayIsoStr() {
        return getTodayIso();
      }
      function addMonthsEs(iso, monthsToAdd) {
        const base = /^\\d{4}-\\d{2}-\\d{2}$/.test(String(iso || '')) ? new Date(iso + 'T12:00:00') : new Date();
        base.setMonth(base.getMonth() + monthsToAdd);
        const y = base.getFullYear(), m = base.getMonth(), d = base.getDate();
        return String(d).padStart(2, '0') + ' ' + MONTHS_ES_SHORT[m] + ' ' + y;
      }

      const from = urlParams.get('from');
      const paramClientId = urlParams.get('clientId');
      const paramAptId = urlParams.get('appointmentId');
      const paramBatchId = urlParams.get('batchId');
      const paramTab = urlParams.get('tab');

      const backBtn = document.getElementById('batch-back-btn');
      const backLbl = document.getElementById('batch-back-label');
      if (from === 'cita') {
        backBtn.href = '../cita/Cita.html' + (paramAptId ? '?appointmentId=' + encodeURIComponent(paramAptId) : '');
        backLbl.textContent = 'Cita';
      } else if (from === 'clientes') {
        backBtn.href = '../clientes/Clientes.html' + (paramClientId ? '?clientId=' + encodeURIComponent(paramClientId) : '');
        backLbl.textContent = 'Clientes';
      } else if (from === 'consultas') {
        backBtn.href = '../consultas/Consultas.html';
        backLbl.textContent = 'Consultas';
      } else if (from === 'facturacion') {
        backBtn.href = '../facturacion/Facturacion.html';
        backLbl.textContent = 'Facturación';
      }

      const linkedApt = paramAptId ? state.appointments.find(a => a.id === paramAptId) : null;

      // Estado del lote actual (vacío por defecto salvo que se abra desde un cliente o cita concreta)
      let activeTab = (paramBatchId || paramTab === 'historial') ? 'historial' : 'nuevo';
      let batchClientId = paramClientId || linkedApt?.clientId || '';
      let batchPayerId = batchClientId;
      function getSelectedClient(id) {
        return id ? (state.clients.find(c => c.id === id) || null) : null;
      }
      let useShelterTariff = true;
      let billingDestUserTouched = false;
      let reasonUserTouched = false;
      let visitTypeUserTouched = false;
      // Each task: { id, type, srvId, label, pvp, iva, medId, commonLot, nextDate, discountPct, discountMode, discountReason, usedShelterPvp }
      let batchTasks = [];
      // Each pet row: { petId, weight, note, lots: { [tid]: lot }, newChip, passportNo, testResults: { [tid]: res }, skippedTaskIds: [], leaveOpen: false, existingVisitId }
      let batchRows = [];
      let pickerPage = 1;
      let pickerChecked = new Set();
      let lastConfirmedBatch = null;
      let lastConfirmedInvoice = null;
      let activeDraftId = null;
      let editingBatchId = null;
      let selectedHistId = paramBatchId || (state.batchHistory?.[0]?.id || null);
      let taskSeq = 1;

      const vetSel = document.getElementById('b-vet');
      const visitTypeSel = document.getElementById('b-visit-type');
      const dateInp = document.getElementById('b-date');
      const reasonInp = document.getElementById('b-reason');
      const examInp = document.getElementById('b-common-exam');
      const anamnesisInp = document.getElementById('b-common-anamnesis');
      const diagInp = document.getElementById('b-common-diagnosis');
      const rxInp = document.getElementById('b-common-rx');
      const billingDestSel = document.getElementById('b-billing-dest');
      const medSel = document.getElementById('bt-med-select');
      const srvSel = document.getElementById('bt-srv-select');

      dateInp.value = linkedApt?.date || todayIsoStr();
      vetSel.innerHTML = buildStaffOptionsHtml(getClinicalStaff(), linkedApt?.vet || '', { valueField: 'name', showRole: true, includeEmpty: true, emptyLabel: '— Seleccionar profesional —' });
      vetSel.value = linkedApt?.vet || '';
      catalog.options(visitTypeSel, linkedApt);

      function getVetServices() {
        return getActiveServices().filter(s => getServiceActivityId(s) === 'vet');
      }

      function getCurrentPayerTariff() {
        return getClientTariff(batchPayerId || batchClientId);
      }

      function isCurrentClientShelter() {
        return getCurrentPayerTariff().isSpecial;
      }

      function resolveServicePrice(srv) {
        if (!srv) return { pvp: 0, iva: 21, usedShelterPvp: false, tariffId: null, tariffName: null, catalogPvp: 0 };
        const tp = resolveClientItemPrice(batchPayerId || batchClientId, {
          kind: 'service',
          itemId: srv.id,
          area: resolveServiceArea(srv),
          catalogPvp: Number(srv.pvp || 0),
          ignoreTariff: !useShelterTariff,
        });
        return {
          pvp: tp.price,
          iva: Number(srv.iva ?? 21),
          usedShelterPvp: tp.applied,
          tariffId: tp.applied ? tp.tariffId : null,
          tariffName: tp.applied ? tp.tariffName : null,
          catalogPvp: tp.catalogPvp,
        };
      }

      function resolveMedPrice(med) {
        if (!med) return { pvp: 0, iva: 10, usedShelterPvp: false, tariffId: null, tariffName: null, catalogPvp: 0 };
        const tp = resolveClientItemPrice(batchPayerId || batchClientId, {
          kind: 'med',
          itemId: med.id,
          area: 'med',
          catalogPvp: Number(med.pvp || 0),
          ignoreTariff: !useShelterTariff,
        });
        return {
          pvp: tp.price,
          iva: Number(med.iva ?? 10),
          usedShelterPvp: tp.applied,
          tariffId: tp.applied ? tp.tariffId : null,
          tariffName: tp.applied ? tp.tariffName : null,
          catalogPvp: tp.catalogPvp,
        };
      }

      function populateCatalogSelects(taskType) {
        const t = taskType || document.getElementById('bt-type').value;
        const vetSrvs = getVetServices();
        srvSel.innerHTML = '<option value="">Concepto personalizado (sin catálogo)</option>' + vetSrvs.map(s => {
          const pr = resolveServicePrice(s);
          return \`<option value="\${s.id}">[\${escHtml(s.code)} · \${escHtml(s.type)}] \${escHtml(s.name)} · \${fmtEuro(pr.pvp)}\${pr.usedShelterPvp ? ' (' + escHtml(pr.tariffName) + ' · PVP ' + fmtEuro(s.pvp) + ')' : ''}</option>\`;
        }).join('');

        // Ordenar medicamentos priorizando vacunas para Vacunación y antiparasitarios para Desparasitación
        const meds = [...state.medications].sort((a, b) => {
          const score = m => {
            const sub = String(m.subtype || '') + ' ' + String(m.name || '');
            if (t === 'Vacunación') return /vacun/i.test(sub) ? 0 : 1;
            if (t === 'Desparasitación') return /antiparasit|desparasit|simparica|seresto|advantix/i.test(sub) ? 0 : 1;
            return 0;
          };
          return score(a) - score(b) || a.name.localeCompare(b.name, 'es');
        });
        medSel.innerHTML = meds.map(m => {
          const mp = resolveMedPrice(m);
          return \`<option value="\${m.id}" data-lot="\${escHtml(m.batch)}" data-pvp="\${mp.pvp}" data-catalog-pvp="\${m.pvp}" data-tariff-applied="\${mp.usedShelterPvp ? '1' : '0'}" data-tariff-id="\${escHtml(mp.tariffId || '')}" data-tariff-name="\${escHtml(mp.tariffName || '')}" data-iva="\${m.iva}">\${escHtml(m.name)} · \${fmtEuro(mp.pvp)} (Stock: \${m.stock} · Lote \${escHtml(m.batch)})\</option>\`;
        }).join('');
      }

      const TASK_PRESETS = {
        'Implantación de microchip': { srvId: 'srv7', fallbackLabel: 'Implantación de microchip + alta RIAC', pvp: 38.0, iva: 21, showMed: false, showSrv: true },
        'Generación de pasaporte': { srvId: 'srv8', fallbackLabel: 'Emisión de pasaporte europeo', pvp: 22.0, iva: 21, showMed: false, showSrv: true },
        'Vacunación': { srvId: 'srv5', fallbackLabel: 'Vacunación polivalente / trivalente', pvp: 42.0, iva: 21, medId: 'med16', nextMonths: 12, showMed: true, showSrv: true },
        'Desparasitación': { srvId: '', fallbackLabel: 'Desparasitación interna / externa', pvp: 18.9, iva: 10, medId: 'med10', nextMonths: 3, showMed: true, showSrv: false },
        'Test rápido / Analítica': { srvId: 'srv13', fallbackLabel: 'Test rápido serológico (Leishmania / FeLV-FIV)', pvp: 28.0, iva: 21, showMed: false, showSrv: true },
        'Servicio veterinario': { srvId: 'srv1', fallbackLabel: 'Consulta clínica general', pvp: 38.0, iva: 21, showMed: false, showSrv: true },
      };

      function taskBadgeClass(type) {
        if (type === 'Vacunación' || type === 'Desparasitación') return 'bg-light-secondary-container text-light-on-secondary-container';
        if (type === 'Implantación de microchip' || type === 'Generación de pasaporte') return 'bg-status-consulting-bg text-status-consulting-fg';
        if (type === 'Test rápido / Analítica') return 'bg-status-waiting-bg text-status-waiting-fg';
        return 'bg-light-surface-container text-light-on-surface-variant';
      }

      function applyServiceToTaskForm(srvId) {
        const srv = getVetServices().find(s => s.id === srvId);
        if (!srv) return false;
        const pr = resolveServicePrice(srv);
        const ivaSel = document.getElementById('bt-iva');
        if (ivaSel) ivaSel.innerHTML = renderIvaOptionsHtml(pr.iva, { scope: 'sales', short: true });
        document.getElementById('bt-label').value = srv.name;
        document.getElementById('bt-pvp').value = pr.pvp.toFixed(2);
        if (ivaSel) ivaSel.value = String(pr.iva);
        document.getElementById('bt-tariff-hint').textContent = pr.usedShelterPvp
          ? ('Tarifa «' + pr.tariffName + '» aplicada (' + fmtEuro(pr.pvp) + ' frente a ' + fmtEuro(srv.pvp) + ' PVP general).')
          : 'Solo servicios y actos veterinarios (serie Veterinaria).';
        return true;
      }

      function applyTaskFormPreset(type) {
        const p = TASK_PRESETS[type] || TASK_PRESETS['Implantación de microchip'];
        populateCatalogSelects(type);
        document.getElementById('bt-med-fields').hidden = !p.showMed;
        document.getElementById('bt-srv-fields').hidden = !p.showSrv;
        if (p.showSrv && p.srvId && getVetServices().some(s => s.id === p.srvId)) {
          srvSel.value = p.srvId;
          applyServiceToTaskForm(p.srvId);
        } else {
          srvSel.value = '';
          document.getElementById('bt-label').value = p.fallbackLabel;
          document.getElementById('bt-pvp').value = p.pvp.toFixed(2);
          document.getElementById('bt-iva').value = String(p.iva);
          document.getElementById('bt-tariff-hint').textContent = 'Solo servicios y actos veterinarios (serie Veterinaria).';
        }
        if (p.showMed) {
          if (p.medId && state.medications.some(m => m.id === p.medId)) medSel.value = p.medId;
          const opt = medSel.selectedOptions[0];
          if (opt) {
            document.getElementById('bt-common-lot').value = opt.dataset.lot || '';
            if (type === 'Desparasitación') {
              document.getElementById('bt-pvp').value = Number(opt.dataset.pvp || p.pvp).toFixed(2);
              document.getElementById('bt-iva').value = String(opt.dataset.iva || 10);
            }
          }
          document.getElementById('bt-next-date').value = addMonthsEs(dateInp.value, p.nextMonths || 12);
        }
      }

      document.getElementById('bt-type').addEventListener('change', (e) => applyTaskFormPreset(e.target.value));
      srvSel.addEventListener('change', () => {
        if (srvSel.value) applyServiceToTaskForm(srvSel.value);
      });
      medSel.addEventListener('change', () => {
        const opt = medSel.selectedOptions[0];
        if (!opt) return;
        if (opt.dataset.lot) document.getElementById('bt-common-lot').value = opt.dataset.lot;
        if (document.getElementById('bt-type').value === 'Desparasitación') {
          document.getElementById('bt-pvp').value = Number(opt.dataset.pvp || 0).toFixed(2);
          document.getElementById('bt-iva').value = String(opt.dataset.iva || 10);
        }
      });

      function syncAutoReasonAndVisitType() {
        if (!reasonUserTouched) {
          reasonInp.value = batchTasks.length ? batchTasks.map(t => t.label).join(' + ') : '';
        }
        if (!visitTypeUserTouched) {
          const isPrev = batchTasks.some(t => ['Vacunación', 'Desparasitación', 'Implantación de microchip', 'Generación de pasaporte'].includes(t.type));
          const suggested = catalog.batch(isPrev);
          if (suggested?.typeId && [...visitTypeSel.options].some(o => o.value === suggested.typeId)) {
            visitTypeSel.value = suggested.typeId;
          }
        }
      }

      reasonInp.addEventListener('input', () => { reasonUserTouched = reasonInp.value.trim().length > 0; });
      visitTypeSel.addEventListener('change', () => { visitTypeUserTouched = true; updateSummary(); });

      // Protocolos rápidos (1 clic)
      function renderTemplatesBar() {
        const bar = document.getElementById('batch-templates-bar');
        const list = state.batchTemplates || [];
        bar.innerHTML = list.map(tpl => \`<div class="inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-low/70 hover:border-light-primary transition-colors overflow-hidden">
          <button type="button" data-apply-tpl="\${escHtml(tpl.id)}" class="h-7 px-2.5 text-label-sm text-light-on-surface hover:text-light-primary inline-flex items-center gap-1">
            <span class="material-symbols-outlined text-[14px] text-light-primary">bolt</span>
            <span>\${escHtml(tpl.name)}</span>
          </button>
          \${tpl.builtin ? '' : \`<button type="button" data-del-tpl="\${escHtml(tpl.id)}" title="Eliminar protocolo" aria-label="Eliminar protocolo \${escHtml(tpl.name)}" class="h-7 w-6 border-l border-light-outline-variant text-light-outline hover:text-status-cancelled-fg hover:bg-status-cancelled-bg/50 inline-flex items-center justify-center"><span class="material-symbols-outlined text-[13px]">close</span></button>\`}
        </div>\`).join('');

        bar.querySelectorAll('[data-apply-tpl]').forEach(btn => {
          btn.addEventListener('click', () => {
            const tpl = (state.batchTemplates || []).find(x => x.id === btn.dataset.applyTpl);
            if (!tpl) return;
            batchTasks = [];
            (tpl.tasks || []).forEach(raw => {
              const srv = raw.srvId ? getVetServices().find(s => s.id === raw.srvId) : null;
              const med = raw.medId ? state.medications.find(m => m.id === raw.medId) : null;
              const pr = srv ? resolveServicePrice(srv) : (med && raw.type === 'Desparasitación' ? resolveMedPrice(med) : { pvp: Number(raw.pvp) || 0, iva: Number(raw.iva ?? 21), usedShelterPvp: false, tariffId: null, tariffName: null, catalogPvp: Number(raw.pvp) || 0 });
              batchTasks.push({
                id: 'bt-' + (taskSeq++),
                type: raw.type,
                srvId: raw.srvId || null,
                label: raw.label || srv?.name || raw.type,
                pvp: pr.pvp,
                iva: pr.iva,
                usedShelterPvp: pr.usedShelterPvp,
                tariffId: pr.tariffId,
                tariffName: pr.tariffName,
                catalogPvp: pr.catalogPvp,
                medId: med ? med.id : null,
                commonLot: med ? (med.batch || raw.commonLot || '') : (raw.commonLot || ''),
                nextDate: raw.nextDate || ((raw.type === 'Vacunación' || raw.type === 'Desparasitación') ? addMonthsEs(dateInp.value, raw.type === 'Desparasitación' ? 3 : 12) : ''),
                discountPct: Number(raw.discountPct) || 0,
                discountMode: raw.discountMode || '',
                discountReason: raw.discountReason || '',
              });
            });
            if (tpl.commonExam) examInp.value = tpl.commonExam;
            if (tpl.commonDiagnosis !== undefined) diagInp.value = tpl.commonDiagnosis || '';
            if (tpl.commonAnamnesis !== undefined) anamnesisInp.value = tpl.commonAnamnesis || '';
            if (tpl.commonRx !== undefined) rxInp.value = tpl.commonRx || '';
            reasonUserTouched = false;
            visitTypeUserTouched = false;
            syncAutoReasonAndVisitType();
            batchRows.forEach(ensureRowFieldsForTasks);
            renderBatchTasks();
            renderBatchTable();
            window.showGlobalToast?.('Protocolo aplicado: ' + tpl.name);
          });
        });

        bar.querySelectorAll('[data-del-tpl]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.batchTemplates = (state.batchTemplates || []).filter(x => x.id !== btn.dataset.delTpl);
            saveState(state);
            renderTemplatesBar();
          });
        });
      }

      const tplDlg = document.getElementById('save-template-dialog');
      document.getElementById('open-save-tpl-btn').addEventListener('click', () => {
        if (!batchTasks.length) return;
        document.getElementById('tpl-name-input').value = batchTasks.map(t => t.type.split(' ')[0]).join(' + ');
        tplDlg.showModal();
      });
      document.getElementById('close-tpl-dlg-btn').addEventListener('click', () => tplDlg.close());
      document.getElementById('cancel-tpl-dlg-btn').addEventListener('click', () => tplDlg.close());
      document.getElementById('save-template-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('tpl-name-input').value.trim();
        if (!name || !batchTasks.length) return;
        state.batchTemplates = state.batchTemplates || [];
        state.batchTemplates.push({
          id: 'tpl-' + Date.now(),
          name,
          builtin: false,
          commonExam: examInp.value.trim(),
          commonDiagnosis: diagInp.value.trim(),
          commonAnamnesis: anamnesisInp.value.trim(),
          commonRx: rxInp.value.trim(),
          tasks: batchTasks.map(t => ({
            type: t.type, srvId: t.srvId || null, label: t.label, pvp: t.pvp, iva: t.iva,
            medId: t.medId || null, commonLot: t.commonLot || '', nextDate: t.nextDate || '',
            discountPct: t.discountPct || 0, discountMode: t.discountMode || '', discountReason: t.discountReason || '',
          })),
        });
        saveState(state);
        tplDlg.close();
        renderTemplatesBar();
        window.showGlobalToast?.('Protocolo guardado: ' + name);
      });

      function refreshTariffsForClient() {
        const pt = getCurrentPayerTariff();
        const toggleBtn = document.getElementById('toggle-shelter-tariff-btn');
        if (pt.isSpecial) {
          toggleBtn.hidden = false;
          toggleBtn.textContent = useShelterTariff ? 'Cambiar a tarifa general' : ('Aplicar ' + pt.tariff.name);
        } else {
          toggleBtn.hidden = true;
        }
        batchTasks.forEach(t => {
          if (t.srvId) {
            const srv = getVetServices().find(s => s.id === t.srvId);
            if (!srv) return;
            const pr = resolveServicePrice(srv);
            t.pvp = pr.pvp;
            t.usedShelterPvp = pr.usedShelterPvp;
            t.tariffId = pr.tariffId;
            t.tariffName = pr.tariffName;
            t.catalogPvp = pr.catalogPvp;
          } else if (t.medId && t.type === 'Desparasitación') {
            const med = state.medications.find(m => m.id === t.medId);
            if (!med) return;
            const pr = resolveMedPrice(med);
            t.pvp = pr.pvp;
            t.usedShelterPvp = pr.usedShelterPvp;
            t.tariffId = pr.tariffId;
            t.tariffName = pr.tariffName;
            t.catalogPvp = pr.catalogPvp;
          }
        });
        populateCatalogSelects();
        if (srvSel.value) applyServiceToTaskForm(srvSel.value);
        else if (document.getElementById('bt-type').value === 'Desparasitación' && medSel.selectedOptions[0]) {
          document.getElementById('bt-pvp').value = Number(medSel.selectedOptions[0].dataset.pvp || 0).toFixed(2);
        }
        renderBatchTasks();
        updateSummary();
      }

      document.getElementById('toggle-shelter-tariff-btn').addEventListener('click', () => {
        useShelterTariff = !useShelterTariff;
        syncClientAndPayerInputs();
        refreshTariffsForClient();
      });

      function ensureRowFieldsForTasks(row) {
        row.lots = row.lots || {};
        row.testResults = row.testResults || {};
        row.skippedTaskIds = Array.isArray(row.skippedTaskIds) ? row.skippedTaskIds : [];
        batchTasks.forEach(t => {
          if ((t.type === 'Vacunación' || t.type === 'Desparasitación') && row.lots[t.id] === undefined) {
            row.lots[t.id] = t.commonLot || '';
          }
          if (t.type === 'Test rápido / Analítica' && row.testResults[t.id] === undefined) {
            row.testResults[t.id] = 'Negativo';
          }
        });
      }

      function getActiveTasksForRow(row) {
        const skip = new Set(row.skippedTaskIds || []);
        return batchTasks.filter(t => !skip.has(t.id));
      }

      function addTaskToBatch(taskObj) {
        const srv = taskObj.srvId ? getVetServices().find(s => s.id === taskObj.srvId) : null;
        const ivaRaw = Number(taskObj.iva);
        const t = {
          id: taskObj.id || ('bt-' + (taskSeq++)),
          type: taskObj.type,
          srvId: taskObj.srvId || null,
          label: (taskObj.label || srv?.name || taskObj.type).trim(),
          pvp: Math.max(0, Number(taskObj.pvp) || 0),
          iva: [0, 10, 21].includes(ivaRaw) ? ivaRaw : 21,
          usedShelterPvp: Boolean(taskObj.usedShelterPvp),
          tariffId: taskObj.tariffId || null,
          tariffName: taskObj.tariffName || null,
          catalogPvp: taskObj.catalogPvp != null ? Number(taskObj.catalogPvp) : null,
          medId: taskObj.medId || null,
          commonLot: taskObj.commonLot || '',
          nextDate: taskObj.nextDate || '',
          discountPct: Number(taskObj.discountPct) || 0,
          discountMode: taskObj.discountMode || '',
          discountReason: taskObj.discountReason || '',
        };
        batchTasks.push(t);
        syncAutoReasonAndVisitType();
        batchRows.forEach(ensureRowFieldsForTasks);
        renderBatchTasks();
        renderBatchTable();
      }

      document.getElementById('add-batch-task-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const type = document.getElementById('bt-type').value;
        const isMed = type === 'Vacunación' || type === 'Desparasitación';
        const selectedSrvId = !document.getElementById('bt-srv-fields').hidden ? (srvSel.value || null) : null;
        const srv = selectedSrvId ? getVetServices().find(s => s.id === selectedSrvId) : null;
        const enteredPvp = parseFloat(document.getElementById('bt-pvp').value) || 0;
        let tpMeta = { usedShelterPvp: false, tariffId: null, tariffName: null, catalogPvp: null };
        if (srv) {
          const pr = resolveServicePrice(srv);
          if (pr.usedShelterPvp && Math.abs(enteredPvp - pr.pvp) < 0.01) tpMeta = pr;
        } else if (isMed && type === 'Desparasitación') {
          const medObj = state.medications.find(m => m.id === medSel.value);
          if (medObj) {
            const pr = resolveMedPrice(medObj);
            if (pr.usedShelterPvp && Math.abs(enteredPvp - pr.pvp) < 0.01) tpMeta = pr;
          }
        }
        const label = document.getElementById('bt-label').value.trim() || type;
        addTaskToBatch({
          type,
          srvId: selectedSrvId,
          label,
          pvp: enteredPvp,
          iva: Number(document.getElementById('bt-iva').value),
          usedShelterPvp: tpMeta.usedShelterPvp,
          tariffId: tpMeta.tariffId,
          tariffName: tpMeta.tariffName,
          catalogPvp: tpMeta.catalogPvp,
          medId: isMed ? medSel.value : null,
          commonLot: isMed ? document.getElementById('bt-common-lot').value.trim() : '',
          nextDate: isMed ? document.getElementById('bt-next-date').value.trim() : '',
        });
        window.showGlobalToast?.('Actuación añadida al lote: ' + label);
      });

      function renderBatchTasks() {
        const listEl = document.getElementById('batch-tasks-list');
        const emptyEl = document.getElementById('batch-tasks-empty');
        document.getElementById('batch-tasks-count-pill').textContent = batchTasks.length + (batchTasks.length === 1 ? ' actuación' : ' actuaciones');
        document.getElementById('open-save-tpl-btn').disabled = !batchTasks.length;
        const gSlot = document.getElementById('batch-global-disc-slot');
        if (gSlot) {
          const gItems = batchTasks.map(t => ({ qty: 1, unitPrice: t.pvp, iva: t.iva, discountPct: t.discountPct, discountReason: t.discountReason }));
          gSlot.innerHTML = batchTasks.length ? renderGlobalDiscountBtnHtml('id="batch-global-disc-btn"', gItems, false, 'Descuento global') : '';
          document.getElementById('batch-global-disc-btn')?.addEventListener('click', () => {
            if (!batchTasks.length) return;
            openGlobalDiscountModal({
              title: 'Descuento global del lote',
              subtitle: batchTasks.length + (batchTasks.length === 1 ? ' actuación' : ' actuaciones') + ' por mascota · Tarifa ' + fmtEuro(calcInvoiceBreakdown(gItems).grossTotal),
              items: gItems,
              onApply(res) {
                batchTasks.forEach(t => {
                  t.discountPct = res.discountPct;
                  t.discountMode = res.discountMode;
                  t.discountReason = res.discountReason;
                });
                renderBatchTasks();
                updateSummary();
              },
            });
          });
        }
        if (!batchTasks.length) {
          listEl.innerHTML = '';
          listEl.hidden = true;
          emptyEl.hidden = false;
          updateSummary();
          return;
        }
        listEl.hidden = false;
        emptyEl.hidden = true;
        listEl.innerHTML = batchTasks.map((t, idx) => {
          const med = t.medId ? state.medications.find(m => m.id === t.medId) : null;
          const p = calcLinePricing({ qty: 1, unitPrice: t.pvp, iva: t.iva, discountPct: t.discountPct, discountMode: t.discountMode, discountReason: t.discountReason });
          const metaParts = [];
          if (t.usedShelterPvp) metaParts.push('Tarifa: ' + (t.tariffName || 'Especial'));
          if (med) metaParts.push(med.name + (t.commonLot ? ' · Lote ' + t.commonLot : '') + (t.nextDate ? ' · Próx. ' + t.nextDate : ''));
          else if (t.type === 'Implantación de microchip') metaParts.push('Solicita Nº microchip por mascota');
          else if (t.type === 'Generación de pasaporte') metaParts.push('Solicita Nº pasaporte por mascota');
          else if (t.type === 'Test rápido / Analítica') metaParts.push('Registra resultado en Pruebas de cada consulta');
          else metaParts.push('Servicio veterinario');
          const discBadge = p.hasDiscount
            ? \`<span class="px-1.5 py-0 rounded-sm bg-status-confirmed-bg text-status-confirmed-fg font-mono text-[11px] font-semibold">\${p.discountPct >= 100 ? 'Gratis' : ('−' + fmtDiscountPct(p.discountPct))}</span>\`
            : '';
          return \`<div class="px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm bg-light-surface-container-lowest hover:bg-light-surface-container-low/50">
            <div class="flex items-center gap-gutter-sm min-w-0 flex-1">
              <span class="px-2 py-0.5 rounded-sm text-label-sm font-medium shrink-0 \${taskBadgeClass(t.type)}">\${escHtml(t.type)}</span>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 min-w-0">
                  <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(t.label)}</p>
                  \${discBadge}
                </div>
                <p class="text-label-sm text-light-outline truncate">\${escHtml(metaParts.join(' · '))}</p>
              </div>
            </div>
            <div class="flex items-center gap-gutter-xs shrink-0">
              <label class="inline-flex items-center gap-1 text-label-sm text-light-outline">
                <span>PVP</span>
                <input type="number" step="0.01" min="0" data-bt-pvp="\${idx}" value="\${t.pvp.toFixed(2)}" class="bt-inline-pvp w-20 h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" />
                <span>€</span>
              </label>
              <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container font-mono text-label-sm text-light-on-surface-variant">IVA \${t.iva}%</span>
              \${renderDiscountBtnHtml('data-bt-disc="' + idx + '"', p, false)}
              <button type="button" data-rm-task="\${idx}" title="Quitar actuación del lote" class="w-7 h-7 rounded text-light-outline hover:text-status-cancelled-fg hover:bg-status-cancelled-bg flex items-center justify-center">
                <span class="material-symbols-outlined text-[16px]">delete</span>
              </button>
            </div>
          </div>\`;
        }).join('');

        listEl.querySelectorAll('.bt-inline-pvp').forEach(inp => {
          inp.addEventListener('input', () => {
            const idx = Number(inp.dataset.btPvp);
            batchTasks[idx].pvp = Math.max(0, parseFloat(inp.value) || 0);
            batchTasks[idx].usedShelterPvp = false;
            batchTasks[idx].tariffId = null;
            batchTasks[idx].tariffName = null;
            batchTasks[idx].catalogPvp = null;
            updateSummary();
          });
        });
        listEl.querySelectorAll('[data-bt-disc]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.btDisc);
            const t = batchTasks[idx];
            if (!t) return;
            openLineDiscountModal({
              item: { name: t.label, qty: 1, unitPrice: t.pvp, iva: t.iva, discountPct: t.discountPct, discountMode: t.discountMode, discountReason: t.discountReason },
              onApply(res) {
                t.discountPct = res.discountPct;
                t.discountMode = res.discountMode;
                t.discountReason = res.discountReason;
                renderBatchTasks();
                updateSummary();
              },
            });
          });
        });
        listEl.querySelectorAll('[data-rm-task]').forEach(btn => {
          btn.addEventListener('click', () => {
            const removed = batchTasks.splice(Number(btn.dataset.rmTask), 1)[0];
            if (removed) {
              batchRows.forEach(r => { r.skippedTaskIds = (r.skippedTaskIds || []).filter(id => id !== removed.id); });
            }
            syncAutoReasonAndVisitType();
            renderBatchTasks();
            renderBatchTable();
          });
        });
      }

      // Buscador alfabético reutilizable de cliente / pagador
      function bindClientAutocomplete(inputEl, resultsEl, getSelectedId, onSelect) {
        function renderList(q) {
          const term = (q || '').trim().toLowerCase();
          const sorted = [...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es'));
          const hits = (term ? sorted.filter(c => c.name.toLowerCase().includes(term) || (c.dni || '').toLowerCase().includes(term)) : sorted).slice(0, 8);
          if (!hits.length) {
            resultsEl.innerHTML = '<div class="px-2 py-2 text-label-sm text-light-outline">Sin coincidencias por nombre o documento.</div>';
            resultsEl.hidden = false;
            return;
          }
          resultsEl.innerHTML = hits.map(c => {
            const cnt = state.pets.filter(p => p.clientId === c.id).length;
            return \`<button type="button" data-cid="\${c.id}" class="ac-opt w-full text-left px-2.5 py-1.5 hover:bg-light-surface-container-low flex items-center justify-between gap-2 \${c.id === getSelectedId() ? 'bg-light-secondary-container/40' : ''}">
              <div class="min-w-0"><p class="text-body-sm font-medium truncate">\${escHtml(c.name)}</p><p class="text-label-sm font-mono text-light-outline">\${escHtml(c.dni)}\${c.monthlyRecapBilling ? ' · Mensual' : ''}</p></div>
              <span class="font-mono text-[11px] text-light-outline shrink-0">\${cnt} masc.</span>
            </button>\`;
          }).join('');
          resultsEl.hidden = false;
          resultsEl.querySelectorAll('.ac-opt').forEach(b => {
            b.addEventListener('click', () => {
              resultsEl.hidden = true;
              onSelect(b.dataset.cid);
            });
          });
        }
        inputEl.addEventListener('focus', () => { inputEl.select(); renderList(''); });
        inputEl.addEventListener('input', () => renderList(inputEl.value));
        document.addEventListener('click', (e) => {
          if (!resultsEl.hidden && !resultsEl.contains(e.target) && e.target !== inputEl) {
            resultsEl.hidden = true;
            const curCli = getSelectedClient(getSelectedId());
            inputEl.value = curCli ? curCli.name : '';
          }
        });
      }

      const bClientInput = document.getElementById('b-client-search');
      const bPayerInput = document.getElementById('b-payer-search');

      function updateRecommendedBillingDest() {
        if (editingBatchId || billingDestUserTouched) return;
        const payer = getSelectedClient(batchPayerId);
        billingDestSel.value = payer?.monthlyRecapBilling ? 'per-visit-draft' : 'batch-draft';
      }

      function updateBillingDestHint() {
        const payer = getSelectedClient(batchPayerId);
        const dest = billingDestSel.value;
        const hintEl = document.getElementById('b-billing-dest-hint');
        const series = drafts.seriesPrefix(state, { activityId: 'vet', docKind: 'ordinary', dateIso: dateInp.value });
        if (dest === 'per-visit-draft') {
          hintEl.textContent = payer?.monthlyRecapBilling
            ? 'Recomendado para este pagador: cada consulta genera su borrador editable para agrupar en la Recapitulativa mensual.'
            : 'Cada mascota genera su propia consulta y borrador individual editable en Consultas y Facturación.';
        } else if (dest === 'batch-draft') {
          hintEl.textContent = 'Crea 1 borrador conjunto del lote (serie ' + series + ') emitable y cobrable en bloque desde Facturación.';
        } else {
          hintEl.textContent = 'Emite directamente la factura ' + series + '-XXXX con las consultas finalizadas del lote.' + (payer?.monthlyRecapBilling ? ' Se pedirá confirmación por tener facturación mensual.' : '');
        }
      }

      billingDestSel.addEventListener('change', () => {
        billingDestUserTouched = true;
        updateBillingDestHint();
        updateSummary();
      });

      function syncClientAndPayerInputs() {
        const cli = getSelectedClient(batchClientId);
        const payer = getSelectedClient(batchPayerId);
        bClientInput.value = cli ? cli.name : '';
        bPayerInput.value = payer ? payer.name : '';
        document.getElementById('b-payer-diff-note').hidden = !(batchClientId && batchPayerId && batchClientId !== batchPayerId);
        const pt = getCurrentPayerTariff();
        const shPill = document.getElementById('batch-shelter-pill');
        shPill.hidden = !(pt.isSpecial && useShelterTariff);
        if (pt.isSpecial && useShelterTariff) shPill.textContent = 'Tarifa: ' + pt.tariff.name;
        document.getElementById('batch-monthly-pill').hidden = !(payer && payer.monthlyRecapBilling);
        const totalPets = batchClientId ? state.pets.filter(p => p.clientId === batchClientId).length : 0;
        document.getElementById('batch-client-pets-pill').textContent = cli ? (totalPets + (totalPets === 1 ? ' mascota' : ' mascotas')) : 'Sin cliente';
        updateRecommendedBillingDest();
        updateBillingDestHint();
      }

      bindClientAutocomplete(bClientInput, document.getElementById('b-client-results'), () => batchClientId, (cid) => {
        batchClientId = cid;
        batchPayerId = cid;
        useShelterTariff = true;
        billingDestUserTouched = false;
        batchRows = [];
        pickerChecked.clear();
        pickerPage = 1;
        syncClientAndPayerInputs();
        refreshTariffsForClient();
        renderPicker();
        renderBatchTable();
      });

      bindClientAutocomplete(bPayerInput, document.getElementById('b-payer-results'), () => batchPayerId, (cid) => {
        batchPayerId = cid;
        useShelterTariff = true;
        billingDestUserTouched = false;
        syncClientAndPayerInputs();
        refreshTariffsForClient();
        updateSummary();
      });

      function addPetToBatch(pet) {
        if (!pet || batchRows.some(r => r.petId === pet.id)) return false;
        const row = {
          petId: pet.id,
          weight: pet.weight ? String(pet.weight).replace('.', ',') : '',
          lots: {},
          newChip: pet.chip && pet.chip !== 'Pendiente' ? pet.chip : '',
          passportNo: pet.passport || '',
          testResults: {},
          skippedTaskIds: [],
          leaveOpen: false,
          note: '',
        };
        ensureRowFieldsForTasks(row);
        batchRows.push(row);
        return true;
      }

      // Filtro unificado (aplica tanto al selector de mascotas del cliente como a la lista seleccionada)
      function getPetFilterState() {
        return {
          q: document.getElementById('picker-search').value.trim().toLowerCase(),
          sp: document.getElementById('picker-species').value,
          noChip: document.getElementById('picker-no-chip').checked,
          noPass: document.getElementById('picker-no-pass').checked,
        };
      }

      function hasActivePetFilter(f) {
        const st = f || getPetFilterState();
        return Boolean(st.q || st.sp !== 'all' || st.noChip || st.noPass);
      }

      function clearPetFilters() {
        document.getElementById('picker-search').value = '';
        document.getElementById('picker-species').value = 'all';
        document.getElementById('picker-no-chip').checked = false;
        document.getElementById('picker-no-pass').checked = false;
        pickerPage = 1;
        renderPicker();
        renderBatchTable();
      }

      function getPickerPets() {
        if (!batchClientId) return [];
        const { q, sp, noChip, noPass } = getPetFilterState();
        return state.pets
          .filter(p => p.clientId === batchClientId && p.status !== 'Baja')
          .filter(p => sp === 'all' || p.species === sp)
          .filter(p => !noChip || !p.chip || p.chip === 'Pendiente')
          .filter(p => !noPass || !p.passport)
          .filter(p => !q || p.name.toLowerCase().includes(q) || (p.breed || '').toLowerCase().includes(q) || (p.chip || '').toLowerCase().includes(q) || (p.passport || '').toLowerCase().includes(q))
          .sort((a, b) => a.name.localeCompare(b.name, 'es'));
      }

      function rowMatchesPetFilter(r, pet, f) {
        if (!pet) return false;
        if (f.sp !== 'all' && pet.species !== f.sp) return false;
        const effChip = String(r.newChip || pet.chip || '').trim();
        const effPass = String(r.passportNo || pet.passport || '').trim();
        if (f.noChip && effChip && effChip !== 'Pendiente') return false;
        if (f.noPass && effPass) return false;
        if (f.q) {
          const hay = [pet.name, pet.breed, pet.species, pet.chip, pet.passport, r.newChip, r.passportNo, r.note].join(' ').toLowerCase();
          if (!hay.includes(f.q)) return false;
        }
        return true;
      }

      function syncFilterClearUi() {
        document.getElementById('picker-clear-filters-btn').hidden = !hasActivePetFilter();
      }

      function renderPicker() {
        const pets = getPickerPets();
        const totalPages = Math.max(1, Math.ceil(pets.length / PICKER_PAGE_SIZE));
        if (pickerPage > totalPages) pickerPage = totalPages;
        const slice = pets.slice((pickerPage - 1) * PICKER_PAGE_SIZE, pickerPage * PICKER_PAGE_SIZE);
        const inBatch = new Set(batchRows.map(r => r.petId));

        const grid = document.getElementById('picker-grid');
        if (!batchClientId) {
          grid.innerHTML = '<p class="col-span-full text-label-md text-light-outline py-2">Selecciona primero un cliente o entidad en el paso 1 para ver y elegir sus mascotas.</p>';
          document.getElementById('picker-pagination').innerHTML = '<span class="font-mono">Mostrando 0–0 de 0 mascotas</span><div></div>';
          return;
        }
        grid.innerHTML = slice.length ? slice.map(p => {
          const added = inBatch.has(p.id);
          const checked = added || pickerChecked.has(p.id);
          return \`<label class="flex items-center gap-2 p-2 rounded border \${added ? 'border-light-primary bg-light-secondary-container/35' : 'border-light-outline-variant bg-light-surface-container-lowest'} cursor-pointer text-body-sm">
            <input type="checkbox" data-pick-id="\${p.id}" \${checked ? 'checked' : ''} \${added ? 'disabled' : ''} class="pick-chk rounded border-light-outline-variant text-light-primary focus:ring-light-primary shrink-0" />
            <div class="min-w-0 flex-1">
              <p class="font-medium text-light-on-surface truncate">\${escHtml(p.name)} <span class="text-label-sm font-normal text-light-outline">· \${escHtml(p.species)}</span></p>
              <p class="text-[11px] font-mono text-light-outline truncate">\${escHtml(p.chip || 'Sin chip')}\${p.passport ? ' · ' + escHtml(p.passport) : ''}</p>
            </div>
            \${added ? '<span class="px-1.5 py-0.5 rounded-sm bg-status-confirmed-bg text-status-confirmed-fg text-[10px] font-semibold shrink-0">En lote</span>' : ''}
          </label>\`;
        }).join('') : '<p class="col-span-full text-label-md text-light-outline py-2">Sin mascotas coincidentes con estos filtros.</p>';

        grid.querySelectorAll('.pick-chk').forEach(chk => {
          chk.addEventListener('change', () => {
            if (chk.checked) pickerChecked.add(chk.dataset.pickId);
            else pickerChecked.delete(chk.dataset.pickId);
          });
        });

        const start = pets.length ? (pickerPage - 1) * PICKER_PAGE_SIZE + 1 : 0;
        const end = Math.min(pets.length, pickerPage * PICKER_PAGE_SIZE);
        document.getElementById('picker-pagination').innerHTML = \`
          <span class="font-mono">Mostrando \${start}–\${end} de \${pets.length} mascotas activas del cliente</span>
          <div class="flex items-center gap-1">
            <button type="button" id="pk-prev" \${pickerPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Anterior</button>
            <span class="font-mono px-1.5">\${pickerPage}/\${totalPages}</span>
            <button type="button" id="pk-next" \${pickerPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Siguiente</button>
          </div>
        \`;
        document.getElementById('pk-prev')?.addEventListener('click', () => { if (pickerPage > 1) { pickerPage--; renderPicker(); } });
        document.getElementById('pk-next')?.addEventListener('click', () => { if (pickerPage < totalPages) { pickerPage++; renderPicker(); } });
      }

      function onPetFilterChanged() {
        pickerPage = 1;
        syncFilterClearUi();
        renderPicker();
        renderBatchTable();
      }
      document.getElementById('picker-search').addEventListener('input', onPetFilterChanged);
      document.getElementById('picker-species').addEventListener('change', onPetFilterChanged);
      document.getElementById('picker-no-chip').addEventListener('change', onPetFilterChanged);
      document.getElementById('picker-no-pass').addEventListener('change', onPetFilterChanged);
      document.getElementById('picker-clear-filters-btn').addEventListener('click', clearPetFilters);
      document.getElementById('batch-rows-clear-filter-btn').addEventListener('click', clearPetFilters);

      document.getElementById('picker-add-checked-btn').addEventListener('click', () => {
        pickerChecked.forEach(pid => addPetToBatch(getPetById(pid)));
        pickerChecked.clear();
        renderPicker();
        renderBatchTable();
      });

      document.getElementById('picker-select-all-btn').addEventListener('click', () => {
        const pets = getPickerPets();
        const slice = pets.slice((pickerPage - 1) * PICKER_PAGE_SIZE, pickerPage * PICKER_PAGE_SIZE);
        const inBatch = new Set(batchRows.map(r => r.petId));
        const selectable = slice.filter(p => !inBatch.has(p.id));
        const allChecked = selectable.length > 0 && selectable.every(p => pickerChecked.has(p.id));
        selectable.forEach(p => {
          if (allChecked) pickerChecked.delete(p.id);
          else pickerChecked.add(p.id);
        });
        renderPicker();
      });

      document.getElementById('toggle-picker-btn').addEventListener('click', () => {
        const panel = document.getElementById('pet-picker-panel');
        panel.hidden = !panel.hidden;
        document.getElementById('toggle-picker-label').textContent = panel.hidden ? 'Mostrar selector' : 'Ocultar selector';
      });

      // Buscador / escáner con sugerencias en vivo
      const scanInput = document.getElementById('scan-pet-input');
      const scanSuggestions = document.getElementById('scan-suggestions');
      const scanFeedback = document.getElementById('scan-feedback');

      function getScanMatches(rawQuery) {
        const q = (rawQuery || '').trim().toLowerCase();
        if (!q) return [];
        return state.pets
          .filter(p => p.clientId === batchClientId && p.status !== 'Baja')
          .filter(p => (p.chip || '').toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || (p.breed || '').toLowerCase().includes(q))
          .sort((a, b) => {
            const aExact = (a.chip || '').toLowerCase() === q || a.name.toLowerCase() === q ? 0 : 1;
            const bExact = (b.chip || '').toLowerCase() === q || b.name.toLowerCase() === q ? 0 : 1;
            return aExact - bExact || a.name.localeCompare(b.name, 'es');
          })
          .slice(0, 8);
      }

      function commitPetFromScan(pet) {
        if (!pet) return;
        if (addPetToBatch(pet)) {
          scanFeedback.textContent = 'Añadida: ' + pet.name + ' (' + (pet.chip || 'Sin chip') + ')';
          scanFeedback.className = 'text-label-sm text-status-confirmed-fg';
          renderPicker();
          renderBatchTable();
        } else {
          scanFeedback.textContent = pet.name + ' ya estaba en la lista.';
          scanFeedback.className = 'text-label-sm text-status-waiting-fg';
        }
        scanInput.value = '';
        scanSuggestions.hidden = true;
        scanInput.focus();
      }

      function renderScanSuggestions() {
        const q = scanInput.value.trim();
        if (!q) { scanSuggestions.hidden = true; return; }
        const hits = getScanMatches(q);
        const inBatch = new Set(batchRows.map(r => r.petId));
        if (!hits.length) {
          scanSuggestions.innerHTML = '<div class="px-gutter-md py-gutter-sm text-label-md text-light-outline">Sin mascotas activas del cliente coincidentes con "' + escHtml(q) + '".</div>';
          scanSuggestions.hidden = false;
          return;
        }
        scanSuggestions.innerHTML = hits.map(p => {
          const added = inBatch.has(p.id);
          return \`<button type="button" data-scan-pet="\${p.id}" class="scan-opt w-full text-left px-gutter-md py-gutter-sm hover:bg-light-surface-container-low flex items-center justify-between gap-2 \${added ? 'opacity-65' : ''}">
            <div class="min-w-0">
              <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(p.name)} <span class="text-label-sm font-normal text-light-outline">· \${escHtml(p.species)} (\${escHtml(p.breed)})</span></p>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(p.chip || 'Sin chip')}</p>
            </div>
            <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold shrink-0 \${added ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container text-light-primary'}">\${added ? 'Ya en lista' : '+ Añadir'}</span>
          </button>\`;
        }).join('');
        scanSuggestions.hidden = false;
        scanSuggestions.querySelectorAll('.scan-opt').forEach(btn => {
          btn.addEventListener('click', () => commitPetFromScan(getPetById(btn.dataset.scanPet)));
        });
      }

      scanInput.addEventListener('input', renderScanSuggestions);
      scanInput.addEventListener('focus', () => { if (scanInput.value.trim()) renderScanSuggestions(); });
      document.addEventListener('click', (e) => {
        if (!scanSuggestions.hidden && !scanSuggestions.contains(e.target) && e.target !== scanInput) scanSuggestions.hidden = true;
      });
      document.getElementById('scan-add-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const hits = getScanMatches(scanInput.value);
        if (!hits.length) {
          scanFeedback.textContent = 'No se encontró ninguna mascota del cliente con "' + scanInput.value.trim() + '".';
          scanFeedback.className = 'text-label-sm text-status-cancelled-fg';
          return;
        }
        commitPetFromScan(hits[0]);
      });

      document.getElementById('batch-quick-add-pet-btn').addEventListener('click', () => {
        openUnifiedPetModal({
          defaultClientId: batchClientId,
          onSaved: (savedPet) => {
            if (savedPet.clientId === batchClientId) addPetToBatch(savedPet);
            syncClientAndPayerInputs();
            renderPicker();
            renderBatchTable();
          },
        });
      });

      // Comprobación de duplicados de microchip (en el lote Y en todo el censo de la clínica)
      function findChipConflicts() {
        const seenInBatch = new Map();
        const conflicts = [];
        batchRows.forEach(r => {
          const active = getActiveTasksForRow(r);
          if (!active.some(t => t.type === 'Implantación de microchip')) return;
          const chip = (r.newChip || '').trim();
          if (!chip || chip === 'Pendiente') return;
          if (seenInBatch.has(chip)) {
            conflicts.push(chip + ' (repetido en el lote)');
          } else {
            seenInBatch.set(chip, r.petId);
          }
          const otherPet = state.pets.find(p => p.id !== r.petId && p.chip && p.chip.trim() === chip);
          if (otherPet) {
            conflicts.push(chip + ' (ya asignado a ' + otherPet.name + ')');
          }
        });
        return [...new Set(conflicts)];
      }

      // Incrementar número correlativo de pasaporte (ej. ES2800712010 -> ES2800712011)
      function incrementCode(raw, offset) {
        const m = String(raw || '').trim().match(/^(.*?)(\\d+)$/);
        if (!m) return '';
        const prefix = m[1], digits = m[2];
        const nextNum = Number(digits) + offset;
        return prefix + String(nextNum).padStart(digits.length, '0');
      }

      // Render dinámico de filas de mascotas (respetando el filtro unificado sin perder las mascotas ocultas del lote)
      function renderBatchTable() {
        syncFilterClearUi();
        const filter = getPetFilterState();
        const filterOn = hasActivePetFilter(filter);
        const listEl = document.getElementById('batch-rows-list');
        const emptyEl = document.getElementById('batch-empty');
        const filterBanner = document.getElementById('batch-rows-filter-banner');
        const filterText = document.getElementById('batch-rows-filter-text');

        if (!batchRows.length) {
          document.getElementById('selected-count-heading').textContent = '0';
          filterBanner.hidden = true;
          listEl.innerHTML = '';
          emptyEl.innerHTML = 'Aún no hay mascotas en este lote. Usa el escáner rápido o marca mascotas en el selector superior.';
          emptyEl.hidden = false;
          updateSummary();
          return;
        }

        const visibleEntries = batchRows
          .map((r, idx) => ({ r, idx, pet: getPetById(r.petId) }))
          .filter(entry => entry.pet && (!filterOn || rowMatchesPetFilter(entry.r, entry.pet, filter)));

        document.getElementById('selected-count-heading').textContent = filterOn
          ? (visibleEntries.length + ' / ' + batchRows.length)
          : String(batchRows.length);

        if (filterOn) {
          filterText.textContent = 'Filtro activo: mostrando ' + visibleEntries.length + ' de ' + batchRows.length + ' mascotas en el lote (las demás siguen incluidas).';
          filterBanner.hidden = false;
        } else {
          filterBanner.hidden = true;
        }

        if (!visibleEntries.length) {
          listEl.innerHTML = '';
          emptyEl.innerHTML = 'Ninguna de las ' + batchRows.length + ' mascotas seleccionadas coincide con el filtro actual. <button type="button" id="batch-empty-clear-filter" class="text-light-primary font-medium underline ml-1">Limpiar filtro</button>';
          emptyEl.hidden = false;
          document.getElementById('batch-empty-clear-filter')?.addEventListener('click', clearPetFilters);
          updateSummary();
          return;
        }
        emptyEl.hidden = true;

        listEl.innerHTML = visibleEntries.map(({ r, idx, pet }) => {
          ensureRowFieldsForTasks(r);

          const activeTasks = getActiveTasksForRow(r);
          const skipSet = new Set(r.skippedTaskIds || []);
          const medTasks = activeTasks.filter(t => t.type === 'Vacunación' || t.type === 'Desparasitación');
          const hasChipTask = activeTasks.some(t => t.type === 'Implantación de microchip');
          const hasPassportTask = activeTasks.some(t => t.type === 'Generación de pasaporte');
          const testTasks = activeTasks.filter(t => t.type === 'Test rápido / Analítica');
          const petHasExistingChip = Boolean(pet.chip && pet.chip !== 'Pendiente');
          const petHasExistingPassport = Boolean(pet.passport);

          const detailControls = [];
          medTasks.forEach(mt => {
            const lotVal = r.lots[mt.id] ?? mt.commonLot ?? '';
            detailControls.push(\`<div class="flex items-center gap-1 min-w-0">
              <span class="text-label-sm text-light-outline truncate max-w-[130px]" title="\${escHtml(mt.label)}">Lote · \${escHtml(mt.label)}:</span>
              <input type="text" data-ridx="\${idx}" data-lot-tid="\${mt.id}" value="\${escHtml(lotVal)}" class="row-lot-input min-w-0 flex-1 h-7 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
              <button type="button" data-prop-lot-idx="\${idx}" data-prop-lot-tid="\${mt.id}" title="Aplicar este lote a las filas siguientes" class="prop-lot-btn h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[11px] text-light-primary hover:bg-light-secondary-container/40 inline-flex items-center gap-0.5 shrink-0">
                <span class="material-symbols-outlined text-[13px]">south</span><span>Aplicar ↓</span>
              </button>
            </div>\`);
          });
          if (hasChipTask) {
            const chipVal = (r.newChip || '').trim();
            const badLen = chipVal && !/^\\d{15}$/.test(chipVal);
            detailControls.push(\`<div class="flex items-center gap-1.5 min-w-0">
              <span class="text-label-sm text-light-outline shrink-0">Microchip:</span>
              <input type="text" data-ridx="\${idx}" data-field="newChip" value="\${escHtml(r.newChip)}" placeholder="941000028101... (Enter = sig.)" class="row-input chip-row-input min-w-0 flex-1 h-7 px-2 rounded bg-light-surface-container-lowest border \${badLen ? 'border-amber-500' : 'border-light-outline-variant'} font-mono text-label-sm" />
              \${badLen ? '<span class="text-[10px] text-amber-700 shrink-0" title="Los microchips ISO estándar tienen 15 dígitos">≠15 díg.</span>' : ''}
            </div>\`);
          }
          if (hasPassportTask) {
            detailControls.push(\`<div class="flex items-center gap-1.5 min-w-0">
              <span class="text-label-sm text-light-outline shrink-0">Pasaporte:</span>
              <input type="text" data-ridx="\${idx}" data-field="passportNo" value="\${escHtml(r.passportNo || '')}" placeholder="ES2800712010 (Enter = sig.)" class="row-input pass-row-input min-w-0 flex-1 h-7 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
              <button type="button" data-prop-pass-idx="\${idx}" title="Rellenar números correlativos en las filas siguientes" class="prop-pass-btn h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[11px] text-light-primary hover:bg-light-secondary-container/40 inline-flex items-center gap-0.5 shrink-0">
                <span class="material-symbols-outlined text-[13px]">format_list_numbered</span><span>Correl. ↓</span>
              </button>
            </div>\`);
          }
          testTasks.forEach(tt => {
            const res = r.testResults[tt.id] || 'Negativo';
            detailControls.push(\`<div class="flex items-center gap-1.5 min-w-0">
              <span class="text-label-sm text-light-outline truncate max-w-[130px]" title="\${escHtml(tt.label)}">\${escHtml(tt.label)}:</span>
              <select data-ridx="\${idx}" data-test-tid="\${tt.id}" class="row-test-input h-7 px-2 rounded border border-light-outline-variant text-label-sm \${res === 'Positivo' ? 'bg-status-cancelled-bg text-status-cancelled-fg' : (res === 'Dudoso' ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-status-confirmed-bg text-status-confirmed-fg')}">
                <option value="Negativo" \${res === 'Negativo' ? 'selected' : ''}>Negativo</option>
                <option value="Positivo" \${res === 'Positivo' ? 'selected' : ''}>Positivo</option>
                <option value="Dudoso" \${res === 'Dudoso' ? 'selected' : ''}>Dudoso</option>
              </select>
              \${(res !== 'Negativo' && !r.leaveOpen) ? \`<button type="button" data-quick-open="\${idx}" class="h-6 px-1.5 rounded bg-status-waiting-bg text-status-waiting-fg text-[10px] font-medium shrink-0">Dejar abierta</button>\` : ''}
            </div>\`);
          });

          // Chips de excepciones por mascota (desmarcar una tarea concreta en esta fila)
          const showExceptions = batchTasks.length > 1 || (petHasExistingChip && batchTasks.some(t => t.type === 'Implantación de microchip')) || (petHasExistingPassport && batchTasks.some(t => t.type === 'Generación de pasaporte'));
          const exceptionChipsHtml = showExceptions ? \`<div class="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span class="text-[11px] text-light-outline">Actos en \${escHtml(pet.name)}:</span>
            \${batchTasks.map(t => {
              const on = !skipSet.has(t.id);
              const warnAlready = (t.type === 'Implantación de microchip' && petHasExistingChip) ? ' (ya tiene chip)' : ((t.type === 'Generación de pasaporte' && petHasExistingPassport) ? ' (ya tiene pas.)' : '');
              return \`<button type="button" data-toggle-task="\${idx}:\${escHtml(t.id)}" aria-pressed="\${on}" class="h-6 px-2 rounded-sm border text-[11px] inline-flex items-center gap-1 transition-colors \${on ? 'border-light-primary/40 bg-light-secondary-container/45 text-light-on-surface' : 'border-light-outline-variant bg-light-surface-container-low text-light-outline line-through opacity-75'}">
                <span class="material-symbols-outlined text-[13px]">\${on ? 'check_box' : 'check_box_outline_blank'}</span>
                <span class="truncate max-w-[150px]">\${escHtml(t.type.replace('Implantación de ', '').replace('Generación de ', ''))}\${warnAlready ? '<em class="not-italic text-amber-700">' + warnAlready + '</em>' : ''}</span>
              </button>\`;
            }).join('')}
          </div>\` : '';

          return \`<div class="px-gutter-md py-gutter-sm space-y-2 \${r.leaveOpen ? 'bg-[#FFFBEA]/70' : 'hover:bg-light-surface-container-low/30'}">
            <div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1.2fr)_78px_minmax(0,1.4fr)_116px_32px] gap-gutter-sm items-center">
              <div class="min-w-0">
                <p class="text-body-sm font-medium text-light-on-surface truncate">\${idx + 1}. \${escHtml(pet.name)} <span class="text-label-sm font-normal text-light-outline">· \${escHtml(pet.species)}</span></p>
                <p class="text-[11px] font-mono text-light-outline truncate">\${escHtml(pet.breed)} · \${escHtml(pet.chip || 'Sin chip')}\${pet.passport ? ' · ' + escHtml(pet.passport) : ''}</p>
              </div>
              <input type="text" data-ridx="\${idx}" data-field="weight" value="\${escHtml(r.weight)}" placeholder="kg" class="row-input min-w-0 w-full h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-label-md text-right" />
              <input type="text" data-ridx="\${idx}" data-field="note" value="\${escHtml(r.note)}" placeholder="Observación individual (opcional)..." class="row-input min-w-0 w-full h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
              <button type="button" data-toggle-open="\${idx}" aria-pressed="\${Boolean(r.leaveOpen)}" title="Marcar para dejar esta consulta abierta (En consulta) y completarla después" class="h-8 px-2 rounded border text-label-sm inline-flex items-center justify-center gap-1 shrink-0 \${r.leaveOpen ? 'border-amber-500 bg-status-waiting-bg text-status-waiting-fg font-semibold' : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low'}">
                <span class="material-symbols-outlined text-[15px]">\${r.leaveOpen ? 'stethoscope' : 'task_alt'}</span>
                <span>\${r.leaveOpen ? 'En consulta' : 'Finalizada'}</span>
              </button>
              <button type="button" data-rm-row="\${idx}" title="Quitar mascota del lote" class="w-7 h-7 rounded text-light-outline hover:text-status-cancelled-fg flex items-center justify-center justify-self-end"><span class="material-symbols-outlined text-[16px]">close</span></button>
            </div>
            \${exceptionChipsHtml}
            \${detailControls.length ? \`<div class="grid grid-cols-1 md:grid-cols-2 gap-2 p-2 rounded bg-light-surface-container-low/75 border border-light-outline-variant/80">\${detailControls.join('')}</div>\` : ''}
          </div>\`;
        }).join('');

        listEl.querySelectorAll('.row-input').forEach(el => {
          el.addEventListener('input', () => {
            batchRows[Number(el.dataset.ridx)][el.dataset.field] = el.value;
            updateSummary();
          });
        });
        listEl.querySelectorAll('.row-lot-input').forEach(el => {
          el.addEventListener('input', () => {
            batchRows[Number(el.dataset.ridx)].lots[el.dataset.lotTid] = el.value;
          });
        });
        listEl.querySelectorAll('.row-test-input').forEach(el => {
          el.addEventListener('change', () => {
            batchRows[Number(el.dataset.ridx)].testResults[el.dataset.testTid] = el.value;
            renderBatchTable();
          });
        });
        listEl.querySelectorAll('[data-toggle-open]').forEach(btn => {
          btn.addEventListener('click', () => {
            const r = batchRows[Number(btn.dataset.toggleOpen)];
            if (r) { r.leaveOpen = !r.leaveOpen; renderBatchTable(); }
          });
        });
        listEl.querySelectorAll('[data-quick-open]').forEach(btn => {
          btn.addEventListener('click', () => {
            const r = batchRows[Number(btn.dataset.quickOpen)];
            if (r) { r.leaveOpen = true; renderBatchTable(); }
          });
        });
        listEl.querySelectorAll('[data-toggle-task]').forEach(btn => {
          btn.addEventListener('click', () => {
            const [rIdxRaw, tid] = btn.dataset.toggleTask.split(':');
            const r = batchRows[Number(rIdxRaw)];
            if (!r) return;
            r.skippedTaskIds = r.skippedTaskIds || [];
            if (r.skippedTaskIds.includes(tid)) r.skippedTaskIds = r.skippedTaskIds.filter(x => x !== tid);
            else r.skippedTaskIds.push(tid);
            renderBatchTable();
          });
        });

        // Auto-salto con Enter en Microchip y Pasaporte
        ['.chip-row-input', '.pass-row-input'].forEach(sel => {
          listEl.querySelectorAll(sel).forEach((inp, i, all) => {
            inp.addEventListener('keydown', (e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (all[i + 1]) { all[i + 1].focus(); all[i + 1].select(); }
              }
            });
          });
        });

        // Aplicar lote a las filas siguientes visibles
        const visibleIndices = visibleEntries.map(e => e.idx);
        listEl.querySelectorAll('.prop-lot-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const startIdx = Number(btn.dataset.propLotIdx);
            const tid = btn.dataset.propLotTid;
            const lotVal = batchRows[startIdx].lots[tid] || '';
            const pos = visibleIndices.indexOf(startIdx);
            for (let k = pos + 1; k < visibleIndices.length; k++) batchRows[visibleIndices[k]].lots[tid] = lotVal;
            renderBatchTable();
          });
        });

        // Pasaporte correlativo en filas siguientes visibles
        listEl.querySelectorAll('.prop-pass-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const startIdx = Number(btn.dataset.propPassIdx);
            const baseVal = (batchRows[startIdx].passportNo || '').trim();
            if (!/\\d+$/.test(baseVal)) {
              window.showGlobalToast?.('Introduce primero un número de pasaporte acabado en dígitos (ej. ES2800712010).');
              return;
            }
            let step = 1;
            const pos = visibleIndices.indexOf(startIdx);
            for (let k = pos + 1; k < visibleIndices.length; k++) {
              const targetRow = batchRows[visibleIndices[k]];
              if (getActiveTasksForRow(targetRow).some(t => t.type === 'Generación de pasaporte')) {
                targetRow.passportNo = incrementCode(baseVal, step++);
              }
            }
            renderBatchTable();
          });
        });

        listEl.querySelectorAll('[data-rm-row]').forEach(btn => {
          btn.addEventListener('click', () => {
            batchRows.splice(Number(btn.dataset.rmRow), 1);
            renderPicker();
            renderBatchTable();
          });
        });

        updateSummary();
      }

      function computeBatchBillingLines() {
        const taskCounts = new Map();
        const virtualItems = [];
        batchRows.forEach(r => {
          getActiveTasksForRow(r).forEach(t => {
            taskCounts.set(t.id, (taskCounts.get(t.id) || 0) + 1);
            const item = { qty: 1, unitPrice: t.pvp, iva: t.iva };
            if (Number(t.discountPct) > 0) {
              item.discountPct = Number(t.discountPct);
              item.discountMode = t.discountMode;
              item.discountReason = t.discountReason;
            }
            virtualItems.push(item);
          });
        });
        return {
          taskCounts,
          virtualItems,
          breakdown: calcInvoiceBreakdown(virtualItems, {
            isDraft: true,
            activityId: 'vet',
            payerClientId: batchPayerId || batchClientId,
          }),
        };
      }

      function updateSummary() {
        const cli = getSelectedClient(batchClientId);
        const nPets = batchRows.length;
        const nOpen = batchRows.filter(r => r.leaveOpen).length;
        const nClosed = nPets - nOpen;
        const { taskCounts, virtualItems, breakdown: br } = computeBatchBillingLines();
        const totalLines = virtualItems.length;
        const selectedVisitTypeLabel = visitTypeSel.selectedOptions[0]?.textContent || '—';

        document.getElementById('sum-client').textContent = cli ? cli.name : 'Sin seleccionar';
        document.getElementById('sum-visit-type').textContent = selectedVisitTypeLabel;
        document.getElementById('sum-count').textContent = nPets === 0
          ? '0'
          : (nOpen > 0 ? (nPets + ' (' + nClosed + ' fin. · ' + nOpen + ' abierta' + (nOpen === 1 ? '' : 's') + ')') : String(nPets));
        document.getElementById('sum-lines').textContent = String(totalLines);

        const bdEl = document.getElementById('sum-tasks-breakdown');
        if (!batchTasks.length) {
          bdEl.innerHTML = '<p class="text-label-sm text-light-outline">Sin actuaciones añadidas aún.</p>';
        } else {
          bdEl.innerHTML = batchTasks.map(t => {
            const cnt = taskCounts.get(t.id) || 0;
            const p = calcLinePricing({ qty: cnt, unitPrice: t.pvp, iva: t.iva, discountPct: t.discountPct });
            return \`<div class="flex items-center justify-between gap-2">
              <span class="text-light-on-surface-variant truncate">\${escHtml(t.label)} <span class="font-mono text-[11px] text-light-outline">×\${cnt}</span></span>
              <span class="font-mono text-light-on-surface shrink-0">\${fmtEuro(p.netTotal)}</span>
            </div>\`;
          }).join('');
        }

        const seriesHint = drafts.seriesPrefix(state, { activityId: 'vet', docKind: 'ordinary', dateIso: dateInp.value });
        const totalsBox = document.getElementById('sum-totals-box');
        totalsBox.innerHTML = \`
          \${br.discountBase > 0.005 ? \`<div class="flex justify-between text-status-confirmed-fg"><span>Descuentos (sobre bruto)</span><span class="font-mono">−\${fmtEuro(br.discountBase)}</span></div>\` : ''}
          \${renderVatBucketsRowsHtml(br)}
          \${br.total === 0 ? '<div class="flex justify-between"><span class="text-light-outline">Base imponible</span><span class="font-mono">0,00 €</span></div>' : ''}
          \${br.irpfApplies ? \`<div class="flex justify-between pt-1 border-t border-light-outline-variant/60"><span class="text-light-outline">Total factura (IVA incl.)</span><span class="font-mono">\${fmtEuro(br.total)}</span></div>\${renderIrpfRowHtml(br)}\` : ''}
          <div class="flex justify-between items-center pt-1 border-t border-light-outline-variant">
            <span class="text-title-md">\${br.irpfApplies ? 'Total a pagar' : 'Total lote'}</span>
            <span id="sum-total" class="font-mono text-headline-md text-light-primary">\${fmtEuro(br.payableTotal)}</span>
          </div>
          <p class="text-[11px] text-light-outline flex items-center justify-between pt-0.5"><span>Actividad: Veterinaria</span><span class="font-mono">Serie \${escHtml(seriesHint)}</span></p>
        \`;

        const actionVerb = editingBatchId ? 'Guardar cambios del lote' : 'Confirmar y registrar';
        document.getElementById('confirm-batch-label').textContent = (nPets && totalLines)
          ? (actionVerb + ' (' + nPets + ' ' + (nPets === 1 ? 'consulta' : 'consultas') + ')')
          : actionVerb;

        // Aviso de stock de medicamentos CIMAVet
        const warnings = [];
        const medNeed = {};
        batchRows.forEach(r => {
          getActiveTasksForRow(r).forEach(t => {
            if (t.medId) medNeed[t.medId] = (medNeed[t.medId] || 0) + 1;
          });
        });
        Object.entries(medNeed).forEach(([mid, need]) => {
          const m = state.medications.find(x => x.id === mid);
          if (m && m.stock < need) warnings.push(m.name + ' (stock: ' + m.stock + ', necesitas ' + need + ')');
        });
        const stockWarn = document.getElementById('sum-stock-warning');
        if (warnings.length) {
          document.getElementById('sum-stock-warning-text').textContent = 'Stock insuficiente en: ' + warnings.join('; ') + '. Se registrará igualmente y quedará a 0.';
          stockWarn.hidden = false;
        } else stockWarn.hidden = true;

        // Duplicados de microchip en lote y en clínica
        const dupWarn = document.getElementById('sum-dup-warning');
        const chipConflicts = findChipConflicts();
        if (chipConflicts.length) {
          document.getElementById('sum-dup-warning-text').textContent = 'Conflicto de microchip: ' + chipConflicts.join('; ');
          dupWarn.hidden = false;
        } else dupWarn.hidden = true;

        document.getElementById('save-batch-draft-btn').disabled = !batchClientId;
        document.getElementById('confirm-batch-btn').disabled = (!batchClientId || nPets === 0 || totalLines === 0 || chipConflicts.length > 0);
      }

      // Guardar / retomar lotes en curso (integrados en Historial de lotes)
      function renderDraftsDropdown() {
        const list = state.batchDrafts || [];
        const btn = document.getElementById('goto-in-progress-btn');
        const lbl = document.getElementById('goto-in-progress-label');
        const tabPill = document.getElementById('tab-count-inprogress');
        if (list.length) {
          btn.hidden = false;
          lbl.textContent = list.length + ' en curso';
          tabPill.hidden = false;
          tabPill.textContent = list.length + ' en curso';
        } else {
          btn.hidden = true;
          tabPill.hidden = true;
        }
      }

      document.getElementById('goto-in-progress-btn').addEventListener('click', () => {
        document.getElementById('hist-status-filter').value = 'in_progress';
        setActiveTab('historial');
      });

      function resumeInProgressDraft(d) {
        if (!d) return;
        cancelEditingMode(false);
        activeDraftId = d.id;
        batchClientId = d.clientId;
        batchPayerId = d.payerClientId || d.clientId;
        dateInp.value = d.date || todayIsoStr();
        vetSel.value = d.vet || '';
        if (d.visitTypeId && [...visitTypeSel.options].some(o => o.value === d.visitTypeId)) {
          visitTypeSel.value = d.visitTypeId;
          visitTypeUserTouched = true;
        }
        reasonInp.value = d.reason || '';
        reasonUserTouched = Boolean(d.reason);
        examInp.value = d.commonExam || d.commonNote || '';
        anamnesisInp.value = d.commonAnamnesis || '';
        diagInp.value = d.commonDiagnosis || '';
        rxInp.value = d.commonRx || '';
        if (d.billingDest) { billingDestSel.value = d.billingDest; billingDestUserTouched = true; }
        batchTasks = Array.isArray(d.tasks) ? clone(d.tasks) : [];
        batchRows = clone(d.rows || []);
        batchRows.forEach(ensureRowFieldsForTasks);
        document.getElementById('batch-result-box').hidden = true;
        document.getElementById('new-empty-batch-btn').hidden = false;
        const badge = document.getElementById('batch-status-badge');
        badge.hidden = false;
        badge.textContent = 'Retomando lote en curso';
        badge.className = 'px-2 py-0.5 rounded-sm text-label-sm bg-status-waiting-bg text-status-waiting-fg';
        setActiveTab('nuevo');
        syncClientAndPayerInputs();
        populateCatalogSelects();
        renderBatchTasks();
        renderPicker();
        renderBatchTable();
        window.showGlobalToast?.('Lote en curso retomado: ' + getClientById(batchClientId).name);
      }

      document.getElementById('save-batch-draft-btn').addEventListener('click', () => {
        const cli = getSelectedClient(batchClientId);
        if (!cli) {
          window.showGlobalToast?.('Selecciona primero un cliente para guardar el lote en curso.');
          return;
        }
        const nowTime = new Date().toTimeString().slice(0, 5);
        const estTotal = Number(computeBatchBillingLines().breakdown.total.toFixed(2));
        const draftObj = {
          id: activeDraftId || ('bd-' + Date.now()),
          label: cli.name + ' · ' + batchTasks.length + (batchTasks.length === 1 ? ' acto' : ' actos'),
          clientId: batchClientId,
          payerClientId: batchPayerId,
          date: dateInp.value || todayIsoStr(),
          savedAt: nowTime,
          vet: vetSel.value,
          visitTypeId: visitTypeSel.value,
          visitType: visitTypeSel.selectedOptions[0]?.textContent || '',
          reason: reasonInp.value,
          commonExam: examInp.value,
          commonAnamnesis: anamnesisInp.value,
          commonDiagnosis: diagInp.value,
          commonRx: rxInp.value,
          billingDest: billingDestSel.value,
          tasks: clone(batchTasks),
          rows: clone(batchRows),
          total: estTotal,
        };
        activeDraftId = draftObj.id;
        selectedHistId = draftObj.id;
        const idx = state.batchDrafts.findIndex(x => x.id === draftObj.id);
        if (idx >= 0) state.batchDrafts[idx] = draftObj;
        else state.batchDrafts.unshift(draftObj);
        saveState(state);
        renderDraftsDropdown();
        renderHistory();
        document.getElementById('new-empty-batch-btn').hidden = false;
        const badge = document.getElementById('batch-status-badge');
        badge.hidden = false;
        badge.textContent = 'Lote guardado en curso';
        badge.className = 'px-2 py-0.5 rounded-sm text-label-sm bg-status-waiting-bg text-status-waiting-fg';
        window.showGlobalToast?.('Lote guardado en curso. Puedes retomarlo desde Historial de lotes.');
      });

      function nextBatchId(dateIso) {
        const year = String(dateIso || todayIsoStr()).slice(0, 4) || todayIsoStr().slice(0, 4);
        let seq = Number(state.nextBatchSeq) || 2;
        let id;
        do {
          id = 'L-' + year + '-' + String(seq++).padStart(4, '0');
        } while ((state.batchHistory || []).some(b => b.id === id));
        state.nextBatchSeq = seq;
        return id;
      }

      // Confirmar lote (con control de aviso mensual si elige Emitir factura ahora)
      function requestConfirmBatch() {
        if (!batchRows.length || !batchTasks.length) return;
        if (!vetSel.value) {
          window.showGlobalToast?.('Selecciona el profesional responsable antes de registrar el lote.');
          vetSel.focus();
          return;
        }
        if (!drafts.fresh()) return;
        const dest = billingDestSel.value;
        const payer = getClientById(batchPayerId);
        const closedCount = batchRows.filter(r => !r.leaveOpen).length;
        if (dest === 'batch-invoice' && closedCount > 0 && payer?.monthlyRecapBilling && sessionStorage.getItem(drafts.keyFor(payer.id)) !== 'yes') {
          const dlg = document.getElementById('batch-monthly-dialog');
          document.getElementById('batch-monthly-text').textContent = payer.name + ' tiene configurada la facturación recapitulativa mensual. Si emites la factura ahora, este lote quedará fuera de la próxima recapitulativa.';
          document.getElementById('batch-monthly-remember').checked = false;
          document.getElementById('batch-monthly-cancel').onclick = () => dlg.close();
          document.getElementById('batch-monthly-switch-drafts').onclick = () => {
            dlg.close();
            billingDestSel.value = 'per-visit-draft';
            billingDestUserTouched = true;
            updateBillingDestHint();
            executeConfirmBatch();
          };
          document.getElementById('batch-monthly-confirm').onclick = () => {
            dlg.close();
            if (document.getElementById('batch-monthly-remember').checked) sessionStorage.setItem(drafts.keyFor(payer.id), 'yes');
            executeConfirmBatch();
          };
          dlg.showModal();
          return;
        }
        executeConfirmBatch();
      }

      function executeConfirmBatch() {
        const vet = vetSel.value;
        const dateIso = dateInp.value || todayIsoStr();
        const dateLabel = isoToEsShort(dateIso);
        const nowTime = new Date().toTimeString().slice(0, 5);
        const visitTypeFields = catalog.read(visitTypeSel, null);
        const commonReason = reasonInp.value.trim() || batchTasks.map(t => t.label).join(' + ');
        const commonExam = examInp.value.trim();
        const commonAnamnesis = anamnesisInp.value.trim();
        const commonDiagnosis = diagInp.value.trim();
        const commonRx = rxInp.value.trim();
        const dest = billingDestSel.value;

        // Si estamos editando un lote existente en borrador conjunto sin cobros, revertimos su impacto previo limpiamente
        let batchId = editingBatchId;
        if (editingBatchId) {
          const prevBatch = (state.batchHistory || []).find(b => b.id === editingBatchId);
          if (prevBatch) {
            // Reponer stock previo
            (prevBatch.rows || []).forEach(pr => {
              const skip = new Set(pr.skippedTaskIds || []);
              (prevBatch.tasks || []).forEach(pt => {
                if (pt.medId && !skip.has(pt.id)) {
                  const m = state.medications.find(x => x.id === pt.medId);
                  if (m) { m.stock += 1; m.status = computeMedStatus(m); }
                }
              });
            });
            // Eliminar visitas y borrador conjunto previos del lote
            const prevVisitSet = new Set(prevBatch.visitIds || []);
            state.visits = state.visits.filter(v => !prevVisitSet.has(v.id));
            const prevInvSet = new Set([...(prevBatch.invoiceIds || []), prevBatch.invoiceId].filter(Boolean));
            state.invoices = state.invoices.filter(i => !prevInvSet.has(i.id));
            state.vaccines = state.vaccines.filter(vx => vx.batchId !== editingBatchId);
          }
        } else {
          batchId = nextBatchId(dateIso);
        }

        const jointLines = [];
        const jointVisitIds = [];
        const allVisitIds = [];
        const openVisits = [];
        const createdInvoiceIds = [];
        const historyRows = [];

        batchRows.forEach(r => {
          const pet = getPetById(r.petId);
          if (!pet) return;
          const activeTasks = getActiveTasksForRow(r);
          if (!activeTasks.length) return;

          // Actualizar datos de mascota sin inventar constantes
          pet.lastVisit = dateLabel;
          const wNum = r.weight ? parseFloat(String(r.weight).replace(',', '.')) : NaN;
          if (Number.isFinite(wNum) && wNum > 0) pet.weight = wNum;
          const hasChip = activeTasks.some(t => t.type === 'Implantación de microchip');
          const hasPass = activeTasks.some(t => t.type === 'Generación de pasaporte');
          if (hasChip && r.newChip && r.newChip.trim()) pet.chip = r.newChip.trim();
          if (hasPass && r.passportNo && r.passportNo.trim()) pet.passport = r.passportNo.trim().toUpperCase();

          const petConcepts = [];
          const petClinicMeds = [];
          const petTests = [];
          const petNextReviews = [];
          const petLinesForDoc = [];

          activeTasks.forEach(t => {
            const isMed = t.type === 'Vacunación' || t.type === 'Desparasitación';
            const med = t.medId ? state.medications.find(m => m.id === t.medId) : null;
            const lot = isMed ? (r.lots[t.id] || t.commonLot || '') : '';
            const extraDetail =
              isMed && lot ? ('Lote ' + lot) :
              (t.type === 'Implantación de microchip' && r.newChip ? ('Chip ' + r.newChip.trim()) :
              (t.type === 'Generación de pasaporte' && r.passportNo ? ('Pasaporte ' + r.passportNo.trim().toUpperCase()) :
              (t.type === 'Test rápido / Analítica' ? ('Resultado: ' + (r.testResults[t.id] || 'Negativo')) : '')));

            if (isMed) {
              petClinicMeds.push((med ? med.name : t.label) + (lot ? ' (Lote ' + lot + ')' : ''));
              if (t.nextDate) petNextReviews.push(t.label + ': ' + t.nextDate);
              state.vaccines.unshift({
                petId: pet.id,
                batchId,
                name: (med ? med.name : t.label),
                date: dateLabel,
                next: t.nextDate || addMonthsEs(dateIso, 12),
                batch: lot,
                vet,
                status: 'Vigente',
              });
              if (med) {
                med.stock = Math.max(0, med.stock - 1);
                med.status = computeMedStatus(med);
              }
            }

            if (t.type === 'Test rápido / Analítica') {
              petTests.push({
                id: 't-' + Date.now() + '-' + pet.id + '-' + t.id,
                name: t.label,
                kind: 'Test rápido (Lote ' + batchId + ')',
                date: dateLabel + ' · ' + nowTime,
                status: 'Disponible',
                summary: 'Resultado: ' + (r.testResults[t.id] || 'Negativo') + (r.note ? ' · ' + r.note : ''),
              });
            }

            const conceptObj = {
              id: 'con-' + Date.now() + '-' + pet.id + '-' + t.id,
              kind: isMed ? 'Medicamento' : 'Servicio',
              name: t.label + (extraDetail ? ' (' + extraDetail + ')' : ''),
              qty: 1,
              unitPrice: t.pvp,
              iva: t.iva,
              refId: t.medId || t.srvId || null,
              stockTaken: isMed && med ? 1 : 0,
            };
            if (Number(t.discountPct) > 0) {
              conceptObj.discountPct = Number(t.discountPct);
              if (t.discountMode) conceptObj.discountMode = t.discountMode;
              if (t.discountReason) conceptObj.discountReason = t.discountReason;
            }
            if (t.tariffId && t.tariffName) {
              conceptObj.tariffId = t.tariffId;
              conceptObj.tariffName = t.tariffName;
              if (t.catalogPvp != null) conceptObj.catalogPvp = Number(t.catalogPvp);
            }
            petConcepts.push(conceptObj);

            const billLine = {
              desc: t.label + ' · ' + pet.name + (extraDetail ? ' (' + extraDetail + ')' : ''),
              qty: 1,
              unitPrice: t.pvp,
              iva: t.iva,
            };
            if (Number(t.discountPct) > 0) {
              billLine.discountPct = Number(t.discountPct);
              if (t.discountMode) billLine.discountMode = t.discountMode;
              if (t.discountReason) billLine.discountReason = t.discountReason;
            }
            if (t.tariffId && t.tariffName) {
              billLine.tariffId = t.tariffId;
              billLine.tariffName = t.tariffName;
              if (t.catalogPvp != null) billLine.catalogPvp = Number(t.catalogPvp);
            }
            petLinesForDoc.push(billLine);
          });

          const petTotal = Number(calcInvoiceBreakdown(petConcepts, { isDraft: true, activityId: 'vet', payerClientId: batchPayerId }).payableTotal.toFixed(2));
          const visitId = nextClinicalId('visits', 'V-' + dateIso.slice(0, 4) + '-L', 100);
          const visitStatus = r.leaveOpen ? 'En consulta' : 'Finalizada';
          const examText = [commonExam, r.note ? r.note.trim() : ''].filter(Boolean).join(' · ');

          const visitObj = {
            id: visitId,
            batchId,
            appointmentId: linkedApt ? linkedApt.id : undefined,
            petId: pet.id,
            clientId: pet.clientId,
            payerClientId: batchPayerId,
            date: dateLabel,
            time: nowTime,
            ...visitTypeFields,
            vet,
            status: visitStatus,
            // Constantes honestas: solo peso si se introdujo, sin inventar temperatura
            weight: Number.isFinite(wNum) && wNum > 0 ? String(wNum).replace('.', ',') : '',
            temp: '',
            hr: '',
            rr: '',
            trc: '',
            mucosa: '',
            reason: commonReason,
            anamnesis: commonAnamnesis,
            exam: examText,
            diagnosis: commonDiagnosis,
            clinicMed: petClinicMeds.join(' · '),
            nextReview: petNextReviews.join(' · '),
            rxText: commonRx,
            prescriptions: [],
            tests: petTests,
            concepts: petConcepts,
            billingStatus: 'Borrador',
            invoiceId: null,
            total: petTotal,
          };

          state.visits.unshift(visitObj);
          allVisitIds.push(visitId);

          if (r.leaveOpen) {
            openVisits.push({ visitId, petName: pet.name });
            // Las consultas dejadas abiertas siempre llevan su propio borrador individual editable
            const indDoc = drafts.sync(visitObj);
            if (indDoc) createdInvoiceIds.push(indDoc.id);
          } else if (dest === 'per-visit-draft') {
            const indDoc = drafts.sync(visitObj);
            if (indDoc) createdInvoiceIds.push(indDoc.id);
          } else {
            petLinesForDoc.forEach(line => { line.visitId = visitId; jointLines.push(line); });
            jointVisitIds.push(visitId);
          }

          historyRows.push({
            petId: pet.id,
            petName: pet.name,
            species: pet.species,
            breed: pet.breed,
            weight: visitObj.weight,
            newChip: pet.chip && pet.chip !== 'Pendiente' ? pet.chip : '',
            passportNo: pet.passport || '',
            note: r.note || '',
            visitId,
            status: visitStatus,
            lots: clone(r.lots || {}),
            testResults: clone(r.testResults || {}),
            skippedTaskIds: clone(r.skippedTaskIds || []),
          });
        });

        let targetInv = null;
        if (jointLines.length > 0 && dest !== 'per-visit-draft') {
          const isDraft = dest !== 'batch-invoice';
          const invId = isDraft
            ? ('draft-lote-' + batchId)
            : drafts.nextNumber(state, { activityId: 'vet', docKind: 'ordinary', dateIso });
          targetInv = {
            id: invId,
            batchId,
            activityId: 'vet',
            isDraft,
            documentType: isDraft ? 'Borrador' : 'Ordinaria',
            date: isDraft ? dateLabel : dateIso,
            operationDate: dateIso,
            origin: 'Consultas en Lote · ' + batchId,
            ownerClientId: batchClientId,
            payerClientId: batchPayerId,
            petId: batchRows[0]?.petId || null,
            petLabel: 'Lote ' + batchId + ' (' + jointVisitIds.length + (jointVisitIds.length === 1 ? ' mascota' : ' mascotas') + ')',
            status: isDraft ? 'Borrador' : 'Pendiente',
            method: '—',
            paidAmount: 0,
            items: jointLines,
          };
          state.invoices.unshift(targetInv);
          createdInvoiceIds.unshift(targetInv.id);
          jointVisitIds.forEach(vid => {
            const v = state.visits.find(item => item.id === vid);
            if (v) {
              v.invoiceId = targetInv.id;
              v.billingStatus = isDraft ? 'Borrador' : 'Facturada';
            }
          });
        }

        const totalBatchAmount = Number(computeBatchBillingLines().breakdown.total.toFixed(2));
        const batchRecord = {
          id: batchId,
          dateIso,
          date: dateLabel,
          time: nowTime,
          clientId: batchClientId,
          payerClientId: batchPayerId,
          vet,
          visitType: visitTypeFields.type,
          visitTypeId: visitTypeFields.typeId,
          reason: commonReason,
          commonExam,
          commonAnamnesis,
          commonDiagnosis,
          commonRx,
          billingMode: dest,
          invoiceId: targetInv ? targetInv.id : (createdInvoiceIds[0] || null),
          invoiceIds: createdInvoiceIds,
          visitIds: allVisitIds,
          tasks: clone(batchTasks),
          rows: historyRows,
          total: totalBatchAmount,
        };

        state.batchHistory = state.batchHistory || [];
        const existingHistIdx = state.batchHistory.findIndex(b => b.id === batchId);
        if (existingHistIdx >= 0) state.batchHistory[existingHistIdx] = batchRecord;
        else state.batchHistory.unshift(batchRecord);

        if (linkedApt) linkedApt.status = 'Finalizada';
        if (activeDraftId) {
          state.batchDrafts = (state.batchDrafts || []).filter(d => d.id !== activeDraftId);
          activeDraftId = null;
        }

        lastConfirmedBatch = batchRecord;
        lastConfirmedInvoice = targetInv;
        selectedHistId = batchId;
        const wasEditing = Boolean(editingBatchId);
        cancelEditingMode(false);

        saveState(state);
        populateCatalogSelects();
        renderDraftsDropdown();
        renderBatchTasks();
        updateSummary();
        renderHistory();

        const badge = document.getElementById('batch-status-badge');
        badge.hidden = false;
        badge.textContent = wasEditing ? ('Lote ' + batchId + ' actualizado') : ('Lote ' + batchId + ' confirmado');
        badge.className = 'px-2 py-0.5 rounded-sm text-label-sm bg-status-confirmed-bg text-status-confirmed-fg';

        const docText = targetInv
          ? (targetInv.isDraft ? ('borrador conjunto ' + targetInv.id) : ('factura ' + targetInv.id))
          : (createdInvoiceIds.length + ' ' + (createdInvoiceIds.length === 1 ? 'borrador individual' : 'borradores individuales'));
        document.getElementById('batch-result-msg').textContent =
          'Lote ' + batchId + ' registrado: ' + allVisitIds.length + ' ' + (allVisitIds.length === 1 ? 'consulta creada' : 'consultas creadas')
          + (openVisits.length ? (' (' + openVisits.length + ' abierta' + (openVisits.length === 1 ? '' : 's') + ')') : '')
          + ' · ' + docText + '.';

        const goInv = document.getElementById('batch-go-invoice');
        const goInvLbl = document.getElementById('batch-go-invoice-label');
        const payBtn = document.getElementById('batch-pay-now-btn');
        if (targetInv) {
          goInv.href = '../facturacion/Facturacion.html?invoiceId=' + encodeURIComponent(targetInv.id);
          goInvLbl.textContent = targetInv.isDraft ? 'Ver borrador en Facturación' : ('Ver factura ' + targetInv.id);
          payBtn.hidden = false;
        } else {
          goInv.href = '../facturacion/Facturacion.html?clientId=' + encodeURIComponent(batchPayerId);
          goInvLbl.textContent = 'Ver borradores en Facturación';
          payBtn.hidden = true;
        }

        const openLinksEl = document.getElementById('batch-open-visits-links');
        if (openVisits.length) {
          openLinksEl.hidden = false;
          openLinksEl.innerHTML = '<p class="text-[11px] font-semibold">Consultas dejadas abiertas:</p>' + openVisits.map(ov =>
            \`<a href="../consulta-visita/ConsultaVisita.html?visitId=\${encodeURIComponent(ov.visitId)}&from=lote" class="block text-label-sm underline hover:opacity-80">Abrir consulta de \${escHtml(ov.petName)} (\${escHtml(ov.visitId)}) →</a>\`
          ).join('');
        } else {
          openLinksEl.hidden = true;
          openLinksEl.innerHTML = '';
        }

        document.getElementById('batch-result-box').hidden = false;
        document.getElementById('new-empty-batch-btn').hidden = false;
      }

      document.getElementById('confirm-batch-btn').addEventListener('click', requestConfirmBatch);

      function triggerExport(batch, format) {
        if (!batch) return;
        const cli = getClientById(batch.clientId);
        const payer = getClientById(batch.payerClientId || batch.clientId);
        const stf = getStaffByName(batch.vet);
        exportBatchReport({ format, batch, clinic: state.clinic, client: cli, payer, staffCol: stf?.collegiateNumber || '' })
          .catch(() => window.showGlobalToast?.('No se pudo generar la exportación.'));
      }

      document.getElementById('batch-res-pdf-btn').addEventListener('click', () => triggerExport(lastConfirmedBatch, 'pdf'));
      document.getElementById('batch-res-csv-btn').addEventListener('click', () => triggerExport(lastConfirmedBatch, 'csv'));

      document.getElementById('batch-pay-now-btn').addEventListener('click', () => {
        if (!lastConfirmedInvoice) return;
        const freshDoc = state.invoices.find(i => i.id === lastConfirmedInvoice.id);
        if (!freshDoc) return;
        drafts.checkout(freshDoc, () => {
          renderHistory();
          window.showGlobalToast?.('Cobro registrado correctamente.');
        });
      });

      function cancelEditingMode(resetForm) {
        editingBatchId = null;
        document.getElementById('editing-batch-banner').hidden = true;
        document.getElementById('tab-nuevo-label').textContent = 'Nuevo lote';
        if (resetForm) {
          batchRows = [];
          document.getElementById('batch-result-box').hidden = true;
          const badge = document.getElementById('batch-status-badge');
          badge.hidden = true;
          badge.textContent = '';
          renderPicker();
          renderBatchTable();
        }
      }

      document.getElementById('cancel-edit-batch-btn').addEventListener('click', () => cancelEditingMode(true));
      document.getElementById('new-empty-batch-btn').addEventListener('click', () => {
        cancelEditingMode(false);
        activeDraftId = null;
        batchClientId = '';
        batchPayerId = '';
        useShelterTariff = true;
        billingDestUserTouched = false;
        reasonUserTouched = false;
        visitTypeUserTouched = false;
        batchTasks = [];
        batchRows = [];
        pickerChecked.clear();
        dateInp.value = todayIsoStr();
        vetSel.value = '';
        reasonInp.value = '';
        examInp.value = '';
        anamnesisInp.value = '';
        diagInp.value = '';
        rxInp.value = '';
        document.getElementById('batch-result-box').hidden = true;
        document.getElementById('new-empty-batch-btn').hidden = true;
        const badge = document.getElementById('batch-status-badge');
        badge.hidden = true;
        badge.textContent = '';
        setActiveTab('nuevo');
        syncClientAndPayerInputs();
        populateCatalogSelects();
        renderBatchTasks();
        renderPicker();
        renderBatchTable();
      });

      // ==================== PESTAÑA 2: HISTORIAL DE LOTES ====================
      function getBatchBillingSummary(b) {
        const invIds = [...new Set([...(b.invoiceIds || []), b.invoiceId].filter(Boolean))];
        const docs = invIds.map(id => state.invoices.find(i => i.id === id)).filter(Boolean);
        // También buscar facturas que hayan sustituido un borrador (draftRef) o visitas vinculadas
        if (!docs.length && b.visitIds?.length) {
          const vDocs = new Set(b.visitIds.map(vid => state.visits.find(v => v.id === vid)?.invoiceId).filter(Boolean));
          vDocs.forEach(id => { const d = state.invoices.find(i => i.id === id); if (d) docs.push(d); });
        }
        const draftsList = docs.filter(d => d.isDraft);
        const issuedList = docs.filter(d => !d.isDraft && d.status !== 'Anulada');
        const jointDraft = docs.length === 1 && docs[0].isDraft && docs[0].batchId === b.id ? docs[0] : null;
        const canEdit = Boolean(jointDraft && !(Number(jointDraft.paidAmount) > 0) && (b.visitIds || []).every(vid => {
          const v = state.visits.find(x => x.id === vid);
          return !v || v.invoiceId === jointDraft.id;
        }));
        let label = 'Sin documento';
        let cls = 'bg-light-surface-container text-light-outline';
        if (issuedList.length && !draftsList.length) {
          label = issuedList.length === 1 ? ('Facturado · ' + issuedList[0].id) : ('Facturado (' + issuedList.length + ')');
          cls = 'bg-status-confirmed-bg text-status-confirmed-fg';
        } else if (issuedList.length && draftsList.length) {
          label = 'Parcial (' + issuedList.length + '/' + docs.length + ')';
          cls = 'bg-status-waiting-bg text-status-waiting-fg';
        } else if (jointDraft) {
          label = 'Borrador conjunto';
          cls = 'bg-status-scheduled-bg text-status-scheduled-fg';
        } else if (draftsList.length) {
          label = draftsList.length === 1 ? 'Borrador' : (draftsList.length + ' borradores');
          cls = 'bg-status-scheduled-bg text-status-scheduled-fg';
        }
        return { docs, jointDraft, canEdit, label, cls, primaryDoc: docs[0] || null };
      }

      function estimateDraftTotal(d) {
        const tasks = Array.isArray(d.tasks) ? d.tasks : [];
        const rows = Array.isArray(d.rows) ? d.rows : [];
        const items = [];
        rows.forEach(r => {
          const skip = new Set(r.skippedTaskIds || []);
          tasks.forEach(t => {
            if (skip.has(t.id)) return;
            const it = { qty: 1, unitPrice: Number(t.pvp) || 0, iva: Number(t.iva ?? 21) };
            if (Number(t.discountPct) > 0) it.discountPct = Number(t.discountPct);
            items.push(it);
          });
        });
        return Number(calcInvoiceBreakdown(items).total.toFixed(2));
      }

      function getUnifiedHistoryItems() {
        const inProg = (state.batchDrafts || []).map(d => ({
          ...d,
          _inProgress: true,
          dateIso: d.date || todayIsoStr(),
          dateLabel: isoToEsShort(d.date || todayIsoStr()),
          total: d.total != null ? Number(d.total) : estimateDraftTotal(d),
        }));
        const confirmed = (state.batchHistory || []).map(b => ({
          ...b,
          _inProgress: false,
          dateLabel: b.date || formatIsoDateEs(b.dateIso),
        }));
        return [...inProg, ...confirmed];
      }

      function populateHistoryFilters(allItems) {
        const cliSel = document.getElementById('hist-client-filter');
        const curCli = cliSel.value;
        const cliIds = [...new Set(allItems.map(b => b.clientId).filter(Boolean))];
        cliSel.innerHTML = '<option value="all">Todos los clientes</option>' + cliIds.map(cid => {
          const c = getClientById(cid);
          return \`<option value="\${cid}">\${escHtml(c.name)}</option>\`;
        }).join('');
        if ([...cliSel.options].some(o => o.value === curCli)) cliSel.value = curCli;

        const vetFSel = document.getElementById('hist-vet-filter');
        const curVet = vetFSel.value;
        const vets = [...new Set(allItems.map(b => b.vet).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
        vetFSel.innerHTML = '<option value="all">Todos los profesionales</option>' + vets.map(v => \`<option value="\${escHtml(v)}">\${escHtml(v)}</option>\`).join('');
        if ([...vetFSel.options].some(o => o.value === curVet)) vetFSel.value = curVet;
      }

      function renderHistory() {
        const all = getUnifiedHistoryItems();
        document.getElementById('tab-count-historial').textContent = String(all.length);
        renderDraftsDropdown();
        populateHistoryFilters(all);

        const q = document.getElementById('hist-search').value.trim().toLowerCase();
        const sf = document.getElementById('hist-status-filter').value;
        const cf = document.getElementById('hist-client-filter').value;
        const vf = document.getElementById('hist-vet-filter').value;
        const rows = all.filter(b => {
          if (sf === 'in_progress' && !b._inProgress) return false;
          if (sf === 'confirmed' && b._inProgress) return false;
          if (cf !== 'all' && b.clientId !== cf) return false;
          if (vf !== 'all' && b.vet !== vf) return false;
          if (!q) return true;
          const cli = getClientById(b.clientId);
          const hay = [
            b.id, b._inProgress ? 'en curso' : 'confirmado', b.dateLabel, b.vet, b.reason, cli?.name,
            ...(b.tasks || []).map(t => t.label),
            ...(b.rows || []).flatMap(r => {
              const p = getPetById(r.petId);
              return [r.petName || p?.name, r.newChip, r.passportNo, r.visitId];
            }),
          ].join(' ').toLowerCase();
          return hay.includes(q);
        });

        document.getElementById('hist-count-pill').textContent = rows.length + (rows.length === 1 ? ' lote' : ' lotes');
        const listEl = document.getElementById('hist-list');
        const emptyEl = document.getElementById('hist-empty');
        if (!rows.length) {
          listEl.innerHTML = '';
          emptyEl.hidden = false;
          renderHistoryDetail(null);
          return;
        }
        emptyEl.hidden = true;
        if (!rows.some(b => b.id === selectedHistId)) selectedHistId = rows[0].id;

        listEl.innerHTML = rows.map(b => {
          const cli = getClientById(b.clientId);
          const bs = b._inProgress
            ? { label: 'En curso', cls: 'bg-status-waiting-bg text-status-waiting-fg font-semibold' }
            : getBatchBillingSummary(b);
          const sel = b.id === selectedHistId;
          const tasksTxt = (b.tasks || []).map(t => t.label).join(' + ');
          const idColHtml = b._inProgress
            ? \`<div><span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-status-waiting-bg text-status-waiting-fg text-[11px] font-semibold">En curso</span>\${b.savedAt ? '<p class="text-[10px] font-mono text-light-outline mt-0.5">' + escHtml(b.savedAt) + '</p>' : ''}</div>\`
            : \`<span class="font-mono text-label-md font-semibold text-light-primary">\${escHtml(b.id)}</span>\`;
          return \`<button type="button" data-hist-id="\${escHtml(b.id)}" class="hist-row w-full text-left grid grid-cols-1 xl:grid-cols-[106px_88px_minmax(0,1.4fr)_86px_124px_88px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/40' : (b._inProgress ? 'bg-[#FFFBEA]/45 hover:bg-[#FFFBEA]/80' : 'hover:bg-light-surface-container-low/60')}">
            \${idColHtml}
            <span class="font-mono text-label-sm text-light-on-surface-variant">\${escHtml(b.dateLabel)}</span>
            <div class="min-w-0">
              <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(cli.name)} <span class="text-label-sm font-normal text-light-outline">· \${escHtml(b.vet || '—')}</span></p>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(tasksTxt || b.reason || 'Sin actuaciones aún')}</p>
            </div>
            <span class="font-mono text-label-md xl:text-center text-light-on-surface">\${(b.rows || []).length} masc.</span>
            <div><span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-medium truncate max-w-full \${bs.cls}">\${escHtml(bs.label)}</span></div>
            <span class="font-mono text-title-md xl:text-right text-light-on-surface">\${fmtEuro(b.total || 0)}</span>
          </button>\`;
        }).join('');

        listEl.querySelectorAll('.hist-row').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedHistId = btn.dataset.histId;
            renderHistory();
          });
        });

        renderHistoryDetail(rows.find(b => b.id === selectedHistId) || null);
      }

      function renderHistoryDetail(b) {
        const panel = document.getElementById('hist-detail-panel');
        if (!b) {
          panel.innerHTML = '<p class="text-body-sm text-light-outline">Selecciona un lote para consultar su detalle, retomarlo si está en curso o descargar su parte.</p>';
          return;
        }
        const cli = getClientById(b.clientId);
        const payer = getClientById(b.payerClientId || b.clientId);

        // Detalle de un lote EN CURSO (pendiente de terminar y confirmar)
        if (b._inProgress) {
          panel.innerHTML = \`
            <div class="space-y-1">
              <div class="flex flex-wrap items-center justify-between gap-1.5">
                <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-status-waiting-bg text-status-waiting-fg inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">pending_actions</span><span>Lote en curso</span></span>
                \${b.savedAt ? '<span class="font-mono text-label-sm text-light-outline">Guardado ' + escHtml(b.savedAt) + '</span>' : ''}
              </div>
              <h2 class="font-headline text-headline-md text-light-on-surface">\${escHtml(cli.name)}</h2>
              <p class="text-label-sm text-light-outline">\${escHtml(b.dateLabel)} · \${escHtml(b.vet || '—')}\${b.visitType ? ' · ' + escHtml(b.visitType) : ''}</p>
              \${payer.id !== cli.id ? '<p class="text-label-sm text-status-waiting-fg">Pagador: ' + escHtml(payer.name) + '</p>' : ''}
            </div>

            <div class="p-gutter-sm rounded bg-[#FFFBEA] border border-amber-300/70 text-label-sm text-amber-950">
              Pendiente de confirmar: todavía no ha creado consultas ni descontado stock. Retómalo cuando quieras para seguir añadiendo mascotas o finalizarlo.
            </div>

            <div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm">
              <p class="text-label-sm text-light-outline">Actuaciones preparadas (\${(b.tasks || []).length})</p>
              \${(b.tasks || []).length ? (b.tasks || []).map(t => \`<div class="flex justify-between gap-2 text-label-md"><span class="truncate">\${escHtml(t.label)}</span><span class="font-mono shrink-0">\${fmtEuro(t.pvp)}</span></div>\`).join('') : '<p class="text-label-sm text-light-outline">Sin actuaciones añadidas todavía.</p>'}
              <div class="pt-1 mt-1 border-t border-light-outline-variant flex justify-between font-semibold">
                <span>Total estimado</span><span class="font-mono text-light-primary">\${fmtEuro(b.total || 0)}</span>
              </div>
            </div>

            <div class="flex flex-col gap-gutter-xs">
              <button type="button" id="hd-resume-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">play_arrow</span><span>Retomar y terminar lote</span>
              </button>
              <button type="button" id="hd-delete-draft-btn" class="w-full h-8 rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg/50 inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">delete</span><span>Eliminar lote en curso</span>
              </button>
            </div>

            <div class="pt-gutter-sm border-t border-light-outline-variant space-y-1.5">
              <p class="text-label-md text-light-on-surface font-medium">Mascotas en curso (\${(b.rows || []).length})</p>
              <div class="max-h-60 overflow-y-auto divide-y divide-light-outline-variant border border-light-outline-variant rounded">
                \${(b.rows || []).length ? (b.rows || []).map(r => {
                  const pet = getPetById(r.petId);
                  return \`<div class="px-2.5 py-2 text-body-sm bg-light-surface-container-lowest">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-medium text-light-on-surface truncate">\${escHtml(pet?.name || 'Mascota')}</span>
                      <span class="px-1.5 py-0.5 rounded-sm text-[10px] font-semibold \${r.leaveOpen ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-light-surface-container text-light-on-surface-variant'}">\${r.leaveOpen ? 'Quedará abierta' : 'Lista'}</span>
                    </div>
                    <p class="text-[11px] font-mono text-light-outline truncate">\${escHtml([r.newChip ? 'Chip ' + r.newChip : '', r.passportNo ? 'Pas. ' + r.passportNo : '', r.weight ? r.weight + ' kg' : ''].filter(Boolean).join(' · ') || pet?.species || '—')}</p>
                  </div>\`;
                }).join('') : '<p class="p-3 text-label-sm text-light-outline text-center">Sin mascotas añadidas todavía.</p>'}
              </div>
            </div>
          \`;

          document.getElementById('hd-resume-btn')?.addEventListener('click', () => {
            const rawDraft = (state.batchDrafts || []).find(x => x.id === b.id);
            if (rawDraft) resumeInProgressDraft(rawDraft);
          });
          document.getElementById('hd-delete-draft-btn')?.addEventListener('click', () => {
            const dlg = document.getElementById('delete-draft-dialog');
            document.getElementById('delete-draft-text').textContent = '¿Eliminar el lote en curso de ' + cli.name + ' (' + (b.rows || []).length + ' mascotas)? Esta acción no afecta a ninguna consulta ni factura ya registrada.';
            document.getElementById('delete-draft-cancel').onclick = () => dlg.close();
            document.getElementById('delete-draft-confirm').onclick = () => {
              dlg.close();
              state.batchDrafts = (state.batchDrafts || []).filter(x => x.id !== b.id);
              if (activeDraftId === b.id) activeDraftId = null;
              saveState(state);
              renderHistory();
              window.showGlobalToast?.('Lote en curso eliminado.');
            };
            dlg.showModal();
          });
          return;
        }

        const bs = getBatchBillingSummary(b);
        const billingHref = bs.primaryDoc
          ? '../facturacion/Facturacion.html?invoiceId=' + encodeURIComponent(bs.primaryDoc.id)
          : '../facturacion/Facturacion.html?clientId=' + encodeURIComponent(payer.id);

        panel.innerHTML = \`
          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-1.5">
              <span class="font-mono text-label-md font-semibold text-light-primary">\${escHtml(b.id)}</span>
              <span class="px-2 py-0.5 rounded-sm text-[11px] font-medium \${bs.cls}">\${escHtml(bs.label)}</span>
            </div>
            <h2 class="font-headline text-headline-md text-light-on-surface">\${escHtml(cli.name)}</h2>
            <p class="text-label-sm text-light-outline">\${escHtml(b.date || formatIsoDateEs(b.dateIso))} · \${escHtml(b.vet || '—')} · \${escHtml(b.visitType || 'Consulta')}</p>
            \${payer.id !== cli.id ? '<p class="text-label-sm text-status-waiting-fg">Pagador: ' + escHtml(payer.name) + '</p>' : ''}
          </div>

          <div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm">
            <p class="text-label-sm text-light-outline">Actuaciones (\${(b.tasks || []).length})</p>
            \${(b.tasks || []).map(t => \`<div class="flex justify-between gap-2 text-label-md"><span class="truncate">\${escHtml(t.label)}</span><span class="font-mono shrink-0">\${fmtEuro(t.pvp)}</span></div>\`).join('')}
            <div class="pt-1 mt-1 border-t border-light-outline-variant flex justify-between font-semibold">
              <span>Total lote</span><span class="font-mono text-light-primary">\${fmtEuro(b.total || 0)}</span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-gutter-xs">
            <button type="button" id="hd-pdf-btn" class="h-9 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center justify-center gap-1">
              <span class="material-symbols-outlined text-[16px]">picture_as_pdf</span><span>Parte PDF</span>
            </button>
            <button type="button" id="hd-csv-btn" class="h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
              <span class="material-symbols-outlined text-[16px]">table_view</span><span>Parte CSV</span>
            </button>
          </div>

          <div class="flex flex-col gap-gutter-xs">
            <a href="\${billingHref}" class="w-full h-8 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-primary hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
              <span class="material-symbols-outlined text-[16px]">receipt_long</span><span>Ver en Facturación</span>
            </a>
            \${bs.canEdit ? \`<button type="button" id="hd-edit-btn" class="w-full h-8 rounded border border-light-primary text-label-md text-light-primary hover:bg-light-secondary-container/40 inline-flex items-center justify-center gap-1"><span class="material-symbols-outlined text-[16px]">edit</span><span>Editar lote en borrador</span></button>\` : ''}
            <button type="button" id="hd-repeat-btn" class="w-full h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
              <span class="material-symbols-outlined text-[16px]">content_copy</span><span>Repetir en nuevo lote</span>
            </button>
          </div>

          <div class="pt-gutter-sm border-t border-light-outline-variant space-y-1.5">
            <p class="text-label-md text-light-on-surface font-medium">Mascotas y consultas (\${(b.rows || []).length})</p>
            <div class="max-h-64 overflow-y-auto divide-y divide-light-outline-variant border border-light-outline-variant rounded">
              \${(b.rows || []).map(r => {
                const liveVisit = r.visitId ? state.visits.find(v => v.id === r.visitId) : null;
                const st = liveVisit?.status || r.status || 'Finalizada';
                const href = liveVisit ? ('../consulta-visita/ConsultaVisita.html?visitId=' + encodeURIComponent(liveVisit.id) + '&from=lote') : ('../historial-clinico/HistorialClinico.html?petId=' + encodeURIComponent(r.petId));
                return \`<a href="\${href}" class="block px-2.5 py-2 hover:bg-light-surface-container-low text-body-sm">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-medium text-light-primary truncate">\${escHtml(r.petName || '—')}</span>
                    <span class="px-1.5 py-0.5 rounded-sm text-[10px] font-semibold \${badgeClassFor(st)}">\${escHtml(st)}</span>
                  </div>
                  <p class="text-[11px] font-mono text-light-outline truncate">\${escHtml([r.newChip ? 'Chip ' + r.newChip : '', r.passportNo ? 'Pas. ' + r.passportNo : '', r.weight ? r.weight + ' kg' : ''].filter(Boolean).join(' · ') || r.species || '—')}</p>
                </a>\`;
              }).join('')}
            </div>
          </div>
        \`;

        document.getElementById('hd-pdf-btn')?.addEventListener('click', () => triggerExport(b, 'pdf'));
        document.getElementById('hd-csv-btn')?.addEventListener('click', () => triggerExport(b, 'csv'));
        document.getElementById('hd-repeat-btn')?.addEventListener('click', () => loadBatchIntoEditor(b, false));
        document.getElementById('hd-edit-btn')?.addEventListener('click', () => loadBatchIntoEditor(b, true));
      }

      function loadBatchIntoEditor(b, isEdit) {
        editingBatchId = isEdit ? b.id : null;
        activeDraftId = null;
        batchClientId = b.clientId;
        batchPayerId = b.payerClientId || b.clientId;
        dateInp.value = isEdit ? (b.dateIso || todayIsoStr()) : todayIsoStr();
        vetSel.value = isEdit ? (b.vet || '') : '';
        if (b.visitTypeId && [...visitTypeSel.options].some(o => o.value === b.visitTypeId)) {
          visitTypeSel.value = b.visitTypeId;
          visitTypeUserTouched = true;
        }
        reasonInp.value = b.reason || '';
        reasonUserTouched = Boolean(b.reason);
        examInp.value = b.commonExam || '';
        anamnesisInp.value = b.commonAnamnesis || '';
        diagInp.value = b.commonDiagnosis || '';
        rxInp.value = b.commonRx || '';
        billingDestSel.value = isEdit ? 'batch-draft' : (getClientById(batchPayerId).monthlyRecapBilling ? 'per-visit-draft' : 'batch-draft');
        billingDestUserTouched = isEdit;
        batchTasks = clone(b.tasks || []);
        batchRows = isEdit ? (b.rows || []).map(r => ({
          petId: r.petId, weight: r.weight || '', note: r.note || '',
          lots: clone(r.lots || {}), newChip: r.newChip || '', passportNo: r.passportNo || '',
          testResults: clone(r.testResults || {}), skippedTaskIds: clone(r.skippedTaskIds || []),
          leaveOpen: r.status === 'En consulta',
        })) : [];
        document.getElementById('batch-result-box').hidden = true;
        document.getElementById('editing-batch-banner').hidden = !isEdit;
        document.getElementById('editing-batch-text').textContent = 'Editando lote ' + b.id;
        document.getElementById('tab-nuevo-label').textContent = isEdit ? ('Editando ' + b.id) : 'Nuevo lote';
        const badge = document.getElementById('batch-status-badge');
        badge.hidden = !isEdit;
        badge.textContent = isEdit ? ('Editando ' + b.id) : '';
        badge.className = 'px-2 py-0.5 rounded-sm text-label-sm bg-status-waiting-bg text-status-waiting-fg';
        setActiveTab('nuevo');
        syncClientAndPayerInputs();
        populateCatalogSelects();
        renderBatchTasks();
        renderPicker();
        renderBatchTable();
        window.showGlobalToast?.(isEdit ? ('Editando lote ' + b.id + ' en borrador.') : ('Actuaciones de ' + b.id + ' cargadas en nuevo lote.'));
      }

      document.getElementById('hist-search').addEventListener('input', renderHistory);
      document.getElementById('hist-status-filter').addEventListener('change', renderHistory);
      document.getElementById('hist-client-filter').addEventListener('change', renderHistory);
      document.getElementById('hist-vet-filter').addEventListener('change', renderHistory);

      // Cambio de pestañas accesible (click + flechas teclado)
      const tabBtns = [...document.querySelectorAll('.btab-btn')];
      function setActiveTab(tabKey) {
        activeTab = tabKey === 'historial' ? 'historial' : 'nuevo';
        document.getElementById('panel-nuevo').hidden = activeTab !== 'nuevo';
        document.getElementById('panel-historial').hidden = activeTab !== 'historial';
        tabBtns.forEach(btn => {
          const on = btn.dataset.btab === activeTab;
          btn.setAttribute('aria-selected', String(on));
          btn.tabIndex = on ? 0 : -1;
          btn.className = on
            ? 'btab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary font-headline text-title-md inline-flex items-center gap-2 whitespace-nowrap transition-colors'
            : 'btab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-2 whitespace-nowrap transition-colors';
        });
        if (activeTab === 'historial') renderHistory();
      }
      tabBtns.forEach((btn, idx) => {
        btn.addEventListener('click', () => setActiveTab(btn.dataset.btab));
        btn.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const next = tabBtns[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length];
            setActiveTab(next.dataset.btab);
            next.focus();
          }
        });
      });

      // Inicialización limpia: formulario vacío salvo cuando se abre desde un cliente o cita concreta
      const pickerSpEl = document.getElementById('picker-species');
      if (pickerSpEl) {
        pickerSpEl.innerHTML = '<option value="all">Todas las especies</option>' + getSpeciesCatalog().map(s => '<option value="' + escHtml(s.name) + '">' + escHtml(s.name) + '</option>').join('');
      }
      syncClientAndPayerInputs();
      applyTaskFormPreset('Implantación de microchip');
      renderTemplatesBar();
      renderDraftsDropdown();
      if (linkedApt && linkedApt.petId) {
        addPetToBatch(getPetById(linkedApt.petId));
      }
      refreshTariffsForClient();
      renderPicker();
      renderBatchTable();
      renderHistory();
      setActiveTab(activeTab);
    </script>
  </body>
</html>`;

const fullPath = path.join(outRoot, "screens/operacion-lote/OperacionLote.html");
fs.mkdirSync(path.dirname(fullPath), { recursive: true });
fs.writeFileSync(fullPath, html, "utf8");
console.log("Generated: screens/operacion-lote/OperacionLote.html", Buffer.byteLength(html, "utf8"), "bytes");
