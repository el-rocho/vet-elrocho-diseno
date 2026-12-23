import { typeRuntime } from './visit_types.mjs';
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

const html = `${renderHead("Realizar tareas en lote")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("lote")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin space-y-gutter-lg">
          <!-- Cabecera de Realizar tareas en lote -->
          <div class="flex flex-wrap items-center justify-between gap-gutter-md">
            <div class="flex items-center gap-gutter-md min-w-0">
              <a id="batch-back-btn" href="../agenda-principal/AgendaPrincipal.html" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center gap-1.5 shrink-0">
                <span class="material-symbols-outlined text-[18px]">arrow_back</span>
                <span id="batch-back-label">Agenda</span>
              </a>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <h1 class="font-headline text-headline-lg text-light-on-surface">Realizar tareas en lote</h1>
                  <span id="batch-status-badge" class="px-2 py-0.5 rounded-sm text-label-sm bg-status-consulting-bg text-status-consulting-fg">En curso</span>
                </div>
                <p class="text-body-sm text-light-outline mt-0.5">Combina una o varias tareas (vacunas, microchips, pasaportes, servicios o productos) y aplícalas en bloque a múltiples mascotas.</p>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-gutter-sm">
              <div id="resume-draft-wrap" hidden class="flex items-center gap-1.5">
                <select id="resume-draft-select" aria-label="Retomar lote guardado en curso" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"></select>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-gutter-xl items-start">
            <!-- Columna izquierda: 1. Datos comunes + 2. Tareas del lote + 3. Selección de mascotas -->
            <div class="min-w-0 space-y-gutter-lg">
              <!-- Bloque 1: Datos comunes del lote -->
              <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-md">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="font-headline text-headline-md text-light-on-surface">1. Datos comunes del lote</h2>
                  <span id="batch-client-pets-pill" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0 mascotas</span>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  <!-- Buscador alfabético de cliente -->
                  <div class="relative md:col-span-1">
                    <label for="b-client-search" class="block text-label-md text-light-on-surface mb-1">Cliente / Entidad *</label>
                    <div class="flex items-center gap-1.5 h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20">
                      <span class="material-symbols-outlined text-[16px] text-light-outline shrink-0">group</span>
                      <input id="b-client-search" type="search" autocomplete="off" placeholder="Buscar por nombre o DNI/CIF..." class="min-w-0 flex-1 bg-transparent border-0 p-0 text-body-sm text-light-on-surface focus:ring-0 focus:outline-none" />
                    </div>
                    <div id="b-client-results" hidden class="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 divide-y divide-light-outline-variant"></div>
                  </div>
                  <div>
                    <label for="b-date" class="block text-label-md text-light-on-surface mb-1">Fecha</label>
                    <input id="b-date" type="date" value="2026-12-17" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" />
                  </div>
                  <div>
                    <label for="b-vet" class="block text-label-md text-light-on-surface mb-1">Profesional</label>
                    <select id="b-vet" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
                  </div>
                </div>

                <div>
                  <label for="b-common-note" class="block text-label-sm text-light-outline mb-1">Nota clínica común (se registra en el historial de cada mascota)</label>
                  <input id="b-common-note" type="text" value="Exploración general previa sin incidencias. Tareas realizadas en lote." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                </div>
              </section>

              <!-- Bloque 2: Tareas a realizar en este lote (multi-tarea: vacunas, chips, pasaportes, servicios, ventas) -->
              <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-md">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-gutter-sm">
                    <h2 class="font-headline text-headline-md text-light-on-surface">2. Tareas del lote</h2>
                    <span id="batch-tasks-count-pill" class="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">0 tareas</span>
                  </div>
                  <p class="text-label-sm text-light-outline">Añade todas las tareas o productos que se aplicarán a cada mascota del lote.</p>
                </div>

                <!-- Formulario para añadir una tarea/servicio/venta al lote -->
                <form id="add-batch-task-form" class="p-gutter-md rounded bg-light-surface-container-low/70 border border-light-outline-variant space-y-gutter-sm">
                  <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[190px_minmax(0,1fr)_96px_80px] gap-gutter-sm items-end">
                    <div>
                      <label for="bt-type" class="block text-label-sm text-light-outline mb-1">Tipo de tarea *</label>
                      <select id="bt-type" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface">
                        <option value="Vacunación">Vacunación</option>
                        <option value="Desparasitación">Desparasitación</option>
                        <option value="Implantación de microchip">Implantación de microchip</option>
                        <option value="Generación de pasaporte">Generación de pasaporte</option>
                        <option value="Test rápido / Analítica">Test rápido / Analítica</option>
                        <option value="Servicio clínico general">Servicio clínico general</option>
                        <option value="Venta / Producto">Venta / Producto</option>
                      </select>
                    </div>
                    <div>
                      <label for="bt-label" class="block text-label-sm text-light-outline mb-1">Descripción de la tarea / concepto *</label>
                      <input id="bt-label" type="text" required value="Vacunación trivalente / polivalente" class="w-full h-9 px-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                    </div>
                    <div>
                      <label for="bt-pvp" class="block text-label-sm text-light-outline mb-1">PVP (€)</label>
                      <input id="bt-pvp" type="number" step="0.01" min="0" value="28.00" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-right" />
                    </div>
                    <div>
                      <label for="bt-iva" class="block text-label-sm text-light-outline mb-1">IVA</label>
                      <select id="bt-iva" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                        <option value="21">21%</option>
                        <option value="10">10%</option>
                      </select>
                    </div>
                  </div>

                  <!-- Campos condicionales: Medicamento CIMAVet (Vacunación / Desparasitación) -->
                  <div id="bt-med-fields" class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm pt-1">
                    <div>
                      <label for="bt-med-select" class="block text-label-sm text-light-outline mb-1">Vacuna / Medicamento CIMAVet</label>
                      <select id="bt-med-select" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"></select>
                    </div>
                    <div>
                      <label for="bt-common-lot" class="block text-label-sm text-light-outline mb-1">Lote común del fabricante</label>
                      <input id="bt-common-lot" type="text" value="ST-9021P" placeholder="Ej. A482B1" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm" />
                    </div>
                    <div>
                      <label for="bt-next-date" class="block text-label-sm text-light-outline mb-1">Próxima dosis recomendada</label>
                      <input id="bt-next-date" type="text" value="17 dic 2027" placeholder="Ej. 17 dic 2027" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm" />
                    </div>
                  </div>

                  <!-- Campos condicionales: Servicio del catálogo -->
                  <div id="bt-srv-fields" hidden class="pt-1">
                    <label for="bt-srv-select" class="block text-label-sm text-light-outline mb-1">Servicio del catálogo configurado</label>
                    <select id="bt-srv-select" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"></select>
                  </div>

                  <!-- Campos condicionales: Producto de catálogo (Venta / Producto) -->
                  <div id="bt-prod-fields" hidden class="pt-1">
                    <label for="bt-prod-select" class="block text-label-sm text-light-outline mb-1">Producto del catálogo (se descontará 1 ud. por mascota)</label>
                    <select id="bt-prod-select" class="w-full h-9 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"></select>
                  </div>

                  <div class="flex justify-end pt-1">
                    <button type="submit" id="add-batch-task-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                      <span class="material-symbols-outlined text-[18px]">add_task</span>
                      <span>Añadir tarea al lote</span>
                    </button>
                  </div>
                </form>

                <!-- Lista de tareas añadidas al lote -->
                <div id="batch-tasks-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden"></div>
                <div id="batch-tasks-empty" hidden class="p-gutter-lg rounded border border-dashed border-light-outline-variant text-center text-body-sm text-light-outline">
                  Aún no has añadido ninguna tarea al lote. Configura una tarea arriba y pulsa "Añadir tarea al lote".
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
                      <div id="scan-suggestions" hidden class="absolute left-0 right-0 mt-1 max-h-56 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 divide-y divide-light-outline-variant"></div>
                    </div>
                    <button type="submit" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low shrink-0">Añadir a la lista</button>
                  </form>
                  <span id="scan-feedback" class="text-label-sm text-light-outline"></span>
                </div>

                <!-- Panel desplegable de selección múltiple de mascotas del cliente (paginado) -->
                <div id="pet-picker-panel" class="px-gutter-xl py-gutter-md border-b border-light-outline-variant bg-light-surface-container-low/50 space-y-gutter-sm">
                  <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div class="flex flex-wrap items-center gap-gutter-xs">
                      <input id="picker-search" type="search" placeholder="Filtrar mascotas por nombre o chip..." class="h-8 w-56 px-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                      <select id="picker-species" class="h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-label-sm">
                        <option value="all">Todas las especies</option>
                        <option value="Perro">Solo perros</option>
                        <option value="Gato">Solo gatos</option>
                        <option value="Exótico">Exóticos</option>
                      </select>
                      <label class="inline-flex items-center gap-1.5 px-2 h-8 rounded bg-light-surface-container-lowest border border-light-outline-variant text-label-sm text-light-on-surface-variant cursor-pointer">
                        <input id="picker-no-chip" type="checkbox" class="rounded border-light-outline-variant text-light-primary focus:ring-light-primary" />
                        <span>Sin microchip</span>
                      </label>
                    </div>
                    <div class="flex items-center gap-gutter-xs">
                      <button type="button" id="picker-select-all-btn" class="h-8 px-gutter-md rounded border border-light-primary text-label-sm text-light-primary hover:bg-light-secondary-container/40">Seleccionar todo</button>
                      <button type="button" id="picker-add-checked-btn" class="h-8 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container">Añadir seleccionados</button>
                    </div>
                  </div>
                  <div id="picker-grid" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-1.5"></div>
                  <div id="picker-pagination" class="flex items-center justify-between text-label-sm text-light-outline pt-1"></div>
                </div>

                <!-- Lista editable de mascotas seleccionadas (con scroll vertical fluido para lotes grandes) -->
                <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.2fr)_80px_minmax(0,1.6fr)_36px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                  <span>Mascota</span><span>Peso (kg)</span><span>Observación por mascota</span><span></span>
                </div>
                <div id="batch-rows-list" class="divide-y divide-light-outline-variant max-h-[520px] overflow-y-auto"></div>
                <div id="batch-empty" hidden class="p-section text-center text-body-sm text-light-outline">
                  Aún no hay mascotas en este lote. Usa el escáner rápido o marca mascotas en el selector superior.
                </div>
              </section>
            </div>

            <!-- Columna derecha (340px): Resumen multi-tarea, Stock, Pagador y Confirmación -->
            <aside class="space-y-gutter-lg">
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                <h2 class="font-headline text-title-md text-light-on-surface">Resumen del lote</h2>
                <div class="space-y-1 text-body-sm">
                  <div class="flex justify-between gap-2"><span class="text-light-outline">Cliente</span><span id="sum-client" class="font-medium text-right truncate">—</span></div>
                  <div class="flex justify-between gap-2"><span class="text-light-outline">Tareas por mascota</span><span id="sum-tasks-count" class="font-mono font-semibold text-light-on-surface">0</span></div>
                  <div class="flex justify-between gap-2"><span class="text-light-outline">Mascotas en lote</span><span id="sum-count" class="font-mono font-semibold text-light-primary">0</span></div>
                  <div class="flex justify-between gap-2"><span class="text-light-outline">Líneas en factura</span><span id="sum-lines" class="font-mono">0</span></div>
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
                  <div id="b-payer-results" hidden class="absolute left-0 right-0 mt-1 max-h-44 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 divide-y divide-light-outline-variant"></div>
                  <p id="b-payer-diff-note" hidden class="text-label-sm text-status-waiting-fg">Pagador diferente al propietario de las mascotas</p>
                </div>

                <!-- Destino en facturación -->
                <div class="space-y-1">
                  <label for="b-billing-dest" class="block text-label-sm text-light-outline">Destino en Facturación (1 línea / tarea y mascota)</label>
                  <select id="b-billing-dest" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                    <option value="append-draft">Agrupar con otros lotes del pagador en borrador</option>
                    <option value="new-draft">Borrador independiente para este lote</option>
                    <option value="new-invoice">Emitir factura del lote</option>
                  </select>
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
                  <div class="flex flex-col gap-1.5">
                    <a id="batch-go-invoice" href="../facturacion/Facturacion.html" class="h-8 rounded bg-light-surface-container-lowest border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">receipt_long</span><span>Ver líneas en Facturación</span>
                    </a>
                    <button type="button" id="batch-pay-now-btn" class="h-8 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center justify-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">payments</span><span>Cobrar ahora</span>
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>

${renderPetModalHtml()}
${renderCheckoutModalHtml()}
${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
${typeRuntime(false)}
      initShell();
      initPreviewModal();

      const PICKER_PAGE_SIZE = 6;
      const from = urlParams.get('from');
      const paramClientId = urlParams.get('clientId');
      const paramAptId = urlParams.get('appointmentId');

      const backBtn = document.getElementById('batch-back-btn');
      const backLbl = document.getElementById('batch-back-label');
      if (from === 'cita') {
        backBtn.href = '../cita/Cita.html' + (paramAptId ? '?appointmentId=' + paramAptId : '');
        backLbl.textContent = 'Cita';
      } else if (from === 'agenda') {
        backBtn.href = '../agenda-principal/AgendaPrincipal.html';
        backLbl.textContent = 'Agenda';
      }

      // Multi-task Batch state
      let batchClientId = paramClientId || 'cli-shelter';
      let batchPayerId = batchClientId;
      // Each task: { id, type, label, pvp, iva, medId, commonLot, nextDate, prodId }
      let batchTasks = [];
      // Each pet row: { petId, weight, note, lots: { [taskId]: lot }, newChip, passportNo, testResults: { [taskId]: result } }
      let batchRows = [];
      let pickerPage = 1;
      let pickerChecked = new Set();
      let lastConfirmedInvoice = null;
      let activeDraftId = null;
      let taskSeq = 1;

      const vetSel = document.getElementById('b-vet');
      vetSel.innerHTML = buildStaffOptionsHtml(getClinicalStaff(), getActiveUserStaff().name, { valueField: 'name', showRole: true });

      const medSel = document.getElementById('bt-med-select');
      const prodSel = document.getElementById('bt-prod-select');
      const srvSel = document.getElementById('bt-srv-select');

      function populateCatalogSelects() {
        medSel.innerHTML = state.medications.map(m => \`<option value="\${m.id}" data-lot="\${escHtml(m.batch)}" data-pvp="\${m.pvp}" data-iva="\${m.iva}">\${escHtml(m.name)} (Stock: \${m.stock} · Lote \${escHtml(m.batch)})</option>\`).join('');
        prodSel.innerHTML = state.products.map(p => \`<option value="\${p.id}" data-name="\${escHtml(p.name)}" data-pvp="\${p.pvp}" data-iva="\${p.iva}">\${escHtml(p.name)} · \${fmtEuro(p.pvp)} (Stock: \${p.stock})</option>\`).join('');
        srvSel.innerHTML = getActiveServices().map(s => \`<option value="\${s.id}" data-name="\${escHtml(s.name)}" data-pvp="\${s.pvp}" data-shelter-pvp="\${s.shelterPvp != null ? s.shelterPvp : ''}" data-iva="\${s.iva ?? 21}">[\${escHtml(s.type)}] \${escHtml(s.name)} · \${fmtEuro(s.pvp)}\${s.shelterPvp != null ? ' (Conv. ' + fmtEuro(s.shelterPvp) + ')' : ''}</option>\`).join('');
      }
      populateCatalogSelects();

      const TASK_PRESETS = {
        'Vacunación': { label: 'Vacunación trivalente / polivalente', pvp: 28.0, iva: 21, medId: 'med10', showMed: true, showProd: false, showSrv: false },
        'Desparasitación': { label: 'Desparasitación interna / externa', pvp: 18.9, iva: 10, medId: 'med10', showMed: true, showProd: false, showSrv: false },
        'Implantación de microchip': { label: 'Implantación microchip + alta RIAC', pvp: 38.0, iva: 21, medId: null, showMed: false, showProd: false, showSrv: false },
        'Generación de pasaporte': { label: 'Emisión de pasaporte europeo', pvp: 22.0, iva: 21, medId: null, showMed: false, showProd: false, showSrv: false },
        'Test rápido / Analítica': { label: 'Test rápido FeLV / FIV', pvp: 24.0, iva: 21, medId: null, showMed: false, showProd: false, showSrv: false },
        'Servicio clínico general': { label: 'Consulta clínica general', pvp: 38.0, iva: 21, medId: null, showMed: false, showProd: false, showSrv: true },
        'Venta / Producto': { label: '', pvp: 0, iva: 21, medId: null, showMed: false, showProd: true, showSrv: false },
      };

      function taskBadgeClass(type) {
        if (type === 'Vacunación' || type === 'Desparasitación') return 'bg-light-secondary-container text-light-on-secondary-container';
        if (type === 'Implantación de microchip' || type === 'Generación de pasaporte') return 'bg-status-consulting-bg text-status-consulting-fg';
        if (type === 'Venta / Producto') return 'bg-status-waiting-bg text-status-waiting-fg';
        return 'bg-light-surface-container text-light-on-surface-variant';
      }

      function applySelectedServiceToTaskForm() {
        const opt = srvSel.selectedOptions[0];
        if (!opt) return;
        const curCli = getClientById(document.getElementById('b-client')?.value);
        const isShelter = curCli && curCli.type === 'Refugio / Protectora';
        const price = (isShelter && opt.dataset.shelterPvp !== '') ? Number(opt.dataset.shelterPvp) : Number(opt.dataset.pvp || 0);
        document.getElementById('bt-label').value = opt.dataset.name || 'Servicio en lote';
        document.getElementById('bt-pvp').value = price.toFixed(2);
        document.getElementById('bt-iva').value = String(opt.dataset.iva || 21);
      }

      function applyTaskFormPreset(type) {
        const p = TASK_PRESETS[type] || TASK_PRESETS['Vacunación'];
        document.getElementById('bt-med-fields').hidden = !p.showMed;
        document.getElementById('bt-prod-fields').hidden = !p.showProd;
        document.getElementById('bt-srv-fields').hidden = !p.showSrv;
        if (p.showSrv) {
          applySelectedServiceToTaskForm();
          return;
        }
        if (p.showProd) {
          const opt = prodSel.selectedOptions[0];
          if (opt) {
            document.getElementById('bt-label').value = opt.dataset.name || 'Producto en lote';
            document.getElementById('bt-pvp').value = Number(opt.dataset.pvp || 0).toFixed(2);
            document.getElementById('bt-iva').value = String(opt.dataset.iva || 21);
          }
          return;
        }
        document.getElementById('bt-label').value = p.label;
        document.getElementById('bt-pvp').value = p.pvp.toFixed(2);
        document.getElementById('bt-iva').value = String(p.iva);
        if (p.showMed && p.medId) {
          medSel.value = p.medId;
          const opt = medSel.selectedOptions[0];
          if (opt) document.getElementById('bt-common-lot').value = opt.dataset.lot || 'A482B1';
        }
      }

      document.getElementById('bt-type').addEventListener('change', (e) => applyTaskFormPreset(e.target.value));
      medSel.addEventListener('change', () => {
        const opt = medSel.selectedOptions[0];
        if (opt && opt.dataset.lot) document.getElementById('bt-common-lot').value = opt.dataset.lot;
      });
      srvSel.addEventListener('change', () => {
        if (document.getElementById('bt-type').value !== 'Servicio clínico general') return;
        applySelectedServiceToTaskForm();
      });
      prodSel.addEventListener('change', () => {
        if (document.getElementById('bt-type').value !== 'Venta / Producto') return;
        const opt = prodSel.selectedOptions[0];
        if (opt) {
          document.getElementById('bt-label').value = opt.dataset.name || 'Producto en lote';
          document.getElementById('bt-pvp').value = Number(opt.dataset.pvp || 0).toFixed(2);
          document.getElementById('bt-iva').value = String(opt.dataset.iva || 21);
        }
      });

      function ensureRowFieldsForTasks(row) {
        row.lots = row.lots || {};
        row.testResults = row.testResults || {};
        batchTasks.forEach(t => {
          if ((t.type === 'Vacunación' || t.type === 'Desparasitación') && row.lots[t.id] === undefined) {
            row.lots[t.id] = t.commonLot || 'A482B1';
          }
          if (t.type === 'Test rápido / Analítica' && row.testResults[t.id] === undefined) {
            row.testResults[t.id] = 'Negativo';
          }
        });
      }

      function addTaskToBatch(taskObj) {
        const t = {
          id: taskObj.id || ('bt-' + (taskSeq++)),
          type: taskObj.type,
          label: (taskObj.label || taskObj.type).trim(),
          pvp: Math.max(0, Number(taskObj.pvp) || 0),
          iva: Number(taskObj.iva) === 10 ? 10 : 21,
          medId: taskObj.medId || null,
          commonLot: taskObj.commonLot || '',
          nextDate: taskObj.nextDate || '17 dic 2027',
          prodId: taskObj.prodId || null,
        };
        batchTasks.push(t);
        batchRows.forEach(ensureRowFieldsForTasks);
        renderBatchTasks();
        renderBatchTable();
      }

      document.getElementById('add-batch-task-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const type = document.getElementById('bt-type').value;
        const isMed = type === 'Vacunación' || type === 'Desparasitación';
        const isProd = type === 'Venta / Producto';
        addTaskToBatch({
          type,
          label: document.getElementById('bt-label').value.trim() || type,
          pvp: parseFloat(document.getElementById('bt-pvp').value) || 0,
          iva: Number(document.getElementById('bt-iva').value) === 10 ? 10 : 21,
          medId: isMed ? medSel.value : null,
          commonLot: isMed ? (document.getElementById('bt-common-lot').value.trim() || 'A482B1') : '',
          nextDate: isMed ? (document.getElementById('bt-next-date').value.trim() || '17 dic 2027') : '',
          prodId: isProd ? prodSel.value : null,
        });
        if (window.showGlobalToast) window.showGlobalToast('Tarea añadida al lote: ' + (document.getElementById('bt-label').value.trim() || type));
      });

      function renderBatchTasks() {
        const listEl = document.getElementById('batch-tasks-list');
        const emptyEl = document.getElementById('batch-tasks-empty');
        document.getElementById('batch-tasks-count-pill').textContent = batchTasks.length + (batchTasks.length === 1 ? ' tarea' : ' tareas');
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
          const prod = t.prodId ? state.products.find(p => p.id === t.prodId) : null;
          const meta = med
            ? (med.name + ' · Lote ' + t.commonLot + ' · Próx. ' + t.nextDate)
            : (prod ? ('Catálogo · Stock actual: ' + prod.stock + ' ud.') : (t.type === 'Implantación de microchip' ? 'Solicita Nº microchip por mascota' : (t.type === 'Generación de pasaporte' ? 'Solicita Nº pasaporte por mascota' : 'Aplicada a cada mascota seleccionada')));
          return \`<div class="px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm bg-light-surface-container-lowest hover:bg-light-surface-container-low/50">
            <div class="flex items-center gap-gutter-sm min-w-0 flex-1">
              <span class="px-2 py-0.5 rounded-sm text-label-sm font-medium shrink-0 \${taskBadgeClass(t.type)}">\${escHtml(t.type)}</span>
              <div class="min-w-0">
                <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(t.label)}</p>
                <p class="text-label-sm text-light-outline truncate">\${escHtml(meta)}</p>
              </div>
            </div>
            <div class="flex items-center gap-gutter-sm shrink-0">
              <label class="inline-flex items-center gap-1 text-label-sm text-light-outline">
                <span>PVP</span>
                <input type="number" step="0.01" min="0" data-bt-pvp="\${idx}" value="\${t.pvp.toFixed(2)}" class="bt-inline-pvp w-20 h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" />
                <span>€</span>
              </label>
              <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container font-mono text-label-sm text-light-on-surface-variant">IVA \${t.iva}%</span>
              <button type="button" data-rm-task="\${idx}" title="Quitar tarea del lote" class="w-7 h-7 rounded text-light-outline hover:text-status-cancelled-fg hover:bg-status-cancelled-bg flex items-center justify-center">
                <span class="material-symbols-outlined text-[16px]">delete</span>
              </button>
            </div>
          </div>\`;
        }).join('');

        listEl.querySelectorAll('.bt-inline-pvp').forEach(inp => {
          inp.addEventListener('input', () => {
            const idx = Number(inp.dataset.btPvp);
            batchTasks[idx].pvp = Math.max(0, parseFloat(inp.value) || 0);
            updateSummary();
          });
        });
        listEl.querySelectorAll('[data-rm-task]').forEach(btn => {
          btn.addEventListener('click', () => {
            batchTasks.splice(Number(btn.dataset.rmTask), 1);
            renderBatchTasks();
            renderBatchTable();
          });
        });
      }

      // Alphabetical searchable picker helper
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
              <div class="min-w-0"><p class="text-body-sm font-medium truncate">\${escHtml(c.name)}</p><p class="text-label-sm font-mono text-light-outline">\${escHtml(c.dni)}</p></div>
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
            inputEl.value = getClientById(getSelectedId()).name;
          }
        });
      }

      const bClientInput = document.getElementById('b-client-search');
      const bPayerInput = document.getElementById('b-payer-search');

      function syncClientAndPayerInputs() {
        const cli = getClientById(batchClientId);
        const payer = getClientById(batchPayerId);
        bClientInput.value = cli.name;
        bPayerInput.value = payer.name;
        document.getElementById('b-payer-diff-note').hidden = (batchClientId === batchPayerId);
        const totalPets = state.pets.filter(p => p.clientId === batchClientId).length;
        document.getElementById('batch-client-pets-pill').textContent = totalPets + (totalPets === 1 ? ' mascota' : ' mascotas');
      }

      bindClientAutocomplete(bClientInput, document.getElementById('b-client-results'), () => batchClientId, (cid) => {
        batchClientId = cid;
        batchPayerId = cid;
        batchRows = [];
        pickerChecked.clear();
        pickerPage = 1;
        syncClientAndPayerInputs();
        renderPicker();
        renderBatchTable();
      });

      bindClientAutocomplete(bPayerInput, document.getElementById('b-payer-results'), () => batchPayerId, (cid) => {
        batchPayerId = cid;
        syncClientAndPayerInputs();
        updateSummary();
      });

      function addPetToBatch(pet) {
        if (!pet || batchRows.some(r => r.petId === pet.id)) return false;
        const row = {
          petId: pet.id,
          weight: String(pet.weight).replace('.', ','),
          lots: {},
          newChip: pet.chip && pet.chip !== 'Pendiente' ? pet.chip : '',
          passportNo: '',
          testResults: {},
          note: '',
        };
        ensureRowFieldsForTasks(row);
        batchRows.push(row);
        return true;
      }

      // Picker for owner's pets (handles 105+ shelter pets cleanly)
      function getPickerPets() {
        const q = document.getElementById('picker-search').value.trim().toLowerCase();
        const sp = document.getElementById('picker-species').value;
        const noChip = document.getElementById('picker-no-chip').checked;
        return state.pets
          .filter(p => p.clientId === batchClientId)
          .filter(p => sp === 'all' || p.species === sp)
          .filter(p => !noChip || !p.chip || p.chip === 'Pendiente')
          .filter(p => !q || p.name.toLowerCase().includes(q) || (p.chip || '').toLowerCase().includes(q))
          .sort((a, b) => a.name.localeCompare(b.name, 'es'));
      }

      function renderPicker() {
        const pets = getPickerPets();
        const totalPages = Math.max(1, Math.ceil(pets.length / PICKER_PAGE_SIZE));
        if (pickerPage > totalPages) pickerPage = totalPages;
        const slice = pets.slice((pickerPage - 1) * PICKER_PAGE_SIZE, pickerPage * PICKER_PAGE_SIZE);
        const inBatch = new Set(batchRows.map(r => r.petId));

        const grid = document.getElementById('picker-grid');
        grid.innerHTML = slice.length ? slice.map(p => {
          const added = inBatch.has(p.id);
          const checked = added || pickerChecked.has(p.id);
          return \`<label class="flex items-center gap-2 p-2 rounded border \${added ? 'border-light-primary bg-light-secondary-container/35' : 'border-light-outline-variant bg-light-surface-container-lowest'} cursor-pointer text-body-sm">
            <input type="checkbox" data-pick-id="\${p.id}" \${checked ? 'checked' : ''} \${added ? 'disabled' : ''} class="pick-chk rounded border-light-outline-variant text-light-primary focus:ring-light-primary shrink-0" />
            <div class="min-w-0 flex-1">
              <p class="font-medium text-light-on-surface truncate">\${escHtml(p.name)} <span class="text-label-sm font-normal text-light-outline">· \${escHtml(p.species)}</span></p>
              <p class="text-[11px] font-mono text-light-outline truncate">\${escHtml(p.chip)}</p>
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
          <span class="font-mono">Mostrando \${start}–\${end} de \${pets.length} mascotas del cliente</span>
          <div class="flex items-center gap-1">
            <button type="button" id="pk-prev" \${pickerPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Anterior</button>
            <span class="font-mono px-1.5">\${pickerPage}/\${totalPages}</span>
            <button type="button" id="pk-next" \${pickerPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Siguiente</button>
          </div>
        \`;
        document.getElementById('pk-prev')?.addEventListener('click', () => { if (pickerPage > 1) { pickerPage--; renderPicker(); } });
        document.getElementById('pk-next')?.addEventListener('click', () => { if (pickerPage < totalPages) { pickerPage++; renderPicker(); } });
      }

      document.getElementById('picker-search').addEventListener('input', () => { pickerPage = 1; renderPicker(); });
      document.getElementById('picker-species').addEventListener('change', () => { pickerPage = 1; renderPicker(); });
      document.getElementById('picker-no-chip').addEventListener('change', () => { pickerPage = 1; renderPicker(); });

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

      // Live autocomplete dropdown for scan/name input
      const scanInput = document.getElementById('scan-pet-input');
      const scanSuggestions = document.getElementById('scan-suggestions');
      const scanFeedback = document.getElementById('scan-feedback');

      function getScanMatches(rawQuery) {
        const q = (rawQuery || '').trim().toLowerCase();
        if (!q) return [];
        return state.pets
          .filter(p => p.clientId === batchClientId)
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
          scanFeedback.textContent = 'Añadida: ' + pet.name + ' (' + pet.chip + ')';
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
          scanSuggestions.innerHTML = '<div class="px-gutter-md py-gutter-sm text-label-md text-light-outline">Sin mascotas del cliente coincidentes con "' + escHtml(q) + '".</div>';
          scanSuggestions.hidden = false;
          return;
        }
        scanSuggestions.innerHTML = hits.map(p => {
          const added = inBatch.has(p.id);
          return \`<button type="button" data-scan-pet="\${p.id}" class="scan-opt w-full text-left px-gutter-md py-gutter-sm hover:bg-light-surface-container-low flex items-center justify-between gap-2 \${added ? 'opacity-65' : ''}">
            <div class="min-w-0">
              <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(p.name)} <span class="text-label-sm font-normal text-light-outline">· \${escHtml(p.species)} (\${escHtml(p.breed)})</span></p>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(p.chip)}</p>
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
        if (!scanSuggestions.hidden && !scanSuggestions.contains(e.target) && e.target !== scanInput) {
          scanSuggestions.hidden = true;
        }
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

      // Render dynamic multi-task pet rows
      function renderBatchTable() {
        document.getElementById('selected-count-heading').textContent = String(batchRows.length);
        const listEl = document.getElementById('batch-rows-list');
        const emptyEl = document.getElementById('batch-empty');

        const medTasks = batchTasks.filter(t => t.type === 'Vacunación' || t.type === 'Desparasitación');
        const hasChipTask = batchTasks.some(t => t.type === 'Implantación de microchip');
        const hasPassportTask = batchTasks.some(t => t.type === 'Generación de pasaporte');
        const testTasks = batchTasks.filter(t => t.type === 'Test rápido / Analítica');

        if (!batchRows.length) {
          listEl.innerHTML = '';
          emptyEl.hidden = false;
          updateSummary();
          return;
        }
        emptyEl.hidden = true;

        listEl.innerHTML = batchRows.map((r, idx) => {
          ensureRowFieldsForTasks(r);
          const pet = getPetById(r.petId);
          if (!pet) return '';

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
            detailControls.push(\`<div class="flex items-center gap-1.5 min-w-0">
              <span class="text-label-sm text-light-outline shrink-0">Microchip:</span>
              <input type="text" data-ridx="\${idx}" data-field="newChip" value="\${escHtml(r.newChip)}" placeholder="941000028101... (Enter = sig.)" class="row-input chip-row-input min-w-0 flex-1 h-7 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
            </div>\`);
          }
          if (hasPassportTask) {
            detailControls.push(\`<div class="flex items-center gap-1.5 min-w-0">
              <span class="text-label-sm text-light-outline shrink-0">Pasaporte:</span>
              <input type="text" data-ridx="\${idx}" data-field="passportNo" value="\${escHtml(r.passportNo || '')}" placeholder="ES-28-... (Enter = sig.)" class="row-input pass-row-input min-w-0 flex-1 h-7 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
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
            </div>\`);
          });

          return \`<div class="px-gutter-md py-gutter-sm space-y-2 hover:bg-light-surface-container-low/30">
            <div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1.2fr)_80px_minmax(0,1.6fr)_36px] gap-gutter-sm items-center">
              <div class="min-w-0">
                <p class="text-body-sm font-medium text-light-on-surface truncate">\${idx + 1}. \${escHtml(pet.name)} <span class="text-label-sm font-normal text-light-outline">· \${escHtml(pet.species)}</span></p>
                <p class="text-[11px] font-mono text-light-outline truncate">\${escHtml(pet.breed)} · \${escHtml(pet.chip)}</p>
              </div>
              <input type="text" data-ridx="\${idx}" data-field="weight" value="\${escHtml(r.weight)}" class="row-input min-w-0 w-full h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-label-md text-right" />
              <input type="text" data-ridx="\${idx}" data-field="note" value="\${escHtml(r.note)}" placeholder="Observación individual (opcional)..." class="row-input min-w-0 w-full h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
              <button type="button" data-rm-row="\${idx}" title="Quitar mascota del lote" class="w-7 h-7 rounded text-light-outline hover:text-status-cancelled-fg flex items-center justify-center justify-self-end"><span class="material-symbols-outlined text-[16px]">close</span></button>
            </div>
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
            const idx = Number(el.dataset.ridx);
            batchRows[idx].lots[el.dataset.lotTid] = el.value;
          });
        });
        listEl.querySelectorAll('.row-test-input').forEach(el => {
          el.addEventListener('change', () => {
            const idx = Number(el.dataset.ridx);
            batchRows[idx].testResults[el.dataset.testTid] = el.value;
            renderBatchTable();
          });
        });

        // Auto-advance Enter key on Microchip & Passport inputs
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

        // "Aplicar lote a las filas siguientes" per vaccine/deworming task
        listEl.querySelectorAll('.prop-lot-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const startIdx = Number(btn.dataset.propLotIdx);
            const tid = btn.dataset.propLotTid;
            const lotVal = batchRows[startIdx].lots[tid] || '';
            for (let j = startIdx + 1; j < batchRows.length; j++) {
              batchRows[j].lots[tid] = lotVal;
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

      function updateSummary() {
        const cli = getClientById(batchClientId);
        const nPets = batchRows.length;
        const nTasks = batchTasks.length;
        const totalLines = nPets * nTasks;

        document.getElementById('sum-client').textContent = cli.name;
        document.getElementById('sum-tasks-count').textContent = String(nTasks);
        document.getElementById('sum-count').textContent = String(nPets);
        document.getElementById('sum-lines').textContent = totalLines + (nTasks > 0 && nPets > 0 ? ' (' + nTasks + ' × ' + nPets + ')' : '');

        // Task breakdown
        const bdEl = document.getElementById('sum-tasks-breakdown');
        if (!nTasks) {
          bdEl.innerHTML = '<p class="text-label-sm text-light-outline">Sin tareas añadidas aún.</p>';
        } else {
          bdEl.innerHTML = batchTasks.map(t => \`<div class="flex items-center justify-between gap-2">
            <span class="text-light-on-surface-variant truncate">\${escHtml(t.label)}</span>
            <span class="font-mono text-light-on-surface shrink-0">\${fmtEuro(t.pvp * nPets)}</span>
          </div>\`).join('');
        }

        // Multi-IVA calculation
        const virtualItems = [];
        batchTasks.forEach(t => {
          if (nPets > 0) virtualItems.push({ qty: nPets, unitPrice: t.pvp, iva: t.iva });
        });
        const br = calcInvoiceBreakdown(virtualItems);
        const totalsBox = document.getElementById('sum-totals-box');
        totalsBox.innerHTML = \`
          \${br.base10 > 0 ? \`<div class="flex justify-between"><span class="text-light-outline">Base / IVA 10%</span><span class="font-mono">\${fmtEuro(br.base10)} / \${fmtEuro(br.iva10)}</span></div>\` : ''}
          \${br.base21 > 0 ? \`<div class="flex justify-between"><span class="text-light-outline">Base / IVA 21%</span><span class="font-mono">\${fmtEuro(br.base21)} / \${fmtEuro(br.iva21)}</span></div>\` : ''}
          \${br.total === 0 ? '<div class="flex justify-between"><span class="text-light-outline">Base imponible</span><span class="font-mono">0,00 €</span></div>' : ''}
          <div class="flex justify-between items-center pt-1 border-t border-light-outline-variant">
            <span class="text-title-md">Total lote</span>
            <span id="sum-total" class="font-mono text-headline-md text-light-primary">\${fmtEuro(br.total)}</span>
          </div>
        \`;

        document.getElementById('confirm-batch-label').textContent = (nPets && nTasks)
          ? ('Confirmar y registrar (' + nTasks + (nTasks === 1 ? ' tarea · ' : ' tareas · ') + nPets + ' masc.)')
          : 'Confirmar y registrar lote';

        // Stock warnings across all medications & products in batchTasks
        const warnings = [];
        if (nPets > 0) {
          const medNeed = {};
          const prodNeed = {};
          batchTasks.forEach(t => {
            if (t.medId) medNeed[t.medId] = (medNeed[t.medId] || 0) + nPets;
            if (t.prodId) prodNeed[t.prodId] = (prodNeed[t.prodId] || 0) + nPets;
          });
          Object.entries(medNeed).forEach(([mid, need]) => {
            const m = state.medications.find(x => x.id === mid);
            if (m && m.stock < need) warnings.push(m.name + ' (stock: ' + m.stock + ', necesitas ' + need + ')');
          });
          Object.entries(prodNeed).forEach(([pid, need]) => {
            const p = state.products.find(x => x.id === pid);
            if (p && p.stock < need) warnings.push(p.name + ' (stock: ' + p.stock + ', necesitas ' + need + ')');
          });
        }
        const stockWarn = document.getElementById('sum-stock-warning');
        if (warnings.length) {
          document.getElementById('sum-stock-warning-text').textContent = 'Stock insuficiente en: ' + warnings.join('; ') + '. Se registrará igualmente y quedará a 0.';
          stockWarn.hidden = false;
        } else stockWarn.hidden = true;

        // Duplicate microchip check when any microchip task is included
        const dupWarn = document.getElementById('sum-dup-warning');
        let hasDupChip = false;
        if (batchTasks.some(t => t.type === 'Implantación de microchip') && nPets > 0) {
          const seen = new Set();
          const dups = [];
          batchRows.forEach(r => {
            const c = (r.newChip || '').trim();
            if (c) {
              if (seen.has(c)) dups.push(c);
              seen.add(c);
            }
          });
          if (dups.length) {
            hasDupChip = true;
            document.getElementById('sum-dup-warning-text').textContent = 'Microchip duplicado en el lote: ' + dups.join(', ');
            dupWarn.hidden = false;
          } else dupWarn.hidden = true;
        } else dupWarn.hidden = true;

        document.getElementById('confirm-batch-btn').disabled = (nPets === 0 || nTasks === 0 || hasDupChip);
      }

      // Save / Resume multi-task batch draft
      function renderDraftsDropdown() {
        const wrap = document.getElementById('resume-draft-wrap');
        const sel = document.getElementById('resume-draft-select');
        const drafts = state.batchDrafts || [];
        if (!drafts.length) { wrap.hidden = true; return; }
        wrap.hidden = false;
        sel.innerHTML = '<option value="">Retomar lote en curso (' + drafts.length + ')...</option>' +
          drafts.map(d => \`<option value="\${d.id}">\${escHtml(d.label)} (\${(d.rows || []).length} masc.)</option>\`).join('');
      }

      document.getElementById('save-batch-draft-btn').addEventListener('click', () => {
        const cli = getClientById(batchClientId);
        const draftObj = {
          id: activeDraftId || ('bd-' + Date.now()),
          label: cli.name + ' · ' + batchTasks.length + (batchTasks.length === 1 ? ' tarea' : ' tareas'),
          clientId: batchClientId,
          payerClientId: batchPayerId,
          date: document.getElementById('b-date').value,
          vet: vetSel.value,
          commonNote: document.getElementById('b-common-note').value,
          tasks: clone(batchTasks),
          rows: clone(batchRows),
        };
        activeDraftId = draftObj.id;
        const idx = state.batchDrafts.findIndex(x => x.id === draftObj.id);
        if (idx >= 0) state.batchDrafts[idx] = draftObj;
        else state.batchDrafts.unshift(draftObj);
        saveState(state);
        renderDraftsDropdown();
        const badge = document.getElementById('batch-status-badge');
        badge.textContent = 'Lote guardado en curso';
        badge.className = 'px-2 py-0.5 rounded-sm text-label-sm bg-status-waiting-bg text-status-waiting-fg';
        if (window.showGlobalToast) window.showGlobalToast('Lote guardado en curso (' + batchTasks.length + ' tareas · ' + batchRows.length + ' mascotas).');
      });

      document.getElementById('resume-draft-select').addEventListener('change', (e) => {
        const d = (state.batchDrafts || []).find(x => x.id === e.target.value);
        if (!d) return;
        activeDraftId = d.id;
        batchClientId = d.clientId;
        batchPayerId = d.payerClientId;
        document.getElementById('b-date').value = d.date || '2026-12-17';
        vetSel.value = d.vet || (getClinicalStaff()[0]?.name || getActiveUserStaff().name);
        document.getElementById('b-common-note').value = d.commonNote || '';
        batchTasks = Array.isArray(d.tasks) ? clone(d.tasks) : [];
        batchRows = clone(d.rows || []);
        batchRows.forEach(ensureRowFieldsForTasks);
        syncClientAndPayerInputs();
        renderBatchTasks();
        renderPicker();
        renderBatchTable();
      });

      // Confirm multi-task batch: clinical records + individual billing lines per pet & task + stock deduction
      document.getElementById('confirm-batch-btn').addEventListener('click', () => {
        if (!batchRows.length || !batchTasks.length) return;
        const vet = vetSel.value;
        const commonNote = document.getElementById('b-common-note').value.trim();
        const dest = document.getElementById('b-billing-dest').value;
        const dateLabel = '17 dic 2026';

        const newLines = [];
        const batchVisitIds = [];
        const hasChipTask = batchTasks.some(t => t.type === 'Implantación de microchip');
        const hasPassportTask = batchTasks.some(t => t.type === 'Generación de pasaporte');

        batchRows.forEach(r => {
          const firstLine = newLines.length;
          const pet = getPetById(r.petId);
          if (!pet) return;

          // Update pet weight & chip
          pet.lastVisit = dateLabel;
          if (r.weight) {
            const wNum = parseFloat(String(r.weight).replace(',', '.'));
            if (Number.isFinite(wNum) && wNum > 0) pet.weight = wNum;
          }
          if (hasChipTask && r.newChip && r.newChip.trim()) {
            pet.chip = r.newChip.trim();
          }
          if (hasPassportTask && r.passportNo && r.passportNo.trim()) {
            pet.passport = r.passportNo.trim().toUpperCase();
          }

          const petConcepts = [];
          const petDetails = [];
          const petTests = [];
          let petTotal = 0;

          batchTasks.forEach(t => {
            const isMed = t.type === 'Vacunación' || t.type === 'Desparasitación';
            const isProd = t.type === 'Venta / Producto';
            const med = t.medId ? state.medications.find(m => m.id === t.medId) : null;
            const lot = isMed ? (r.lots[t.id] || t.commonLot || '') : '';
            const extraDetail =
              isMed && lot ? ('Lote ' + lot) :
              (t.type === 'Implantación de microchip' && r.newChip ? ('Chip ' + r.newChip.trim()) :
              (t.type === 'Generación de pasaporte' && r.passportNo ? ('Pasaporte ' + r.passportNo.trim()) :
              (t.type === 'Test rápido / Analítica' ? ('Resultado: ' + (r.testResults[t.id] || 'Negativo')) : '')));

            petDetails.push(t.label + (extraDetail ? ' (' + extraDetail + ')' : ''));
            petTotal += t.pvp;

            if (isMed) {
              state.vaccines.unshift({
                petId: pet.id,
                name: (med ? med.name : t.label) + ' (Lote)',
                date: dateLabel,
                next: t.nextDate || '17 dic 2027',
                batch: lot,
                vet,
                status: 'Vigente',
              });
            }
            if (t.type === 'Test rápido / Analítica') {
              petTests.push({
                id: 't-' + Date.now() + '-' + pet.id + '-' + t.id,
                name: t.label,
                kind: 'Test rápido (Lote)',
                date: dateLabel,
                status: 'Disponible',
                summary: 'Resultado: ' + (r.testResults[t.id] || 'Negativo') + (r.note ? ' · ' + r.note : ''),
              });
            }

            petConcepts.push({
              id: 'con-' + Date.now() + '-' + t.id,
              kind: isMed ? 'Medicamento' : (isProd ? 'Producto' : 'Servicio'),
              name: t.label + ' · ' + pet.name,
              qty: 1,
              unitPrice: t.pvp,
              iva: t.iva,
              refId: t.medId || t.prodId || null,
            });

            // 1 individual billing line per task & pet
            newLines.push({
              desc: t.label + ' · ' + pet.name + (extraDetail ? ' (' + extraDetail + ')' : ''),
              qty: 1,
              unitPrice: t.pvp,
              iva: t.iva,
            });
          });

          const taskSummary = batchTasks.map(t => t.label).join(' + ');
          const batchVisitId = nextClinicalId('visits', 'V-2026-L', 999);
          newLines.slice(firstLine).forEach(line => { line.visitId = batchVisitId; });
          batchVisitIds.push(batchVisitId);
          state.visits.unshift({
            id: batchVisitId,
            petId: pet.id,
            clientId: pet.clientId,
            payerClientId: batchPayerId,
            date: dateLabel,
            time: '12:30',
            ...catalog.batch(batchTasks.some(t => t.type === 'Vacunación' || t.type === 'Desparasitación')),
            vet,
            status: 'Finalizada',
            weight: String(pet.weight).replace('.', ','),
            temp: '38,5',
            reason: '[Lote] ' + taskSummary,
            diagnosis: commonNote + (r.note ? ' · ' + r.note : ''),
            rxText: petDetails.join(' · '),
            tests: petTests,
            concepts: petConcepts,
            billingStatus: dest === 'new-invoice' ? 'Facturada' : 'Borrador',
            total: petTotal,
          });
        });

        // Deduct stock for every medication and product in batchTasks
        batchTasks.forEach(t => {
          if (t.medId) {
            const m = state.medications.find(x => x.id === t.medId);
            if (m) { m.stock = Math.max(0, m.stock - batchRows.length); m.status = computeMedStatus(m); }
          }
          if (t.prodId) {
            const p = state.products.find(x => x.id === t.prodId);
            if (p) { p.stock = Math.max(0, p.stock - batchRows.length); p.status = computeProdStatus(p); }
          }
        });
        populateCatalogSelects();

        // Create or append lines in Facturación
        let targetInv = null;
        if (dest === 'append-draft') {
          targetInv = state.invoices.find(inv => inv.isDraft && !inv.paidAmount && inv.payerClientId === batchPayerId && inv.origin?.startsWith('Tareas en lote') && !inv.saleId);
        }
        if (targetInv) {
          targetInv.items.push(...newLines);
        } else {
          const isDraft = dest !== 'new-invoice';
          targetInv = {
            id: isDraft ? 'draft-lote-' + Date.now() : drafts.nextNumber(state, { activityId: 'vet', docKind: 'ordinary', dateIso: dateIso }),
            activityId: 'vet',
            isDraft,
            documentType: isDraft ? 'Borrador' : 'Ordinaria',
            date: dateLabel,
            origin: 'Tareas en lote (' + batchTasks.length + ' tareas · ' + batchRows.length + ' mascotas)',
            ownerClientId: batchClientId,
            payerClientId: batchPayerId,
            petId: batchRows[0].petId,
            petLabel: 'Lote ' + batchTasks.length + ' tareas (' + batchRows.length + ' mascotas)',
            status: isDraft ? 'Borrador' : 'Pendiente',
            method: '—',
            paidAmount: 0,
            items: newLines,
          };
          state.invoices.unshift(targetInv);
        }
        lastConfirmedInvoice = targetInv;
        batchVisitIds.forEach(id => {
          const visit = state.visits.find(item => item.id === id);
          if (visit) {
            visit.invoiceId = targetInv.id;
            visit.billingStatus = targetInv.isDraft ? 'Borrador' : 'Facturada';
          }
        });

        if (paramAptId) {
          const apt = state.appointments.find(a => a.id === paramAptId);
          if (apt) apt.status = 'Finalizada';
        }
        if (activeDraftId) {
          state.batchDrafts = (state.batchDrafts || []).filter(d => d.id !== activeDraftId);
          activeDraftId = null;
        }

        saveState(state);
        renderDraftsDropdown();
        renderBatchTasks();
        updateSummary();

        const badge = document.getElementById('batch-status-badge');
        badge.textContent = 'Lote confirmado';
        badge.className = 'px-2 py-0.5 rounded-sm text-label-sm bg-status-confirmed-bg text-status-confirmed-fg';

        document.getElementById('batch-result-msg').textContent =
          'Registradas ' + batchTasks.length + ' tareas en ' + batchRows.length + ' mascotas (' + newLines.length + ' líneas en ' + (targetInv.isDraft ? 'borrador ' + targetInv.id : targetInv.id) + ').';
        document.getElementById('batch-go-invoice').href = '../facturacion/Facturacion.html?invoiceId=' + targetInv.id;
        document.getElementById('batch-result-box').hidden = false;
      });

      document.getElementById('batch-pay-now-btn').addEventListener('click', () => {
        if (!lastConfirmedInvoice) return;
        const tot = getInvoicePending(lastConfirmedInvoice) || getInvoiceTotal(lastConfirmedInvoice);
        openCheckoutModal({
          payerClientId: lastConfirmedInvoice.payerClientId,
          ownerClientId: lastConfirmedInvoice.ownerClientId,
          petName: lastConfirmedInvoice.petLabel,
          currentDocId: lastConfirmedInvoice.id,
          currentDocLabel: lastConfirmedInvoice.petLabel,
          currentAmount: tot,
          onConfirmed: () => {},
        });
      });

      // Initialize screen with 1 starter task + 3 sample pets of the selected client
      const pickerSpEl = document.getElementById('picker-species');
      if (pickerSpEl) {
        pickerSpEl.innerHTML = '<option value="all">Todas las especies</option>' + getSpeciesCatalog().map(s => '<option value="' + escHtml(s.name) + '">' + escHtml(s.name) + '</option>').join('');
      }
      syncClientAndPayerInputs();
      applyTaskFormPreset('Vacunación');
      addTaskToBatch({
        type: 'Vacunación',
        label: 'Vacunación trivalente / polivalente',
        pvp: 28.0,
        iva: 21,
        medId: 'med10',
        commonLot: 'ST-9021P',
        nextDate: '17 dic 2027',
      });
      const initPets = state.pets.filter(p => p.clientId === batchClientId).slice(0, 3);
      initPets.forEach(p => addPetToBatch(p));
      renderDraftsDropdown();
      renderPicker();
      renderBatchTable();
    </script>
  </body>
</html>`;

const fullPath = path.join(outRoot, "screens/operacion-lote/OperacionLote.html");
fs.mkdirSync(path.dirname(fullPath), { recursive: true });
fs.writeFileSync(fullPath, html, "utf8");
console.log("Generated: screens/operacion-lote/OperacionLote.html", Buffer.byteLength(html, "utf8"), "bytes");
