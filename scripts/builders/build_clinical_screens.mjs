import { typeRuntime } from './visit_types.mjs';
import { reviewVisitStart } from './visit_start.mjs';
import { clinicalRemoval } from './clinical_removal.mjs';
import { consultationBilling } from './consultation_billing.mjs';
import { consultationPdf } from './consultation_pdf.mjs';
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

function writeScreen(relPath, html) {
  const full = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
  console.log("Generated:", relPath, Buffer.byteLength(html, "utf8"), "bytes");
}

// ============================================================================
// 1. AGENDA PRINCIPAL
// ============================================================================
const agendaHtml = `${renderHead("Agenda Principal")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("agenda")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div id="agenda-layout" class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-gutter-xl items-start">
            <!-- Columna izquierda: Agenda diaria (Citas | Seguimientos | Tareas) -->
            <section aria-label="Agenda diaria" class="min-w-0 space-y-gutter-lg">
              <!-- Fecha única arriba + pestañas superiores: Citas | Tareas -->
              <div class="space-y-gutter-md">
                <h1 id="agenda-date-heading" class="font-headline text-headline-lg text-light-on-surface">Jueves, 17 de diciembre de 2026</h1>
                <div role="tablist" aria-label="Vista de agenda" class="flex items-center gap-gutter-lg border-b border-light-outline-variant">
                  <button type="button" role="tab" id="agenda-tab-citas" aria-selected="true" class="pb-gutter-sm border-b-2 border-light-primary text-light-primary font-headline text-title-md inline-flex items-center gap-2 transition-colors">
                    <span class="material-symbols-outlined text-[18px]">calendar_month</span>
                    <span>Citas</span>
                    <span id="agenda-tab-citas-count" class="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm font-mono">0</span>
                  </button>
                  <button type="button" role="tab" id="agenda-tab-seguimientos" aria-selected="false" class="pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-2 transition-colors">
                    <span class="material-symbols-outlined text-[18px]">clinical_notes</span>
                    <span>Seguimientos</span>
                    <span id="agenda-tab-seguimientos-count" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono">0</span>
                  </button>
                  <button type="button" role="tab" id="agenda-tab-tareas" aria-selected="false" class="pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-2 transition-colors">
                    <span class="material-symbols-outlined text-[18px]">task_alt</span>
                    <span>Tareas</span>
                    <span id="agenda-tab-tareas-count" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono">0</span>
                  </button>
                </div>
              </div>

              <!-- PESTAÑA 1: CITAS -->
              <div id="agenda-citas-view" class="space-y-gutter-md">
                <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div class="flex flex-wrap items-center gap-gutter-sm min-w-0">
                    <p class="text-body-sm text-light-outline">Pulsa en cualquier cita para iniciar Consulta / Visita. Reorganiza los horarios arrastrando una fila.</p>
                    <span id="agenda-count-badge" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono shrink-0">0 citas</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <select id="filter-professional" aria-label="Filtrar por profesional" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20">
                      <option value="all">Todos los profesionales</option>
                    </select>
                    <select id="filter-status" aria-label="Filtrar por estado" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20">
                      <option value="all">Todos los estados</option>
                      <option value="Programada">Programada</option>
                      <option value="Confirmada">Confirmada</option>
                      <option value="En espera">En espera</option>
                      <option value="En consulta">En consulta</option>
                      <option value="Finalizada">Finalizada</option>
                      <option value="Cancelada">Cancelada</option>
                      <option value="Inasistencia">Inasistencia</option>
                    </select>
                  </div>
                </div>

                <div id="agenda-availability-banner" hidden class="p-gutter-md rounded-md border text-body-sm space-y-1.5"></div>

                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div class="hidden xl:grid xl:grid-cols-[76px_132px_128px_minmax(0,1fr)_120px_122px_58px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span>Hora</span>
                    <span>Mascota</span>
                    <span>Propietario</span>
                    <span>Motivo</span>
                    <span>Profesional</span>
                    <span>Estado</span>
                    <span class="text-right">HC</span>
                  </div>
                  <div id="agenda-list" class="divide-y divide-light-outline-variant"></div>
                  <div id="agenda-empty" hidden class="p-section text-center space-y-gutter-md">
                    <span class="material-symbols-outlined text-[36px] text-light-outline">event_available</span>
                    <div>
                      <p class="text-title-md text-light-on-surface">Sin citas programadas para esta selección</p>
                      <p class="text-body-sm text-light-outline mt-1">Cambia los filtros o programa una nueva cita en la agenda.</p>
                    </div>
                    <a id="agenda-empty-new-cita" href="../cita/Cita.html?mode=new" class="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">
                      <span class="material-symbols-outlined text-[18px]">add</span>
                      <span>Programar cita</span>
                    </a>
                  </div>
                </div>
              </div>

              <!-- PESTAÑA 2: TAREAS -->
              <div id="agenda-tareas-view" hidden class="space-y-gutter-md">
                <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div class="flex flex-wrap items-center gap-gutter-sm min-w-0">
                    <p class="text-body-sm text-light-outline">Marca tareas como completadas, reprográmalas rápido o pulsa una fila para editarla.</p>
                    <span id="tasks-count-badge" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono shrink-0">0 tareas</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <select id="task-scope-filter" aria-label="Ámbito temporal de tareas" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20">
                      <option value="day">Día seleccionado</option>
                      <option value="week">Próximos 7 días</option>
                      <option value="all">Todas las fechas</option>
                    </select>
                    <select id="task-staff-filter" aria-label="Filtrar tareas por empleado" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20">
                      <option value="all">Todos los empleados</option>
                      <option value="mine">Mis tareas (Dra. Marta Gómez)</option>
                    </select>
                    <select id="task-status-filter" aria-label="Filtrar tareas por estado o prioridad" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20">
                      <option value="all">Todas</option>
                      <option value="pending">Pendientes</option>
                      <option value="urgent">Solo urgentes</option>
                      <option value="completed">Completadas</option>
                    </select>
                  </div>
                </div>

                <!-- Bloque de tareas vencidas (con reprogramación rápida individual y masiva) -->
                <div id="tasks-overdue-box" hidden class="bg-light-surface-container-lowest border border-status-cancelled-fg/35 rounded-md overflow-hidden">
                  <div class="px-gutter-md py-gutter-sm bg-status-cancelled-bg/65 border-b border-status-cancelled-fg/20 flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div class="flex items-center gap-gutter-sm">
                      <span class="material-symbols-outlined text-[18px] text-status-cancelled-fg">schedule</span>
                      <span class="text-title-md text-status-cancelled-fg">Vencidas</span>
                      <span id="tasks-overdue-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container-lowest text-status-cancelled-fg text-label-sm font-mono">0</span>
                      <span class="text-label-sm text-status-cancelled-fg/85 hidden sm:inline">Tareas de días anteriores aún pendientes</span>
                    </div>
                    <button type="button" id="reschedule-all-overdue-today-btn" class="h-7 px-gutter-md rounded border border-status-cancelled-fg/35 bg-light-surface-container-lowest text-label-sm text-status-cancelled-fg hover:bg-status-cancelled-bg inline-flex items-center gap-1">
                      <span class="material-symbols-outlined text-[15px]">event_repeat</span>
                      <span>Pasar todas a hoy</span>
                    </button>
                  </div>
                  <div id="tasks-overdue-list" class="divide-y divide-light-outline-variant"></div>
                </div>

                <!-- Listado principal de tareas -->
                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div class="hidden xl:grid xl:grid-cols-[80px_minmax(0,1fr)_136px_132px_68px_196px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span>Prioridad</span>
                    <span>Tarea y detalles</span>
                    <span>Cliente</span>
                    <span>Asignada a</span>
                    <span>Fecha</span>
                    <span class="text-right">Acciones</span>
                  </div>
                  <div id="tasks-list" class="divide-y divide-light-outline-variant"></div>
                  <div id="tasks-empty" hidden class="p-section text-center space-y-gutter-md">
                    <span class="material-symbols-outlined text-[36px] text-light-outline">task_alt</span>
                    <div>
                      <p class="text-title-md text-light-on-surface">Sin tareas para esta selección</p>
                      <p class="text-body-sm text-light-outline mt-1">Cambia los filtros, selecciona otro día en el calendario o crea una nueva tarea.</p>
                    </div>
                    <button type="button" id="tasks-empty-new-btn" class="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">
                      <span class="material-symbols-outlined text-[18px]">add</span>
                      <span>Nueva tarea</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- PESTAÑA 3: SEGUIMIENTOS -->
              <div id="agenda-seguimientos-view" hidden class="space-y-gutter-md">
                <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div class="flex flex-wrap items-center gap-gutter-sm min-w-0">
                    <p class="text-body-sm text-light-outline">Seguimientos clínicos de todos los pacientes. Abre uno para ver el teléfono, los datos y sus acciones.</p>
                    <span id="follow-count-badge" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono shrink-0">0 seguimientos</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <select id="follow-vet-filter" aria-label="Filtrar seguimientos por profesional" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20">
                      <option value="all">Todos los profesionales</option>
                    </select>
                    <select id="follow-scope-filter" aria-label="Mostrar seguimientos" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20">
                      <option value="active">Activos</option>
                      <option value="closed">Cerrados</option>
                      <option value="all">Activos y cerrados</option>
                    </select>
                    <div class="relative">
                      <span class="material-symbols-outlined text-[18px] text-light-outline absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none">search</span>
                      <input id="follow-search" type="search" placeholder="Buscar mascota, propietario o motivo..." aria-label="Buscar seguimientos" class="h-9 w-64 pl-8 pr-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                    </div>
                  </div>
                </div>

                <div id="follow-stats-cards" class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
                  <button type="button" data-follow-card="active" aria-pressed="false" class="follow-stat-card text-left p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low transition-colors">
                    <span class="text-label-sm text-light-outline block">Activos</span>
                    <span id="follow-stat-active" class="font-mono text-headline-md text-light-on-surface">0</span>
                    <span class="text-label-sm text-light-outline block">En seguimiento</span>
                  </button>
                  <button type="button" data-follow-card="withApt" aria-pressed="false" class="follow-stat-card text-left p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low transition-colors">
                    <span class="text-label-sm text-status-confirmed-fg block">Con cita</span>
                    <span id="follow-stat-with-apt" class="font-mono text-headline-md text-status-confirmed-fg">0</span>
                    <span class="text-label-sm text-light-outline block">Cita vinculada</span>
                  </button>
                  <button type="button" data-follow-card="noApt" aria-pressed="false" class="follow-stat-card text-left p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low transition-colors">
                    <span class="text-label-sm text-status-waiting-fg block">Sin cita</span>
                    <span id="follow-stat-no-apt" class="font-mono text-headline-md text-status-waiting-fg">0</span>
                    <span class="text-label-sm text-light-outline block">Pendiente de citar</span>
                  </button>
                  <button type="button" data-follow-card="overdue" aria-pressed="false" class="follow-stat-card text-left p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low transition-colors">
                    <span class="text-label-sm text-status-cancelled-fg block">Vencidos</span>
                    <span id="follow-stat-overdue" class="font-mono text-headline-md text-status-cancelled-fg">0</span>
                    <span class="text-label-sm text-light-outline block">Fuera de fecha</span>
                  </button>
                </div>

                <div id="follow-filter-chip" hidden class="flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-light-secondary-container text-light-on-secondary-container text-label-md">
                  <span>Mostrando solo: <strong id="follow-filter-chip-text"></strong></span>
                  <button type="button" id="follow-filter-clear" class="h-7 px-gutter-sm rounded border border-light-primary/40 bg-light-surface-container-lowest text-label-sm text-light-primary hover:bg-light-surface-container-low">Quitar filtro</button>
                </div>

                <div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-gutter-lg items-start">
                  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden min-w-0">
                    <div class="hidden xl:grid xl:grid-cols-[minmax(0,1fr)_128px_148px_124px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                      <span>Mascota y seguimiento</span>
                      <span>Profesional</span>
                      <span>Fecha y cita</span>
                      <span class="text-right">Situación</span>
                    </div>
                    <div id="follow-list" class="divide-y divide-light-outline-variant"></div>
                    <div id="follow-empty" hidden class="p-section text-center space-y-gutter-md">
                      <span class="material-symbols-outlined text-[36px] text-light-outline">clinical_notes</span>
                      <div>
                        <p id="follow-empty-title" class="text-title-md text-light-on-surface">Sin seguimientos para esta selección</p>
                        <p id="follow-empty-text" class="text-body-sm text-light-outline mt-1">Cambia los filtros o la búsqueda para ver otros seguimientos.</p>
                      </div>
                    </div>
                  </div>

                  <aside id="follow-detail-panel" aria-label="Detalle del seguimiento" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
                </div>
              </div>
            </section>

            <!-- Columna derecha (340px): Selector de fechas + resumen de tareas + leyenda -->
            <aside id="agenda-rail" aria-label="Selector de fechas y resumen" class="space-y-gutter-lg">
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                <div class="flex items-center justify-between gap-gutter-xs">
                  <button type="button" id="prev-month-btn" aria-label="Mes anterior" class="w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center">
                    <span class="material-symbols-outlined text-[18px]">chevron_left</span>
                  </button>
                  <div class="flex items-center gap-gutter-xs">
                    <select id="calendar-month-select" aria-label="Mes" class="h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-label-lg text-light-on-surface"></select>
                    <select id="calendar-year-select" aria-label="Año" class="h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-label-lg font-mono text-light-on-surface">
                      <option value="2025">2025</option>
                      <option value="2026" selected>2026</option>
                      <option value="2027">2027</option>
                      <option value="2028">2028</option>
                    </select>
                  </div>
                  <button type="button" id="next-month-btn" aria-label="Mes siguiente" class="w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center">
                    <span class="material-symbols-outlined text-[18px]">chevron_right</span>
                  </button>
                </div>
                <div class="grid grid-cols-7 text-center text-label-sm text-light-outline">
                  <span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span>
                </div>
                <div id="calendar-grid" class="grid grid-cols-7 gap-1"></div>
                <div class="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-2">
                  <div class="flex items-center gap-gutter-sm text-label-sm text-light-outline">
                    <span class="inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-light-primary"></span>Citas</span>
                    <span class="inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-status-waiting-fg"></span>Tareas</span>
                    <span class="inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-status-cancelled-fg"></span>Bloqueo</span>
                  </div>
                  <button type="button" id="today-btn" class="px-gutter-md py-1 rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-surface-container-low">Hoy</button>
                </div>
              </div>

              <!-- Resumen compacto de tareas (visible en pestaña Citas) -->
              <div id="agenda-tasks-summary-card" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-sm">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <h2 class="font-headline text-title-md text-light-on-surface truncate">Tareas pendientes</h2>
                    <span id="rail-tasks-badge" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono">0</span>
                  </div>
                  <button type="button" id="rail-view-all-tasks-btn" class="text-label-sm text-light-primary hover:underline shrink-0">Ver todas →</button>
                </div>
                <div id="rail-tasks-list" class="divide-y divide-light-outline-variant"></div>
              </div>

              <!-- Resumen numérico de tareas (visible en pestaña Tareas) -->
              <div id="tasks-stats-card" hidden class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                <h2 class="font-headline text-title-md text-light-on-surface">Control de tareas</h2>
                <div class="grid grid-cols-2 gap-gutter-sm">
                  <div class="p-gutter-sm rounded bg-status-cancelled-bg/50 border border-status-cancelled-fg/20">
                    <p class="text-label-sm text-status-cancelled-fg">Vencidas</p>
                    <p id="stat-tasks-overdue" class="font-mono text-headline-md text-status-cancelled-fg mt-0.5">0</p>
                  </div>
                  <div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant">
                    <p class="text-label-sm text-light-outline">Para hoy</p>
                    <p id="stat-tasks-today" class="font-mono text-headline-md text-light-primary mt-0.5">0</p>
                  </div>
                  <div class="p-gutter-sm rounded bg-status-waiting-bg/50 border border-light-outline-variant">
                    <p class="text-label-sm text-status-waiting-fg">Urgentes</p>
                    <p id="stat-tasks-urgent" class="font-mono text-headline-md text-status-waiting-fg mt-0.5">0</p>
                  </div>
                  <div class="p-gutter-sm rounded bg-status-confirmed-bg/50 border border-light-outline-variant">
                    <p class="text-label-sm text-status-confirmed-fg">Completadas</p>
                    <p id="stat-tasks-done" class="font-mono text-headline-md text-status-confirmed-fg mt-0.5">0</p>
                  </div>
                </div>
                <button type="button" id="rail-new-task-btn" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
                  <span class="material-symbols-outlined text-[18px]">add</span>
                  <span>Nueva tarea</span>
                </button>
              </div>

              <div id="agenda-status-legend-card" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-sm">
                <h2 class="font-headline text-title-md text-light-on-surface">Estados de cita</h2>
                <div class="flex flex-wrap gap-1.5">
                  <span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-scheduled-bg text-status-scheduled-fg">Programada</span>
                  <span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-confirmed-bg text-status-confirmed-fg">Confirmada</span>
                  <span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-waiting-bg text-status-waiting-fg">En espera</span>
                  <span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-consulting-bg text-status-consulting-fg">En consulta</span>
                  <span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-finished-bg text-status-finished-fg">Finalizada</span>
                  <span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-waiting-bg text-status-waiting-fg">Inasistencia</span>
                  <span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-cancelled-bg text-status-cancelled-fg">Cancelada</span>
                </div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal rápido: Vista rápida del paciente (con accesos a Abrir cita y Ver historial clínico) -->
    <div id="quick-patient-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="quick-patient-title" class="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <div>
            <h2 id="quick-patient-title" class="font-headline text-headline-md text-light-on-surface">Vista rápida del paciente</h2>
            <p id="qp-subtitle" class="text-label-md text-light-outline"></p>
          </div>
          <button type="button" id="close-qp-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center">
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
        <div id="qp-body" class="p-gutter-xl space-y-gutter-md text-body-sm"></div>
        <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-end gap-gutter-sm">
          <a id="qp-client-link" href="../clientes/Clientes.html" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[18px]">group</span>
            <span>Cliente</span>
          </a>
          <a id="qp-pet-link" href="../mascotas/Mascotas.html" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[18px]">pets</span>
            <span>Mascota</span>
          </a>
          <a id="qp-history-link" href="../historial-clinico/HistorialClinico.html" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[18px]">medical_information</span>
            <span>Ver historial clínico</span>
          </a>
          <a id="qp-cita-link" href="../cita/Cita.html" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[18px]">edit_calendar</span>
            <span>Abrir cita</span>
          </a>
        </div>
      </div>
    </div>

    <script>
${renderCoreRuntimeJs()}
      initShell();

      const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
      const MONTHS_SHORT = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
      const DAYS_FULL = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
      const TODAY_ISO = getTodayIso();

      let activeTab = urlParams.get('tab') === 'tareas' ? 'tareas' : (urlParams.get('tab') === 'seguimientos' ? 'seguimientos' : 'citas');
      let selectedDate = TODAY_ISO;
      let viewYear = Number(TODAY_ISO.slice(0, 4));
      let viewMonth = Number(TODAY_ISO.slice(5, 7)) - 1;
      let dragId = null;
      let openRescheduleTaskId = null;

      const calYearSel = document.getElementById('calendar-year-select');
      if (calYearSel) {
        const years = [viewYear - 1, viewYear, viewYear + 1, viewYear + 2];
        calYearSel.innerHTML = years.map(y => \`<option value="\${y}" \${y === viewYear ? 'selected' : ''}>\${y}</option>\`).join('');
      }

      // Populate staff filters from configured Equipo -> Personal
      const profSel = document.getElementById('filter-professional');
      const taskStaffSel = document.getElementById('task-staff-filter');
      const activeUser = getActiveUserStaff();
      const mineOpt = taskStaffSel.querySelector('option[value="mine"]');
      if (mineOpt) mineOpt.textContent = 'Mis tareas (' + activeUser.name + ')';
      getClinicalStaff().forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.name;
        opt.textContent = s.name;
        profSel.appendChild(opt);
      });
      getActiveStaff().forEach(s => {
        const topt = document.createElement('option');
        topt.value = s.id;
        topt.textContent = s.name;
        taskStaffSel.appendChild(topt);
      });
      const followVetSel = document.getElementById('follow-vet-filter');
      [...new Set((state.followups || []).map(f => f.vet).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')).forEach(v => {
        const opt = document.createElement('option');
        opt.value = v;
        opt.textContent = v;
        followVetSel.appendChild(opt);
      });

      const monthSel = document.getElementById('calendar-month-select');
      MONTHS.forEach((m, i) => {
        const opt = document.createElement('option');
        opt.value = String(i);
        opt.textContent = m;
        monthSel.appendChild(opt);
      });

      function formatLongDate(iso) {
        const [y, m, d] = iso.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        return DAYS_FULL[dt.getDay()] + ', ' + d + ' de ' + MONTHS[m - 1].toLowerCase() + ' de ' + y;
      }

      function formatShortDate(iso) {
        if (!iso) return '—';
        if (iso === TODAY_ISO) return 'Hoy';
        if (iso === addDaysIso(TODAY_ISO, 1)) return 'Mañana';
        const [, m, d] = iso.split('-').map(Number);
        return String(d).padStart(2, '0') + ' ' + MONTHS_SHORT[m - 1];
      }

      function addDaysIso(iso, days) {
        const [y, m, d] = iso.split('-').map(Number);
        const dt = new Date(y, m - 1, d + days);
        return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
      }

      function prioRank(p) {
        return p === 'Urgente' ? 0 : (p === 'Normal' ? 1 : 2);
      }

      function prioBadgeClass(p) {
        if (p === 'Urgente') return 'bg-status-cancelled-bg text-status-cancelled-fg';
        if (p === 'Baja') return 'bg-light-surface-container text-light-on-surface-variant';
        return 'bg-status-scheduled-bg text-status-scheduled-fg';
      }

      function aptBadgeClass(status) {
        return status === 'Inasistencia' ? 'bg-status-waiting-bg text-status-waiting-fg' : badgeClassFor(status);
      }

      function setAgendaTab(tab) {
        activeTab = tab === 'tareas' ? 'tareas' : (tab === 'seguimientos' ? 'seguimientos' : 'citas');
        const isCitas = activeTab === 'citas';
        const isTareas = activeTab === 'tareas';
        const isSeg = activeTab === 'seguimientos';
        document.getElementById('agenda-citas-view').hidden = !isCitas;
        document.getElementById('agenda-tareas-view').hidden = !isTareas;
        document.getElementById('agenda-seguimientos-view').hidden = !isSeg;
        document.getElementById('agenda-rail').hidden = isSeg;
        document.getElementById('agenda-layout').className = isSeg
          ? 'grid grid-cols-1 gap-gutter-xl items-start'
          : 'grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-gutter-xl items-start';
        document.getElementById('agenda-tasks-summary-card').hidden = !isCitas;
        document.getElementById('agenda-status-legend-card').hidden = !isCitas;
        document.getElementById('tasks-stats-card').hidden = !isTareas;
        [
          ['agenda-tab-citas', isCitas],
          ['agenda-tab-tareas', isTareas],
          ['agenda-tab-seguimientos', isSeg],
        ].forEach(([id, on]) => {
          const btn = document.getElementById(id);
          btn.setAttribute('aria-selected', String(on));
          btn.className = on
            ? 'pb-gutter-sm border-b-2 border-light-primary text-light-primary font-headline text-title-md inline-flex items-center gap-2 transition-colors'
            : 'pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-2 transition-colors';
        });
        openRescheduleTaskId = null;
        try {
          const u = new URL(window.location.href);
          if (isCitas) u.searchParams.delete('tab'); else u.searchParams.set('tab', activeTab);
          window.history.replaceState(null, '', u.pathname + u.search + u.hash);
        } catch (_) {}
        renderAll();
      }

      function rescheduleTask(taskId, newIso) {
        const t = (state.tasks || []).find(x => x.id === taskId);
        if (!t || !newIso) return;
        t.dueDate = newIso;
        if (t.status === 'Completada') t.status = 'Pendiente';
        openRescheduleTaskId = null;
        saveState(state);
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast('Tarea reprogramada para ' + formatShortDate(newIso) + ' (' + newIso.split('-').reverse().join('/') + ').');
      }

      function toggleTaskDone(taskId) {
        const t = (state.tasks || []).find(x => x.id === taskId);
        if (!t) return;
        t.status = t.status === 'Completada' ? 'Pendiente' : 'Completada';
        if (openRescheduleTaskId === taskId) openRescheduleTaskId = null;
        saveState(state);
        renderAll();
      }

      function renderTaskRowHtml(t, isOverdue) {
        const done = t.status === 'Completada';
        const showResch = !done && openRescheduleTaskId === t.id;
        const tomorrowIso = addDaysIso(TODAY_ISO, 1);
        const nextWeekIso = addDaysIso(TODAY_ISO, 7);
        return \`<div class="task-row-wrap">
          <div data-task-id="\${t.id}" class="task-row cursor-pointer grid grid-cols-1 xl:grid-cols-[80px_minmax(0,1fr)_136px_132px_68px_196px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${done ? 'bg-light-surface-container/85 hover:bg-light-surface-container' : 'hover:bg-light-surface-container-low/70'}">
            <div>
              <span class="px-2 py-0.5 rounded-sm text-label-sm font-medium \${done ? 'bg-light-surface-container-high text-light-on-surface-variant' : prioBadgeClass(t.priority)}">\${escHtml(t.priority)}</span>
            </div>
            <div class="min-w-0">
              <p class="text-body-md font-medium truncate \${done ? 'line-through text-light-on-surface-variant' : 'text-light-on-surface'}">\${escHtml(t.title)}</p>
              \${t.details ? \`<p class="text-label-sm text-light-outline truncate">\${escHtml(t.details)}</p>\` : ''}
            </div>
            <div class="min-w-0">
              \${t.clientId ? \`<a href="../clientes/Clientes.html?clientId=\${t.clientId}" class="task-stop-prop text-body-sm \${done ? 'text-light-on-surface-variant' : 'text-light-primary'} hover:underline truncate block">\${escHtml(t.clientName || getClientById(t.clientId).name)}</a>\` : '<span class="text-label-sm text-light-outline">Sin cliente</span>'}
            </div>
            <p class="text-body-sm text-light-on-surface-variant truncate">\${escHtml(t.staffName)}</p>
            <span class="text-label-md font-mono \${done ? 'text-light-outline' : (isOverdue ? 'text-status-cancelled-fg font-semibold' : (t.dueDate === TODAY_ISO ? 'text-light-primary font-semibold' : 'text-light-outline'))}">\${formatShortDate(t.dueDate)}</span>
            <div class="flex items-center justify-end gap-1.5">
              \${done
                ? \`<span class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-high text-light-on-surface-variant text-label-sm inline-flex items-center gap-1 select-none" title="Pulsa la fila para editar o volver a activar">
                    <span class="material-symbols-outlined text-[15px]">check_circle</span>
                    <span>Completada</span>
                  </span>\`
                : \`<button type="button" data-toggle-task="\${t.id}" title="Marcar tarea como completada" class="task-stop-prop h-7 px-2 rounded border border-light-primary/40 bg-light-surface-container-lowest text-light-primary hover:bg-light-secondary-container/50 text-label-sm inline-flex items-center gap-1 transition-colors">
                    <span class="material-symbols-outlined text-[15px]">check</span>
                    <span>Completar</span>
                  </button>\`
              }
              <button type="button" \${done ? 'disabled aria-disabled="true"' : \`data-open-resch="\${t.id}"\`} class="task-stop-prop h-7 px-2 rounded border text-label-sm inline-flex items-center gap-1 \${done ? 'border-light-outline-variant bg-light-surface-container-low text-light-outline opacity-45 cursor-not-allowed' : (showResch ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container' : (isOverdue ? 'border-status-cancelled-fg/40 bg-light-surface-container-lowest text-status-cancelled-fg hover:bg-status-cancelled-bg' : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary hover:text-light-primary'))}" title="\${done ? 'Reprogramación bloqueada en tareas completadas' : 'Reprogramar fecha'}">
                <span class="material-symbols-outlined text-[15px]">event_repeat</span>
                <span>\${isOverdue && !done ? 'Reprog.' : 'Fecha'}</span>
              </button>
            </div>
          </div>
          \${showResch ? \`<div class="px-gutter-md py-gutter-sm bg-light-surface-container-low/90 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-label-sm text-light-outline mr-1">Reprogramar a:</span>
              <button type="button" data-resch-id="\${t.id}" data-resch-date="\${TODAY_ISO}" class="resch-apply-btn h-7 px-2.5 rounded border border-light-primary bg-light-surface-container-lowest text-label-sm text-light-primary hover:bg-light-secondary-container/50">Hoy (\${Number(TODAY_ISO.slice(8, 10))} \${MONTHS_SHORT[Number(TODAY_ISO.slice(5, 7)) - 1]})</button>
              <button type="button" data-resch-id="\${t.id}" data-resch-date="\${tomorrowIso}" class="resch-apply-btn h-7 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-on-surface hover:border-light-primary">Mañana (\${Number(tomorrowIso.slice(8, 10))} \${MONTHS_SHORT[Number(tomorrowIso.slice(5, 7)) - 1]})</button>
              <button type="button" data-resch-id="\${t.id}" data-resch-date="\${nextWeekIso}" class="resch-apply-btn h-7 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-on-surface hover:border-light-primary">+7 días (24 dic)</button>
              <label class="inline-flex items-center gap-1.5 ml-1 text-label-sm text-light-outline">
                <span>Otra fecha:</span>
                <input type="date" data-resch-input="\${t.id}" value="\${t.dueDate}" class="resch-date-input h-7 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-label-sm font-mono text-light-on-surface" />
              </label>
            </div>
            <button type="button" data-close-resch="\${t.id}" class="resch-close-btn h-7 px-2 rounded text-label-sm text-light-outline hover:text-light-on-surface">Cerrar</button>
          </div>\` : ''}
        </div>\`;
      }

      function bindTaskRowInteractions(container) {
        container.querySelectorAll('.task-stop-prop').forEach(el => el.addEventListener('click', (e) => e.stopPropagation()));
        container.querySelectorAll('[data-toggle-task]').forEach(btn => {
          btn.addEventListener('click', () => toggleTaskDone(btn.dataset.toggleTask));
        });
        container.querySelectorAll('[data-open-resch]').forEach(btn => {
          btn.addEventListener('click', () => {
            openRescheduleTaskId = openRescheduleTaskId === btn.dataset.openResch ? null : btn.dataset.openResch;
            renderTasksView();
          });
        });
        container.querySelectorAll('.resch-apply-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            rescheduleTask(btn.dataset.reschId, btn.dataset.reschDate);
          });
        });
        container.querySelectorAll('.resch-date-input').forEach(inp => {
          inp.addEventListener('click', (e) => e.stopPropagation());
          inp.addEventListener('change', () => {
            if (inp.value) rescheduleTask(inp.dataset.reschInput, inp.value);
          });
        });
        container.querySelectorAll('.resch-close-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openRescheduleTaskId = null;
            renderTasksView();
          });
        });
        container.querySelectorAll('.task-row').forEach(row => {
          row.addEventListener('click', (e) => {
            if (e.target.closest('button, a, input, select')) return;
            const task = (state.tasks || []).find(x => x.id === row.dataset.taskId);
            if (task && window.openTaskModal) window.openTaskModal(task);
          });
        });
      }

      function renderTasksView() {
        const allTasks = state.tasks || [];
        const scope = document.getElementById('task-scope-filter').value;
        const staffVal = taskStaffSel.value;
        const statusVal = document.getElementById('task-status-filter').value;

        // Global stats & tab badges
        const allPending = allTasks.filter(t => t.status !== 'Completada');
        const allOverdue = allPending.filter(t => t.dueDate < TODAY_ISO);
        const allToday = allPending.filter(t => t.dueDate === TODAY_ISO);
        const allUrgent = allPending.filter(t => t.priority === 'Urgente');
        const allDone = allTasks.filter(t => t.status === 'Completada');

        const tabBadge = document.getElementById('agenda-tab-tareas-count');
        tabBadge.textContent = String(allPending.length);
        tabBadge.className = allOverdue.length > 0
          ? 'px-1.5 py-0.5 rounded-sm bg-status-cancelled-bg text-status-cancelled-fg text-label-sm font-mono font-semibold'
          : 'px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono';

        document.getElementById('stat-tasks-overdue').textContent = String(allOverdue.length);
        document.getElementById('stat-tasks-today').textContent = String(allToday.length);
        document.getElementById('stat-tasks-urgent').textContent = String(allUrgent.length);
        document.getElementById('stat-tasks-done').textContent = String(allDone.length);

        // Compact right-rail summary card (visible on Citas tab)
        const railBadge = document.getElementById('rail-tasks-badge');
        railBadge.textContent = String(allPending.length);
        railBadge.className = allOverdue.length > 0
          ? 'px-1.5 py-0.5 rounded-sm bg-status-cancelled-bg text-status-cancelled-fg text-label-sm font-mono font-semibold'
          : 'px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono';
        const railFocus = allPending
          .filter(t => t.dueDate <= selectedDate || t.dueDate <= TODAY_ISO)
          .sort((a, b) => (a.dueDate < TODAY_ISO ? -1 : 0) - (b.dueDate < TODAY_ISO ? -1 : 0) || prioRank(a.priority) - prioRank(b.priority) || a.dueDate.localeCompare(b.dueDate))
          .slice(0, 3);
        const railList = document.getElementById('rail-tasks-list');
        if (!railFocus.length) {
          railList.innerHTML = '<p class="py-gutter-sm text-body-sm text-light-outline">Sin tareas pendientes para hoy.</p>';
        } else {
          railList.innerHTML = railFocus.map(t => {
            const ov = t.dueDate < TODAY_ISO;
            return \`<div class="py-gutter-sm space-y-1.5">
              <button type="button" data-rail-edit="\${t.id}" class="text-left text-body-sm font-medium text-light-on-surface hover:text-light-primary line-clamp-2 leading-snug block w-full">\${escHtml(t.title)}</button>
              <div class="flex flex-wrap items-center justify-between gap-1.5">
                <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span class="px-1.5 py-0.5 rounded-sm text-[11px] font-medium \${prioBadgeClass(t.priority)}">\${escHtml(t.priority)}</span>
                  <span class="text-label-sm text-light-outline truncate">\${escHtml(t.staffName)}</span>
                  <span class="text-label-sm font-mono \${ov ? 'text-status-cancelled-fg font-semibold' : 'text-light-outline'}">\${ov ? 'Vencida · ' + formatShortDate(t.dueDate) : formatShortDate(t.dueDate)}</span>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" data-rail-done="\${t.id}" class="px-1.5 py-0.5 rounded-sm border border-light-primary/40 text-[11px] text-light-primary hover:bg-light-secondary-container/40">Completar</button>
                  \${ov ? \`<button type="button" data-rail-today="\${t.id}" class="px-1.5 py-0.5 rounded-sm border border-light-outline-variant text-[11px] text-light-on-surface-variant hover:border-light-primary hover:text-light-primary">Hoy</button>\` : ''}
                </div>
              </div>
            </div>\`;
          }).join('');
          railList.querySelectorAll('[data-rail-done]').forEach(b => b.addEventListener('click', () => toggleTaskDone(b.dataset.railDone)));
          railList.querySelectorAll('[data-rail-today]').forEach(b => b.addEventListener('click', () => rescheduleTask(b.dataset.railToday, TODAY_ISO)));
          railList.querySelectorAll('[data-rail-edit]').forEach(b => b.addEventListener('click', () => {
            const t = allTasks.find(x => x.id === b.dataset.railEdit);
            if (t && window.openTaskModal) window.openTaskModal(t);
          }));
        }

        const activeStaffId = getActiveUserStaff().id;
        const matchStaff = (t) => staffVal === 'all' || (staffVal === 'mine' ? t.staffId === activeStaffId : t.staffId === staffVal);
        const matchStatus = (t) => {
          if (statusVal === 'pending') return t.status !== 'Completada';
          if (statusVal === 'urgent') return t.status !== 'Completada' && t.priority === 'Urgente';
          if (statusVal === 'completed') return t.status === 'Completada';
          return true;
        };

        // Overdue block (shown whenever viewing pending/urgent/all, never duplicated in main list)
        const overdueVisible = statusVal === 'completed'
          ? []
          : allTasks
              .filter(t => t.status !== 'Completada' && t.dueDate < TODAY_ISO)
              .filter(matchStaff)
              .filter(t => statusVal !== 'urgent' || t.priority === 'Urgente')
              .sort((a, b) => prioRank(a.priority) - prioRank(b.priority) || a.dueDate.localeCompare(b.dueDate));

        const overdueBox = document.getElementById('tasks-overdue-box');
        const overdueList = document.getElementById('tasks-overdue-list');
        if (overdueVisible.length) {
          overdueBox.hidden = false;
          document.getElementById('tasks-overdue-count').textContent = String(overdueVisible.length);
          overdueList.innerHTML = overdueVisible.map(t => renderTaskRowHtml(t, true)).join('');
          bindTaskRowInteractions(overdueList);
        } else {
          overdueBox.hidden = true;
          overdueList.innerHTML = '';
        }

        const overdueIds = new Set(overdueVisible.map(t => t.id));
        const weekEnd = addDaysIso(selectedDate, 6);
        const mainTasks = allTasks
          .filter(t => !overdueIds.has(t.id))
          .filter(matchStaff)
          .filter(matchStatus)
          .filter(t => {
            if (scope === 'day') return t.dueDate === selectedDate;
            if (scope === 'week') return t.dueDate >= selectedDate && t.dueDate <= weekEnd;
            return true;
          })
          .sort((a, b) => (a.status === 'Completada' ? 1 : 0) - (b.status === 'Completada' ? 1 : 0) || a.dueDate.localeCompare(b.dueDate) || prioRank(a.priority) - prioRank(b.priority));

        const totalShown = overdueVisible.length + mainTasks.length;
        document.getElementById('tasks-count-badge').textContent = totalShown + (totalShown === 1 ? ' tarea' : ' tareas');

        const mainList = document.getElementById('tasks-list');
        const mainEmpty = document.getElementById('tasks-empty');
        if (!mainTasks.length) {
          mainList.innerHTML = '';
          mainEmpty.hidden = overdueVisible.length > 0;
        } else {
          mainEmpty.hidden = true;
          mainList.innerHTML = mainTasks.map(t => renderTaskRowHtml(t, t.dueDate < TODAY_ISO)).join('');
          bindTaskRowInteractions(mainList);
        }
      }

      function renderAgendaAvailabilityBanner() {
        const banner = document.getElementById('agenda-availability-banner');
        const emptyNewBtn = document.getElementById('agenda-empty-new-cita');
        if (!banner) return;
        const prof = profSel.value;
        const holiday = getStaffRestBlock(null, selectedDate);
        if (emptyNewBtn) {
          const qs = new URLSearchParams({ mode: 'new', date: selectedDate });
          if (prof !== 'all') qs.set('vet', prof);
          emptyNewBtn.href = '../cita/Cita.html?' + qs.toString();
          emptyNewBtn.hidden = Boolean(holiday);
        }
        if (holiday) {
          banner.className = 'p-gutter-md rounded-md border border-status-cancelled-fg/35 bg-status-cancelled-bg text-status-cancelled-fg text-body-sm flex flex-wrap items-center justify-between gap-gutter-sm';
          banner.innerHTML = \`<div class="flex items-center gap-2 min-w-0"><span class="material-symbols-outlined text-[20px] shrink-0">event_busy</span><div><p class="font-semibold">\${escHtml(holiday.label)}</p><p class="text-label-md opacity-90">Agenda bloqueada para nuevas citas en este día festivo.</p></div></div><a href="../equipo-descanso/EquipoDescanso.html" target="_blank" rel="noopener noreferrer" class="text-label-md underline shrink-0">Ver en Descanso</a>\`;
          banner.hidden = false;
          return;
        }
        if (prof !== 'all') {
          const avail = checkStaffAvailability(prof, selectedDate);
          if (!avail.ok) {
            if (emptyNewBtn) emptyNewBtn.hidden = true;
            banner.className = 'p-gutter-md rounded-md border border-status-cancelled-fg/35 bg-status-cancelled-bg text-status-cancelled-fg text-body-sm flex flex-wrap items-center justify-between gap-gutter-sm';
            banner.innerHTML = \`<div class="flex items-center gap-2 min-w-0"><span class="material-symbols-outlined text-[20px] shrink-0">\${avail.code === 'rest' ? 'event_busy' : 'schedule'}</span><div><p class="font-semibold">Profesional no disponible este día</p><p class="text-label-md opacity-90">\${escHtml(avail.reason)}</p></div></div><div class="flex items-center gap-2 shrink-0"><a href="../equipo-horario/EquipoHorario.html" target="_blank" rel="noopener noreferrer" class="text-label-md underline">Horario</a><a href="../equipo-descanso/EquipoDescanso.html" target="_blank" rel="noopener noreferrer" class="text-label-md underline">Descanso</a></div>\`;
            banner.hidden = false;
            return;
          }
          const hours = avail.slots.map(s => s.start + '–' + s.end).join(' y ');
          banner.className = 'px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant text-label-md flex flex-wrap items-center justify-between gap-gutter-sm';
          banner.innerHTML = \`<div class="flex items-center gap-1.5"><span class="material-symbols-outlined text-[16px] text-light-primary">schedule</span><span>Horario de <strong>\${escHtml(prof)}</strong>: <span class="font-mono text-light-on-surface">\${escHtml(hours)}</span></span></div><a href="../equipo-horario/EquipoHorario.html" target="_blank" rel="noopener noreferrer" class="text-light-primary hover:underline">Editar horario</a>\`;
          banner.hidden = false;
          return;
        }
        const agendaStaff = (state.staff || []).filter(s => s.active !== false && s.agendaEnabled !== false);
        const blocked = agendaStaff.map(s => {
          const a = checkStaffAvailability(s, selectedDate);
          if (a.ok) return null;
          return { name: s.name, tag: a.code === 'rest' ? a.rest.label : 'Día libre', isRest: a.code === 'rest' };
        }).filter(Boolean);
        if (!blocked.length) {
          banner.hidden = true;
          banner.innerHTML = '';
          return;
        }
        banner.className = 'px-gutter-md py-gutter-sm rounded-md border border-status-waiting-fg/30 bg-status-waiting-bg/55 text-status-waiting-fg text-label-md flex flex-wrap items-center justify-between gap-gutter-sm';
        banner.innerHTML = \`<div class="flex flex-wrap items-center gap-1.5"><span class="material-symbols-outlined text-[16px] shrink-0">event_busy</span><span class="font-medium">Bloqueos de equipo hoy:</span>\${blocked.map(b => \`<span class="px-2 py-0.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-[11px]">\${escHtml(b.name)} · <strong>\${escHtml(b.tag)}</strong></span>\`).join('')}</div><div class="flex items-center gap-2 shrink-0"><a href="../equipo-horario/EquipoHorario.html" target="_blank" rel="noopener noreferrer" class="underline">Horario</a><a href="../equipo-descanso/EquipoDescanso.html" target="_blank" rel="noopener noreferrer" class="underline">Descanso</a></div>\`;
        banner.hidden = false;
      }

      function renderAgenda() {
        document.getElementById('agenda-date-heading').textContent = formatLongDate(selectedDate);
        renderAgendaAvailabilityBanner();
        const prof = profSel.value;
        const st = document.getElementById('filter-status').value;
        const dayAll = state.appointments.filter(a => a.date === selectedDate);
        document.getElementById('agenda-tab-citas-count').textContent = String(dayAll.length);
        const rows = dayAll
          .filter(a => prof === 'all' || a.vet === prof)
          .filter(a => st === 'all' || a.status === st)
          .sort((a, b) => a.time.localeCompare(b.time));

        document.getElementById('agenda-count-badge').textContent = rows.length + (rows.length === 1 ? ' cita' : ' citas');
        const listEl = document.getElementById('agenda-list');
        const emptyEl = document.getElementById('agenda-empty');
        if (!rows.length) {
          listEl.innerHTML = '';
          emptyEl.hidden = false;
          return;
        }
        emptyEl.hidden = true;
        listEl.innerHTML = rows.map(a => {
          const pet = getPetById(a.petId);
          const owner = getClientById(a.clientId);
          return \`<div draggable="true" data-apt-id="\${a.id}" data-cita-href="../cita/Cita.html?appointmentId=\${a.id}" class="agenda-row cursor-pointer grid grid-cols-1 xl:grid-cols-[76px_132px_128px_minmax(0,1fr)_120px_122px_58px] gap-gutter-sm px-gutter-md py-gutter-sm items-center hover:bg-light-surface-container-low/70 transition-colors">
            <div class="flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[16px] text-light-outline cursor-grab" title="Arrastrar para intercambiar horario">drag_indicator</span>
              <div>
                <p class="font-mono text-mono-md text-light-on-surface">\${escHtml(a.time)}</p>
                <p class="text-label-sm text-light-outline font-mono">\${a.duration} min</p>
              </div>
            </div>
            <div class="min-w-0">
              <button type="button" data-qp-apt="\${a.id}" class="open-qp-btn text-left text-title-md text-light-primary hover:underline truncate block max-w-full">\${escHtml(pet ? pet.name : 'Sin mascota')}</button>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(pet ? pet.species + ' · ' + pet.breed : '—')}</p>
            </div>
            <div class="min-w-0">
              <a href="../clientes/Clientes.html?clientId=\${owner.id}" class="row-stop-prop text-body-sm text-light-on-surface hover:text-light-primary hover:underline truncate block">\${escHtml(owner.name)}</a>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(owner.phone)}</p>
            </div>
            <div class="min-w-0">
              <p class="text-body-sm text-light-on-surface truncate">\${escHtml(a.reason)}</p>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(a.type)} · \${escHtml(a.room)}</p>
            </div>
            <p class="text-body-sm text-light-on-surface-variant truncate">\${escHtml(a.vet)}</p>
            <div>
              <select data-status-apt="\${a.id}" aria-label="Estado de la cita" class="apt-status-sel row-stop-prop w-full h-7 px-2 rounded-sm border-0 text-label-sm font-semibold \${aptBadgeClass(a.status)}">
                \${['Programada','Confirmada','En espera','En consulta','Finalizada','Cancelada','Inasistencia'].map(s => \`<option value="\${s}" \${a.status === s ? 'selected' : ''}>\${s}</option>\`).join('')}
              </select>
            </div>
            <div class="flex items-center justify-end">
              <a href="../historial-clinico/HistorialClinico.html?petId=\${a.petId}&from=agenda" title="Abrir historial clínico" class="row-stop-prop h-7 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm font-mono text-light-on-surface-variant hover:text-light-primary hover:border-light-primary inline-flex items-center justify-center">HC</a>
            </div>
          </div>\`;
        }).join('');

        // Clicking anywhere on the row navigates to Cita, preserving internal interactive controls
        listEl.querySelectorAll('.row-stop-prop').forEach(el => {
          el.addEventListener('click', (e) => e.stopPropagation());
        });
        listEl.querySelectorAll('.agenda-row').forEach(row => {
          row.addEventListener('click', (e) => {
            if (e.target.closest('button, a, select, input')) return;
            const href = row.dataset.citaHref;
            if (href) window.location.href = href;
          });
        });

        // Status change
        listEl.querySelectorAll('.apt-status-sel').forEach(sel => {
          sel.addEventListener('change', () => {
            const apt = state.appointments.find(x => x.id === sel.dataset.statusApt);
            if (apt) { apt.status = sel.value; saveState(state); renderAgenda(); }
          });
        });

        // Quick patient modal
        listEl.querySelectorAll('.open-qp-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const apt = state.appointments.find(x => x.id === btn.dataset.qpApt);
            if (!apt) return;
            const pet = getPetById(apt.petId);
            const owner = getClientById(apt.clientId);
            const debt = getClientPendingDebt(owner.id);
            document.getElementById('qp-subtitle').textContent = (pet ? pet.name + ' · ' + pet.species + ' (' + pet.breed + ')' : '') + ' · Cita ' + apt.time;
            document.getElementById('qp-body').innerHTML = \`
              <div class="grid grid-cols-2 gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
                <div><p class="text-label-sm text-light-outline">Propietario</p><p class="text-title-md text-light-on-surface">\${escHtml(owner.name)}</p><p class="text-label-md font-mono text-light-outline">\${escHtml(owner.phone)}</p></div>
                <div><p class="text-label-sm text-light-outline">Datos paciente</p><p class="text-body-sm text-light-on-surface">\${escHtml(pet ? pet.age + ' · ' + pet.weight + ' kg' : '—')}</p><p class="text-label-sm font-mono text-light-outline">Chip: \${escHtml(pet ? pet.chip : '—')}</p></div>
              </div>
              \${pet && pet.alerts ? \`<div class="p-gutter-md rounded bg-light-error-container text-light-on-error-container flex items-start gap-2"><span class="material-symbols-outlined text-[18px] shrink-0">warning</span><p class="text-body-sm">\${escHtml(pet.alerts)}</p></div>\` : ''}
              <div><p class="text-label-sm text-light-outline">Motivo de la cita (\${escHtml(apt.vet)} · \${escHtml(apt.room)})</p><p class="text-body-md text-light-on-surface mt-0.5">\${escHtml(apt.reason)}</p></div>
              \${apt.notes ? \`<div><p class="text-label-sm text-light-outline">Notas de recepción</p><p class="text-body-sm text-light-on-surface-variant mt-0.5">\${escHtml(apt.notes)}</p></div>\` : ''}
              <div class="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
                <span class="text-label-md text-light-outline">Saldo pendiente del cliente</span>
                <span class="font-mono text-label-lg \${debt > 0 ? 'text-status-waiting-fg' : 'text-status-confirmed-fg'}">\${fmtEuro(debt)}</span>
              </div>
            \`;
            document.getElementById('qp-client-link').href = '../clientes/Clientes.html?clientId=' + encodeURIComponent(apt.clientId);
            document.getElementById('qp-pet-link').href = '../mascotas/Mascotas.html?petId=' + encodeURIComponent(apt.petId);
            document.getElementById('qp-history-link').href = '../historial-clinico/HistorialClinico.html?petId=' + apt.petId + '&from=agenda';
            document.getElementById('qp-cita-link').href = '../cita/Cita.html?appointmentId=' + apt.id;
            document.getElementById('quick-patient-modal').hidden = false;
          });
        });

        // Drag and drop time swap
        listEl.querySelectorAll('.agenda-row').forEach(row => {
          row.addEventListener('dragstart', () => { dragId = row.dataset.aptId; row.classList.add('opacity-50'); });
          row.addEventListener('dragend', () => { row.classList.remove('opacity-50'); });
          row.addEventListener('dragover', (e) => { e.preventDefault(); });
          row.addEventListener('drop', (e) => {
            e.preventDefault();
            const targetId = row.dataset.aptId;
            if (!dragId || dragId === targetId) return;
            const a1 = state.appointments.find(x => x.id === dragId);
            const a2 = state.appointments.find(x => x.id === targetId);
            if (a1 && a2) {
              const c1 = checkStaffAvailability(a1.vet, a1.date, a2.time, a1.duration);
              const c2 = checkStaffAvailability(a2.vet, a2.date, a1.time, a2.duration);
              if (!c1.ok || !c2.ok) {
                if (window.showGlobalToast) window.showGlobalToast('No se puede intercambiar: ' + (!c1.ok ? c1.reason : c2.reason));
                return;
              }
              const tmp = a1.time; a1.time = a2.time; a2.time = tmp;
              saveState(state);
              renderAgenda();
            }
          });
        });
      }

      let selectedFollowupId = null;
      try { selectedFollowupId = sessionStorage.getItem('vetelrocho_agenda_follow_sel'); } catch (_) {}
      let followCardFilter = 'all';

      function followFmtIso(iso) {
        if (!iso) return '—';
        const parts = String(iso).split('-').map(Number);
        if (parts.length < 3 || !parts[0] || !parts[1] || !parts[2]) return '—';
        return String(parts[2]).padStart(2, '0') + ' ' + MONTHS_SHORT[parts[1] - 1] + ' ' + parts[0];
      }

      function followIsOverdue(f) {
        if (!f || f.status !== 'En seguimiento') return false;
        const s = followSituation(f);
        return s === 'Vencida' || s === 'Fuera de plazo';
      }

      function followSituationClass(sit) {
        if (sit === 'Con cita') return 'bg-status-confirmed-bg text-status-confirmed-fg';
        if (sit === 'Vencida' || sit === 'Fuera de plazo') return 'bg-status-cancelled-bg text-status-cancelled-fg';
        if (sit === 'Sin fecha') return 'bg-light-surface-container text-light-on-surface-variant';
        return 'bg-status-waiting-bg text-status-waiting-fg';
      }

      function followStatusClass(status) {
        if (status === 'En seguimiento') return 'bg-status-consulting-bg text-status-consulting-fg';
        if (status === 'Alta médica') return 'bg-status-confirmed-bg text-status-confirmed-fg';
        return 'bg-status-finished-bg text-status-finished-fg';
      }

      function followMatchesSearch(f, q) {
        if (!q) return true;
        const pet = getPetById(f.petId);
        const owner = pet ? getClientById(pet.clientId) : null;
        const hay = [f.title, f.vet, f.notes, f.status, pet ? pet.name : '', owner ? owner.name : '', owner ? owner.phone : ''].join(' ').toLowerCase();
        return hay.includes(q);
      }

      function renderFollowDetail(f) {
        const panel = document.getElementById('follow-detail-panel');
        if (!f) {
          panel.innerHTML = '<div class="space-y-gutter-sm"><span class="material-symbols-outlined text-[32px] text-light-outline">clinical_notes</span><p class="text-title-md text-light-on-surface">Detalle del seguimiento</p><p class="text-body-sm text-light-outline">Pulsa un seguimiento de la lista para ver el teléfono del propietario, los datos clínicos y las acciones disponibles.</p></div>';
          return;
        }
        const pet = getPetById(f.petId);
        const owner = pet ? getClientById(pet.clientId) : null;
        const live = f.status === 'En seguimiento';
        const sit = live ? followSituation(f) : f.status;
        const apt = followAppointment(f);
        const events = Array.isArray(f.events) ? f.events : [];
        const overdue = followIsOverdue(f);
        const phone = owner && owner.phone ? owner.phone : '';
        const telHref = 'tel:' + String(phone).replace(/[^+0-9]/g, '');
        const consultaHref = '../consulta-visita/ConsultaVisita.html?mode=new&petId=' + encodeURIComponent(f.petId) + '&followupId=' + encodeURIComponent(f.id);
        const historyHref = '../historial-clinico/HistorialClinico.html?petId=' + encodeURIComponent(f.petId) + '&from=agenda&tab=seguimientos';
        const clientHref = owner ? '../clientes/Clientes.html?clientId=' + encodeURIComponent(owner.id) : '../clientes/Clientes.html';
        const badgeCls = live ? followSituationClass(sit) : followStatusClass(f.status);
        const aptLine = apt
          ? 'Cita ' + String(apt.date || '').split('-').reverse().join('/') + ' · ' + (apt.time || '') + ' (' + (apt.status || '') + ')'
          : (live ? 'Sin cita programada' : 'Sin cita');
        panel.innerHTML = \`<div class="flex items-start justify-between gap-gutter-sm">
          <div class="min-w-0">
            <p class="text-label-sm uppercase tracking-wide text-light-outline">Seguimiento</p>
            <h2 class="font-headline text-headline-md text-light-on-surface">\${escHtml(pet ? pet.name : 'Sin mascota')}</h2>
            <p class="text-body-sm text-light-on-surface-variant">\${escHtml(f.title || '')}</p>
          </div>
          <span class="px-2 py-0.5 rounded-sm text-label-sm shrink-0 \${badgeCls}">\${escHtml(sit)}</span>
        </div>
        <div class="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant space-y-1">
          <p class="text-label-sm text-light-outline">Propietario</p>
          <p class="text-title-md text-light-on-surface">\${escHtml(owner ? owner.name : 'Sin propietario')}</p>
          \${phone ? \`<a href="\${escHtml(telHref)}" class="font-mono text-title-md text-light-primary hover:underline inline-flex items-center gap-1.5"><span class="material-symbols-outlined text-[18px]">call</span>\${escHtml(phone)}</a>\` : '<p class="text-body-sm text-light-outline">Sin teléfono registrado</p>'}
        </div>
        <div class="grid grid-cols-2 gap-gutter-sm text-body-sm">
          <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Profesional</p><p class="text-light-on-surface">\${escHtml(f.vet || '—')}</p></div>
          <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Estado</p><p class="text-light-on-surface">\${escHtml(f.status || '—')}</p></div>
          <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Inicio</p><p class="font-mono text-light-on-surface">\${escHtml(followFmtIso(f.start))}</p></div>
          <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Vencimiento</p><p class="font-mono \${overdue ? 'text-status-cancelled-fg font-semibold' : 'text-light-on-surface'}">\${escHtml(followFmtIso(f.due))}</p></div>
          <div class="p-gutter-sm rounded bg-light-surface-container-low col-span-2"><p class="text-label-sm text-light-outline">Cita</p><p class="text-light-on-surface">\${escHtml(aptLine)}</p></div>
          <div class="p-gutter-sm rounded bg-light-surface-container-low col-span-2"><p class="text-label-sm text-light-outline">Evolución</p><p class="text-light-on-surface">\${events.length} \${events.length === 1 ? 'registro' : 'registros'} en el seguimiento</p></div>
        </div>
        \${f.notes ? \`<div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant"><p class="text-label-sm text-light-outline">Notas</p><p class="text-body-sm text-light-on-surface whitespace-pre-line">\${escHtml(f.notes)}</p></div>\` : ''}
        <div class="space-y-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <a href="\${consultaHref}" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
            <span class="material-symbols-outlined text-[18px]">stethoscope</span>
            <span>Nueva Consulta / Visita</span>
          </a>
          <div class="grid grid-cols-2 gap-gutter-sm">
            <button type="button" data-follow-action="evolution" class="h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:border-light-primary hover:text-light-primary inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[17px]">timeline</span>
              <span>Ver evolución</span>
            </button>
            \${apt
              ? \`<a href="../cita/Cita.html?appointmentId=\${encodeURIComponent(apt.id)}" class="h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:border-light-primary hover:text-light-primary inline-flex items-center justify-center gap-1.5"><span class="material-symbols-outlined text-[17px]">event</span><span>Ver cita</span></a>\`
              : \`<button type="button" data-follow-action="book" class="h-9 px-gutter-sm rounded border border-light-primary bg-light-surface-container-lowest text-label-md text-light-primary hover:bg-light-secondary-container/50 inline-flex items-center justify-center gap-1.5"><span class="material-symbols-outlined text-[17px]">edit_calendar</span><span>Programar cita</span></button>\`}
            <button type="button" data-follow-action="task" class="h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:border-light-primary hover:text-light-primary inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[17px]">task_alt</span>
              <span>Crear tarea</span>
            </button>
            <button type="button" data-follow-action="manage" class="h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:border-light-primary hover:text-light-primary inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[17px]">\${live ? 'lock' : 'lock_open'}</span>
              <span>\${live ? 'Cerrar / alta' : 'Gestionar'}</span>
            </button>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-gutter-sm text-label-md">
            <a href="\${historyHref}" class="text-light-primary hover:underline inline-flex items-center gap-1"><span class="material-symbols-outlined text-[16px]">medical_information</span><span>Historial clínico</span></a>
            <a href="\${clientHref}" class="text-light-primary hover:underline inline-flex items-center gap-1"><span class="material-symbols-outlined text-[16px]">group</span><span>\${escHtml(owner ? owner.name : 'Propietario')}</span></a>
          </div>
        </div>\`;
      }

      function renderFollowups() {
        const all = Array.isArray(state.followups) ? state.followups : [];
        const vetSelEl = document.getElementById('follow-vet-filter');
        const scopeEl = document.getElementById('follow-scope-filter');
        const searchEl = document.getElementById('follow-search');
        const vet = vetSelEl ? vetSelEl.value : 'all';
        const scope = scopeEl ? scopeEl.value : 'active';
        const q = searchEl ? searchEl.value.trim().toLowerCase() : '';

        const allOverdue = all.filter(followIsOverdue).length;
        const tabCount = document.getElementById('agenda-tab-seguimientos-count');
        const activeTotal = all.filter(f => f.status === 'En seguimiento').length;
        tabCount.textContent = String(activeTotal);
        tabCount.className = allOverdue > 0
          ? 'px-1.5 py-0.5 rounded-sm bg-status-cancelled-bg text-status-cancelled-fg text-label-sm font-mono font-semibold'
          : 'px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono';

        const base = all.filter(f => (vet === 'all' || f.vet === vet) && followMatchesSearch(f, q));
        const active = base.filter(f => f.status === 'En seguimiento');
        const withAptCount = active.filter(f => !!followAppointment(f)).length;
        const overdueCount = active.filter(followIsOverdue).length;
        document.getElementById('follow-stat-active').textContent = String(active.length);
        document.getElementById('follow-stat-with-apt').textContent = String(withAptCount);
        document.getElementById('follow-stat-no-apt').textContent = String(active.length - withAptCount);
        document.getElementById('follow-stat-overdue').textContent = String(overdueCount);

        document.querySelectorAll('.follow-stat-card').forEach(card => {
          const on = card.dataset.followCard === followCardFilter;
          card.className = 'follow-stat-card text-left p-gutter-md rounded-md border transition-colors ' + (on ? 'border-light-primary bg-light-secondary-container/60' : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low');
          card.setAttribute('aria-pressed', String(on));
        });

        const cardLabels = { active: 'Activos', withApt: 'Con cita', noApt: 'Sin cita', overdue: 'Vencidos' };
        const chip = document.getElementById('follow-filter-chip');
        if (followCardFilter !== 'all') {
          chip.hidden = false;
          document.getElementById('follow-filter-chip-text').textContent = cardLabels[followCardFilter] || followCardFilter;
        } else {
          chip.hidden = true;
        }

        let rows = base.filter(f => {
          if (scope === 'closed') return f.status !== 'En seguimiento';
          if (scope === 'all') return true;
          return f.status === 'En seguimiento';
        });
        if (followCardFilter === 'active') rows = rows.filter(f => f.status === 'En seguimiento');
        else if (followCardFilter === 'withApt') rows = rows.filter(f => f.status === 'En seguimiento' && !!followAppointment(f));
        else if (followCardFilter === 'noApt') rows = rows.filter(f => f.status === 'En seguimiento' && !followAppointment(f));
        else if (followCardFilter === 'overdue') rows = rows.filter(followIsOverdue);

        rows = rows.slice().sort((a, b) => {
          const oa = followIsOverdue(a) ? 0 : 1;
          const ob = followIsOverdue(b) ? 0 : 1;
          if (oa !== ob) return oa - ob;
          return (a.due || '9999-12-31').localeCompare(b.due || '9999-12-31');
        });

        document.getElementById('follow-count-badge').textContent = rows.length + (rows.length === 1 ? ' seguimiento' : ' seguimientos');

        const listEl = document.getElementById('follow-list');
        const emptyEl = document.getElementById('follow-empty');
        if (!rows.length) {
          listEl.innerHTML = '';
          emptyEl.hidden = false;
          document.getElementById('follow-empty-title').textContent = scope === 'active' ? 'Sin seguimientos activos para esta selección' : 'Sin seguimientos para esta selección';
          document.getElementById('follow-empty-text').textContent = followCardFilter !== 'all'
            ? 'Pulsa «Quitar filtro» o cambia los filtros para ver más seguimientos.'
            : 'Cambia los filtros, el ámbito o la búsqueda para ver otros seguimientos.';
          renderFollowDetail(null);
          return;
        }
        emptyEl.hidden = true;
        if (!rows.some(f => f.id === selectedFollowupId)) selectedFollowupId = rows[0].id;

        listEl.innerHTML = rows.map(f => {
          const pet = getPetById(f.petId);
          const owner = pet ? getClientById(pet.clientId) : null;
          const live = f.status === 'En seguimiento';
          const sit = live ? followSituation(f) : f.status;
          const apt = followAppointment(f);
          const overdue = followIsOverdue(f);
          const selected = f.id === selectedFollowupId;
          const badgeCls = live ? followSituationClass(sit) : followStatusClass(f.status);
          const dateLine = f.due
            ? (overdue ? 'Vencía ' : 'Vence ') + followFmtIso(f.due)
            : (live ? 'Sin fecha' : 'Sin vencimiento');
          const aptLine = apt
            ? 'Cita ' + followFmtIso(apt.date) + ' · ' + (apt.time || '')
            : (live ? 'Sin cita' : f.status);
          return \`<button type="button" data-follow-id="\${escHtml(f.id)}" class="follow-row w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_128px_148px_124px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${selected ? 'bg-light-secondary-container/50' : 'hover:bg-light-surface-container-low/70'}">
            <div class="min-w-0">
              <p class="text-title-md text-light-on-surface truncate">\${escHtml(pet ? pet.name : 'Sin mascota')} <span class="text-body-md text-light-on-surface-variant">· \${escHtml(f.title || '')}</span></p>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(owner ? owner.name : 'Sin propietario')}\${owner && owner.phone ? ' · ' + escHtml(owner.phone) : ''}</p>
            </div>
            <p class="text-body-sm text-light-on-surface-variant truncate">\${escHtml(f.vet || '—')}</p>
            <div class="min-w-0">
              <p class="text-label-md font-mono \${overdue ? 'text-status-cancelled-fg font-semibold' : 'text-light-outline'}">\${escHtml(dateLine)}</p>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(aptLine)}</p>
            </div>
            <div class="flex xl:justify-end items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-sm text-label-sm \${badgeCls}">\${escHtml(sit)}</span>
            </div>
          </button>\`;
        }).join('');
        const current = rows.find(f => f.id === selectedFollowupId) || null;
        renderFollowDetail(current);
      }

      function renderCalendar() {
        monthSel.value = String(viewMonth);
        document.getElementById('calendar-year-select').value = String(viewYear);
        const grid = document.getElementById('calendar-grid');
        const firstDay = new Date(viewYear, viewMonth, 1);
        const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
        const busyDates = new Set(state.appointments.map(a => a.date));
        const taskDates = new Set((state.tasks || []).filter(t => t.status !== 'Completada').map(t => t.dueDate));
        const profFilter = profSel.value;

        let html = '';
        for (let i = 0; i < startOffset; i++) html += '<div></div>';
        for (let d = 1; d <= daysInMonth; d++) {
          const iso = viewYear + '-' + String(viewMonth + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
          const isSel = iso === selectedDate;
          const isToday = iso === TODAY_ISO;
          const hasApts = busyDates.has(iso);
          const hasTasks = taskDates.has(iso);
          const holiday = getStaffRestBlock(null, iso);
          const profAvail = profFilter !== 'all' ? checkStaffAvailability(profFilter, iso) : null;
          const isBlocked = Boolean(holiday) || (profAvail && !profAvail.ok);
          const blockTitle = holiday ? holiday.label : (profAvail && !profAvail.ok ? profAvail.reason : '');
          const cls = isSel
            ? 'bg-light-primary text-light-on-primary font-semibold'
            : (isBlocked ? 'bg-status-cancelled-bg/70 text-status-cancelled-fg hover:bg-status-cancelled-bg' : (isToday ? 'bg-light-secondary-container text-light-on-secondary-container font-semibold' : 'text-light-on-surface hover:bg-light-surface-container-low'));
          html += \`<button type="button" data-cal-date="\${iso}" \${blockTitle ? \`title="\${escHtml(blockTitle)}"\` : ''} class="cal-day-btn relative h-9 rounded text-label-md font-mono flex flex-col items-center justify-center transition-colors \${cls}">
            <span>\${d}</span>
            \${(hasApts || hasTasks || isBlocked) ? \`<span class="flex items-center gap-0.5 mt-0.5">\${hasApts ? \`<span class="w-1 h-1 rounded-full \${isSel ? 'bg-light-on-primary' : 'bg-light-primary'}"></span>\` : ''}\${hasTasks ? \`<span class="w-1 h-1 rounded-full \${isSel ? 'bg-light-on-primary/80' : 'bg-status-waiting-fg'}"></span>\` : ''}\${isBlocked ? \`<span class="w-1 h-1 rounded-full \${isSel ? 'bg-light-on-primary' : 'bg-status-cancelled-fg'}"></span>\` : ''}</span>\` : ''}
          </button>\`;
        }
        grid.innerHTML = html;
        grid.querySelectorAll('.cal-day-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedDate = btn.dataset.calDate;
            if (activeTab === 'tareas') document.getElementById('task-scope-filter').value = 'day';
            renderAll();
          });
        });
      }

      function renderAll() {
        renderCalendar();
        renderAgenda();
        renderTasksView();
        renderFollowups();
      }

      document.getElementById('agenda-tab-citas').addEventListener('click', () => setAgendaTab('citas'));
      document.getElementById('agenda-tab-tareas').addEventListener('click', () => setAgendaTab('tareas'));
      document.getElementById('agenda-tab-seguimientos').addEventListener('click', () => setAgendaTab('seguimientos'));
      document.getElementById('rail-view-all-tasks-btn').addEventListener('click', () => setAgendaTab('tareas'));
      document.getElementById('rail-new-task-btn').addEventListener('click', () => window.openTaskModal && window.openTaskModal(null));
      document.getElementById('tasks-empty-new-btn').addEventListener('click', () => window.openTaskModal && window.openTaskModal(null));
      document.getElementById('task-scope-filter').addEventListener('change', renderTasksView);
      taskStaffSel.addEventListener('change', renderTasksView);
      document.getElementById('task-status-filter').addEventListener('change', renderTasksView);
      document.getElementById('follow-list').addEventListener('click', (e) => {
        const row = e.target.closest('[data-follow-id]');
        if (!row) return;
        selectedFollowupId = row.dataset.followId;
        try { sessionStorage.setItem('vetelrocho_agenda_follow_sel', selectedFollowupId); } catch (_) {}
        renderFollowups();
      });
      document.getElementById('follow-detail-panel').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-follow-action]');
        if (!btn) return;
        const f = (state.followups || []).find(x => x.id === selectedFollowupId);
        if (!f) return;
        const action = btn.dataset.followAction;
        if (action === 'evolution') showEvolution(f.id);
        else if (action === 'book') followBook(f.id);
        else if (action === 'task') followTask(f.id);
        else if (action === 'manage') followManage(f.id);
      });
      document.querySelectorAll('.follow-stat-card').forEach(card => {
        card.addEventListener('click', () => {
          const key = card.dataset.followCard;
          followCardFilter = followCardFilter === key ? 'all' : key;
          if (followCardFilter !== 'all') document.getElementById('follow-scope-filter').value = 'active';
          renderFollowups();
        });
      });
      document.getElementById('follow-vet-filter').addEventListener('change', renderFollowups);
      document.getElementById('follow-scope-filter').addEventListener('change', () => { followCardFilter = 'all'; renderFollowups(); });
      document.getElementById('follow-search').addEventListener('input', renderFollowups);
      document.getElementById('follow-filter-clear').addEventListener('click', () => {
        followCardFilter = 'all';
        document.getElementById('follow-scope-filter').value = 'active';
        renderFollowups();
      });
      document.getElementById('reschedule-all-overdue-today-btn').addEventListener('click', () => {
        let moved = 0;
        (state.tasks || []).forEach(t => {
          if (t.status !== 'Completada' && t.dueDate < TODAY_ISO) {
            t.dueDate = TODAY_ISO;
            moved++;
          }
        });
        if (!moved) return;
        openRescheduleTaskId = null;
        saveState(state);
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast(moved + (moved === 1 ? ' tarea vencida pasada a hoy.' : ' tareas vencidas pasadas a hoy.'));
      });
      window.addEventListener('vetelrocho:tasks-updated', renderAll);

      document.getElementById('close-qp-btn').addEventListener('click', () => { document.getElementById('quick-patient-modal').hidden = true; });
      profSel.addEventListener('change', () => { renderCalendar(); renderAgenda(); });
      document.getElementById('filter-status').addEventListener('change', renderAgenda);
      monthSel.addEventListener('change', () => { viewMonth = Number(monthSel.value); renderCalendar(); });
      document.getElementById('calendar-year-select').addEventListener('change', (e) => { viewYear = Number(e.target.value); renderCalendar(); });
      document.getElementById('prev-month-btn').addEventListener('click', () => {
        viewMonth--;
        if (viewMonth < 0) { viewMonth = 11; viewYear = Math.max(2025, viewYear - 1); }
        renderCalendar();
      });
      document.getElementById('next-month-btn').addEventListener('click', () => {
        viewMonth++;
        if (viewMonth > 11) { viewMonth = 0; viewYear = Math.min(2028, viewYear + 1); }
        renderCalendar();
      });
      document.getElementById('today-btn').addEventListener('click', () => {
        selectedDate = TODAY_ISO; viewYear = Number(TODAY_ISO.slice(0, 4)); viewMonth = Number(TODAY_ISO.slice(5, 7)) - 1;
        renderAll();
      });

      setAgendaTab(activeTab);
    </script>
  </body>
</html>`;

