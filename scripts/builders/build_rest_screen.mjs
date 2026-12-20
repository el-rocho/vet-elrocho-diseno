import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../prototype');
const html = `${renderHead('Equipo · Descanso')}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar('descanso')}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div><h1 class="font-headline text-headline-lg text-light-on-surface">Equipo · Descanso</h1><p class="text-body-sm text-light-outline">Organiza las vacaciones, ausencias y festivos de la clínica.</p></div>
              <div role="tablist" aria-label="Tipos de descanso" id="rest-tabs" class="flex flex-wrap gap-gutter-lg border-b border-light-outline-variant"></div>
              <div class="flex flex-wrap items-center gap-gutter-sm"><input id="rest-search" type="search" aria-label="Buscar registros" placeholder="Buscar por empleado o descripción..." class="h-9 min-w-0 w-64 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm" /><select id="rest-staff-filter" aria-label="Filtrar por empleado" class="h-9 min-w-0 max-w-56 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"></select><button type="button" id="rest-new" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 ml-auto"><span class="material-symbols-outlined text-[18px]">add</span><span id="rest-new-label">Añadir</span></button></div>
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden"><div class="hidden xl:grid xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_120px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline"><span id="rest-list-heading">Empleado</span><span>Fechas</span><span>Detalle</span></div><div id="rest-list" class="divide-y divide-light-outline-variant"></div></div>
            </section>
            <aside id="rest-detail" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>
        </main>
      </div>
    </div>
    <div id="rest-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="rest-modal-title" class="w-full max-w-xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between"><h2 id="rest-modal-title" class="font-headline text-title-md"></h2><button type="button" id="rest-modal-close" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant"><span class="material-symbols-outlined text-[18px]">close</span></button></div>
        <form id="rest-form" class="overflow-y-auto p-gutter-lg space-y-gutter-md"><input type="hidden" id="rest-id" />
          <div id="rest-employee-field"><label for="rest-employee" class="block text-label-md mb-1">Empleado <span class="text-status-urgent-fg">*</span></label><select id="rest-employee" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm"></select></div>
          <div id="rest-title-field"><label id="rest-title-label" for="rest-title" class="block text-label-md mb-1">Descripción</label><input id="rest-title" maxlength="120" type="text" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" /></div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm"><div><label id="rest-start-label" for="rest-start" class="block text-label-md mb-1">Desde <span class="text-status-urgent-fg">*</span></label><input id="rest-start" required type="date" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" /></div><div id="rest-end-field"><label for="rest-end" class="block text-label-md mb-1">Hasta <span class="text-status-urgent-fg">*</span></label><input id="rest-end" type="date" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" /></div></div>
          <div><label for="rest-notes" class="block text-label-md mb-1">Notas</label><textarea id="rest-notes" rows="3" maxlength="1000" class="w-full p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm"></textarea></div>
          <p id="rest-error" role="status" class="text-label-sm text-status-urgent-fg"></p><div class="flex justify-end gap-2 border-t border-light-outline-variant pt-gutter-md"><button type="button" id="rest-cancel" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-lg">Cancelar</button><button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar</button></div>
        </form>
      </div>
    </div>
    <script>
${renderCoreRuntimeJs()}
      initShell();
      const REST_TYPES = { vacation: { tab: 'Vacaciones', singular: 'vacaciones' }, absence: { tab: 'Ausencias', singular: 'ausencia' }, holiday: { tab: 'Festivos', singular: 'festivo' } };
      let restType = 'vacation';
      let selectedRestId = null;
      const restModal = document.getElementById('rest-modal');
      function restRecords() { return Array.isArray(state.restEvents) ? state.restEvents : []; }
      function restStaff(id) { return (state.staff || []).find(s => s.id === id); }
      function restStaffName(id) { return restStaff(id)?.name || 'Empleado no disponible'; }
      function restDate(date) { return formatIsoDateEs(date) || '—'; }
      function restDates(record) { return record.startDate === record.endDate ? restDate(record.startDate) : restDate(record.startDate) + ' – ' + restDate(record.endDate); }
      function renderRestTabs() {
        const tabs = document.getElementById('rest-tabs');
        tabs.innerHTML = Object.entries(REST_TYPES).map(([id, type]) => '<button type="button" role="tab" aria-selected="' + (id === restType) + '" data-rest-tab="' + id + '" class="pb-gutter-sm font-headline text-title-md border-b-2 ' + (id === restType ? 'border-light-primary text-light-primary' : 'border-transparent text-light-outline hover:text-light-on-surface') + '">' + type.tab + '</button>').join('');
        tabs.querySelectorAll('[data-rest-tab]').forEach(button => button.addEventListener('click', () => { restType = button.dataset.restTab; selectedRestId = null; document.getElementById('rest-search').value = ''; renderRest(); }));
      }
      function renderRestFilter() {
        const filter = document.getElementById('rest-staff-filter');
        const current = filter.value;
        filter.hidden = restType === 'holiday';
        filter.innerHTML = '<option value="">Todos los empleados</option>' + (state.staff || []).slice().sort((a,b) => a.name.localeCompare(b.name, 'es')).map(s => '<option value="' + escHtml(s.id) + '">' + escHtml(s.name) + (s.active === false ? ' · Baja' : '') + '</option>').join('');
        filter.value = [...filter.options].some(option => option.value === current) ? current : '';
      }
      function visibleRestRecords() {
        const query = document.getElementById('rest-search').value.trim().toLocaleLowerCase('es');
        const staffId = document.getElementById('rest-staff-filter').value;
        return restRecords().filter(record => record.kind === restType && (restType === 'holiday' || !staffId || record.staffId === staffId) && (!query || [record.title, record.notes, record.startDate, record.endDate, restType === 'holiday' ? 'Clínica' : restStaffName(record.staffId)].some(value => String(value || '').toLocaleLowerCase('es').includes(query)))).sort((a,b) => b.startDate.localeCompare(a.startDate) || String(a.id).localeCompare(String(b.id)));
      }
      function renderRestList() {
        const records = visibleRestRecords();
        if (!records.some(record => record.id === selectedRestId)) selectedRestId = records[0]?.id || null;
        document.getElementById('rest-list-heading').textContent = restType === 'holiday' ? 'Festivo' : 'Empleado';
        document.getElementById('rest-new-label').textContent = restType === 'vacation' ? 'Añadir vacaciones' : (restType === 'absence' ? 'Añadir ausencia' : 'Añadir festivo');
        document.getElementById('rest-list').innerHTML = records.length ? records.map(record => \`<button type="button" data-rest-id="\${escHtml(record.id)}" class="w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_120px] gap-gutter-sm px-gutter-md py-gutter-md items-center \${record.id === selectedRestId ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low'}"><span class="min-w-0"><span class="block text-body-sm font-medium truncate">\${escHtml(restType === 'holiday' ? record.title : restStaffName(record.staffId))}</span><span class="block text-label-sm text-light-outline">\${restType === 'holiday' ? 'Clínica' : escHtml(restStaff(record.staffId)?.category || 'Personal')}</span></span><span class="text-body-sm text-light-on-surface-variant">\${escHtml(restDates(record))}</span><span class="text-label-sm text-light-outline truncate">\${escHtml(restType === 'holiday' ? 'Festivo' : (record.title || REST_TYPES[record.kind].tab))}</span></button>\`).join('') : '<p class="p-gutter-lg text-body-sm text-light-outline">No hay registros que coincidan.</p>';
        document.querySelectorAll('[data-rest-id]').forEach(button => button.addEventListener('click', () => { selectedRestId = button.dataset.restId; renderRestList(); renderRestDetail(); }));
      }
      function renderRestDetail() {
        const panel = document.getElementById('rest-detail');
        const record = restRecords().find(item => item.id === selectedRestId && item.kind === restType);
        if (!record) { panel.innerHTML = '<p class="text-label-sm uppercase text-light-outline">Detalle</p><p class="text-body-sm text-light-outline">Selecciona un registro para consultar sus fechas.</p>'; return; }
        panel.innerHTML = \`<div><p class="text-label-sm uppercase text-light-outline">\${REST_TYPES[record.kind].tab}</p><h2 class="font-headline text-title-md text-light-on-surface">\${escHtml(record.kind === 'holiday' ? record.title : restStaffName(record.staffId))}</h2><p class="text-body-sm text-light-outline">\${record.kind === 'holiday' ? 'Festivo de la clínica' : escHtml(restStaff(record.staffId)?.category || 'Personal')}</p></div><div class="border-t border-light-outline-variant pt-gutter-md space-y-2 text-body-sm"><p><strong>Fechas:</strong> \${escHtml(restDates(record))}</p>\${record.kind !== 'holiday' && record.title ? '<p><strong>Descripción:</strong> ' + escHtml(record.title) + '</p>' : ''}<p><strong>Notas:</strong> \${escHtml(record.notes || '—')}</p></div><div class="flex gap-2 border-t border-light-outline-variant pt-gutter-md"><button type="button" id="rest-edit" class="flex-1 h-9 rounded border border-light-outline-variant text-label-lg hover:bg-light-surface-container-low">Editar</button><button type="button" id="rest-delete" class="flex-1 h-9 rounded border border-light-outline-variant text-label-lg text-status-cancelled-fg hover:bg-light-surface-container-low">Eliminar</button></div>\`;
        document.getElementById('rest-edit').addEventListener('click', () => openRestModal(record));
        document.getElementById('rest-delete').addEventListener('click', () => { if (!confirm('¿Eliminar este registro?')) return; state.restEvents = restRecords().filter(item => item.id !== record.id); saveState(state); selectedRestId = null; renderRest(); if (window.showGlobalToast) window.showGlobalToast('Registro eliminado.'); });
      }
      function openRestModal(record) {
        const holiday = restType === 'holiday';
        document.getElementById('rest-modal-title').textContent = (record ? 'Editar ' : 'Añadir ') + REST_TYPES[restType].singular;
        document.getElementById('rest-id').value = record?.id || '';
        document.getElementById('rest-employee-field').hidden = holiday;
        const select = document.getElementById('rest-employee');
        const employees = (state.staff || []).filter(s => s.active !== false || s.id === record?.staffId).slice().sort((a,b) => a.name.localeCompare(b.name, 'es'));
        select.innerHTML = '<option value="">Seleccionar empleado</option>' + employees.map(s => '<option value="' + escHtml(s.id) + '">' + escHtml(s.name) + (s.active === false ? ' · Baja' : '') + '</option>').join('');
        select.value = record?.staffId || '';
        select.required = !holiday;
        document.getElementById('rest-title-field').hidden = restType === 'vacation';
        document.getElementById('rest-title-label').textContent = holiday ? 'Nombre del festivo *' : 'Motivo o descripción';
        document.getElementById('rest-title').required = holiday;
        document.getElementById('rest-title').value = record?.title || '';
        document.getElementById('rest-start-label').textContent = holiday ? 'Fecha *' : 'Desde *';
        document.getElementById('rest-start').value = record?.startDate || '';
        document.getElementById('rest-end-field').hidden = holiday;
        document.getElementById('rest-end').required = !holiday;
        document.getElementById('rest-end').value = holiday ? '' : (record?.endDate || '');
        document.getElementById('rest-notes').value = record?.notes || '';
        document.getElementById('rest-error').textContent = '';
        restModal.hidden = false;
      }
      document.getElementById('rest-form').addEventListener('submit', event => {
        event.preventDefault();
        const id = document.getElementById('rest-id').value;
        const existing = restRecords().find(item => item.id === id && item.kind === restType);
        if (id && !existing) { document.getElementById('rest-error').textContent = 'El registro ya no está disponible.'; return; }
        const holiday = restType === 'holiday';
        const staffId = holiday ? '' : document.getElementById('rest-employee').value;
        const staff = restStaff(staffId);
        const startDate = document.getElementById('rest-start').value;
        const endDate = holiday ? startDate : document.getElementById('rest-end').value;
        const title = restType === 'vacation' ? '' : document.getElementById('rest-title').value.trim();
        if (!holiday && (!staff || (staff.active === false && staff.id !== existing?.staffId))) { document.getElementById('rest-error').textContent = 'Selecciona un empleado activo.'; return; }
        if (!startDate || !endDate || endDate < startDate) { document.getElementById('rest-error').textContent = 'Comprueba que la fecha final no sea anterior a la inicial.'; return; }
        if (holiday && !title) { document.getElementById('rest-error').textContent = 'Indica el nombre del festivo.'; return; }
        const record = { id: id || 'rest-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8), kind: restType, staffId, startDate, endDate, title, notes: document.getElementById('rest-notes').value.trim() };
        state.restEvents = restRecords().filter(item => item.id !== id);
        state.restEvents.push(record);
        selectedRestId = record.id;
        saveState(state);
        restModal.hidden = true;
        renderRest();
        if (window.showGlobalToast) window.showGlobalToast('Registro guardado.');
      });
      function renderRest() { renderRestTabs(); renderRestFilter(); renderRestList(); renderRestDetail(); }
      document.getElementById('rest-new').addEventListener('click', () => openRestModal(null));
      document.getElementById('rest-modal-close').addEventListener('click', () => { restModal.hidden = true; });
      document.getElementById('rest-cancel').addEventListener('click', () => { restModal.hidden = true; });
      document.getElementById('rest-search').addEventListener('input', () => { renderRestList(); renderRestDetail(); });
      document.getElementById('rest-staff-filter').addEventListener('change', () => { renderRestList(); renderRestDetail(); });
      renderRest();
    </script>
  </body>
</html>`;
const target = path.join(root, 'screens/equipo-descanso/EquipoDescanso.html');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, html, 'utf8');
console.log('Generated: screens/equipo-descanso/EquipoDescanso.html', Buffer.byteLength(html), 'bytes');
