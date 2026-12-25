import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderCoreRuntimeJs } from './common_v2.mjs';
import { getLegalDocsRuntime } from './legal_docs.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(__dirname, '../../prototype');
const qrLib = fs.readFileSync(new URL('../vendor/qrcode-generator.js', import.meta.url), 'utf8');

function loginView() {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const isLocked = params.get('locked') === '1';
  const forceSetup = params.get('setup') === '1';
  const hasConfiguredAdmin = !!(state.principalAccount && state.principalAccount.security && state.principalAccount.security.passwordConfigured);
  const needsInitialSetup = forceSetup || !hasConfiguredAdmin;
  const nextRaw = params.get('next') || '';
  const safeNext = /^\.\.\/[a-z0-9-]+\/[A-Za-z0-9_-]+\.html(\?[^#]*)?$/i.test(nextRaw) && !/IniciarSesion\.html/i.test(nextRaw) ? nextRaw : '';
  let postSetupTarget = '';

  const clinicName = (state.clinic && state.clinic.name) || 'Clínica veterinaria El Rocho';
  const clinicNameEl = $('login-clinic-name');
  if (clinicNameEl) clinicNameEl.textContent = clinicName;
  const logoSrc = state.clinic && state.clinic.logoDataUrl;
  if (logoSrc && logoSrc.startsWith('data:image/')) {
    const iconBox = $('login-brand-icon');
    const img = $('login-brand-logo');
    if (img && iconBox) {
      img.src = logoSrc;
      img.hidden = false;
      iconBox.hidden = true;
    }
  }

  if (isLocked) {
    const lockBanner = $('login-lock-banner');
    if (lockBanner) {
      const remId = state.authSession && state.authSession.rememberedAccountId;
      const who = remId ? getAuthAccountName(remId) : '';
      $('login-lock-text').textContent = who
        ? ('Pantalla bloqueada (' + who + '). Introduce tu contraseña o selecciona otra cuenta para continuar.')
        : 'Pantalla bloqueada. Introduce tus credenciales o selecciona una cuenta para continuar.';
      lockBanner.hidden = false;
    }
  }

  let selectedAccountId = '';
  let pendingAccountId = '';
  let pendingKeep = true;
  let authMode = 'password'; // 'password' | 'pin'
  const pinFailedCounts = {};
  const pinBlockedIds = {};

  function randomText(n) {
    return Array.from(crypto.getRandomValues(new Uint8Array(n)), v => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[v % 32]).join('');
  }

  function drawQR(canvas, label) {
    const qr = qrcode(0, 'M');
    qr.addData('otpauth://totp/VetElRocho:' + encodeURIComponent(label || 'Usuario') + '?secret=' + randomText(16) + '&issuer=VetElRocho');
    qr.make();
    const ctx = canvas.getContext('2d');
    const n = qr.getModuleCount();
    const size = Math.floor(220 / (n + 8));
    const offset = Math.floor((220 - n * size) / 2);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 220, 220);
    ctx.fillStyle = 'black';
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (qr.isDark(i, j)) ctx.fillRect(offset + j * size, offset + i * size, size, size);
      }
    }
  }

  function getAuthorizedAccounts() {
    const list = [
      {
        id: AUTH_PRINCIPAL_ID,
        name: getAuthAccountName(AUTH_PRINCIPAL_ID),
        identifier: getAuthAccountName(AUTH_PRINCIPAL_ID),
        initials: 'AP',
        level: 'Administrador',
        subtitle: 'Cuenta permanente',
        twoFactor: !!(state.principalAccount && state.principalAccount.security && state.principalAccount.security.twoFactorEnabled),
        pendingReset: !!(state.principalAccount && state.principalAccount.security && state.principalAccount.security.passwordReset),
        pinAvailable: isSharedPinAvailableFor(AUTH_PRINCIPAL_ID) && !pinBlockedIds[AUTH_PRINCIPAL_ID],
      },
    ];
    const staffSorted = (state.staff || []).slice().sort((a, b) => a.name.localeCompare(b.name, 'es'));
    staffSorted.forEach(s => {
      if (!isAuthAccountAllowed(s.id)) return;
      const rec = getAuthAccountRecord(s.id);
      const sec = rec.security || {};
      list.push({
        id: s.id,
        name: s.name,
        identifier: s.email || s.name,
        initials: getStaffInitials(s.name),
        level: getAuthAccountLevel(s.id),
        subtitle: s.email || s.role || s.category || '',
        twoFactor: !!sec.twoFactorEnabled,
        pendingReset: !!sec.passwordReset,
        activationPending: !!sec.activationPending || !sec.passwordConfigured,
        pinAvailable: isSharedPinAvailableFor(s.id) && !pinBlockedIds[s.id],
      });
    });
    return list;
  }

  function findAccountByInput(raw) {
    const q = String(raw || '').trim().toLocaleLowerCase('es');
    if (!q) return null;
    const pName = getAuthAccountName(AUTH_PRINCIPAL_ID).trim().toLocaleLowerCase('es');
    if (q === pName || q === 'administrador' || q === 'principal') {
      return { id: AUTH_PRINCIPAL_ID, exists: true };
    }
    const staff = (state.staff || []).find(s =>
      String(s.email || '').trim().toLocaleLowerCase('es') === q ||
      String(s.name || '').trim().toLocaleLowerCase('es') === q
    );
    if (staff) return { id: staff.id, exists: true };
    return null;
  }

  function showStep(stepId) {
    ['login-step-first-setup', 'login-step-credentials', 'login-step-reset-password', 'login-step-setup-2fa', 'login-step-verify-2fa', 'login-step-recovery-codes'].forEach(id => {
      const el = $(id);
      if (el) el.hidden = id !== stepId;
    });
    const isSetupView = stepId === 'login-step-first-setup';
    const aside = $('login-accounts-aside');
    const card = $('login-main-card');
    const wrap = $('login-card-wrap');
    if (aside) aside.hidden = isSetupView;
    if (card) {
      card.classList.toggle('lg:grid-cols-[minmax(0,1fr)_350px]', !isSetupView);
      card.classList.toggle('grid-cols-1', true);
    }
    if (wrap) {
      wrap.classList.toggle('max-w-4xl', !isSetupView);
      wrap.classList.toggle('max-w-xl', isSetupView);
    }
  }

  function setAuthMode(mode, acc) {
    const canPin = !!(acc && isSharedPinAvailableFor(acc.id) && !pinBlockedIds[acc.id]);
    const bar = $('login-auth-mode-bar');
    if (bar) bar.hidden = !canPin;
    authMode = (mode === 'pin' && canPin) ? 'pin' : 'password';
    const isPin = authMode === 'pin';
    const passGroup = $('login-password-group');
    const pinGroup = $('login-pin-group');
    const submitLabel = $('login-submit-label');
    const submitIcon = $('login-submit-icon');
    if (passGroup) passGroup.hidden = isPin;
    if (pinGroup) pinGroup.hidden = !isPin;
    if (submitLabel) submitLabel.textContent = isPin ? 'Desbloquear con PIN' : 'Iniciar sesión';
    if (submitIcon) submitIcon.textContent = isPin ? 'lock_open' : 'login';
    document.querySelectorAll('[data-auth-mode]').forEach(btn => {
      const on = btn.dataset.authMode === authMode;
      btn.setAttribute('aria-pressed', String(on));
      btn.className = on
        ? 'h-8 rounded-sm bg-white text-light-primary text-label-md font-semibold shadow-sm transition-colors'
        : 'h-8 rounded-sm text-light-on-surface-variant hover:text-light-on-surface text-label-md transition-colors';
    });
  }

  function syncPasswordFieldHint(acc) {
    const lbl = $('login-password-label');
    const inp = $('login-password');
    const isAct = !!(acc && acc.activationPending);
    if (lbl) lbl.textContent = isAct ? 'Código de primer acceso' : 'Contraseña';
    if (inp) inp.placeholder = isAct ? 'Introduce el código temporal facilitado por administración' : 'Introduce tu contraseña';
    const canPin = !!(acc && isSharedPinAvailableFor(acc.id) && !pinBlockedIds[acc.id]);
    setAuthMode(canPin ? 'pin' : 'password', acc);
  }

  function renderAccountList() {
    const container = $('login-accounts-list');
    if (!container) return;
    const accounts = getAuthorizedAccounts();
    container.innerHTML = accounts.map(acc => {
      const sel = acc.id === selectedAccountId;
      const meta = AUTH_LEVEL_META[acc.level] || { badgeCls: 'bg-slate-100 text-slate-700', short: acc.level };
      return `<button type="button" data-account-id="${escHtml(acc.id)}" aria-pressed="${sel}" class="login-acc-btn w-full text-left p-2.5 rounded border transition-colors flex items-center gap-2.5 ${sel ? 'border-light-primary bg-light-secondary-container/35' : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary/60 hover:bg-light-surface-container-lowest'}">
        <div class="w-8 h-8 rounded-full ${sel ? 'bg-light-primary text-light-on-primary' : 'bg-light-secondary-container text-light-on-secondary-container'} flex items-center justify-center text-label-md font-semibold shrink-0">${escHtml(acc.initials)}</div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-1.5">
            <span class="text-body-sm font-medium text-light-on-surface truncate">${escHtml(acc.name)}</span>
            <span class="px-1.5 py-0.5 rounded-sm text-[10px] font-semibold shrink-0 ${meta.badgeCls}">${escHtml(acc.level)}</span>
          </div>
          <div class="flex items-center justify-between gap-1.5 mt-0.5">
            <span class="text-[11px] text-light-outline truncate">${escHtml(acc.subtitle)}</span>
            ${acc.activationPending
              ? '<span class="px-1.5 py-0.5 rounded-sm bg-amber-50 text-amber-800 text-[10px] font-semibold shrink-0">Primer acceso</span>'
              : (acc.pendingReset
                ? '<span class="px-1.5 py-0.5 rounded-sm bg-amber-50 text-amber-800 text-[10px] font-semibold shrink-0">Renovar clave</span>'
                : `<span class="inline-flex items-center gap-1 shrink-0">${acc.pinAvailable ? '<span title="Desbloqueo rápido con PIN disponible" class="px-1.5 py-0.5 rounded-sm bg-emerald-50 text-emerald-800 text-[10px] font-semibold">PIN</span>' : ''}${acc.twoFactor ? '<span title="Doble factor activado" class="inline-flex items-center gap-0.5 text-[10px] text-light-primary font-medium"><span class="material-symbols-outlined text-[13px]">verified_user</span>2FA</span>' : ''}</span>`)}
          </div>
        </div>
      </button>`;
    }).join('');

    container.querySelectorAll('.login-acc-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.accountId;
        const acc = accounts.find(x => x.id === id);
        if (!acc) return;
        selectedAccountId = acc.id;
        $('login-user').value = acc.identifier;
        $('login-error').hidden = true;
        syncPasswordFieldHint(acc);
        showStep('login-step-credentials');
        renderAccountList();
        if (authMode === 'pin') {
          const pinEl = $('login-pin');
          pinEl.value = '';
          pinEl.focus();
        } else {
          const pass = $('login-password');
          pass.value = '';
          pass.focus();
        }
      });
    });
  }

  function finishSignIn(accountId) {
    completeLoginSession(accountId, { keepSignedIn: pendingKeep });
    if (postSetupTarget) {
      location.replace(postSetupTarget);
      return;
    }
    if (safeNext) {
      const targetFile = (safeNext.split('?')[0].split('/').pop() || '');
      const rule = AUTH_FILE_PERMISSION_MAP[targetFile];
      const allowedTarget = !rule || rule.selfAllowed || !rule.module || canModule(rule.module, accountId);
      if (allowedTarget) {
        location.replace(safeNext);
        return;
      }
    }
    location.replace(getHomeHrefForAccount(accountId));
  }

  function advancePostPasswordChecks(accountId) {
    pendingAccountId = accountId;
    const rec = getAuthAccountRecord(accountId);
    const sec = rec.security || {};
    const label = getAuthAccountName(accountId);

    if (sec.passwordReset || sec.activationPending || !sec.passwordConfigured) {
      const isFirst = !!(sec.activationPending || !sec.passwordConfigured);
      $('reset-heading').textContent = isFirst ? 'Activar cuenta · Crear contraseña' : 'Renovar contraseña';
      $('reset-desc').textContent = isFirst
        ? 'Es tu primer inicio de sesión. Crea tu contraseña personal de al menos 12 caracteres para activar tu cuenta.'
        : 'Se ha solicitado el restablecimiento de tu contraseña. Crea una nueva de al menos 12 caracteres para continuar.';
      $('reset-who').textContent = label + ' · ' + getAuthAccountLevel(accountId);
      $('reset-error').hidden = true;
      $('reset-form').reset();
      showStep('login-step-reset-password');
      $('reset-new').focus();
      return;
    }
    if ((rec.requireFactor || sec.factorReset) && !sec.twoFactorEnabled) {
      $('setup2fa-who').textContent = label + ' · ' + getAuthAccountLevel(accountId);
      $('setup2fa-error').hidden = true;
      $('setup2fa-form').reset();
      drawQR($('setup2fa-qr'), label);
      showStep('login-step-setup-2fa');
      $('setup2fa-code').focus();
      return;
    }
    if (sec.twoFactorEnabled) {
      $('verify2fa-who').textContent = label + ' · ' + getAuthAccountLevel(accountId);
      $('verify2fa-error').hidden = true;
      $('verify2fa-form').reset();
      showStep('login-step-verify-2fa');
      $('verify2fa-code').focus();
      return;
    }
    finishSignIn(accountId);
  }

  // Toggle password & PIN visibility + auth mode switch
  $('login-pass-toggle')?.addEventListener('click', () => {
    const inp = $('login-password');
    const ic = $('login-pass-toggle-icon');
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    if (ic) ic.textContent = show ? 'visibility_off' : 'visibility';
  });
  $('login-pin-toggle')?.addEventListener('click', () => {
    const inp = $('login-pin');
    const ic = $('login-pin-toggle-icon');
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    if (ic) ic.textContent = show ? 'visibility_off' : 'visibility';
  });
  document.querySelectorAll('[data-auth-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      const found = findAccountByInput($('login-user').value);
      const acc = found ? getAuthorizedAccounts().find(x => x.id === found.id) : null;
      $('login-error').hidden = true;
      setAuthMode(btn.dataset.authMode, acc);
      if (authMode === 'pin') $('login-pin').focus();
      else $('login-password').focus();
    });
  });

  // Step 1 submit
  $('login-form').addEventListener('submit', e => {
    e.preventDefault();
    const err = $('login-error');
    err.hidden = true;
    const userRaw = $('login-user').value.trim();
    if (!userRaw) {
      err.textContent = 'Introduce tu usuario o correo electrónico.';
      err.hidden = false;
      return;
    }
    const found = findAccountByInput(userRaw);
    if (!found) {
      err.textContent = 'No se ha encontrado ninguna cuenta con ese usuario o correo.';
      err.hidden = false;
      return;
    }
    if (!isAuthAccountActive(found.id)) {
      err.textContent = 'Esta cuenta pertenece a un empleado de baja y no tiene acceso permitido.';
      err.hidden = false;
      return;
    }
    if (!isAuthAccountAllowed(found.id)) {
      err.textContent = 'Esta cuenta aún no está autorizada. Consulta con el administrador de la clínica.';
      err.hidden = false;
      return;
    }
    pendingKeep = $('login-keep').checked;

    if (authMode === 'pin' && isSharedPinAvailableFor(found.id) && !pinBlockedIds[found.id]) {
      const pinVal = ($('login-pin').value || '').trim();
      const maxAtt = (state.authSettings && state.authSettings.pinMaxAttempts) || 3;
      if (!/^[0-9]{4,6}$/.test(pinVal) || pinVal === '0000') {
        pinFailedCounts[found.id] = (pinFailedCounts[found.id] || 0) + 1;
        const used = pinFailedCounts[found.id];
        if (used >= maxAtt) {
          pinBlockedIds[found.id] = true;
          const accObj = getAuthorizedAccounts().find(x => x.id === found.id);
          setAuthMode('password', accObj);
          renderAccountList();
          err.textContent = 'Has superado los ' + maxAtt + ' intentos de PIN. Introduce tu contraseña completa para continuar.';
          err.hidden = false;
          $('login-password').focus();
          return;
        }
        err.textContent = 'PIN incorrecto (intento ' + used + ' de ' + maxAtt + '). Introduce tu PIN personal de 4 a 6 dígitos.';
        err.hidden = false;
        $('login-pin').select();
        return;
      }
      pinFailedCounts[found.id] = 0;
      finishSignIn(found.id);
      return;
    }

    const passVal = $('login-password').value;
    if (!passVal) {
      err.textContent = 'Introduce tu contraseña.';
      err.hidden = false;
      return;
    }
    advancePostPasswordChecks(found.id);
  });

  // Step 2A: mandatory password renewal
  $('reset-form').addEventListener('submit', e => {
    e.preventDefault();
    const err = $('reset-error');
    err.hidden = true;
    const p1 = $('reset-new').value;
    const p2 = $('reset-confirm').value;
    if (p1.length < 12) {
      err.textContent = 'La nueva contraseña debe tener al menos 12 caracteres.';
      err.hidden = false;
      return;
    }
    if (p1 !== p2) {
      err.textContent = 'Las contraseñas no coinciden.';
      err.hidden = false;
      return;
    }
    const rec = getAuthAccountRecord(pendingAccountId);
    const nextSec = { ...(rec.security || {}), passwordConfigured: true, passwordReset: false, activationPending: false };
    if (pendingAccountId === AUTH_PRINCIPAL_ID) {
      state.principalAccount = { ...rec, security: nextSec };
    } else {
      state.userAccess[pendingAccountId] = { ...rec, security: nextSec };
    }
    saveState(state);
    advancePostPasswordChecks(pendingAccountId);
  });

  // Step 0: Primer arranque (configurar cuenta del Administrador principal)
  $('setup-show-pass')?.addEventListener('change', e => {
    const t = e.target.checked ? 'text' : 'password';
    $('setup-pass').type = t;
    $('setup-confirm').type = t;
  });

  $('first-setup-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const err = $('setup-error');
    err.hidden = true;
    const adminName = $('setup-username').value.trim();
    const p1 = $('setup-pass').value;
    const p2 = $('setup-confirm').value;
    if (!adminName) {
      err.textContent = 'Introduce un nombre de usuario para el administrador principal.';
      err.hidden = false;
      return;
    }
    if (p1.length < 12) {
      err.textContent = 'La contraseña inicial debe tener al menos 12 caracteres.';
      err.hidden = false;
      return;
    }
    if (p1 !== p2) {
      err.textContent = 'Las contraseñas no coinciden.';
      err.hidden = false;
      return;
    }
    const want2fa = $('setup-enable-2fa').checked;
    const prevSec = (state.principalAccount && state.principalAccount.security) || {};
    state.principalAccount = {
      ...(state.principalAccount || {}),
      name: adminName,
      security: {
        ...prevSec,
        passwordConfigured: true,
        passwordReset: false,
        activationPending: false,
        twoFactorEnabled: want2fa ? false : !!prevSec.twoFactorEnabled,
      },
    };
    saveState(state);
    pendingKeep = true;
    postSetupTarget = '../configuracion-aplicacion/ConfiguracionAplicacion.html?section=setup&welcome=1';
    if (want2fa) {
      pendingAccountId = AUTH_PRINCIPAL_ID;
      $('setup2fa-who').textContent = adminName + ' · Administrador principal';
      $('setup2fa-error').hidden = true;
      $('setup2fa-form').reset();
      drawQR($('setup2fa-qr'), adminName);
      showStep('login-step-setup-2fa');
      $('setup2fa-code').focus();
      return;
    }
    finishSignIn(AUTH_PRINCIPAL_ID);
  });

  $('setup-back-login-btn')?.addEventListener('click', () => {
    showStep('login-step-credentials');
    renderAccountList();
    $('login-user').focus();
  });

  // Step 2B: mandatory 2FA setup
  $('setup2fa-form').addEventListener('submit', e => {
    e.preventDefault();
    const err = $('setup2fa-error');
    err.hidden = true;
    const code = $('setup2fa-code').value.trim();
    if (!/^[0-9]{6}$/.test(code)) {
      err.textContent = 'Introduce un código numérico de 6 dígitos.';
      err.hidden = false;
      return;
    }
    const rec = getAuthAccountRecord(pendingAccountId);
    const nextSec = { ...(rec.security || {}), twoFactorEnabled: true, factorReset: false };
    if (pendingAccountId === AUTH_PRINCIPAL_ID) {
      state.principalAccount = { ...rec, security: nextSec };
    } else {
      state.userAccess[pendingAccountId] = { ...rec, security: nextSec };
    }
    saveState(state);
    const codes = Array.from({ length: 6 }, () => randomText(5) + '-' + randomText(5));
    $('recovery-codes-grid').innerHTML = codes.map(c => `<span class="px-2 py-1 rounded bg-white border border-light-outline-variant text-center font-mono text-body-sm">${escHtml(c)}</span>`).join('');
    showStep('login-step-recovery-codes');
  });

  $('recovery-continue-btn').addEventListener('click', () => finishSignIn(pendingAccountId));

  // Step 2C: verify 2FA
  $('verify2fa-form').addEventListener('submit', e => {
    e.preventDefault();
    const err = $('verify2fa-error');
    err.hidden = true;
    const val = $('verify2fa-code').value.trim().toUpperCase();
    if (!/^[0-9]{6}$/.test(val) && !/^[A-Z2-7]{5}-[A-Z2-7]{5}$/.test(val)) {
      err.textContent = 'Introduce un código de 6 dígitos o un código de recuperación válido (ej. ABCDE-12345).';
      err.hidden = false;
      return;
    }
    finishSignIn(pendingAccountId);
  });

  document.querySelectorAll('[data-back-to-login]').forEach(btn => {
    btn.addEventListener('click', () => {
      pendingAccountId = '';
      showStep('login-step-credentials');
      $('login-password').focus();
    });
  });

  // Forgot password modal
  const infoDialog = $('login-info-dialog');
  $('login-forgot-btn').addEventListener('click', () => {
    $('login-dialog-title').textContent = 'Recuperar acceso';
    $('login-dialog-body').innerHTML = '<p class="text-body-sm text-light-on-surface-variant">Por seguridad, las contraseñas y códigos de doble factor solo los gestiona el titular o se restablecen desde administración.</p><p class="text-body-sm text-light-on-surface-variant mt-2">Solicita a un <strong>Administrador</strong> de la clínica que pulse <em>Restablecer contraseña</em> o <em>Restablecer doble factor</em> en <strong>Configuración → Usuarios</strong>. En tu próximo inicio de sesión podrás definir una nueva contraseña.</p>';
    infoDialog.showModal();
  });

  // Legal modal (accessible before login)
  $('login-legal-btn').addEventListener('click', () => {
    const ver = (state.applicationDemo && state.applicationDemo.version) || '1.4.0';
    const docs = legalDocs(ver);
    const renderDoc = d => `<section class="space-y-2 border-b border-light-outline-variant pb-4 last:border-b-0 last:pb-0">
      <h3 class="font-headline text-title-sm text-light-on-surface">${escHtml(d.title)}</h3>
      <p class="text-label-sm text-light-outline">${escHtml(d.subtitle)}</p>
      ${d.sections.map(s => `<div class="space-y-1"><p class="text-body-sm font-semibold text-light-on-surface">${escHtml(s.heading)}</p>${(s.paragraphs || []).map(p => `<p class="text-body-sm text-light-on-surface-variant">${escHtml(p)}</p>`).join('')}${s.bullets?.length ? `<ul class="list-disc pl-5 text-body-sm text-light-on-surface-variant space-y-0.5">${s.bullets.map(b => `<li>${escHtml(b)}</li>`).join('')}</ul>` : ''}</div>`).join('')}
    </section>`;
    $('login-dialog-title').textContent = 'Información legal · VERI*FACTU';
    $('login-dialog-body').innerHTML = `<div class="space-y-4 max-h-[60vh] overflow-y-auto pr-1">${renderDoc(docs.declaracion)}${renderDoc(docs.aviso)}</div>`;
    infoDialog.showModal();
  });

  $('login-dialog-close').addEventListener('click', () => infoDialog.close());

  // Preselect remembered account or launch initial setup
  if (needsInitialSetup) {
    $('setup-username').value = getAuthAccountName(AUTH_PRINCIPAL_ID) || 'administrador';
    const backBtn = $('setup-back-login-btn');
    if (backBtn) backBtn.hidden = !hasConfiguredAdmin;
    showStep('login-step-first-setup');
    setTimeout(() => $('setup-pass').focus(), 30);
  } else {
    const remId = (state.authSession && state.authSession.rememberedAccountId) || '';
    if (remId && isAuthAccountAllowed(remId)) {
      selectedAccountId = remId;
      const accs = getAuthorizedAccounts();
      const found = accs.find(x => x.id === remId);
      if (found) {
        $('login-user').value = found.identifier;
        syncPasswordFieldHint(found);
      }
    }
    showStep('login-step-credentials');
    renderAccountList();
    setTimeout(() => {
      if ($('login-user').value) {
        if (authMode === 'pin') $('login-pin').focus();
        else $('login-password').focus();
      } else {
        $('login-user').focus();
      }
    }, 30);
  }
}