writeScreen("screens/agenda-principal/AgendaPrincipal.html", agendaHtml);

// ============================================================================
// 2. CITA (Creación y Edición — Active parent: Agenda)
// ============================================================================
const activeFollowupBackground = '#FFF0F5';
const citaHtml = `${renderHead("Cita")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("agenda")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin space-y-gutter-lg">
          <!-- Cabecera de Cita -->
          <div class="flex flex-wrap items-center justify-between gap-gutter-md">
            <div class="flex items-center gap-gutter-md min-w-0">
              <a href="../agenda-principal/AgendaPrincipal.html" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">arrow_back</span>
                <span>Agenda</span>
              </a>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <div class="inline-flex items-center gap-gutter-sm min-w-0 text-light-on-surface">
                    <svg aria-hidden="true" class="shrink-0" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18"/></svg>
                    <h1 id="cita-heading" class="font-headline text-headline-lg truncate">Cita C-2026-1142 · Kira</h1>
                  </div>
                  <span id="cita-status-badge" class="px-2 py-0.5 rounded-sm text-label-sm bg-status-consulting-bg text-status-consulting-fg">En consulta</span>
                </div>
                <p id="cita-subtitle" class="text-body-sm text-light-outline mt-0.5">Jueves, 17 de diciembre de 2026 · 10:00 (30 min) · Dra. Marta Gómez</p>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-gutter-sm">
              <button type="button" id="save-cita-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">save</span>
                <span>Guardar cita</span>
              </button>
              <a id="start-batch-btn" hidden href="../operacion-lote/OperacionLote.html" class="h-9 px-gutter-md rounded border border-light-primary bg-light-secondary-container/35 text-label-lg text-light-primary hover:bg-light-secondary-container inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">layers</span>
                <span>Consultas en Lote</span>
              </a>
              <a id="start-visit-btn" href="../consulta-visita/ConsultaVisita.html" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">stethoscope</span>
                <span>Abrir Consulta / Visita</span>
              </a>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-gutter-xl items-start">
            <!-- Formulario principal -->
            <div class="space-y-gutter-lg">
              <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-md">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="font-headline text-headline-md text-light-on-surface">Cliente y paciente</h2>
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <a id="cita-client-link" href="../clientes/Clientes.html" class="text-label-md text-light-primary hover:underline inline-flex items-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">group</span><span>Propietario</span>
                    </a>
                    <a id="cita-pet-link" href="../mascotas/Mascotas.html" class="text-label-md text-light-primary hover:underline inline-flex items-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">pets</span><span>Mascota</span>
                    </a>
                    <a id="cita-history-link" href="../historial-clinico/HistorialClinico.html" class="text-label-md text-light-primary hover:underline inline-flex items-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">medical_information</span><span>Ver historial clínico</span>
                    </a>
                  </div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div>
                    <label for="c-client" class="block text-label-md text-light-on-surface mb-1">Cliente / Propietario *</label>
                    <select id="c-client" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary"></select>
                  </div>
                  <div>
                    <label for="c-pet" class="block text-label-md text-light-on-surface mb-1">Mascota / Paciente *</label>
                    <select id="c-pet" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary"></select>
                  </div>
                </div>
                <div id="cita-alert-box" hidden class="p-gutter-md rounded bg-light-error-container text-light-on-error-container flex items-start gap-2 text-body-sm">
                  <span class="material-symbols-outlined text-[18px] shrink-0">warning</span>
                  <span id="cita-alert-text"></span>
                </div>
              </section>

              <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-md">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 class="font-headline text-headline-md text-light-on-surface">Seguimiento clínico</h2>
                    <p class="text-body-sm text-light-outline">Vincula la cita a un seguimiento activo del paciente. La cita contará como su próxima cita de control.</p>
                  </div>
                  <span id="cita-followup-active-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono shrink-0">0 activos</span>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-gutter-md items-end">
                  <div>
                    <label for="c-followup" class="block text-label-md text-light-on-surface mb-1">Seguimiento vinculado</label>
                    <select id="c-followup" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary"></select>
                  </div>
                  <button type="button" id="c-followup-manage-btn" hidden class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">clinical_notes</span>
                    <span>Gestionar seguimiento</span>
                  </button>
                </div>
                <div id="cita-followup-info" hidden class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-gutter-sm text-body-sm"></div>
              </section>

              <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-md">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="font-headline text-headline-md text-light-on-surface">Fecha, horario y asignación</h2>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                  <div>
                    <label for="c-date" class="block text-label-md text-light-on-surface mb-1">Fecha *</label>
                    <input id="c-date" type="date" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-mono-md font-mono text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
                  </div>
                  <div>
                    <label for="c-time" class="block text-label-md text-light-on-surface mb-1">Hora de inicio *</label>
                    <input id="c-time" type="time" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-mono-md font-mono text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
                  </div>
                  <div>
                    <label for="c-duration" class="block text-label-md text-light-on-surface mb-1">Duración</label>
                    <select id="c-duration" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                      <option value="15">15 min</option>
                      <option value="30">30 min</option>
                      <option value="45">45 min</option>
                      <option value="60">60 min</option>
                    </select>
                  </div>
                  <div>
                    <label for="c-type" class="block text-label-md text-light-on-surface mb-1">Tipo de cita / visita</label>
                    <select id="c-type" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                  </div>
                  <div>
                    <label for="c-vet" class="block text-label-md text-light-on-surface mb-1">Profesional asignado</label>
                    <select id="c-vet" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                  </div>
                  <div>
                    <div class="flex items-center justify-between gap-2 mb-1">
                      <label for="c-room" class="text-label-md text-light-on-surface">Consulta / Sala</label>
                      <a href="../configuracion-clinica/ConfiguracionClinica.html?tab=salas" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5"><span>Configurar salas</span><span class="material-symbols-outlined text-[13px]">open_in_new</span></a>
                    </div>
                    <select id="c-room" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                  </div>
                </div>
                <div id="cita-availability-box" hidden class="p-gutter-md rounded border text-body-sm flex flex-wrap items-center justify-between gap-gutter-sm"></div>
                <div>
                  <label for="c-reason" class="block text-label-md text-light-on-surface mb-1">Motivo de la cita *</label>
                  <input id="c-reason" type="text" placeholder="Ej. Cojera en extremidad posterior derecha, vacunación anual..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
                </div>
                <div>
                  <label for="c-notes" class="block text-label-md text-light-on-surface mb-1">Notas de recepción</label>
                  <textarea id="c-notes" rows="3" placeholder="Indicaciones de ayuno, confirmación telefónica, preferencias..." class="w-full p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary"></textarea>
                </div>
              </section>
            </div>

            <!-- Panel derecho (340px): Control de cita -->
            <aside class="space-y-gutter-lg">
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                <h2 class="font-headline text-title-md text-light-on-surface">Control de cita</h2>
                <div class="grid grid-cols-2 gap-gutter-xs" id="cita-state-buttons">
                  <button type="button" data-state="Programada" class="cita-state-btn h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low">Programada</button>
                  <button type="button" data-state="Confirmada" class="cita-state-btn h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low">Confirmada</button>
                  <button type="button" data-state="En espera" class="cita-state-btn h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low">En espera</button>
                  <button type="button" data-state="En consulta" class="cita-state-btn h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low">En consulta</button>
                  <button type="button" data-state="Finalizada" class="cita-state-btn h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low">Finalizada</button>
                  <button type="button" data-state="Cancelada" class="cita-state-btn h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low">Cancelada</button>
                  <button type="button" data-state="Inasistencia" class="cita-state-btn h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low col-span-2">Inasistencia</button>
                </div>
                <div class="pt-gutter-sm border-t border-light-outline-variant space-y-gutter-sm text-body-sm">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-light-outline">Recordatorio</span>
                    <span id="cita-reminder-text" class="text-label-md text-light-on-surface text-right">Sin enviar</span>
                  </div>
                  <p id="cita-reminder-policy-note" hidden class="p-2 rounded bg-status-waiting-bg/70 text-status-waiting-fg text-label-sm"></p>
                  <div class="flex items-center gap-1.5">
                    <select id="cita-reminder-channel" aria-label="Canal para enviar recordatorio" class="flex-1 min-w-0 h-8 px-2 rounded border border-light-outline-variant bg-light-surface-container-low text-label-md">
                      <option value="whatsapp">WhatsApp</option>
                      <option value="telegram">Telegram</option>
                      <option value="email">Correo electrónico</option>
                    </select>
                    <button type="button" id="resend-reminder-btn" class="h-8 px-3 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low shrink-0">Enviar aviso</button>
                  </div>
                  <a id="cita-wa-assisted-link" hidden target="_blank" rel="noopener noreferrer" class="w-full h-8 rounded border border-emerald-300 bg-emerald-50 text-emerald-900 text-label-md inline-flex items-center justify-center gap-1 hover:bg-emerald-100">
                    <span class="material-symbols-outlined text-[15px]">open_in_new</span>
                    <span>Abrir WhatsApp Web (asistido)</span>
                  </a>
                  <a id="cita-reminder-log-link" href="../configuracion-avisos/ConfiguracionAvisos.html?tab=registro" target="_blank" rel="noopener noreferrer" class="block text-label-sm text-light-primary hover:underline">Ver registro de avisos →</a>
                </div>
                <div class="pt-gutter-sm border-t border-light-outline-variant space-y-1 text-body-sm">
                  <div class="flex items-center justify-between">
                    <span class="text-light-outline">Deuda pendiente del cliente</span>
                    <span id="cita-debt-amount" class="font-mono text-label-lg text-status-confirmed-fg">0,00 €</span>
                  </div>
                  <a id="cita-invoices-link" href="../facturacion/Facturacion.html" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline">Ver facturación del cliente</a>
                </div>
                <div id="cita-feedback" hidden class="p-gutter-sm rounded bg-status-confirmed-bg text-status-confirmed-fg text-label-md"></div>
                <div class="pt-gutter-sm border-t border-light-outline-variant">
                  <button type="button" id="delete-cita-btn" class="w-full h-8 rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg">Eliminar cita</button>
                </div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>

    <script>
${renderCoreRuntimeJs()}
${typeRuntime(true)}
      initShell();

      const MONTHS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
      const DAYS_FULL = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
      function formatLongDate(iso) {
        if (!iso) return 'Fecha sin asignar';
        const [y, m, d] = iso.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        return DAYS_FULL[dt.getDay()] + ', ' + d + ' de ' + MONTHS[m - 1] + ' de ' + y;
      }

      const paramAptId = urlParams.get('appointmentId');
      const paramFollowupId = urlParams.get('followupId');
      const isNewMode = urlParams.get('mode') === 'new' || (!!paramFollowupId && !paramAptId);
      const paramClientId = urlParams.get('clientId');
      const paramPetId = urlParams.get('petId');

      if (paramAptId && !isNewMode && !state.appointments.some(a => a.id === paramAptId)) {
        location.replace('../agenda-principal/AgendaPrincipal.html');
      }
      let currentApt = isNewMode
        ? null
        : (paramAptId ? state.appointments.find(a => a.id === paramAptId) : state.appointments.find(a => a.id === 'C-2026-1142') || state.appointments[0]);
      let currentStatus = currentApt ? currentApt.status : 'Programada';
      let linkedFollowupId = paramFollowupId || (currentApt && currentApt.followupId) || '';

      const clientSel = document.getElementById('c-client');
      const petSel = document.getElementById('c-pet');
      const typeSel = document.getElementById('c-type');
      const vetSel = document.getElementById('c-vet');
      const followSel = document.getElementById('c-followup');

      function populateStaticSelects() {
        clientSel.innerHTML = '<option value="">Seleccionar cliente...</option>' + state.clients.map(c => \`<option value="\${c.id}">\${escHtml(c.name)} · \${escHtml(c.phone)}</option>\`).join('');
        vetSel.innerHTML = buildStaffOptionsHtml(getClinicalStaff(), currentApt ? currentApt.vet : '', { valueField: 'name', showRole: true, includeEmpty: true, emptyLabel: '— Seleccionar profesional —' });
        document.getElementById('c-room').innerHTML = buildRoomOptionsHtml(getBookableRooms(), currentApt ? currentApt.room : '');
      catalog.options(typeSel,currentApt);
      typeShortcut(typeSel,currentApt);
      }


      function populatePetsForClient(clientId, selectedPetId) {
        if (!clientId) {
          petSel.innerHTML = '<option value="">Selecciona primero un cliente...</option>';
          syncContextCards();
          return;
        }
        const pets = state.pets.filter(p => p.clientId === clientId).sort((a, b) => a.name.localeCompare(b.name, 'es'));
        petSel.innerHTML = '<option value="">Seleccionar mascota (' + pets.length + ')...</option>' + pets.map(p => \`<option value="\${p.id}">\${escHtml(p.name)} (\${escHtml(p.species)} · \${escHtml(p.chip)})</option>\`).join('');
        if (selectedPetId && pets.some(p => p.id === selectedPetId)) petSel.value = selectedPetId;
        else if (pets.length === 1) petSel.value = pets[0].id;
        syncContextCards();
      }

      function aptBadgeClass(status) {
        return status === 'Inasistencia' ? 'bg-status-waiting-bg text-status-waiting-fg' : badgeClassFor(status);
      }

      function followFmtIso(iso) {
        if (!iso) return '—';
        const parts = String(iso).split('-').map(Number);
        if (parts.length < 3 || !parts[0] || !parts[1] || !parts[2]) return '—';
        return String(parts[2]).padStart(2, '0') + '/' + String(parts[1]).padStart(2, '0') + '/' + parts[0];
      }

      function populateFollowupOptions(selectedId) {
        const petId = petSel.value;
        const all = Array.isArray(state.followups) ? state.followups : [];
        const active = all.filter(f => petId && f.petId === petId && f.status === 'En seguimiento');
        const counter = document.getElementById('cita-followup-active-count');
        counter.textContent = active.length + (active.length === 1 ? ' activo' : ' activos');
        counter.closest('section').style.backgroundColor = active.length ? '${activeFollowupBackground}' : '';
        if (!petId) {
          followSel.innerHTML = '<option value="">Selecciona primero una mascota...</option>';
          linkedFollowupId = '';
          syncFollowInfo();
          return;
        }
        const current = selectedId ? all.find(f => f.id === selectedId) : null;
        const opts = active.slice();
        if (current && current.petId === petId && !opts.some(f => f.id === current.id)) opts.push(current);
        followSel.innerHTML = '<option value="">Sin seguimiento</option>' + opts.map(f => {
          const live = f.status === 'En seguimiento';
          const sit = live ? followSituation(f) : f.status;
          return \`<option value="\${escHtml(f.id)}">\${escHtml(f.title || 'Seguimiento')} · \${escHtml(f.vet || '')} · \${escHtml(sit)}</option>\`;
        }).join('');
        followSel.value = (selectedId && opts.some(f => f.id === selectedId)) ? selectedId : '';
        linkedFollowupId = followSel.value || '';
        syncFollowInfo();
      }

      function syncFollowInfo() {
        const info = document.getElementById('cita-followup-info');
        const manageBtn = document.getElementById('c-followup-manage-btn');
        const petId = petSel.value;
        const all = Array.isArray(state.followups) ? state.followups : [];
        const id = followSel.value || '';
        linkedFollowupId = id;
        const f = id ? all.find(x => x.id === id) : null;
        manageBtn.hidden = !f;
        if (!petId) {
          info.hidden = true;
          info.innerHTML = '';
          syncContextCards();
          return;
        }
        if (!f) {
          const activeCount = all.filter(x => x.petId === petId && x.status === 'En seguimiento').length;
          info.hidden = false;
          info.innerHTML = activeCount
            ? '<p class="text-light-outline">Sin seguimiento vinculado. Elige uno para que esta cita cuente como su próxima cita de control.</p>'
            : '<p class="text-light-outline">Este paciente no tiene seguimientos activos. Puedes crear uno al cerrar la Consulta / Visita.</p>';
          syncContextCards();
          return;
        }
        const live = f.status === 'En seguimiento';
        const sit = live ? followSituation(f) : f.status;
        const apt = followAppointment(f);
        const sameAsThis = !!(currentApt && apt && apt.id === currentApt.id);
        const aptText = sameAsThis
          ? 'Esta cita' + (f.due ? ' · vence ' + followFmtIso(f.due) : '')
          : (apt ? 'Cita ' + followFmtIso(apt.date) + ' · ' + (apt.time || '') : 'Sin cita programada');
        const badgeCls = live
          ? (sit === 'Con cita' ? 'bg-status-confirmed-bg text-status-confirmed-fg' : ((sit === 'Vencida' || sit === 'Fuera de plazo') ? 'bg-status-cancelled-bg text-status-cancelled-fg' : 'bg-status-waiting-bg text-status-waiting-fg'))
          : (f.status === 'Alta médica' ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-status-finished-bg text-status-finished-fg');
        info.hidden = false;
        info.innerHTML = \`<div class="flex flex-wrap items-start justify-between gap-gutter-sm">
          <div class="min-w-0">
            <p class="text-title-md text-light-on-surface">\${escHtml(f.title || 'Seguimiento')}</p>
            <p class="text-label-md text-light-on-surface-variant">\${escHtml(f.vet || '—')} · Inicio \${escHtml(followFmtIso(f.start))} · Vence \${escHtml(followFmtIso(f.due))}</p>
          </div>
          <span class="px-2 py-0.5 rounded-sm text-label-sm shrink-0 \${badgeCls}">\${escHtml(sit)}</span>
        </div>
        <p class="text-light-on-surface-variant">\${escHtml(aptText)}\${live ? '' : ' · Seguimiento cerrado: la cita quedará solo como referencia histórica.'}</p>
        <div class="flex flex-wrap items-center gap-gutter-sm">
          <button type="button" data-follow-evolution="\${escHtml(f.id)}" class="h-8 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-primary hover:bg-light-secondary-container/50 inline-flex items-center gap-1"><span class="material-symbols-outlined text-[16px]">timeline</span><span>Ver evolución</span></button>
          <a href="../historial-clinico/HistorialClinico.html?petId=\${encodeURIComponent(f.petId)}&from=cita&tab=seguimientos" class="text-label-md text-light-primary hover:underline inline-flex items-center gap-1"><span class="material-symbols-outlined text-[16px]">medical_information</span><span>Historial clínico</span></a>
        </div>\`;
        syncContextCards();
      }

      function syncContextCards() {
        const cId = clientSel.value;
        const pId = petSel.value;
        const pet = getPetById(pId);
        const owner = cId ? getClientById(cId) : null;
        const alertBox = document.getElementById('cita-alert-box');
        if (pet && pet.alerts) {
          document.getElementById('cita-alert-text').textContent = pet.alerts;
          alertBox.hidden = false;
        } else {
          alertBox.hidden = true;
        }
        document.getElementById('cita-client-link').href = '../clientes/Clientes.html' + (cId ? '?clientId=' + cId : '');
        document.getElementById('cita-pet-link').href = '../mascotas/Mascotas.html' + (pId ? '?petId=' + pId : '');
        document.getElementById('cita-history-link').href = '../historial-clinico/HistorialClinico.html' + (pId ? '?petId=' + pId + '&from=cita' : '?from=cita');
        const debt = cId ? getClientPendingDebt(cId) : 0;
        const debtEl = document.getElementById('cita-debt-amount');
        debtEl.textContent = fmtEuro(debt);
        debtEl.className = 'font-mono text-label-lg ' + (debt > 0 ? 'text-status-waiting-fg' : 'text-status-confirmed-fg');

        const startBtn = document.getElementById('start-visit-btn');
        const qs = new URLSearchParams({ from: 'cita' });
        if (currentApt) qs.set('appointmentId', currentApt.id);
        if (pId) qs.set('petId', pId);
        if (cId) qs.set('clientId', cId);
        if (linkedFollowupId) qs.set('followupId', linkedFollowupId);
        startBtn.href = '../consulta-visita/ConsultaVisita.html?' + qs.toString();
        const canStartClinical = canModule('consultas') && canAction('clinicalWrite');
        startBtn.hidden = !canStartClinical;
        startBtn.classList.toggle('hidden', !canStartClinical);

        const batchBtn = document.getElementById('start-batch-btn');
        if (batchBtn) {
          const ownerPetsCount = cId ? state.pets.filter(p => p.clientId === cId).length : 0;
          const allowBatch = canModule('lote') && canAction('clinicalWrite');
          batchBtn.hidden = !allowBatch || !(ownerPetsCount >= 2 || (owner && ['Refugio / Protectora', 'Protectora', 'Núcleo zoológico'].includes(owner.type)));
          const bqs = new URLSearchParams({ from: 'cita' });
          if (currentApt) bqs.set('appointmentId', currentApt.id);
          if (cId) bqs.set('clientId', cId);
          batchBtn.href = '../operacion-lote/OperacionLote.html?' + bqs.toString();
        }
        const delCitaBtn = document.getElementById('delete-cita-btn');
        if (delCitaBtn && !canAction('deleteRecords')) {
          delCitaBtn.hidden = true;
        }

        const titlePrefix = currentApt ? 'Cita ' + currentApt.id : 'Nueva cita';
        document.getElementById('cita-heading').textContent = titlePrefix + (pet ? ' · ' + pet.name : '');
        const dateVal = document.getElementById('c-date').value;
        const timeVal = document.getElementById('c-time').value || '—';
        const durVal = document.getElementById('c-duration').value || '30';
        document.getElementById('cita-subtitle').textContent = formatLongDate(dateVal) + ' · ' + timeVal + ' (' + durVal + ' min) · ' + (vetSel.value || 'Sin profesional asignado');
        syncCitaReminderCard(owner, pet);
        syncCitaAvailability();
      }

      function syncCitaReminderCard(owner, pet) {
        const noteEl = document.getElementById('cita-reminder-policy-note');
        const chSel = document.getElementById('cita-reminder-channel');
        const waLink = document.getElementById('cita-wa-assisted-link');
        const logLink = document.getElementById('cita-reminder-log-link');
        if (!chSel) return;
        if (logLink) {
          logLink.href = '../configuracion-avisos/ConfiguracionAvisos.html?tab=registro' + (owner ? '&clientId=' + encodeURIComponent(owner.id) : '');
        }
        if (!owner) {
          if (noteEl) noteEl.hidden = true;
          if (waLink) waLink.hidden = true;
          return;
        }
        const comm = getClientCommunicationSummary(owner, 'care');
        if (comm.effectiveChannel && chSel.dataset.userPicked !== '1') {
          chSel.value = comm.effectiveChannel;
        }
        if (noteEl) {
          if (!comm.hasConsent || comm.preferredChannel === 'none') {
            noteEl.textContent = comm.warnings[0] || 'El cliente no acepta recordatorios automáticos.';
            noteEl.hidden = false;
          } else if (comm.warnings.length) {
            noteEl.textContent = comm.warnings[0];
            noteEl.hidden = false;
          } else {
            noteEl.hidden = true;
          }
        }
        if (waLink) {
          const ns = getNotificationSettings();
          const waDest = comm.channelsMap?.whatsapp?.destination || '';
          const showWa = chSel.value === 'whatsapp' && ns.channels?.whatsapp?.mode === 'assisted' && !!waDest;
          waLink.hidden = !showWa;
          if (showWa) {
            const sample = renderNotificationTemplate('tpl-apt-rem1', 'whatsapp', {
              cliente_nombre: owner.name,
              mascota_nombre: pet?.name || 'tu mascota',
              cita_fecha: fmtNotifDateEs(document.getElementById('c-date').value || getTodayIso()),
              cita_hora: document.getElementById('c-time').value || '10:00',
              cita_motivo: document.getElementById('c-reason').value || 'Consulta',
              veterinario: vetSel.value || 'el equipo veterinario',
            });
            waLink.href = buildAssistedWhatsAppUrl(waDest, sample.body);
          }
        }
      }

      function syncCitaAvailability() {
        const box = document.getElementById('cita-availability-box');
        const saveBtn = document.getElementById('save-cita-btn');
        const dateVal = document.getElementById('c-date').value;
        const timeVal = document.getElementById('c-time').value;
        const durVal = Number(document.getElementById('c-duration').value) || 30;
        const selectedVet = vetSel.value;
        Array.from(vetSel.options).forEach(opt => {
          const baseName = opt.value;
          if (!baseName) return;
          const a = checkStaffAvailability(baseName, dateVal);
          opt.textContent = a.ok ? baseName : baseName + ' — ' + (a.code === 'rest' ? a.rest.label : 'Día libre');
        });
        if (!box) return;
        if (!selectedVet) {
          box.hidden = true;
          if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            saveBtn.title = '';
          }
          return;
        }
        const avail = checkStaffAvailability(selectedVet, dateVal, timeVal, durVal);
        if (!avail.ok) {
          box.className = 'p-gutter-md rounded border border-status-cancelled-fg/35 bg-status-cancelled-bg text-status-cancelled-fg text-body-sm flex flex-wrap items-center justify-between gap-gutter-sm';
          box.innerHTML = \`<div class="flex items-start gap-2 min-w-0"><span class="material-symbols-outlined text-[18px] shrink-0 mt-0.5">\${avail.code === 'rest' ? 'event_busy' : 'schedule'}</span><div><p class="font-semibold">Asignación bloqueada</p><p class="text-label-md">\${escHtml(avail.reason)}</p></div></div><div class="flex items-center gap-2 shrink-0 text-label-md"><a href="../equipo-horario/EquipoHorario.html" target="_blank" rel="noopener noreferrer" class="underline">Horario</a><a href="../equipo-descanso/EquipoDescanso.html" target="_blank" rel="noopener noreferrer" class="underline">Descanso</a></div>\`;
          box.hidden = false;
          if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.classList.add('opacity-50', 'cursor-not-allowed');
            saveBtn.title = avail.reason;
          }
        } else {
          const hours = avail.slots.map(s => s.start + '–' + s.end).join(' y ');
          box.className = 'px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant text-label-md flex flex-wrap items-center justify-between gap-gutter-sm';
          box.innerHTML = \`<div class="flex items-center gap-1.5"><span class="material-symbols-outlined text-[16px] text-status-confirmed-fg">check_circle</span><span>Horario disponible de <strong>\${escHtml(selectedVet)}</strong>: <span class="font-mono text-light-on-surface">\${escHtml(hours || '—')}</span></span></div><a href="../equipo-horario/EquipoHorario.html" target="_blank" rel="noopener noreferrer" class="text-light-primary hover:underline">Configurar horario</a>\`;
          box.hidden = !hours;
          if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            saveBtn.title = '';
          }
        }
      }

      function syncStateButtons() {
        const badge = document.getElementById('cita-status-badge');
        badge.textContent = currentStatus;
        badge.className = 'px-2 py-0.5 rounded-sm text-label-sm ' + aptBadgeClass(currentStatus);
        document.querySelectorAll('.cita-state-btn').forEach(btn => {
          const active = btn.dataset.state === currentStatus;
          const extra = btn.dataset.state === 'Inasistencia' ? ' col-span-2' : '';
          btn.setAttribute('aria-pressed', String(active));
          btn.className = 'cita-state-btn h-8 rounded border text-label-md ' + aptBadgeClass(btn.dataset.state)
            + (active ? ' border-black font-semibold' : ' border-light-outline-variant hover:border-light-outline') + extra;
        });
      }

      function showFeedback(msg) {
        const fb = document.getElementById('cita-feedback');
        fb.textContent = msg;
        fb.hidden = false;
      }

      populateStaticSelects();

      if (currentApt) {
        clientSel.value = currentApt.clientId;
        populatePetsForClient(currentApt.clientId, currentApt.petId);
        document.getElementById('c-date').value = currentApt.date;
        document.getElementById('c-time').value = currentApt.time;
        document.getElementById('c-duration').value = String(currentApt.duration);
        vetSel.value = currentApt.vet;
        document.getElementById('c-room').value = currentApt.room;
        document.getElementById('c-reason').value = currentApt.reason;
        document.getElementById('c-notes').value = currentApt.notes || '';
        document.getElementById('cita-reminder-text').textContent = currentApt.reminder || 'Pendiente';
        populateFollowupOptions(linkedFollowupId);
      } else {
        // Modo creación vacío (preseleccionando solo si llegó clientId/petId/followupId)
        const paramFollowup = paramFollowupId && Array.isArray(state.followups) ? state.followups.find(f => f.id === paramFollowupId) : null;
        const initPet = paramPetId ? getPetById(paramPetId) : (paramFollowup ? getPetById(paramFollowup.petId) : null);
        const initClientId = paramClientId || (initPet ? initPet.clientId : '');
        clientSel.value = initClientId;
        populatePetsForClient(initClientId, initPet ? initPet.id : '');
        document.getElementById('c-date').value = urlParams.get('date') || getTodayIso();
        document.getElementById('c-time').value = '12:00';
        document.getElementById('c-duration').value = '30';
        const paramVet = urlParams.get('vet');
        vetSel.value = (paramVet && Array.from(vetSel.options).some(o => o.value === paramVet)) ? paramVet : '';
        document.getElementById('c-room').value = (getBookableRooms()[0]?.name) || 'Consulta 1';
        document.getElementById('c-reason').value = paramFollowup ? 'Revisión de seguimiento: ' + (paramFollowup.title || '') : '';
        document.getElementById('c-notes').value = '';
        document.getElementById('cita-reminder-text').textContent = 'Sin enviar';
        document.getElementById('delete-cita-btn').hidden = true;
        populateFollowupOptions(linkedFollowupId);
      }
      syncStateButtons();
      syncContextCards();

      clientSel.addEventListener('change', () => {
        linkedFollowupId = '';
        populatePetsForClient(clientSel.value, '');
        populateFollowupOptions('');
      });
      petSel.addEventListener('change', () => {
        linkedFollowupId = '';
        populateFollowupOptions('');
        syncContextCards();
      });
      followSel.addEventListener('change', () => {
        linkedFollowupId = followSel.value || '';
        syncFollowInfo();
      });
      document.getElementById('c-followup-manage-btn').addEventListener('click', () => {
        if (followSel.value) followManage(followSel.value);
      });
      document.getElementById('cita-followup-info').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-follow-evolution]');
        if (btn) showEvolution(btn.dataset.followEvolution);
      });
      ['c-date', 'c-time', 'c-duration', 'c-vet'].forEach(id => {
        document.getElementById(id).addEventListener('change', syncContextCards);
      });

      document.querySelectorAll('.cita-state-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          currentStatus = btn.dataset.state;
          if (currentApt) { currentApt.status = currentStatus; saveState(state); }
          syncStateButtons();
        });
      });

      document.getElementById('start-visit-btn').addEventListener('click', (e) => {
        if (!petSel.value) {
          e.preventDefault();
          showFeedback('Selecciona primero un cliente y una mascota para iniciar Consulta / Visita.');
          return;
        }
        if (currentApt && (currentApt.petId !== petSel.value || currentApt.clientId !== clientSel.value ||
            currentApt.vet !== vetSel.value || (currentApt.followupId || '') !== followSel.value ||
            (currentApt.reason || '') !== document.getElementById('c-reason').value.trim() ||
            currentApt.date !== document.getElementById('c-date').value || currentApt.time !== document.getElementById('c-time').value ||
            catalog.read(typeSel,currentApt).typeId !== currentApt.typeId)) {
          e.preventDefault();
          showFeedback('Guarda los cambios de la cita antes de continuar.');
        }
      });

      document.getElementById('save-cita-btn').addEventListener('click', () => {
        if (!clientSel.value || !petSel.value || !vetSel.value || !document.getElementById('c-reason').value.trim()) {
          showFeedback(!vetSel.value
            ? 'Selecciona el profesional asignado antes de guardar la cita.'
            : 'Completa cliente, mascota y motivo de la cita antes de guardar.');
          if (!vetSel.value) vetSel.focus();
          return;
        }
        const availCheck = checkStaffAvailability(vetSel.value, document.getElementById('c-date').value, document.getElementById('c-time').value, Number(document.getElementById('c-duration').value) || 30);
        if (!availCheck.ok) {
          showFeedback(availCheck.reason);
          return;
        }
        const payload = {
          date: document.getElementById('c-date').value,
          time: document.getElementById('c-time').value,
          duration: Number(document.getElementById('c-duration').value),
          clientId: clientSel.value,
          petId: petSel.value,
          ...catalog.read(typeSel,currentApt),
          vet: vetSel.value,
          room: document.getElementById('c-room').value,
          reason: document.getElementById('c-reason').value.trim(),
          notes: document.getElementById('c-notes').value.trim(),
          status: currentStatus,
          followupId: followSel.value || '',
        };
        if (currentApt) {
          Object.assign(currentApt, payload);
        } else {
          currentApt = {
            id: nextClinicalId('appointments','C-2026-',1152),
            reminder: 'Pendiente',
            ...payload,
          };
          state.appointments.push(currentApt);
          document.getElementById('delete-cita-btn').hidden = false;
        }
        saveState(state);
        syncContextCards();
        showFeedback('Cita ' + currentApt.id + ' guardada correctamente en la agenda.');
      });

      document.getElementById('cita-reminder-channel')?.addEventListener('change', () => {
        const chSel = document.getElementById('cita-reminder-channel');
        chSel.dataset.userPicked = '1';
        syncCitaReminderCard(getClientById(clientSel.value), getPetById(petSel.value));
      });

      document.getElementById('resend-reminder-btn').addEventListener('click', () => {
        const owner = getClientById(clientSel.value);
        const pet = getPetById(petSel.value);
        if (!owner) { showFeedback('Selecciona primero un cliente para enviar el aviso.'); return; }
        const chId = document.getElementById('cita-reminder-channel')?.value || 'whatsapp';
        const comm = getClientCommunicationSummary(owner, 'care');
        const chInfo = comm.channelsMap?.[chId];
        if (!comm.hasConsent) {
          showFeedback('Aviso bloqueado: ' + owner.name + ' no autoriza recordatorios asistenciales en su ficha RGPD.');
          return;
        }
        if (!chInfo?.destination) {
          showFeedback('No se puede enviar por ' + notifChannelLabel(chId) + ': ' + (chInfo?.reason || 'falta dato de contacto en la ficha del cliente.'));
          return;
        }
        const tpl = renderNotificationTemplate('tpl-apt-rem1', chId, {
          cliente_nombre: owner.name,
          mascota_nombre: pet?.name || 'tu mascota',
          mascota_especie: pet?.species || '',
          cita_fecha: fmtNotifDateEs(document.getElementById('c-date').value || getTodayIso()),
          cita_hora: document.getElementById('c-time').value || '10:00',
          cita_motivo: document.getElementById('c-reason').value || 'Consulta',
          veterinario: vetSel.value || 'el equipo veterinario',
        });
        logClientNotification({
          channel: chId,
          type: 'Cita',
          ruleId: 'rule-apt-rem1',
          clientId: owner.id,
          clientName: owner.name,
          petId: pet?.id || '',
          petName: pet?.name || '',
          destination: chInfo.destination,
          status: 'Enviado',
          subject: tpl.subject,
          body: tpl.body,
          originType: 'appointment',
          originId: currentApt?.id || '',
          originUrl: currentApt ? ('../cita/Cita.html?appointmentId=' + encodeURIComponent(currentApt.id)) : '',
        });
        const text = notifChannelLabel(chId) + ' enviado · Hoy';
        document.getElementById('cita-reminder-text').textContent = text;
        if (currentApt) { currentApt.reminder = text; saveState(state); }
        showFeedback('Recordatorio enviado por ' + notifChannelLabel(chId) + ' a ' + chInfo.destination + ' y anotado en Registro de avisos.');
      });

      document.getElementById('delete-cita-btn').addEventListener('click', () => {
        (${clinicalRemoval.toString()})('appointments', currentApt);
      });

    </script>
  </body>
</html>`;

