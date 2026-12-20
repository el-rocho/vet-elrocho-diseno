import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../prototype');
const html = `${renderHead('Equipo · Horario')}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar('horario')}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div><h1 class="font-headline text-headline-lg text-light-on-surface">Equipo · Horario</h1><p class="text-body-sm text-light-outline">Configura los días y tramos de trabajo habituales de cada empleado.</p></div>
              <div id="schedule-editor" class="space-y-gutter-md"></div>
            </section>
            <aside class="space-y-gutter-md min-w-0">
              <div id="schedule-summary" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></div>
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                <div class="flex items-center justify-between gap-2"><h2 class="font-headline text-title-md text-light-on-surface">Personal</h2><a href="../equipo-personal/EquipoPersonal.html" class="text-label-md text-light-primary">Gestionar</a></div>
                <input id="schedule-search" type="search" placeholder="Buscar empleado..." aria-label="Buscar empleado" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" />
                <select id="schedule-status" aria-label="Filtrar personal" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"><option value="active">Personal activo</option><option value="all">Todo el personal</option></select>
                <div id="schedule-staff-list" class="space-y-1"></div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
    <script>
${renderCoreRuntimeJs()}
      initShell();
      const WEEK_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
      const scheduleDrafts = Object.create(null);
      let scheduleSelectedId = (state.staff || []).find(s => s.active !== false)?.id || (state.staff || [])[0]?.id || null;
      function emptyWeek() { return WEEK_DAYS.map(() => []); }
      function savedWeek(id) {
        const stored = state.staffSchedules?.[id];
        return WEEK_DAYS.map((_, day) => Array.isArray(stored?.[day]) ? stored[day].map(slot => ({ start: String(slot.start || ''), end: String(slot.end || '') })) : []);
      }
      function draftWeek(id) { return scheduleDrafts[id] || (scheduleDrafts[id] = savedWeek(id)); }
      function timeMinutes(value) { const m = /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.exec(value); return m ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3)) : null; }
      function validateWeek(week) {
        for (let d = 0; d < WEEK_DAYS.length; d++) {
          const intervals = [];
          for (const slot of week[d]) {
            const start = timeMinutes(slot.start), end = timeMinutes(slot.end);
            if (start === null || end === null) return WEEK_DAYS[d] + ': completa las horas de inicio y fin.';
            if (start >= end) return WEEK_DAYS[d] + ': la hora de fin debe ser posterior a la de inicio.';
            intervals.push({ start, end });
          }
          intervals.sort((a, b) => a.start - b.start);
          if (intervals.some((slot, index) => index > 0 && slot.start < intervals[index - 1].end)) return WEEK_DAYS[d] + ': hay tramos que se solapan.';
        }
        return '';
      }
      function weekMinutes(week) { return week.reduce((total, day) => total + day.reduce((sum, slot) => { const start = timeMinutes(slot.start), end = timeMinutes(slot.end); return sum + (start !== null && end !== null && end > start ? end - start : 0); }, 0), 0); }
      function durationText(minutes) { return Math.floor(minutes / 60) + ' h' + (minutes % 60 ? ' ' + String(minutes % 60).padStart(2, '0') + ' min' : ''); }
      function isDirty(id) { return JSON.stringify(draftWeek(id)) !== JSON.stringify(savedWeek(id)); }
      function currentEmployee() { return (state.staff || []).find(s => s.id === scheduleSelectedId); }
      function renderScheduleStaff() {
        const query = document.getElementById('schedule-search').value.trim().toLocaleLowerCase('es');
        const all = document.getElementById('schedule-status').value === 'all';
        const employees = (state.staff || []).filter(s => (all || s.active !== false) && (s.name + ' ' + (s.category || '')).toLocaleLowerCase('es').includes(query)).sort((a,b) => a.name.localeCompare(b.name, 'es'));
        document.getElementById('schedule-staff-list').innerHTML = employees.length ? employees.map(s => \`<button type="button" data-schedule-staff="\${escHtml(s.id)}" class="w-full text-left flex items-center justify-between gap-2 px-gutter-sm py-gutter-sm rounded \${s.id === scheduleSelectedId ? 'bg-light-secondary-container text-light-on-secondary-container' : 'hover:bg-light-surface-container-low'}"><span class="min-w-0"><span class="block text-body-sm font-medium truncate">\${escHtml(s.name)}</span><span class="block text-label-sm text-light-outline truncate">\${escHtml(s.category || 'Personal')}\${s.active === false ? ' · Baja' : ''}</span></span>\${isDirty(s.id) ? '<span class="text-[11px] text-light-primary shrink-0">Sin guardar</span>' : ''}</button>\`).join('') : '<p class="text-body-sm text-light-outline">No hay empleados que coincidan.</p>';
        document.querySelectorAll('[data-schedule-staff]').forEach(button => button.addEventListener('click', () => { scheduleSelectedId = button.dataset.scheduleStaff; renderSchedule(); }));
      }
      function renderScheduleSummary() {
        const employee = currentEmployee();
        const summary = document.getElementById('schedule-summary');
        if (!employee) { summary.innerHTML = '<p class="text-body-sm text-light-outline">Selecciona un empleado para consultar su horario.</p>'; return; }
        const week = draftWeek(employee.id);
        const days = week.filter(day => day.length).length;
        summary.innerHTML = \`<div><p class="text-label-sm uppercase text-light-outline">Resumen semanal</p><h2 class="font-headline text-title-md text-light-on-surface">\${escHtml(employee.name)}</h2><p class="text-body-sm text-light-outline">\${escHtml(employee.role || employee.category || 'Personal')}\${employee.active === false ? ' · Baja' : ''}</p></div><div class="grid grid-cols-2 gap-gutter-sm border-t border-light-outline-variant pt-gutter-md"><div><p class="text-label-sm text-light-outline">Horas semanales</p><p class="font-headline text-title-md">\${durationText(weekMinutes(week))}</p></div><div><p class="text-label-sm text-light-outline">Días con horario</p><p class="font-headline text-title-md">\${days} / 7</p></div></div><p class="text-label-sm text-light-outline">\${isDirty(employee.id) ? 'Hay cambios pendientes de guardar.' : 'Horario guardado.'}</p>\`;
      }
      function renderScheduleEditor() {
        const employee = currentEmployee();
        const editor = document.getElementById('schedule-editor');
        if (!employee) { editor.innerHTML = '<div class="p-gutter-lg rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm text-light-outline">Añade o selecciona un empleado para configurar su horario.</div>'; return; }
        const week = draftWeek(employee.id);
        editor.innerHTML = \`<div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
          <div class="flex flex-wrap items-start justify-between gap-gutter-sm"><div><h2 class="font-headline text-title-md text-light-on-surface">Horario semanal · \${escHtml(employee.name)}</h2><p class="text-body-sm text-light-outline">Añade los tramos de cada día; un día sin tramos es un día libre.</p></div><span id="schedule-total" class="px-2 py-1 rounded bg-light-secondary-container text-light-on-secondary-container text-label-sm">\${durationText(weekMinutes(week))} / semana</span></div>
          \${employee.active === false ? '<p class="text-label-sm text-light-outline">Empleado de baja: puedes consultar su horario guardado.</p>' : ''}
          <div class="flex flex-wrap items-center gap-gutter-sm"><button type="button" id="copy-monday" \${employee.active === false ? 'disabled' : ''} class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md hover:bg-light-surface-container-low disabled:opacity-40">Copiar lunes a martes–viernes</button><span class="text-label-sm text-light-outline">Se sustituyen los tramos de esos días.</span></div>
          <div class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/40 space-y-2"><label for="copy-source-staff" class="block text-label-md text-light-on-surface">Copiar horario de otro empleado</label><div class="flex flex-wrap gap-2"><select id="copy-source-staff" \${employee.active === false ? 'disabled' : ''} class="min-w-0 flex-1 h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"><option value="">Seleccionar empleado</option>\${(state.staff || []).filter(s => s.id !== employee.id && Array.isArray(state.staffSchedules?.[s.id])).sort((a,b) => a.name.localeCompare(b.name, 'es')).map(s => '<option value="' + escHtml(s.id) + '">' + escHtml(s.name) + (s.active === false ? ' · Baja' : '') + '</option>').join('')}</select><button type="button" id="copy-staff-schedule" \${employee.active === false ? 'disabled' : ''} class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md hover:bg-light-surface-container-lowest disabled:opacity-40">Copiar horario</button></div><p class="text-label-sm text-light-outline">Se copia el horario guardado y se sustituyen los tramos del empleado seleccionado. Después puedes revisarlo y guardarlo.</p></div>
          <div class="grid grid-cols-1 xl:grid-cols-2 gap-gutter-sm">\${week.map((slots, day) => \`<div class="min-w-0 rounded border border-light-outline-variant bg-light-surface-container-low/40 p-gutter-sm space-y-2"><div class="flex items-center justify-between"><h3 class="font-headline text-title-sm">\${WEEK_DAYS[day]}</h3><span data-day-total="\${day}" class="text-label-sm text-light-outline">\${slots.length ? durationText(weekMinutes([slots])) : 'Libre'}</span></div><div class="space-y-2">\${slots.map((slot, index) => \`<div class="flex items-end gap-2 min-w-0"><label class="min-w-0 flex-1 text-label-sm text-light-outline">Desde<input type="time" data-day="\${day}" data-slot="\${index}" data-field="start" value="\${escHtml(slot.start)}" \${employee.active === false ? 'disabled' : ''} aria-label="\${WEEK_DAYS[day]}, tramo \${index + 1}, desde" class="block w-full h-9 px-1 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-body-sm text-light-on-surface" /></label><label class="min-w-0 flex-1 text-label-sm text-light-outline">Hasta<input type="time" data-day="\${day}" data-slot="\${index}" data-field="end" value="\${escHtml(slot.end)}" \${employee.active === false ? 'disabled' : ''} aria-label="\${WEEK_DAYS[day]}, tramo \${index + 1}, hasta" class="block w-full h-9 px-1 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-body-sm text-light-on-surface" /></label><button type="button" data-remove-day="\${day}" data-remove-slot="\${index}" \${employee.active === false ? 'disabled' : ''} aria-label="Eliminar tramo \${index + 1} de \${WEEK_DAYS[day]}" class="w-9 h-9 shrink-0 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-lowest disabled:opacity-40"><span class="material-symbols-outlined text-[18px]">close</span></button></div>\`).join('')}</div><button type="button" data-add-day="\${day}" \${employee.active === false ? 'disabled' : ''} class="h-8 w-full rounded border border-dashed border-light-outline-variant text-label-md text-light-primary hover:bg-light-surface-container-lowest disabled:opacity-40">+ Añadir tramo</button></div>\`).join('')}</div>
          <p id="schedule-error" role="status" class="text-label-sm text-status-urgent-fg"></p><div class="flex flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant pt-gutter-md"><p class="text-label-sm text-light-outline">Cada tramo debe empezar y terminar el mismo día.</p><button id="schedule-save" type="button" \${employee.active === false ? 'disabled' : ''} class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container disabled:opacity-40">Guardar horario</button></div></div>\`;
        editor.querySelectorAll('input[data-field]').forEach(input => input.addEventListener('input', () => {
          const day = Number(input.dataset.day);
          week[day][Number(input.dataset.slot)][input.dataset.field] = input.value;
          editor.querySelector('[data-day-total="' + day + '"]').textContent = durationText(weekMinutes([week[day]]));
          document.getElementById('schedule-total').textContent = durationText(weekMinutes(week)) + ' / semana';
          document.getElementById('schedule-error').textContent = '';
          renderScheduleSummary();
        }));
        editor.querySelectorAll('[data-add-day]').forEach(button => button.addEventListener('click', () => { week[Number(button.dataset.addDay)].push({ start: '', end: '' }); renderSchedule(); }));
        editor.querySelectorAll('[data-remove-day]').forEach(button => button.addEventListener('click', () => { week[Number(button.dataset.removeDay)].splice(Number(button.dataset.removeSlot), 1); renderSchedule(); }));
        document.getElementById('copy-monday').addEventListener('click', () => {
          if (!week[0].length) { document.getElementById('schedule-error').textContent = 'Añade primero los tramos del lunes.'; return; }
          const error = validateWeek([week[0], ...emptyWeek().slice(1)]);
          if (error) { document.getElementById('schedule-error').textContent = error; return; }
          if (week.slice(1, 5).some(day => day.length) && !confirm('¿Sustituir los tramos de martes a viernes por los del lunes?')) return;
          for (let day = 1; day <= 4; day++) week[day] = week[0].map(slot => ({ ...slot }));
          renderSchedule();
        });
        document.getElementById('copy-staff-schedule').addEventListener('click', () => {
          const sourceId = document.getElementById('copy-source-staff').value;
          const source = (state.staff || []).find(s => s.id === sourceId && s.id !== employee.id);
          if (!source || !Array.isArray(state.staffSchedules?.[source.id])) { document.getElementById('schedule-error').textContent = 'Selecciona un empleado con un horario guardado.'; return; }
          if ((week.some(day => day.length) || isDirty(employee.id)) && !confirm('¿Sustituir el horario de ' + employee.name + ' por el horario guardado de ' + source.name + '?')) return;
          scheduleDrafts[employee.id] = savedWeek(source.id);
          renderSchedule();
        });
        document.getElementById('schedule-save').addEventListener('click', () => {
          const error = validateWeek(week);
          if (error) { document.getElementById('schedule-error').textContent = error; return; }
          state.staffSchedules = state.staffSchedules || {};
          state.staffSchedules[employee.id] = week.map(day => day.map(slot => ({ ...slot })).sort((a,b) => a.start.localeCompare(b.start)));
          scheduleDrafts[employee.id] = savedWeek(employee.id);
          saveState(state);
          renderSchedule();
          if (window.showGlobalToast) window.showGlobalToast('Horario de ' + employee.name + ' guardado.');
        });
      }
      function renderSchedule() { renderScheduleStaff(); renderScheduleEditor(); renderScheduleSummary(); }
      document.getElementById('schedule-search').addEventListener('input', renderScheduleStaff);
      document.getElementById('schedule-status').addEventListener('change', renderScheduleStaff);
      renderSchedule();
    </script>
  </body>
</html>`;
const target = path.join(root, 'screens/equipo-horario/EquipoHorario.html');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, html, 'utf8');
console.log('Generated: screens/equipo-horario/EquipoHorario.html', Buffer.byteLength(html), 'bytes');