const loginHtml = `${renderHead('Iniciar sesión')}
  <body class="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col justify-between p-gutter-xl">
    <div id="login-card-wrap" class="w-full max-w-4xl mx-auto my-auto">
      <div id="login-main-card" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] shadow-sm">
        <!-- Columna izquierda: formulario de inicio de sesión y pasos 2FA / renovación -->
        <section class="p-gutter-xl lg:p-8 flex flex-col justify-between space-y-6">
          <div class="space-y-5">
            <div class="flex items-center gap-gutter-md">
              <div id="login-brand-icon" class="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 3C7.03 3 3 7.03 3 12C3 16.97 7.03 21 12 21C16.97 21 21 16.97 21 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                  <path d="M12 8V16M8 12H16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
                </svg>
              </div>
              <img id="login-brand-logo" hidden alt="" class="max-h-10 max-w-[140px] object-contain shrink-0" />
              <div class="min-w-0">
                <p id="login-clinic-name" class="font-headline text-title-lg text-light-on-surface truncate">Clínica veterinaria El Rocho</p>
                <p class="text-label-sm text-light-outline">VetElRocho · Gestión Clínica Veterinaria</p>
              </div>
            </div>

            <div id="login-lock-banner" hidden role="status" class="p-gutter-md rounded border border-light-primary/30 bg-light-secondary-container/35 flex items-start gap-2.5 text-body-sm text-light-on-surface">
              <span class="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5">lock</span>
              <span id="login-lock-text"></span>
            </div>

            <!-- Paso 0: Primer arranque (sin cuentas configuradas todavía) -->
            <div id="login-step-first-setup" hidden class="space-y-4">
              <div>
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm font-medium mb-1.5">
                  <span class="material-symbols-outlined text-[14px]">rocket_launch</span>
                  <span>Primer acceso · Puesta en marcha</span>
                </span>
                <h1 class="font-headline text-headline-lg text-light-on-surface">Configurar administrador principal</h1>
                <p class="text-body-sm text-light-outline mt-1">Todavía no hay credenciales configuradas en esta instalación. Crea la contraseña del administrador principal para comenzar a configurar la clínica y autorizar al equipo.</p>
              </div>
              <form id="first-setup-form" class="space-y-3.5" novalidate>
                <div>
                  <label for="setup-username" class="block text-label-md text-light-on-surface mb-1">Usuario del administrador principal</label>
                  <input id="setup-username" type="text" required maxlength="60" value="administrador" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:bg-white focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                </div>
                <div>
                  <label for="setup-pass" class="block text-label-md text-light-on-surface mb-1">Contraseña inicial <span class="font-normal text-light-outline">(mínimo 12 caracteres)</span></label>
                  <input id="setup-pass" type="password" required minlength="12" autocomplete="new-password" placeholder="Crea una contraseña segura" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:bg-white focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                </div>
                <div>
                  <label for="setup-confirm" class="block text-label-md text-light-on-surface mb-1">Confirmar contraseña</label>
                  <input id="setup-confirm" type="password" required minlength="12" autocomplete="new-password" placeholder="Repite la contraseña" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:bg-white focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                </div>
                <div class="flex flex-wrap items-center justify-between gap-2 text-body-sm text-light-on-surface-variant">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input id="setup-show-pass" type="checkbox" class="rounded border-light-outline-variant text-light-primary" />
                    <span>Mostrar contraseñas</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input id="setup-enable-2fa" type="checkbox" checked class="rounded border-light-outline-variant text-light-primary" />
                    <span>Activar doble factor (2FA) ahora <span class="text-label-sm text-light-primary font-medium">(recomendado para administradores)</span></span>
                  </label>
                </div>
                <p id="setup-error" hidden role="alert" class="p-2.5 rounded bg-status-urgent-bg text-status-urgent-fg text-body-sm"></p>
                <div class="flex flex-wrap items-center gap-2 pt-1">
                  <button type="button" id="setup-back-login-btn" hidden class="h-10 px-gutter-md rounded border border-light-outline-variant text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low">Volver al acceso</button>
                  <button type="submit" id="setup-submit-btn" class="flex-1 h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">verified_user</span>
                    <span>Crear cuenta y entrar</span>
                  </button>
                </div>
              </form>
            </div>

            <!-- Paso 1: Credenciales -->
            <div id="login-step-credentials" class="space-y-4">
              <div>
                <h1 class="font-headline text-headline-lg text-light-on-surface">Iniciar sesión</h1>
                <p class="text-body-sm text-light-outline mt-0.5">Introduce tu usuario o correo electrónico y contraseña para acceder.</p>
              </div>

              <form id="login-form" class="space-y-4" novalidate>
                <div>
                  <label for="login-user" class="block text-label-md text-light-on-surface mb-1">Usuario o correo electrónico</label>
                  <input id="login-user" type="text" autocomplete="username" required placeholder="Ej. marta.gomez@vetelrocho.es o administrador" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:bg-white focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                </div>

                <div id="login-auth-mode-bar" hidden class="p-1 rounded bg-light-surface-container border border-light-outline-variant grid grid-cols-2 gap-1" role="group" aria-label="Método de desbloqueo">
                  <button type="button" data-auth-mode="pin" aria-pressed="true" class="h-8 rounded-sm bg-white text-light-primary text-label-md font-semibold shadow-sm transition-colors">PIN rápido (puesto compartido)</button>
                  <button type="button" data-auth-mode="password" aria-pressed="false" class="h-8 rounded-sm text-light-on-surface-variant text-label-md transition-colors">Contraseña completa</button>
                </div>

                <div id="login-pin-group" hidden>
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <label for="login-pin" class="text-label-md text-light-on-surface">PIN personal (4 a 6 dígitos)</label>
                    <span class="text-label-sm text-light-outline">Máx. 3 intentos</span>
                  </div>
                  <div class="relative">
                    <input id="login-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="••••" class="w-full h-10 pl-gutter-md pr-10 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-title-md tracking-[0.3em] text-light-on-surface focus:bg-white focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                    <button type="button" id="login-pin-toggle" aria-label="Mostrar u ocultar PIN" class="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded text-light-outline hover:text-light-on-surface flex items-center justify-center">
                      <span id="login-pin-toggle-icon" class="material-symbols-outlined text-[18px]">visibility</span>
                    </button>
                  </div>
                  <p class="text-[11px] text-light-outline mt-1">Solo disponible en puestos ya autenticados y bloqueados. Al cerrar sesión se exige la contraseña completa.</p>
                </div>

                <div id="login-password-group">
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <label id="login-password-label" for="login-password" class="text-label-md text-light-on-surface">Contraseña</label>
                    <button type="button" id="login-forgot-btn" class="text-label-sm text-light-primary hover:underline">¿Has olvidado tu contraseña?</button>
                  </div>
                  <div class="relative">
                    <input id="login-password" type="password" autocomplete="current-password" required placeholder="Introduce tu contraseña" class="w-full h-10 pl-gutter-md pr-10 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:bg-white focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                    <button type="button" id="login-pass-toggle" aria-label="Mostrar u ocultar contraseña" class="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded text-light-outline hover:text-light-on-surface flex items-center justify-center">
                      <span id="login-pass-toggle-icon" class="material-symbols-outlined text-[18px]">visibility</span>
                    </button>
                  </div>
                </div>

                <label class="flex items-center gap-2 text-body-sm text-light-on-surface-variant cursor-pointer">
                  <input id="login-keep" type="checkbox" checked class="rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                  <span>Mantener sesión iniciada en este navegador</span>
                </label>

                <p id="login-error" hidden role="alert" class="p-2.5 rounded bg-status-urgent-bg text-status-urgent-fg text-body-sm"></p>

                <button type="submit" id="login-submit-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors inline-flex items-center justify-center gap-2">
                  <span id="login-submit-icon" class="material-symbols-outlined text-[18px]">login</span>
                  <span id="login-submit-label">Iniciar sesión</span>
                </button>
              </form>
            </div>

            <!-- Paso 2A: Renovación obligatoria de contraseña / activación inicial -->
            <div id="login-step-reset-password" hidden class="space-y-4">
              <div>
                <h2 id="reset-heading" class="font-headline text-headline-md text-light-on-surface">Renovar contraseña</h2>
                <p id="reset-who" class="text-label-md text-light-primary mt-0.5"></p>
                <p id="reset-desc" class="text-body-sm text-light-outline mt-1">Se ha solicitado el restablecimiento de tu contraseña. Crea una nueva de al menos 12 caracteres para continuar.</p>
              </div>
              <form id="reset-form" class="space-y-3" novalidate>
                <div>
                  <label for="reset-new" class="block text-label-md text-light-on-surface mb-1">Nueva contraseña</label>
                  <input id="reset-new" type="password" minlength="12" required autocomplete="new-password" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-md" />
                </div>
                <div>
                  <label for="reset-confirm" class="block text-label-md text-light-on-surface mb-1">Confirmar nueva contraseña</label>
                  <input id="reset-confirm" type="password" minlength="12" required autocomplete="new-password" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-md" />
                </div>
                <p id="reset-error" hidden role="alert" class="p-2.5 rounded bg-status-urgent-bg text-status-urgent-fg text-body-sm"></p>
                <div class="flex items-center gap-2 pt-1">
                  <button type="button" data-back-to-login class="h-10 px-gutter-md rounded border border-light-outline-variant text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low">Volver</button>
                  <button type="submit" class="flex-1 h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar y continuar</button>
                </div>
              </form>
            </div>

            <!-- Paso 2B: Configuración obligatoria de 2FA -->
            <div id="login-step-setup-2fa" hidden class="space-y-4">
              <div>
                <h2 class="font-headline text-headline-md text-light-on-surface">Configurar doble factor</h2>
                <p id="setup2fa-who" class="text-label-md text-light-primary mt-0.5"></p>
                <p class="text-body-sm text-light-outline mt-1">Tu cuenta requiere doble factor. Escanea el código QR con tu aplicación autenticadora e introduce el código de 6 dígitos.</p>
              </div>
              <canvas id="setup2fa-qr" width="220" height="220" class="block mx-auto rounded border border-light-outline-variant" aria-label="Código QR de configuración"></canvas>
              <form id="setup2fa-form" class="space-y-3" novalidate>
                <div>
                  <label for="setup2fa-code" class="block text-label-md text-light-on-surface mb-1">Código de 6 dígitos</label>
                  <input id="setup2fa-code" type="text" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required placeholder="000000" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-md tracking-widest" />
                </div>
                <p id="setup2fa-error" hidden role="alert" class="p-2.5 rounded bg-status-urgent-bg text-status-urgent-fg text-body-sm"></p>
                <div class="flex items-center gap-2">
                  <button type="button" data-back-to-login class="h-10 px-gutter-md rounded border border-light-outline-variant text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low">Volver</button>
                  <button type="submit" class="flex-1 h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Activar y continuar</button>
                </div>
              </form>
            </div>

            <!-- Paso 2D: Códigos de recuperación -->
            <div id="login-step-recovery-codes" hidden class="space-y-4">
              <div>
                <h2 class="font-headline text-headline-md text-light-on-surface">Códigos de recuperación</h2>
                <p class="text-body-sm text-light-outline mt-1">Guarda estos códigos en un lugar seguro. Solo se muestran una vez y cada código es de un solo uso.</p>
              </div>
              <div id="recovery-codes-grid" class="grid grid-cols-2 gap-2 p-3 rounded bg-light-surface-container-low border border-light-outline-variant"></div>
              <button type="button" id="recovery-continue-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">He guardado mis códigos · Entrar</button>
            </div>

            <!-- Paso 2C: Verificación 2FA -->
            <div id="login-step-verify-2fa" hidden class="space-y-4">
              <div>
                <h2 class="font-headline text-headline-md text-light-on-surface">Verificación en dos pasos</h2>
                <p id="verify2fa-who" class="text-label-md text-light-primary mt-0.5"></p>
                <p class="text-body-sm text-light-outline mt-1">Introduce el código de 6 dígitos de tu aplicación autenticadora o uno de tus códigos de recuperación.</p>
              </div>
              <form id="verify2fa-form" class="space-y-3" novalidate>
                <div>
                  <label for="verify2fa-code" class="block text-label-md text-light-on-surface mb-1">Código de verificación</label>
                  <input id="verify2fa-code" type="text" autocomplete="one-time-code" maxlength="11" required placeholder="123456" class="w-full h-10 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-md tracking-widest" />
                </div>
                <p id="verify2fa-error" hidden role="alert" class="p-2.5 rounded bg-status-urgent-bg text-status-urgent-fg text-body-sm"></p>
                <div class="flex items-center gap-2">
                  <button type="button" data-back-to-login class="h-10 px-gutter-md rounded border border-light-outline-variant text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low">Volver</button>
                  <button type="submit" id="verify2fa-submit-btn" class="flex-1 h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Verificar y entrar</button>
                </div>
              </form>
            </div>
          </div>

          <div class="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2 text-label-sm text-light-outline">
            <span>Atajo de bloqueo rápido: <kbd class="px-1.5 py-0.5 rounded bg-light-surface-container font-mono text-[11px] text-light-on-surface">Ctrl + Shift + L</kbd></span>
            <button type="button" id="login-legal-btn" class="inline-flex items-center gap-1 text-light-primary hover:underline">
              <span class="material-symbols-outlined text-[15px]">gavel</span>
              <span>Legal · VERI*FACTU</span>
            </button>
          </div>
        </section>

        <!-- Columna derecha: Cuentas en este equipo (Opción A · puesto compartido) -->
        <aside id="login-accounts-aside" class="bg-light-surface-container-low border-t lg:border-t-0 lg:border-l border-light-outline-variant p-gutter-xl flex flex-col justify-between gap-4">
          <div class="space-y-3">
            <div>
              <h2 class="font-headline text-title-md text-light-on-surface flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[19px] text-light-primary">group</span>
                <span>Cuentas en este equipo</span>
              </h2>
              <p class="text-label-sm text-light-outline mt-0.5">Selecciona tu usuario para rellenar el acceso y validar con tu contraseña.</p>
            </div>
            <div id="login-accounts-list" class="space-y-2 max-h-[380px] overflow-y-auto pr-0.5"></div>
          </div>
          <p class="text-[11px] text-light-outline leading-snug">El menú y las funciones disponibles se adaptan automáticamente al nivel y permisos configurados para cada cuenta.</p>
        </aside>
      </div>
    </div>

    <dialog id="login-info-dialog" aria-labelledby="login-dialog-title" class="m-auto w-[min(640px,92vw)] p-5 rounded-md bg-white text-light-on-surface border border-light-outline-variant backdrop:bg-black/40">
      <div class="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
        <h2 id="login-dialog-title" class="font-headline text-title-md"></h2>
        <button type="button" id="login-dialog-close" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
      </div>
      <div id="login-dialog-body" class="mt-4"></div>
    </dialog>

    <script>
${renderCoreRuntimeJs()}
${getLegalDocsRuntime()}
${qrLib}
(${loginView.toString()})();
    </script>
  </body>
</html>`;

const target = path.join(outRoot, 'screens/inicio-sesion/IniciarSesion.html');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, loginHtml, 'utf8');
console.log('Generated: screens/inicio-sesion/IniciarSesion.html', Buffer.byteLength(loginHtml, 'utf8'), 'bytes');
