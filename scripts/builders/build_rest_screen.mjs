import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs, renderPreviewModalHtml } from './common_v2.mjs';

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
              <div class="flex flex-wrap items-center gap-gutter-sm"><input id="rest-search" type="search" aria-label="Buscar registros" placeholder="Buscar por empleado o descripción..." class="h-9 min-w-0 w-64 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm" /><select id="rest-staff-filter" aria-label="Filtrar por empleado" class="h-9 min-w-0 max-w-56 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"></select><button type="button" id="rest-calendar-open" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md hover:bg-light-surface-container-low inline-flex items-center gap-1.5"><span class="material-symbols-outlined text-[18px]">calendar_month</span>Ver año completo</button><button type="button" id="rest-print" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md hover:bg-light-surface-container-low inline-flex items-center gap-1.5"><span class="material-symbols-outlined text-[18px]">print</span>Imprimir PDF</button><button type="button" id="holiday-import-open" hidden class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md hover:bg-light-surface-container-low inline-flex items-center gap-1.5"><span class="material-symbols-outlined text-[18px]">download</span>Importar festivos</button><button type="button" id="rest-new" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 ml-auto"><span class="material-symbols-outlined text-[18px]">add</span><span id="rest-new-label">Añadir</span></button></div>
              <div id="rest-minical" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md"></div>
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden"><div id="rest-list-header" class="hidden xl:grid xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_120px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline"></div><div id="rest-list" class="divide-y divide-light-outline-variant"></div></div>
            </section>
            <aside id="rest-detail" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>
        </main>
      </div>
    </div>
    <div id="holiday-import-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="holiday-import-title" class="w-full max-w-3xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between"><div><h2 id="holiday-import-title" class="font-headline text-title-md">Importar festivos por localidad</h2><p class="text-label-sm text-light-outline">Selecciona el municipio y el año para revisar el calendario.</p></div><button type="button" id="holiday-import-close" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant"><span class="material-symbols-outlined text-[18px]">close</span></button></div>
        <div class="p-gutter-lg overflow-y-auto space-y-gutter-md">
          <div class="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_140px] gap-gutter-sm"><div><label for="holiday-municipality" class="block text-label-md mb-1">Municipio</label><input id="holiday-municipality" type="search" autocomplete="off" placeholder="Buscar municipio o código INE" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" /><div id="holiday-municipality-results" class="mt-1 max-h-40 overflow-y-auto rounded border border-light-outline-variant bg-light-surface-container-lowest" hidden></div><p id="holiday-selected-place" class="text-label-sm text-light-outline mt-1"></p></div><div><label for="holiday-year" class="block text-label-md mb-1">Año</label><select id="holiday-year" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm"></select></div></div>
          <div class="flex flex-wrap items-center gap-2"><button type="button" id="holiday-load" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md hover:bg-light-surface-container-low">Consultar festivos</button><span id="holiday-import-status" role="status" class="text-label-sm text-light-on-surface-variant"></span></div>
          <div id="holiday-review" hidden class="space-y-gutter-sm"><p id="holiday-coverage" class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm text-light-on-surface-variant"></p><div id="holiday-candidates" class="divide-y divide-light-outline-variant rounded border border-light-outline-variant"></div></div>
          <p class="text-label-sm text-light-outline">Datos de <a href="https://festivos.io/api" target="_blank" rel="noopener noreferrer" class="text-light-primary underline">festivos.io</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" class="text-light-primary underline">CC BY 4.0</a>. Contrasta los datos con el boletín oficial correspondiente.</p>
        </div>
        <div class="px-gutter-lg py-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-end gap-2"><button type="button" id="holiday-import-cancel" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-lg">Cancelar</button><button type="button" id="holiday-import-confirm" disabled class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container disabled:opacity-40">Importar seleccionados</button></div>
      </div>
    </div>
    <div id="rest-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="rest-modal-title" class="w-full max-w-xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between"><h2 id="rest-modal-title" class="font-headline text-title-md"></h2><button type="button" id="rest-modal-close" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant"><span class="material-symbols-outlined text-[18px]">close</span></button></div>
        <form id="rest-form" class="overflow-y-auto p-gutter-lg space-y-gutter-md"><input type="hidden" id="rest-id" />
          <div id="rest-employee-field"><label for="rest-employee" class="block text-label-md mb-1">Empleado <span class="text-status-urgent-fg">*</span></label><select id="rest-employee" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm"></select></div>
          <div id="rest-title-field"><label id="rest-title-label" for="rest-title" class="block text-label-md mb-1">Descripción</label><input id="rest-title" maxlength="120" type="text" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" /></div>
          <div id="rest-reason-field" hidden><label for="rest-reason" class="block text-label-md mb-1">Motivo</label><select id="rest-reason" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm"><option value="">Seleccionar motivo</option><option>Asuntos propios</option><option>Ausencia justificada</option><option>Formación</option><option>Baja médica</option><option>Otro</option></select></div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm"><div><label id="rest-start-label" for="rest-start" class="block text-label-md mb-1">Desde <span class="text-status-urgent-fg">*</span></label><input id="rest-start" required type="date" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" /></div><div id="rest-end-field"><label for="rest-end" class="block text-label-md mb-1">Hasta <span class="text-status-urgent-fg">*</span></label><input id="rest-end" type="date" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" /></div></div>
          <div><label for="rest-notes" class="block text-label-md mb-1">Notas</label><textarea id="rest-notes" rows="3" maxlength="1000" class="w-full p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm"></textarea></div>
          <p id="rest-error" role="status" class="text-label-sm text-status-urgent-fg"></p><div class="flex justify-end gap-2 border-t border-light-outline-variant pt-gutter-md"><button type="button" id="rest-cancel" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-lg">Cancelar</button><button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar</button></div>
        </form>
      </div>
    </div>
    <div id="rest-year-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="rest-year-title" class="w-full max-w-5xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-2"><div><h2 id="rest-year-title" class="font-headline text-title-md"></h2></div><div class="flex items-center gap-2"><button type="button" id="rest-year-prev" aria-label="Año anterior" class="w-8 h-8 rounded border border-light-outline-variant hover:bg-light-surface-container-low inline-flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">chevron_left</span></button><button type="button" id="rest-year-next" aria-label="Año siguiente" class="w-8 h-8 rounded border border-light-outline-variant hover:bg-light-surface-container-low inline-flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">chevron_right</span></button><button type="button" id="rest-year-close" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant hover:bg-light-surface-container-low inline-flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">close</span></button></div></div>
        <div class="p-gutter-lg overflow-y-auto"><div id="rest-year-legend" class="mb-gutter-md"></div><div id="rest-year-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md"></div></div>
      </div>
    </div>
