import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../prototype');
const html = `${renderHead('Configuración · Usuarios')}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar('usuarios')}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div><h1 class="font-headline text-headline-lg text-light-on-surface">Configuración · Usuarios</h1>
                  <p class="text-body-sm text-light-outline">Gestiona el administrador principal y el acceso del personal de la clínica.</p></div>
                <input id="users-search" type="search" placeholder="Buscar empleado..." aria-label="Buscar empleado" class="h-9 w-56 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm" />
              </div>
              <div class="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm text-light-on-surface-variant">Los niveles de acceso están disponibles para su diseño; los permisos concretos de cada nivel están pendientes de definir.</div>
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_140px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline"><span>Usuario</span><span>Nivel de acceso</span><span>Acceso</span></div>
                <button type="button" id="principal-admin-row" class="w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_140px] gap-gutter-sm px-gutter-md py-gutter-md items-center border-b border-light-outline-variant hover:bg-light-surface-container-low"><span><span class="block font-medium text-body-sm">Administrador principal</span><span class="block text-label-sm text-light-outline">Cuenta independiente del personal</span></span><span class="text-body-sm">Administrador</span><span class="text-label-sm text-light-on-surface-variant">Autorizado · Permanente</span></button>
                <div id="users-list" class="divide-y divide-light-outline-variant"></div>
              </div>
              <a href="../equipo-personal/EquipoPersonal.html" class="inline-flex items-center gap-1 text-label-lg text-light-primary"><span class="material-symbols-outlined text-[18px]">badge</span>Gestionar personal</a>
            </section>
            <aside id="users-detail" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>
        </main>
      </div>
    </div>
    <script>
${renderCoreRuntimeJs()}
      initShell();
      const accessLevels = ['Administrador', 'Veterinario', 'Auxiliar veterinario', 'Administrativo'];
      let selectedUserId = null;
      function accessFor(id) { return (state.userAccess && state.userAccess[id]) || {}; }
      function isAuthorized(staff) { return staff.active !== false && accessFor(staff.id).enabled === true; }
      function renderUsers() {
        const query = document.getElementById('users-search').value.trim().toLocaleLowerCase('es');
        const employees = (state.staff || []).filter(s => (s.name + ' ' + (s.category || '')).toLocaleLowerCase('es').includes(query)).sort((a,b) => a.name.localeCompare(b.name, 'es'));
        const principalRow = document.getElementById('principal-admin-row');
        const showPrincipal = !query || 'administrador principal cuenta independiente del personal'.includes(query);
        principalRow.hidden = !showPrincipal;
        if (selectedUserId !== null && !employees.some(s => s.id === selectedUserId)) selectedUserId = showPrincipal ? null : (employees[0]?.id || null);
        if (selectedUserId === null && !showPrincipal && employees.length) selectedUserId = employees[0].id;
        principalRow.classList.toggle('bg-light-secondary-container/35', selectedUserId === null);
        document.getElementById('users-list').innerHTML = employees.length ? employees.map(s => {
          const access = accessFor(s.id);
          const status = s.active === false ? 'Empleado de baja' : (isAuthorized(s) ? 'Autorizado' : 'Sin acceso');
          return \`<button type="button" data-user-id="\${escHtml(s.id)}" class="w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_140px] gap-gutter-sm px-gutter-md py-gutter-md items-center \${s.id === selectedUserId ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low'}"><span class="min-w-0"><span class="block font-medium text-body-sm truncate">\${escHtml(s.name)}</span><span class="block text-label-sm text-light-outline">\${escHtml(s.category || 'Personal')}</span></span><span class="text-body-sm">\${escHtml(access.level || 'Sin asignar')}</span><span class="text-label-sm text-light-on-surface-variant">\${status}</span></button>\`;
        }).join('') : (showPrincipal ? '' : '<p class="p-gutter-lg text-body-sm text-light-outline">No hay usuarios que coincidan con la búsqueda.</p>');
        document.querySelectorAll('[data-user-id]').forEach(button => button.addEventListener('click', () => { selectedUserId = button.dataset.userId; renderUsers(); }));
        renderUserDetail();
      }
      function renderUserDetail() {
        const panel = document.getElementById('users-detail');
        if (selectedUserId === null && !document.getElementById('principal-admin-row').hidden) {
          panel.innerHTML = '<div><p class="text-label-sm uppercase text-light-outline">Cuenta permanente</p><h2 class="font-headline text-title-md text-light-on-surface">Administrador principal</h2><p class="text-body-sm text-light-outline">Independiente de la tabla de empleados</p></div><div class="border-t border-light-outline-variant pt-gutter-md space-y-gutter-sm text-body-sm"><p><strong>Nivel:</strong> Administrador</p><p><strong>Acceso:</strong> Autorizado</p><p class="text-light-on-surface-variant">Esta cuenta permanece activa y no se puede eliminar ni cambiar de nivel. Las bajas y eliminaciones de empleados no la afectan.</p><p class="text-label-sm text-light-outline">El inicio de sesión y las credenciales se definirán en la aplicación real.</p></div>';
          return;
        }
        const employee = (state.staff || []).find(s => s.id === selectedUserId);
        if (!employee) { panel.innerHTML = '<p class="text-body-sm text-light-outline">Selecciona un empleado para configurar su acceso.</p>'; return; }
        const access = accessFor(employee.id);
        const active = employee.active !== false;
        panel.innerHTML = \`<div><p class="text-label-sm uppercase text-light-outline">Acceso del empleado</p><h2 class="font-headline text-title-md text-light-on-surface">\${escHtml(employee.name)}</h2><p class="text-body-sm text-light-outline">\${escHtml(employee.category || 'Personal')}</p></div>
          <p class="text-body-sm text-light-on-surface-variant">\${escHtml(employee.email || 'Sin correo en la ficha de personal')}</p>
          \${!active ? '<p class="text-body-sm text-status-urgent-fg">Empleado de baja: acceso no disponible.</p>' : ''}
          <form id="user-access-form" class="space-y-gutter-md border-t border-light-outline-variant pt-gutter-md">
            <label for="user-level" class="block text-label-md text-light-on-surface">Nivel de acceso</label>
            <select id="user-level" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm"><option value="">Seleccionar nivel</option>\${accessLevels.map(level => '<option value="' + escHtml(level) + '"' + (access.level === level ? ' selected' : '') + '>' + escHtml(level) + '</option>').join('')}</select>
            <label class="flex items-center gap-2 text-body-sm"><input id="user-enabled" type="checkbox" \${access.enabled && active ? 'checked' : ''} \${active ? '' : 'disabled'} /> Autorizar acceso</label>
            <p class="text-label-sm text-light-outline">Permisos por nivel pendientes de definir. Esta configuración es una simulación sin inicio de sesión real.</p>
            <p id="user-feedback" class="text-label-sm text-status-urgent-fg" role="status"></p>
            <button type="submit" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar acceso</button>
          </form>\`;
        document.getElementById('user-access-form').addEventListener('submit', event => {
          event.preventDefault();
          const level = document.getElementById('user-level').value;
          const enabled = active && document.getElementById('user-enabled').checked;
          if (enabled && !accessLevels.includes(level)) { document.getElementById('user-feedback').textContent = 'Selecciona un nivel para autorizar el acceso.'; return; }
          state.userAccess = state.userAccess || {};
          state.userAccess[employee.id] = { level, enabled };
          saveState(state);
          renderUsers();
          if (window.showGlobalToast) window.showGlobalToast('Acceso actualizado.');
        });
      }
      document.getElementById('principal-admin-row').addEventListener('click', () => { selectedUserId = null; renderUsers(); });
      document.getElementById('users-search').addEventListener('input', renderUsers);
      renderUsers();
    </script>
  </body>
</html>`;
const target = path.join(root, 'screens/configuracion-usuarios/ConfiguracionUsuarios.html');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, html, 'utf8');
console.log('Generated: screens/configuracion-usuarios/ConfiguracionUsuarios.html', Buffer.byteLength(html), 'bytes');