writeScreen("screens/cita/Cita.html", citaHtml);

// ============================================================================
// 3. CONSULTA / VISITA (Active parent: Agenda)
// ============================================================================
const consultaHtml = `${renderHead("Consulta / Visita")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("agenda")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin space-y-gutter-lg bg-[#FCF7DF]">
          <!-- Cabecera de Consulta / Visita -->
          <div class="flex flex-wrap items-center justify-between gap-gutter-md rounded-md border border-[#DFC660] bg-[#F4E07F] p-gutter-md">
            <div class="flex flex-[1_1_500px] items-center gap-gutter-md min-w-0">
              <a id="visit-back-btn" href="../agenda-principal/AgendaPrincipal.html" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">arrow_back</span>
                <span id="visit-back-label">Agenda</span>
              </a>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <div class="inline-flex items-center gap-gutter-sm min-w-0 text-[#443812]">
                    <svg aria-hidden="true" class="shrink-0" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3H3v5a5 5 0 0 0 10 0V3h-3M8 13v2a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/></svg>
                    <h1 id="visit-heading" class="font-headline text-headline-lg truncate">Consulta / Visita · Kira</h1>
                  </div>
                  <span id="visit-status-badge" class="px-2 py-0.5 rounded-sm text-label-sm bg-status-consulting-bg text-status-consulting-fg">En consulta</span>
                </div>
                <div class="flex flex-wrap items-center gap-x-gutter-sm gap-y-1 mt-0.5">
                  <p id="visit-subtitle" class="text-body-sm text-[#605121]">Propietario: Carlos Mendoza · 17 dic 2026 · 10:00</p>
                  <span id="visit-autosave-badge" class="px-2 py-0.5 rounded-sm text-label-sm bg-light-surface-container text-light-on-surface-variant inline-flex items-center gap-1">
                    <span class="material-symbols-outlined text-[14px] text-light-primary">cloud_done</span>
                    <span id="autosave-text">Guardado automático activo</span>
                  </span>
                </div>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-gutter-sm">
              <select id="visit-patient-select" aria-label="Cambiar entre las mascotas del propietario" title="Mascotas del cliente propietario" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"></select>
              <select id="visit-vet-select" aria-label="Profesional" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"></select>
              <a id="visit-client-btn" href="../clientes/Clientes.html" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">group</span>
                <span>Cliente</span>
              </a>
              <a id="visit-pet-btn" href="../mascotas/Mascotas.html" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">pets</span>
                <span>Mascota</span>
              </a>
              <a id="visit-history-btn" href="../historial-clinico/HistorialClinico.html?from=consulta" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">medical_information</span>
                <span>Historial clínico</span>
              </a>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-gutter-xl items-start">
            <!-- Panel principal con 5 pestañas -->
            <section class="min-w-0 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
              <div role="tablist" aria-label="Secciones de Consulta / Visita" class="flex flex-wrap border-b border-light-outline-variant px-gutter-lg pt-gutter-sm gap-gutter-md bg-light-surface-container-low/40">
                <button type="button" data-vtab="anamnesis" class="vtab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary text-label-lg">1. Anamnesis y constantes</button>
                <button type="button" data-vtab="diagnosis" class="vtab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface text-label-lg">2. Diagnóstico y tratamiento</button>
                <button type="button" data-vtab="tests" class="vtab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface text-label-lg">3. Pruebas y adjuntos (<span id="tab-tests-count">3</span>)</button>
                <button type="button" data-vtab="hospital" class="vtab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface text-label-lg inline-flex items-center gap-1.5"><span>4. Hospitalización</span><span id="tab-hosp-badge" hidden class="px-1.5 py-0.5 rounded-sm text-[10px] font-semibold"></span></button>
                <button type="button" data-vtab="billing" class="vtab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface text-label-lg">5. Conceptos y cobro (<span id="tab-concepts-count">4</span>)</button>
              </div>

              <!-- Pestaña 1: Anamnesis y constantes (guardado automático) -->
              <div id="panel-anamnesis" class="vtab-panel p-gutter-xl space-y-gutter-lg">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div>
                    <label for="v-reason" class="block text-label-md text-light-on-surface mb-1">Motivo de la Consulta / Visita</label>
                    <input id="v-reason" type="text" class="autosave-field w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
                  </div>
                  <div>
                    <label for="v-type" class="block text-label-md text-light-on-surface mb-1">Tipo de Consulta / Visita</label>
                    <select id="v-type" class="autosave-field w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                  </div>
                </div>
                <div>
                  <h2 class="font-headline text-title-md text-light-on-surface mb-gutter-sm">Constantes vitales</h2>
                  <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-sm">
                    <div><label for="vit-weight" class="block text-label-sm text-light-outline mb-1">Peso (kg)</label><input id="vit-weight" type="text" class="autosave-field w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-on-surface" /></div>
                    <div><label for="vit-temp" class="block text-label-sm text-light-outline mb-1">Temp. (°C)</label><input id="vit-temp" type="text" class="autosave-field w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-on-surface" /></div>
                    <div><label for="vit-hr" class="block text-label-sm text-light-outline mb-1">FC (lpm)</label><input id="vit-hr" type="text" class="autosave-field w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-on-surface" /></div>
                    <div><label for="vit-rr" class="block text-label-sm text-light-outline mb-1">FR (rpm)</label><input id="vit-rr" type="text" class="autosave-field w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-on-surface" /></div>
                    <div><label for="vit-trc" class="block text-label-sm text-light-outline mb-1">TRC</label><input id="vit-trc" type="text" class="autosave-field w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" /></div>
                    <div><label for="vit-mucosa" class="block text-label-sm text-light-outline mb-1">Mucosas</label><input id="vit-mucosa" type="text" class="autosave-field w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" /></div>
                  </div>
                </div>
                <div>
                  <label for="v-anamnesis" class="block text-label-md text-light-on-surface mb-1">Anamnesis</label>
                  <textarea id="v-anamnesis" rows="3" class="autosave-field w-full p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary"></textarea>
                </div>
                <div>
                  <label for="v-exam" class="block text-label-md text-light-on-surface mb-1">Exploración física</label>
                  <textarea id="v-exam" rows="3" class="autosave-field w-full p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary"></textarea>
                </div>
              </div>

              <!-- Pestaña 2: Diagnóstico y tratamiento (guardado automático) -->
              <div id="panel-diagnosis" hidden class="vtab-panel p-gutter-xl space-y-gutter-lg">
                <div>
                  <label for="v-diagnosis" class="block text-label-md text-light-on-surface mb-1">Diagnóstico clínico</label>
                  <textarea id="v-diagnosis" rows="3" class="autosave-field w-full p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary"></textarea>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div>
                    <label for="v-clinic-med" class="block text-label-md text-light-on-surface mb-1">Medicación aplicada en consulta (CIMAVet)</label>
                    <input id="v-clinic-med" type="text" class="autosave-field w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                  </div>
                  <div>
                    <label for="v-next-review" class="block text-label-md text-light-on-surface mb-1">Próxima revisión recomendada</label>
                    <input id="v-next-review" type="text" class="autosave-field w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                  </div>
                </div>
                <div>
                  <label for="v-rx" class="block text-label-md text-light-on-surface mb-1">Tratamiento pautado e indicaciones para casa</label>
                  <textarea id="v-rx" rows="4" class="autosave-field w-full p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>
                </div>
                <div class="border border-light-outline-variant rounded-md overflow-hidden">
                  <div class="px-gutter-lg py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between">
                    <div>
                      <h2 class="font-headline text-title-md text-light-on-surface">Prescripciones</h2>
                      <p class="text-label-sm text-light-outline">Sincronizadas automáticamente con el tratamiento pautado</p>
                    </div>
                    <button type="button" id="open-prescribe-modal-btn" class="h-8 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">prescriptions</span><span>Nueva prescripción</span>
                    </button>
                  </div>
                  <div id="structured-rx-list" class="divide-y divide-light-outline-variant"></div>
                </div>
              </div>

              <!-- Pestaña 3: Pruebas y adjuntos (guardado automático) -->
              <div id="panel-tests" hidden class="vtab-panel p-gutter-xl space-y-gutter-md">
                <div class="flex items-center justify-between">
                  <p class="text-body-sm text-light-outline">Pruebas diagnósticas, analíticas e informes asociados a esta Consulta / Visita.</p>
                  <button type="button" id="add-test-btn" class="h-8 px-gutter-md rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1">
                    <span class="material-symbols-outlined text-[16px]">attach_file</span><span>Adjuntar documento</span>
                  </button>
                </div>
                <div id="visit-tests-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded-md overflow-hidden"></div>
              </div>

              <!-- Pestaña 4: Hospitalización (ingreso, seguimiento y alta vinculada a esta consulta) -->
              <div id="panel-hospital" hidden class="vtab-panel p-gutter-xl space-y-gutter-lg"></div>

              <!-- Pestaña 5: Conceptos y cobro -->
              <div id="panel-billing" hidden class="vtab-panel p-gutter-xl space-y-gutter-lg">
                <!-- Cliente pagador (puede ser distinto al propietario) + Modo de facturación -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
                  <div>
                    <label for="v-payer-select" class="block text-label-sm text-light-outline mb-1">Cliente pagador de la factura (puede diferir del propietario)</label>
                    <select id="v-payer-select" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                    <p id="v-payer-tariff-hint" class="text-[11px] leading-[15px] mt-1 text-light-outline"></p>
                  </div>
                  <div class="flex flex-col justify-center">
                    <span class="text-label-sm text-light-outline">Organización de borradores y series</span>
                    <p id="billing-mode-hint" class="text-body-sm text-light-on-surface-variant mt-0.5"></p>
                  </div>
                </div>

                <!-- Añadir concepto -->
                <form id="add-concept-form" class="grid grid-cols-1 md:grid-cols-[152px_minmax(0,1fr)_72px_96px_auto] gap-gutter-sm items-end">
                  <div>
                    <label for="c-kind" class="block text-label-sm text-light-outline mb-1">Tipo</label>
                    <select id="c-kind" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                      <option value="Servicio">Servicio clínico</option>
                      <option value="Medicamento">Medicamento</option>
                      <option value="Peluqueria">Peluquería</option>
                      <option value="Venta">Producto</option>
                    </select>
                  </div>
                  <div>
                    <label for="c-preset" class="block text-label-sm text-light-outline mb-1">Concepto / Catálogo</label>
                    <select id="c-preset" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
                  </div>
                  <div>
                    <label for="c-qty" class="block text-label-sm text-light-outline mb-1">Ud.</label>
                    <input id="c-qty" type="number" min="1" value="1" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" />
                  </div>
                  <div>
                    <label for="c-price" class="block text-label-sm text-light-outline mb-1">PVP (€)</label>
                    <input id="c-price" type="number" step="0.01" min="0" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" />
                  </div>
                  <button type="submit" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1">
                    <span class="material-symbols-outlined text-[18px]">add</span><span>Añadir</span>
                  </button>
                </form>

                <!-- Tabla / Bloques de conceptos por actividad -->
                <div id="concepts-table" class="space-y-gutter-md"></div>

                <!-- Desglose multi-IVA + botones independientes -->
                <div class="flex flex-wrap items-end justify-between gap-gutter-lg pt-gutter-md border-t border-light-outline-variant">
                  <div id="visit-tax-breakdown" class="space-y-1 text-body-sm text-light-on-surface-variant"></div>
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <span id="visit-payment-info" class="text-label-md text-light-on-surface-variant"></span>
                    <button type="button" id="create-invoice-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Generar factura</button>
                  </div>
                </div>
                <div id="visit-billing-feedback" hidden class="p-gutter-sm rounded bg-status-confirmed-bg text-status-confirmed-fg text-label-md"></div>
              </div>
            </section>

            <!-- Columna derecha (340px): Resumen de visita + Cobro independiente -->
            <aside class="space-y-gutter-lg">
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                <h2 class="font-headline text-title-md text-light-on-surface">Resumen de Consulta / Visita</h2>
                <div id="side-alert-box" hidden class="p-gutter-sm rounded bg-light-error-container text-light-on-error-container text-label-md flex items-start gap-1.5">
                  <span class="material-symbols-outlined text-[16px] shrink-0 mt-0.5">warning</span>
                  <span id="side-alert-text"></span>
                </div>
                <div class="space-y-gutter-xs text-body-sm">
                  <div class="flex justify-between gap-2"><span class="text-light-outline">Paciente</span><a id="side-pet" href="../mascotas/Mascotas.html" class="font-medium text-light-primary hover:underline text-right">—</a></div>
                  <div class="flex justify-between gap-2"><span class="text-light-outline">Propietario</span><a id="side-owner-link" href="../clientes/Clientes.html" class="text-light-primary hover:underline text-right">—</a></div>
                  <div class="flex justify-between gap-2"><span class="text-light-outline">Profesional</span><span id="side-vet" class="text-light-on-surface text-right">—</span></div>
                  <div class="flex justify-between gap-2"><span class="text-light-outline">Peso / Temp.</span><span id="side-vitals" class="font-mono text-light-on-surface text-right">—</span></div>
                </div>
                <div class="pt-gutter-md border-t border-light-outline-variant space-y-gutter-sm">
                  <div class="flex items-center justify-between">
                    <span class="text-label-md text-light-outline">Estado de la consulta</span>
                    <button type="button" id="finish-visit-btn" class="h-7 px-2.5 rounded border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1">
                      <span class="material-symbols-outlined text-[14px]">task_alt</span><span id="finish-visit-label">Finalizar consulta</span>
                    </button>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-label-md text-light-outline">Estado facturación</span>
                    <span id="side-billing-badge" class="px-2 py-0.5 rounded-sm text-label-sm bg-status-waiting-bg text-status-waiting-fg">Pendiente</span>
                  </div>
                  <div id="side-activity-breakdown" hidden class="space-y-1 pt-1 border-t border-light-outline-variant/60 text-label-sm"></div>
                  <div class="flex items-center justify-between">
                    <span class="text-label-md text-light-outline">Total Consulta / Visita</span>
                    <span id="side-total" class="font-mono text-headline-md text-light-primary">0,00 €</span>
                  </div>
                  <button type="button" id="side-checkout-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container flex items-center justify-center gap-gutter-xs">
                    <span class="material-symbols-outlined text-[18px]">payments</span>
                    <span>Cobrar ahora</span>
                  </button>
                  <p class="text-label-sm text-light-outline text-center">El cobro es independiente y permite gestionar deudas pendientes y pagos mixtos.</p>
                  <button type="button" id="delete-visit-btn" class="w-full h-8 rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg">Eliminar consulta</button>
                </div>
              </div>

              <!-- Seguimiento clínico voluntario -->
              <div id="followup-card" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="font-headline text-title-md text-light-on-surface inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px] text-light-primary">monitor_heart</span>
                    <span>Seguimiento clínico</span>
                  </h2>
                  <span id="followup-status-badge" class="px-2 py-0.5 rounded-sm text-label-sm bg-light-surface-container text-light-on-surface-variant shrink-0">Sin seguimiento</span>
                </div>

                <div id="followup-linked" hidden class="space-y-gutter-sm">
                  <div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant space-y-1">
                    <p id="followup-linked-title" class="text-title-md text-light-on-surface"></p>
                    <p id="followup-linked-meta" class="text-label-sm text-light-outline"></p>
                    <p id="followup-linked-due" class="text-label-sm text-light-on-surface-variant"></p>
                    <p id="followup-linked-notes" class="text-body-sm text-light-on-surface-variant"></p>
                  </div>
                  <p id="followup-linked-hint" class="text-label-sm text-light-outline"></p>
                  <div class="grid grid-cols-2 gap-gutter-sm">
                    <button type="button" id="followup-evolution-btn" class="h-8 px-gutter-sm rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">timeline</span><span>Ver evolución</span>
                    </button>
                    <button type="button" id="followup-book-btn" class="h-8 px-gutter-sm rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center justify-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">event</span><span>Programar cita</span>
                    </button>
                  </div>
                  <p id="followup-book-hint" class="text-label-sm text-light-outline">La fecha prevista es un plazo, no una reserva. «Programar cita» fija día y hora.</p>
                  <div id="followup-open-actions" class="space-y-gutter-xs pt-gutter-xs border-t border-light-outline-variant">
                    <button type="button" id="followup-discharge-btn" class="w-full h-9 rounded border border-status-confirmed-fg/40 bg-status-confirmed-bg text-label-md text-status-confirmed-fg hover:brightness-95 inline-flex items-center justify-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">verified</span><span>Dar de alta</span>
                    </button>
                    <button type="button" id="followup-close-btn" class="w-full h-8 rounded border border-light-outline-variant text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-low">Cerrar sin alta</button>
                  </div>
                  <button type="button" id="followup-new-btn" hidden class="w-full h-9 rounded border border-light-primary text-label-md text-light-primary hover:bg-light-secondary-container/40">Iniciar un seguimiento nuevo</button>
                  <button type="button" id="followup-unlink-btn" class="w-full text-label-sm text-light-outline hover:text-light-on-surface underline underline-offset-2">Desvincular esta visita sin cerrar el seguimiento</button>
                </div>

                <div id="followup-empty" class="space-y-gutter-sm">
                  <p class="text-body-sm text-light-outline">Actívalo solo si prevés más visitas para este problema. Prescribir medicación no lo inicia.</p>
                  <div id="followup-existing-wrap" hidden class="space-y-1">
                    <label for="followup-existing-select" class="block text-label-sm text-light-outline">Continuar un seguimiento existente</label>
                    <div class="flex items-center gap-gutter-xs">
                      <select id="followup-existing-select" class="min-w-0 flex-1 h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                      <button type="button" id="followup-link-existing-btn" class="h-9 px-gutter-sm rounded border border-light-primary text-label-md text-light-primary hover:bg-light-secondary-container/40 shrink-0">Continuar</button>
                    </div>
                    <p class="text-label-sm text-light-outline">Elige solo si esta visita es del mismo problema. Si viene por otro motivo, déjala independiente.</p>
                  </div>
                  <button type="button" id="followup-start-toggle" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center justify-center gap-1">
                    <span class="material-symbols-outlined text-[16px]">add</span><span>Iniciar seguimiento clínico</span>
                  </button>
                </div>

                <form id="followup-start-form" hidden class="space-y-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
                  <div>
                    <label for="followup-title" class="block text-label-sm text-light-outline mb-1">Motivo del seguimiento *</label>
                    <input id="followup-title" type="text" required class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" placeholder="Ej. Cojera miembro posterior" />
                  </div>
                  <div>
                    <label for="followup-vet" class="block text-label-sm text-light-outline mb-1">Responsable</label>
                    <select id="followup-vet" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                  </div>
                  <div>
                    <label for="followup-due" class="block text-label-sm text-light-outline mb-1">Fecha prevista (opcional)</label>
                    <input id="followup-due" type="date" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                    <p class="text-label-sm text-light-outline mt-0.5">Es un plazo de revisión, no una cita. Puedes dejarla vacía.</p>
                  </div>
                  <div>
                    <label for="followup-notes" class="block text-label-sm text-light-outline mb-1">Observaciones</label>
                    <textarea id="followup-notes" rows="2" class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" placeholder="Qué vigilar, pautas o contexto del caso"></textarea>
                  </div>
                  <p id="followup-start-error" hidden class="p-gutter-xs rounded bg-light-error-container text-light-on-error-container text-label-sm"></p>
                  <div class="flex justify-end gap-gutter-xs">
                    <button type="button" id="followup-start-cancel" class="h-8 px-gutter-sm rounded border border-light-outline-variant text-label-md text-light-on-surface">Cancelar</button>
                    <button type="submit" id="followup-start-submit" class="h-8 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container">Iniciar seguimiento</button>
                  </div>
                </form>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Nueva prescripción -->
    <div id="prescribe-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="prescribe-modal-title" class="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="prescribe-modal-title" class="font-headline text-headline-md text-light-on-surface">Nueva prescripción</h2>
          <button type="button" id="close-prescribe-modal-btn" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="prescribe-modal-form" class="p-gutter-xl space-y-gutter-md">
          <div>
            <label for="rxm-med" class="block text-label-md text-light-on-surface mb-1">Medicamento (CIMAVet) *</label>
            <input id="rxm-med" type="text" required list="rx-meds-list" placeholder="Ej. Omeprazol 20 mg cápsulas" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
            <datalist id="rx-meds-list"></datalist>
          </div>
          <div class="grid grid-cols-3 gap-gutter-sm">
            <div><label for="rxm-dose" class="block text-label-sm text-light-outline mb-1">Dosis *</label><input id="rxm-dose" type="text" required placeholder="1 cápsula" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
            <div><label for="rxm-freq" class="block text-label-sm text-light-outline mb-1">Frecuencia *</label><input id="rxm-freq" type="text" required placeholder="cada 24 h" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
            <div><label for="rxm-days" class="block text-label-sm text-light-outline mb-1">Duración *</label><input id="rxm-days" type="text" required placeholder="10 días" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
          </div>
          <div class="grid grid-cols-2 gap-gutter-sm">
            <div><label for="rxm-route" class="block text-label-sm text-light-outline mb-1">Vía</label><select id="rxm-route" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"><option>Vía oral</option><option>Vía tópica</option><option>Vía ótica</option><option>Subcutánea</option></select></div>
            <div><label for="rxm-notes" class="block text-label-sm text-light-outline mb-1">Indicaciones</label><input id="rxm-notes" type="text" placeholder="Administrar en ayunas" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
          </div>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-prescribe-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg">Añadir prescripción</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Seguimiento clínico al finalizar la visita -->
    <div id="followup-finish-modal" hidden class="modal-surface fixed inset-0 z-[60] bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="followup-finish-title" class="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
          <h2 id="followup-finish-title" class="font-headline text-headline-md text-light-on-surface">Seguimiento clínico</h2>
          <button type="button" id="followup-finish-x" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center" aria-label="Cerrar"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <div id="followup-finish-choice" class="p-gutter-xl space-y-gutter-md">
          <p class="text-body-sm text-light-on-surface-variant">La visita ha terminado, pero el seguimiento continúa. Elige continuar o dar el alta médica con confirmación. Facturar o cobrar no da el alta.</p>
          <div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant space-y-1">
            <p id="followup-finish-name" class="text-title-md text-light-on-surface"></p>
            <p id="followup-finish-meta" class="text-label-sm text-light-outline"></p>
          </div>
          <div>
            <label for="followup-finish-next-date" class="block text-label-md text-light-on-surface mb-1">Próxima revisión (opcional)</label>
            <input id="followup-finish-next-date" type="date" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
            <p class="text-label-sm text-light-outline mt-0.5">Si la dejas vacía se mantiene la fecha prevista vigente; una fecha vencida no se arrastra.</p>
          </div>
          <div class="space-y-gutter-sm">
            <button type="button" id="followup-finish-continue-btn" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Continuar seguimiento</button>
            <button type="button" id="followup-finish-discharge-btn" class="w-full h-9 rounded border border-status-confirmed-fg/40 bg-status-confirmed-bg text-label-lg text-status-confirmed-fg">Dar de alta…</button>
            <button type="button" id="followup-finish-later-btn" class="w-full h-8 text-label-md text-light-outline hover:text-light-on-surface">Decidir más tarde</button>
          </div>
        </div>
        <div id="followup-finish-confirm" hidden class="p-gutter-xl space-y-gutter-md">
          <div class="p-gutter-sm rounded bg-status-waiting-bg text-status-waiting-fg text-label-md flex items-start gap-1.5">
            <span class="material-symbols-outlined text-[18px] shrink-0">warning</span>
            <span>¿Confirmas el alta médica de <strong id="followup-finish-confirm-name"></strong>? El seguimiento dejará de estar activo.</span>
          </div>
          <div>
            <label for="followup-finish-confirm-notes" class="block text-label-sm text-light-outline mb-1">Notas de alta (opcional)</label>
            <textarea id="followup-finish-confirm-notes" rows="2" class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>
          </div>
          <div class="flex justify-end gap-gutter-sm">
            <button type="button" id="followup-finish-back-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg text-light-on-surface">Volver</button>
            <button type="button" id="followup-finish-confirm-btn" class="h-9 px-gutter-lg rounded bg-status-confirmed-fg text-white text-label-lg">Confirmar alta</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Alta o cierre sin alta del seguimiento -->
    <div id="followup-close-modal" hidden class="modal-surface fixed inset-0 z-[60] bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="followup-close-title" class="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
          <h2 id="followup-close-title" class="font-headline text-headline-md text-light-on-surface">Dar de alta</h2>
          <button type="button" id="followup-close-x" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center" aria-label="Cerrar"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <div class="p-gutter-xl space-y-gutter-md">
          <p id="followup-close-text" class="text-body-sm text-light-on-surface-variant"></p>
          <div id="followup-close-reason-wrap" class="space-y-1">
            <label for="followup-close-reason" class="block text-label-md text-light-on-surface">Motivo del cierre *</label>
            <input id="followup-close-reason" type="text" list="followup-close-reasons" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" placeholder="Ej. No acude a revisión" />
            <datalist id="followup-close-reasons">
              <option value="No acude a revisión"></option>
              <option value="Pérdida de contacto"></option>
              <option value="Derivado a otro centro"></option>
              <option value="Interrupción del tratamiento"></option>
              <option value="Otro motivo"></option>
            </datalist>
          </div>
          <div>
            <label for="followup-close-notes" class="block text-label-sm text-light-outline mb-1">Observaciones (opcional)</label>
            <textarea id="followup-close-notes" rows="2" class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>
          </div>
          <p id="followup-close-error" hidden class="p-gutter-xs rounded bg-light-error-container text-light-on-error-container text-label-sm"></p>
          <div class="flex justify-end gap-gutter-sm">
            <button type="button" id="followup-close-cancel" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg text-light-on-surface">Cancelar</button>
            <button type="button" id="followup-close-confirm" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg">Confirmar</button>
          </div>
        </div>
      </div>
    </div>

    <dialog id="pdf-dialog" class="m-auto p-4 bg-white rounded-lg border border-light-outline-variant shadow-xl" style="width:min(980px,94vw)" aria-labelledby="pdf-title">
      <div class="flex items-center gap-2 flex-wrap">
        <h2 id="pdf-title" class="font-headline text-title-md mr-auto text-light-on-surface"></h2>
        <button type="button" id="save-pdf" class="h-8 px-3 rounded bg-light-primary text-light-on-primary text-label-md inline-flex items-center gap-1"><span class="material-symbols-outlined text-[16px]">download</span>Descargar PDF</button>
        <button type="button" id="close-pdf" class="h-8 px-3 rounded border border-light-outline-variant text-label-md text-light-on-surface">Cerrar</button>
      </div>
      <iframe title="Vista PDF de la factura" class="mt-3 w-full rounded border border-light-outline-variant bg-light-surface-container-low" style="height:75vh"></iframe>
    </dialog>

${renderCheckoutModalHtml()}
${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
${typeRuntime(true)}
${consultationBilling.toString()}
${consultationPdf.toString()}
      initShell();
      initPreviewModal();
      const cvPdfHelper = consultationPdf(consultationBilling(), msg => { if (msg && window.showGlobalToast) window.showGlobalToast(msg); });

      // Dynamic Back button
      const from = urlParams.get('from');
      const backBtn = document.getElementById('visit-back-btn');
      const backLbl = document.getElementById('visit-back-label');
      const backMap = {
        historial: ['../historial-clinico/HistorialClinico.html?petId=' + (urlParams.get('petId') || 'pet1'), 'Historial clínico'],
        cita: ['../cita/Cita.html' + (urlParams.get('appointmentId') ? '?appointmentId=' + urlParams.get('appointmentId') : ''), 'Cita'],
        consultas: ['../consultas/Consultas.html', 'Consultas'],
        lote: ['../operacion-lote/OperacionLote.html?tab=historial', 'Consultas en Lote'],
        recetas: ['../medicamentos/Medicamentos.html?tab=recetas', 'Recetas'],
        facturacion: ['../facturacion/Facturacion.html', 'Facturación'],
        consulta: urlParams.get('backVisitId') ? ['../consulta-visita/ConsultaVisita.html?visitId=' + encodeURIComponent(urlParams.get('backVisitId')), 'Consulta / Visita'] : null,
      };
      const target = from && backMap[from];
      if (target) {
        backBtn.href = target[0];
        backLbl.textContent = target[1];
      }

      // Resolve visit accurately from visitId, appointmentId, or petId (never falling back to Kira when another patient was requested!)
      const isNew = urlParams.get('mode') === 'new';
      const paramVisitId = urlParams.get('visitId') || urlParams.get('visit');
      const paramAptId = urlParams.get('appointmentId');
      const paramPetId = urlParams.get('petId');
      const paramClientId = urlParams.get('clientId');
      const paramFollowupId = urlParams.get('followupId');
      if (!Array.isArray(state.followups)) state.followups = [];

      function findFollowupForPet(followupId, petId) {
        if (!followupId) return null;
        const f = state.followups.find(x => x.id === followupId);
        return (f && f.petId === petId) ? f : null;
      }

      function createVisitFor({ pet, apt, followupId }) {
        const chosenPet = pet || state.pets[0];
        const payerId = apt ? apt.clientId : chosenPet.clientId;
        const baseSrv = (state.services || []).find(s => s.id === 'srv1') || { id: 'srv1', name: 'Consulta clínica general', pvp: 38.0, iva: 21 };
        const baseTp = resolveClientItemPrice(payerId, { kind: 'service', itemId: baseSrv.id, area: resolveServiceArea(baseSrv), catalogPvp: Number(baseSrv.pvp || 38.0) });
        const initConcept = {
          id: 'con-' + Date.now(),
          kind: 'Servicio',
          name: baseSrv.name || 'Consulta clínica general',
          qty: 1,
          unitPrice: baseTp.price,
          iva: Number(baseSrv.iva ?? 21),
          refId: baseSrv.id || null,
        };
        if (baseTp.applied) {
          initConcept.tariffId = baseTp.tariffId;
          initConcept.tariffName = baseTp.tariffName;
          initConcept.catalogPvp = baseTp.catalogPvp;
        }
        const newVisit = {
          id: nextClinicalId('visits','V-2026-',413),
          appointmentId: apt ? apt.id : null,
          followupId: followupId || null,
          petId: chosenPet.id,
          clientId: apt ? apt.clientId : chosenPet.clientId,
          payerClientId: payerId,
          date: apt ? formatIsoToEsShort(apt.date) : getTodayEsShort(),
          time: apt ? apt.time : new Date().toTimeString().slice(0,5),
          ...catalog.fields(apt && catalog.byId(apt.typeId)?.active ? catalog.byId(apt.typeId) : undefined),
          vet: apt ? (apt.vet || '') : '',
          status: 'En consulta',
          weight: '', temp: '', hr: '', rr: '', trc: '', mucosa: '',
          previousAppointmentStatus: apt?.status || null,
          reason: apt ? apt.reason : '',
          anamnesis: '',
          exam: '',
          diagnosis: '',
          clinicMed: '',
          nextReview: '',
          rxText: '',
          prescriptions: [],
          tests: [],
          concepts: [initConcept],
          invoiceId: null,
          billingStatus: 'Borrador',
          total: baseTp.price,
        };
        return newVisit;
      }

      const apt = state.appointments.find(a => a.id === paramAptId);
      const follow = state.followups.find(f => f.id === paramFollowupId);
      const patient = getPetById(paramPetId || apt?.petId || follow?.petId);
      const linkedId = paramFollowupId || apt?.followupId || null;
      const validContext = patient && (!paramClientId || paramClientId === patient.clientId)
        && (!paramAptId || (apt && apt.petId === patient.id))
        && (!linkedId || findFollowupForPet(linkedId, patient.id));
      let visit = null;
      if (paramVisitId) {
        visit = state.visits.find(v => v.id === paramVisitId);
      } else if (validContext && apt) {
        visit = state.visits.find(v => v.appointmentId === apt.id && v.petId === patient.id);
      } else if (validContext && follow) {
        visit = state.visits.find(v => v.followupId === follow.id && v.petId === patient.id && v.status === 'En consulta');
      } else if (!isNew && !paramAptId && !paramPetId && !paramClientId && !paramFollowupId) {
        visit = state.visits[0];
      }
      if (visit) {
        openVisitEditor(visit);
      } else {
        (${reviewVisitStart.toString()})({ pet: validContext && !paramVisitId ? patient : null, apt, followupId: linkedId, createVisitFor, backBtn });
      }

      function openVisitEditor(visit) {
      document.getElementById('delete-visit-btn').addEventListener('click', () => {
        (${clinicalRemoval.toString()})('visits', visit);
      });

      // Only an explicit link (followupId in URL or apt.followupId) binds the visit to a follow-up.
      if (visit) {
        if (visit.appointmentId) {
          const linkedApt = state.appointments.find(a => a.id === visit.appointmentId);
          if (linkedApt) {
            if (linkedApt.petId !== visit.petId) {
              visit.appointmentId = null;
            } else if (visit.followupId === undefined && visit.status !== 'Finalizada') {
                          const aptFollow = findFollowupForPet(linkedApt.followupId, visit.petId);
              if (aptFollow) visit.followupId = aptFollow.id;
            }
          }
        }
        if (visit.followupId) {
          const linkedFollow = state.followups.find(x => x.id === visit.followupId);
          if (!linkedFollow || linkedFollow.petId !== visit.petId) visit.followupId = null;
        }
        if (visit.followupId === undefined) visit.followupId = null;
      }
      if (!visit.prescriptions) visit.prescriptions = [];
      if (!visit.tests) visit.tests = [];
      if (!visit.concepts) visit.concepts = (drafts.docFor(visit)?.items||visit.billingItems||[]).filter(l=>!l.visitId||l.visitId===visit.id).map((l,i)=>({id:visit.id+'-'+i,kind:'Servicio',name:l.desc,qty:l.qty,unitPrice:l.unitPrice,iva:l.iva,...(Number(l.discountPct)>0?{discountPct:l.discountPct,discountMode:l.discountMode,discountReason:l.discountReason}:{})}));

      // Populate patient selector EXCLUSIVELY with the pets of the current owner (scales cleanly to thousands of pets)
      const patSel = document.getElementById('visit-patient-select');
      function populateOwnerPetsSelect() {
        const ownerPets = state.pets.filter(p => p.clientId === visit.clientId).sort((a, b) => a.name.localeCompare(b.name, 'es'));
        const list = ownerPets.length ? ownerPets : [getPetById(visit.petId)].filter(Boolean);
        patSel.innerHTML = list.map(p => \`<option value="\${p.id}">\${escHtml(p.name)} (\${escHtml(p.species)} · \${escHtml(p.chip)})</option>\`).join('');
        patSel.value = visit.petId;
        patSel.disabled = list.length <= 1;
        patSel.title = list.length > 1
          ? 'Cambiar entre las ' + list.length + ' mascotas del propietario'
          : 'Única mascota registrada de este propietario';
      }
      populateOwnerPetsSelect();

      // Solo al finalizar o reabrir una consulta ya vinculada.
      // Never link by date or pet coincidence: an independent visit has no appointment.
      function syncLinkedAppointmentStatus(newStatus) {
        const apt = visit.appointmentId
          ? state.appointments.find(a => a.id === visit.appointmentId)
          : null;
        if (apt && apt.petId === visit.petId) {
          if (newStatus === 'Finalizada' || (newStatus === 'En consulta' && apt.status !== 'Finalizada')) {
            apt.status = newStatus;
          }
          saveState(state);
        }
      }
      // El inicio ya actualizó la cita. Abrir o recargar no modifica su estado.
      const vetSel = document.getElementById('visit-vet-select');
      vetSel.innerHTML = buildStaffOptionsHtml(getClinicalStaff(), visit.vet, { valueField: 'name', includeEmpty: true, emptyLabel: '— Seleccionar profesional —' });
      vetSel.value = visit.vet || '';

      const vTypeSel = document.getElementById('v-type');
      typeShortcut(vTypeSel,visit);

      const payerSel = document.getElementById('v-payer-select');
      payerSel.innerHTML = [
        ...[...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es')).map(c => \`<option value="\${c.id}">\${escHtml(c.name)} (\${escHtml(c.dni)})</option>\`),
        '<option value="walkin">Cliente de paso</option>',
      ].join('');
      payerSel.value = visit.payerClientId || visit.clientId;

      document.getElementById('rx-meds-list').innerHTML = state.medications.map(m => \`<option value="\${escHtml(m.name)}"></option>\`).join('');

      function populateKindSelect() {
        const kindSel = document.getElementById('c-kind');
        const prev = kindSel.value;
        const opts = [
          { value: 'Servicio', label: 'Servicio clínico' },
          { value: 'Medicamento', label: 'Medicamento' },
        ];
        if (isActivityEnabled('grooming')) {
          opts.push({ value: 'Peluqueria', label: 'Peluquería' });
        }
        opts.push({ value: 'Venta', label: isActivityEnabled('shop') ? 'Producto' : 'Material clínico' });
        kindSel.innerHTML = opts.map(o => \`<option value="\${o.value}">\${escHtml(o.label)}</option>\`).join('');
        kindSel.value = opts.some(o => o.value === prev) ? prev : 'Servicio';
      }

      function populateConceptPreset() {
        const kind = document.getElementById('c-kind').value;
        const sel = document.getElementById('c-preset');
        const payerId = visit.payerClientId || visit.clientId;
        const payerTariff = getClientTariff(payerId);
        const tariffHintEl = document.getElementById('v-payer-tariff-hint');
        if (tariffHintEl) {
          if (payerTariff.isSpecial) {
            tariffHintEl.innerHTML = '<span class="inline-flex items-center gap-1 text-light-primary font-medium"><span class="material-symbols-outlined text-[13px]">sell</span><span>Tarifa activa del pagador: ' + escHtml(payerTariff.tariff.name) + '</span></span>';
          } else if (payerTariff.isInactiveAssigned) {
            tariffHintEl.innerHTML = '<span class="text-status-waiting-fg">Tarifa «' + escHtml(payerTariff.assignedTariff.name) + '» desactivada · aplica Tarifa general (PVP)</span>';
          } else {
            tariffHintEl.textContent = 'Tarifa aplicada: Tarifa general (PVP)';
          }
        }
        const shopOn = isActivityEnabled('shop');
        const groomingOn = isActivityEnabled('grooming');
        let list = [];
        if (kind === 'Servicio') {
          list = getActiveServices()
            .filter(s => !groomingOn || getServiceActivityId(s) !== 'grooming')
            .map(s => {
              const tp = resolveClientItemPrice(payerId, { kind: 'service', itemId: s.id, area: resolveServiceArea(s), catalogPvp: Number(s.pvp || 0) });
              return {
                val: s.id,
                name: s.name,
                label: '[' + s.type + '] ' + s.name + (tp.applied ? ' · ' + tp.tariffName : ''),
                price: tp.price,
                catalogPvp: tp.catalogPvp,
                tariffApplied: tp.applied,
                tariffId: tp.applied ? tp.tariffId : '',
                tariffName: tp.applied ? tp.tariffName : '',
                iva: Number(s.iva ?? 21),
                refId: s.id,
                activityId: 'vet',
              };
            });
        } else if (kind === 'Peluqueria') {
          list = getActiveServices()
            .filter(s => getServiceActivityId(s) === 'grooming')
            .map(s => {
              const tp = resolveClientItemPrice(payerId, { kind: 'service', itemId: s.id, area: 'grooming', catalogPvp: Number(s.pvp || 0) });
              return {
                val: s.id,
                name: s.name,
                label: '[' + s.type + '] ' + s.name + (tp.applied ? ' · ' + tp.tariffName : ''),
                price: tp.price,
                catalogPvp: tp.catalogPvp,
                tariffApplied: tp.applied,
                tariffId: tp.applied ? tp.tariffId : '',
                tariffName: tp.applied ? tp.tariffName : '',
                iva: Number(s.iva ?? 21),
                refId: s.id,
                activityId: 'grooming',
              };
            });
        } else if (kind === 'Medicamento') {
          list = state.medications.map(m => {
            const tp = resolveClientItemPrice(payerId, { kind: 'med', itemId: m.id, area: 'med', catalogPvp: Number(m.pvp || 0) });
            return {
              val: m.id,
              name: m.name + ' (aplicación clínica)',
              label: m.name + ' (aplicación clínica)' + (tp.applied ? ' · ' + tp.tariffName : ''),
              price: tp.price,
              catalogPvp: tp.catalogPvp,
              tariffApplied: tp.applied,
              tariffId: tp.applied ? tp.tariffId : '',
              tariffName: tp.applied ? tp.tariffName : '',
              iva: m.iva || 10,
              refId: m.id,
              activityId: 'vet',
            };
          });
        } else {
          const prods = shopOn ? state.products : state.products.filter(p => p.category === 'Material clínico');
          list = prods.map(p => {
            const act = getProductActivityId(p);
            const tag = act === 'vet' ? '[Mat. clínico · Vet] ' : '[Tienda] ';
            const tp = resolveClientItemPrice(payerId, { kind: 'prod', itemId: p.id, area: 'prod', catalogPvp: Number(p.pvp || 0) });
            return {
              val: p.id,
              name: p.name,
              label: tag + p.name + ' · Stock: ' + p.stock + (tp.applied ? ' · ' + tp.tariffName : ''),
              price: tp.price,
              catalogPvp: tp.catalogPvp,
              tariffApplied: tp.applied,
              tariffId: tp.applied ? tp.tariffId : '',
              tariffName: tp.applied ? tp.tariffName : '',
              iva: p.iva,
              refId: p.id,
              activityId: act,
            };
          });
        }
        sel.innerHTML = list.map(x => \`<option value="\${x.val}" data-name="\${escHtml(x.name)}" data-price="\${x.price}" data-catalog-pvp="\${x.catalogPvp}" data-tariff-applied="\${x.tariffApplied ? '1' : '0'}" data-tariff-id="\${escHtml(x.tariffId || '')}" data-tariff-name="\${escHtml(x.tariffName || '')}" data-iva="\${x.iva}" data-ref="\${x.refId || ''}" data-act="\${x.activityId || 'vet'}">\${escHtml(x.label)} (\${fmtEuro(x.price)} · \${x.iva}%)</option>\`).join('');
        if (list[0]) document.getElementById('c-price').value = list[0].price.toFixed(2);
        else document.getElementById('c-price').value = '';
      }

      document.getElementById('c-kind').addEventListener('change', populateConceptPreset);
      document.getElementById('c-preset').addEventListener('change', () => {
        const opt = document.getElementById('c-preset').selectedOptions[0];
        if (opt) document.getElementById('c-price').value = Number(opt.dataset.price || 0).toFixed(2);
      });
      populateKindSelect();
      populateConceptPreset();

      function syncVisitHeaderAndSide() {
        const pet = getPetById(visit.petId);
        const owner = getClientById(visit.clientId);
        document.getElementById('visit-heading').textContent = 'Consulta / Visita · ' + (pet ? pet.name : 'Paciente');
        document.getElementById('visit-subtitle').textContent = 'Propietario: ' + owner.name + ' (' + owner.phone + ') · ' + visit.date + ' · ' + visit.time;
        document.getElementById('visit-client-btn').href = '../clientes/Clientes.html?clientId=' + encodeURIComponent(owner.id);
        document.getElementById('visit-pet-btn').href = '../mascotas/Mascotas.html?petId=' + encodeURIComponent(visit.petId);
        document.getElementById('visit-history-btn').href = '../historial-clinico/HistorialClinico.html?petId=' + visit.petId + '&from=consulta';
        const sidePetLink = document.getElementById('side-pet');
        sidePetLink.textContent = pet ? pet.name + ' (' + pet.breed + ')' : '—';
        sidePetLink.href = '../mascotas/Mascotas.html?petId=' + encodeURIComponent(visit.petId);
        const ownerLink = document.getElementById('side-owner-link');
        ownerLink.textContent = owner.name;
        ownerLink.href = '../clientes/Clientes.html?clientId=' + owner.id;
        const sideVetEl = document.getElementById('side-vet');
        sideVetEl.textContent = visit.vet || 'Sin asignar';
        sideVetEl.className = visit.vet ? 'text-light-on-surface text-right' : 'text-status-waiting-fg font-medium text-right';
        document.getElementById('side-vitals').textContent = (visit.weight || '—') + ' kg · ' + (visit.temp || '—') + ' °C';
        const alertBox = document.getElementById('side-alert-box');
        if (pet && pet.alerts) {
          document.getElementById('side-alert-text').textContent = pet.alerts;
          alertBox.hidden = false;
        } else alertBox.hidden = true;

        updateEconomy();

        const vBadge = document.getElementById('visit-status-badge');
        const vStatus = visit.status || 'En consulta';
        vBadge.textContent = vStatus;
        vBadge.className = 'px-2 py-0.5 rounded-sm text-label-sm ' + badgeClassFor(vStatus);

        const finBtn = document.getElementById('finish-visit-btn');
        const finLbl = document.getElementById('finish-visit-label');
        if (finBtn && finLbl) {
          const done = vStatus === 'Finalizada';
          finLbl.textContent = done ? 'Consulta finalizada' : 'Finalizar consulta';
          finBtn.className = done
            ? 'h-7 px-2.5 rounded bg-status-finished-bg text-status-finished-fg text-label-sm inline-flex items-center gap-1'
            : 'h-7 px-2.5 rounded border border-light-primary text-label-sm text-light-primary hover:bg-light-secondary-container/40 inline-flex items-center gap-1';
        }
      }

      function loadVisitFields() {
        document.getElementById('v-reason').value = visit.reason || '';
        catalog.options(vTypeSel,visit);
        document.getElementById('vit-weight').value = visit.weight || '';
        document.getElementById('vit-temp').value = visit.temp || '';
        document.getElementById('vit-hr').value = visit.hr || '';
        document.getElementById('vit-rr').value = visit.rr || '';
        document.getElementById('vit-trc').value = visit.trc || '';
        document.getElementById('vit-mucosa').value = visit.mucosa || '';
        document.getElementById('v-anamnesis').value = visit.anamnesis || '';
        document.getElementById('v-exam').value = visit.exam || '';
        document.getElementById('v-diagnosis').value = visit.diagnosis || '';
        document.getElementById('v-clinic-med').value = visit.clinicMed || '';
        document.getElementById('v-next-review').value = visit.nextReview || '';
        document.getElementById('v-rx').value = visit.rxText || '';
      }

      // Autosave for Tabs 1, 2, 3
      let autosaveTimer = null;
      document.querySelectorAll('.autosave-field').forEach(el => {
        el.addEventListener('input', () => {
          visit.reason = document.getElementById('v-reason').value;
          Object.assign(visit,catalog.read(vTypeSel,visit));
          visit.weight = document.getElementById('vit-weight').value;
          visit.temp = document.getElementById('vit-temp').value;
          visit.hr = document.getElementById('vit-hr').value;
          visit.rr = document.getElementById('vit-rr').value;
          visit.trc = document.getElementById('vit-trc').value;
          visit.mucosa = document.getElementById('vit-mucosa').value;
          visit.anamnesis = document.getElementById('v-anamnesis').value;
          visit.exam = document.getElementById('v-exam').value;
          visit.diagnosis = document.getElementById('v-diagnosis').value;
          visit.clinicMed = document.getElementById('v-clinic-med').value;
          visit.nextReview = document.getElementById('v-next-review').value;
          visit.rxText = document.getElementById('v-rx').value;
          saveState(state);
          syncVisitHeaderAndSide();
          document.getElementById('autosave-text').textContent = 'Guardado automáticamente';
          clearTimeout(autosaveTimer);
          autosaveTimer = setTimeout(() => { document.getElementById('autosave-text').textContent = 'Guardado automático activo'; }, 1500);
        });
      });

      function renderPrescriptions() {
        const list = document.getElementById('structured-rx-list');
        const canRx = canAction('prescribe');
        const openRxBtn = document.getElementById('open-prescribe-modal-btn');
        if (openRxBtn) {
          openRxBtn.hidden = !canRx;
          openRxBtn.classList.toggle('hidden', !canRx);
        }
        const delVisitBtn = document.getElementById('delete-visit-btn');
        if (delVisitBtn && !canAction('deleteRecords')) {
          delVisitBtn.hidden = true;
          delVisitBtn.classList.add('hidden');
        }
        if (!visit.prescriptions.length) {
          list.innerHTML = '<div class="p-gutter-lg text-body-sm text-light-outline">' + (canRx ? 'Sin prescripciones estructuradas añadidas.' : 'Sin prescripciones. Tu perfil no tiene permiso para emitir recetas veterinarias.') + '</div>';
          return;
        }
        list.innerHTML = visit.prescriptions.map((rx, idx) => \`<div class="px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0">
            <p class="text-title-md text-light-on-surface">\${escHtml(rx.med)} <span class="text-body-sm font-normal text-light-on-surface-variant">· \${escHtml(rx.dose)} \${escHtml(rx.freq)} durante \${escHtml(rx.days)}</span></p>
            <p class="text-label-sm text-light-outline">\${escHtml(rx.route)}\${rx.notes ? ' · ' + escHtml(rx.notes) : ''}</p>
          </div>
          <div class="flex items-center gap-gutter-xs">
            \${canRx ? \`<button type="button" data-rx-issue="\${idx}" class="h-7 px-2.5 rounded border border-light-outline-variant text-label-sm \${rx.issued ? 'bg-status-confirmed-bg text-status-confirmed-fg border-transparent' : 'text-light-primary hover:bg-light-surface-container-low'}">\${rx.issued ? 'Receta emitida' : 'Emitir receta'}</button><button type="button" data-rx-del="\${idx}" title="Eliminar prescripción" class="w-7 h-7 rounded border border-light-outline-variant text-light-outline hover:text-status-cancelled-fg flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">delete</span></button>\` : \`<span class="px-2 py-0.5 rounded bg-light-surface-container text-label-sm text-light-outline">\${rx.issued ? 'Receta emitida' : 'Solo lectura'}</span>\`}
          </div>
        </div>\`).join('');

        list.querySelectorAll('[data-rx-issue]').forEach(btn => {
          btn.addEventListener('click', () => {
            const rx = visit.prescriptions[Number(btn.dataset.rxIssue)];
            const wasIssued = Boolean(rx.issued);
            rx.issued = true;
            if (!wasIssued) {
              state.prescriptions = state.prescriptions || [];
              const matchedMed = state.medications.find(m => rx.med.toLowerCase().includes(m.name.split(' ')[0].toLowerCase()));
              const mType = matchedMed ? matchedMed.type : 'Ordinario';
              const rxId = 'RX-2026-' + String(state.nextPrescriptionSeq || 149).padStart(4, '0');
              state.nextPrescriptionSeq = (state.nextPrescriptionSeq || 149) + 1;
              state.prescriptions.unshift({
                id: rxId,
                dateIso: getTodayIso(),
                date: visit.date || getTodayEsShort(),
                medId: matchedMed ? matchedMed.id : null,
                medName: rx.med,
                active: matchedMed ? matchedMed.active : '—',
                regNumber: matchedMed ? matchedMed.regNumber : 'CIMAVet',
                batch: matchedMed ? matchedMed.batch : '—',
                medType: mType,
                petId: visit.petId,
                clientId: visit.clientId,
                vet: visit.vet,
                vetCol: (getStaffByName(visit.vet)?.collegiateNumber) || 'Sin nº colegiado',
                visitId: visit.id,
                dosage: rx.dose + ' ' + rx.freq + ' durante ' + rx.days + ' (' + rx.route + ')',
                notes: rx.notes || '',
                status: mType === 'Antibiótico' ? 'Notificada PRESVET' : (mType === 'Estupefaciente' ? 'Libro oficial' : 'Emitida'),
              });
            }
            saveState(state);
            renderPrescriptions();
            const pet = getPetById(visit.petId);
            const owner = getClientById(visit.clientId);
            openPreviewModal({
              title: 'Receta veterinaria',
              subtitle: state.clinic.name + ' · ' + state.clinic.address,
              html: \`
                <div class="grid grid-cols-2 gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
                  <div><p class="text-label-sm text-light-outline">Paciente</p><p class="text-title-md">\${escHtml(pet?.name || '')} (\${escHtml(pet?.species || '')} · \${escHtml(pet?.breed || '')})</p><p class="text-label-sm font-mono">Chip: \${escHtml(pet?.chip || '—')}</p></div>
                  <div><p class="text-label-sm text-light-outline">Propietario</p><p class="text-title-md">\${escHtml(owner.name)}</p><p class="text-label-sm font-mono">\${escHtml(owner.phone)} · \${escHtml(owner.dni)}</p></div>
                </div>
                <div class="p-gutter-lg border border-light-outline-variant rounded space-y-2">
                  <p class="text-label-sm uppercase text-light-outline">Prescripción facultativa</p>
                  <p class="text-headline-md font-headline text-light-on-surface">\${escHtml(rx.med)}</p>
                  <p class="text-body-md">Pauta: <strong>\${escHtml(rx.dose)} \${escHtml(rx.freq)}</strong> durante <strong>\${escHtml(rx.days)}</strong> (\${escHtml(rx.route)}).</p>
                  \${rx.notes ? '<p class="text-body-sm text-light-on-surface-variant">Indicaciones: ' + escHtml(rx.notes) + '</p>' : ''}
                </div>
                <div class="flex justify-between text-label-md text-light-outline pt-gutter-sm border-t border-light-outline-variant">
                  <span>Facultativo: \${escHtml(visit.vet)}</span>
                  <span>Fecha: \${escHtml(visit.date)}</span>
                </div>
              \`,
            });
          });
        });

        list.querySelectorAll('[data-rx-del]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.rxDel);
            const removed = visit.prescriptions.splice(idx, 1)[0];
            // Sync deletion with #v-rx textarea!
            if (removed) {
              const lines = (visit.rxText || '').split('\\n').filter(l => !l.toLowerCase().includes(removed.med.toLowerCase().split(' ')[0]));
              visit.rxText = lines.join('\\n');
              document.getElementById('v-rx').value = visit.rxText;
            }
            saveState(state);
            renderPrescriptions();
          });
        });
      }

      function renderTests() {
        document.getElementById('tab-tests-count').textContent = String(visit.tests.length);
        const list = document.getElementById('visit-tests-list');
        if (!visit.tests.length) {
          list.innerHTML = '<div class="p-gutter-lg text-body-sm text-light-outline">No hay pruebas adjuntas en esta Consulta / Visita.</div>';
          return;
        }
        list.innerHTML = visit.tests.map((t, idx) => \`<div class="px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0">
            <p class="text-title-md text-light-on-surface">\${escHtml(t.name)}</p>
            <p class="text-label-sm text-light-outline">\${escHtml(t.kind)} · \${escHtml(t.date)}</p>
            \${t.summary ? '<p class="text-body-sm text-light-on-surface-variant mt-0.5">' + escHtml(t.summary) + '</p>' : ''}
          </div>
          <div class="flex items-center gap-gutter-sm">
            <span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-confirmed-bg text-status-confirmed-fg">\${escHtml(t.status)}</span>
            <button type="button" data-view-test="\${idx}" class="h-8 px-gutter-md rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-surface-container-low">Ver adjunto</button>
          </div>
        </div>\`).join('');

        list.querySelectorAll('[data-view-test]').forEach(btn => {
          btn.addEventListener('click', () => {
            const t = visit.tests[Number(btn.dataset.viewTest)];
            const pet = getPetById(visit.petId);
            openPreviewModal({
              title: t.name,
              subtitle: state.clinic.name + ' · ' + t.kind + ' · ' + t.date,
              html: \`
                <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
                  <p class="text-label-sm text-light-outline">Paciente</p>
                  <p class="text-title-md">\${escHtml(pet?.name || '')} · \${escHtml(pet?.species || '')} (\${escHtml(pet?.breed || '')})</p>
                </div>
                <div class="p-gutter-lg border border-light-outline-variant rounded space-y-2">
                  <p class="text-label-sm uppercase text-light-outline">Resultado / Informe adjunto</p>
                  <p class="text-body-md text-light-on-surface">\${escHtml(t.summary || 'Documento clínico adjuntado sin observaciones adicionales.')}</p>
                </div>
              \`,
            });
          });
        });
      }

      function renderBillingModeHint() {
        const el = document.getElementById('billing-mode-hint');
        if (!el) return;
        const separate = isSeparateSeriesMode();
        if (separate) {
          const activeNames = ['vet', 'shop', 'grooming']
            .filter(id => isActivityEnabled(id))
            .map(id => getActivityBadgeMeta(id).label)
            .join(' · ');
          el.innerHTML = '<strong>Series diferenciadas:</strong> los conceptos se separan automáticamente por actividad (' + escHtml(activeNames) + '), sincronizados con Ventas y Peluquería. Los medicamentos (10 % IVA) y material clínico van a Veterinaria.';
        } else {
          el.innerHTML = '<strong>Serie única:</strong> todos los conceptos añadidos en esta consulta se agrupan en un único borrador y factura. Los medicamentos (10 % IVA) y productos descuentan stock automáticamente.';
        }
      }

      function renderConceptRowHtml(block, item, idx) {
        const isVet = block.kind === 'visit';
        const p = calcLinePricing(item);
        const kindLabel = isVet
          ? (item.kind === 'Venta' ? 'Producto' : (item.kind || 'Servicio'))
          : (block.kind === 'sale' ? 'Producto' : 'Peluquería');
        const kindCls = kindLabel === 'Medicamento'
          ? 'bg-status-consulting-bg text-status-consulting-fg'
          : (kindLabel === 'Producto' ? 'bg-status-confirmed-bg text-status-confirmed-fg'
            : (kindLabel === 'Peluquería' ? 'bg-status-scheduled-bg text-status-scheduled-fg' : 'bg-light-secondary-container text-light-on-secondary-container'));
        const delAttr = isVet ? \`data-del-con="\${idx}"\` : \`data-del-linked="\${block.kind}:\${idx}"\`;
        const discAttr = isVet ? \`data-disc-con="\${idx}"\` : \`data-disc-linked="\${block.kind}:\${idx}"\`;
        const qtyCtrl = isVet
          ? \`<span class="font-mono text-right">\${item.qty}</span>\`
          : \`<div class="flex items-center justify-end gap-1">
              <button type="button" data-lqty="\${block.kind}:\${idx}:-1" \${block.locked ? 'disabled' : ''} class="w-6 h-6 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-label-md disabled:opacity-40">−</button>
              <span class="w-6 text-center font-mono text-label-md">\${item.qty}</span>
              <button type="button" data-lqty="\${block.kind}:\${idx}:1" \${block.locked ? 'disabled' : ''} class="w-6 h-6 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-label-md disabled:opacity-40">+</button>
            </div>\`;
        const discMetaHtml = p.hasDiscount
          ? \`<p class="text-[11px] text-status-confirmed-fg truncate flex items-center gap-1 mt-0.5"><span class="px-1.5 py-0 rounded-sm bg-status-confirmed-bg font-mono font-semibold">\${p.discountPct >= 100 ? 'Gratis' : ('−' + fmtDiscountPct(p.discountPct))}</span>\${p.discountReason ? \`<span class="text-light-outline truncate">· \${escHtml(p.discountReason)}</span>\` : ''}</p>\`
          : '';
        const priceHtml = p.hasDiscount
          ? \`<div class="text-right leading-tight"><span class="font-mono font-semibold text-status-confirmed-fg block">\${fmtEuro(p.netTotal)}</span><span class="font-mono text-[11px] text-light-outline line-through block">\${fmtEuro(p.grossTotal)}</span></div>\`
          : \`<span class="font-mono text-right font-semibold text-light-on-surface">\${fmtEuro(p.netTotal)}</span>\`;
        return \`<div class="grid grid-cols-1 xl:grid-cols-[104px_minmax(0,1fr)_84px_52px_108px_68px] gap-gutter-sm px-gutter-md py-gutter-sm items-center text-body-sm bg-light-surface-container-lowest">
          <div><span class="px-2 py-0.5 rounded-sm text-label-sm \${kindCls}">\${escHtml(kindLabel)}</span></div>
          <div class="min-w-0">
            <p class="text-light-on-surface truncate">\${escHtml(item.name || item.desc)}</p>
            \${discMetaHtml}
          </div>
          \${qtyCtrl}
          <span class="font-mono text-right text-light-outline">\${item.iva}%</span>
          \${priceHtml}
          <div class="flex items-center justify-end gap-1">
            \${renderDiscountBtnHtml(discAttr, p, block.locked)}
            <button type="button" \${delAttr} \${block.locked ? 'disabled' : ''} aria-label="Eliminar concepto" class="w-7 h-7 rounded text-light-outline hover:text-status-cancelled-fg disabled:opacity-40 flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">delete</span></button>
          </div>
        </div>\`;
      }

      function renderConcepts() {
        renderBillingModeHint();
        const blocks = drafts.visitBlocks(visit);
        const totalLines = blocks.reduce((s, b) => s + (b.items?.length || 0), 0);
        document.getElementById('tab-concepts-count').textContent = String(totalLines);
        const tbl = document.getElementById('concepts-table');
        const separate = isSeparateSeriesMode() || blocks.length > 1;
        const headHtml = '<div class="hidden xl:grid xl:grid-cols-[104px_minmax(0,1fr)_84px_52px_108px_68px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline"><span>Tipo</span><span>Concepto</span><span class="text-right">Ud.</span><span class="text-right">IVA</span><span class="text-right">Importe</span><span></span></div>';

        if (!separate) {
          const vetBlock = blocks[0] || { activityId: 'vet', kind: 'visit', record: visit, doc: drafts.docFor(visit), items: visit.concepts || [], locked: drafts.locked(visit) };
          const rowsHtml = (vetBlock.items || []).length
            ? vetBlock.items.map((c, idx) => renderConceptRowHtml(vetBlock, c, idx)).join('')
            : '<div class="p-gutter-lg text-center text-body-sm text-light-outline">Sin conceptos añadidos todavía.</div>';
          const globalBar = (vetBlock.items || []).length
            ? '<div class="px-gutter-md py-1.5 bg-light-surface-container-low/50 border-b border-light-outline-variant flex items-center justify-between gap-2"><span class="text-label-sm text-light-outline">' + vetBlock.items.length + (vetBlock.items.length === 1 ? ' concepto' : ' conceptos') + '</span>' + renderGlobalDiscountBtnHtml('data-global-disc="vet"', vetBlock.items, vetBlock.locked, 'Descuento global') + '</div>'
            : '';
          tbl.innerHTML = '<div class="border border-light-outline-variant rounded-md overflow-hidden">' + globalBar + headHtml + '<div class="divide-y divide-light-outline-variant">' + rowsHtml + '</div></div>';
        } else {
          const editableBlocks = blocks.filter(b => !b.locked && (b.items || []).length > 0);
          const allEditableItems = editableBlocks.flatMap(b => b.items || []);
          const allGlobalBar = editableBlocks.length > 1
            ? '<div class="flex flex-wrap items-center justify-between gap-2 px-gutter-md py-1.5 rounded-md bg-light-surface-container-low/60 border border-light-outline-variant"><span class="text-label-sm text-light-on-surface-variant">Descuento conjunto sobre los ' + editableBlocks.length + ' bloques editables (' + allEditableItems.length + ' conceptos)</span>' + renderGlobalDiscountBtnHtml('data-global-disc="all"', allEditableItems, false, 'Descuento global') + '</div>'
            : '';
          tbl.innerHTML = allGlobalBar + blocks.map(b => {
            const meta = getActivityBadgeMeta(b.activityId);
            const doc = b.doc;
            const isIssued = Boolean(doc && !doc.isDraft);
            const seriesHint = drafts.seriesPrefix(state, { activityId: b.activityId, docKind: 'ordinary' });
            const statusText = isIssued ? ('Facturada · ' + doc.id) : (b.locked ? 'Sin documento' : ('Borrador · ' + seriesHint));
            const statusCls = isIssued ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-status-scheduled-bg text-status-scheduled-fg';
            const linkHref = b.kind === 'sale'
              ? '../ventas/Ventas.html?saleId=' + encodeURIComponent(b.record.id)
              : (b.kind === 'grooming' ? '../peluqueria/Peluqueria.html?groomingId=' + encodeURIComponent(b.record.id) : '');
            const linkLabel = b.kind === 'sale' ? ('Venta ' + b.record.id) : (b.kind === 'grooming' ? ('Peluquería ' + b.record.id) : '');
            const paidInfo = b.paid > 0 ? ('Cobrado: ' + fmtEuro(b.paid)) : '';
            const blockBr = calcInvoiceBreakdown(b.items || [], b.doc || { isDraft: true, activityId: b.activityId, payerClientId: visit.payerClientId || visit.clientId });
            const blockDiscBtn = (!b.locked && (b.items || []).length > 0)
              ? renderGlobalDiscountBtnHtml('data-global-disc="' + b.activityId + '"', b.items, b.locked, 'Dto. bloque')
              : '';
            const blockActions = isIssued
              ? \`<button type="button" data-block-pdf-view="\${b.activityId}" title="Ver PDF \${escHtml(doc.id)}" class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">visibility</span><span>PDF</span></button>
                 <button type="button" data-block-pdf-dl="\${b.activityId}" title="Descargar PDF \${escHtml(doc.id)}" class="h-7 w-7 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low inline-flex items-center justify-center"><span class="material-symbols-outlined text-[15px]">download</span></button>\`
              : (b.canIssue
                ? \`<button type="button" data-block-issue="\${b.activityId}" class="h-7 px-2.5 rounded border border-light-primary bg-light-surface-container-lowest text-label-sm text-light-primary hover:bg-light-secondary-container/40 inline-flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">receipt_long</span><span>Emitir</span></button>\`
                : '');
            const rowsHtml = (b.items || []).length
              ? b.items.map((it, idx) => renderConceptRowHtml(b, it, idx)).join('')
              : '<div class="p-gutter-md text-center text-body-sm text-light-outline">Sin conceptos en esta actividad.</div>';
            return \`<div data-activity-block="\${b.activityId}" class="border border-light-outline-variant rounded-md overflow-hidden">
              <div class="px-gutter-md py-gutter-sm bg-light-surface-container-low/70 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2 min-w-0">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-label-sm font-medium \${meta.cls}"><span class="material-symbols-outlined text-[15px]">\${meta.icon}</span><span>\${escHtml(meta.fullLabel)}</span></span>
                  <span class="px-2 py-0.5 rounded-sm text-label-sm font-mono \${statusCls}">\${escHtml(statusText)}</span>
                  \${linkHref ? \`<a href="\${linkHref}" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5"><span>\${escHtml(linkLabel)}</span><span class="material-symbols-outlined text-[13px]">open_in_new</span></a>\` : ''}
                  \${paidInfo ? \`<span class="text-label-sm text-status-confirmed-fg font-mono">\${escHtml(paidInfo)}</span>\` : ''}
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  \${blocks.length > 1 ? \`<span class="font-mono text-label-md text-light-on-surface font-semibold mr-1">\${fmtEuro(blockBr.payableTotal)}\${blockBr.irpfApplies ? ' <span class="text-[10px] font-normal text-amber-800">(IRPF)</span>' : ''}</span>\` : ''}
                  \${blockDiscBtn}
                  \${blockActions}
                </div>
              </div>
              \${headHtml}
              <div class="divide-y divide-light-outline-variant">\${rowsHtml}</div>
            </div>\`;
          }).join('');
        }

        tbl.querySelectorAll('[data-global-disc]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (!drafts.fresh()) return;
            const scope = btn.dataset.globalDisc;
            const curBlocks = drafts.visitBlocks(visit);
            if (scope === 'all') {
              const targetBlocks = curBlocks.filter(b => !b.locked && (b.items || []).length > 0);
              if (!targetBlocks.length) return;
              const allItems = targetBlocks.flatMap(b => b.items || []);
              const totalPaid = targetBlocks.reduce((s, b) => s + (b.paid || 0), 0);
              openGlobalDiscountModal({
                title: 'Descuento global',
                subtitle: targetBlocks.length + ' bloques editables · ' + allItems.length + ' conceptos · Tarifa ' + fmtEuro(calcInvoiceBreakdown(allItems).grossTotal),
                items: allItems,
                paidAmount: totalPaid,
                onApply(res) {
                  if (!drafts.fresh()) return;
                  for (const b of targetBlocks) {
                    const simTotal = calcInvoiceBreakdown((b.items || []).map(it => ({ ...it, discountPct: res.discountPct }))).total;
                    if (b.paid > 0.005 && simTotal + 0.005 < b.paid) {
                      window.showGlobalToast?.('El bloque de ' + getActivityBadgeMeta(b.activityId).label + ' ya tiene ' + fmtEuro(b.paid) + ' cobrados y no puede quedar por debajo.');
                      return;
                    }
                  }
                  targetBlocks.forEach(b => {
                    (b.items || []).forEach(it => applyDiscountToLine(it, res));
                    if (b.kind === 'visit') drafts.sync(visit);
                    else drafts.sync(b.record, b.kind === 'grooming' ? 'grooming' : true);
                  });
                  saveState(state);
                  renderConcepts();
                },
              });
              return;
            }
            const b = curBlocks.find(x => x.activityId === scope);
            if (!b || b.locked || !(b.items || []).length) return;
            const meta = getActivityBadgeMeta(b.activityId);
            openGlobalDiscountModal({
              title: separate ? ('Descuento · ' + meta.label) : 'Descuento global',
              subtitle: b.items.length + (b.items.length === 1 ? ' concepto' : ' conceptos') + ' · Tarifa ' + fmtEuro(calcInvoiceBreakdown(b.items).grossTotal),
              items: b.items,
              paidAmount: b.paid || 0,
              onApply(res) {
                if (!drafts.fresh() || b.locked) return;
                (b.items || []).forEach(it => applyDiscountToLine(it, res));
                if (b.kind === 'visit') drafts.sync(visit);
                else drafts.sync(b.record, b.kind === 'grooming' ? 'grooming' : true);
                saveState(state);
                renderConcepts();
              },
            });
          });
        });

        tbl.querySelectorAll('[data-disc-con]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (drafts.locked(visit) || !drafts.fresh()) return;
            const idx = Number(btn.dataset.discCon), line = visit.concepts[idx];
            if (!line) return;
            const doc = drafts.docFor(visit);
            const paidAmt = drafts.paid(doc);
            const otherTotal = calcInvoiceBreakdown(visit.concepts.filter((_, i) => i !== idx), doc || { isDraft: true, activityId: 'vet', payerClientId: visit.payerClientId || visit.clientId }).payableTotal;
            const minAllowedLineNet = Math.max(0, paidAmt - otherTotal);
            openLineDiscountModal({
              item: line,
              minAllowedLineNet,
              paidAmount: paidAmt,
              onApply(res) {
                if (drafts.locked(visit) || !drafts.fresh()) return;
                applyDiscountToLine(line, res);
                drafts.sync(visit);
                saveState(state);
                renderConcepts();
              },
            });
          });
        });

        tbl.querySelectorAll('[data-disc-linked]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (!drafts.fresh()) return;
            const [kind, rawIdx] = btn.dataset.discLinked.split(':');
            const idx = Number(rawIdx);
            const rec = kind === 'grooming' ? drafts.findLinkedGrooming(visit) : drafts.findLinkedSale(visit);
            if (!rec || drafts.locked(rec)) return;
            const item = rec.items[idx];
            if (!item) return;
            const doc = drafts.docFor(rec);
            const paidAmt = drafts.paid(doc);
            const otherTotal = calcInvoiceBreakdown(rec.items.filter((_, i) => i !== idx)).total;
            const minAllowedLineNet = Math.max(0, paidAmt - otherTotal);
            openLineDiscountModal({
              item,
              minAllowedLineNet,
              paidAmount: paidAmt,
              onApply(res) {
                if (drafts.locked(rec) || !drafts.fresh()) return;
                applyDiscountToLine(item, res);
                drafts.sync(rec, kind === 'grooming' ? 'grooming' : true);
                saveState(state);
                renderConcepts();
              },
            });
          });
        });

        tbl.querySelectorAll('[data-del-con]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (drafts.locked(visit) || !drafts.fresh()) return;
            const idx = Number(btn.dataset.delCon), line = visit.concepts[idx];
            if (!line) return;
            const nextTotal = calcInvoiceBreakdown(visit.concepts.filter((_, i) => i !== idx), drafts.docFor(visit) || { isDraft: true, activityId: 'vet', payerClientId: visit.payerClientId || visit.clientId }).payableTotal;
            if (nextTotal + 0.005 < drafts.paid(drafts.docFor(visit))) return window.showGlobalToast('No se puede reducir el total a pagar por debajo de lo cobrado.');
            const product = (line.kind === 'Medicamento' ? state.medications : state.products).find(p => p.id === line.refId);
            if (product && line.stockTaken) { product.stock += line.stockTaken; if (line.kind === 'Medicamento') product.status = computeMedStatus(product); }
            visit.concepts.splice(idx, 1);
            drafts.sync(visit);
            saveState(state);
            renderConcepts();
            populateConceptPreset();
          });
        });

        tbl.querySelectorAll('[data-lqty]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (!drafts.fresh()) return;
            const [kind, rawIdx, rawDelta] = btn.dataset.lqty.split(':');
            const idx = Number(rawIdx), delta = Number(rawDelta);
            const rec = kind === 'grooming' ? drafts.findLinkedGrooming(visit) : drafts.findLinkedSale(visit);
            if (!rec || drafts.locked(rec)) return;
            const item = rec.items[idx];
            if (!item) return;
            const nextQty = item.qty + delta;
            if (nextQty < 1) return;
            if (delta < 0) {
              const nextItems = rec.items.map((x, i) => i === idx ? { ...x, qty: nextQty } : x);
              if (calcInvoiceBreakdown(nextItems).total + 0.005 < drafts.paid(drafts.docFor(rec))) {
                return window.showGlobalToast('No se puede reducir el total por debajo de lo cobrado.');
              }
            }
            if (kind === 'sale' && item.prodId) {
              const prod = state.products.find(p => p.id === item.prodId);
              if (prod) {
                if (delta > 0 && prod.stock < delta) return window.showGlobalToast('No hay suficientes unidades disponibles en almacén.');
                prod.stock = Math.max(0, prod.stock - delta);
              }
            }
            item.qty = nextQty;
            drafts.sync(rec, kind === 'grooming' ? 'grooming' : true);
            saveState(state);
            renderConcepts();
            populateConceptPreset();
          });
        });

        tbl.querySelectorAll('[data-del-linked]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (!drafts.fresh()) return;
            const [kind, rawIdx] = btn.dataset.delLinked.split(':');
            const idx = Number(rawIdx);
            const rec = kind === 'grooming' ? drafts.findLinkedGrooming(visit) : drafts.findLinkedSale(visit);
            if (!rec || drafts.locked(rec)) return;
            const item = rec.items[idx];
            if (!item) return;
            const nextItems = rec.items.filter((_, i) => i !== idx);
            if (calcInvoiceBreakdown(nextItems).total + 0.005 < drafts.paid(drafts.docFor(rec))) {
              return window.showGlobalToast('No se puede reducir el total por debajo de lo cobrado.');
            }
            if (kind === 'sale' && item.prodId) {
              const prod = state.products.find(p => p.id === item.prodId);
              if (prod) prod.stock += item.qty;
            }
            rec.items.splice(idx, 1);
            if (!rec.items.length) drafts.cleanupLinked(visit, kind);
            else drafts.sync(rec, kind === 'grooming' ? 'grooming' : true);
            saveState(state);
            renderConcepts();
            populateConceptPreset();
          });
        });

        tbl.querySelectorAll('[data-block-issue]').forEach(btn => {
          btn.addEventListener('click', () => {
            const b = drafts.visitBlocks(visit).find(x => x.activityId === btn.dataset.blockIssue);
            if (!b?.doc) return;
            if (b.kind === 'visit' && !visit.vet) {
              window.showGlobalToast?.('Selecciona el profesional que atiende antes de emitir la factura.');
              vetSel.focus();
              return;
            }
            drafts.issue(b.doc, () => { syncVisitHeaderAndSide(); renderConcepts(); });
          });
        });
        tbl.querySelectorAll('[data-block-pdf-view]').forEach(btn => {
          btn.addEventListener('click', () => {
            const b = drafts.visitBlocks(visit).find(x => x.activityId === btn.dataset.blockPdfView);
            if (b?.doc) cvPdfHelper([b.doc], true);
          });
        });
        tbl.querySelectorAll('[data-block-pdf-dl]').forEach(btn => {
          btn.addEventListener('click', () => {
            const b = drafts.visitBlocks(visit).find(x => x.activityId === btn.dataset.blockPdfDl);
            if (b?.doc) cvPdfHelper([b.doc], false);
          });
        });

        const vetDoc = drafts.docFor(visit);
        const vetCtx = vetDoc || { isDraft: true, activityId: 'vet', payerClientId: visit.payerClientId || visit.clientId };
        const vetBr = calcInvoiceBreakdown(visit.concepts || [], vetCtx);
        if (!drafts.locked(visit)) visit.total = Number(vetBr.payableTotal.toFixed(2));
        const allItems = blocks.flatMap(b => (b.items || []).map(it => ({
          qty: it.qty,
          unitPrice: b.kind === 'visit' ? it.unitPrice : it.pvp,
          iva: it.iva,
          discountPct: it.discountPct,
          activityId: it.activityId || b.activityId,
          kind: it.kind,
          prodId: it.prodId,
          serviceId: it.serviceId,
        })));
        const br = blocks.length > 1
          ? (() => {
              const baseBr = calcInvoiceBreakdown(allItems);
              const blockBrs = blocks.map(b => calcInvoiceBreakdown(b.items || [], b.doc || { isDraft: true, activityId: b.activityId, payerClientId: visit.payerClientId || visit.clientId }));
              const irpfAmount = Math.round(blockBrs.reduce((s, x) => s + (x.irpfAmount || 0), 0) * 100) / 100;
              const irpfBase = blockBrs.reduce((s, x) => s + (x.irpfBase || 0), 0);
              const firstIrpf = blockBrs.find(x => x.irpfApplies);
              return {
                ...baseBr,
                irpfApplies: irpfAmount > 0.004,
                irpfRate: firstIrpf ? firstIrpf.irpfRate : 0,
                irpfBase,
                irpfAmount,
                payableTotal: Math.round((baseBr.total - irpfAmount) * 100) / 100,
              };
            })()
          : calcInvoiceBreakdown(allItems, blocks[0]?.doc || { isDraft: true, activityId: blocks[0]?.activityId || 'vet', payerClientId: visit.payerClientId || visit.clientId });
        updateEconomy();
        document.getElementById('side-total').textContent = fmtEuro(br.payableTotal);
        document.getElementById('visit-tax-breakdown').innerHTML = \`
          \${br.discountBase > 0.005 ? \`<p class="text-status-confirmed-fg">Descuentos aplicados (sobre bruto): <strong class="font-mono">−\${fmtEuro(br.discountBase)}</strong> <span class="text-light-outline">(ahorro PVP: −\${fmtEuro(br.discountTotal)})</span></p>\` : ''}
          \${renderVatBucketsRowsHtml(br, { compact: true })}
          \${br.irpfApplies ? \`<p>Total factura (IVA incl.): <strong class="font-mono">\${fmtEuro(br.total)}</strong></p>\${renderIrpfRowHtml(br, { compact: true })}\` : ''}
          <p class="text-title-md text-light-on-surface">\${br.irpfApplies ? 'Total a pagar' : 'Total IVA incluido'}: <strong class="font-mono text-light-primary">\${fmtEuro(br.payableTotal)}</strong></p>
        \`;
      }

      // Tabs switching
      document.querySelectorAll('.vtab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.vtab;
          document.querySelectorAll('.vtab-btn').forEach(b => {
            const on = b === btn;
            b.className = on
              ? 'vtab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary text-label-lg'
              : 'vtab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface text-label-lg';
          });
          document.querySelectorAll('.vtab-panel').forEach(p => { p.hidden = p.id !== 'panel-' + target; });
        });
      });

      patSel.addEventListener('change', () => {
        const p = getPetById(patSel.value);
        if (!p || p.id === visit.petId || patSel.disabled || !drafts.fresh()) return;
        if (visit.appointmentId || visit.status !== 'En consulta' || ['weight','temp','hr','rr','trc','mucosa'].some(k=>visit[k])) {
          patSel.value = visit.petId;
          window.showGlobalToast('No se puede cambiar de paciente en una consulta vinculada, finalizada o con constantes registradas.');
          return;
        }
        visit.followupId = null;
        visit.petId = p.id;
        closeFollowStartForm();
        drafts.sync(visit);
        drafts.syncVisitLinks(visit);
        saveState(state);
        syncVisitHeaderAndSide();
        renderFollowupCard();
        renderHospitalTab();
      });

      function markVisitCompleted() {
        if (!visit.vet) {
          window.showGlobalToast?.('Selecciona el profesional que atiende antes de finalizar la consulta.');
          vetSel.focus();
          return;
        }
        const wasFinalized = visit.status === 'Finalizada';
        visit.status = 'Finalizada';
        syncLinkedAppointmentStatus('Finalizada');
        saveState(state);
        syncVisitHeaderAndSide();
        renderConcepts();
        if (!wasFinalized) maybeOpenFollowupFinishPrompt();
      }

      document.getElementById('finish-visit-btn')?.addEventListener('click', () => {
        if (visit.status === 'Finalizada') {
          visit.status = 'En consulta';
          syncLinkedAppointmentStatus('En consulta');
          saveState(state);
          syncVisitHeaderAndSide();
          renderConcepts();
        } else {
          markVisitCompleted();
        }
      });
      vetSel.addEventListener('change', () => { visit.vet = vetSel.value; saveState(state); syncVisitHeaderAndSide(); });
      payerSel.addEventListener('change', () => {
        if (payerSel.disabled || !drafts.fresh()) return;
        visit.payerClientId = payerSel.value;
        drafts.sync(visit);
        drafts.syncVisitLinks(visit);
        saveState(state);
        populateConceptPreset();
        renderConcepts();
      });

      // Add concept + automatic split by activity (if Series diferenciadas) + auto stock deduction!
      document.getElementById('add-concept-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!drafts.fresh()) return;
        const kind = document.getElementById('c-kind').value;
        const opt = document.getElementById('c-preset').selectedOptions[0];
        if (!opt) return;
        const qty = Math.max(1, parseInt(document.getElementById('c-qty').value, 10) || 1);
        const price = Math.max(0, parseFloat(document.getElementById('c-price').value) || 0);
        const ivaVal = Number(opt.dataset.iva);
        const iva = [0, 10, 21].includes(ivaVal) ? ivaVal : 21;
        const refId = opt.dataset.ref || null;
        const targetAct = opt.dataset.act || (kind === 'Peluqueria' ? 'grooming' : 'vet');
        const separate = isSeparateSeriesMode();
        const applyTariffMeta = opt.dataset.tariffApplied === '1' && Math.abs(price - Number(opt.dataset.price || 0)) < 0.005;
        const tariffMeta = applyTariffMeta ? {
          tariffId: opt.dataset.tariffId || undefined,
          tariffName: opt.dataset.tariffName || undefined,
          catalogPvp: Number(opt.dataset.catalogPvp || price),
        } : {};

        if (separate && targetAct === 'shop' && isActivityEnabled('shop')) {
          const existingSale = drafts.findLinkedSale(visit);
          if (existingSale && drafts.locked(existingSale)) {
            return window.showGlobalToast('La factura de Tienda de esta consulta ya está emitida.');
          }
          const prod = state.products.find(p => p.id === refId);
          if (prod && prod.stock < qty) {
            return window.showGlobalToast('No hay suficientes unidades disponibles en almacén.');
          }
          const sale = drafts.ensureLinkedSale(visit);
          const match = sale.items.find(i => i.prodId === refId && Math.abs(i.pvp - price) < 0.005 && i.iva === iva && !(Number(i.discountPct) > 0) && (i.tariffId || '') === (tariffMeta.tariffId || ''));
          if (match) match.qty += qty;
          else sale.items.push({ prodId: refId, name: opt.dataset.name || 'Producto', qty, pvp: price, iva, ...tariffMeta });
          if (prod) prod.stock = Math.max(0, prod.stock - qty);
          drafts.sync(sale, true);
          document.getElementById('c-qty').value = '1';
          saveState(state);
          renderConcepts();
          populateConceptPreset();
          return;
        }

        if (separate && targetAct === 'grooming' && isActivityEnabled('grooming')) {
          const existingGr = drafts.findLinkedGrooming(visit);
          if (existingGr && drafts.locked(existingGr)) {
            return window.showGlobalToast('La factura de Peluquería de esta consulta ya está emitida.');
          }
          const srv = (state.services || []).find(s => s.id === refId);
          const gr = drafts.ensureLinkedGrooming(visit);
          const match = gr.items.find(i => i.srvId === refId && Math.abs(i.pvp - price) < 0.005 && i.iva === iva && !(Number(i.discountPct) > 0) && (i.tariffId || '') === (tariffMeta.tariffId || ''));
          if (match) match.qty += qty;
          else gr.items.push({ srvId: refId, code: srv?.code || '', name: opt.dataset.name || 'Peluquería', qty, pvp: price, iva, ...tariffMeta });
          drafts.sync(gr, 'grooming');
          document.getElementById('c-qty').value = '1';
          saveState(state);
          renderConcepts();
          return;
        }

        if (drafts.locked(visit)) {
          return window.showGlobalToast('La factura de Veterinaria de esta consulta ya está emitida.');
        }
        const stockItem = (kind === 'Medicamento' ? state.medications : kind === 'Venta' ? state.products : []).find(p => p.id === refId);
        const lineKind = kind === 'Peluqueria' ? 'Peluquería' : kind;
        const lineActivityId = kind === 'Peluqueria'
          ? 'grooming'
          : (kind === 'Venta'
            ? (stockItem && /material cl[ií]nico/i.test(String(stockItem.category || '')) ? 'vet' : 'shop')
            : 'vet');
        visit.concepts.push({ id: 'con-' + Date.now(), kind: lineKind, activityId: lineActivityId, name: opt.dataset.name || 'Concepto', qty, unitPrice: price, iva, refId, stockTaken: Math.min(qty, stockItem?.stock || 0), ...tariffMeta });
        drafts.sync(visit);

        if (kind === 'Medicamento' && refId) {
          const med = state.medications.find(m => m.id === refId);
          if (med) { med.stock = Math.max(0, med.stock - qty); med.status = computeMedStatus(med); }
        } else if (kind === 'Venta' && refId) {
          const prod = state.products.find(p => p.id === refId);
          if (prod) { prod.stock = Math.max(0, prod.stock - qty); }
        }
        document.getElementById('c-qty').value = '1';
        saveState(state);
        renderConcepts();
        populateConceptPreset();
      });

      function updateEconomy() {
        const blocks = drafts.visitBlocks(visit);
        const vetBlock = blocks.find(b => b.kind === 'visit');
        const docs = blocks.map(b => b.doc).filter(Boolean);
        const draftDocs = docs.filter(d => d.isDraft);
        const issuedDocs = docs.filter(d => !d.isDraft);
        const issuableDocs = blocks.filter(b => b.canIssue && b.doc).map(b => b.doc);
        const payableDocs = blocks.filter(b => b.doc && !(b.doc.isDraft && b.shared) && b.pending > 0.005).map(b => b.doc);
        const anyLocked = blocks.some(b => b.locked);
        const anyPaid = blocks.some(b => b.paid > 0);
        const anyShared = blocks.some(b => b.shared);
        const hasLinked = blocks.some(b => b.kind !== 'visit');

        const badge = document.getElementById('side-billing-badge');
        let badgeText = 'Borrador';
        let badgeKey = 'Borrador';
        if (!docs.length) {
          badgeText = drafts.locked(visit) ? 'Sin documento' : 'Borrador';
          badgeKey = badgeText;
        } else if (draftDocs.length && issuedDocs.length) {
          badgeText = 'Parcial (' + issuedDocs.length + '/' + docs.length + ')';
          badgeKey = 'Parcial';
        } else if (issuedDocs.length && !draftDocs.length) {
          badgeText = issuedDocs.length > 1 ? ('Facturada (' + issuedDocs.length + ')') : 'Facturada';
          badgeKey = 'Facturada';
        } else {
          badgeText = draftDocs.length > 1 ? (draftDocs.length + ' borradores') : 'Borrador';
          badgeKey = 'Borrador';
        }
        badge.textContent = badgeText;
        badge.className = 'px-2 py-0.5 rounded-sm text-label-sm ' + badgeClassFor(badgeKey);

        const sideActBox = document.getElementById('side-activity-breakdown');
        if (sideActBox) {
          if (blocks.length > 1) {
            sideActBox.hidden = false;
            sideActBox.innerHTML = blocks.map(b => {
              const m = getActivityBadgeMeta(b.activityId);
              const stLbl = b.doc && !b.doc.isDraft ? b.doc.id : 'Borrador';
              return \`<div class="flex items-center justify-between gap-2">
                <span class="inline-flex items-center gap-1 min-w-0"><span class="px-1.5 py-0.5 rounded-sm text-[10px] font-medium \${m.cls}">\${escHtml(m.label)}</span><span class="text-light-outline truncate font-mono text-[11px]">\${escHtml(stLbl)}</span></span>
                <span class="font-mono text-light-on-surface shrink-0">\${fmtEuro(b.total)}</span>
              </div>\`;
            }).join('');
          } else {
            sideActBox.hidden = true;
            sideActBox.innerHTML = '';
          }
        }

        const issue = document.getElementById('create-invoice-btn');
        const vetDraftPending = Boolean(vetBlock?.doc?.isDraft);
        const canIssueAll = issuableDocs.length > 0 && (!vetDraftPending || visit.status === 'Finalizada');
        issue.hidden = !draftDocs.length && issuedDocs.length > 0;
        issue.textContent = draftDocs.length > 1 ? ('Generar facturas (' + draftDocs.length + ')') : 'Generar factura';
        issue.disabled = !canIssueAll;
        issue.title = (vetDraftPending && visit.status !== 'Finalizada')
          ? 'Finaliza la consulta antes de facturar la parte veterinaria'
          : (anyShared ? 'Emite esta visita desde Consultas' : '');

        const checkout = document.getElementById('side-checkout-btn');
        checkout.disabled = !payableDocs.length;

        payerSel.disabled = anyLocked || anyPaid;
        patSel.disabled = anyLocked || anyPaid || patSel.options.length <= 1;
        document.getElementById('delete-visit-btn').disabled = anyPaid || hasLinked || Boolean(vetBlock?.locked);

        const separate = isSeparateSeriesMode();
        const formFullyLocked = separate
          ? ((drafts.locked(visit) && !drafts.docFor(visit)) || (
              drafts.locked(visit)
              && (!isActivityEnabled('shop') || drafts.locked(drafts.findLinkedSale(visit) || {}))
              && (!isActivityEnabled('grooming') || drafts.locked(drafts.findLinkedGrooming(visit) || {}))
            ))
          : drafts.locked(visit);
        document.querySelectorAll('#add-concept-form input,#add-concept-form select,#add-concept-form button').forEach(el => { el.disabled = formFullyLocked; });

        const msg = document.getElementById('visit-billing-feedback');
        if (anyShared) {
          msg.textContent = visit.batchId
            ? ('Incluida en el documento conjunto del lote ' + visit.batchId + '. Gestiona su edición o emisión en Consultas en Lote o Facturación.')
            : 'Documento compartido. Gestiona la emisión desde Consultas.';
        } else if (drafts.locked(visit) && !docs.length) {
          msg.textContent = 'Registro histórico sin documento vinculado.';
        } else if (issuedDocs.length && !draftDocs.length) {
          msg.textContent = (issuedDocs.length === 1 ? 'Factura ' : 'Facturas ') + issuedDocs.map(d => d.id).join(' · ');
        } else if (issuedDocs.length && draftDocs.length) {
          msg.textContent = 'Emitidas: ' + issuedDocs.map(d => d.id).join(', ') + ' · Pendientes: ' + draftDocs.length + (draftDocs.length === 1 ? ' borrador.' : ' borradores.');
        } else {
          msg.textContent = draftDocs.length > 1
            ? 'Los conceptos se guardan automáticamente separados por actividad. Finaliza la consulta para emitir todas las facturas a la vez, o emite Tienda / Peluquería por bloque.'
            : 'Los conceptos se guardan automáticamente. Solo se puede facturar una consulta finalizada.';
        }
        msg.hidden = false;

        const sumPaid = docs.reduce((s, d) => s + drafts.paid(d), 0);
        const sumPending = docs.reduce((s, d) => s + getInvoicePending(d), 0);
        document.getElementById('visit-payment-info').textContent = anyShared
          ? 'Documento compartido'
          : (docs.length ? ('Cobrado: ' + fmtEuro(sumPaid) + ' · Por cobrar: ' + fmtEuro(sumPending)) : '');
      }

      document.getElementById('create-invoice-btn').onclick = () => {
        const blocks = drafts.visitBlocks(visit);
        const vetNeedsStaff = blocks.some(b => b.kind === 'visit' && b.canIssue && b.doc);
        if (vetNeedsStaff && !visit.vet) {
          window.showGlobalToast?.('Selecciona el profesional que atiende antes de emitir la factura.');
          vetSel.focus();
          return;
        }
        const issuable = blocks.filter(b => b.canIssue && b.doc).map(b => b.doc);
        if (!issuable.length) return;
        drafts.issueMany(issuable, () => { syncVisitHeaderAndSide(); renderConcepts(); renderHospitalTab(); });
      };
      document.getElementById('side-checkout-btn').onclick = () => {
        const blocks = drafts.visitBlocks(visit);
        const payable = blocks.filter(b => b.doc && !(b.doc.isDraft && b.shared) && b.pending > 0.005).map(b => b.doc);
        if (!payable.length) return;
        const pet = getPetById(visit.petId);
        drafts.checkoutMany(payable, {
          payerClientId: visit.payerClientId || visit.clientId,
          ownerClientId: visit.clientId,
          petId: visit.petId,
          petName: pet ? (pet.name + ' (' + pet.species + ')') : '',
          referenceDate: visit.date,
          detectTodayDrafts: true,
        }, () => { syncVisitHeaderAndSide(); renderConcepts(); });
      };

      // Prescribe modal
      document.getElementById('open-prescribe-modal-btn').addEventListener('click', () => { document.getElementById('prescribe-modal').hidden = false; });
      const closeRxModal = () => { document.getElementById('prescribe-modal').hidden = true; };
      document.getElementById('close-prescribe-modal-btn').addEventListener('click', closeRxModal);
      document.getElementById('cancel-prescribe-modal-btn').addEventListener('click', closeRxModal);
      document.getElementById('prescribe-modal-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const rx = {
          id: 'rx-' + Date.now(),
          med: document.getElementById('rxm-med').value.trim(),
          dose: document.getElementById('rxm-dose').value.trim(),
          freq: document.getElementById('rxm-freq').value.trim(),
          days: document.getElementById('rxm-days').value.trim(),
          route: document.getElementById('rxm-route').value,
          notes: document.getElementById('rxm-notes').value.trim(),
          issued: false,
        };
        visit.prescriptions.push(rx);
        const line = (visit.prescriptions.length + 1) + '. ' + rx.med + ': ' + rx.dose + ' ' + rx.freq + ' durante ' + rx.days + ' (' + rx.route + (rx.notes ? ' · ' + rx.notes : '') + ').';
        visit.rxText = (visit.rxText ? visit.rxText + '\\n' : '') + line;
        document.getElementById('v-rx').value = visit.rxText;
        saveState(state);
        renderPrescriptions();
        e.target.reset();
        closeRxModal();
      });

      // Add demo document mock
      const DEMO_DOCS = [
        { name: 'Ecografía musculoesquelética rodilla dcha.pdf', kind: 'Imagen · Ecógrafo', summary: 'Estudio complementario adjuntado durante la Consulta / Visita.' },
        { name: 'Informe radiográfico complementario.pdf', kind: 'Imagen · DICOM', summary: 'Proyección adicional de control articular sin fractura.' },
        { name: 'Analítica laboratorio externo.pdf', kind: 'Analítica · Laboratorio', summary: 'Perfil hepático y renal dentro de valores de referencia.' },
      ];
      document.getElementById('add-test-btn').addEventListener('click', () => {
        const sample = DEMO_DOCS[visit.tests.length % DEMO_DOCS.length];
        visit.tests.push({
          id: 't-' + Date.now(),
          name: sample.name,
          kind: sample.kind,
          date: getTodayEsShort() + ' · ' + getNowTimeHHMM(),
          status: 'Disponible',
          summary: sample.summary,
        });
        saveState(state);
        renderTests();
      });

      // ----------------------------------------------------------------------
      // Seguimiento clínico voluntario de la Consulta / Visita
      // ----------------------------------------------------------------------
      const followupStartForm = document.getElementById('followup-start-form');
      const followupTitleInput = document.getElementById('followup-title');
      const followupVetSelect = document.getElementById('followup-vet');
      const followupDueInput = document.getElementById('followup-due');
      const followupNotesInput = document.getElementById('followup-notes');
      const followupExistingSelect = document.getElementById('followup-existing-select');
      const followupStartError = document.getElementById('followup-start-error');
      let followupCloseState = { id: null, mode: 'Alta médica' };
      let followupFinishId = null;

      function visitTodayIso() {
        return (typeof followToday === 'function') ? followToday() : getTodayIso();
      }

      function visitActiveFollowups(petId) {
        if (typeof activeFollowups === 'function') {
          const res = activeFollowups(petId);
          return Array.isArray(res) ? res : [];
        }
        return state.followups.filter(f => f.petId === petId && f.status === 'En seguimiento');
      }

      function getVisitFollowup() {
        if (!visit.followupId) return null;
        return state.followups.find(f => f.id === visit.followupId) || null;
      }

      function fmtVisitIso(iso) {
        if (!iso) return '';
        const d = new Date(iso + 'T00:00:00');
        if (isNaN(d.getTime())) return iso;
        return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
      }

      function nextFollowupId() {
        let seq = 1;
        state.followups.forEach(f => {
          const m = /^FU-2026-(\d+)$/.exec(String(f.id || ''));
          if (m) seq = Math.max(seq, Number(m[1]) + 1);
        });
        let id = 'FU-2026-' + String(seq).padStart(3, '0');
        while (state.followups.some(f => f.id === id)) {
          seq += 1;
          id = 'FU-2026-' + String(seq).padStart(3, '0');
        }
        return id;
      }

      function setFollowupBadge(text, cls) {
        const badge = document.getElementById('followup-status-badge');
        badge.textContent = text;
        badge.className = 'px-2 py-0.5 rounded-sm text-label-sm shrink-0 ' + cls;
      }

      function fillFollowupVetOptions(selected) {
        const val = selected || visit.vet || '';
        followupVetSelect.innerHTML = buildStaffOptionsHtml(getClinicalStaff(), val, { valueField: 'name', includeEmpty: true, emptyLabel: '— Seleccionar profesional —' });
        followupVetSelect.value = val;
      }

      function closeFollowStartForm() {
        followupStartForm.hidden = true;
        followupStartError.hidden = true;
      }

      function openFollowStartForm() {
        const current = getVisitFollowup();
        if (current && current.status === 'En seguimiento') return;
        followupStartError.hidden = true;
        followupStartForm.hidden = false;
        followupTitleInput.value = (visit.diagnosis || '').trim() || (visit.reason || '').trim();
        followupDueInput.value = ''; // Optional and never inherited from a previous case
        followupDueInput.min = visitTodayIso();
        followupNotesInput.value = '';
        fillFollowupVetOptions(visit.vet);
        followupTitleInput.focus();
      }

      function renderFollowupCard() {
        if (!Array.isArray(state.followups)) state.followups = [];
        const f = getVisitFollowup();
        const linked = document.getElementById('followup-linked');
        const empty = document.getElementById('followup-empty');
        const activeList = visitActiveFollowups(visit.petId);
        document.getElementById('followup-card').style.backgroundColor = activeList.length ? '${activeFollowupBackground}' : '';

        if (f) {
          followupStartForm.hidden = true;
          linked.hidden = false;
          empty.hidden = true;
          const isOpen = f.status === 'En seguimiento';
          const today = visitTodayIso();
          const overdue = Boolean(isOpen && f.due && f.due < today);
          setFollowupBadge(
            f.status,
            isOpen
              ? (overdue ? 'bg-status-cancelled-bg text-status-cancelled-fg' : 'bg-status-waiting-bg text-status-waiting-fg')
              : (f.status === 'Alta médica' ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-status-scheduled-bg text-status-scheduled-fg')
          );
          document.getElementById('followup-linked-title').textContent = f.title;
          document.getElementById('followup-linked-meta').textContent = 'Responsable: ' + (f.vet || '—') + ' · Inicio: ' + fmtVisitIso(f.start);
          const dueEl = document.getElementById('followup-linked-due');
          dueEl.textContent = f.due ? ('Fecha prevista: ' + fmtVisitIso(f.due) + (overdue ? ' · Vencida' : '')) : 'Sin fecha prevista: el caso sigue visible.';
          dueEl.className = 'text-label-sm ' + (overdue ? 'text-status-cancelled-fg font-semibold' : 'text-light-on-surface-variant');
          const notesEl = document.getElementById('followup-linked-notes');
          notesEl.textContent = f.notes || '';
          notesEl.hidden = !f.notes;
          document.getElementById('followup-linked-hint').textContent = isOpen
            ? 'Esta visita continúa el seguimiento seleccionado.'
            : 'Este seguimiento está cerrado (' + f.status + '). Puedes consultar su evolución.';
          document.getElementById('followup-open-actions').hidden = !isOpen;
          const bookBtn = document.getElementById('followup-book-btn');
          bookBtn.disabled = !isOpen;
          bookBtn.classList.toggle('opacity-50', !isOpen);
          bookBtn.classList.toggle('pointer-events-none', !isOpen);
          document.getElementById('followup-book-hint').hidden = !isOpen;
          const newVisitButton = document.getElementById('followup-new-btn');
          newVisitButton.hidden = isOpen;
          newVisitButton.textContent = 'Nueva Consulta / Visita';
          return;
        }

        linked.hidden = true;
        empty.hidden = false;
        if (!activeList.length) {
          setFollowupBadge('Sin seguimiento', 'bg-light-surface-container text-light-on-surface-variant');
          document.getElementById('followup-existing-wrap').hidden = true;
        } else {
          setFollowupBadge(activeList.length + ' activo' + (activeList.length === 1 ? '' : 's'), 'bg-status-waiting-bg text-status-waiting-fg');
          document.getElementById('followup-existing-wrap').hidden = false;
          const currentVal = followupExistingSelect.value;
          followupExistingSelect.innerHTML = '<option value="">Sin seguimiento (visita independiente)</option>' + activeList.map(af => {
            const dueTxt = af.due ? (' · ' + fmtVisitIso(af.due)) : ' · Sin fecha';
            return '<option value="' + escHtml(af.id) + '">' + escHtml(af.title) + ' · ' + escHtml(af.vet || '') + escHtml(dueTxt) + '</option>';
          }).join('');
          followupExistingSelect.value = activeList.some(af => af.id === currentVal) ? currentVal : '';
        }
      }

      document.getElementById('followup-start-toggle').addEventListener('click', openFollowStartForm);
      document.getElementById('followup-start-cancel').addEventListener('click', closeFollowStartForm);
      document.getElementById('followup-new-btn').addEventListener('click', () => location.href = 'ConsultaVisita.html?mode=new&petId=' + encodeURIComponent(visit.petId) + '&from=consulta&backVisitId=' + encodeURIComponent(visit.id));

      followupStartForm.addEventListener('submit', (e) => {
        e.preventDefault();
        followupStartError.hidden = true;
        const title = followupTitleInput.value.trim();
        if (!title) {
          followupStartError.textContent = 'Indica el motivo del seguimiento.';
          followupStartError.hidden = false;
          followupTitleInput.focus();
          return;
        }
        const current = getVisitFollowup();
        if (current && current.status === 'En seguimiento') {
          followupStartError.textContent = 'Esta visita ya continúa un seguimiento activo.';
          followupStartError.hidden = false;
          return;
        }
        const duplicate = visitActiveFollowups(visit.petId).find(af => String(af.title || '').trim().toLowerCase() === title.toLowerCase());
        if (duplicate) {
          followupStartError.textContent = 'Ya existe un seguimiento activo con ese motivo. Selecciónalo para continuar en lugar de duplicarlo.';
          followupStartError.hidden = false;
          return;
        }
        const today = visitTodayIso();
        const due = followupDueInput.value || '';
        if (due && due < today) {
          followupStartError.textContent = 'La fecha prevista no puede estar en el pasado. Déjala vacía o elige una fecha futura.';
          followupStartError.hidden = false;
          followupDueInput.focus();
          return;
        }
        const newFollowup = {
          id: nextFollowupId(),
          petId: visit.petId,
          title: title,
          vet: followupVetSelect.value || visit.vet,
          start: today,
          due: due,
          notes: followupNotesInput.value.trim(),
          status: 'En seguimiento',
          events: [],
        };
        state.followups.push(newFollowup);
        visit.followupId = newFollowup.id;
        visit.createdFollowupId = newFollowup.id;
        saveState(state);
        closeFollowStartForm();
        renderFollowupCard();
        if (typeof window.showGlobalToast === 'function') window.showGlobalToast('Seguimiento clínico iniciado.');
      });

      document.getElementById('followup-link-existing-btn').addEventListener('click', () => {
        const id = followupExistingSelect.value;
        if (!id) {
          if (typeof window.showGlobalToast === 'function') window.showGlobalToast('Elige un seguimiento activo o deja la visita independiente.');
          return;
        }
        const target = visitActiveFollowups(visit.petId).find(af => af.id === id);
        if (!target) {
          renderFollowupCard();
          return;
        }
        visit.followupId = target.id;
        saveState(state);
        closeFollowStartForm();
        renderFollowupCard();
        if (typeof window.showGlobalToast === 'function') window.showGlobalToast('Visita vinculada al seguimiento existente.');
      });

      document.getElementById('followup-unlink-btn').addEventListener('click', () => {
        if (!visit.followupId) return;
        visit.followupId = null;
        saveState(state);
        closeFollowStartForm();
        renderFollowupCard();
        if (typeof window.showGlobalToast === 'function') window.showGlobalToast('Visita marcada como independiente. El seguimiento sigue activo.');
      });

      document.getElementById('followup-evolution-btn').addEventListener('click', () => {
        const f = getVisitFollowup();
        if (f && typeof showEvolution === 'function') showEvolution(f.id);
      });

      document.getElementById('followup-book-btn').addEventListener('click', () => {
        const f = getVisitFollowup();
        if (!f || f.status !== 'En seguimiento') return;
        if (typeof followBook === 'function') {
          saveState(state);
          followBook(f.id);
        }
      });

      document.getElementById('followup-discharge-btn').addEventListener('click', () => {
        const f = getVisitFollowup();
        if (f && f.status === 'En seguimiento') openFollowupCloseModal('Alta médica', f.id);
      });

      document.getElementById('followup-close-btn').addEventListener('click', () => {
        const f = getVisitFollowup();
        if (f && f.status === 'En seguimiento') openFollowupCloseModal('Cierre sin alta', f.id);
      });

      function openFollowupCloseModal(mode, id) {
        const f = state.followups.find(x => x.id === id);
        if (!f) return;
        followupCloseState = { id: id, mode: mode };
        const isDischarge = mode === 'Alta médica';
        document.getElementById('followup-close-title').textContent = isDischarge ? 'Dar de alta el seguimiento' : 'Cerrar seguimiento sin alta';
        document.getElementById('followup-close-text').textContent = isDischarge
          ? 'Vas a dar de alta «' + f.title + '». Se cerrará como Alta médica y dejará de estar activo.'
          : 'Vas a cerrar «' + f.title + '» sin alta médica. Indica el motivo para conservarlo en la evolución.';
        document.getElementById('followup-close-reason-wrap').hidden = isDischarge;
        document.getElementById('followup-close-reason').value = '';
        document.getElementById('followup-close-notes').value = '';
        document.getElementById('followup-close-error').hidden = true;
        document.getElementById('followup-close-confirm').textContent = isDischarge ? 'Confirmar alta' : 'Confirmar cierre';
        document.getElementById('followup-close-modal').hidden = false;
        document.getElementById('followup-close-cancel').focus();
      }

      function closeFollowupCloseModal() {
        document.getElementById('followup-close-modal').hidden = true;
        followupCloseState = { id: null, mode: 'Alta médica' };
      }

      document.getElementById('followup-close-x').addEventListener('click', closeFollowupCloseModal);
      document.getElementById('followup-close-cancel').addEventListener('click', closeFollowupCloseModal);
      document.getElementById('followup-close-modal').addEventListener('click', (e) => {
        if (e.target.id === 'followup-close-modal') closeFollowupCloseModal();
      });

      document.getElementById('followup-close-confirm').addEventListener('click', () => {
        const id = followupCloseState.id;
        const f = state.followups.find(x => x.id === id);
        if (!f) { closeFollowupCloseModal(); return; }
        let reason = followupCloseState.mode;
        if (reason !== 'Alta médica') {
          reason = document.getElementById('followup-close-reason').value.trim();
          if (!reason) {
            const err = document.getElementById('followup-close-error');
            err.textContent = 'Indica el motivo del cierre sin alta.';
            err.hidden = false;
            document.getElementById('followup-close-reason').focus();
            return;
          }
        }
        const notes = document.getElementById('followup-close-notes').value.trim();
        let closed = true;
        if (typeof closeFollowup === 'function') {
          closed = closeFollowup(id, reason, notes, followupCloseState.mode === 'Alta médica') !== false;
        } else {
          f.status = reason === 'Alta médica' ? 'Alta médica' : 'Cerrado sin alta';
          saveState(state);
        }
        if (!closed) {
          const err = document.getElementById('followup-close-error');
          err.textContent = 'No se pudo cerrar el seguimiento. Inténtalo de nuevo.';
          err.hidden = false;
          return;
        }
        closeFollowupCloseModal();
        renderFollowupCard();
        if (typeof window.showGlobalToast === 'function') window.showGlobalToast(reason === 'Alta médica' ? 'Seguimiento cerrado con alta médica.' : 'Seguimiento cerrado sin alta.');
      });

      // Al finalizar la visita (también al facturar o cobrar) se ofrece continuar por defecto o dar el alta con confirmación.
      function maybeOpenFollowupFinishPrompt() {
        const f = getVisitFollowup();
        if (!f || f.status !== 'En seguimiento' || f.petId !== visit.petId) return;
        followupFinishId = f.id;
        const nextInput = document.getElementById('followup-finish-next-date');
        nextInput.value = ''; // Never inherit an expired due date
        nextInput.min = visitTodayIso();
        document.getElementById('followup-finish-name').textContent = f.title;
        document.getElementById('followup-finish-meta').textContent = 'Responsable: ' + (f.vet || '—') + (f.due ? ' · Fecha prevista: ' + fmtVisitIso(f.due) : ' · Sin fecha prevista');
        document.getElementById('followup-finish-choice').hidden = false;
        document.getElementById('followup-finish-confirm').hidden = true;
        document.getElementById('followup-finish-confirm-notes').value = '';
        document.getElementById('followup-finish-modal').hidden = false;
      }

      function closeFollowupFinishModal() {
        document.getElementById('followup-finish-modal').hidden = true;
        followupFinishId = null;
      }

      function getFinishFollowup() {
        return followupFinishId ? (state.followups.find(f => f.id === followupFinishId) || null) : null;
      }

      document.getElementById('followup-finish-x').addEventListener('click', closeFollowupFinishModal);
      document.getElementById('followup-finish-later-btn').addEventListener('click', closeFollowupFinishModal);
      document.getElementById('followup-finish-modal').addEventListener('click', (e) => {
        if (e.target.id === 'followup-finish-modal') closeFollowupFinishModal();
      });

      document.getElementById('followup-finish-continue-btn').addEventListener('click', () => {
        const f = getFinishFollowup();
        if (!f) { closeFollowupFinishModal(); return; }
        const today = visitTodayIso();
        const nextDate = document.getElementById('followup-finish-next-date').value || '';
        if (nextDate && nextDate < today) {
          if (typeof window.showGlobalToast === 'function') window.showGlobalToast('La próxima revisión no puede estar en el pasado.');
          return;
        }
        if (nextDate) f.due = nextDate;
        else if (f.due && f.due < today) f.due = ''; // Do not carry an expired planned date forward
        saveState(state);
        closeFollowupFinishModal();
        renderFollowupCard();
        if (typeof window.showGlobalToast === 'function') {
          window.showGlobalToast('Seguimiento continúa' + (nextDate ? ' · próxima revisión ' + fmtVisitIso(nextDate) : '') + '.');
        }
      });

      document.getElementById('followup-finish-discharge-btn').addEventListener('click', () => {
        const f = getFinishFollowup();
        if (!f) return;
        document.getElementById('followup-finish-confirm-name').textContent = f.title;
        document.getElementById('followup-finish-choice').hidden = true;
        document.getElementById('followup-finish-confirm').hidden = false;
        document.getElementById('followup-finish-back-btn').focus();
      });

      document.getElementById('followup-finish-back-btn').addEventListener('click', () => {
        document.getElementById('followup-finish-choice').hidden = false;
        document.getElementById('followup-finish-confirm').hidden = true;
        document.getElementById('followup-finish-discharge-btn').focus();
      });

      document.getElementById('followup-finish-confirm-btn').addEventListener('click', () => {
        const f = getFinishFollowup();
        if (!f) { closeFollowupFinishModal(); return; }
        const notes = document.getElementById('followup-finish-confirm-notes').value.trim();
        let closed = true;
        if (typeof closeFollowup === 'function') {
          closed = closeFollowup(f.id, 'Alta médica', notes) !== false;
        } else {
          f.status = 'Alta médica';
          saveState(state);
        }
        if (!closed) return;
        closeFollowupFinishModal();
        renderFollowupCard();
        if (typeof window.showGlobalToast === 'function') window.showGlobalToast('Seguimiento cerrado con alta médica.');
      });

      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (!document.getElementById('followup-close-modal').hidden) {
          closeFollowupCloseModal();
          e.preventDefault();
        } else if (!document.getElementById('followup-finish-modal').hidden) {
          closeFollowupFinishModal();
          e.preventDefault();
        }
      });

      fillFollowupVetOptions(visit.vet);
      renderFollowupCard();

      function renderHospitalTab() {
        const panel = document.getElementById('panel-hospital');
        const tabBadge = document.getElementById('tab-hosp-badge');
        if (!panel) return;
        const activeInfo = getActiveHospitalStayForPet(visit.petId);
        const linkedStay = (state.hospitalStays || []).find(s => s.dischargeVisitId === visit.id) || null;
        const visitLocked = drafts.locked(visit);

        if (tabBadge) {
          if (activeInfo) {
            tabBadge.hidden = false;
            tabBadge.textContent = 'Activa';
            tabBadge.className = 'px-1.5 py-0.5 rounded-sm text-[10px] font-semibold ' + hospitalStayPillClass(activeInfo.stay.status);
          } else if (linkedStay) {
            tabBadge.hidden = false;
            tabBadge.textContent = linkedStay.status;
            tabBadge.className = 'px-1.5 py-0.5 rounded-sm text-[10px] font-semibold ' + hospitalStayPillClass(linkedStay.status);
          } else {
            tabBadge.hidden = true;
          }
        }

        if (activeInfo) {
          const stay = activeInfo.stay;
          const cage = activeInfo.cage;
          const pet = getPetById(visit.petId);
          const availCages = (state.hospitalCages || []).filter(c => c.status === 'Disponible' || c.id === stay.cageId);
          const suggestedDays = estimateHospitalStayDays(stay);
          const dailyRate = Number(stay.estimatedDailyRate) || getDefaultHospitalDailyRate(visit.clientId);

          panel.innerHTML = \`
            <div class="p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-start justify-between gap-gutter-md">
              <div class="space-y-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="px-2 py-0.5 rounded-sm text-label-sm font-semibold \${hospitalStayPillClass(stay.status)}">\${escHtml(stay.status)}</span>
                  <h2 class="font-headline text-title-md text-light-on-surface">Ingreso activo · \${escHtml(stay.id)}</h2>
                  <span class="font-mono text-label-md text-light-outline">Jaula \${escHtml(cage ? cage.code : '—')}</span>
                </div>
                <p class="text-body-sm text-light-on-surface-variant">Ingreso: <span class="font-mono">\${escHtml(stay.admittedAt)}</span> · \${escHtml(stay.vet)} · Tarifa: <strong class="font-mono">\${fmtEuro(dailyRate)}/día</strong></p>
                <p class="text-body-sm text-light-on-surface"><strong>Motivo:</strong> \${escHtml(stay.reason)}</p>
                \${stay.fluidRate ? '<p class="text-label-md text-light-on-surface-variant"><strong>Fluidoterapia:</strong> ' + escHtml(stay.fluidRate) + '</p>' : ''}
                \${stay.dietPlan ? '<p class="text-label-md text-light-on-surface-variant"><strong>Dieta:</strong> ' + escHtml(stay.dietPlan) + '</p>' : ''}
              </div>
              <a href="../hospitalizacion/Hospitalizacion.html?stayId=\${encodeURIComponent(stay.id)}" class="h-8 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1 shrink-0">
                <span class="material-symbols-outlined text-[16px]">local_hospital</span><span>Ver en Hospitalización</span>
              </a>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div>
                <label for="vh-status" class="block text-label-sm text-light-outline mb-1">Estado clínico en jaula</label>
                <select id="vh-status" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                  \${['Ingresado', 'Observación', 'Crítico', 'Alta pendiente'].map(st => '<option value="' + st + '" ' + (stay.status === st ? 'selected' : '') + '>' + st + '</option>').join('')}
                </select>
              </div>
              <div>
                <label for="vh-cage" class="block text-label-sm text-light-outline mb-1">Jaula asignada</label>
                <select id="vh-cage" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm font-mono">
                  \${availCages.map(c => '<option value="' + c.id + '" ' + (c.id === stay.cageId ? 'selected' : '') + '>' + escHtml(c.code + ' · ' + c.name) + '</option>').join('')}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              <!-- Pautas -->
              <div class="space-y-gutter-sm border border-light-outline-variant rounded-md p-gutter-md">
                <div class="flex items-center justify-between gap-2">
                  <h3 class="text-title-md text-light-on-surface">Pautas y cuidados</h3>
                  <button type="button" id="vh-toggle-tr" class="text-label-sm text-light-primary hover:underline">+ Añadir pauta</button>
                </div>
                <form id="vh-tr-form" hidden class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant space-y-1.5">
                  <div class="grid grid-cols-3 gap-1.5">
                    <input id="vh-tr-time" type="time" value="18:00" required class="h-8 px-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
                    <input id="vh-tr-label" type="text" required placeholder="Fármaco o cuidado" class="col-span-2 h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                  </div>
                  <div class="flex items-center gap-1.5">
                    <input id="vh-tr-dose" type="text" placeholder="Dosis / vía" class="flex-1 h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                    <button type="submit" class="h-8 px-2.5 rounded bg-light-primary text-light-on-primary text-label-sm">Añadir</button>
                  </div>
                </form>
                <div class="space-y-1.5">
                  \${(stay.treatments || []).length ? stay.treatments.map(t => \`<div class="p-gutter-sm rounded border border-light-outline-variant flex items-center justify-between gap-2 \${t.done ? 'bg-light-surface-container/60' : 'bg-light-surface-container-lowest'}">
                    <div class="min-w-0">
                      <p class="text-body-sm \${t.done ? 'line-through text-light-outline' : 'text-light-on-surface font-medium'} truncate"><span class="font-mono text-label-sm mr-1">\${escHtml(t.time)}</span>\${escHtml(t.label)}</p>
                      <p class="text-label-sm text-light-outline truncate">\${escHtml(t.dose)}\${t.done && t.doneAt ? ' · Adm. ' + escHtml(t.doneAt) : ''}</p>
                    </div>
                    <button type="button" data-vh-tr="\${t.id}" class="vh-tr-btn h-7 px-2 rounded border text-label-sm shrink-0 \${t.done ? 'border-light-outline-variant text-light-outline' : 'border-light-primary text-light-primary hover:bg-light-secondary-container/40'}">\${t.done ? 'Hecha' : 'Administrar'}</button>
                  </div>\`).join('') : '<p class="text-body-sm text-light-outline">Sin pautas programadas.</p>'}
                </div>
              </div>

              <!-- Constantes -->
              <div class="space-y-gutter-sm border border-light-outline-variant rounded-md p-gutter-md">
                <div class="flex items-center justify-between gap-2">
                  <h3 class="text-title-md text-light-on-surface">Constantes y evolución</h3>
                  <button type="button" id="vh-toggle-vital" class="text-label-sm text-light-primary hover:underline">+ Registrar</button>
                </div>
                <form id="vh-vital-form" hidden class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant space-y-1.5">
                  <div class="grid grid-cols-4 gap-1.5">
                    <input id="vh-v-temp" type="text" placeholder="Tª °C" class="h-8 px-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
                    <input id="vh-v-hr" type="text" placeholder="FC" class="h-8 px-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
                    <input id="vh-v-rr" type="text" placeholder="FR" class="h-8 px-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
                    <input id="vh-v-weight" type="text" placeholder="Peso kg" class="h-8 px-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
                  </div>
                  <div class="flex items-center gap-1.5">
                    <input id="vh-v-note" type="text" required placeholder="Evolución, apetito, diuresis..." class="flex-1 h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                    <button type="submit" class="h-8 px-2.5 rounded bg-light-primary text-light-on-primary text-label-sm">Guardar</button>
                  </div>
                </form>
                <div class="space-y-1.5">
                  \${(stay.vitalsLog || []).slice(0, 3).map(v => \`<div class="p-gutter-sm rounded bg-light-surface-container-low text-body-sm space-y-0.5">
                    <p class="font-mono text-label-sm text-light-outline">\${escHtml(v.time)} · Tª \${escHtml(v.temp || '—')}° · FC \${escHtml(v.hr || '—')} · FR \${escHtml(v.rr || '—')}\${v.weight ? ' · ' + escHtml(v.weight) + ' kg' : ''}</p>
                    <p class="text-light-on-surface">\${escHtml(v.note)}</p>
                  </div>\`).join('')}
                </div>
              </div>
            </div>

            <!-- Alta / Baja incorporada a esta consulta -->
            <div class="border-t border-light-outline-variant pt-gutter-lg space-y-gutter-md">
              \${visitLocked
                ? '<p class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-outline">Esta consulta ya está facturada y no admite cambios. Para dar el alta e imputarla, ábrela desde una consulta editable o desde el menú <strong>Hospitalización</strong>.</p>'
                : \`<div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div>
                      <h3 class="font-headline text-title-md text-light-on-surface">Finalizar estancia hospitalaria</h3>
                      <p class="text-body-sm text-light-outline">Da de baja la estancia, pasa la jaula a limpieza e incorpora el importe directamente en <strong>5. Conceptos y cobro</strong> de esta consulta.</p>
                    </div>
                    <button type="button" id="vh-open-discharge" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 shrink-0">
                      <span class="material-symbols-outlined text-[18px]">logout</span><span>Finalizar estancia e incorporar</span>
                    </button>
                  </div>
                  <form id="vh-discharge-form" hidden class="p-gutter-md rounded-md border border-light-primary/35 bg-light-secondary-container/15 space-y-gutter-md">
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                      <div>
                        <label for="vh-dis-type" class="block text-label-sm text-light-outline mb-1">Motivo de salida</label>
                        <select id="vh-dis-type" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                          <option value="Alta médica">Alta médica</option>
                          <option value="Alta voluntaria">Alta voluntaria</option>
                          <option value="Derivación">Derivación</option>
                          <option value="Fallecimiento">Fallecimiento</option>
                          <option value="Anulada">Anular ingreso erróneo (sin cargo)</option>
                        </select>
                      </div>
                      <div>
                        <label for="vh-dis-days" class="block text-label-sm text-light-outline mb-1">Días a imputar (0 = sin cargo)</label>
                        <input id="vh-dis-days" type="number" min="0" step="1" value="\${suggestedDays}" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm" />
                      </div>
                      <div>
                        <label for="vh-dis-rate" class="block text-label-sm text-light-outline mb-1">Tarifa diaria (€)</label>
                        <input id="vh-dis-rate" type="number" min="0" step="0.5" value="\${dailyRate.toFixed(2)}" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm" />
                      </div>
                    </div>
                    <div>
                      <label for="vh-dis-note" class="block text-label-sm text-light-outline mb-1">Observaciones de salida</label>
                      <input id="vh-dis-note" type="text" placeholder="Ej. Alta estable con medicación oral y revisión en 48 h..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                    </div>
                    <label class="flex items-center gap-2 text-body-sm text-light-on-surface">
                      <input id="vh-dis-summary" type="checkbox" checked class="rounded border-light-outline-variant" />
                      <span>Añadir resumen de estancia y pautas al tratamiento de esta consulta</span>
                    </label>
                    <div class="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
                      <p id="vh-dis-preview" class="text-body-sm text-light-on-surface-variant"></p>
                      <div class="flex items-center gap-gutter-sm">
                        <button type="button" id="vh-dis-cancel" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-lg">Cancelar</button>
                        <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Confirmar salida e incorporar</button>
                      </div>
                    </div>
                  </form>\`
              }
            </div>
          \`;

          document.getElementById('vh-status')?.addEventListener('change', (e) => {
            stay.status = e.target.value;
            saveState(state);
            renderHospitalTab();
          });
          document.getElementById('vh-cage')?.addEventListener('change', (e) => {
            const oldCage = state.hospitalCages.find(c => c.id === stay.cageId);
            const newCage = state.hospitalCages.find(c => c.id === e.target.value);
            if (!newCage || newCage.id === stay.cageId) return;
            if (oldCage) oldCage.status = 'Limpieza / Desinfección';
            stay.cageId = newCage.id;
            newCage.status = 'Ocupada';
            saveState(state);
            renderHospitalTab();
            window.showGlobalToast?.('Paciente trasladado a ' + newCage.code + '.');
          });
          document.getElementById('vh-toggle-tr')?.addEventListener('click', () => {
            const f = document.getElementById('vh-tr-form');
            f.hidden = !f.hidden;
            if (!f.hidden) document.getElementById('vh-tr-label').focus();
          });
          document.getElementById('vh-tr-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            stay.treatments = stay.treatments || [];
            stay.treatments.push({
              id: 'tr-' + Date.now(),
              time: document.getElementById('vh-tr-time').value || '18:00',
              label: document.getElementById('vh-tr-label').value.trim(),
              dose: document.getElementById('vh-tr-dose').value.trim() || 'Según pauta',
              route: '', done: false, doneBy: '', doneAt: '',
            });
            saveState(state);
            renderHospitalTab();
          });
          panel.querySelectorAll('.vh-tr-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              const t = (stay.treatments || []).find(x => x.id === btn.dataset.vhTr);
              if (!t) return;
              t.done = !t.done;
              t.doneAt = t.done ? new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : '';
              t.doneBy = t.done ? getActiveUserStaff().name : '';
              saveState(state);
              renderHospitalTab();
            });
          });
          document.getElementById('vh-toggle-vital')?.addEventListener('click', () => {
            const f = document.getElementById('vh-vital-form');
            f.hidden = !f.hidden;
            if (!f.hidden) document.getElementById('vh-v-temp').focus();
          });
          document.getElementById('vh-vital-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const wStr = document.getElementById('vh-v-weight').value.trim();
            const nowT = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
            stay.vitalsLog = stay.vitalsLog || [];
            stay.vitalsLog.unshift({
              time: nowT,
              temp: document.getElementById('vh-v-temp').value.trim(),
              hr: document.getElementById('vh-v-hr').value.trim(),
              rr: document.getElementById('vh-v-rr').value.trim(),
              weight: wStr,
              note: document.getElementById('vh-v-note').value.trim(),
              by: getActiveUserStaff().name,
            });
            if (wStr && pet) {
              const wn = parseFloat(wStr.replace(',', '.'));
              if (Number.isFinite(wn) && wn > 0) pet.weight = wn;
            }
            saveState(state);
            renderHospitalTab();
          });

          const disForm = document.getElementById('vh-discharge-form');
          const disType = document.getElementById('vh-dis-type');
          const disDays = document.getElementById('vh-dis-days');
          const disRate = document.getElementById('vh-dis-rate');
          const disPreview = document.getElementById('vh-dis-preview');
          function updateDisPreview() {
            if (!disPreview) return;
            const isVoid = disType.value === 'Anulada';
            disDays.disabled = isVoid;
            disRate.disabled = isVoid;
            if (isVoid) {
              disPreview.innerHTML = 'Se anulará el ingreso sin cargo y la jaula volverá a <strong>Disponible</strong>.';
              return;
            }
            const d = Math.max(0, Number(disDays.value) || 0);
            const r = Math.max(0, Number(disRate.value) || 0);
            disPreview.innerHTML = d > 0
              ? 'Se añadirá a <strong>5. Conceptos y cobro</strong>: <strong class="font-mono">' + d + ' × ' + fmtEuro(r) + ' = ' + fmtEuro(d * r) + '</strong>'
              : 'Se cerrará la estancia sin añadir cargo a Conceptos y cobro.';
          }
          document.getElementById('vh-open-discharge')?.addEventListener('click', () => {
            disForm.hidden = !disForm.hidden;
            updateDisPreview();
          });
          document.getElementById('vh-dis-cancel')?.addEventListener('click', () => { disForm.hidden = true; });
          disType?.addEventListener('change', updateDisPreview);
          disDays?.addEventListener('input', updateDisPreview);
          disRate?.addEventListener('input', updateDisPreview);
          disForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!drafts.fresh()) return;
            try {
              const res = dischargeHospitalStay(stay, {
                dischargeType: disType.value,
                days: Number(disDays.value) || 0,
                dailyRate: Number(disRate.value) || 0,
                targetMode: disType.value === 'Anulada' ? 'no_visit' : 'existing_visit',
                targetVisitId: visit.id,
                appendSummary: document.getElementById('vh-dis-summary').checked,
                note: document.getElementById('vh-dis-note').value,
              });
              loadVisitFields();
              syncVisitHeaderAndSide();
              renderConcepts();
              renderHospitalTab();
              window.showGlobalToast?.(res.stay.status === 'Anulada'
                ? 'Ingreso ' + res.stay.id + ' anulado sin cargo.'
                : res.stay.status + ' incorporada a esta consulta' + (res.stay.billedDays > 0 ? ' y añadida en Conceptos y cobro.' : '.'));
            } catch (err) {
              window.showGlobalToast?.(err.message || 'No se pudo completar el alta.');
            }
          });
          return;
        }

        const linkedCage = linkedStay ? (state.hospitalCages || []).find(c => c.id === linkedStay.cageId) : null;
        const availCages = (state.hospitalCages || []).filter(c => c.status === 'Disponible');
        const defaultRate = getDefaultHospitalDailyRate(visit.payerClientId || visit.clientId);

        panel.innerHTML = \`
          \${linkedStay ? \`<div class="p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low/50 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2 py-0.5 rounded-sm text-label-sm font-semibold \${hospitalStayPillClass(linkedStay.status)}">\${escHtml(linkedStay.status)}</span>
                <h2 class="font-headline text-title-md text-light-on-surface">Estancia incorporada · \${escHtml(linkedStay.id)}</h2>
              </div>
              <a href="../hospitalizacion/Hospitalizacion.html?stayId=\${encodeURIComponent(linkedStay.id)}" target="_blank" rel="noopener noreferrer" class="text-label-md text-light-primary hover:underline inline-flex items-center gap-1">
                <span>Ver registro en Hospitalización</span><span class="material-symbols-outlined text-[15px]">open_in_new</span>
              </a>
            </div>
            <p class="text-body-sm text-light-on-surface-variant">Jaula <strong class="font-mono text-light-on-surface">\${escHtml(linkedCage ? linkedCage.code : '—')}</strong> · Ingreso: <span class="font-mono">\${escHtml(linkedStay.admittedAt)}</span> · Baja: <span class="font-mono">\${escHtml(linkedStay.dischargedAt || '—')}</span></p>
            <p class="text-body-sm text-light-on-surface"><strong>Motivo:</strong> \${escHtml(linkedStay.reason)}\${linkedStay.billedDays > 0 ? ' · <strong class="font-mono">' + linkedStay.billedDays + (linkedStay.billedDays === 1 ? ' día' : ' días') + '</strong> imputados en Conceptos y cobro' : ' · Sin cargo adicional'}</p>
            \${linkedStay.dischargeNote ? '<p class="text-body-sm text-light-on-surface-variant"><strong>Observaciones:</strong> ' + escHtml(linkedStay.dischargeNote) + '</p>' : ''}
          </div>\` : '<p class="text-body-sm text-light-outline">Este paciente no tiene ningún ingreso hospitalario activo en este momento.</p>'}

          \${!visitLocked ? \`<form id="vh-admit-form" class="p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest space-y-gutter-md">
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-headline text-title-md text-light-on-surface">\${linkedStay ? 'Registrar nuevo ingreso en hospitalización' : 'Ingresar paciente en hospitalización'}</h3>
              <a href="../hospitalizacion/Hospitalizacion.html" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5"><span>Abrir mapa de jaulas</span><span aria-hidden="true" class="material-symbols-outlined text-[13px]">open_in_new</span></a>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <div>
                <label for="vh-adm-cage" class="block text-label-sm text-light-outline mb-1">Jaula disponible *</label>
                <select id="vh-adm-cage" required class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                  \${availCages.length ? availCages.map(c => '<option value="' + c.id + '">' + escHtml(c.code + ' · ' + c.name) + '</option>').join('') : '<option value="">Sin jaulas disponibles</option>'}
                </select>
              </div>
              <div>
                <label for="vh-adm-status" class="block text-label-sm text-light-outline mb-1">Nivel de vigilancia</label>
                <select id="vh-adm-status" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                  <option value="Ingresado">Ingresado</option>
                  <option value="Observación">Observación</option>
                  <option value="Crítico">Crítico</option>
                </select>
              </div>
              <div>
                <label for="vh-adm-rate" class="block text-label-sm text-light-outline mb-1">Tarifa diaria estimada (€)</label>
                <input id="vh-adm-rate" type="number" min="0" step="0.5" value="\${defaultRate.toFixed(2)}" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" />
              </div>
              <div class="sm:col-span-3">
                <label for="vh-adm-reason" class="block text-label-sm text-light-outline mb-1">Motivo del ingreso *</label>
                <input id="vh-adm-reason" type="text" required value="\${escHtml(visit.reason || visit.diagnosis || '')}" placeholder="Ej. Fluidoterapia 24 h, monitorización postquirúrgica..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
              </div>
              <div class="sm:col-span-3 md:col-span-1">
                <label for="vh-adm-fluid" class="block text-label-sm text-light-outline mb-1">Fluidoterapia / Vía</label>
                <input id="vh-adm-fluid" type="text" placeholder="Ej. Ringer Lactato 20 ml/h" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
              </div>
              <div class="sm:col-span-3 md:col-span-2">
                <label for="vh-adm-diet" class="block text-label-sm text-light-outline mb-1">Pauta de alimentación</label>
                <input id="vh-adm-diet" type="text" placeholder="Ej. Dieta digestiva blanda en pequeñas tomas" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
              </div>
            </div>
            <div class="flex justify-end">
              <button type="submit" \${availCages.length ? '' : 'disabled'} class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container disabled:opacity-45 inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">local_hospital</span><span>Confirmar ingreso</span>
              </button>
            </div>
          </form>\` : ''}
        \`;

        document.getElementById('vh-admit-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          try {
            const stay = createHospitalAdmission({
              petId: visit.petId,
              cageId: document.getElementById('vh-adm-cage').value,
              vet: visit.vet,
              status: document.getElementById('vh-adm-status').value,
              reason: document.getElementById('vh-adm-reason').value,
              fluidRate: document.getElementById('vh-adm-fluid').value,
              dietPlan: document.getElementById('vh-adm-diet').value,
              estimatedDailyRate: parseFloat(document.getElementById('vh-adm-rate').value),
              admissionVisitId: visit.id,
            });
            renderHospitalTab();
            window.showGlobalToast?.('Ingreso ' + stay.id + ' registrado en hospitalización.');
          } catch (err) {
            window.showGlobalToast?.(err.message || 'No se pudo registrar el ingreso.');
          }
        });
      }

      loadVisitFields();
      syncVisitHeaderAndSide();
      renderPrescriptions();
      renderTests();
      renderHospitalTab();
      renderConcepts();
      const initTabParam = new URLSearchParams(location.search).get('tab');
      if (initTabParam === 'billing' || initTabParam === 'hospital') {
        document.querySelector('[data-vtab="' + initTabParam + '"]')?.click();
      }
      }
    </script>
  </body>
</html>`;

