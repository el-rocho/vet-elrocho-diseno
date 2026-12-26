import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../prototype');
const qrLib = fs.readFileSync(new URL('../vendor/qrcode-generator.js', import.meta.url), 'utf8');

function usersView() {
  const $ = id => document.getElementById(id);
  initShell();
  if (!isSessionAuthenticated()) return;

  const principal = AUTH_PRINCIPAL_ID;
  const sessionAcc = getActiveSessionAccount();
  const actor = sessionAcc.id;
  const isAdmin = () => isAdminSession(actor);
  const staff = id => (state.staff || []).find(s => s.id === id);
  const record = id => getAuthAccountRecord(id);
  const name = id => getAuthAccountName(id);
  const level = id => getAuthAccountLevel(id);
  const active = id => isAuthAccountActive(id);
  const allowed = id => isAuthAccountAllowed(id);

  const panel = $('users-detail');
  const modal = $('users-modal');
  const permsDialog = $('user-perms-dialog');

  let snapshot = localStorage.getItem(STORAGE_KEY);
  function fresh() {
    if (snapshot === localStorage.getItem(STORAGE_KEY)) return true;
    panel.replaceChildren();
    modal.close?.();
    permsDialog.close?.();
    location.reload();
    return false;
  }
  function persist() {
    if (!fresh()) return false;
    try {
      snapshot = JSON.stringify(state);
      localStorage.setItem(STORAGE_KEY, snapshot);
      return true;
    } catch {
      panel.textContent = 'No se pudieron guardar los cambios. Recarga la página.';
      return false;
    }
  }
  window.addEventListener('storage', e => { if (e.key === STORAGE_KEY || e.key === null) fresh(); });
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  const urlParams = new URLSearchParams(location.search);
  const openSelf = urlParams.get('self') === '1';
  let activeTab = urlParams.get('tab') === 'niveles' && isAdmin() ? 'roles' : 'users';
  let selected = actor;
  let selectedRole = 'Recepción';

  const button = (id, label, primary = false) =>
    `<button id="${id}" type="button" class="rounded px-3 py-2 text-label-lg ${primary ? 'bg-light-primary text-white hover:bg-light-primary-container' : 'text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low'} transition-colors">${label}</button>`;
  const grid = 'xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1.05fr)_126px_88px_98px] gap-2 px-3 items-center';
  const identity = id => `<h2 class="font-headline text-title-md break-words">${escHtml(name(id))}</h2><p class="text-body-sm text-light-outline">${escHtml(id === principal ? 'Administrador principal' : (staff(id)?.role || staff(id)?.category || 'Personal'))}</p>`;

  function show(title, body, confirm, accept) {
    modal.innerHTML = `<h2 id="modal-heading" class="font-headline text-title-md">${title}</h2><div class="my-4 space-y-3 text-body-sm">${body}</div><div class="flex flex-wrap gap-2 justify-end">${button('modal-close', confirm ? 'Cancelar' : 'Cerrar')}${confirm ? button('confirm-reset', confirm, true) : ''}</div>`;
    $('modal-close').onclick = () => { modal.close(); modal.replaceChildren(); };
    if (confirm) $('confirm-reset').onclick = () => { modal.close(); accept(); };
    modal.showModal();
  }
  modal.onclose = () => modal.replaceChildren();

  function levelBadge(lvl) {
    if (!lvl) return '<span class="text-label-sm text-light-outline">Sin asignar</span>';
    const meta = AUTH_LEVEL_META[lvl] || { badgeCls: 'bg-slate-100 text-slate-700' };
    return `<span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-medium ${meta.badgeCls}">${escHtml(lvl)}</span>`;
  }

  function row(id) {
    const a = record(id), ok = allowed(id), off = !active(id), sec = a.security || {};
    const pendingAct = ok && (sec.activationPending || !sec.passwordConfigured);
    const factor = !ok ? '—' : sec.twoFactorEnabled ? 'Activado' : a.requireFactor || sec.factorReset ? 'Pendiente' : 'Desactivado';
    const badge = off ? 'bg-red-50 text-red-800' : pendingAct ? 'bg-amber-50 text-amber-800' : ok ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700';
    const statusLabel = off ? 'De baja' : pendingAct ? 'Pendiente activar' : ok ? 'Autorizado' : 'Sin acceso';
    const date = String(a.lastLogin || 'Sin registro').split(' ');
    const ov = countPermissionOverrides(id);
    return `<button type="button" ${id === principal ? 'id="principal-admin-row"' : ''} data-user-id="${escHtml(id)}" aria-pressed="${selected === id}" class="w-full text-left grid grid-cols-1 ${grid} py-3 text-body-sm transition-colors ${selected === id ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low'}">
      <span class="min-w-0">
        <span class="block font-medium text-light-on-surface break-words">${escHtml(name(id))}${actor === id ? ' <span class="text-label-sm font-normal text-light-primary">· Tú</span>' : ''}</span>
        <span class="block text-label-sm text-light-outline truncate">${id === principal ? 'Cuenta permanente' : escHtml(staff(id)?.email || staff(id)?.category || 'Personal')}</span>
      </span>
      <span class="flex flex-wrap items-center gap-1 min-w-0">${levelBadge(level(id))}${ov.total > 0 ? `<span class="px-1.5 py-0.5 rounded-sm bg-amber-50 text-amber-800 text-[10px] font-medium" title="${ov.total} permiso(s) ajustado(s) respecto al nivel">Personalizado</span>` : ''}</span>
      <span class="justify-self-start text-label-sm rounded-full px-2 py-0.5 whitespace-nowrap ${badge}">${statusLabel}</span>
      <span class="text-label-sm ${factor === 'Pendiente' ? 'text-amber-800 font-medium' : 'text-light-on-surface-variant'}"><span class="xl:hidden">Doble factor: </span>${factor}</span>
      <span class="text-label-sm font-mono text-light-on-surface-variant"><span class="xl:hidden">Último acceso: </span>${date.map(escHtml).join(a.lastLogin ? '<br>' : ' ')}</span>
    </button>`;
  }

  function renderTabs() {
    if (!isAdmin()) return;
    const allIds = [principal, ...(state.staff || []).map(s => s.id)];
    const authCount = allIds.filter(id => allowed(id)).length;
    const uCount = $('tab-users-count');
    if (uCount) uCount.textContent = String(authCount);

    document.querySelectorAll('[data-utab]').forEach(btn => {
      const on = btn.dataset.utab === activeTab;
      btn.setAttribute('aria-selected', String(on));
      btn.className = on
        ? 'pb-2.5 border-b-2 border-light-primary text-light-primary font-headline text-title-md inline-flex items-center gap-1.5 whitespace-nowrap'
        : 'pb-2.5 border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-1.5 whitespace-nowrap';
    });
    $('users-tab-panel').hidden = activeTab !== 'users';
    $('roles-tab-panel').hidden = activeTab !== 'roles';
  }

  function render() {
    if (!allowed(actor)) {
      $('users-layout').textContent = 'Esta cuenta no tiene acceso. Consulta con el administrador de la clínica.';
      return;
    }
    if (isAdmin()) {
      renderTabs();
      if (activeTab === 'roles') {
        renderRolesEditor();
        return;
      }
      const q = ($('users-search')?.value || '').trim().toLocaleLowerCase('es');
      const lvlFilter = $('users-level-filter')?.value || 'all';
      const ids = [principal, ...(state.staff || []).slice().sort((a, b) => a.name.localeCompare(b.name, 'es')).map(s => s.id)]
        .filter(id => {
          if (lvlFilter === 'unassigned') { if (level(id)) return false; }
          else if (lvlFilter !== 'all' && level(id) !== lvlFilter) return false;
          if (!q) return true;
          return [name(id), level(id), id === principal ? 'Administrador principal' : (staff(id)?.category || ''), id === principal ? '' : (staff(id)?.email || '')]
            .join(' ').toLocaleLowerCase('es').includes(q);
        });
      if (!ids.includes(selected) && ids.length) selected = ids[0];
      $('users-list').innerHTML = ids.map(row).join('') || '<p class="p-4 text-body-sm text-light-outline">No hay usuarios que coincidan con los filtros.</p>';
    }

    if (!selected) {
      panel.textContent = 'Selecciona un usuario del listado para configurar su acceso.';
      return;
    }
    if (selected === actor) {
      const eff = getEffectivePermissions(actor);
      const activeMods = AUTH_MODULE_GROUPS.flatMap(g => g.items).filter(m => eff.modules[m.key]);
      panel.innerHTML = `
        <div><p class="text-label-sm uppercase tracking-wide text-light-primary font-semibold">Mi seguridad</p>${identity(actor)}</div>
        <div class="flex flex-wrap items-center gap-1.5">${levelBadge(level(actor))}<span class="text-label-sm text-light-outline">· Solo tú gestionas tu contraseña y doble factor.</span></div>
        ${actor === principal ? renameForm() : ''}
        <div id="user-security"></div>
        <div class="border-t border-light-outline-variant pt-gutter-md space-y-2">
          <p class="text-label-md text-light-on-surface font-medium">Mis módulos activos (${activeMods.length})</p>
          <div class="flex flex-wrap gap-1">${activeMods.map(m => `<span class="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant text-[11px] text-light-on-surface-variant">${escHtml(m.label.split(' (')[0])}</span>`).join('')}</div>
        </div>`;
      if (actor === principal) bindRename();
      renderSecurity();
      return;
    }
    if (!isAdmin()) return;
    if (selected === principal) {
      panel.innerHTML = `${identity(principal)}
        <div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface-variant">Cuenta permanente con acceso total. No se puede eliminar, desactivar ni cambiar de nivel.</div>
        ${renameForm()}
        <p class="text-body-sm text-light-outline">Solo el titular puede gestionar su contraseña y su doble factor desde «Mi seguridad».</p>`;
      bindRename();
      return;
    }
    manage(selected);
  }

  function renameForm() {
    return `<form id="principal-name-form" class="space-y-2 pt-2 border-t border-light-outline-variant">
      <label class="block text-label-md text-light-on-surface" for="principal-name-input">Nombre de usuario</label>
      <div class="flex gap-2">
        <input id="principal-name-input" required maxlength="60" pattern=".*[^ ].*" class="flex-1 min-w-0 h-9 px-2.5 rounded border border-light-outline-variant text-body-sm" value="${escHtml(name(principal))}">
        <button class="h-9 px-3 rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-surface-container-low">Guardar</button>
      </div>
    </form>`;
  }

  function bindRename() {
    $('principal-name-form').onsubmit = e => {
      e.preventDefault();
      const n = $('principal-name-input').value.trim();
      if (!n || !isAdmin()) return;
      state.principalAccount = { ...record(principal), name: n };
      if (persist()) {
        syncHeaderActiveUser();
        render();
        window.showGlobalToast?.('Nombre actualizado.');
      }
    };
  }

  function buildStartPageOptions(userId, chosenLevel) {
    const eff = chosenLevel && chosenLevel !== level(userId)
      ? getRoleTemplate(chosenLevel)
      : getEffectivePermissions(userId);
    const curPref = record(userId).startPage || 'auto';
    const defHomeKey = AUTH_LEVEL_META[chosenLevel]?.defaultHome || 'agenda';
    const defLabel = AUTH_MODULE_GROUPS.flatMap(g => g.items).find(m => m.key === defHomeKey)?.label.split(' (')[0] || 'Agenda';
    const opts = [`<option value="auto" ${curPref === 'auto' ? 'selected' : ''}>Automática (${escHtml(defLabel)})</option>`];
    AUTH_MODULE_GROUPS[0].items.forEach(m => {
      if (eff.modules[m.key]) {
        opts.push(`<option value="${escHtml(m.key)}" ${curPref === m.key ? 'selected' : ''}>${escHtml(m.label.split(' (')[0])}</option>`);
      }
    });
    return opts.join('');
  }

  function manage(id) {
    const a = record(id), sec = a.security || {};
    const curLevel = level(id);
    const eff = getEffectivePermissions(id);
    const modCount = AUTH_MODULE_GROUPS.flatMap(g => g.items).filter(m => eff.modules[m.key]).length;
    const actCount = AUTH_ACTION_CATALOG.filter(x => eff.actions[x.key]).length;
    const ov = countPermissionOverrides(id);

    panel.innerHTML = `
      <div>${identity(id)}<p class="text-label-sm text-light-outline break-words mt-0.5">${escHtml(staff(id)?.email || 'Sin correo en la ficha de personal')}</p></div>
      ${!active(id) ? '<p class="p-gutter-sm rounded bg-red-50 text-red-800 text-body-sm">Empleado de baja. Acceso no disponible.</p>' : `
      <form id="user-access-form" class="space-y-3 text-body-sm">
        <div>
          <div class="flex justify-between items-center mb-1">
            <label for="user-level" class="text-label-md text-light-on-surface">Nivel de acceso</label>
            <button type="button" id="open-role-templates-link" class="text-label-sm text-light-primary hover:underline">Editar plantillas</button>
          </div>
          <select id="user-level" class="w-full h-9 px-2.5 rounded border border-light-outline-variant text-body-sm bg-light-surface-container-low focus:bg-white focus:border-light-primary">
            <option value="">Seleccionar nivel</option>
            ${AUTH_LEVEL_ORDER.map(l => `<option value="${escHtml(l)}" ${curLevel === l ? 'selected' : ''}>${escHtml(l)}</option>`).join('')}
          </select>
        </div>

        <div>
          <label for="user-start-page" class="block text-label-md text-light-on-surface mb-1">Pantalla inicial al entrar</label>
          <select id="user-start-page" class="w-full h-9 px-2.5 rounded border border-light-outline-variant text-body-sm bg-light-surface-container-low focus:bg-white focus:border-light-primary">
            ${buildStartPageOptions(id, curLevel || 'Recepción')}
          </select>
        </div>

        <div class="space-y-2 pt-1">
          <label class="flex gap-2 items-center cursor-pointer"><input id="user-enabled" type="checkbox" class="rounded border-light-outline-variant text-light-primary" ${allowed(id) ? 'checked' : ''}> <span>Autorizar acceso a la aplicación</span></label>
          <div>
            <label class="flex gap-2 items-center cursor-pointer"><input id="required" type="checkbox" class="rounded border-light-outline-variant text-light-primary" ${a.requireFactor ? 'checked' : ''}> <span>Exigir doble factor (2FA)</span></label>
            <p id="admin-2fa-hint" ${curLevel === 'Administrador' ? '' : 'hidden'} class="text-[11px] text-amber-800 pl-6 mt-0.5">Recomendado obligatorio para cuentas con nivel Administrador.</p>
          </div>
        </div>
        <p role="status" id="user-feedback" class="text-status-urgent-fg text-label-sm"></p>
        <button id="save-access" class="w-full h-9 rounded bg-light-primary text-white text-label-lg hover:bg-light-primary-container transition-colors">Guardar acceso</button>
      </form>

      <section class="pt-4 border-t border-light-outline-variant space-y-2.5 text-body-sm">
        <div class="flex items-center justify-between gap-2">
          <h3 class="font-headline text-title-sm text-light-on-surface">Permisos de acceso</h3>
          ${ov.total > 0 ? `<span class="px-1.5 py-0.5 rounded-sm bg-amber-50 text-amber-800 text-[11px] font-medium">Personalizado (${ov.added ? '+' + ov.added : ''}${ov.added && ov.removed ? ' / ' : ''}${ov.removed ? '−' + ov.removed : ''})</span>` : '<span class="text-label-sm text-light-outline">Según plantilla</span>'}
        </div>
        ${curLevel === 'Administrador'
          ? '<p class="text-label-sm text-light-outline">El nivel <strong>Administrador</strong> dispone de acceso completo a todos los módulos y acciones.</p>'
          : (curLevel
            ? `<p class="text-label-sm text-light-on-surface-variant">${modCount} módulos visibles · ${actCount} acciones sensibles habilitadas.</p>
               <button type="button" id="customize-user-perms-btn" class="w-full h-9 rounded border border-light-outline-variant text-light-primary text-label-lg hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1.5">
                 <span class="material-symbols-outlined text-[18px]">tune</span>
                 <span>Configurar permisos de este usuario</span>
               </button>`
            : '<p class="text-label-sm text-light-outline">Asigna primero un nivel de acceso para ajustar permisos.</p>')}
      </section>

      <section class="space-y-2.5 pt-4 border-t border-light-outline-variant text-body-sm">
        <h3 class="font-headline text-title-sm text-light-on-surface">Recuperar acceso</h3>
        <p class="text-label-sm text-light-outline">El titular configura su contraseña y códigos en «Mi seguridad».</p>
        <div class="flex flex-wrap gap-2">
          ${allowed(id)
            ? `${(sec.activationPending || !sec.passwordConfigured)
                ? '<div class="w-full space-y-2"><p class="text-amber-800 text-label-sm">Pendiente de primer acceso: deberá crear su contraseña inicial al entrar.</p>' + button('reissue-activation', 'Generar nuevo código de primer acceso') + '</div>'
                : (sec.passwordReset ? '<p class="text-amber-800 text-label-sm">Contraseña pendiente de renovación en próximo acceso.</p>' : button('reset-password', 'Restablecer contraseña'))}${sec.twoFactorEnabled ? button('reset-factor', 'Restablecer doble factor') : (sec.factorReset || a.requireFactor ? '<p class="text-amber-800 text-label-sm">Doble factor pendiente de configurar.</p>' : '')}${sec.pinConfigured ? button('reset-pin', 'Restablecer PIN') : ''}`
            : '<p class="text-label-sm text-light-outline">Autoriza primero el acceso para habilitar códigos de activación y restablecimientos.</p>'}
        </div>
      </section>`}`;

    if (!active(id)) return;

    $('open-role-templates-link')?.addEventListener('click', () => {
      const chosen = $('user-level').value || curLevel || 'Recepción';
      selectedRole = AUTH_LEVEL_ORDER.includes(chosen) ? chosen : 'Recepción';
      activeTab = 'roles';
      render();
    });

    $('user-level')?.addEventListener('change', () => {
      const chosen = $('user-level').value;
      if (chosen) $('user-start-page').innerHTML = buildStartPageOptions(id, chosen);
      const isAdmLvl = chosen === 'Administrador';
      const hint = $('admin-2fa-hint');
      if (hint) hint.hidden = !isAdmLvl;
      if (isAdmLvl && $('required') && !a.requireFactor) $('required').checked = true;
    });

    $('customize-user-perms-btn')?.addEventListener('click', () => openUserPermissionsDialog(id));

    function showActivationCodeModal(targetId) {
      const code = 'ACT-' + randomText(4) + '-' + randomText(4);
      const userIdentifier = staff(targetId)?.email || name(targetId);
      show(
        'Código de primer acceso',
        `<p><strong>${escHtml(name(targetId))}</strong> (${escHtml(userIdentifier)})</p>
         <p>Entrega este código temporal de un solo uso al empleado. Al iniciar sesión por primera vez, el sistema le pedirá crear su contraseña personal de al menos 12 caracteres.</p>
         <div class="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2">
           <code id="activation-code-value" class="font-mono text-title-md text-light-primary tracking-wider">${escHtml(code)}</code>
           <button type="button" id="copy-activation-code-btn" class="h-8 px-2.5 rounded border border-light-outline-variant bg-white text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">content_copy</span>Copiar</button>
         </div>
         <p class="text-label-sm text-light-outline">Solo se muestra una vez y no se almacena en el navegador. Si caduca o se pierde, puedes generar uno nuevo.</p>`
      );
      $('copy-activation-code-btn')?.addEventListener('click', () => {
        navigator.clipboard?.writeText(code).catch(() => {});
        window.showGlobalToast?.('Código copiado al portapapeles.');
      });
    }

    $('user-access-form').onsubmit = e => {
      e.preventDefault();
      if (!isAdmin() || id === actor || selected !== id) return;
      const lvl = $('user-level').value;
      const enabled = $('user-enabled').checked;
      if (enabled && !AUTH_LEVEL_ORDER.includes(lvl)) {
        $('user-feedback').textContent = 'Selecciona un nivel de acceso para autorizar al usuario.';
        return;
      }
      const levelChanged = lvl !== a.level;
      const needsActivation = enabled && !sec.passwordConfigured;
      const nextRec = {
        ...a,
        level: lvl,
        enabled,
        requireFactor: $('required').checked,
        startPage: $('user-start-page').value || 'auto',
        security: needsActivation ? { ...sec, activationPending: true, passwordReset: true } : sec,
      };
      if (levelChanged) delete nextRec.customPermissions;
      state.userAccess[id] = nextRec;
      if (persist()) {
        render();
        if (needsActivation) {
          showActivationCodeModal(id);
        } else {
          window.showGlobalToast?.(levelChanged ? 'Acceso actualizado con la plantilla de ' + lvl + '.' : 'Acceso actualizado.');
        }
      }
    };

    if ($('reissue-activation')) {
      $('reissue-activation').onclick = () => {
        if (!isAdmin() || selected !== id || !allowed(id) || !fresh()) return;
        state.userAccess[id] = { ...a, security: { ...sec, activationPending: true, passwordReset: true } };
        if (persist()) {
          render();
          showActivationCodeModal(id);
        }
      };
    }

    function reset(factor) {
      const title = factor ? 'Restablecer doble factor' : 'Restablecer contraseña';
      show(
        title,
        `<strong>${escHtml(name(id))}</strong><p>Comprueba primero la identidad del empleado.</p><p>${factor ? 'El móvil anterior y los códigos de recuperación dejarán de servir. El titular deberá vincular su móvil de nuevo al iniciar sesión.' : 'El titular deberá crear una contraseña nueva en su próximo inicio de sesión. El doble factor no cambiará.'}</p>`,
        'Restablecer',
        () => {
          if (!isAdmin() || selected !== id || actor === id || !allowed(id) || !fresh()) return;
          state.userAccess[id] = {
            ...a,
            security: { ...sec, ...(factor ? { twoFactorEnabled: false, factorReset: true } : { passwordConfigured: false, passwordReset: true }) },
          };
          if (persist()) {
            render();
            window.showGlobalToast?.('Restablecimiento solicitado.');
          }
        }
      );
    }
    if ($('reset-password')) $('reset-password').onclick = () => reset(false);
    if ($('reset-factor')) $('reset-factor').onclick = () => reset(true);
    if ($('reset-pin')) {
      $('reset-pin').onclick = () => {
        show(
          'Restablecer PIN de puesto compartido',
          `<strong>${escHtml(name(id))}</strong><p>El PIN actual dejará de funcionar. El empleado podrá configurar uno nuevo desde «Mi seguridad» y deberá usar su contraseña completa mientras tanto.</p>`,
          'Restablecer PIN',
          () => {
            if (!isAdmin() || selected !== id || !allowed(id) || !fresh()) return;
            state.userAccess[id] = { ...a, security: { ...sec, pinConfigured: false } };
            if (persist()) {
              render();
              window.showGlobalToast?.('PIN restablecido.');
            }
          }
        );
      };
    }
  }

  function openUserPermissionsDialog(id) {
    const lvl = level(id);
    if (!lvl || lvl === 'Administrador') return;
    const base = getRoleTemplate(lvl);
    const eff = getEffectivePermissions(id);
    const draft = { modules: { ...eff.modules }, actions: { ...eff.actions } };

    function renderDialogBody() {
      const diffs = AUTH_MODULE_GROUPS.flatMap(g => g.items).filter(m => draft.modules[m.key] !== base.modules[m.key]).length
        + AUTH_ACTION_CATALOG.filter(a => draft.actions[a.key] !== base.actions[a.key]).length;

      permsDialog.innerHTML = `
        <div class="px-5 py-4 border-b border-light-outline-variant flex items-start justify-between gap-3 bg-light-surface-container-low/50">
          <div>
            <h2 id="up-heading" class="font-headline text-title-lg text-light-on-surface">Permisos de ${escHtml(name(id))}</h2>
            <p class="text-body-sm text-light-outline mt-0.5">Base: <strong>${escHtml(lvl)}</strong> · ${diffs === 0 ? 'Sin excepciones sobre la plantilla del nivel' : (diffs + ' ajuste(s) personalizado(s) respecto al nivel')}</p>
          </div>
          <button type="button" id="up-close" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant bg-white flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <div class="p-5 overflow-y-auto max-h-[68vh] grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section class="space-y-3">
            <h3 class="font-headline text-title-sm text-light-on-surface">Menús y pantallas visibles</h3>
            ${AUTH_MODULE_GROUPS.map(g => `
              <div class="rounded border border-light-outline-variant p-3 space-y-2 bg-light-surface-container-lowest">
                <p class="text-label-sm uppercase tracking-wide text-light-outline font-semibold">${escHtml(g.title)}</p>
                ${g.items.map(m => {
                  const checked = !!draft.modules[m.key];
                  const isDiff = checked !== !!base.modules[m.key];
                  return `<label class="flex items-center justify-between gap-2 text-body-sm cursor-pointer py-0.5">
                    <span class="flex items-center gap-2 min-w-0">
                      <input type="checkbox" data-up-mod="${escHtml(m.key)}" ${checked ? 'checked' : ''} class="rounded border-light-outline-variant text-light-primary shrink-0">
                      <span class="material-symbols-outlined text-[17px] text-light-outline shrink-0">${escHtml(m.icon)}</span>
                      <span class="truncate text-light-on-surface">${escHtml(m.label)}</span>
                    </span>
                    ${isDiff ? '<span class="px-1.5 py-0.5 rounded-sm bg-amber-50 text-amber-800 text-[10px] font-medium shrink-0">Ajustado</span>' : ''}
                  </label>`;
                }).join('')}
              </div>`).join('')}
          </section>
          <section class="space-y-3">
            <h3 class="font-headline text-title-sm text-light-on-surface">Acciones sensibles permitidas</h3>
            <div class="rounded border border-light-outline-variant p-3 space-y-2.5 bg-light-surface-container-lowest">
              ${AUTH_ACTION_CATALOG.map(a => {
                const checked = !!draft.actions[a.key];
                const isDiff = checked !== !!base.actions[a.key];
                return `<label class="flex items-start justify-between gap-2 cursor-pointer pb-2 border-b border-light-outline-variant/60 last:border-b-0 last:pb-0">
                  <span class="flex items-start gap-2 min-w-0">
                    <input type="checkbox" data-up-act="${escHtml(a.key)}" ${checked ? 'checked' : ''} class="mt-0.5 rounded border-light-outline-variant text-light-primary shrink-0">
                    <span class="min-w-0">
                      <span class="block text-body-sm font-medium text-light-on-surface">${escHtml(a.label)}</span>
                      <span class="block text-[11px] text-light-outline leading-snug">${escHtml(a.help)}</span>
                    </span>
                  </span>
                  ${isDiff ? '<span class="px-1.5 py-0.5 rounded-sm bg-amber-50 text-amber-800 text-[10px] font-medium shrink-0">Ajustado</span>' : ''}
                </label>`;
              }).join('')}
            </div>
          </section>
        </div>
        <div class="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center justify-between gap-2">
          <button type="button" id="up-restore" class="h-9 px-3 rounded border border-light-outline-variant bg-white text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[16px]">restart_alt</span>
            <span>Restaurar plantilla de ${escHtml(lvl)}</span>
          </button>
          <div class="flex items-center gap-2">
            <button type="button" id="up-cancel" class="h-9 px-4 rounded border border-light-outline-variant bg-white text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low">Cancelar</button>
            <button type="button" id="up-save" class="h-9 px-4 rounded bg-light-primary text-white text-label-lg hover:bg-light-primary-container">Guardar permisos</button>
          </div>
        </div>`;

      permsDialog.querySelectorAll('[data-up-mod]').forEach(cb => {
        cb.onchange = () => { draft.modules[cb.dataset.upMod] = cb.checked; renderDialogBody(); };
      });
      permsDialog.querySelectorAll('[data-up-act]').forEach(cb => {
        cb.onchange = () => { draft.actions[cb.dataset.upAct] = cb.checked; renderDialogBody(); };
      });
      $('up-close').onclick = () => permsDialog.close();
      $('up-cancel').onclick = () => permsDialog.close();
      $('up-restore').onclick = () => {
        Object.assign(draft.modules, base.modules);
        Object.assign(draft.actions, base.actions);
        renderDialogBody();
      };
      $('up-save').onclick = () => {
        const customMod = {}, customAct = {};
        Object.entries(draft.modules).forEach(([k, v]) => { if (v !== base.modules[k]) customMod[k] = v; });
        Object.entries(draft.actions).forEach(([k, v]) => { if (v !== base.actions[k]) customAct[k] = v; });
        const hasAny = Object.keys(customMod).length > 0 || Object.keys(customAct).length > 0;
        const cur = record(id);
        const nextRec = { ...cur };
        if (hasAny) nextRec.customPermissions = { modules: customMod, actions: customAct };
        else delete nextRec.customPermissions;
        state.userAccess[id] = nextRec;
        if (persist()) {
          permsDialog.close();
          render();
          window.showGlobalToast?.(hasAny ? ('Permisos personalizados guardados para ' + name(id) + '.') : ('Permisos restaurados a la plantilla de ' + lvl + '.'));
        }
      };
    }

    renderDialogBody();
    permsDialog.showModal();
  }

  function renderRolesEditor() {
    const listEl = $('roles-sidebar-list');
    const editorEl = $('roles-editor-panel');
    if (!listEl || !editorEl) return;

    const allIds = [principal, ...(state.staff || []).map(s => s.id)];
    listEl.innerHTML = AUTH_LEVEL_ORDER.map(lvl => {
      const sel = lvl === selectedRole;
      const count = allIds.filter(id => allowed(id) && level(id) === lvl).length;
      const meta = AUTH_LEVEL_META[lvl];
      return `<button type="button" data-role-pick="${escHtml(lvl)}" aria-pressed="${sel}" class="w-full text-left p-3 rounded border transition-colors ${sel ? 'border-light-primary bg-light-secondary-container/35' : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'}">
        <div class="flex items-center justify-between gap-2">
          <span class="font-medium text-body-md text-light-on-surface">${escHtml(lvl)}</span>
          <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container font-mono text-[11px] text-light-outline">${count}</span>
        </div>
        <p class="text-[11px] text-light-outline mt-1 leading-snug line-clamp-2">${escHtml(meta?.description || '')}</p>
      </button>`;
    }).join('');

    listEl.querySelectorAll('[data-role-pick]').forEach(btn => {
      btn.onclick = () => { selectedRole = btn.dataset.rolePick; renderRolesEditor(); };
    });

    const locked = selectedRole === 'Administrador';
    const tpl = getRoleTemplate(selectedRole);
    const meta = AUTH_LEVEL_META[selectedRole] || {};
    const modCount = AUTH_MODULE_GROUPS.flatMap(g => g.items).filter(m => tpl.modules[m.key]).length;
    const actCount = AUTH_ACTION_CATALOG.filter(a => tpl.actions[a.key]).length;

    editorEl.innerHTML = `
      <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-light-outline-variant">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="font-headline text-headline-md text-light-on-surface">${escHtml(selectedRole)}</h2>
            ${levelBadge(selectedRole)}
            <span class="text-label-sm text-light-outline font-mono">${modCount} módulos · ${actCount} acciones</span>
          </div>
          <p class="text-body-sm text-light-on-surface-variant">${escHtml(meta.description || '')}</p>
        </div>
        ${locked ? '<span class="px-2.5 py-1 rounded bg-light-surface-container text-label-sm text-light-outline inline-flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">lock</span>Acceso total protegido</span>' : `
        <div class="flex items-center gap-2">
          <button type="button" id="role-reset-defaults" class="h-9 px-3 rounded border border-light-outline-variant text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center gap-1">
            <span class="material-symbols-outlined text-[16px]">restart_alt</span>
            <span>Restaurar recomendados</span>
          </button>
          <button type="button" id="role-save-tpl" class="h-9 px-4 rounded bg-light-primary text-white text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[18px]">check</span>
            <span>Guardar plantilla</span>
          </button>
        </div>`}
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-2 gap-5 pt-4">
        <section class="space-y-3">
          <h3 class="font-headline text-title-sm text-light-on-surface">Menús y pantallas accesibles</h3>
          ${AUTH_MODULE_GROUPS.map(g => `
            <div class="rounded border border-light-outline-variant p-3.5 space-y-2 bg-light-surface-container-lowest">
              <p class="text-label-sm uppercase tracking-wide text-light-outline font-semibold">${escHtml(g.title)}</p>
              ${g.items.map(m => `
                <label class="flex items-center gap-2.5 text-body-sm ${locked ? 'opacity-75' : 'cursor-pointer'} py-0.5">
                  <input type="checkbox" data-tpl-mod="${escHtml(m.key)}" ${tpl.modules[m.key] ? 'checked' : ''} ${locked ? 'disabled' : ''} class="rounded border-light-outline-variant text-light-primary shrink-0">
                  <span class="material-symbols-outlined text-[17px] text-light-outline shrink-0">${escHtml(m.icon)}</span>
                  <span class="text-light-on-surface">${escHtml(m.label)}</span>
                </label>`).join('')}
            </div>`).join('')}
        </section>

        <section class="space-y-3">
          <h3 class="font-headline text-title-sm text-light-on-surface">Acciones sensibles</h3>
          <div class="rounded border border-light-outline-variant p-3.5 space-y-2.5 bg-light-surface-container-lowest">
            ${AUTH_ACTION_CATALOG.map(a => `
              <label class="flex items-start gap-2.5 ${locked ? 'opacity-75' : 'cursor-pointer'} pb-2.5 border-b border-light-outline-variant/60 last:border-b-0 last:pb-0">
                <input type="checkbox" data-tpl-act="${escHtml(a.key)}" ${tpl.actions[a.key] ? 'checked' : ''} ${locked ? 'disabled' : ''} class="mt-0.5 rounded border-light-outline-variant text-light-primary shrink-0">
                <span class="min-w-0">
                  <span class="block text-body-sm font-medium text-light-on-surface">${escHtml(a.label)}</span>
                  <span class="block text-[11px] text-light-outline leading-snug">${escHtml(a.help)}</span>
                </span>
              </label>`).join('')}
          </div>
          <p class="text-label-sm text-light-outline">Los cambios en una plantilla se aplican automáticamente a los usuarios de ese nivel que no tengan permisos personalizados.</p>
        </section>
      </div>`;

    if (locked) return;

    $('role-save-tpl').onclick = () => {
      const nextModules = {};
      editorEl.querySelectorAll('[data-tpl-mod]').forEach(cb => { nextModules[cb.dataset.tplMod] = cb.checked; });
      const nextActions = {};
      editorEl.querySelectorAll('[data-tpl-act]').forEach(cb => { nextActions[cb.dataset.tplAct] = cb.checked; });
      state.roleTemplates[selectedRole] = { modules: nextModules, actions: nextActions };
      if (persist()) {
        renderRolesEditor();
        window.showGlobalToast?.('Plantilla de «' + selectedRole + '» actualizada.');
      }
    };

    $('role-reset-defaults').onclick = () => {
      state.roleTemplates[selectedRole] = JSON.parse(JSON.stringify(AUTH_DEFAULT_TEMPLATES[selectedRole]));
      if (persist()) {
        renderRolesEditor();
        window.showGlobalToast?.('Valores recomendados restaurados para «' + selectedRole + '».');
      }
    };
  }

  function randomText(n) { return Array.from(crypto.getRandomValues(new Uint8Array(n)), v => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[v % 32]).join(''); }
  function drawQR(canvas) {
    const qr = qrcode(0, 'M');
    qr.addData('otpauth://totp/VetElRocho:' + encodeURIComponent(name(actor)) + '?secret=' + randomText(16) + '&issuer=VetElRocho');
    qr.make();
    const ctx = canvas.getContext('2d'), n = qr.getModuleCount(), size = Math.floor(270 / (n + 8)), offset = Math.floor((270 - n * size) / 2);
    ctx.fillStyle = 'white'; ctx.fillRect(0, 0, 270, 270); ctx.fillStyle = 'black';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (qr.isDark(i, j)) ctx.fillRect(offset + j * size, offset + i * size, size, size);
  }

  function renderSecurity() {
    if (actor !== selected || !allowed(actor)) return;
    const a = record(actor), security = a.security || {}, required = a.requireFactor || security.factorReset;
    const container = $('user-security');
    const storeSecurity = updates => {
      if (actor !== selected || !allowed(actor) || !fresh()) return false;
      const updated = { ...a, security: { ...security, ...updates } };
      if (actor === principal) state.principalAccount = updated; else state.userAccess[actor] = updated;
      return persist();
    };
    const pinAllowedClinic = !state.authSettings || state.authSettings.sharedTerminalPinEnabled !== false;
    const isAdminActor = level(actor) === 'Administrador';
    container.innerHTML = `<div class="border-t border-light-outline-variant pt-gutter-md space-y-gutter-sm">
      <h3 class="font-headline text-title-sm">Contraseña, doble factor y PIN</h3>
      ${security.passwordReset ? '<p class="text-amber-800 text-body-sm">Crea una nueva contraseña para recuperar el acceso.</p>' : ''}
      ${required ? '<p class="text-body-sm text-amber-800">' + (security.twoFactorEnabled ? 'Doble factor obligatorio.' : 'Configura el doble factor para completar tu acceso.') + '</p>' : ''}
      ${isAdminActor && !security.twoFactorEnabled && !required ? '<div class="p-2.5 rounded border border-amber-200 bg-amber-50/80 text-amber-900 text-label-sm"><strong>Recomendado para Administrador:</strong> activa el doble factor (2FA) para proteger la gestión de la clínica y los accesos.</div>' : ''}
      <div class="flex items-center justify-between gap-2 text-body-sm"><span>Contraseña: <strong>${security.passwordConfigured ? 'configurada' : 'sin configurar'}</strong></span><button type="button" id="security-password-toggle" class="text-label-md text-light-primary disabled:opacity-40">${security.passwordConfigured ? 'Cambiar' : 'Configurar'}</button></div>
      <form id="security-password-form" hidden class="space-y-2 p-gutter-sm rounded bg-light-surface-container-low">
        ${security.passwordConfigured ? '<label for="security-current" class="block text-label-sm">Contraseña actual</label><input id="security-current" type="password" autocomplete="off" required class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant text-body-sm" />' : ''}
        <label for="security-new" class="block text-label-sm">Nueva contraseña</label><input id="security-new" type="password" autocomplete="off" required minlength="12" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant text-body-sm" />
        <label for="security-confirm" class="block text-label-sm">Confirmar nueva contraseña</label><input id="security-confirm" type="password" autocomplete="off" required minlength="12" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant text-body-sm" />
        <label class="flex items-center gap-2 text-label-sm"><input id="security-show" type="checkbox" /> Mostrar contraseñas</label>
        <p class="text-label-sm text-light-outline">Utiliza al menos 12 caracteres.</p>
        <p id="security-password-error" role="status" class="text-label-sm text-status-urgent-fg"></p>
        <div class="flex gap-2"><button type="submit" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md">Guardar</button><button type="button" id="security-password-cancel" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md">Cancelar</button></div>
      </form>
      <div class="flex items-center justify-between gap-2 text-body-sm"><span>Doble factor: <strong>${security.twoFactorEnabled ? 'activado' : 'desactivado'}</strong></span><button type="button" id="security-factor-toggle" class="text-label-md text-light-primary disabled:opacity-40">${security.twoFactorEnabled ? 'Desactivar' : 'Configurar'}</button></div>
      <div class="pt-2 border-t border-light-outline-variant/60 space-y-2">
        <div class="flex items-center justify-between gap-2 text-body-sm">
          <span>PIN puesto compartido: <strong>${security.pinConfigured ? 'configurado' : 'sin configurar'}</strong></span>
          <span class="inline-flex items-center gap-2">
            ${pinAllowedClinic ? `<button type="button" id="security-pin-toggle" class="text-label-md text-light-primary">${security.pinConfigured ? 'Cambiar' : 'Configurar'}</button>` : '<span class="text-label-sm text-light-outline">Desactivado</span>'}
            ${security.pinConfigured ? '<button type="button" id="security-pin-remove" class="text-label-sm text-status-cancelled-fg hover:underline">Quitar</button>' : ''}
          </span>
        </div>
        <p class="text-[11px] text-light-outline leading-snug">4 a 6 dígitos para desbloquear puestos ya autenticados (Ctrl+Shift+L). Máximo 3 intentos antes de pedir contraseña.</p>
        <form id="security-pin-form" hidden class="space-y-2 p-gutter-sm rounded bg-light-surface-container-low">
          <label for="security-pin-new" class="block text-label-sm">Nuevo PIN (4 a 6 dígitos)</label>
          <input id="security-pin-new" type="password" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]{4,6}" required class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant font-mono text-body-sm" />
          <label for="security-pin-confirm" class="block text-label-sm">Confirmar PIN</label>
          <input id="security-pin-confirm" type="password" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]{4,6}" required class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant font-mono text-body-sm" />
          <label class="flex items-center gap-2 text-label-sm"><input id="security-pin-show" type="checkbox" /> Mostrar PIN</label>
          <p id="security-pin-error" role="status" class="text-label-sm text-status-urgent-fg"></p>
          <div class="flex gap-2"><button type="submit" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md">Guardar PIN</button><button type="button" id="security-pin-cancel" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md">Cancelar</button></div>
        </form>
      </div>
      <dialog id="security-factor-dialog" aria-labelledby="factor-heading" style="margin:auto" class="w-[420px] rounded-md p-5 text-light-on-surface backdrop:bg-black/40">
      <form id="security-factor-form" class="space-y-3">
        <h3 id="factor-heading" class="font-headline text-title-md">${security.twoFactorEnabled ? 'Desactivar doble factor' : 'Configurar doble factor'}</h3>
        <p class="text-body-sm text-light-on-surface-variant">${security.twoFactorEnabled ? 'Introduce el código de tu aplicación autenticadora para desactivar el doble factor.' : 'Abre la aplicación de autenticación en tu móvil, añade una cuenta y escanea este código QR.'}</p>
      ${security.twoFactorEnabled ? '' : '<canvas id="factor-qr" width="270" height="270" class="block mx-auto max-w-full h-auto" aria-label="Código QR de configuración"></canvas>'}
        <label for="security-code" class="block text-label-sm">Código de 6 dígitos</label><input id="security-code" type="text" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]{6}" required class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant font-mono text-body-sm" />
        <p id="security-factor-error" role="status" class="text-label-sm text-status-urgent-fg"></p>
        <div class="flex gap-2"><button type="submit" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md">${security.twoFactorEnabled ? 'Confirmar desactivación' : 'Activar doble factor'}</button><button type="button" id="security-factor-cancel" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md">Cancelar</button></div>
      </form></dialog>
      </div>`;
    const passwordForm = $('security-password-form');
    const factorForm = $('security-factor-form');
    const resetPasswordForm = () => { passwordForm.reset(); passwordForm.querySelectorAll('input[data-password], input[type="password"]').forEach(input => { input.type = 'password'; }); $('security-password-error').textContent = ''; };
    $('security-password-toggle').addEventListener('click', () => { passwordForm.hidden = !passwordForm.hidden; resetPasswordForm(); });
    $('security-password-cancel').addEventListener('click', () => { resetPasswordForm(); passwordForm.hidden = true; });
    $('security-show').addEventListener('change', event => { passwordForm.querySelectorAll('input[type="password"], input[data-password]').forEach(input => { input.dataset.password = 'true'; input.type = event.target.checked ? 'text' : 'password'; }); });
    passwordForm.addEventListener('submit', event => {
      event.preventDefault();
      const pass = $('security-new').value;
      if (pass.length < 12) { $('security-password-error').textContent = 'Usa al menos 12 caracteres.'; return; }
      if (pass !== $('security-confirm').value) { $('security-password-error').textContent = 'Las contraseñas no coinciden.'; return; }
      if (!storeSecurity({ passwordConfigured: true, passwordReset: false })) return;
      passwordForm.reset();
      render();
      window.showGlobalToast?.('Contraseña actualizada.');
    });

    const pinForm = $('security-pin-form');
    const resetPinForm = () => {
      if (!pinForm) return;
      pinForm.reset();
      $('security-pin-new').type = 'password';
      $('security-pin-confirm').type = 'password';
      $('security-pin-error').textContent = '';
    };
    $('security-pin-toggle')?.addEventListener('click', () => { pinForm.hidden = !pinForm.hidden; resetPinForm(); if (!pinForm.hidden) $('security-pin-new').focus(); });
    $('security-pin-cancel')?.addEventListener('click', () => { resetPinForm(); pinForm.hidden = true; });
    $('security-pin-show')?.addEventListener('change', e => {
      const t = e.target.checked ? 'text' : 'password';
      $('security-pin-new').type = t;
      $('security-pin-confirm').type = t;
    });
    $('security-pin-remove')?.addEventListener('click', () => {
      if (!storeSecurity({ pinConfigured: false })) return;
      render();
      window.showGlobalToast?.('PIN de puesto compartido eliminado.');
    });
    pinForm?.addEventListener('submit', event => {
      event.preventDefault();
      const p1 = ($('security-pin-new').value || '').trim();
      const p2 = ($('security-pin-confirm').value || '').trim();
      if (!/^[0-9]{4,6}$/.test(p1)) { $('security-pin-error').textContent = 'Introduce entre 4 y 6 dígitos numéricos.'; return; }
      if (isWeakPin(p1)) { $('security-pin-error').textContent = 'Evita secuencias obvias (como 0000, 1111 o 1234).'; return; }
      if (p1 !== p2) { $('security-pin-error').textContent = 'Los PIN no coinciden.'; return; }
      if (!storeSecurity({ pinConfigured: true })) return;
      resetPinForm();
      render();
      window.showGlobalToast?.('PIN de puesto compartido guardado.');
    });
    const factorDialog = $('security-factor-dialog');
    const toggle = $('security-factor-toggle');
    toggle.disabled = !!(required && security.twoFactorEnabled);
    toggle.setAttribute('aria-haspopup', 'dialog');
    toggle.addEventListener('click', () => {
      if (toggle.disabled || !fresh()) return;
      if (!security.twoFactorEnabled) drawQR($('factor-qr'));
      resetPasswordForm();
      passwordForm.hidden = true;
      factorDialog.showModal();
      $('security-code').focus({ preventScroll: true });
      factorDialog.scrollTop = 0;
    });
    factorDialog.addEventListener('close', () => {
      const canvas = factorDialog.querySelector('canvas');
      if (canvas) canvas.width = 270;
      factorForm.reset();
      factorForm.querySelector('#security-factor-error').textContent = '';
    });
    $('security-factor-cancel').addEventListener('click', () => factorDialog.close());
    factorForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!/^[0-9]{6}$/.test($('security-code').value)) { $('security-factor-error').textContent = 'Introduce un código de seis dígitos.'; return; }
      if (toggle.disabled || !storeSecurity({ twoFactorEnabled: !security.twoFactorEnabled, factorReset: false })) return;
      factorDialog.close();
      render();
      if (!security.twoFactorEnabled) {
        const codes = Array.from({ length: 6 }, () => randomText(5) + '-' + randomText(5));
        show('Códigos de recuperación', '<p>Guárdalos ahora en un lugar seguro. Solo se muestran una vez. Cada código es de un solo uso.</p><div id="recovery" class="font-mono grid grid-cols-2 gap-3 p-3 bg-light-surface-container-low">' + codes.map(x => '<span>' + x + '</span>').join('') + '</div>');
      } else {
        window.showGlobalToast?.('Doble factor desactivado.');
      }
    });
  }

  if (isAdmin()) {
    $('user-header').className = 'hidden xl:grid ' + grid + ' py-3 bg-light-surface-container-low border-b border-light-outline-variant text-label-sm text-light-outline';
    const lvlFilterEl = $('users-level-filter');
    if (lvlFilterEl) {
      lvlFilterEl.innerHTML = '<option value="all">Todos los niveles</option>'
        + AUTH_LEVEL_ORDER.map(l => `<option value="${escHtml(l)}">${escHtml(l)}</option>`).join('')
        + '<option value="unassigned">Sin asignar</option>';
      lvlFilterEl.onchange = render;
    }
    $('users-list').onclick = e => {
      const r = e.target.closest('[data-user-id]');
      if (r) { selected = r.dataset.userId; render(); }
    };
    $('users-search').oninput = render;
    $('mine').onclick = () => {
      activeTab = 'users';
      $('users-search').value = '';
      if ($('users-level-filter')) $('users-level-filter').value = 'all';
      selected = actor;
      render();
      panel.focus();
    };
    $('shared-terminal-policy-btn')?.addEventListener('click', () => {
      const enabled = !state.authSettings || state.authSettings.sharedTerminalPinEnabled !== false;
      show(
        'Política de acceso y puesto compartido',
        `<div class="space-y-3">
          <label class="flex items-start gap-2.5 p-3 rounded border border-light-outline-variant bg-light-surface-container-low/60 cursor-pointer">
            <input id="pol-pin-enabled" type="checkbox" ${enabled ? 'checked' : ''} class="mt-0.5 rounded border-light-outline-variant text-light-primary">
            <span>
              <strong class="block text-light-on-surface">Permitir desbloqueo rápido con PIN en puestos compartidos</strong>
              <span class="block text-label-sm text-light-outline mt-0.5">Cada empleado configura su PIN personal (4–6 dígitos) en «Mi seguridad». Solo funciona tras bloquear pantalla (Ctrl+Shift+L) en un equipo ya autenticado; al cerrar sesión o entrar en un equipo nuevo siempre se exige contraseña completa.</span>
            </span>
          </label>
          <div class="p-3 rounded border border-amber-200 bg-amber-50/70 text-amber-950 text-label-sm space-y-1">
            <p><strong>Seguridad recomendada:</strong></p>
            <ul class="list-disc pl-4 space-y-0.5">
              <li><strong>Doble factor (2FA) obligatorio</strong> para todas las cuentas de <strong>Administrador</strong>.</li>
              <li><strong>Máximo 3 intentos fallidos</strong> de PIN antes de exigir la contraseña completa.</li>
              <li><strong>Contraseñas de al menos 12 caracteres</strong> sin caducidad periódica forzada.</li>
            </ul>
          </div>
        </div>`,
        'Guardar política',
        () => {
          if (!isAdmin() || !fresh()) return;
          const nextOn = !!$('pol-pin-enabled')?.checked;
          state.authSettings = { ...(state.authSettings || { recommendAdmin2FA: true, pinMaxAttempts: 3 }), sharedTerminalPinEnabled: nextOn };
          if (persist()) {
            render();
            window.showGlobalToast?.(nextOn ? 'PIN rápido habilitado para puestos compartidos.' : 'PIN rápido desactivado en toda la clínica.');
          }
        }
      );
    });
    document.querySelectorAll('[data-utab]').forEach(btn => {
      btn.onclick = () => { activeTab = btn.dataset.utab; render(); };
    });
    if (openSelf) { selected = actor; activeTab = 'users'; }
  } else {
    $('users-admin-chrome').remove();
    $('directory').remove();
    $('roles-tab-panel').remove();
    $('users-layout').className = 'max-w-lg mx-auto';
  }
  render();
}

