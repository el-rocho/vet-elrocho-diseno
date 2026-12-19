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
// 15. EQUIPO · PERSONAL (380px detail panel · xl:grid compact · feeds all staff selects)
// ============================================================================
const equipoPersonalHtml = `${renderHead("Equipo · Personal")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("personal")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div class="space-y-0.5">
                  <div class="flex items-center gap-gutter-sm flex-wrap">
                    <h1 class="font-headline text-headline-lg text-light-on-surface">Equipo · Personal</h1>
                    <span id="staff-summary-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-md font-mono">0 activos</span>
                  </div>
                  <p class="text-body-sm text-light-outline">El personal activo configurado aquí alimenta automáticamente los selectores de Agenda, Citas, Consultas, Hospitalización, Tareas y Caja.</p>
                </div>
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <input id="staff-search-input" type="search" placeholder="Buscar nombre, puesto, colegiado..." class="h-9 w-56 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                  <select id="staff-status-filter" aria-label="Filtrar por estado" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface">
                    <option value="active">Solo activos</option>
                    <option value="all">Todos</option>
                    <option value="inactive">Inactivos / baja</option>
                  </select>
                  <button type="button" id="new-staff-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">person_add</span>
                    <span>Nuevo empleado</span>
                  </button>
                </div>
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div id="staff-category-tabs" class="flex flex-wrap gap-gutter-md px-gutter-lg pt-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/40"></div>
                <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.45fr)_152px_136px_108px_82px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                  <span>Empleado</span>
                  <span>Categoría y puesto</span>
                  <span>Sala / Colegiado</span>
                  <span>Agenda</span>
                  <span class="text-right">Estado</span>
                </div>
                <div id="staff-list" class="divide-y divide-light-outline-variant"></div>
              </div>
            </section>

            <!-- Panel derecho (380px): Ficha del empleado y acciones -->
            <aside id="staff-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Nuevo / Editar empleado -->
    <div id="staff-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="staff-modal-title" class="w-full max-w-2xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between shrink-0">
          <h2 id="staff-modal-title" class="font-headline text-headline-md text-light-on-surface">Nuevo empleado</h2>
          <button type="button" id="close-staff-modal-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="staff-form" class="flex-1 min-h-0 flex flex-col">
          <input type="hidden" id="sm-id" />
          <div class="p-gutter-xl overflow-y-auto flex-1 space-y-gutter-md">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div>
                <label for="sm-name" class="block text-label-md text-light-on-surface mb-1">Nombre completo <span class="text-status-urgent-fg">*</span></label>
                <input id="sm-name" type="text" required placeholder="Ej. Dra. Sofía Morales" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
              </div>
              <div>
                <label for="sm-category" class="block text-label-md text-light-on-surface mb-1">Categoría profesional <span class="text-status-urgent-fg">*</span></label>
                <select id="sm-category" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                  <option value="Veterinario">Veterinario</option>
                  <option value="ATV / Auxiliar">ATV / Auxiliar</option>
                  <option value="Recepción / Administración">Recepción / Administración</option>
                  <option value="Peluquería">Peluquería</option>
                  <option value="Dirección / Otro">Dirección / Otro</option>
                </select>
              </div>
              <div>
                <label for="sm-role" class="block text-label-md text-light-on-surface mb-1">Especialidad / Puesto <span class="text-status-urgent-fg">*</span></label>
                <input id="sm-role" type="text" required placeholder="Ej. Dermatología, Cirugía, Recepción..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
              </div>
              <div>
                <label for="sm-col" class="block text-label-md text-light-on-surface mb-1">Nº Colegiado <span class="text-label-sm font-normal text-light-outline">(recetas y actos clínicos)</span></label>
                <input id="sm-col" type="text" placeholder="Ej. Col. 28/5120" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
              </div>
              <div>
                <label for="sm-room" class="block text-label-md text-light-on-surface mb-1">Sala / Puesto habitual</label>
                <select id="sm-room" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                  <option value="Consulta 1">Consulta 1</option>
                  <option value="Consulta 2">Consulta 2</option>
                  <option value="Quirófano">Quirófano</option>
                  <option value="Sala de Curas">Sala de Curas</option>
                  <option value="Hospitalización">Hospitalización</option>
                  <option value="Recepción">Recepción</option>
                  <option value="Peluquería">Peluquería</option>
                  <option value="Sin asignar">Sin asignar</option>
                </select>
              </div>
              <div>
                <label for="sm-dni" class="block text-label-md text-light-on-surface mb-1">DNI / NIE</label>
                <input id="sm-dni" type="text" placeholder="Ej. 51203948L" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
              </div>
              <div>
                <label for="sm-phone" class="block text-label-md text-light-on-surface mb-1">Teléfono</label>
                <input id="sm-phone" type="tel" placeholder="Ej. 620 112 340" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
              </div>
              <div>
                <label for="sm-email" class="block text-label-md text-light-on-surface mb-1">Correo electrónico</label>
                <input id="sm-email" type="email" placeholder="nombre@vetelrocho.es" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
              </div>
              <div>
                <label for="sm-contract" class="block text-label-md text-light-on-surface mb-1">Jornada / Contrato</label>
                <select id="sm-contract" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                  <option value="Jornada completa">Jornada completa</option>
                  <option value="Media jornada">Media jornada</option>
                  <option value="Guardias / Colaborador">Guardias / Colaborador</option>
                </select>
              </div>
              <div>
                <label for="sm-hire-date" class="block text-label-md text-light-on-surface mb-1">Fecha de incorporación</label>
                <input id="sm-hire-date" type="date" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
              </div>
            </div>

            <div class="space-y-gutter-xs pt-gutter-xs border-t border-light-outline-variant">
              <label for="sm-agenda" class="flex items-start gap-2.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
                <input id="sm-agenda" type="checkbox" checked class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                <span>
                  <span class="block text-body-sm font-medium text-light-on-surface">Disponible en agenda y actos clínicos</span>
                  <span class="block text-[11px] leading-[15px] font-normal text-light-outline">Aparece en los selectores de profesional de Agenda, Citas, Consulta / Visita y Tareas en lote.</span>
                </span>
              </label>
              <label for="sm-active" class="flex items-start gap-2.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
                <input id="sm-active" type="checkbox" checked class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                <span>
                  <span class="block text-body-sm font-medium text-light-on-surface">Empleado activo en la clínica</span>
                  <span class="block text-[11px] leading-[15px] font-normal text-light-outline">Si se desmarca, deja de ofrecerse en nuevos formularios pero se conserva todo su histórico.</span>
                </span>
              </label>
            </div>

            <div>
              <label for="sm-notes" class="block text-label-md text-light-on-surface mb-1">Notas internas</label>
              <textarea id="sm-notes" rows="2" placeholder="Especialidades, guardias, observaciones..." class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>
            </div>
            <p id="sm-error" hidden class="text-label-sm text-status-urgent-fg"></p>
          </div>

          <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/40 flex justify-end gap-gutter-sm shrink-0">
            <button type="button" id="cancel-staff-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar empleado</button>
          </div>
        </form>
      </div>
    </div>

    <script>
${renderCoreRuntimeJs()}
      initShell();

      let activeCategory = 'all';
      let selectedStaffId = (state.staff && state.staff[0] ? state.staff[0].id : null);

      const CATEGORY_TABS = [
        { key: 'all', label: 'Todos' },
        { key: 'Veterinario', label: 'Veterinarios' },
        { key: 'ATV / Auxiliar', label: 'ATV / Auxiliares' },
        { key: 'Recepción / Administración', label: 'Recepción / Admin.' },
        { key: 'other', label: 'Otros' },
      ];

      function categoryBadgeClass(cat) {
        if (cat === 'Veterinario') return 'bg-light-secondary-container text-light-on-secondary-container';
        if (cat === 'ATV / Auxiliar') return 'bg-status-consulting-bg text-status-consulting-fg';
        if (cat === 'Recepción / Administración') return 'bg-status-waiting-bg text-status-waiting-fg';
        return 'bg-light-surface-container text-light-on-surface-variant';
      }

      function matchesCategory(st, catKey) {
        if (catKey === 'all') return true;
        if (catKey === 'other') return !['Veterinario', 'ATV / Auxiliar', 'Recepción / Administración'].includes(st.category);
        return st.category === catKey;
      }

      function getStaffActivityCounts(st) {
        const aptsToday = (state.appointments || []).filter(a => a.vet === st.name && a.date === '2026-12-17' && a.status !== 'Cancelada').length;
        const pendingTasks = (state.tasks || []).filter(t => (t.staffId === st.id || t.staffName === st.name) && t.status !== 'Completada').length;
        const activeStays = (state.hospitalStays || []).filter(s => s.vet === st.name && s.status !== 'Alta médica').length;
        const totalHistory = (state.appointments || []).filter(a => a.vet === st.name).length
          + (state.visits || []).filter(v => v.vet === st.name).length
          + (state.tasks || []).filter(t => t.staffId === st.id || t.staffName === st.name).length
          + (state.hospitalStays || []).filter(s => s.vet === st.name).length
          + (state.cashClosings || []).filter(c => c.closedBy === st.name).length;
        return { aptsToday, pendingTasks, activeStays, totalHistory };
      }

      function renderCategoryTabs() {
        const all = state.staff || [];
        const statusFilter = document.getElementById('staff-status-filter').value;
        const base = all.filter(s => statusFilter === 'all' ? true : (statusFilter === 'active' ? s.active !== false : s.active === false));
        const bar = document.getElementById('staff-category-tabs');
        bar.innerHTML = CATEGORY_TABS.map(tab => {
          const count = base.filter(s => matchesCategory(s, tab.key)).length;
          const on = activeCategory === tab.key;
          return \`<button type="button" data-scat="\${escHtml(tab.key)}" class="staff-cat-btn pb-2.5 border-b-2 text-label-lg inline-flex items-center gap-1.5 \${on ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'}">
            <span>\${escHtml(tab.label)}</span>
            <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-outline font-mono text-[11px]">\${count}</span>
          </button>\`;
        }).join('');
        bar.querySelectorAll('.staff-cat-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            activeCategory = btn.dataset.scat;
            renderAll();
          });
        });
      }

      function renderStaffList() {
        const all = state.staff || [];
        const activeCount = all.filter(s => s.active !== false).length;
        const inactiveCount = all.length - activeCount;
        document.getElementById('staff-summary-count').textContent = activeCount + (activeCount === 1 ? ' activo' : ' activos') + (inactiveCount ? ' · ' + inactiveCount + (inactiveCount === 1 ? ' baja' : ' bajas') : '');

        const q = document.getElementById('staff-search-input').value.trim().toLowerCase();
        const statusFilter = document.getElementById('staff-status-filter').value;
        const activeUser = getActiveUserStaff();

        const filtered = all.filter(s => {
          if (statusFilter === 'active' && s.active === false) return false;
          if (statusFilter === 'inactive' && s.active !== false) return false;
          if (!matchesCategory(s, activeCategory)) return false;
          if (!q) return true;
          return [s.name, s.role, s.category, s.collegiateNumber, s.room, s.email, s.phone, s.dni]
            .some(v => String(v || '').toLowerCase().includes(q));
        });

        if (filtered.length && !filtered.some(s => s.id === selectedStaffId)) {
          selectedStaffId = filtered[0].id;
        }

        const listEl = document.getElementById('staff-list');
        if (!filtered.length) {
          listEl.innerHTML = '<div class="p-gutter-xl text-center text-body-sm text-light-outline">No hay empleados que coincidan con este filtro.</div>';
          return;
        }

        listEl.innerHTML = filtered.map(s => {
          const sel = s.id === selectedStaffId;
          const isCurrent = s.id === activeUser.id;
          const isActive = s.active !== false;
          return \`<button type="button" data-staff-id="\${escHtml(s.id)}" class="staff-row-btn w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.45fr)_152px_136px_108px_82px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low/60'} \${isActive ? '' : 'opacity-65'}">
            <div class="flex items-center gap-gutter-sm min-w-0">
              <div class="w-8 h-8 rounded-full \${isCurrent ? 'bg-light-primary text-light-on-primary' : 'bg-light-secondary-container text-light-on-secondary-container'} flex items-center justify-center text-label-md font-semibold shrink-0">\${escHtml(getStaffInitials(s.name))}</div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 min-w-0">
                  <p class="text-body-md font-medium text-light-on-surface truncate">\${escHtml(s.name)}</p>
                  \${isCurrent ? '<span class="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-[10px] font-semibold shrink-0">Sesión</span>' : ''}
                </div>
                <p class="text-label-sm text-light-outline truncate">\${escHtml(s.email || s.phone || 'Sin contacto')}</p>
              </div>
            </div>
            <div class="min-w-0 space-y-0.5">
              <span class="inline-flex px-1.5 py-0.5 rounded-sm text-[11px] font-medium \${categoryBadgeClass(s.category)}">\${escHtml(s.category || 'Equipo')}</span>
              <p class="text-label-sm text-light-on-surface-variant truncate">\${escHtml(s.role || '—')}</p>
            </div>
            <div class="min-w-0">
              <p class="text-body-sm text-light-on-surface truncate">\${escHtml(s.room || 'Sin asignar')}</p>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(s.collegiateNumber || '—')}</p>
            </div>
            <div>
              <span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-medium \${s.agendaEnabled !== false ? 'bg-status-confirmed-bg/70 text-status-confirmed-fg' : 'bg-light-surface-container text-light-outline'}">\${s.agendaEnabled !== false ? 'Agenda clínica' : 'Solo gestión'}</span>
            </div>
            <div class="xl:text-right">
              <span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-semibold \${isActive ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${isActive ? 'Activo' : 'Baja'}</span>
            </div>
          </button>\`;
        }).join('');

        listEl.querySelectorAll('.staff-row-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedStaffId = btn.dataset.staffId;
            renderAll();
          });
        });
      }

      function renderDetailPanel() {
        const panel = document.getElementById('staff-detail-panel');
        const st = (state.staff || []).find(s => s.id === selectedStaffId) || (state.staff || [])[0];
        if (!st) {
          panel.innerHTML = '<p class="text-body-sm text-light-outline">Añade el primer miembro del equipo para comenzar.</p>';
          return;
        }
        const activeUser = getActiveUserStaff();
        const isCurrent = st.id === activeUser.id;
        const isActive = st.active !== false;
        const counts = getStaffActivityCounts(st);
        const hireFmt = st.hireDate ? formatIsoDateEs(st.hireDate) : '—';

        panel.innerHTML = \`
          <div class="flex items-start gap-gutter-md">
            <div class="w-11 h-11 rounded-full \${isCurrent ? 'bg-light-primary text-light-on-primary' : 'bg-light-secondary-container text-light-on-secondary-container'} flex items-center justify-center text-title-md font-semibold shrink-0">\${escHtml(getStaffInitials(st.name))}</div>
            <div class="min-w-0 flex-1 space-y-1">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="px-2 py-0.5 rounded-sm text-[11px] font-medium \${categoryBadgeClass(st.category)}">\${escHtml(st.category)}</span>
                <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${isActive ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${isActive ? 'Activo' : 'Inactivo / Baja'}</span>
                \${isCurrent ? '<span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-light-primary/15 text-light-primary">Sesión actual</span>' : ''}
              </div>
              <h2 class="font-headline text-headline-md text-light-on-surface truncate">\${escHtml(st.name)}</h2>
              <p class="text-body-sm text-light-on-surface-variant">\${escHtml(st.role || 'Sin puesto especificado')}</p>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-gutter-xs border-y border-light-outline-variant py-gutter-sm text-center">
            <div class="p-gutter-xs rounded bg-light-surface-container-low">
              <p class="font-mono text-title-md text-light-on-surface">\${counts.aptsToday}</p>
              <p class="text-[11px] font-normal text-light-outline">Citas hoy</p>
            </div>
            <div class="p-gutter-xs rounded bg-light-surface-container-low">
              <p class="font-mono text-title-md text-light-on-surface">\${counts.pendingTasks}</p>
              <p class="text-[11px] font-normal text-light-outline">Tareas pend.</p>
            </div>
            <div class="p-gutter-xs rounded bg-light-surface-container-low">
              <p class="font-mono text-title-md text-light-on-surface">\${counts.activeStays}</p>
              <p class="text-[11px] font-normal text-light-outline">Ingresos hosp.</p>
            </div>
          </div>

          <div class="space-y-1.5 text-body-sm">
            <p class="flex justify-between gap-2"><span class="text-light-outline">Nº Colegiado:</span><span class="font-mono text-light-on-surface">\${escHtml(st.collegiateNumber || '—')}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Sala habitual:</span><span class="text-light-on-surface">\${escHtml(st.room || 'Sin asignar')}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Teléfono:</span><span class="font-mono text-light-on-surface">\${escHtml(st.phone || '—')}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Correo:</span><span class="text-light-on-surface truncate">\${escHtml(st.email || '—')}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">DNI / NIE:</span><span class="font-mono text-light-on-surface">\${escHtml(st.dni || '—')}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Jornada:</span><span class="text-light-on-surface">\${escHtml(st.contractType || 'Jornada completa')}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Incorporación:</span><span class="font-mono text-light-on-surface">\${escHtml(hireFmt)}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Agenda clínica:</span><span class="text-light-on-surface">\${st.agendaEnabled !== false ? 'Sí (Citas, Consultas, Lotes)' : 'No (Tareas y Caja)'}</span></p>
          </div>

          \${st.notes ? \`<div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface-variant">
            <p class="text-label-sm text-light-outline mb-0.5">Notas internas</p>
            <p>\${escHtml(st.notes)}</p>
          </div>\` : ''}

          <div class="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-xs">
            <button type="button" id="rp-edit-staff-btn" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">edit</span>
              <span>Editar empleado</span>
            </button>
            \${isActive && !isCurrent ? \`<button type="button" id="rp-set-session-btn" class="w-full h-9 rounded border border-light-primary text-light-primary text-label-lg hover:bg-light-secondary-container/40 inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">switch_account</span>
              <span>Usar como sesión actual</span>
            </button>\` : ''}
            <div class="grid grid-cols-2 gap-gutter-xs">
              <button type="button" id="rp-toggle-active-btn" class="h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">\${isActive ? 'person_off' : 'person_check'}</span>
                <span>\${isActive ? 'Dar de baja' : 'Reactivar'}</span>
              </button>
              <button type="button" id="rp-delete-staff-btn" \${counts.totalHistory > 0 ? 'title="Tiene registros asociados; usa Dar de baja para conservar el histórico"' : ''} class="h-8 rounded border border-light-outline-variant text-label-md \${counts.totalHistory > 0 ? 'text-light-outline opacity-55 cursor-not-allowed' : 'text-status-cancelled-fg hover:bg-status-cancelled-bg/50'} inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">delete</span>
                <span>Eliminar</span>
              </button>
            </div>
            \${counts.totalHistory > 0 ? '<p class="text-[11px] leading-[15px] font-normal text-light-outline">Este empleado tiene actividad registrada; puedes darlo de baja para ocultarlo de los desplegables sin perder su histórico.</p>' : ''}
          </div>
        \`;

        document.getElementById('rp-edit-staff-btn')?.addEventListener('click', () => openStaffModal(st));
        document.getElementById('rp-set-session-btn')?.addEventListener('click', () => {
          state.clinic.activeUser = {
            staffId: st.id,
            initials: getStaffInitials(st.name),
            name: st.name,
            role: [st.role, st.room].filter(Boolean).join(' · '),
          };
          saveState(state);
          syncHeaderActiveUser();
          renderAll();
          if (window.showGlobalToast) window.showGlobalToast('Sesión cambiada a ' + st.name + '.');
        });
        document.getElementById('rp-toggle-active-btn')?.addEventListener('click', () => {
          const activeList = (state.staff || []).filter(x => x.active !== false);
          if (st.active !== false && activeList.length <= 1) {
            if (window.showGlobalToast) window.showGlobalToast('Debe quedar al menos un empleado activo en la clínica.');
            return;
          }
          st.active = st.active === false;
          if (!st.active && state.clinic?.activeUser?.staffId === st.id) {
            const fallback = (state.staff || []).find(x => x.active !== false);
            if (fallback) {
              state.clinic.activeUser = {
                staffId: fallback.id,
                initials: getStaffInitials(fallback.name),
                name: fallback.name,
                role: [fallback.role, fallback.room].filter(Boolean).join(' · '),
              };
            }
          }
          saveState(state);
          syncHeaderActiveUser();
          renderAll();
          if (window.showGlobalToast) window.showGlobalToast(st.active ? (st.name + ' reactivado en los desplegables.') : (st.name + ' dado de baja (oculto en nuevos formularios).'));
        });
        document.getElementById('rp-delete-staff-btn')?.addEventListener('click', () => {
          if (counts.totalHistory > 0) return;
          if (!confirm('¿Eliminar definitivamente a ' + st.name + ' del personal?')) return;
          state.staff = (state.staff || []).filter(x => x.id !== st.id);
          if (state.clinic?.activeUser?.staffId === st.id && state.staff[0]) {
            state.clinic.activeUser.staffId = state.staff[0].id;
            state.clinic.activeUser.name = state.staff[0].name;
          }
          selectedStaffId = state.staff[0]?.id || null;
          saveState(state);
          syncHeaderActiveUser();
          renderAll();
          if (window.showGlobalToast) window.showGlobalToast('Empleado eliminado.');
        });
      }

      // Modal Nuevo / Editar empleado
      const staffModal = document.getElementById('staff-modal');
      const smCategory = document.getElementById('sm-category');
      const smAgenda = document.getElementById('sm-agenda');
      const smError = document.getElementById('sm-error');
      let isCreatingNewStaff = true;

      smCategory.addEventListener('change', () => {
        if (isCreatingNewStaff) {
          smAgenda.checked = smCategory.value === 'Veterinario' || smCategory.value === 'ATV / Auxiliar';
        }
      });

      function openStaffModal(existing) {
        const st = existing || null;
        isCreatingNewStaff = !st;
        smError.hidden = true;
        smError.textContent = '';
        document.getElementById('staff-modal-title').textContent = st ? ('Editar empleado · ' + st.name) : 'Nuevo empleado';
        document.getElementById('sm-id').value = st ? st.id : '';
        document.getElementById('sm-name').value = st ? (st.name || '') : '';
        smCategory.value = st ? (st.category || 'Veterinario') : 'Veterinario';
        document.getElementById('sm-role').value = st ? (st.role || '') : '';
        document.getElementById('sm-col').value = st ? (st.collegiateNumber || '') : '';
        document.getElementById('sm-room').value = st ? (st.room || 'Consulta 1') : 'Consulta 1';
        document.getElementById('sm-dni').value = st ? (st.dni || '') : '';
        document.getElementById('sm-phone').value = st ? (st.phone || '') : '';
        document.getElementById('sm-email').value = st ? (st.email || '') : '';
        document.getElementById('sm-contract').value = st ? (st.contractType || 'Jornada completa') : 'Jornada completa';
        document.getElementById('sm-hire-date').value = st ? (st.hireDate || '') : '2026-12-17';
        smAgenda.checked = st ? (st.agendaEnabled !== false) : true;
        document.getElementById('sm-active').checked = st ? (st.active !== false) : true;
        document.getElementById('sm-notes').value = st ? (st.notes || '') : '';
        staffModal.hidden = false;
        setTimeout(() => document.getElementById('sm-name').focus(), 20);
      }

      const closeStaffModal = () => { staffModal.hidden = true; };
      document.getElementById('new-staff-btn').addEventListener('click', () => openStaffModal(null));
      document.getElementById('close-staff-modal-btn').addEventListener('click', closeStaffModal);
      document.getElementById('cancel-staff-modal-btn').addEventListener('click', closeStaffModal);

      document.getElementById('staff-form').addEventListener('submit', (e) => {
        e.preventDefault();
        smError.hidden = true;
        const id = document.getElementById('sm-id').value;
        const name = document.getElementById('sm-name').value.trim();
        const role = document.getElementById('sm-role').value.trim();
        if (!name || !role) {
          smError.textContent = 'Completa el nombre completo y la especialidad o puesto.';
          smError.hidden = false;
          return;
        }
        const dup = (state.staff || []).find(s => s.id !== id && s.name.trim().toLowerCase() === name.toLowerCase());
        if (dup) {
          smError.textContent = 'Ya existe un empleado registrado con ese nombre.';
          smError.hidden = false;
          return;
        }

        const payload = {
          name,
          category: smCategory.value,
          role,
          collegiateNumber: document.getElementById('sm-col').value.trim(),
          room: document.getElementById('sm-room').value,
          dni: document.getElementById('sm-dni').value.trim().toUpperCase(),
          phone: document.getElementById('sm-phone').value.trim(),
          email: document.getElementById('sm-email').value.trim(),
          contractType: document.getElementById('sm-contract').value,
          hireDate: document.getElementById('sm-hire-date').value,
          agendaEnabled: smAgenda.checked,
          active: document.getElementById('sm-active').checked,
          notes: document.getElementById('sm-notes').value.trim(),
        };

        state.staff = state.staff || [];
        if (id) {
          const existing = state.staff.find(s => s.id === id);
          if (existing) {
            const oldName = existing.name;
            Object.assign(existing, payload);
            if (oldName !== name) {
              (state.appointments || []).forEach(a => { if (a.vet === oldName) a.vet = name; });
              (state.visits || []).forEach(v => { if (v.vet === oldName) v.vet = name; });
              (state.tasks || []).forEach(t => { if (t.staffId === id || t.staffName === oldName) t.staffName = name; });
              (state.hospitalStays || []).forEach(s => { if (s.vet === oldName) s.vet = name; });
              (state.prescriptions || []).forEach(r => { if (r.vet === oldName) { r.vet = name; if (payload.collegiateNumber) r.vetCol = payload.collegiateNumber; } });
              (state.cashClosings || []).forEach(c => { if (c.closedBy === oldName) c.closedBy = name; });
              if (state.clinic?.activeUser?.staffId === id || state.clinic?.activeUser?.name === oldName) {
                state.clinic.activeUser.staffId = id;
                state.clinic.activeUser.name = name;
              }
            }
            selectedStaffId = existing.id;
          }
        } else {
          const newRec = { id: 'staff-' + Date.now(), ...payload };
          state.staff.push(newRec);
          selectedStaffId = newRec.id;
        }

        saveState(state);
        syncHeaderActiveUser();
        closeStaffModal();
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast(id ? ('Datos de ' + name + ' actualizados.') : (name + ' añadido al equipo.'));
      });

      document.getElementById('staff-search-input').addEventListener('input', renderStaffList);
      document.getElementById('staff-status-filter').addEventListener('change', renderAll);

      function renderAll() {
        renderCategoryTabs();
        renderStaffList();
        renderDetailPanel();
      }

      renderAll();
    </script>
  </body>
</html>`;

writeScreen("screens/equipo-personal/EquipoPersonal.html", equipoPersonalHtml);