${renderPreviewModalHtml()}
    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();
      const REST_TYPES = { vacation: { tab: 'Vacaciones', singular: 'vacaciones' }, absence: { tab: 'Ausencias', singular: 'ausencia' }, holiday: { tab: 'Festivos', singular: 'festivo' } };
      let restType = 'vacation';
      let selectedRestId = null;
      let restCalBase = null;
      let restYear = new Date().getFullYear();
      const restModal = document.getElementById('rest-modal');
      function restRecords() { return Array.isArray(state.restEvents) ? state.restEvents : []; }
      function restStaff(id) { return (state.staff || []).find(s => s.id === id); }
      function restStaffName(id) { return restStaff(id)?.name || 'Empleado no disponible'; }
      function restDate(date) { return formatIsoDateEs(date) || '—'; }
      function restDates(record) { return record.startDate === record.endDate ? restDate(record.startDate) : restDate(record.startDate) + ' – ' + restDate(record.endDate); }
      function safeSourceUrl(value) { try { const url = new URL(String(value || '')); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; } }
      const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
      const DIAS_SEMANA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
      const STAFF_PALETTE = [
        { bg: '#CCF1EC', fg: '#005C55' },
        { bg: '#FFE3C7', fg: '#92400E' },
        { bg: '#D7E9FF', fg: '#075985' },
        { bg: '#FBDCEA', fg: '#AD1457' },
        { bg: '#E4DCF7', fg: '#4527A0' },
        { bg: '#FFF3B0', fg: '#6D6A00' },
      ];
      function allTabEvents() { return restRecords().filter(record => record.kind === restType && record.startDate); }
      function tabEvents() {
        const staffId = document.getElementById('rest-staff-filter').value;
        return allTabEvents().filter(record => restType === 'holiday' || !staffId || record.staffId === staffId);
      }
      function staffColorMap() {
        const ids = [...new Set(allTabEvents().filter(e => e.staffId).map(e => e.staffId))].sort((a, b) => restStaffName(a).localeCompare(restStaffName(b), 'es'));
        const map = {};
        ids.forEach((id, i) => { map[id] = STAFF_PALETTE[i % STAFF_PALETTE.length]; });
        return map;
      }
      function eventsOn(dateStr) { return tabEvents().filter(e => e.startDate <= dateStr && dateStr <= (e.endDate || e.startDate)); }
      function dayCell(year, month, day) {
        const dateStr = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
        const wd = new Date(year, month, day).getDay();
        const isWeekend = wd === 0 || wd === 6;
        const evs = eventsOn(dateStr);
        let style = '';
        let title = '';
        if (evs.length) {
          const staffIds = new Set(evs.map(e => e.staffId).filter(Boolean));
          if (restType === 'holiday') {
            style = 'background:#FEF3C7;color:#92400E;font-weight:600';
            title = evs.map(e => e.title).join(' · ');
          } else if (staffIds.size > 1) {
            style = 'background:#D8DEE5;color:#334155;font-weight:600';
            title = evs.map(e => restStaffName(e.staffId) + (e.title ? ' · ' + e.title : '')).join(' · ');
          } else {
            const color = staffColorMap()[evs[0].staffId] || { bg: '#EAEFF5', fg: '#434847' };
            style = 'background:' + color.bg + ';color:' + color.fg + ';font-weight:600';
            title = evs.map(e => restStaffName(e.staffId) + (e.title ? ' · ' + e.title : '')).join(' · ');
          }
        } else if (isWeekend) {
          style = 'background:#F2F6FB';
        }
        return '<span class="h-7 rounded flex items-center justify-center text-[11px] text-light-on-surface-variant"' + (style ? ' style="' + style + '"' : '') + (title ? ' title="' + escHtml(title) + '"' : '') + '>' + day + '</span>';
      }
      function renderMonth(year, month) {
        const first = new Date(year, month, 1);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const lead = (first.getDay() + 6) % 7;
        let cells = '';
        for (let i = 0; i < lead; i++) cells += '<span></span>';
        for (let d = 1; d <= daysInMonth; d++) cells += dayCell(year, month, d);
        return '<div class="min-w-0"><p class="text-label-sm uppercase text-light-outline mb-1">' + MESES[month] + ' ' + year + '</p><div class="grid grid-cols-7 gap-px text-center">' + DIAS_SEMANA.map((d, i) => '<span class="text-[10px] py-0.5 bg-[#F4F7FA] ' + (i >= 5 ? 'text-light-on-surface-variant font-semibold' : 'text-light-outline') + '">' + d + '</span>').join('') + cells + '</div></div>';
      }
      function renderLegend() {
        if (restType === 'holiday') {
          return '<div class="flex flex-wrap items-center gap-gutter-md mt-gutter-sm text-label-sm text-light-on-surface-variant"><span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm" style="background:#FEF3C7;border:1px solid #92400E"></span>Festivo</span></div>';
        }
        const colors = staffColorMap();
        const ids = Object.keys(colors);
        if (!ids.length) return '<p class="text-label-sm text-light-outline mt-gutter-sm">Sin registros en el periodo mostrado.</p>';
        return '<div class="flex flex-wrap items-center gap-gutter-md mt-gutter-sm text-label-sm text-light-on-surface-variant">' + ids.map(id => '<span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm" style="background:' + colors[id].bg + ';border:1px solid ' + colors[id].fg + '"></span>' + escHtml(restStaffName(id)) + '</span>').join('') + '</div>';
      }
      function renderMiniCalendar() {
        const container = document.getElementById('rest-minical');
        if (!restCalBase) { const now = new Date(); restCalBase = new Date(now.getFullYear(), now.getMonth(), 1); }
        const months = [0, 1, 2].map(i => new Date(restCalBase.getFullYear(), restCalBase.getMonth() + i, 1));
        const rangeLabel = MESES[months[0].getMonth()] + ' ' + months[0].getFullYear() + ' – ' + MESES[months[2].getMonth()] + ' ' + months[2].getFullYear();
        container.innerHTML = '<div class="flex items-center justify-between gap-2 mb-gutter-sm"><p class="text-label-md text-light-on-surface">' + rangeLabel + '</p><div class="flex items-center gap-2"><button type="button" id="rest-mini-prev" aria-label="Tres meses anteriores" class="w-8 h-8 rounded border border-light-outline-variant hover:bg-light-surface-container-low inline-flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">chevron_left</span></button><button type="button" id="rest-mini-next" aria-label="Tres meses siguientes" class="w-8 h-8 rounded border border-light-outline-variant hover:bg-light-surface-container-low inline-flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">chevron_right</span></button></div></div><div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">' + months.map(m => renderMonth(m.getFullYear(), m.getMonth())).join('') + '</div>' + renderLegend();
        document.getElementById('rest-mini-prev').addEventListener('click', () => { restCalBase = new Date(restCalBase.getFullYear(), restCalBase.getMonth() - 3, 1); renderMiniCalendar(); });
        document.getElementById('rest-mini-next').addEventListener('click', () => { restCalBase = new Date(restCalBase.getFullYear(), restCalBase.getMonth() + 3, 1); renderMiniCalendar(); });
      }
      function renderYearCalendar() {
        document.getElementById('rest-year-title').textContent = REST_TYPES[restType].tab + ' · ' + restYear;
        document.getElementById('rest-year-legend').innerHTML = renderLegend();
        document.getElementById('rest-year-grid').innerHTML = Array.from({ length: 12 }, (_, i) => renderMonth(restYear, i)).join('');
      }
      function renderRestTabs() {
        const tabs = document.getElementById('rest-tabs');
        tabs.innerHTML = Object.entries(REST_TYPES).map(([id, type]) => '<button type="button" role="tab" aria-selected="' + (id === restType) + '" data-rest-tab="' + id + '" class="pb-gutter-sm font-headline text-title-md border-b-2 ' + (id === restType ? 'border-light-primary text-light-primary' : 'border-transparent text-light-outline hover:text-light-on-surface') + '">' + type.tab + '</button>').join('');
        tabs.querySelectorAll('[data-rest-tab]').forEach(button => button.addEventListener('click', () => { restType = button.dataset.restTab; selectedRestId = null; restCalBase = null; document.getElementById('rest-search').value = ''; renderRest(); }));
      }
      function renderRestFilter() {
        const filter = document.getElementById('rest-staff-filter');
        const current = filter.value;
        filter.hidden = restType === 'holiday';
        document.getElementById('rest-search').placeholder = restType === 'holiday' ? 'Buscar festivo o notas...' : 'Buscar por empleado o descripción...';
        document.getElementById('holiday-import-open').hidden = restType !== 'holiday';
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
        const header = document.getElementById('rest-list-header');
        header.className = 'hidden xl:grid ' + (restType === 'holiday' ? 'xl:grid-cols-[minmax(0,1.2fr)_120px_minmax(0,1fr)_160px]' : 'xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1fr)_160px]') + ' gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline';
        header.innerHTML = restType === 'holiday' ? '<span>Festivo</span><span>Fecha</span><span>Notas</span><span>Acciones</span>' : '<span>Empleado</span><span>Fechas</span><span>Detalle</span><span>Notas</span><span>Acciones</span>';
        document.getElementById('rest-new-label').textContent = restType === 'vacation' ? 'Añadir vacaciones' : (restType === 'absence' ? 'Añadir ausencia' : 'Añadir festivo');
        document.getElementById('rest-list').innerHTML = records.length ? records.map(record => restType === 'holiday' ? \`<div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1.2fr)_120px_minmax(0,1fr)_160px] gap-gutter-sm px-gutter-md py-gutter-sm items-center \${record.id === selectedRestId ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low'}"><button type="button" data-rest-id="\${escHtml(record.id)}" class="min-w-0 w-full text-left grid grid-cols-1 xl:col-span-3 xl:grid-cols-[minmax(0,1.2fr)_120px_minmax(0,1fr)] gap-gutter-sm items-center"><span class="min-w-0"><span class="block text-body-sm font-medium truncate">\${escHtml(record.title)}</span><span class="block text-label-sm text-light-outline">Clínica</span></span><span class="text-body-sm text-light-on-surface-variant">\${escHtml(restDates(record))}</span><span title="\${escHtml(record.notes || '')}" class="min-w-0 text-body-sm text-light-on-surface-variant truncate">\${escHtml(record.notes || '—')}</span></button><div class="flex items-center justify-start gap-2">\${record.holidaySource ? '<button type="button" data-rest-review="' + escHtml(record.id) + '" aria-pressed="' + !!record.reviewed + '" class="h-8 min-w-[100px] px-2 rounded border border-light-outline-variant text-label-md ' + (record.reviewed ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'text-light-primary hover:bg-light-surface-container-lowest') + '">' + (record.reviewed ? 'Verificado' : 'Revisar') + '</button>' : '<span class="min-w-[100px]"></span>'}<button type="button" data-rest-delete="\${escHtml(record.id)}" aria-label="Eliminar \${escHtml(record.title)}" title="Eliminar festivo" class="w-8 h-8 rounded border border-light-outline-variant text-status-cancelled-fg hover:bg-light-surface-container-lowest inline-flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">delete</span></button></div></div>\` : \`<div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1fr)_160px] gap-gutter-sm px-gutter-md py-gutter-md items-center \${record.id === selectedRestId ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low'}"><button type="button" data-rest-id="\${escHtml(record.id)}" class="min-w-0 w-full text-left grid grid-cols-1 xl:col-span-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1fr)] gap-gutter-sm items-center"><span class="min-w-0"><span class="block text-body-sm font-medium truncate">\${escHtml(restStaffName(record.staffId))}</span><span class="block text-label-sm text-light-outline">\${escHtml(restStaff(record.staffId)?.category || 'Personal')}</span></span><span class="text-body-sm text-light-on-surface-variant">\${escHtml(restDates(record))}</span><span class="min-w-0 text-label-sm text-light-outline truncate">\${escHtml(record.title || REST_TYPES[record.kind].tab)}</span><span title="\${escHtml(record.notes || '')}" class="min-w-0 text-body-sm text-light-on-surface-variant truncate">\${escHtml(record.notes || '—')}</span></button><div class="flex items-center justify-end gap-2"><button type="button" data-rest-delete="\${escHtml(record.id)}" aria-label="Eliminar \${escHtml(restStaffName(record.staffId))}" title="Eliminar" class="w-8 h-8 rounded border border-light-outline-variant text-status-cancelled-fg hover:bg-light-surface-container-lowest inline-flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">delete</span></button></div></div>\`).join('') : '<p class="p-gutter-lg text-body-sm text-light-outline">No hay registros que coincidan.</p>';
        document.querySelectorAll('[data-rest-review]').forEach(button => button.addEventListener('click', () => { const record = restRecords().find(item => item.id === button.dataset.restReview && item.kind === 'holiday' && item.holidaySource); if (!record) return; record.reviewed = !record.reviewed; selectedRestId = record.id; saveState(state); renderRestList(); renderRestDetail(); }));
        document.querySelectorAll('[data-rest-delete]').forEach(button => button.addEventListener('click', () => { const record = restRecords().find(item => item.id === button.dataset.restDelete); if (record) deleteRestRecord(record); }));
      }
      function deleteRestRecord(record) { if (!confirm('¿Eliminar este registro?')) return; state.restEvents = restRecords().filter(item => item.id !== record.id); saveState(state); if (selectedRestId === record.id) selectedRestId = null; renderRest(); if (window.showGlobalToast) window.showGlobalToast('Registro eliminado.'); }
      function renderRestDetail() {
        const panel = document.getElementById('rest-detail');
        const record = restRecords().find(item => item.id === selectedRestId && item.kind === restType);
        if (!record) { panel.innerHTML = '<p class="text-label-sm uppercase text-light-outline">Detalle</p><p class="text-body-sm text-light-outline">Selecciona un registro para consultar sus fechas.</p>'; return; }
        const source = record.holidaySource;
        const sourceUrl = safeSourceUrl(source?.url);
        panel.innerHTML = \`<div><p class="text-label-sm uppercase text-light-outline">\${REST_TYPES[record.kind].tab}</p><h2 class="font-headline text-title-md text-light-on-surface">\${escHtml(record.kind === 'holiday' ? record.title : restStaffName(record.staffId))}</h2><p class="text-body-sm text-light-outline">\${record.kind === 'holiday' ? 'Festivo de la clínica' : escHtml(restStaff(record.staffId)?.category || 'Personal')}</p></div><div class="border-t border-light-outline-variant pt-gutter-md space-y-2 text-body-sm"><p><strong>Fechas:</strong> \${escHtml(restDates(record))}</p>\${record.kind !== 'holiday' && record.title ? '<p><strong>Descripción:</strong> ' + escHtml(record.title) + '</p>' : ''}<p><strong>Notas:</strong> \${escHtml(record.notes || '—')}</p>\${source ? '<p><strong>Localidad:</strong> ' + escHtml(source.municipality || '—') + '</p><p><strong>Revisión:</strong> ' + (record.reviewed ? 'Verificado' : 'Pendiente de revisión') + '</p><p><strong>Fuente:</strong> ' + (sourceUrl ? '<a href="' + escHtml(sourceUrl) + '" target="_blank" rel="noopener noreferrer" class="text-light-primary underline">' + escHtml(source.ref || 'Consultar boletín') + '</a>' : escHtml(source.ref || 'Referencia no disponible')) + '</p><p class="text-label-sm text-light-outline">Datos de <a href="https://festivos.io/api" target="_blank" rel="noopener noreferrer" class="text-light-primary underline">festivos.io</a> · CC BY 4.0</p>' : ''}</div>\${source && !record.reviewed ? '<button type="button" id="rest-verify" class="w-full h-9 rounded border border-light-primary text-light-primary text-label-lg hover:bg-light-surface-container-low">Marcar como verificado</button>' : ''}<div class="flex gap-2 border-t border-light-outline-variant pt-gutter-md"><button type="button" id="rest-edit" class="flex-1 h-9 rounded border border-light-outline-variant text-label-lg hover:bg-light-surface-container-low">Editar</button><button type="button" id="rest-delete" class="flex-1 h-9 rounded border border-light-outline-variant text-label-lg text-status-cancelled-fg hover:bg-light-surface-container-low">Eliminar</button></div>\`;
        document.getElementById('rest-verify')?.addEventListener('click', () => { record.reviewed = true; saveState(state); renderRest(); if (window.showGlobalToast) window.showGlobalToast('Festivo marcado como verificado.'); });
        document.getElementById('rest-edit').addEventListener('click', () => openRestModal(record));
        document.getElementById('rest-delete').addEventListener('click', () => deleteRestRecord(record));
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
        document.getElementById('rest-title-field').hidden = !holiday;
        document.getElementById('rest-reason-field').hidden = restType !== 'absence';
        document.getElementById('rest-title-label').textContent = holiday ? 'Nombre del festivo *' : 'Motivo o descripción';
        document.getElementById('rest-title').required = holiday;
        document.getElementById('rest-title').value = record?.title || '';
        const reason = document.getElementById('rest-reason');
        const reasons = ['Asuntos propios', 'Ausencia justificada', 'Formación', 'Baja médica', 'Otro'];
        const legacyReason = restType === 'absence' && record?.title && !reasons.includes(record.title) ? record.title : '';
        reason.innerHTML = '<option value="">Seleccionar motivo</option>' + reasons.map(value => '<option value="' + escHtml(value) + '">' + escHtml(value) + '</option>').join('') + (legacyReason ? '<option value="' + escHtml(legacyReason) + '">' + escHtml(legacyReason) + ' (valor anterior)</option>' : '');
        reason.value = restType === 'absence' ? (record?.title || '') : '';
        document.getElementById('rest-start-label').textContent = holiday ? 'Fecha *' : 'Desde *';
        document.getElementById('rest-start').value = record?.startDate || getTodayIso();
        document.getElementById('rest-end-field').hidden = holiday;
        document.getElementById('rest-end').required = !holiday;
        document.getElementById('rest-end').value = holiday ? '' : (record?.endDate || getTodayIso());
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
        const title = restType === 'vacation' ? '' : (holiday ? document.getElementById('rest-title').value.trim() : document.getElementById('rest-reason').value);
        if (!holiday && (!staff || (staff.active === false && staff.id !== existing?.staffId))) { document.getElementById('rest-error').textContent = 'Selecciona un empleado activo.'; return; }
        if (!startDate || !endDate || endDate < startDate) { document.getElementById('rest-error').textContent = 'Comprueba que la fecha final no sea anterior a la inicial.'; return; }
        if (holiday && !title) { document.getElementById('rest-error').textContent = 'Indica el nombre del festivo.'; return; }
        const record = { ...existing, id: id || 'rest-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8), kind: restType, staffId, startDate, endDate, title, notes: document.getElementById('rest-notes').value.trim() };
        if (existing?.holidaySource && (existing.startDate !== startDate || existing.title !== title)) record.reviewed = false;
        state.restEvents = restRecords().filter(item => item.id !== id);
        state.restEvents.push(record);
        selectedRestId = record.id;
        saveState(state);
        restModal.hidden = true;
        renderRest();
        if (window.showGlobalToast) window.showGlobalToast('Registro guardado.');
      });
      const holidayImportModal = document.getElementById('holiday-import-modal');
      let holidayMunicipalities = null;
      let holidayYears = null;
      let holidaySelectedMunicipality = null;
      let holidayCandidates = [];
      let holidayRequest = 0;
      function normalizeSearch(value) { return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es'); }
      function municipalitySearchRank(municipality, query) {
        const name = normalizeSearch(municipality.name);
        const province = normalizeSearch(municipality.province_name);
        const code = String(municipality.ine || '');
        if (name === query || code === query) return 0;
        if (name.startsWith(query) || code.startsWith(query)) return 1;
        if (name.includes(query)) return 2;
        if (province === query) return 3;
        if (province.startsWith(query)) return 4;
        if (province.includes(query)) return 5;
        return normalizeSearch(municipality.name + ' ' + municipality.province_name + ' ' + code).includes(query) ? 6 : -1;
      }
      function findMunicipalityMatches(municipalities, query) {
        const normalized = normalizeSearch(query.trim());
        if (normalized.length < 2) return [];
        return municipalities.map(m => ({ municipality: m, rank: municipalitySearchRank(m, normalized) })).filter(item => item.rank >= 0)
          .sort((a,b) => a.rank - b.rank || a.municipality.name.localeCompare(b.municipality.name, 'es') || String(a.municipality.province_name || '').localeCompare(String(b.municipality.province_name || ''), 'es'))
          .slice(0, 30).map(item => item.municipality);
      }
      function clearHolidayPreview() {
        holidayRequest++;
        holidayCandidates = [];
        document.getElementById('holiday-review').hidden = true;
        document.getElementById('holiday-import-confirm').disabled = true;
        document.getElementById('holiday-load').disabled = false;
        document.getElementById('holiday-import-status').textContent = '';
      }
      async function fetchHolidayJson(url) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        try {
          const response = await fetch(url, { signal: controller.signal, credentials: 'omit' });
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return await response.json();
        } finally { clearTimeout(timer); }
      }
      function renderMunicipalitySuggestions() {
        const result = document.getElementById('holiday-municipality-results');
        const query = normalizeSearch(document.getElementById('holiday-municipality').value.trim());
        if (!holidayMunicipalities || query.length < 2) { result.hidden = true; result.innerHTML = ''; return; }
        const matches = findMunicipalityMatches(holidayMunicipalities, query);
        result.innerHTML = matches.length ? matches.map(m => '<button type="button" data-municipality="' + escHtml(m.ine) + '" class="block w-full text-left px-gutter-sm py-2 text-body-sm hover:bg-light-surface-container-low">' + escHtml(m.name) + ' <span class="text-light-outline">· ' + escHtml(m.province_name) + ' · ' + escHtml(m.ine) + '</span></button>').join('') : '<p class="p-gutter-sm text-body-sm text-light-outline">No se han encontrado municipios.</p>';
        result.hidden = false;
        result.querySelectorAll('[data-municipality]').forEach(button => button.addEventListener('click', () => {
          holidaySelectedMunicipality = holidayMunicipalities.find(m => m.ine === button.dataset.municipality) || null;
          if (!holidaySelectedMunicipality) return;
          document.getElementById('holiday-municipality').value = holidaySelectedMunicipality.name;
          document.getElementById('holiday-selected-place').textContent = holidaySelectedMunicipality.name + ' · ' + holidaySelectedMunicipality.province_name + ' · INE ' + holidaySelectedMunicipality.ine;
          result.hidden = true;
          clearHolidayPreview();
        }));
      }
      async function openHolidayImport() {
        holidayImportModal.hidden = false;
        holidaySelectedMunicipality = null;
        document.getElementById('holiday-municipality').value = state.clinic?.city || '';
        document.getElementById('holiday-selected-place').textContent = 'Selecciona un municipio de la lista.';
        document.getElementById('holiday-municipality-results').hidden = true;
        clearHolidayPreview();
        const status = document.getElementById('holiday-import-status');
        status.textContent = 'Cargando municipios y años disponibles…';
        document.getElementById('holiday-load').disabled = true;
        const request = ++holidayRequest;
        try {
          const [municipalities, index] = await Promise.all([
            holidayMunicipalities ? Promise.resolve({ municipalities: holidayMunicipalities }) : fetchHolidayJson('https://festivos.io/v1/ref/municipios.json'),
            holidayYears ? Promise.resolve({ years: holidayYears }) : fetchHolidayJson('https://festivos.io/v1/index.json')
          ]);
          if (request !== holidayRequest || holidayImportModal.hidden) return;
          if (!Array.isArray(municipalities.municipalities) || !Array.isArray(index.years)) throw new Error('Formato no disponible');
          holidayMunicipalities = municipalities.municipalities.filter(m => /^[0-9]{5}$/.test(m.ine) && typeof m.name === 'string');
          holidayYears = index.years.map(Number).filter(year => Number.isInteger(year) && year >= 1900 && year <= 2200).sort((a,b) => b - a);
          if (!holidayYears.length) throw new Error('No hay años disponibles');
          const select = document.getElementById('holiday-year');
          const currentYear = new Date().getFullYear();
          select.innerHTML = holidayYears.map(year => '<option value="' + year + '">' + year + '</option>').join('');
          select.value = String(holidayYears.includes(currentYear) ? currentYear : holidayYears[0]);
          status.textContent = 'Selecciona la localidad y consulta los festivos.';
          document.getElementById('holiday-load').disabled = false;
          renderMunicipalitySuggestions();
        } catch (error) {
          if (request !== holidayRequest || holidayImportModal.hidden) return;
          status.textContent = 'No se pudieron cargar los datos. Comprueba la conexión e inténtalo de nuevo.';
          document.getElementById('holiday-load').disabled = false;
        }
      }
      function holidayName(item) { return typeof item.name === 'string' ? item.name : (item.name?.es || Object.values(item.name || {})[0] || 'Festivo'); }
      function holidayExists(date) { return restRecords().some(record => record.kind === 'holiday' && record.startDate <= date && (record.endDate || record.startDate) >= date); }
      function prepareHolidayCandidates(data, year, ine) {
        if (!Array.isArray(data.holidays) || Number(data.year) !== year || data.municipality?.ine !== ine) throw new Error('Respuesta inesperada');
        return data.holidays.filter(item => typeof item.date === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(item.date) && item.date.startsWith(String(year) + '-')).map(item => ({ date: item.date, title: String(holidayName(item)), level: String(item.level || ''), ref: String(item.source?.ref || ''), url: safeSourceUrl(item.source?.url), localities: Array.isArray(item.localities) ? item.localities.map(String) : [], territory: String(item.territory || '') })).sort((a,b) => a.date.localeCompare(b.date));
      }
      function updateHolidayConfirm() { document.getElementById('holiday-import-confirm').disabled = !document.querySelector('#holiday-candidates input[data-holiday-index]:checked'); }
      async function loadHolidayCandidates() {
        const status = document.getElementById('holiday-import-status');
        const place = holidaySelectedMunicipality;
        const year = Number(document.getElementById('holiday-year').value);
        if (!place || !holidayYears?.includes(year)) { status.textContent = 'Selecciona un municipio de la lista y un año disponible.'; return; }
        clearHolidayPreview();
        const request = ++holidayRequest;
        status.textContent = 'Consultando el calendario…';
        document.getElementById('holiday-load').disabled = true;
        try {
          const data = await fetchHolidayJson('https://festivos.io/v1/' + year + '/municipio/' + encodeURIComponent(place.ine) + '.json');
          if (request !== holidayRequest || holidayImportModal.hidden) return;
          holidayCandidates = prepareHolidayCandidates(data, year, place.ine);
          const localCount = holidayCandidates.filter(item => item.level === 'local').length;
          const partial = data.local_status === 'pending' ? 'Los festivos locales de esta comunidad están pendientes de incorporación. ' : (!localCount ? 'La fuente no contiene festivos locales para este municipio y año. ' : 'La cobertura local puede estar incompleta. ');
          document.getElementById('holiday-coverage').textContent = place.name + ' (' + place.province_name + ') · ' + year + '. ' + partial + 'Comprueba siempre el boletín oficial y las localidades indicadas.';
          const scopeNames = { national: 'Nacional', regional: 'Autonómico', local: 'Local' };
          document.getElementById('holiday-candidates').innerHTML = holidayCandidates.length ? holidayCandidates.map((item, index) => {
            const duplicate = holidayExists(item.date);
            const scope = (scopeNames[item.level] || 'Festivo') + (item.territory ? ' · ' + item.territory : '');
            const source = item.url ? '<a href="' + escHtml(item.url) + '" target="_blank" rel="noopener noreferrer" class="text-light-primary underline">' + escHtml(item.ref || 'Ver boletín') + '</a>' : escHtml(item.ref || 'Referencia no disponible');
            return '<div class="p-gutter-sm flex items-start gap-2"><input type="checkbox" data-holiday-index="' + index + '" class="mt-1" ' + (duplicate ? 'disabled' : (item.localities.length ? '' : 'checked')) + ' aria-label="Seleccionar ' + escHtml(item.title) + '" /><div class="min-w-0 text-body-sm"><p><strong>' + escHtml(restDate(item.date)) + '</strong> · ' + escHtml(item.title) + (duplicate ? ' <span class="text-light-outline">· Ya existe</span>' : '') + '</p><p class="text-label-sm text-light-outline">' + escHtml(scope) + (item.localities.length ? ' · Solo: ' + escHtml(item.localities.join(', ')) : '') + '</p><p class="text-label-sm">' + source + '</p></div></div>';
          }).join('') : '<p class="p-gutter-sm text-body-sm text-light-outline">No hay festivos disponibles para esta localidad y año.</p>';
          document.getElementById('holiday-review').hidden = false;
          document.querySelectorAll('#holiday-candidates input[data-holiday-index]').forEach(input => input.addEventListener('change', updateHolidayConfirm));
          updateHolidayConfirm();
          status.textContent = holidayCandidates.length + (holidayCandidates.length === 1 ? ' festivo encontrado.' : ' festivos encontrados.');
        } catch (error) {
          if (request !== holidayRequest || holidayImportModal.hidden) return;
          status.textContent = 'No se pudo consultar este calendario. Comprueba la conexión o prueba otro año.';
        } finally { if (request === holidayRequest) document.getElementById('holiday-load').disabled = false; }
      }
      document.getElementById('holiday-import-open').addEventListener('click', openHolidayImport);
      const closeHolidayImport = () => { holidayImportModal.hidden = true; clearHolidayPreview(); };
      document.getElementById('holiday-import-close').addEventListener('click', closeHolidayImport);
      document.getElementById('holiday-import-cancel').addEventListener('click', closeHolidayImport);
      document.getElementById('holiday-municipality').addEventListener('input', () => { holidaySelectedMunicipality = null; document.getElementById('holiday-selected-place').textContent = 'Selecciona un municipio de la lista.'; clearHolidayPreview(); renderMunicipalitySuggestions(); });
      document.getElementById('holiday-year').addEventListener('change', clearHolidayPreview);
      document.getElementById('holiday-load').addEventListener('click', () => { if (!holidayMunicipalities || !holidayYears) openHolidayImport(); else loadHolidayCandidates(); });
      document.getElementById('holiday-import-confirm').addEventListener('click', () => {
        if (!holidaySelectedMunicipality) return;
        const selected = [...document.querySelectorAll('#holiday-candidates input[data-holiday-index]:checked')].map(input => holidayCandidates[Number(input.dataset.holidayIndex)]).filter(Boolean);
        const existingDates = new Set(restRecords().filter(record => record.kind === 'holiday').map(record => record.startDate));
        const added = [];
        selected.forEach((item, index) => {
          if (existingDates.has(item.date) || holidayExists(item.date)) return;
          existingDates.add(item.date);
          added.push({ id: 'rest-import-' + Date.now() + '-' + index + '-' + Math.random().toString(36).slice(2, 8), kind: 'holiday', staffId: '', startDate: item.date, endDate: item.date, title: item.title, notes: item.localities.length ? 'Ámbito: ' + item.localities.join(', ') : '', reviewed: false, holidaySource: { provider: 'festivos.io', municipality: holidaySelectedMunicipality.name + ' · ' + holidaySelectedMunicipality.province_name, ine: holidaySelectedMunicipality.ine, ref: item.ref, url: item.url, level: item.level, localities: item.localities } });
        });
        if (!added.length) { document.getElementById('holiday-import-status').textContent = 'No hay festivos nuevos que importar.'; return; }
        state.restEvents = [...restRecords(), ...added];
        saveState(state);
        selectedRestId = added[0].id;
        document.getElementById('rest-search').value = '';
        closeHolidayImport();
        renderRest();
        const skipped = selected.length - added.length;
        if (window.showGlobalToast) window.showGlobalToast(added.length + (added.length === 1 ? ' festivo importado.' : ' festivos importados.') + (skipped ? ' ' + skipped + ' con fecha repetida omitidos.' : '') + ' Pendientes de revisión.');
      });
      function renderRest() { renderRestTabs(); renderRestFilter(); renderMiniCalendar(); renderRestList(); renderRestDetail(); }
      document.getElementById('rest-new').addEventListener('click', () => openRestModal(null));
      document.getElementById('rest-modal-close').addEventListener('click', () => { restModal.hidden = true; });
      document.getElementById('rest-cancel').addEventListener('click', () => { restModal.hidden = true; });
      document.getElementById('rest-search').addEventListener('input', () => { renderRestList(); renderRestDetail(); });
      document.getElementById('rest-staff-filter').addEventListener('change', () => { renderMiniCalendar(); renderRestList(); renderRestDetail(); });
      document.getElementById('rest-calendar-open').addEventListener('click', () => { restYear = new Date().getFullYear(); renderYearCalendar(); document.getElementById('rest-year-modal').hidden = false; });
      document.getElementById('rest-year-close').addEventListener('click', () => { document.getElementById('rest-year-modal').hidden = true; });
      document.getElementById('rest-year-prev').addEventListener('click', () => { restYear--; renderYearCalendar(); });
      document.getElementById('rest-year-next').addEventListener('click', () => { restYear++; renderYearCalendar(); });
      document.getElementById('rest-print').addEventListener('click', () => {
        const records = visibleRestRecords();
        const holiday = restType === 'holiday';
        const head = holiday
          ? '<tr class="text-left text-label-sm uppercase text-light-outline border-b border-light-outline-variant"><th class="px-gutter-sm py-1.5">Festivo</th><th class="px-gutter-sm py-1.5">Fecha</th><th class="px-gutter-sm py-1.5">Notas</th></tr>'
          : '<tr class="text-left text-label-sm uppercase text-light-outline border-b border-light-outline-variant"><th class="px-gutter-sm py-1.5">Empleado</th><th class="px-gutter-sm py-1.5">Fechas</th><th class="px-gutter-sm py-1.5">Detalle</th><th class="px-gutter-sm py-1.5">Notas</th></tr>';
        const rows = records.map(record => holiday
          ? '<tr class="align-top"><td class="px-gutter-sm py-1.5 font-medium">' + escHtml(record.title) + '</td><td class="px-gutter-sm py-1.5 font-mono whitespace-nowrap">' + escHtml(restDates(record)) + '</td><td class="px-gutter-sm py-1.5">' + escHtml(record.notes || '—') + '</td></tr>'
          : '<tr class="align-top"><td class="px-gutter-sm py-1.5 font-medium">' + escHtml(restStaffName(record.staffId)) + '</td><td class="px-gutter-sm py-1.5 font-mono whitespace-nowrap">' + escHtml(restDates(record)) + '</td><td class="px-gutter-sm py-1.5">' + escHtml(record.title || REST_TYPES[record.kind].tab) + '</td><td class="px-gutter-sm py-1.5">' + escHtml(record.notes || '—') + '</td></tr>').join('');
        openPreviewModal({
          title: 'Listado de ' + REST_TYPES[restType].tab.toLowerCase(),
          subtitle: state.clinic.name + ' · ' + records.length + (records.length === 1 ? ' registro' : ' registros'),
          html: records.length ? '<table class="w-full border-collapse"><thead>' + head + '</thead><tbody class="divide-y divide-light-outline-variant">' + rows + '</tbody></table>' : '<p class="text-light-outline">No hay registros que coincidan con el filtro actual.</p>',
        });
      });
      let restLastClick = { id: null, time: 0 };
      document.getElementById('rest-list').addEventListener('click', event => {
        const button = event.target.closest('[data-rest-id]');
        if (!button) return;
        const now = Date.now();
        const isDouble = button.dataset.restId === restLastClick.id && (now - restLastClick.time) < 400;
        restLastClick = { id: button.dataset.restId, time: now };
        if (isDouble) { const record = restRecords().find(item => item.id === button.dataset.restId && item.kind === restType); if (record) openRestModal(record); return; }
        selectedRestId = button.dataset.restId;
        renderRestList(); renderRestDetail();
      });
      renderRest();
    </script>
  </body>
</html>`;
const target = path.join(root, 'screens/equipo-descanso/EquipoDescanso.html');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, html, 'utf8');
console.log('Generated: screens/equipo-descanso/EquipoDescanso.html', Buffer.byteLength(html), 'bytes');
