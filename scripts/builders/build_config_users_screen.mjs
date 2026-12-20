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
                <input id="users-search" type="search" placeholder="Buscar usuario..." aria-label="Buscar usuario" class="h-9 w-56 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm" />
              </div>
              <div class="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm text-light-on-surface-variant">Los niveles de acceso están disponibles para su diseño; los permisos concretos de cada nivel están pendientes de definir.</div>
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_140px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline"><span>Usuario</span><span>Nivel de acceso</span><span>Acceso</span></div>
                <button type="button" id="principal-admin-row" class="w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_140px] gap-gutter-sm px-gutter-md py-gutter-md items-center border-b border-light-outline-variant hover:bg-light-surface-container-low"><span><span id="principal-admin-name" class="block font-medium text-body-sm">administrador</span><span class="block text-label-sm text-light-outline">Administrador principal · Cuenta independiente del personal</span></span><span class="text-body-sm">Administrador</span><span class="text-label-sm text-light-on-surface-variant">Autorizado · Permanente</span></button>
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
      function principalAccount() { return state.principalAccount || {}; }
      function principalName() { return String(principalAccount().name || '').trim() || 'administrador'; }
      function accessFor(id) { return (state.userAccess && state.userAccess[id]) || {}; }
      function isAuthorized(staff) { return staff.active !== false && accessFor(staff.id).enabled === true; }
      function renderUsers() {
        const query = document.getElementById('users-search').value.trim().toLocaleLowerCase('es');
        const employees = (state.staff || []).filter(s => (s.name + ' ' + (s.category || '')).toLocaleLowerCase('es').includes(query)).sort((a,b) => a.name.localeCompare(b.name, 'es'));
        const principalRow = document.getElementById('principal-admin-row');
        document.getElementById('principal-admin-name').textContent = principalName();
        const showPrincipal = !query || (principalName() + ' administrador principal cuenta independiente del personal').toLocaleLowerCase('es').includes(query);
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
          panel.innerHTML = \`<div><p class="text-label-sm uppercase text-light-outline">Cuenta permanente</p><h2 class="font-headline text-title-md text-light-on-surface">Administrador principal</h2><p class="text-body-sm text-light-outline">Independiente de la tabla de empleados</p></div>
            <form id="principal-name-form" class="border-t border-light-outline-variant pt-gutter-md space-y-gutter-sm"><label for="principal-name-input" class="block text-label-md">Nombre de usuario</label><input id="principal-name-input" maxlength="60" required value="\${escHtml(principalName())}" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" /><p id="principal-name-error" role="status" class="text-label-sm text-status-urgent-fg"></p><button type="submit" class="w-full h-9 rounded border border-light-outline-variant text-label-lg hover:bg-light-surface-container-low">Guardar nombre</button></form>
            <div class="text-body-sm space-y-1"><p><strong>Nivel:</strong> Administrador · <strong>Acceso:</strong> Autorizado</p><p class="text-light-on-surface-variant">Esta cuenta no se puede eliminar, desactivar ni cambiar de nivel.</p></div><div id="user-security"></div>\`;
          document.getElementById('principal-name-form').addEventListener('submit', event => {
            event.preventDefault();
            const name = document.getElementById('principal-name-input').value.trim();
            if (!name) { document.getElementById('principal-name-error').textContent = 'Indica un nombre de usuario.'; return; }
            state.principalAccount = { ...principalAccount(), name };
            saveState(state);
            renderUsers();
            if (window.showGlobalToast) window.showGlobalToast('Nombre de usuario actualizado.');
          });
          renderSecurity(null, true);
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
          </form><div id="user-security"></div>\`;
        document.getElementById('user-access-form').addEventListener('submit', event => {
          event.preventDefault();
          const level = document.getElementById('user-level').value;
          const enabled = active && document.getElementById('user-enabled').checked;
          if (enabled && !accessLevels.includes(level)) { document.getElementById('user-feedback').textContent = 'Selecciona un nivel para autorizar el acceso.'; return; }
          state.userAccess = state.userAccess || {};
          state.userAccess[employee.id] = { ...accessFor(employee.id), level, enabled };
          saveState(state);
          renderUsers();
          if (window.showGlobalToast) window.showGlobalToast('Acceso actualizado.');
        });
        renderSecurity(employee.id, isAuthorized(employee));
      }
      function renderSecurity(staffId, available) {
        const container = document.getElementById('user-security');
        const getRecord = () => staffId === null ? principalAccount() : accessFor(staffId);
        const security = getRecord().security || {};
        const storeSecurity = updates => {
          const record = getRecord();
          const updated = { ...record, security: { ...(record.security || {}), ...updates } };
          if (staffId === null) state.principalAccount = updated;
          else { state.userAccess = state.userAccess || {}; state.userAccess[staffId] = updated; }
          saveState(state);
        };
        container.innerHTML = \`<div class="border-t border-light-outline-variant pt-gutter-md space-y-gutter-sm">
          <h3 class="font-headline text-title-sm">Contraseña y doble factor</h3>
          <p class="text-label-sm text-light-outline">Simulación: no guardes contraseñas reales. No se realiza ninguna autenticación ni se almacenan contraseñas o claves.</p>
          \${!available ? '<p class="text-label-sm text-light-outline">Autoriza primero el acceso del empleado para configurar estas opciones.</p>' : ''}
          <div class="flex items-center justify-between gap-2 text-body-sm"><span>Contraseña: <strong>\${security.passwordConfigured ? 'configurada (simulación)' : 'sin configurar'}</strong></span><button type="button" id="security-password-toggle" \${available ? '' : 'disabled'} class="text-label-md text-light-primary disabled:opacity-40">\${security.passwordConfigured ? 'Cambiar' : 'Configurar'}</button></div>
          <form id="security-password-form" hidden class="space-y-2 p-gutter-sm rounded bg-light-surface-container-low">
            \${security.passwordConfigured ? '<label for="security-current" class="block text-label-sm">Contraseña actual (simulada)</label><input id="security-current" type="password" autocomplete="off" required class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant text-body-sm" />' : ''}
            <label for="security-new" class="block text-label-sm">Nueva contraseña</label><input id="security-new" type="password" autocomplete="off" required minlength="12" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant text-body-sm" />
            <label for="security-confirm" class="block text-label-sm">Confirmar nueva contraseña</label><input id="security-confirm" type="password" autocomplete="off" required minlength="12" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant text-body-sm" />
            <label class="flex items-center gap-2 text-label-sm"><input id="security-show" type="checkbox" /> Mostrar contraseñas</label>
            <p class="text-label-sm text-light-outline">Mínimo 12 caracteres. La contraseña actual es solo un campo de muestra y no se verifica.</p>
            <p id="security-password-error" role="status" class="text-label-sm text-status-urgent-fg"></p>
            <div class="flex gap-2"><button type="submit" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md">Guardar</button><button type="button" id="security-password-cancel" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md">Cancelar</button></div>
          </form>
          <div class="flex items-center justify-between gap-2 text-body-sm"><span>Doble factor: <strong>\${security.twoFactorEnabled ? 'activado (simulación)' : 'desactivado'}</strong></span><button type="button" id="security-factor-toggle" \${available ? '' : 'disabled'} class="text-label-md text-light-primary disabled:opacity-40">\${security.twoFactorEnabled ? 'Desactivar' : 'Configurar'}</button></div>
          <form id="security-factor-form" hidden class="space-y-2 p-gutter-sm rounded bg-light-surface-container-low">
            <p class="text-label-sm text-light-on-surface-variant">\${security.twoFactorEnabled ? 'Para simular la desactivación, introduce el código de prueba.' : 'En la aplicación real se vincularía una aplicación autenticadora mediante un código QR o una clave. Aquí no se genera ninguna clave.'}</p>
            \${security.twoFactorEnabled ? '' : '<div class="flex items-center gap-2 text-light-outline"><span class="material-symbols-outlined text-[34px]" aria-hidden="true">qr_code_2</span><span class="text-label-sm">Vista de ejemplo: QR no escaneable y sin clave real</span></div>'}
            <label for="security-code" class="block text-label-sm">Código de 6 dígitos</label><input id="security-code" type="text" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]{6}" required class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant font-mono text-body-sm" />
            <p class="text-label-sm text-light-outline">Código de demostración: <strong>123456</strong>. No protege ninguna cuenta real.</p>
            <p id="security-factor-error" role="status" class="text-label-sm text-status-urgent-fg"></p>
            <div class="flex gap-2"><button type="submit" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md">\${security.twoFactorEnabled ? 'Confirmar desactivación' : 'Activar doble factor'}</button><button type="button" id="security-factor-cancel" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md">Cancelar</button></div>
          </form>
          \${security.twoFactorEnabled ? '<details class="text-label-sm text-light-on-surface-variant"><summary class="cursor-pointer text-light-primary">Códigos de recuperación (ejemplo)</summary><p class="mt-1">La aplicación real proporcionará códigos de un solo uso. Estos textos son ilustrativos y no permiten recuperar el acceso.</p><p class="font-mono mt-1">DEMO-0001 · DEMO-0002 · DEMO-0003</p></details>' : ''}
          </div>\`;
        const passwordForm = document.getElementById('security-password-form');
        const factorForm = document.getElementById('security-factor-form');
        const resetPasswordForm = () => { passwordForm.reset(); passwordForm.querySelectorAll('input[data-password], input[type="password"]').forEach(input => { input.type = 'password'; }); document.getElementById('security-password-error').textContent = ''; };
        document.getElementById('security-password-toggle').addEventListener('click', () => { passwordForm.hidden = !passwordForm.hidden; factorForm.hidden = true; factorForm.reset(); resetPasswordForm(); });
        document.getElementById('security-password-cancel').addEventListener('click', () => { resetPasswordForm(); passwordForm.hidden = true; });
        document.getElementById('security-show').addEventListener('change', event => { passwordForm.querySelectorAll('input[type="password"], input[data-password]').forEach(input => { input.dataset.password = 'true'; input.type = event.target.checked ? 'text' : 'password'; }); });
        passwordForm.addEventListener('submit', event => {
          event.preventDefault();
          const pass = document.getElementById('security-new').value;
          if (pass.length < 12) { document.getElementById('security-password-error').textContent = 'Usa al menos 12 caracteres.'; return; }
          if (pass !== document.getElementById('security-confirm').value) { document.getElementById('security-password-error').textContent = 'Las contraseñas no coinciden.'; return; }
          storeSecurity({ passwordConfigured: true });
          passwordForm.reset();
          renderSecurity(staffId, available);
          if (window.showGlobalToast) window.showGlobalToast('Contraseña configurada en la simulación.');
        });
        document.getElementById('security-factor-toggle').addEventListener('click', () => { factorForm.hidden = !factorForm.hidden; resetPasswordForm(); passwordForm.hidden = true; factorForm.reset(); document.getElementById('security-factor-error').textContent = ''; });
        document.getElementById('security-factor-cancel').addEventListener('click', () => { factorForm.reset(); factorForm.hidden = true; document.getElementById('security-factor-error').textContent = ''; });
        factorForm.addEventListener('submit', event => {
          event.preventDefault();
          if (document.getElementById('security-code').value !== '123456') { document.getElementById('security-factor-error').textContent = 'Código de prueba incorrecto.'; return; }
          storeSecurity({ twoFactorEnabled: !security.twoFactorEnabled });
          factorForm.reset();
          renderSecurity(staffId, available);
          if (window.showGlobalToast) window.showGlobalToast('Doble factor actualizado en la simulación.');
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