const html = `${renderHead('Configuración · Usuarios').replace('</head>', '<link rel="icon" href="data:,"></head>')}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar('usuarios')}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <style>@media(max-width:1199px){header #header-new-task-btn{padding-inline:6px}header #header-clinic-name{display:none}header #header-user-name{max-width:95px;overflow-wrap:anywhere}}</style>
        <main class="flex-1 p-page-margin space-y-gutter-lg">
          <div id="users-admin-chrome" class="space-y-gutter-md">
            <div class="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h1 class="font-headline text-headline-lg text-light-on-surface">Configuración · Usuarios</h1>
                <p class="text-body-sm text-light-outline">Configura los accesos del equipo, los permisos de cada nivel y la seguridad de tu cuenta.</p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <button id="shared-terminal-policy-btn" type="button" class="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-light-on-surface text-label-lg hover:bg-light-surface-container-low">
                  <span class="material-symbols-outlined text-[18px] text-light-primary">pin</span>
                  <span>Puesto compartido</span>
                </button>
                <button id="mine" type="button" class="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-light-primary text-label-lg hover:bg-light-surface-container-low">
                  <span class="material-symbols-outlined text-[18px]">shield</span>
                  <span>Mi seguridad</span>
                </button>
              </div>
            </div>
            <div role="tablist" aria-label="Gestión de usuarios y permisos" class="flex flex-wrap gap-6 border-b border-light-outline-variant">
              <button type="button" role="tab" id="tab-users" data-utab="users" aria-selected="true" class="pb-2.5 border-b-2 border-light-primary text-light-primary font-headline text-title-md inline-flex items-center gap-1.5">
                <span>Usuarios</span>
                <span id="tab-users-count" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-outline font-mono text-[11px]">0</span>
              </button>
              <button type="button" role="tab" id="tab-roles" data-utab="roles" aria-selected="false" class="pb-2.5 border-b-2 border-transparent text-light-on-surface-variant font-headline text-title-md inline-flex items-center gap-1.5">
                <span>Niveles y permisos</span>
                <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-outline font-mono text-[11px]">6</span>
              </button>
            </div>
          </div>

          <section id="users-tab-panel" role="tabpanel" aria-labelledby="tab-users">
            <div id="users-layout" class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
              <section id="directory" class="min-w-0 space-y-gutter-md">
                <div class="flex flex-wrap gap-2 items-center">
                  <input id="users-search" type="search" placeholder="Buscar usuario, correo o nivel…" aria-label="Buscar usuario o nivel" class="h-9 w-64 px-3 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                  <select id="users-level-filter" aria-label="Filtrar por nivel de acceso" class="h-9 px-3 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                </div>
                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div id="user-header"><span>Usuario</span><span>Nivel de acceso</span><span>Acceso</span><span>Doble factor</span><span>Último acceso</span></div>
                  <div id="users-list" class="divide-y divide-light-outline-variant"></div>
                </div>
                <a href="../equipo-personal/EquipoPersonal.html" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-label-lg text-light-primary hover:underline"><span class="material-symbols-outlined text-[18px]">badge</span><span>Gestionar personal</span><span aria-hidden="true" class="material-symbols-outlined text-[14px]">open_in_new</span></a>
              </section>
              <aside id="users-detail" tabindex="-1" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
            </div>
          </section>

          <section id="roles-tab-panel" role="tabpanel" aria-labelledby="tab-roles" hidden>
            <div class="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-gutter-xl items-start">
              <div id="roles-sidebar-list" class="space-y-2"></div>
              <div id="roles-editor-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl"></div>
            </div>
          </section>
        </main>
      </div>
    </div>
    <dialog id="users-modal" aria-labelledby="modal-heading" class="m-auto w-[460px] p-5 rounded-md bg-white text-light-on-surface border border-light-outline-variant backdrop:bg-black/40"></dialog>
    <dialog id="user-perms-dialog" aria-labelledby="up-heading" class="m-auto w-[min(920px,94vw)] p-0 rounded-md bg-white text-light-on-surface border border-light-outline-variant backdrop:bg-black/40 overflow-hidden"></dialog>
    <script>
${renderCoreRuntimeJs()}
${qrLib}
(${usersView.toString()})();
    </script>
  </body>
</html>`;

const target = path.join(root, 'screens/configuracion-usuarios/ConfiguracionUsuarios.html');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, html, 'utf8');
console.log('Generated: screens/configuracion-usuarios/ConfiguracionUsuarios.html', Buffer.byteLength(html), 'bytes');