writeScreen("screens/consulta-visita/ConsultaVisita.html", consultaHtml);

// ============================================================================
// 4. HISTORIAL CLÍNICO (Active parent: Mascotas)
// ============================================================================
const historialHtml = `${renderHead("Historial Clínico")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("mascotas")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin space-y-gutter-lg">
          <!-- Cabecera resumen del paciente -->
          <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl">
            <div class="flex flex-wrap items-start justify-between gap-gutter-lg">
              <div class="flex items-start gap-gutter-md min-w-0">
                <a id="hc-back-btn" href="../mascotas/Mascotas.html" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center gap-1.5 shrink-0">
                  <span class="material-symbols-outlined text-[18px]">arrow_back</span>
                  <span id="hc-back-label">Volver</span>
                </a>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <h1 id="hc-title" class="font-headline text-headline-lg text-light-on-surface">Historial clínico · Kira</h1>
                    <span id="hc-temp-badge" hidden class="px-2 py-0.5 rounded-sm text-label-sm"></span>
                    <span id="hc-ppp-badge" hidden class="px-2 py-0.5 rounded-sm text-label-sm bg-light-error-container text-light-on-error-container">PPP</span>
                    <span id="hc-work-badge" hidden class="px-2 py-0.5 rounded-sm text-label-sm bg-light-secondary-container text-light-on-secondary-container">Actividad prof.</span>
                    <span id="hc-exit-badge" hidden class="px-2 py-0.5 rounded-sm text-label-sm"></span>
                    <a id="hc-hosp-badge" hidden href="../hospitalizacion/Hospitalizacion.html" class="px-2 py-0.5 rounded-sm text-label-sm inline-flex items-center gap-1 hover:opacity-90 transition-opacity">
                      <span class="material-symbols-outlined text-[14px]">local_hospital</span>
                      <span id="hc-hosp-badge-text"></span>
                    </a>
                    <span id="hc-alert-pill" hidden class="px-2 py-0.5 rounded-sm text-label-sm bg-light-error-container text-light-on-error-container inline-flex items-center gap-1">
                      <span class="material-symbols-outlined text-[14px]">warning</span>
                      <span id="hc-alert-pill-text"></span>
                    </span>
                  </div>
                  <p id="hc-meta" class="text-body-sm text-light-on-surface-variant mt-1"></p>
                  <p id="hc-chip" class="text-label-md font-mono text-light-outline mt-0.5"></p>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-gutter-md">
                <a id="hc-owner-card" href="../clientes/Clientes.html" class="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary transition-colors block">
                  <p class="text-label-sm text-light-outline flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">group</span><span>Propietario</span></p>
                  <p id="hc-owner-name" class="text-title-md text-light-primary">—</p>
                  <p id="hc-owner-contact" class="text-label-sm font-mono text-light-on-surface-variant">—</p>
                </a>
                <button type="button" id="edit-pet-btn" aria-label="Editar datos de la mascota" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[18px]">pets</span>
                  <span>Mascota</span>
                </button>
              </div>
            </div>
          </section>

          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-gutter-xl items-start">
            <!-- Columna izquierda: 4 pestañas -->
            <section class="min-w-0 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
              <div role="tablist" class="flex flex-wrap border-b border-light-outline-variant px-gutter-lg pt-gutter-sm gap-gutter-md bg-light-surface-container-low/40">
                <button type="button" data-hctab="visitas" class="hctab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary text-label-lg">Visitas realizadas (<span id="hc-visits-count">0</span>)</button>
                <button type="button" data-hctab="vacunas" class="hctab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface text-label-lg">Vacunas y desparasitaciones</button>
                <button type="button" data-hctab="analiticas" class="hctab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface text-label-lg">Analíticas y pruebas</button>
                <button type="button" data-hctab="medicacion" class="hctab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface text-label-lg">Medicación actual</button>
              </div>

              <!-- Tab 1: Visitas -->
              <div id="hctab-visitas" class="hc-panel p-gutter-lg space-y-gutter-md">
                <section id="hc-follow" hidden class="rounded-md border border-light-outline-variant" aria-labelledby="hc-follow-title">
                  <div class="flex flex-wrap items-center justify-between gap-2 px-gutter-md py-2" style="min-height:50px">
                    <h2 id="hc-follow-title" class="text-label-lg text-light-on-surface"></h2>
                    <button id="hc-follow-previous" type="button" hidden aria-haspopup="dialog" aria-controls="hc-follow-history" class="h-8 px-3 rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-surface-container-low"></button>
                  </div>
                  <div id="hc-follow-list" class="divide-y divide-light-outline-variant"></div>
                  <dialog id="hc-follow-history" aria-labelledby="hc-history-title" class="rounded-md text-light-on-surface shadow-lg p-0" style="margin:auto;width:min(760px,92vw);max-height:88vh">
                    <div class="flex items-center justify-between gap-3 p-gutter-lg border-b border-light-outline-variant">
                      <h2 class="font-headline text-title-md" id="hc-history-title"></h2>
                      <form method="dialog"><button type="submit" autofocus class="h-9 px-4 rounded border border-light-outline-variant text-label-lg hover:bg-light-surface-container-low">Cerrar</button></form>
                    </div>
                    <div id="hc-previous-list" class="divide-y divide-light-outline-variant overflow-y-auto" style="max-height:calc(88vh - 90px)"></div>
                  </dialog>
                </section>
                <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <input id="hc-search" type="search" placeholder="Buscar motivo, diagnóstico o medicación..." class="h-9 w-64 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                    <select id="hc-type-filter" class="h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                      <option value="all">Todos los tipos</option>
                    </select>
                  </div>
                  <a id="hc-new-visit-btn" href="../consulta-visita/ConsultaVisita.html?mode=new&from=historial" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">stethoscope</span>
                    <span id="hc-new-visit-label">Nueva Consulta / Visita</span>
                  </a>
                </div>
                <div id="hc-visits-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded-md overflow-hidden"></div>
              </div>

              <!-- Tab 2: Vacunas -->
              <div id="hctab-vacunas" hidden class="hc-panel p-gutter-lg">
                <div id="hc-vaccines-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded-md overflow-hidden"></div>
              </div>

              <!-- Tab 3: Analíticas y pruebas -->
              <div id="hctab-analiticas" hidden class="hc-panel p-gutter-lg">
                <div id="hc-tests-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded-md overflow-hidden"></div>
              </div>

              <!-- Tab 4: Medicación actual -->
              <div id="hctab-medicacion" hidden class="hc-panel p-gutter-lg space-y-gutter-md">
                <div class="flex items-center justify-between">
                  <p class="text-body-sm text-light-outline">Tratamientos activos prescritos para el paciente.</p>
                  <button type="button" id="hc-open-rx-btn" class="h-8 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md inline-flex items-center gap-1">
                    <span class="material-symbols-outlined text-[16px]">add</span><span>Nueva prescripción</span>
                  </button>
                </div>
                <div id="hc-meds-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded-md overflow-hidden"></div>
              </div>
            </section>

            <!-- Columna derecha (340px): Alertas, Constantes y Citas -->
            <aside class="space-y-gutter-lg">
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-sm">
                <h2 class="font-headline text-title-md text-light-on-surface flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[18px] text-status-cancelled-fg">warning</span>
                  <span>Patologías, medicación y alertas</span>
                </h2>
                <div id="hc-alerts-card" class="space-y-gutter-xs text-body-sm"></div>
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-sm">
                <h2 class="font-headline text-title-md text-light-on-surface">Últimas constantes</h2>
                <div id="hc-vitals-card" class="grid grid-cols-2 gap-gutter-sm"></div>
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-sm">
                <div class="flex items-center justify-between">
                  <h2 class="font-headline text-title-md text-light-on-surface">Citas programadas</h2>
                  <a id="hc-new-cita-btn" href="../cita/Cita.html?mode=new" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5">
                    <span class="material-symbols-outlined text-[14px]">add</span><span>Nueva cita</span>
                  </a>
                </div>
                <div id="hc-upcoming-apts" class="space-y-gutter-xs"></div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Nueva prescripción desde Historial -->
    <div id="hc-rx-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" class="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 class="font-headline text-headline-md text-light-on-surface">Nueva prescripción</h2>
          <button type="button" id="close-hc-rx-btn" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="hc-rx-form" class="p-gutter-xl space-y-gutter-md">
          <div><label for="hcrx-med" class="block text-label-md mb-1">Medicamento *</label><input id="hcrx-med" type="text" required placeholder="Ej. Omeprazol 20 mg cápsulas" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
          <div class="grid grid-cols-3 gap-gutter-sm">
            <div><label for="hcrx-dose" class="block text-label-sm text-light-outline mb-1">Dosis *</label><input id="hcrx-dose" type="text" required placeholder="1 cápsula" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
            <div><label for="hcrx-freq" class="block text-label-sm text-light-outline mb-1">Frecuencia *</label><input id="hcrx-freq" type="text" required placeholder="cada 24 h" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
            <div><label for="hcrx-days" class="block text-label-sm text-light-outline mb-1">Duración *</label><input id="hcrx-days" type="text" required placeholder="10 días" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
          </div>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-hc-rx-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg">Guardar prescripción</button>
          </div>
        </form>
      </div>
    </div>

${renderPetModalHtml()}
${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
${typeRuntime(false)}
      initShell();
      initPreviewModal();

      const petId = urlParams.get('petId') || 'pet1';
      let pet = getPetById(petId) || state.pets[0];

      // Dynamic back button
      const from = urlParams.get('from');
      const backBtn = document.getElementById('hc-back-btn');
      const backLbl = document.getElementById('hc-back-label');
      const backMap = {
        agenda: ['../agenda-principal/AgendaPrincipal.html', 'Agenda'],
        clientes: ['../clientes/Clientes.html?clientId=' + pet.clientId, 'Clientes'],
        mascotas: ['../mascotas/Mascotas.html?petId=' + pet.id, 'Mascotas'],
        cita: ['../cita/Cita.html', 'Cita'],
        consulta: ['../consulta-visita/ConsultaVisita.html?petId=' + pet.id, 'Consulta / Visita'],
      };
      if (from && backMap[from]) {
        backBtn.href = backMap[from][0];
        backLbl.textContent = backMap[from][1];
      }

      const typeFilter = document.getElementById('hc-type-filter');
      const historicalIds = new Set(state.visits.filter(v=>v.petId===pet.id).map(v=>v.typeId));
      const archivedTypes = catalog.archived.filter(t=>historicalIds.has(t.id));
      [...catalog.types, ...archivedTypes].forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.id; opt.textContent = t.name + (t.deletedAt ? ' · eliminado' : t.active ? '' : ' · inactivo');
        typeFilter.appendChild(opt);
      });

      function renderAll() {
        pet = getPetById(pet.id) || state.pets[0];
        const owner = getClientById(pet.clientId);

        document.getElementById('hc-title').textContent = 'Historial clínico · ' + pet.name;
        const tempBadge = document.getElementById('hc-temp-badge');
        if (pet.temperament && pet.temperament !== '-') {
          tempBadge.textContent = pet.temperament;
          tempBadge.className = 'px-2 py-0.5 rounded-sm text-label-sm ' + temperamentBadgeClass(pet.temperament);
          tempBadge.hidden = false;
        } else tempBadge.hidden = true;
        document.getElementById('hc-ppp-badge').hidden = !pet.isPpp;
        document.getElementById('hc-work-badge').hidden = !pet.isWorkingDog;

        const exitBadge = document.getElementById('hc-exit-badge');
        if (pet.exitReason) {
          exitBadge.textContent = 'Baja: ' + pet.exitReason + (pet.exitDate ? ' (' + formatIsoDateEs(pet.exitDate) + ')' : '');
          exitBadge.className = 'px-2 py-0.5 rounded-sm text-label-sm ' + (pet.exitReason === 'Fallecido' ? 'bg-light-surface-container-highest text-light-on-surface-variant' : 'bg-status-waiting-bg text-status-waiting-fg');
          exitBadge.hidden = false;
        } else exitBadge.hidden = true;

        const hospBadge = document.getElementById('hc-hosp-badge');
        const hospInfo = getActiveHospitalStayForPet(pet.id);
        if (hospInfo) {
          hospBadge.href = '../hospitalizacion/Hospitalizacion.html?stayId=' + encodeURIComponent(hospInfo.stay.id);
          hospBadge.className = 'px-2 py-0.5 rounded-sm text-label-sm inline-flex items-center gap-1 hover:opacity-90 transition-opacity ' + hospitalStayPillClass(hospInfo.stay.status);
          document.getElementById('hc-hosp-badge-text').textContent = 'Hospitalizado' + (hospInfo.cage ? ' · ' + hospInfo.cage.code : '') + ' (' + hospInfo.stay.status + ')';
          hospBadge.hidden = false;
        } else hospBadge.hidden = true;

        const alertPill = document.getElementById('hc-alert-pill');
        if (pet.alerts) {
          document.getElementById('hc-alert-pill-text').textContent = pet.alerts.split('·')[0].trim();
          alertPill.hidden = false;
        } else alertPill.hidden = true;

        const metaParts = [
          pet.species,
          pet.breed,
          pet.sex + (pet.neutered ? ' est.' : ''),
          pet.coatColor || '',
          pet.dob + ' (' + pet.age + ')',
        ].filter(Boolean);
        document.getElementById('hc-meta').textContent = metaParts.join(' · ');
        document.getElementById('hc-chip').textContent = 'Microchip: ' + pet.chip + (pet.passport ? ' · Pasaporte: ' + pet.passport : '') + (pet.habitat ? ' · ' + pet.habitat : '');

        document.getElementById('hc-owner-card').href = '../clientes/Clientes.html?clientId=' + owner.id;
        document.getElementById('hc-owner-name').textContent = owner.name;
        document.getElementById('hc-owner-contact').textContent = owner.phone + ' · ' + owner.dni;

        document.getElementById('hc-new-visit-btn').href = '../consulta-visita/ConsultaVisita.html?mode=new&petId=' + pet.id + '&clientId=' + owner.id + '&from=historial';
        document.getElementById('hc-new-visit-label').textContent = 'Nueva Consulta / Visita (' + pet.name + ')';
        document.getElementById('hc-new-cita-btn').href = '../cita/Cita.html?mode=new&petId=' + pet.id + '&clientId=' + owner.id;

        // Alerts, diet & notes card
        const alertsEl = document.getElementById('hc-alerts-card');
        if (pet.alerts || pet.diet || pet.behaviorNote) {
          alertsEl.innerHTML =
            (pet.alerts ? '<div class="p-gutter-sm rounded bg-light-error-container text-light-on-error-container">' + escHtml(pet.alerts) + '</div>' : '') +
            (pet.diet ? '<div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface"><span class="text-label-sm text-light-outline block">Dieta actual</span>' + escHtml(pet.diet) + '</div>' : '') +
            (pet.behaviorNote ? '<div class="p-gutter-sm rounded bg-status-waiting-bg text-status-waiting-fg">' + escHtml(pet.behaviorNote) + '</div>' : '');
        } else {
          alertsEl.innerHTML = '<p class="text-light-outline">Sin patologías, medicación ni alertas registradas.</p>';
        }

        // Latest vitals (synced with pet weight & latest visit)
        const petVisits = state.visits.filter(v => v.petId === pet.id);
        const latestV = petVisits[0];
        document.getElementById('hc-vitals-card').innerHTML = \`
          <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Peso</p><p class="font-mono text-title-md">\${String(pet.weight).replace('.', ',')} kg</p></div>
          <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Temperatura</p><p class="font-mono text-title-md">\${escHtml(latestV?.temp || '38,5')} °C</p></div>
          <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Frec. cardíaca</p><p class="font-mono text-title-md">\${escHtml(latestV?.hr || '98')} lpm</p></div>
          <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Frec. resp.</p><p class="font-mono text-title-md">\${escHtml(latestV?.rr || '22')} rpm</p></div>
        \`;

        // Scheduled appointments
        const apts = state.appointments.filter(a => a.petId === pet.id && !['Finalizada','Cancelada','Inasistencia'].includes(a.status) && a.date >= followToday());
        const box = document.getElementById('hc-follow');
        const active = activeFollowups(pet.id);
        const previous = state.followups.filter(f => f.petId === pet.id && f.status !== 'En seguimiento');
        box.hidden = !active.length && !previous.length;
        document.getElementById('hc-follow-title').textContent = 'Seguimientos clínicos · ' + active.length + ' en curso';
        const history = document.getElementById('hc-follow-history');
        const button = document.getElementById('hc-follow-previous');
        button.hidden = !previous.length;
        button.textContent = 'Ver seguimientos anteriores (' + previous.length + ')';
        button.onclick = () => {
          document.getElementById('hc-history-title').textContent = 'Seguimientos anteriores · ' + pet.name;
          const list = document.getElementById('hc-previous-list');
          const ordered = previous.map(f => {
            const event = f.events?.findLast(e => /alta|cierre|cerrad/i.test(e.type || e.kind || e.event || e.label || ''));
            const end = f.closedAt || followEventWhen(event);
            return { f, end, date: end || f.start || '' };
          }).sort((a,b) => b.date.localeCompare(a.date));
          list.replaceChildren(...ordered.map(({f,end}) => followRow(f,end)));
          history.showModal();
          list.scrollTop = 0;
        };
        document.getElementById('hc-follow-list').replaceChildren(...active.map(f => followRow(f)));
        function followRow(f, end) {
          const live = f.status === 'En seguimiento';
          const row = document.createElement('div');
          row.className = 'flex flex-wrap items-center gap-2 p-gutter-md text-body-sm';
          const label = document.createElement('div');
          label.style.cssText = 'flex:1 1 200px;overflow-wrap:anywhere';
          const title = document.createElement('strong');
          title.textContent = f.title;
          const meta = document.createElement('p');
          meta.className = 'text-label-md text-light-on-surface-variant';
          const dates = live ? [followSituation(f), f.due && followFmtDate(f.due)]
            : ['Inicio: ' + followFmtDate(f.start), 'Cierre: ' + followFmtDate(end)];
          meta.textContent = [f.vet, f.status, ...dates].filter(Boolean).join(' · ');
          label.append(title, meta);
          row.append(label);
          const action = (text, fn) => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'h-8 px-2 rounded border border-light-outline-variant text-label-md text-light-primary';
            b.textContent = text;
            b.onclick = () => { if (history.open) history.close(); fn(); };
            row.append(b);
          };
          action('Ver evolución', () => showEvolution(f.id));
          if (live) action('Continuar', () => location.href = '../consulta-visita/ConsultaVisita.html?mode=new&petId=' + encodeURIComponent(pet.id) + '&followupId=' + encodeURIComponent(f.id) + '&from=historial');
          action(live ? 'Cerrar seguimiento' : 'Reabrir', () => followManage(f.id));
          return row;
        }
        document.getElementById('hc-upcoming-apts').innerHTML = apts.length
          ? apts.map(a => \`<a href="../cita/Cita.html?appointmentId=\${a.id}" class="block p-gutter-sm rounded border border-light-outline-variant hover:border-light-primary transition-colors">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-label-md text-light-on-surface">\${escHtml(a.date)} · \${escHtml(a.time)}</span>
                <span class="px-1.5 py-0.5 rounded-sm text-[11px] font-semibold \${badgeClassFor(a.status)}">\${escHtml(a.status)}</span>
              </div>
              <p class="text-body-sm text-light-on-surface-variant truncate mt-0.5">\${escHtml(a.reason)}</p>
            </a>\`).join('')
          : '<p class="text-body-sm text-light-outline">Sin citas programadas.</p>';

        renderVisits();
        renderVaccines();
        renderTests();
        renderMeds();
      }

      function renderVisits() {
        const q = document.getElementById('hc-search').value.trim().toLowerCase();
        const tf = typeFilter.value;
        const rows = state.visits
          .filter(v => v.petId === pet.id)
          .filter(v => tf === 'all' || v.typeId === tf)
          .filter(v => !q || (v.reason + ' ' + v.diagnosis + ' ' + (v.rxText || '')).toLowerCase().includes(q));
        document.getElementById('hc-visits-count').textContent = String(rows.length);
        const list = document.getElementById('hc-visits-list');
        if (!rows.length) {
          list.innerHTML = '<div class="p-gutter-lg text-body-sm text-light-outline">Sin visitas registradas con los filtros actuales.</div>';
          return;
        }
        list.innerHTML = rows.map(v => \`<a href="../consulta-visita/ConsultaVisita.html?visitId=\${v.id}&petId=\${pet.id}&from=historial" class="block p-gutter-md hover:bg-light-surface-container-low/70 transition-colors space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-gutter-sm">
              <span class="font-mono text-label-md text-light-primary">\${escHtml(v.date)} · \${escHtml(v.time)}</span>
              <span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-scheduled-bg text-status-scheduled-fg">\${escHtml(v.type)}</span>
              <span class="text-label-sm text-light-outline">\${escHtml(v.vet)}</span>
            </div>
            <span class="px-2 py-0.5 rounded-sm text-label-sm font-mono \${badgeClassFor(v.billingStatus)}">\${escHtml(drafts.docFor(v)?drafts.stateOf(drafts.docFor(v)):v.billingStatus==='Sin cargo'?'Sin cargo':v.billingStatus==='Borrador'?'Borrador':'Sin documento')} · \${fmtEuro(v.total || 0)}</span>
          </div>
          <p class="text-body-sm text-light-on-surface"><strong>Motivo:</strong> \${escHtml(v.reason)}</p>
          \${v.diagnosis ? '<p class="text-body-sm text-light-on-surface-variant"><strong>Diagnóstico:</strong> ' + escHtml(v.diagnosis) + '</p>' : ''}
        </a>\`).join('');
      }

      function renderVaccines() {
        const rows = state.vaccines.filter(x => x.petId === pet.id);
        const list = document.getElementById('hc-vaccines-list');
        list.innerHTML = rows.length
          ? rows.map(v => \`<div class="px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-2 text-body-sm">
              <div><p class="text-title-md text-light-on-surface">\${escHtml(v.name)}</p><p class="text-label-sm text-light-outline">Lote \${escHtml(v.batch)} · \${escHtml(v.vet)}</p></div>
              <div class="flex items-center gap-gutter-md">
                <div class="text-right font-mono text-label-sm"><p>Aplicada: \${escHtml(v.date)}</p><p class="text-light-outline">Próxima: \${escHtml(v.next)}</p></div>
                <span class="px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(v.status)}">\${escHtml(v.status)}</span>
              </div>
            </div>\`).join('')
          : '<div class="p-gutter-lg text-body-sm text-light-outline">Sin registros vacunales para este paciente.</div>';
      }

      function renderTests() {
        const allTests = state.visits.filter(v => v.petId === pet.id).flatMap(v => v.tests || []);
        const list = document.getElementById('hc-tests-list');
        list.innerHTML = allTests.length
          ? allTests.map((t, idx) => \`<div class="px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-2 text-body-sm">
              <div class="min-w-0">
                <p class="text-title-md text-light-on-surface">\${escHtml(t.name)}</p>
                <p class="text-label-sm text-light-outline">\${escHtml(t.kind)} · \${escHtml(t.date)}</p>
                <p class="text-body-sm text-light-on-surface-variant">\${escHtml(t.summary || '')}</p>
              </div>
              <div class="flex items-center gap-gutter-sm">
                <span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-confirmed-bg text-status-confirmed-fg">\${escHtml(t.status)}</span>
                <button type="button" data-hc-test="\${idx}" class="h-8 px-gutter-md rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-surface-container-low">Ver informe</button>
              </div>
            </div>\`).join('')
          : '<div class="p-gutter-lg text-body-sm text-light-outline">Sin pruebas ni analíticas registradas.</div>';
        list.querySelectorAll('[data-hc-test]').forEach(btn => {
          btn.addEventListener('click', () => {
            const t = allTests[Number(btn.dataset.hcTest)];
            openPreviewModal({
              title: t.name,
              subtitle: state.clinic.name + ' · ' + t.kind + ' · ' + t.date,
              html: '<div class="p-gutter-lg border border-light-outline-variant rounded space-y-2"><p class="text-label-sm uppercase text-light-outline">Informe clínico</p><p class="text-body-md">' + escHtml(t.summary || 'Informe disponible sin incidencias.') + '</p></div>',
            });
          });
        });
      }

      function renderMeds() {
        const latestV = state.visits.find(v => v.petId === pet.id);
        const meds = (latestV && latestV.prescriptions) ? latestV.prescriptions : [];
        const list = document.getElementById('hc-meds-list');
        list.innerHTML = meds.length
          ? meds.map((rx, idx) => \`<div class="px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-2 text-body-sm">
              <div>
                <p class="text-title-md text-light-on-surface">\${escHtml(rx.med)}</p>
                <p class="text-label-sm text-light-outline">\${escHtml(rx.dose)} \${escHtml(rx.freq)} · \${escHtml(rx.days)} (\${escHtml(rx.route || 'Vía oral')})</p>
              </div>
              <div class="flex items-center gap-gutter-xs">
                <button type="button" data-hcrx-issue="\${idx}" class="h-7 px-2.5 rounded border border-light-outline-variant text-label-sm \${rx.issued ? 'bg-status-confirmed-bg text-status-confirmed-fg border-transparent' : 'text-light-primary hover:bg-light-surface-container-low'}">\${rx.issued ? 'Receta emitida' : 'Emitir receta'}</button>
                <button type="button" data-hcrx-del="\${idx}" class="w-7 h-7 rounded border border-light-outline-variant text-light-outline hover:text-status-cancelled-fg flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">delete</span></button>
              </div>
            </div>\`).join('')
          : '<div class="p-gutter-lg text-body-sm text-light-outline">Sin medicación activa prescrita.</div>';

        list.querySelectorAll('[data-hcrx-issue]').forEach(btn => {
          btn.addEventListener('click', () => {
            const rx = meds[Number(btn.dataset.hcrxIssue)];
            rx.issued = true; saveState(state); renderMeds();
            const owner = getClientById(pet.clientId);
            openPreviewModal({
              title: 'Receta veterinaria',
              subtitle: state.clinic.name + ' · ' + state.clinic.address,
              html: \`<div class="p-gutter-lg border border-light-outline-variant rounded space-y-2">
                <p class="text-label-sm text-light-outline">Paciente: <strong>\${escHtml(pet.name)}</strong> · Propietario: <strong>\${escHtml(owner.name)}</strong></p>
                <p class="text-headline-md font-headline">\${escHtml(rx.med)}</p>
                <p class="text-body-md">Pauta: <strong>\${escHtml(rx.dose)} \${escHtml(rx.freq)}</strong> durante <strong>\${escHtml(rx.days)}</strong>.</p>
              </div>\`,
            });
          });
        });
        list.querySelectorAll('[data-hcrx-del]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (!confirm('¿Eliminar esta prescripción de la medicación actual?')) return;
            meds.splice(Number(btn.dataset.hcrxDel), 1);
            saveState(state); renderMeds();
          });
        });
      }

      // Tabs
      document.querySelectorAll('.hctab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const t = btn.dataset.hctab;
          document.querySelectorAll('.hctab-btn').forEach(b => {
            const on = b === btn;
            b.className = on
              ? 'hctab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary text-label-lg'
              : 'hctab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface text-label-lg';
          });
          document.querySelectorAll('.hc-panel').forEach(p => { p.hidden = p.id !== 'hctab-' + t; });
        });
      });

      document.getElementById('hc-search').addEventListener('input', renderVisits);
      typeFilter.addEventListener('change', renderVisits);
      document.getElementById('edit-pet-btn').addEventListener('click', () => {
        openUnifiedPetModal({ petId: pet.id, onSaved: () => renderAll() });
      });

      document.getElementById('hc-open-rx-btn').addEventListener('click', () => { document.getElementById('hc-rx-modal').hidden = false; });
      const closeHcRx = () => { document.getElementById('hc-rx-modal').hidden = true; };
      document.getElementById('close-hc-rx-btn').addEventListener('click', closeHcRx);
      document.getElementById('cancel-hc-rx-btn').addEventListener('click', closeHcRx);
      document.getElementById('hc-rx-form').addEventListener('submit', (e) => {
        e.preventDefault();
        let latestV = state.visits.find(v => v.petId === pet.id);
        if (!latestV) {
          latestV = { id: nextClinicalId('visits','V-' + getTodayIso().slice(0, 4) + '-',413), petId: pet.id, clientId: pet.clientId, date: getTodayEsShort(), time: getNowTimeHHMM(), ...catalog.fields(), vet: '', reason: 'Prescripción directa', prescriptions: [], tests: [], concepts: [], billingStatus: 'Cobrada', total: 0 };
          state.visits.unshift(latestV);
        }
        if (!latestV.prescriptions) latestV.prescriptions = [];
        latestV.prescriptions.unshift({
          id: 'rx-' + Date.now(),
          med: document.getElementById('hcrx-med').value.trim(),
          dose: document.getElementById('hcrx-dose').value.trim(),
          freq: document.getElementById('hcrx-freq').value.trim(),
          days: document.getElementById('hcrx-days').value.trim(),
          route: 'Vía oral',
          issued: false,
        });
        saveState(state);
        renderMeds();
        e.target.reset();
        closeHcRx();
      });

      renderAll();
    </script>
  </body>
</html>`;

writeScreen("screens/historial-clinico/HistorialClinico.html", historialHtml);
