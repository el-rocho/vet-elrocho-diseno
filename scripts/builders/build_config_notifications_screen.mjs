import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(__dirname, '../../prototype');

function writeScreen(relPath, html) {
  const full = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
  console.log('Generated:', relPath, Buffer.byteLength(html, 'utf8'), 'bytes');
}

function notificationsView() {
  const $ = id => document.getElementById(id);
  initShell();

  const ns = getNotificationSettings();
  const dialog = $('notif-channel-dialog');
  const params = new URLSearchParams(location.search);
  const VALID_TABS = ['canales', 'reglas', 'plantillas', 'registro', 'internos'];
  let activeTab = VALID_TABS.includes(params.get('tab')) ? params.get('tab') : 'canales';
  let selectedChannel = 'whatsapp';
  let selectedRuleId = ns.rules[1]?.id || ns.rules[0]?.id || '';
  let selectedTemplateId = ns.templates[1]?.id || ns.templates[0]?.id || '';
  let templateChannel = 'whatsapp';
  let selectedLogId = params.get('logId') || (getNotificationLog()[0]?.id || '');
  let logFilterClientId = params.get('clientId') || '';
  let logPage = 1;
  const LOG_PAGE_SIZE = 8;
  let lastFocusedTemplateField = null;

  // Fallback light-dismiss para navegadores sin closedby="any"
  if (dialog && !('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside = rect.top <= event.clientY && event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX && event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  }

  const CHANNEL_META = {
    whatsapp: { name: 'WhatsApp', icon: 'chat', accent: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
    telegram: { name: 'Telegram', icon: 'send', accent: 'text-sky-700 bg-sky-50 border-sky-200' },
    email: { name: 'Correo electrónico', icon: 'mail', accent: 'text-light-primary bg-light-secondary-container/45 border-light-outline-variant' },
  };

  const TEMPLATE_VARS = [
    '{cliente_nombre}', '{mascota_nombre}', '{mascota_especie}', '{cita_fecha}', '{cita_hora}',
    '{cita_motivo}', '{veterinario}', '{clinica_nombre}', '{clinica_telefono}', '{clinica_direccion}',
    '{vacuna_nombre}', '{vacuna_fecha}', '{documento_numero}', '{importe_pendiente}'
  ];

  const ALL_ROLES = ['Todos', 'Administrador', 'Veterinario', 'Auxiliar veterinario', 'Administrativo', 'Recepción', 'Peluquero'];

  function badgeToneCls(tone) {
    if (tone === 'emerald') return 'bg-status-confirmed-bg text-status-confirmed-fg';
    if (tone === 'amber') return 'bg-status-waiting-bg text-status-waiting-fg';
    if (tone === 'red') return 'bg-status-cancelled-bg text-status-cancelled-fg';
    if (tone === 'sky') return 'bg-status-consulting-bg text-status-consulting-fg';
    return 'bg-light-surface-container text-light-on-surface-variant';
  }

  function logStatusTone(st) {
    if (st === 'Confirmado' || st === 'Entregado' || st === 'Leído') return 'emerald';
    if (st === 'Enviado' || st === 'Programado') return 'sky';
    if (st === 'Fallido') return 'red';
    return 'amber';
  }

  function consentBadge(kind) {
    if (kind === 'docs') return '<span class="px-1.5 py-0.5 rounded-sm text-[11px] bg-status-consulting-bg text-status-consulting-fg">Documentos</span>';
    if (kind === 'marketing') return '<span class="px-1.5 py-0.5 rounded-sm text-[11px] bg-status-waiting-bg text-status-waiting-fg">Comercial (opt-in)</span>';
    return '<span class="px-1.5 py-0.5 rounded-sm text-[11px] bg-status-confirmed-bg text-status-confirmed-fg">Asistencial</span>';
  }

  function formatRuleTiming(r) {
    if (r.timingMode === 'immediate') return 'Al producirse el evento';
    if (r.timingMode === 'manual') return 'Envío manual / bajo demanda';
    if (r.timingMode === 'on_date') return 'El mismo día';
    const unit = r.offsetUnit === 'days' ? (Number(r.offsetValue) === 1 ? 'día' : 'días') : (Number(r.offsetValue) === 1 ? 'hora' : 'horas');
    return `${r.offsetValue} ${unit} ${r.timingMode === 'after' ? 'después' : 'antes'}`;
  }

  function isGroomingActive() {
    const acts = state.clinic?.economicActivities;
    if (!Array.isArray(acts)) return true;
    const g = acts.find(a => a && a.id === 'grooming');
    return !g || g.enabled !== false;
  }

  function nowStamp() {
    return new Date().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
  }

  function updateTabCounts() {
    const activeRules = (ns.rules || []).filter(r => r.active && (!r.activityId || r.activityId !== 'grooming' || isGroomingActive())).length;
    const activeBell = (ns.internalBell?.events || []).filter(e => e.enabled).length;
    if ($('pill-rules-count')) $('pill-rules-count').textContent = String(activeRules);
    if ($('pill-log-count')) $('pill-log-count').textContent = String(getNotificationLog().length);
    if ($('pill-bell-count')) $('pill-bell-count').textContent = String(activeBell);
  }

  function setActiveTab(tabKey, focusTab = false) {
    activeTab = VALID_TABS.includes(tabKey) ? tabKey : 'canales';
    VALID_TABS.forEach(k => {
      const btn = $('avisos-tab-' + k);
      const panel = $('avisos-panel-' + k);
      const isSel = k === activeTab;
      if (btn) {
        btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
        btn.tabIndex = isSel ? 0 : -1;
        btn.className = 'avisos-tab-btn shrink-0 pb-2.5 border-b-2 font-headline text-title-md inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ' +
          (isSel ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface');
        if (isSel && focusTab) btn.focus();
      }
      if (panel) panel.hidden = !isSel;
    });
    renderCurrentTab();
  }

  document.querySelectorAll('.avisos-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.avtab));
    btn.addEventListener('keydown', (e) => {
      const idx = VALID_TABS.indexOf(btn.dataset.avtab);
      if (e.key === 'ArrowRight') { e.preventDefault(); setActiveTab(VALID_TABS[(idx + 1) % VALID_TABS.length], true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setActiveTab(VALID_TABS[(idx - 1 + VALID_TABS.length) % VALID_TABS.length], true); }
      else if (e.key === 'Home') { e.preventDefault(); setActiveTab(VALID_TABS[0], true); }
      else if (e.key === 'End') { e.preventDefault(); setActiveTab(VALID_TABS[VALID_TABS.length - 1], true); }
    });
  });

  // =========================================================================
  // PESTAÑA 1: CANALES Y FUNCIONAMIENTO INTERNO
  // =========================================================================
  function renderChannelsTab() {
    const p = ns.policy;
    const banner = $('avisos-global-banner');
    if (p.masterPaused) {
      banner.hidden = false;
      banner.className = 'p-gutter-md rounded border border-status-cancelled-fg/35 bg-status-cancelled-bg text-status-cancelled-fg text-body-sm flex flex-wrap items-center justify-between gap-2';
      banner.innerHTML = `<div class="flex items-center gap-2"><span class="material-symbols-outlined text-[18px]">pause_circle</span><span><strong>Envíos automáticos pausados globalmente.</strong> No saldrá ningún recordatorio a clientes hasta reactivar el envío.</span></div><button type="button" id="resume-master-btn" class="h-8 px-3 rounded bg-white border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low">Reanudar envíos</button>`;
      $('resume-master-btn').onclick = () => { ns.policy.masterPaused = false; saveState(state); renderCurrentTab(); showGlobalToast('Envíos automáticos reanudados.'); };
    } else if (p.testMode) {
      banner.hidden = false;
      banner.className = 'p-gutter-md rounded border border-sky-200 bg-sky-50 text-light-primary text-body-sm flex flex-wrap items-center justify-between gap-2';
      banner.innerHTML = `<div class="flex items-center gap-2"><span class="material-symbols-outlined text-[18px]">science</span><span><strong>Modo pruebas activo.</strong> Los envíos se registran en el historial sin entregarse a destinatarios reales.</span></div><button type="button" id="disable-testmode-btn" class="h-8 px-3 rounded bg-white border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low">Pasar a envío real</button>`;
      $('disable-testmode-btn').onclick = () => { ns.policy.testMode = false; saveState(state); renderCurrentTab(); showGlobalToast('Modo de envío real activado.'); };
    } else {
      banner.hidden = true;
    }

    const orderIds = ['email', 'whatsapp', 'telegram'];
    $('channels-cards-list').innerHTML = orderIds.map(chId => {
      const meta = CHANNEL_META[chId];
      const info = getChannelStatusSummary(chId);
      const ch = ns.channels[chId];
      const isSel = selectedChannel === chId;
      return `<article data-select-channel="${chId}" class="channel-card cursor-pointer rounded-md border p-gutter-md transition-colors ${isSel ? 'border-light-primary bg-light-secondary-container/20' : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low/60'}">
        <div class="flex flex-wrap items-start justify-between gap-gutter-sm">
          <div class="flex items-start gap-gutter-sm min-w-0 flex-1">
            <span class="w-10 h-10 rounded border flex items-center justify-center shrink-0 ${meta.accent}">
              <span class="material-symbols-outlined text-[20px]">${meta.icon}</span>
            </span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-title-md text-light-on-surface">${meta.name}</h3>
                <span class="px-2 py-0.5 rounded-sm text-label-sm font-medium ${badgeToneCls(info.tone)}">${escHtml(info.badge)}</span>
              </div>
              <p class="text-body-sm text-light-on-surface-variant mt-0.5">${escHtml(info.modeLabel)}</p>
              <p class="text-label-sm text-light-outline mt-0.5 truncate">${escHtml(info.subtitle)}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <label class="inline-flex items-center gap-1.5 text-label-md text-light-on-surface cursor-pointer select-none px-2 py-1 rounded border border-light-outline-variant bg-white" data-stop-card="1">
              <input type="checkbox" data-toggle-channel="${chId}" ${ch.enabled ? 'checked' : ''} class="rounded text-light-primary" />
              <span>${ch.enabled ? 'Activo' : 'Inactivo'}</span>
            </label>
            <button type="button" data-config-channel="${chId}" class="h-8 px-3 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container">Configurar</button>
            <button type="button" data-test-channel="${chId}" class="h-8 px-3 rounded border border-light-outline-variant bg-white text-label-md text-light-on-surface hover:bg-light-surface-container-low">Probar</button>
          </div>
        </div>
      </article>`;
    }).join('');

    $('channels-cards-list').querySelectorAll('.channel-card').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('button, input, label')) return;
        selectedChannel = el.dataset.selectChannel;
        renderChannelsTab();
      });
    });
    $('channels-cards-list').querySelectorAll('[data-toggle-channel]').forEach(inp => {
      inp.addEventListener('change', () => {
        const chId = inp.dataset.toggleChannel;
        ns.channels[chId].enabled = inp.checked;
        saveState(state);
        selectedChannel = chId;
        renderChannelsTab();
        showGlobalToast(CHANNEL_META[chId].name + (inp.checked ? ' activado.' : ' desactivado.'));
      });
    });
    $('channels-cards-list').querySelectorAll('[data-config-channel]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedChannel = btn.dataset.configChannel;
        openChannelModal(selectedChannel);
      });
    });
    $('channels-cards-list').querySelectorAll('[data-test-channel]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedChannel = btn.dataset.testChannel;
        runChannelTest(selectedChannel);
      });
    });

    // Orden de preferencia de canales
    const orderList = $('policy-channel-order');
    orderList.innerHTML = p.channelOrder.map((chId, idx) => `
      <div class="flex items-center justify-between gap-2 px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-container-low/50">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-5 h-5 rounded-full bg-light-primary text-light-on-primary text-label-sm font-mono inline-flex items-center justify-center shrink-0">${idx + 1}</span>
          <span class="material-symbols-outlined text-[18px] text-light-primary shrink-0">${CHANNEL_META[chId].icon}</span>
          <span class="text-body-sm font-medium text-light-on-surface">${CHANNEL_META[chId].name}</span>
          <span class="text-label-sm text-light-outline">· ${escHtml(getChannelStatusSummary(chId).badge)}</span>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-move-ch="${chId}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} aria-label="Subir prioridad de ${CHANNEL_META[chId].name}" class="w-7 h-7 rounded border border-light-outline-variant bg-white hover:bg-light-surface-container-low disabled:opacity-35 inline-flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">arrow_upward</span></button>
          <button type="button" data-move-ch="${chId}" data-dir="1" ${idx === p.channelOrder.length - 1 ? 'disabled' : ''} aria-label="Bajar prioridad de ${CHANNEL_META[chId].name}" class="w-7 h-7 rounded border border-light-outline-variant bg-white hover:bg-light-surface-container-low disabled:opacity-35 inline-flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">arrow_downward</span></button>
        </div>
      </div>
    `).join('');
    orderList.querySelectorAll('[data-move-ch]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chId = btn.dataset.moveCh;
        const dir = Number(btn.dataset.dir);
        const i = ns.policy.channelOrder.indexOf(chId);
        const target = i + dir;
        if (i < 0 || target < 0 || target >= ns.policy.channelOrder.length) return;
        const copy = [...ns.policy.channelOrder];
        [copy[i], copy[target]] = [copy[target], copy[i]];
        ns.policy.channelOrder = copy;
        saveState(state);
        renderChannelsTab();
      });
    });

    // Sincronizar campos de funcionamiento interno
    $('pol-fallback').checked = !!p.enableFallback;
    $('pol-quiet').checked = !!p.quietHoursEnabled;
    $('pol-start').value = p.allowedStart || '09:00';
    $('pol-end').value = p.allowedEnd || '20:30';
    $('pol-sundays').checked = !!p.skipSundays;
    $('pol-holidays').checked = !!p.skipHolidays;
    $('pol-retries').value = String(p.maxRetries ?? 2);
    $('pol-retry-min').value = String(p.retryIntervalMin ?? 30);
    $('pol-min-notice').value = String(p.minNoticeMinutes ?? 60);
    $('pol-cancel-reschedule').checked = !!p.cancelPendingOnReschedule;
    $('pol-bell-fail').checked = !!p.notifyBellOnFailure;
    $('pol-bell-reply').checked = !!p.notifyBellOnClientReply;
    $('pol-test-mode').checked = !!p.testMode;
    $('pol-master-paused').checked = !!p.masterPaused;

    const holidayCount = (state.restEvents || []).filter(e => e && e.kind === 'holiday').length;
    $('pol-holidays-hint').textContent = `Actualmente hay ${holidayCount} ${holidayCount === 1 ? 'festivo configurado' : 'festivos configurados'} en Equipo → Descanso.`;

    renderChannelDetailRail();
  }

  function renderChannelDetailRail() {
    const chId = selectedChannel;
    const ch = ns.channels[chId];
    const meta = CHANNEL_META[chId];
    const info = getChannelStatusSummary(chId);
    const clients = state.clients || [];
    const totalCli = clients.length;
    const acceptCare = clients.filter(c => c.acceptsReminders).length;
    const tgLinked = clients.filter(c => c.telegramLinked).length;
    const withEmail = clients.filter(c => String(c.email || '').trim()).length;

    const rows = [];
    if (chId === 'email') {
      rows.push(['Método', info.modeLabel]);
      if (ch.mode === 'smtp') {
        rows.push(['Servidor SMTP', `${ch.smtpHost || '—'}:${ch.smtpPort || 587} (${String(ch.smtpSecurity || 'starttls').toUpperCase()})`]);
        rows.push(['Usuario / Contraseña', `${ch.smtpUser || '—'} · ${ch.smtpPassConfigured ? 'Contraseña guardada' : 'Pendiente'}`]);
      } else {
        rows.push(['Endpoint API', ch.apiEndpoint || '—']);
        rows.push(['API Key', ch.apiKeyConfigured ? 'Configurada' : 'Pendiente']);
      }
      rows.push(['Remitente (From)', `${ch.fromName || ''} <${ch.fromEmail || '—'}>`]);
      rows.push(['Responder a (Reply-To)', ch.replyTo || '—']);
    } else if (chId === 'whatsapp') {
      rows.push(['Modo operativo', info.modeLabel]);
      rows.push(['Teléfono emisor', ch.senderPhone || '—']);
      if (ch.mode === 'api') {
        rows.push(['Phone Number ID', ch.phoneNumberId || 'Sin configurar']);
        rows.push(['WABA ID', ch.wabaId || 'Sin configurar']);
        rows.push(['Token Meta / Webhook', `${ch.accessTokenConfigured ? 'Token guardado' : 'Sin token'} · ${ch.webhookVerifyTokenConfigured ? 'Webhook listo' : 'Sin webhook'}`]);
        rows.push(['Confirmación interactiva', ch.allowInteractiveReplies ? 'Activada (Confirmar / Cambiar)' : 'Desactivada']);
      } else {
        rows.push(['Funcionamiento', 'Abre WhatsApp Web / App con la plantilla lista para enviar en 1 clic sin coste por conversación Meta.']);
      }
    } else if (chId === 'telegram') {
      rows.push(['Bot vinculado', ch.botUsername ? '@' + ch.botUsername.replace(/^@/, '') : 'Sin configurar']);
      rows.push(['Token @BotFather', ch.botTokenConfigured ? 'Configurado' : 'Pendiente']);
      rows.push(['Recepción de respuestas', ch.updateMode === 'polling' ? 'Long Polling' : 'Webhook (' + (ch.webhookUrl || 'sin URL') + ')']);
      rows.push(['Caducidad enlace / QR', `${ch.linkExpiryMinutes || 30} minutos`]);
      rows.push(['Botones inline', ch.allowInteractiveButtons ? 'Activados (Confirmar / Cambiar)' : 'Desactivados']);
    }
    rows.push(['Última comprobación', ch.lastTest ? `${ch.lastTest.at} · ${ch.lastTest.summary}` : 'Sin comprobar']);

    const helpNote = chId === 'telegram'
      ? 'Telegram requiere que el cliente inicie el bot una vez. En la ficha de cada cliente (Clientes → Editar → Seguro, origen y avisos) puedes generar un código QR para mostrador o copiar un enlace único temporal.'
      : (chId === 'whatsapp'
        ? (ch.mode === 'api'
          ? 'Los avisos automáticos iniciados fuera de la ventana de 24 h requieren plantillas aprobadas en Meta (pestaña Plantillas). Si prefieres enviar sin pasarela de pago, cambia al modo WhatsApp asistido.'
          : 'En modo asistido no necesitas credenciales de Meta: desde Cita o Registro de avisos podrás abrir WhatsApp Web con el texto preparado y registrar el envío.')
        : 'El correo electrónico es el canal recomendado para adjuntar PDFs (facturas, presupuestos, recetas) y como respaldo automático si falla mensajería.');

    $('avisos-right-rail').innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <p class="text-label-sm uppercase tracking-wide text-light-outline">Detalle del canal</p>
          <h2 class="font-headline text-headline-md text-light-on-surface mt-0.5">${meta.name}</h2>
        </div>
        <span class="px-2 py-0.5 rounded-sm text-label-sm font-medium shrink-0 ${badgeToneCls(info.tone)}">${escHtml(info.badge)}</span>
      </div>
      <dl class="rounded bg-light-surface-container-low p-gutter-md space-y-2 text-body-sm">
        ${rows.map(([k, v]) => `<div><dt class="text-label-sm text-light-outline">${escHtml(k)}</dt><dd class="font-medium text-light-on-surface break-words">${escHtml(v)}</dd></div>`).join('')}
      </dl>
      <div class="flex flex-wrap gap-2">
        <button type="button" id="rail-edit-channel-btn" class="flex-1 h-9 px-3 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Editar configuración</button>
        <button type="button" id="rail-test-channel-btn" class="h-9 px-3 rounded border border-light-outline-variant text-label-lg text-light-on-surface hover:bg-light-surface-container-low">Probar</button>
      </div>
      <div class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 text-label-md text-light-on-surface-variant leading-relaxed">${escHtml(helpNote)}</div>
      <div class="border-t border-light-outline-variant pt-gutter-md space-y-2">
        <h3 class="text-title-md text-light-on-surface">Cobertura en fichas de clientes</h3>
        <div class="grid grid-cols-2 gap-2 text-center">
          <div class="p-2 rounded bg-light-surface-container-low border border-light-outline-variant">
            <p class="font-mono text-title-md text-light-on-surface">${acceptCare}/${totalCli}</p>
            <p class="text-label-sm text-light-outline">Aceptan avisos</p>
          </div>
          <div class="p-2 rounded bg-light-surface-container-low border border-light-outline-variant">
            <p class="font-mono text-title-md text-light-on-surface">${tgLinked}</p>
            <p class="text-label-sm text-light-outline">Telegram vinculado</p>
          </div>
        </div>
        <p class="text-label-sm text-light-outline">${withEmail} de ${totalCli} clientes tienen correo electrónico registrado. <a href="../clientes/Clientes.html" target="_blank" rel="noopener noreferrer" class="text-light-primary hover:underline">Gestionar en Clientes</a></p>
      </div>
    `;
    $('rail-edit-channel-btn').onclick = () => openChannelModal(chId);
    $('rail-test-channel-btn').onclick = () => runChannelTest(chId);
  }

  $('policy-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const start = $('pol-start').value || '09:00';
    const end = $('pol-end').value || '20:30';
    if ($('pol-quiet').checked && start >= end) {
      $('policy-feedback').textContent = 'La hora de inicio de la ventana debe ser anterior a la hora de fin.';
      $('pol-start').focus();
      return;
    }
    $('policy-feedback').textContent = '';
    Object.assign(ns.policy, {
      enableFallback: $('pol-fallback').checked,
      quietHoursEnabled: $('pol-quiet').checked,
      allowedStart: start,
      allowedEnd: end,
      skipSundays: $('pol-sundays').checked,
      skipHolidays: $('pol-holidays').checked,
      maxRetries: Math.max(0, Math.min(5, Number($('pol-retries').value) || 0)),
      retryIntervalMin: Math.max(5, Math.min(240, Number($('pol-retry-min').value) || 30)),
      minNoticeMinutes: Math.max(0, Math.min(720, Number($('pol-min-notice').value) || 60)),
      cancelPendingOnReschedule: $('pol-cancel-reschedule').checked,
      notifyBellOnFailure: $('pol-bell-fail').checked,
      notifyBellOnClientReply: $('pol-bell-reply').checked,
      testMode: $('pol-test-mode').checked,
      masterPaused: $('pol-master-paused').checked,
    });
    saveState(state);
    renderChannelsTab();
    showGlobalToast('Reglas generales de envío guardadas.');
  });

  function secretFieldHtml(id, name, configured, placeholder) {
    const ph = configured ? '•••••••••••• (guardada · dejar vacío para conservar)' : placeholder;
    return `<div class="flex gap-1.5 items-stretch">
      <input id="${id}" name="${name}" type="password" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="${escHtml(ph)}" class="flex-1 min-w-0 h-9 px-gutter-md rounded border border-light-outline-variant bg-white font-mono text-body-sm" />
      <button type="button" data-toggle-secret="${id}" aria-pressed="false" aria-label="Mostrar u ocultar valor" class="shrink-0 px-2.5 rounded border border-light-outline-variant bg-white hover:bg-light-surface-container-low inline-flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">visibility</span></button>
    </div>`;
  }

  function bindSecretToggles(rootEl) {
    rootEl.querySelectorAll('[data-toggle-secret]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = $(btn.dataset.toggleSecret);
        if (!inp) return;
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        btn.setAttribute('aria-pressed', String(show));
        btn.querySelector('.material-symbols-outlined').textContent = show ? 'visibility_off' : 'visibility';
      });
    });
  }

  function openChannelModal(chId) {
    const ch = ns.channels[chId];
    const meta = CHANNEL_META[chId];
    const clinic = state.clinic || {};
    let bodyHtml = '';
    if (chId === 'email') {
      bodyHtml = `
        <fieldset class="space-y-2">
          <legend class="text-label-md font-medium text-light-on-surface">Método de envío</legend>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label class="flex items-start gap-2 p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
              <input type="radio" name="emailMode" value="smtp" ${ch.mode === 'smtp' ? 'checked' : ''} class="mt-0.5 text-light-primary" />
              <span><strong class="block text-body-sm">SMTP propio</strong><span class="text-label-sm text-light-outline">Servidor de correo de la clínica o proveedor habitual.</span></span>
            </label>
            <label class="flex items-start gap-2 p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
              <input type="radio" name="emailMode" value="api" ${ch.mode === 'api' ? 'checked' : ''} class="mt-0.5 text-light-primary" />
              <span><strong class="block text-body-sm">API transaccional</strong><span class="text-label-sm text-light-outline">Brevo, Mailgun, Resend o Amazon SES con control de rebotes.</span></span>
            </label>
          </div>
        </fieldset>
        <div id="cm-email-smtp" ${ch.mode === 'api' ? 'hidden' : ''} class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded border border-light-outline-variant bg-light-surface-container-low/40">
          <div class="sm:col-span-2">
            <label for="ch-smtp-host" class="block text-label-md mb-1">Servidor SMTP</label>
            <input id="ch-smtp-host" name="smtpHost" type="text" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(ch.smtpHost || '')}" placeholder="smtp.tuclinica.es" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-white font-mono text-body-sm" />
          </div>
          <div>
            <label for="ch-smtp-port" class="block text-label-md mb-1">Puerto</label>
            <input id="ch-smtp-port" name="smtpPort" type="text" inputmode="numeric" value="${escHtml(String(ch.smtpPort || 587))}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-white font-mono text-body-sm" />
          </div>
          <div>
            <label for="ch-smtp-sec" class="block text-label-md mb-1">Cifrado</label>
            <select id="ch-smtp-sec" name="smtpSecurity" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-white text-body-sm">
              <option value="starttls" ${ch.smtpSecurity === 'starttls' ? 'selected' : ''}>STARTTLS (587)</option>
              <option value="ssl" ${ch.smtpSecurity === 'ssl' ? 'selected' : ''}>SSL / TLS (465)</option>
              <option value="none" ${ch.smtpSecurity === 'none' ? 'selected' : ''}>Sin cifrado (solo red local)</option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label for="ch-smtp-user" class="block text-label-md mb-1">Usuario SMTP</label>
            <input id="ch-smtp-user" name="smtpUser" type="text" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(ch.smtpUser || '')}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-white font-mono text-body-sm" />
          </div>
          <div class="sm:col-span-3">
            <label for="ch-smtp-pass" class="block text-label-md mb-1">Contraseña SMTP</label>
            ${secretFieldHtml('ch-smtp-pass', 'smtpPass', ch.smtpPassConfigured, 'Introduce la contraseña de aplicación o SMTP')}
          </div>
        </div>
        <div id="cm-email-api" ${ch.mode === 'smtp' ? 'hidden' : ''} class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded border border-light-outline-variant bg-light-surface-container-low/40">
          <div>
            <label for="ch-api-provider" class="block text-label-md mb-1">Proveedor</label>
            <select id="ch-api-provider" name="apiProvider" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-white text-body-sm">
              <option value="brevo" ${ch.apiProvider === 'brevo' ? 'selected' : ''}>Brevo (Sendinblue)</option>
              <option value="mailgun" ${ch.apiProvider === 'mailgun' ? 'selected' : ''}>Mailgun (UE)</option>
              <option value="resend" ${ch.apiProvider === 'resend' ? 'selected' : ''}>Resend</option>
              <option value="ses" ${ch.apiProvider === 'ses' ? 'selected' : ''}>Amazon SES (eu-west)</option>
            </select>
          </div>
          <div>
            <label for="ch-api-endpoint" class="block text-label-md mb-1">URL endpoint API</label>
            <input id="ch-api-endpoint" name="apiEndpoint" type="url" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(ch.apiEndpoint || '')}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-white font-mono text-body-sm" />
          </div>
          <div class="sm:col-span-2">
            <label for="ch-api-key" class="block text-label-md mb-1">API Key</label>
            ${secretFieldHtml('ch-api-key', 'apiKey', ch.apiKeyConfigured, 'Clave privada de envío transaccional')}
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="ch-from-name" class="block text-label-md mb-1">Nombre remitente</label>
            <input id="ch-from-name" name="fromName" type="text" required value="${escHtml(ch.fromName || clinic.name || '')}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" />
          </div>
          <div>
            <label for="ch-from-email" class="block text-label-md mb-1">Correo remitente (From) *</label>
            <input id="ch-from-email" name="fromEmail" type="email" required autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(ch.fromEmail || '')}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" />
          </div>
          <div>
            <label for="ch-reply-to" class="block text-label-md mb-1">Responder a (Reply-To)</label>
            <input id="ch-reply-to" name="replyTo" type="email" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(ch.replyTo || clinic.email || '')}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" />
          </div>
          <div>
            <label for="ch-bcc" class="block text-label-md mb-1">Copia oculta opcional (CCO)</label>
            <input id="ch-bcc" name="bcc" type="email" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(ch.bcc || '')}" placeholder="Opcional · archivo@clinica.es" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" />
          </div>
          <div class="sm:col-span-2">
            <label for="ch-signature" class="block text-label-md mb-1">Firma común de correo</label>
            <input id="ch-signature" name="signature" type="text" value="${escHtml(ch.signature || '')}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" />
          </div>
          <div class="sm:col-span-2">
            <label for="ch-legal" class="block text-label-md mb-1">Pie legal RGPD y baja</label>
            <textarea id="ch-legal" name="legalFooter" rows="2" class="w-full p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">${escHtml(ch.legalFooter || '')}</textarea>
          </div>
        </div>
      `;
    } else if (chId === 'whatsapp') {
      bodyHtml = `
        <fieldset class="space-y-2">
          <legend class="text-label-md font-medium text-light-on-surface">Modo de funcionamiento de WhatsApp</legend>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label class="flex items-start gap-2 p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
              <input type="radio" name="waMode" value="api" ${ch.mode === 'api' ? 'checked' : ''} class="mt-0.5 text-light-primary" />
              <span><strong class="block text-body-sm">WhatsApp Business API (automático)</strong><span class="text-label-sm text-light-outline">Envío desatendido vía Meta Cloud API con confirmaciones y estado de lectura.</span></span>
            </label>
            <label class="flex items-start gap-2 p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
              <input type="radio" name="waMode" value="assisted" ${ch.mode === 'assisted' ? 'checked' : ''} class="mt-0.5 text-light-primary" />
              <span><strong class="block text-body-sm">WhatsApp asistido (wa.me / Web)</strong><span class="text-label-sm text-light-outline">Sin coste por mensaje: abre WhatsApp con el texto listo en 1 clic y lo anota en historial.</span></span>
            </label>
          </div>
        </fieldset>
        <div>
          <label for="ch-wa-phone" class="block text-label-md mb-1">Teléfono WhatsApp de la clínica *</label>
          <input id="ch-wa-phone" name="senderPhone" type="tel" required value="${escHtml(ch.senderPhone || clinic.emergencyPhone || '')}" placeholder="600 911 240" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
        </div>
        <div id="cm-wa-api" ${ch.mode === 'assisted' ? 'hidden' : ''} class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded border border-light-outline-variant bg-light-surface-container-low/40">
          <div>
            <label for="ch-wa-phone-id" class="block text-label-md mb-1">Phone Number ID (Meta)</label>
            <input id="ch-wa-phone-id" name="phoneNumberId" type="text" autocorrect="off" spellcheck="false" value="${escHtml(ch.phoneNumberId || '')}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-white font-mono text-body-sm" />
          </div>
          <div>
            <label for="ch-wa-waba-id" class="block text-label-md mb-1">WhatsApp Business Account ID</label>
            <input id="ch-wa-waba-id" name="wabaId" type="text" autocorrect="off" spellcheck="false" value="${escHtml(ch.wabaId || '')}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-white font-mono text-body-sm" />
          </div>
          <div class="sm:col-span-2">
            <label for="ch-wa-token" class="block text-label-md mb-1">Token de acceso permanente</label>
            ${secretFieldHtml('ch-wa-token', 'accessToken', ch.accessTokenConfigured, 'EAAG... (token de usuario del sistema en Meta)')}
          </div>
          <div class="sm:col-span-2">
            <label for="ch-wa-webhook" class="block text-label-md mb-1">URL Webhook de respuestas y estados</label>
            <input id="ch-wa-webhook" name="webhookUrl" type="url" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(ch.webhookUrl || '')}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-white font-mono text-body-sm" />
          </div>
          <div class="sm:col-span-2">
            <label for="ch-wa-verify" class="block text-label-md mb-1">Token de verificación de Webhook</label>
            ${secretFieldHtml('ch-wa-verify', 'webhookVerify', ch.webhookVerifyTokenConfigured, 'Cadena compartida con el panel de Meta Developers')}
          </div>
          <label class="sm:col-span-2 inline-flex items-center gap-2 text-body-sm cursor-pointer">
            <input type="checkbox" name="allowInteractiveReplies" ${ch.allowInteractiveReplies ? 'checked' : ''} class="rounded text-light-primary" />
            <span>Actualizar estado de la cita automáticamente cuando el cliente pulsa Confirmar o Solicitar cambio</span>
          </label>
        </div>
        <div id="cm-wa-assisted" ${ch.mode === 'api' ? 'hidden' : ''} class="p-3 rounded border border-sky-200 bg-sky-50 text-body-sm text-light-primary">
          En modo asistido no se requieren claves de Meta. Desde la ficha de cada cita o desde el registro de avisos podrás abrir WhatsApp Web / Escritorio con el mensaje ya redactado y guardarlo automáticamente en el historial.
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="ch-tg-user" class="block text-label-md mb-1">Usuario del Bot (@BotFather) *</label>
            <input id="ch-tg-user" name="botUsername" type="text" required autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(ch.botUsername || '')}" placeholder="VetElRochoBot" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
          </div>
          <div>
            <label for="ch-tg-name" class="block text-label-md mb-1">Nombre visible del Bot</label>
            <input id="ch-tg-name" name="botDisplayName" type="text" value="${escHtml(ch.botDisplayName || '')}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" />
          </div>
          <div class="sm:col-span-2">
            <label for="ch-tg-token" class="block text-label-md mb-1">HTTP API Token del Bot</label>
            ${secretFieldHtml('ch-tg-token', 'botToken', ch.botTokenConfigured, '123456789:AAH... (generado en @BotFather)')}
          </div>
          <div>
            <label for="ch-tg-mode" class="block text-label-md mb-1">Recepción de mensajes</label>
            <select id="ch-tg-mode" name="updateMode" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">
              <option value="webhook" ${ch.updateMode === 'webhook' ? 'selected' : ''}>Webhook HTTPS (recomendado)</option>
              <option value="polling" ${ch.updateMode === 'polling' ? 'selected' : ''}>Long Polling (sin dominio público)</option>
            </select>
          </div>
          <div>
            <label for="ch-tg-expiry" class="block text-label-md mb-1">Caducidad enlace / QR (min)</label>
            <input id="ch-tg-expiry" name="linkExpiryMinutes" type="number" min="5" max="1440" value="${escHtml(String(ch.linkExpiryMinutes || 30))}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
          </div>
          <div class="sm:col-span-2" id="cm-tg-webhook-wrap" ${ch.updateMode === 'polling' ? 'hidden' : ''}>
            <label for="ch-tg-webhook" class="block text-label-md mb-1">URL Webhook de Telegram</label>
            <input id="ch-tg-webhook" name="webhookUrl" type="url" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(ch.webhookUrl || '')}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
          </div>
          <div class="sm:col-span-2">
            <label for="ch-tg-welcome" class="block text-label-md mb-1">Mensaje automático de bienvenida al vincular</label>
            <textarea id="ch-tg-welcome" name="welcomeMessage" rows="2" class="w-full p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">${escHtml(ch.welcomeMessage || '')}</textarea>
          </div>
          <label class="sm:col-span-2 inline-flex items-center gap-2 text-body-sm cursor-pointer">
            <input type="checkbox" name="allowInteractiveButtons" ${ch.allowInteractiveButtons ? 'checked' : ''} class="rounded text-light-primary" />
            <span>Incluir botones inline de Confirmar cita y Solicitar cambio</span>
          </label>
        </div>
      `;
    }

    dialog.innerHTML = `
      <div class="flex flex-col max-h-[88vh]">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-2 shrink-0">
          <h2 id="channel-dialog-title" class="font-headline text-headline-md text-light-on-surface">Configurar ${meta.name}</h2>
          <button type="button" id="close-channel-dialog-btn" aria-label="Cerrar diálogo" class="w-8 h-8 rounded border border-light-outline-variant inline-flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="channel-config-form" aria-labelledby="channel-dialog-title" class="flex-1 min-h-0 flex flex-col">
          <div class="p-gutter-xl overflow-y-auto space-y-gutter-md text-body-sm">${bodyHtml}</div>
          <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/40 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <span id="channel-dialog-feedback" role="status" class="text-label-sm text-status-urgent-fg"></span>
            <div class="flex items-center gap-2 ml-auto">
              <button type="button" id="cancel-channel-dialog-btn" class="h-9 px-4 rounded border border-light-outline-variant bg-white text-label-lg hover:bg-light-surface-container-low">Cancelar</button>
              <button type="submit" class="h-9 px-4 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar configuración</button>
            </div>
          </div>
        </form>
      </div>
    `;
    bindSecretToggles(dialog);
    $('close-channel-dialog-btn').onclick = () => dialog.close();
    $('cancel-channel-dialog-btn').onclick = () => dialog.close();

    if (chId === 'email') {
      dialog.querySelectorAll('input[name="emailMode"]').forEach(r => r.addEventListener('change', () => {
        $('cm-email-smtp').hidden = r.value !== 'smtp';
        $('cm-email-api').hidden = r.value !== 'api';
      }));
    } else if (chId === 'whatsapp') {
      dialog.querySelectorAll('input[name="waMode"]').forEach(r => r.addEventListener('change', () => {
        $('cm-wa-api').hidden = r.value !== 'api';
        $('cm-wa-assisted').hidden = r.value !== 'assisted';
      }));
    } else if (chId === 'telegram') {
      $('ch-tg-mode').addEventListener('change', (e) => {
        $('cm-tg-webhook-wrap').hidden = e.target.value !== 'webhook';
      });
    }

    $('channel-config-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      if (chId === 'email') {
        ch.mode = fd.get('emailMode') === 'api' ? 'api' : 'smtp';
        ch.smtpHost = String(fd.get('smtpHost') || '').trim();
        ch.smtpPort = Number(fd.get('smtpPort')) || 587;
        ch.smtpSecurity = String(fd.get('smtpSecurity') || 'starttls');
        ch.smtpUser = String(fd.get('smtpUser') || '').trim();
        if (String(fd.get('smtpPass') || '').trim()) ch.smtpPassConfigured = true;
        ch.apiProvider = String(fd.get('apiProvider') || 'brevo');
        ch.apiEndpoint = String(fd.get('apiEndpoint') || '').trim();
        if (String(fd.get('apiKey') || '').trim()) ch.apiKeyConfigured = true;
        ch.fromName = String(fd.get('fromName') || '').trim();
        ch.fromEmail = String(fd.get('fromEmail') || '').trim();
        ch.replyTo = String(fd.get('replyTo') || '').trim();
        ch.bcc = String(fd.get('bcc') || '').trim();
        ch.signature = String(fd.get('signature') || '').trim();
        ch.legalFooter = String(fd.get('legalFooter') || '').trim();
      } else if (chId === 'whatsapp') {
        ch.mode = fd.get('waMode') === 'assisted' ? 'assisted' : 'api';
        ch.senderPhone = String(fd.get('senderPhone') || '').trim();
        ch.phoneNumberId = String(fd.get('phoneNumberId') || '').trim();
        ch.wabaId = String(fd.get('wabaId') || '').trim();
        if (String(fd.get('accessToken') || '').trim()) ch.accessTokenConfigured = true;
        ch.webhookUrl = String(fd.get('webhookUrl') || '').trim();
        if (String(fd.get('webhookVerify') || '').trim()) ch.webhookVerifyTokenConfigured = true;
        ch.allowInteractiveReplies = fd.get('allowInteractiveReplies') === 'on';
      } else {
        ch.botUsername = String(fd.get('botUsername') || '').trim().replace(/^@/, '');
        ch.botDisplayName = String(fd.get('botDisplayName') || '').trim();
        if (String(fd.get('botToken') || '').trim()) ch.botTokenConfigured = true;
        ch.updateMode = fd.get('updateMode') === 'polling' ? 'polling' : 'webhook';
        ch.linkExpiryMinutes = Math.max(5, Number(fd.get('linkExpiryMinutes')) || 30);
        ch.webhookUrl = String(fd.get('webhookUrl') || '').trim();
        ch.welcomeMessage = String(fd.get('welcomeMessage') || '').trim();
        ch.allowInteractiveButtons = fd.get('allowInteractiveButtons') === 'on';
      }
      saveState(state);
      dialog.close();
      renderChannelsTab();
      showGlobalToast(`Configuración de ${meta.name} guardada.`);
    });

    dialog.showModal();
  }

  function runChannelTest(chId) {
    const ch = ns.channels[chId];
    const info = getChannelStatusSummary(chId);
    const meta = CHANNEL_META[chId];
    const ok = info.configured;
    const summary = ok
      ? (chId === 'email'
        ? (ch.mode === 'api' ? 'API transaccional operativa (202 Accepted)' : 'SMTP verificado (250 OK · envío de prueba registrado)')
        : (chId === 'whatsapp'
          ? (ch.mode === 'assisted' ? 'Enlace wa.me generado correctamente' : 'Meta Cloud API operativa (200 OK)')
          : `Bot @${ch.botUsername} operativo (getMe OK)`))
      : 'Faltan parámetros obligatorios para completar la conexión';
    ch.lastTest = { ok, at: nowStamp(), summary };
    if (ok) {
      logClientNotification({
        channel: chId,
        type: 'Manual',
        clientName: 'Prueba de canal (' + (state.clinic?.activeUser?.name || 'Clínica') + ')',
        destination: chId === 'email' ? (ch.replyTo || ch.fromEmail) : (chId === 'whatsapp' ? ch.senderPhone : '@' + ch.botUsername),
        status: 'Enviado',
        subject: chId === 'email' ? 'Comprobación de envío · VetElRocho' : '',
        body: 'Mensaje de verificación generado desde Configuración → Avisos (' + summary + ').',
      });
    } else {
      saveState(state);
    }
    updateTabCounts();
    renderChannelsTab();
    showGlobalToast(ok ? `${meta.name}: ${summary}` : `${meta.name}: ${summary}`);
  }

  // =========================================================================
  // PESTAÑA 2: REGLAS DE ENVÍO
  // =========================================================================
  function renderRulesTab() {
    const groomingOn = isGroomingActive();
    const groups = [
      { id: 'agenda', title: 'Agenda y Citas', icon: 'calendar_month' },
      { id: 'preventive', title: 'Salud preventiva y Clínica', icon: 'vaccines' },
      { id: 'admin', title: 'Administración y Fidelización', icon: 'receipt_long' },
    ];
    $('rules-groups-container').innerHTML = groups.map(g => {
      const items = (ns.rules || []).filter(r => r.group === g.id && (!r.activityId || r.activityId !== 'grooming' || groomingOn));
      return `
        <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div class="px-gutter-lg py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between gap-2">
            <h2 class="font-headline text-title-md text-light-on-surface inline-flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[18px] text-light-primary">${g.icon}</span>
              <span>${g.title}</span>
            </h2>
            <span class="text-label-sm font-mono text-light-outline">${items.filter(i => i.active).length}/${items.length} activas</span>
          </div>
          <div class="divide-y divide-light-outline-variant">
            ${items.map(r => {
              const isSel = r.id === selectedRuleId;
              const tpl = (ns.templates || []).find(t => t.id === r.templateId);
              return `<div data-select-rule="${r.id}" class="rule-row cursor-pointer px-gutter-lg py-gutter-md flex flex-wrap sm:flex-nowrap items-start justify-between gap-gutter-md transition-colors ${isSel ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low/60'}">
                <div class="min-w-0 flex-1 space-y-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <p class="text-title-sm text-light-on-surface font-medium">${escHtml(r.name)}</p>
                    ${consentBadge(r.consentKind)}
                    ${r.interactive ? '<span class="px-1.5 py-0.5 rounded-sm text-[11px] bg-light-secondary-container text-light-on-secondary-container">Interactivo</span>' : ''}
                  </div>
                  <p class="text-body-sm text-light-on-surface-variant">${escHtml(r.description)}</p>
                  <p class="text-label-sm text-light-outline flex flex-wrap items-center gap-x-3 gap-y-0.5 pt-0.5">
                    <span>Cuándo: <strong class="text-light-on-surface font-medium">${escHtml(formatRuleTiming(r))}</strong></span>
                    <span>Canal: <strong class="text-light-on-surface font-medium">${escHtml(r.channel === 'client' ? 'Preferido del cliente' : notifChannelLabel(r.channel))}</strong></span>
                    ${tpl ? `<span>Plantilla: <strong class="text-light-on-surface font-medium">${escHtml(tpl.name)}</strong></span>` : ''}
                  </p>
                </div>
                <label class="inline-flex items-center gap-1.5 text-label-md text-light-on-surface shrink-0 cursor-pointer select-none pt-0.5">
                  <input type="checkbox" data-toggle-rule="${r.id}" ${r.active ? 'checked' : ''} class="rounded text-light-primary" />
                  <span>${r.active ? 'Activa' : 'Inactiva'}</span>
                </label>
              </div>`;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    $('rules-groups-container').querySelectorAll('.rule-row').forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('input, label')) return;
        selectedRuleId = row.dataset.selectRule;
        renderRulesTab();
      });
    });
    $('rules-groups-container').querySelectorAll('[data-toggle-rule]').forEach(inp => {
      inp.addEventListener('change', () => {
        const rule = ns.rules.find(r => r.id === inp.dataset.toggleRule);
        if (!rule) return;
        rule.active = inp.checked;
        saveState(state);
        selectedRuleId = rule.id;
        updateTabCounts();
        renderRulesTab();
        showGlobalToast(rule.name + (rule.active ? ' activada.' : ' desactivada.'));
      });
    });

    renderRuleEditorRail();
  }

  function renderRuleEditorRail() {
    const rule = ns.rules.find(r => r.id === selectedRuleId) || ns.rules[0];
    if (!rule) return;
    const showOffset = rule.timingMode === 'before' || rule.timingMode === 'after';
    $('avisos-right-rail').innerHTML = `
      <div>
        <p class="text-label-sm uppercase tracking-wide text-light-outline">Editar regla de envío</p>
        <h2 class="font-headline text-headline-md text-light-on-surface mt-0.5">${escHtml(rule.name)}</h2>
      </div>
      <form id="rule-edit-form" class="space-y-gutter-md text-body-sm">
        <label class="flex items-center gap-2 p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
          <input id="re-active" type="checkbox" ${rule.active ? 'checked' : ''} class="rounded text-light-primary" />
          <span class="font-medium text-light-on-surface">Regla activa</span>
        </label>
        <div>
          <label for="re-timing-mode" class="block text-label-md mb-1">Disparador / Momento</label>
          <select id="re-timing-mode" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">
            <option value="before" ${rule.timingMode === 'before' ? 'selected' : ''}>Con antelación (antes de la fecha)</option>
            <option value="immediate" ${rule.timingMode === 'immediate' ? 'selected' : ''}>Inmediato al producirse el evento</option>
            <option value="after" ${rule.timingMode === 'after' ? 'selected' : ''}>Tras vencimiento (después de la fecha)</option>
            <option value="on_date" ${rule.timingMode === 'on_date' ? 'selected' : ''}>El mismo día</option>
            <option value="manual" ${rule.timingMode === 'manual' ? 'selected' : ''}>Manual / bajo demanda</option>
          </select>
        </div>
        <div id="re-offset-wrap" ${showOffset ? '' : 'hidden'} class="grid grid-cols-2 gap-2">
          <div>
            <label for="re-offset-val" class="block text-label-md mb-1">Plazo</label>
            <input id="re-offset-val" type="number" min="1" max="365" value="${escHtml(String(rule.offsetValue || 24))}" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
          </div>
          <div>
            <label for="re-offset-unit" class="block text-label-md mb-1">Unidad</label>
            <select id="re-offset-unit" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">
              <option value="hours" ${rule.offsetUnit === 'hours' ? 'selected' : ''}>Horas</option>
              <option value="days" ${rule.offsetUnit === 'days' ? 'selected' : ''}>Días</option>
            </select>
          </div>
        </div>
        <div>
          <label for="re-channel" class="block text-label-md mb-1">Canal de envío</label>
          <select id="re-channel" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">
            <option value="client" ${rule.channel === 'client' ? 'selected' : ''}>Preferido del cliente (con respaldo)</option>
            <option value="whatsapp" ${rule.channel === 'whatsapp' ? 'selected' : ''}>Forzar WhatsApp</option>
            <option value="telegram" ${rule.channel === 'telegram' ? 'selected' : ''}>Forzar Telegram</option>
            <option value="email" ${rule.channel === 'email' ? 'selected' : ''}>Forzar Correo electrónico</option>
          </select>
        </div>
        <div>
          <div class="flex items-center justify-between mb-1">
            <label for="re-template" class="text-label-md">Plantilla asociada</label>
            <button type="button" id="re-goto-tpl" class="text-label-sm text-light-primary hover:underline">Editar plantilla →</button>
          </div>
          <select id="re-template" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">
            ${(ns.templates || []).map(t => `<option value="${escHtml(t.id)}" ${t.id === rule.templateId ? 'selected' : ''}>${escHtml(t.name)}</option>`).join('')}
          </select>
        </div>
        <label class="flex items-start gap-2 cursor-pointer">
          <input id="re-interactive" type="checkbox" ${rule.interactive ? 'checked' : ''} class="mt-0.5 rounded text-light-primary" />
          <span class="text-body-sm text-light-on-surface-variant">Permitir botones rápidos de confirmación / cambio (WhatsApp API y Telegram)</span>
        </label>
        <div class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 text-label-sm text-light-on-surface-variant">
          Requisito RGPD: solo se enviará a clientes con <strong>${rule.consentKind === 'docs' ? 'Envío electrónico de documentos' : (rule.consentKind === 'marketing' ? 'Comunicaciones comerciales y campañas (opt-in expreso)' : 'Recordatorios asistenciales')}</strong> autorizado en su ficha.
        </div>
        <button type="submit" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar regla</button>
      </form>
    `;
    $('re-timing-mode').addEventListener('change', (e) => {
      $('re-offset-wrap').hidden = !(e.target.value === 'before' || e.target.value === 'after');
    });
    $('re-goto-tpl').onclick = () => {
      selectedTemplateId = $('re-template').value;
      setActiveTab('plantillas');
    };
    $('rule-edit-form').addEventListener('submit', (e) => {
      e.preventDefault();
      rule.active = $('re-active').checked;
      rule.timingMode = $('re-timing-mode').value;
      rule.offsetValue = Math.max(1, Number($('re-offset-val').value) || 24);
      rule.offsetUnit = $('re-offset-unit').value;
      rule.channel = $('re-channel').value;
      rule.templateId = $('re-template').value;
      rule.interactive = $('re-interactive').checked;
      saveState(state);
      updateTabCounts();
      renderRulesTab();
      showGlobalToast('Regla de envío actualizada.');
    });
  }

  // =========================================================================
  // PESTAÑA 3: PLANTILLAS CON VARIABLES Y VISTA PREVIA EN VIVO
  // =========================================================================
  function getActiveTemplate() {
    return (ns.templates || []).find(t => t.id === selectedTemplateId) || ns.templates[0];
  }

  function renderTemplatesTab() {
    const tpl = getActiveTemplate();
    if (!tpl) return;
    const sel = $('tpl-select');
    sel.innerHTML = (ns.templates || []).map(t => `<option value="${escHtml(t.id)}" ${t.id === tpl.id ? 'selected' : ''}>${escHtml(t.eventLabel)} · ${escHtml(t.name)}</option>`).join('');

    document.querySelectorAll('.tpl-ch-btn').forEach(btn => {
      const isAct = btn.dataset.tplCh === templateChannel;
      btn.setAttribute('aria-pressed', String(isAct));
      btn.className = 'tpl-ch-btn h-8 px-3 rounded text-label-md inline-flex items-center gap-1.5 border transition-colors ' +
        (isAct ? 'bg-light-primary text-light-on-primary border-light-primary' : 'bg-white text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low');
    });

    $('tpl-vars-bar').innerHTML = TEMPLATE_VARS.map(v => `<button type="button" data-insert-var="${v}" class="px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-secondary-container/50 font-mono text-[11px] text-light-on-surface">${v}</button>`).join('');

    const fieldsWrap = $('tpl-channel-fields');
    if (templateChannel === 'email') {
      fieldsWrap.innerHTML = `
        <div>
          <label for="tpl-email-subject" class="block text-label-md mb-1">Asunto del correo</label>
          <input id="tpl-email-subject" type="text" value="${escHtml(tpl.emailSubject || '')}" class="tpl-live-input w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" />
        </div>
        <div>
          <label for="tpl-email-body" class="block text-label-md mb-1">Cuerpo del mensaje</label>
          <textarea id="tpl-email-body" rows="8" class="tpl-live-input w-full p-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">${escHtml(tpl.emailBody || '')}</textarea>
        </div>
        <div class="flex flex-wrap gap-4">
          <label class="inline-flex items-center gap-2 text-body-sm cursor-pointer"><input id="tpl-inc-sig" type="checkbox" ${tpl.includeSignature ? 'checked' : ''} class="tpl-live-check rounded text-light-primary" /><span>Incluir firma de la clínica</span></label>
          <label class="inline-flex items-center gap-2 text-body-sm cursor-pointer"><input id="tpl-inc-legal" type="checkbox" ${tpl.includeLegalFooter ? 'checked' : ''} class="tpl-live-check rounded text-light-primary" /><span>Incluir pie legal RGPD y baja</span></label>
        </div>
      `;
    } else if (templateChannel === 'whatsapp') {
      fieldsWrap.innerHTML = `
        <div>
          <label for="tpl-wa-text" class="block text-label-md mb-1">Texto de WhatsApp</label>
          <textarea id="tpl-wa-text" rows="5" class="tpl-live-input w-full p-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">${escHtml(tpl.whatsappText || '')}</textarea>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded border border-light-outline-variant bg-light-surface-container-low/50">
          <div>
            <label for="tpl-wa-meta-name" class="block text-label-sm text-light-outline mb-1">Nombre plantilla Meta</label>
            <input id="tpl-wa-meta-name" type="text" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(tpl.whatsappMetaName || '')}" class="tpl-live-input w-full h-8 px-2.5 rounded border border-light-outline-variant bg-white font-mono text-label-md" />
          </div>
          <div>
            <label for="tpl-wa-meta-cat" class="block text-label-sm text-light-outline mb-1">Categoría Meta</label>
            <select id="tpl-wa-meta-cat" class="tpl-live-check w-full h-8 px-2 rounded border border-light-outline-variant bg-white text-label-md">
              <option value="UTILITY" ${tpl.whatsappMetaCategory === 'UTILITY' ? 'selected' : ''}>Utilidad (citas / salud)</option>
              <option value="MARKETING" ${tpl.whatsappMetaCategory === 'MARKETING' ? 'selected' : ''}>Marketing (campañas)</option>
            </select>
          </div>
          <div>
            <label for="tpl-wa-meta-status" class="block text-label-sm text-light-outline mb-1">Estado en Meta</label>
            <select id="tpl-wa-meta-status" class="tpl-live-check w-full h-8 px-2 rounded border border-light-outline-variant bg-white text-label-md">
              <option value="Aprobada" ${tpl.whatsappMetaStatus === 'Aprobada' ? 'selected' : ''}>Aprobada</option>
              <option value="Pendiente" ${tpl.whatsappMetaStatus === 'Pendiente' ? 'selected' : ''}>Pendiente de revisión</option>
            </select>
          </div>
          <div class="sm:col-span-3">
            <label for="tpl-wa-buttons" class="block text-label-sm text-light-outline mb-1">Botones de respuesta rápida (separados por coma, opcional)</label>
            <input id="tpl-wa-buttons" type="text" value="${escHtml((tpl.whatsappButtons || []).join(', '))}" placeholder="Ej. Confirmar cita, Solicitar cambio" class="tpl-live-input w-full h-8 px-2.5 rounded border border-light-outline-variant bg-white text-body-sm" />
          </div>
        </div>
      `;
    } else {
      fieldsWrap.innerHTML = `
        <div>
          <label for="tpl-tg-text" class="block text-label-md mb-1">Texto del mensaje en Telegram (admite *negrita*)</label>
          <textarea id="tpl-tg-text" rows="6" class="tpl-live-input w-full p-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">${escHtml(tpl.telegramText || '')}</textarea>
        </div>
        <div>
          <label for="tpl-tg-buttons" class="block text-label-md mb-1">Botones inline (separados por coma, opcional)</label>
          <input id="tpl-tg-buttons" type="text" value="${escHtml((tpl.telegramButtons || []).join(', '))}" placeholder="Ej. Confirmar cita, Solicitar cambio" class="tpl-live-input w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" />
        </div>
      `;
    }

    lastFocusedTemplateField = fieldsWrap.querySelector('textarea') || fieldsWrap.querySelector('input');
    fieldsWrap.querySelectorAll('textarea, input[type="text"]').forEach(el => {
      el.addEventListener('focus', () => { lastFocusedTemplateField = el; });
    });
    fieldsWrap.querySelectorAll('.tpl-live-input, .tpl-live-check').forEach(el => {
      el.addEventListener('input', renderTemplatePreviewRail);
      el.addEventListener('change', renderTemplatePreviewRail);
    });

    $('tpl-vars-bar').querySelectorAll('[data-insert-var]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = lastFocusedTemplateField || fieldsWrap.querySelector('textarea');
        if (!target) return;
        const token = btn.dataset.insertVar;
        const start = target.selectionStart ?? target.value.length;
        const end = target.selectionEnd ?? target.value.length;
        target.value = target.value.slice(0, start) + token + target.value.slice(end);
        target.focus();
        target.setSelectionRange(start + token.length, start + token.length);
        renderTemplatePreviewRail();
      });
    });

    renderTemplatePreviewRail();
  }

  function readDraftTemplateFromForm() {
    const base = clone(getActiveTemplate());
    if (!base) return null;
    if (templateChannel === 'email') {
      base.emailSubject = $('tpl-email-subject')?.value ?? base.emailSubject;
      base.emailBody = $('tpl-email-body')?.value ?? base.emailBody;
      base.includeSignature = $('tpl-inc-sig')?.checked ?? base.includeSignature;
      base.includeLegalFooter = $('tpl-inc-legal')?.checked ?? base.includeLegalFooter;
    } else if (templateChannel === 'whatsapp') {
      base.whatsappText = $('tpl-wa-text')?.value ?? base.whatsappText;
      base.whatsappMetaName = $('tpl-wa-meta-name')?.value.trim() ?? base.whatsappMetaName;
      base.whatsappMetaCategory = $('tpl-wa-meta-cat')?.value ?? base.whatsappMetaCategory;
      base.whatsappMetaStatus = $('tpl-wa-meta-status')?.value ?? base.whatsappMetaStatus;
      base.whatsappButtons = ($('tpl-wa-buttons')?.value || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 3);
    } else {
      base.telegramText = $('tpl-tg-text')?.value ?? base.telegramText;
      base.telegramButtons = ($('tpl-tg-buttons')?.value || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 3);
    }
    return base;
  }

  function renderTemplatePreviewRail() {
    const draft = readDraftTemplateFromForm();
    if (!draft) return;
    const sample = renderNotificationTemplate(draft, templateChannel, {
      cliente_nombre: 'Carlos Mendoza',
      mascota_nombre: 'Kira',
      mascota_especie: 'Perro',
      cita_fecha: fmtNotifDateEs(getTodayIso()),
      cita_hora: '10:30',
      cita_motivo: 'Revisión traumatología',
      veterinario: 'Dra. Marta Gómez',
    });

    let previewHtml = '';
    if (templateChannel === 'email') {
      previewHtml = `
        <div class="rounded-md border border-light-outline-variant bg-white overflow-hidden">
          <div class="px-3 py-2 bg-light-surface-container-low border-b border-light-outline-variant text-label-sm space-y-0.5">
            <p><span class="text-light-outline">De:</span> ${escHtml(ns.channels.email.fromName || 'Clínica')} &lt;${escHtml(ns.channels.email.fromEmail || '')}&gt;</p>
            <p><span class="text-light-outline">Para:</span> cmendoza@correo.es</p>
            <p class="font-semibold text-light-on-surface pt-0.5">${escHtml(sample.subject)}</p>
          </div>
          <div class="p-3 text-body-sm text-light-on-surface whitespace-pre-line leading-relaxed">${escHtml(sample.body)}</div>
        </div>
      `;
    } else if (templateChannel === 'whatsapp') {
      previewHtml = `
        <div class="rounded-md border border-emerald-200 bg-emerald-50/50 p-3 space-y-2">
          <div class="flex items-center justify-between text-label-sm text-emerald-900">
            <span class="font-semibold">${escHtml(state.clinic?.name || 'Clínica')}</span>
            <span class="px-1.5 py-0.5 rounded-sm bg-white border border-emerald-200 font-mono text-[11px]">${escHtml(draft.whatsappMetaName || 'sin_id')}</span>
          </div>
          <div class="rounded-md bg-white border border-emerald-200/80 p-3 text-body-sm text-light-on-surface whitespace-pre-line leading-relaxed shadow-xs">
            ${escHtml(sample.body)}
            <div class="text-right text-[11px] text-light-outline mt-1">10:00 ✓✓</div>
          </div>
          ${sample.buttons.length ? `<div class="grid gap-1.5">${sample.buttons.map(b => `<div class="py-1.5 px-3 rounded bg-white border border-emerald-200 text-center text-label-md text-emerald-800 font-medium">${escHtml(b)}</div>`).join('')}</div>` : ''}
          <p class="text-[11px] text-light-outline">Meta · ${escHtml(draft.whatsappMetaCategory)} · Estado: <strong>${escHtml(draft.whatsappMetaStatus)}</strong></p>
        </div>
      `;
    } else {
      const formatted = escHtml(sample.body).replace(/\*([^*]+)\*/g, '<strong>$1</strong>');
      previewHtml = `
        <div class="rounded-md border border-sky-200 bg-sky-50/50 p-3 space-y-2">
          <div class="flex items-center justify-between text-label-sm text-sky-900">
            <span class="font-semibold">@${escHtml(String(ns.channels.telegram.botUsername || 'VetElRochoBot').replace(/^@/, ''))}</span>
            <span>Telegram Bot</span>
          </div>
          <div class="rounded-md bg-white border border-sky-200/80 p-3 text-body-sm text-light-on-surface whitespace-pre-line leading-relaxed">
            ${formatted}
            <div class="text-right text-[11px] text-light-outline mt-1">10:00</div>
          </div>
          ${sample.buttons.length ? `<div class="grid grid-cols-2 gap-1.5">${sample.buttons.map(b => `<div class="py-1.5 px-2 rounded bg-sky-100/80 border border-sky-200 text-center text-label-sm text-sky-900 font-medium">${escHtml(b)}</div>`).join('')}</div>` : ''}
        </div>
      `;
    }

    $('avisos-right-rail').innerHTML = `
      <div>
        <p class="text-label-sm uppercase tracking-wide text-light-outline">Vista previa en vivo</p>
        <h2 class="font-headline text-headline-md text-light-on-surface mt-0.5">${CHANNEL_META[templateChannel].name}</h2>
        <p class="text-label-sm text-light-outline mt-0.5">Ejemplo con Carlos Mendoza · Kira</p>
      </div>
      ${previewHtml}
      <button type="button" id="tpl-send-sample-btn" class="w-full h-9 rounded border border-light-outline-variant bg-white text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1.5">
        <span class="material-symbols-outlined text-[18px]">send</span>
        <span>Registrar envío de prueba</span>
      </button>
    `;
    $('tpl-send-sample-btn').onclick = () => {
      logClientNotification({
        channel: templateChannel,
        type: 'Manual',
        clientId: 'cli1',
        clientName: 'Carlos Mendoza (prueba)',
        petId: 'pet2',
        petName: 'Kira',
        destination: templateChannel === 'email' ? 'cmendoza@correo.es' : (templateChannel === 'whatsapp' ? '612 340 891' : '@carlos_demo'),
        status: 'Enviado',
        subject: sample.subject,
        body: sample.body,
      });
      updateTabCounts();
      showGlobalToast('Envío de prueba registrado en el historial.');
    };
  }

  $('tpl-select').addEventListener('change', (e) => {
    selectedTemplateId = e.target.value;
    renderTemplatesTab();
  });
  document.querySelectorAll('.tpl-ch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      templateChannel = btn.dataset.tplCh;
      renderTemplatesTab();
    });
  });
  $('template-editor-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const draft = readDraftTemplateFromForm();
    const idx = ns.templates.findIndex(t => t.id === draft.id);
    if (idx >= 0) ns.templates[idx] = draft;
    saveState(state);
    renderTemplatePreviewRail();
    showGlobalToast('Plantilla guardada correctamente.');
  });
  $('tpl-reset-btn').addEventListener('click', () => {
    const cur = getActiveTemplate();
    const def = (DEFAULT_NOTIFICATION_SETTINGS.templates || []).find(t => t.id === cur.id);
    if (!def) return;
    const idx = ns.templates.findIndex(t => t.id === cur.id);
    if (idx >= 0) ns.templates[idx] = clone(def);
    saveState(state);
    renderTemplatesTab();
    showGlobalToast('Plantilla restaurada al texto por defecto.');
  });

  // =========================================================================
  // PESTAÑA 4: REGISTRO DE AVISOS
  // =========================================================================
  function getFilteredLogs() {
    const from = $('log-from').value;
    const to = $('log-to').value;
    const ch = $('log-channel').value;
    const st = $('log-status').value;
    const type = $('log-type').value;
    const q = $('log-q').value.trim().toLowerCase();
    return getNotificationLog().filter(item => {
      if (logFilterClientId && item.clientId !== logFilterClientId) return false;
      if (from && item.dateIso < from) return false;
      if (to && item.dateIso > to) return false;
      if (ch !== 'all' && item.channel !== ch) return false;
      if (st !== 'all' && item.status !== st) return false;
      if (type !== 'all' && item.type !== type) return false;
      if (!q) return true;
      return [item.id, item.clientName, item.petName, item.destination, item.type, item.body, item.subject]
        .join(' ').toLowerCase().includes(q);
    });
  }

  function renderLogTab() {
    const rows = getFilteredLogs();
    const cliPill = $('log-client-filter-pill');
    if (logFilterClientId) {
      const cli = getClientById(logFilterClientId);
      cliPill.hidden = false;
      cliPill.innerHTML = `<span>Filtrado por cliente: <strong>${escHtml(cli?.name || logFilterClientId)}</strong></span><button type="button" id="clear-cli-log-filter" class="ml-2 underline">Ver todos</button>`;
      $('clear-cli-log-filter').onclick = () => { logFilterClientId = ''; logPage = 1; renderLogTab(); };
    } else {
      cliPill.hidden = true;
    }

    const deliveredCount = rows.filter(r => ['Entregado', 'Leído', 'Confirmado'].includes(r.status)).length;
    const confirmedCount = rows.filter(r => r.status === 'Confirmado').length;
    const failedCount = rows.filter(r => r.status === 'Fallido').length;
    $('log-kpi-strip').innerHTML = [
      { label: 'Avisos filtrados', val: rows.length, cls: 'text-light-on-surface' },
      { label: 'Entregados / Leídos', val: deliveredCount, cls: 'text-status-confirmed-fg' },
      { label: 'Confirmados', val: confirmedCount, cls: 'text-light-primary' },
      { label: 'Fallidos', val: failedCount, cls: failedCount ? 'text-status-cancelled-fg' : 'text-light-outline' },
    ].map(k => `<div class="p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest"><p class="text-label-sm text-light-outline">${k.label}</p><p class="font-mono text-headline-md ${k.cls} mt-0.5">${k.val}</p></div>`).join('');

    const totalPages = Math.max(1, Math.ceil(rows.length / LOG_PAGE_SIZE));
    if (logPage > totalPages) logPage = totalPages;
    const slice = rows.slice((logPage - 1) * LOG_PAGE_SIZE, logPage * LOG_PAGE_SIZE);
    if (!rows.some(r => r.id === selectedLogId)) selectedLogId = slice[0]?.id || '';

    $('log-table-rows').innerHTML = slice.length ? slice.map(item => {
      const isSel = item.id === selectedLogId;
      const meta = CHANNEL_META[item.channel] || CHANNEL_META.email;
      return `<button type="button" data-log-id="${escHtml(item.id)}" class="log-row w-full text-left grid grid-cols-1 xl:grid-cols-[120px_minmax(0,1.2fr)_minmax(0,1fr)_105px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors ${isSel ? 'bg-light-secondary-container/40' : 'hover:bg-light-surface-container-low/70'}">
        <div class="font-mono text-label-sm text-light-on-surface">${escHtml(fmtNotifDateEs(item.dateIso))}<span class="block text-light-outline">${escHtml(item.time)} · ${escHtml(item.id)}</span></div>
        <div class="min-w-0">
          <p class="text-body-sm font-medium text-light-on-surface truncate">${escHtml(item.clientName)}${item.petName ? ' <span class="text-light-outline font-normal">· ' + escHtml(item.petName) + '</span>' : ''}</p>
          <p class="text-label-sm font-mono text-light-outline truncate">${escHtml(item.destination || '—')}</p>
        </div>
        <div class="min-w-0">
          <p class="text-body-sm text-light-on-surface inline-flex items-center gap-1"><span class="material-symbols-outlined text-[15px] text-light-primary">${meta.icon}</span><span>${meta.name}</span>${item.channelMode === 'assisted' ? ' <span class="text-[11px] text-light-outline">(Asistido)</span>' : ''}</p>
          <p class="text-label-sm text-light-outline truncate">${escHtml(item.type)}</p>
        </div>
        <div class="xl:text-right"><span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm font-medium ${badgeToneCls(logStatusTone(item.status))}">${escHtml(item.status)}</span></div>
      </button>`;
    }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">No hay envíos que coincidan con estos filtros.</div>';

    $('log-table-rows').querySelectorAll('.log-row').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedLogId = btn.dataset.logId;
        renderLogTab();
      });
    });

    const start = rows.length ? (logPage - 1) * LOG_PAGE_SIZE + 1 : 0;
    const end = Math.min(rows.length, logPage * LOG_PAGE_SIZE);
    $('log-pagination').innerHTML = `
      <span>Mostrando ${start}–${end} de ${rows.length}</span>
      <div class="flex items-center gap-1">
        <button type="button" id="log-prev-btn" ${logPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-white disabled:opacity-40">Anterior</button>
        <span class="px-2 font-mono text-label-sm">${logPage}/${totalPages}</span>
        <button type="button" id="log-next-btn" ${logPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-white disabled:opacity-40">Siguiente</button>
      </div>
    `;
    $('log-prev-btn')?.addEventListener('click', () => { if (logPage > 1) { logPage--; renderLogTab(); } });
    $('log-next-btn')?.addEventListener('click', () => { if (logPage < totalPages) { logPage++; renderLogTab(); } });

    renderLogDetailRail(rows.find(r => r.id === selectedLogId) || null);
  }

  function renderLogDetailRail(item) {
    if (!item) {
      $('avisos-right-rail').innerHTML = '<p class="text-body-sm text-light-outline">Selecciona un aviso del registro para inspeccionar su contenido, trazabilidad y opciones de reenvío.</p>';
      return;
    }
    const meta = CHANNEL_META[item.channel] || CHANNEL_META.email;
    const cli = item.clientId ? getClientById(item.clientId) : null;
    const comm = cli ? getClientCommunicationSummary(cli, item.type === 'Factura / Presupuesto' ? 'docs' : 'care') : null;
    const waUrl = (item.channel === 'whatsapp' || (comm?.channelsMap?.whatsapp?.destination))
      ? buildAssistedWhatsAppUrl(item.channel === 'whatsapp' ? item.destination : comm?.channelsMap?.whatsapp?.destination, item.body)
      : '';

    $('avisos-right-rail').innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <p class="text-label-sm font-mono text-light-outline">${escHtml(item.id)} · ${escHtml(fmtNotifDateEs(item.dateIso))} ${escHtml(item.time)}</p>
          <h2 class="font-headline text-headline-md text-light-on-surface mt-0.5 truncate">${escHtml(item.clientName)}</h2>
        </div>
        <span class="px-2 py-0.5 rounded-sm text-label-sm font-medium shrink-0 ${badgeToneCls(logStatusTone(item.status))}">${escHtml(item.status)}</span>
      </div>
      <div class="text-body-sm space-y-1 border-t border-light-outline-variant pt-gutter-sm">
        <p><span class="text-light-outline">Canal:</span> <strong>${meta.name}</strong>${item.channelMode === 'assisted' ? ' (Modo asistido)' : ''}</p>
        <p><span class="text-light-outline">Destino:</span> <span class="font-mono">${escHtml(item.destination || '—')}</span></p>
        <p><span class="text-light-outline">Tipo:</span> ${escHtml(item.type)}${item.petName ? ' · ' + escHtml(item.petName) : ''}</p>
        <div class="flex flex-wrap gap-3 pt-1 text-label-sm">
          ${item.clientId ? `<a href="../clientes/Clientes.html?clientId=${encodeURIComponent(item.clientId)}" target="_blank" rel="noopener noreferrer" class="text-light-primary hover:underline">Abrir ficha cliente</a>` : ''}
          ${item.originUrl ? `<a href="${escHtml(item.originUrl)}" target="_blank" rel="noopener noreferrer" class="text-light-primary hover:underline">Ir al origen (${escHtml(item.originId || item.type)})</a>` : ''}
        </div>
      </div>
      ${item.replyText ? `<div class="p-gutter-sm rounded border border-status-confirmed-fg/25 bg-status-confirmed-bg text-status-confirmed-fg text-body-sm"><strong>Respuesta recibida:</strong> ${escHtml(item.replyText)}</div>` : ''}
      ${item.errorDetail ? `<div class="p-gutter-sm rounded border border-status-cancelled-fg/30 bg-status-cancelled-bg text-status-cancelled-fg text-body-sm"><strong>Incidencia:</strong> ${escHtml(item.errorDetail)}</div>` : ''}
      <div class="space-y-1">
        <h3 class="text-label-md font-medium text-light-on-surface">Contenido enviado</h3>
        <div class="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/60 text-body-sm whitespace-pre-line leading-relaxed">
          ${item.subject ? `<p class="font-semibold border-b border-light-outline-variant pb-1 mb-1.5">${escHtml(item.subject)}</p>` : ''}${escHtml(item.body)}
        </div>
      </div>
      <div class="space-y-1.5">
        <h3 class="text-label-md font-medium text-light-on-surface">Trazabilidad</h3>
        <ol class="space-y-1.5 text-label-md border-l-2 border-light-outline-variant pl-3 ml-1">
          ${(item.timeline || []).map(ev => `<li><span class="block font-mono text-label-sm text-light-outline">${escHtml(ev.at)}</span><span class="text-light-on-surface">${escHtml(ev.label)}</span></li>`).join('')}
        </ol>
      </div>
      <div class="border-t border-light-outline-variant pt-gutter-md space-y-2">
        <label for="log-resend-channel" class="block text-label-md text-light-on-surface">Reenviar por canal</label>
        <div class="flex gap-2">
          <select id="log-resend-channel" class="flex-1 h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">
            <option value="whatsapp" ${item.channel === 'whatsapp' ? 'selected' : ''}>WhatsApp</option>
            <option value="telegram" ${item.channel === 'telegram' ? 'selected' : ''}>Telegram</option>
            <option value="email" ${item.channel === 'email' ? 'selected' : ''}>Correo electrónico</option>
          </select>
          <button type="button" id="log-resend-btn" class="h-9 px-3 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container shrink-0">Reenviar</button>
        </div>
        ${waUrl && ns.channels.whatsapp.mode === 'assisted' ? `<a href="${escHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="w-full h-8 rounded border border-emerald-300 bg-emerald-50 text-emerald-900 text-label-md inline-flex items-center justify-center gap-1 hover:bg-emerald-100"><span class="material-symbols-outlined text-[16px]">open_in_new</span><span>Abrir en WhatsApp Web</span></a>` : ''}
      </div>
    `;

    $('log-resend-btn').onclick = () => {
      const targetCh = $('log-resend-channel').value;
      const targetDest = comm?.channelsMap?.[targetCh]?.destination || item.destination;
      if (!targetDest) {
        showGlobalToast(`No hay dato de contacto disponible para ${notifChannelLabel(targetCh)}.`);
        return;
      }
      const created = logClientNotification({
        channel: targetCh,
        type: item.type,
        ruleId: item.ruleId,
        clientId: item.clientId,
        clientName: item.clientName,
        petId: item.petId,
        petName: item.petName,
        destination: targetDest,
        status: 'Enviado',
        subject: item.subject || (targetCh === 'email' ? `Recordatorio · ${state.clinic?.name || 'VetElRocho'}` : ''),
        body: item.body,
        originType: item.originType,
        originId: item.originId,
        originUrl: item.originUrl,
      });
      selectedLogId = created.id;
      logPage = 1;
      updateTabCounts();
      renderLogTab();
      showGlobalToast(`Aviso reenviado por ${notifChannelLabel(targetCh)} a ${targetDest}.`);
    };
  }

  ['log-from', 'log-to', 'log-channel', 'log-status', 'log-type', 'log-q'].forEach(id => {
    $(id).addEventListener('input', () => { logPage = 1; renderLogTab(); });
    $(id).addEventListener('change', () => { logPage = 1; renderLogTab(); });
  });
  $('log-clear-btn').addEventListener('click', () => {
    $('log-from').value = '';
    $('log-to').value = '';
    $('log-channel').value = 'all';
    $('log-status').value = 'all';
    $('log-type').value = 'all';
    $('log-q').value = '';
    logFilterClientId = '';
    logPage = 1;
    renderLogTab();
  });
  $('log-export-csv-btn').addEventListener('click', () => {
    const rows = getFilteredLogs();
    const escCsv = v => '"' + String(v ?? '').replace(/"/g, '""').replace(/\\r?\\n/g, ' ') + '"';
    const headers = ['ID', 'Fecha', 'Hora', 'Canal', 'Modo', 'Tipo', 'Cliente', 'Mascota', 'Destino', 'Estado', 'Asunto', 'Mensaje', 'Respuesta / Incidencia'];
    const lines = [headers.map(escCsv).join(';')].concat(rows.map(r => [
      r.id, fmtNotifDateEs(r.dateIso), r.time, notifChannelLabel(r.channel), r.channelMode || '', r.type, r.clientName, r.petName || '', r.destination || '', r.status, r.subject || '', r.body || '', r.replyText || r.errorDetail || ''
    ].map(escCsv).join(';')));
    const blob = new Blob(['\\uFEFF' + lines.join('\\r\\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Registro_Avisos_${getTodayIso()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showGlobalToast(`Exportados ${rows.length} registros a CSV.`);
  });

  // =========================================================================
  // PESTAÑA 5: AVISOS INTERNOS (CAMPANA SUPERIOR)
  // =========================================================================
  function renderInternalBellTab() {
    const bell = ns.internalBell;
    const groups = ['Agenda y clínica', 'Comunicaciones', 'Almacén y normativa'];
    $('bell-events-container').innerHTML = groups.map(grp => {
      const items = (bell.events || []).filter(e => e.group === grp);
      return `
        <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div class="px-gutter-lg py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between">
            <h2 class="font-headline text-title-md text-light-on-surface">${escHtml(grp)}</h2>
            <span class="text-label-sm font-mono text-light-outline">${items.filter(i => i.enabled).length}/${items.length} activos</span>
          </div>
          <div class="divide-y divide-light-outline-variant">
            ${items.map(ev => `
              <div class="p-gutter-md space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <label class="inline-flex items-center gap-2 cursor-pointer text-body-sm font-medium text-light-on-surface">
                    <input type="checkbox" data-bell-en="${ev.id}" ${ev.enabled ? 'checked' : ''} class="rounded text-light-primary" />
                    <span>${escHtml(ev.label)}</span>
                  </label>
                  ${ev.thresholdUnit ? `
                    <div class="inline-flex items-center gap-1.5 text-label-sm text-light-on-surface-variant">
                      <span>Umbral:</span>
                      <input type="number" min="1" max="365" data-bell-th="${ev.id}" value="${escHtml(String(ev.thresholdValue || 1))}" aria-label="Umbral para ${escHtml(ev.label)}" class="w-16 h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-label-md text-right" />
                      <span>${escHtml(ev.thresholdUnit)}</span>
                    </div>
                  ` : ''}
                </div>
                <div class="flex flex-wrap items-center gap-1.5 pl-6">
                  <span class="text-label-sm text-light-outline mr-1">Destinatarios:</span>
                  ${ALL_ROLES.map(role => {
                    const checked = (ev.roles || []).includes(role);
                    return `<button type="button" data-bell-role="${ev.id}" data-role="${escHtml(role)}" aria-pressed="${checked}" class="px-2 py-0.5 rounded-sm border text-[11px] transition-colors ${checked ? 'bg-light-secondary-container border-light-primary/40 text-light-on-secondary-container font-medium' : 'bg-white border-light-outline-variant text-light-outline hover:text-light-on-surface'}">${escHtml(role)}</button>`;
                  }).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    $('bell-events-container').querySelectorAll('[data-bell-en]').forEach(inp => {
      inp.addEventListener('change', () => {
        const ev = bell.events.find(x => x.id === inp.dataset.bellEn);
        if (ev) { ev.enabled = inp.checked; saveState(state); updateTabCounts(); renderInternalBellTab(); }
      });
    });
    $('bell-events-container').querySelectorAll('[data-bell-th]').forEach(inp => {
      inp.addEventListener('change', () => {
        const ev = bell.events.find(x => x.id === inp.dataset.bellTh);
        if (ev) { ev.thresholdValue = Math.max(1, Number(inp.value) || 1); saveState(state); }
      });
    });
    $('bell-events-container').querySelectorAll('[data-bell-role]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ev = bell.events.find(x => x.id === btn.dataset.bellRole);
        const role = btn.dataset.role;
        if (!ev) return;
        if (role === 'Todos') {
          ev.roles = ['Todos'];
        } else {
          const cur = (ev.roles || []).filter(r => r !== 'Todos');
          const next = cur.includes(role) ? cur.filter(r => r !== role) : [...cur, role];
          ev.roles = next.length ? next : ['Todos'];
        }
        saveState(state);
        renderInternalBellTab();
      });
    });

    $('bell-retention').value = String(bell.retentionDays || 30);
    $('bell-toast').checked = !!bell.desktopToast;
    $('bell-sound').checked = !!bell.soundEnabled;

    const unread = (state.notifications || []).filter(n => !n.read).length;
    const activeCount = (bell.events || []).filter(e => e.enabled).length;
    $('avisos-right-rail').innerHTML = `
      <div>
        <p class="text-label-sm uppercase tracking-wide text-light-outline">Campana superior</p>
        <h2 class="font-headline text-headline-md text-light-on-surface mt-0.5">Avisos internos del equipo</h2>
      </div>
      <div class="grid grid-cols-2 gap-2 text-center">
        <div class="p-3 rounded border border-light-outline-variant bg-light-surface-container-low">
          <p class="font-mono text-headline-md text-light-primary">${activeCount}/${bell.events.length}</p>
          <p class="text-label-sm text-light-outline">Alertas activas</p>
        </div>
        <div class="p-3 rounded border border-light-outline-variant bg-light-surface-container-low">
          <p class="font-mono text-headline-md text-light-on-surface">${unread}</p>
          <p class="text-label-sm text-light-outline">Sin leer ahora</p>
        </div>
      </div>
      <div class="space-y-2">
        <button type="button" id="bell-send-test-btn" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
          <span class="material-symbols-outlined text-[18px]">notifications_active</span>
          <span>Probar aviso en la campana</span>
        </button>
        <button type="button" id="bell-mark-read-btn" class="w-full h-9 rounded border border-light-outline-variant bg-white text-label-lg text-light-on-surface hover:bg-light-surface-container-low">Marcar notificaciones actuales leídas</button>
      </div>
      <div class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 text-label-md text-light-on-surface-variant leading-relaxed">
        Estas reglas definen la política global de la clínica por perfil de usuario (<a href="../configuracion-usuarios/ConfiguracionUsuarios.html" target="_blank" rel="noopener noreferrer" class="text-light-primary hover:underline">Configuración → Usuarios</a>). Las respuestas de clientes y los fallos de entrega aparecen aquí automáticamente.
      </div>
    `;
    $('bell-send-test-btn').onclick = () => {
      state.notifications.unshift({
        id: 'notif-test-' + Date.now(),
        title: 'Prueba de aviso interno',
        detail: 'Campana verificada desde Configuración → Avisos (' + (state.clinic?.activeUser?.name || 'Equipo') + ')',
        time: 'Ahora',
        target: '../configuracion-avisos/ConfiguracionAvisos.html?tab=internos',
        read: false,
      });
      saveState(state);
      if (typeof window.refreshGlobalNotifications === 'function') window.refreshGlobalNotifications();
      renderInternalBellTab();
      showGlobalToast('Aviso de prueba añadido a la campana superior.');
    };
    $('bell-mark-read-btn').onclick = () => {
      (state.notifications || []).forEach(n => { n.read = true; });
      saveState(state);
      if (typeof window.refreshGlobalNotifications === 'function') window.refreshGlobalNotifications();
      renderInternalBellTab();
      showGlobalToast('Todas las notificaciones marcadas como leídas.');
    };
  }

  $('bell-general-form').addEventListener('submit', (e) => {
    e.preventDefault();
    ns.internalBell.retentionDays = Math.max(7, Math.min(365, Number($('bell-retention').value) || 30));
    ns.internalBell.desktopToast = $('bell-toast').checked;
    ns.internalBell.soundEnabled = $('bell-sound').checked;
    saveState(state);
    showGlobalToast('Preferencias de avisos internos guardadas.');
  });

  function renderCurrentTab() {
    updateTabCounts();
    if (activeTab === 'canales') renderChannelsTab();
    else if (activeTab === 'reglas') renderRulesTab();
    else if (activeTab === 'plantillas') renderTemplatesTab();
    else if (activeTab === 'registro') renderLogTab();
    else if (activeTab === 'internos') renderInternalBellTab();
  }

  setActiveTab(activeTab);
}

const html = `${renderHead('Configuración · Avisos')}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar('avisos')}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <!-- Cabecera y pestañas superiores unificadas -->
              <div class="space-y-gutter-sm">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 class="font-headline text-headline-lg text-light-on-surface">Avisos y recordatorios</h1>
                    <p class="text-body-sm text-light-on-surface-variant">Canales de envío a clientes (Email, WhatsApp y Telegram), automatizaciones, plantillas, registro y campana interna.</p>
                  </div>
                </div>
                <div role="tablist" aria-label="Secciones de configuración de avisos" class="flex flex-nowrap items-center gap-x-5 overflow-x-auto border-b border-light-outline-variant">
                  <button type="button" role="tab" id="avisos-tab-canales" data-avtab="canales" aria-selected="true" class="avisos-tab-btn shrink-0 pb-2.5 border-b-2 border-light-primary font-headline text-title-md text-light-primary inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span>Canales</span>
                  </button>
                  <button type="button" role="tab" id="avisos-tab-reglas" data-avtab="reglas" aria-selected="false" tabindex="-1" class="avisos-tab-btn shrink-0 pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span>Reglas de envío</span>
                    <span id="pill-rules-count" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                  </button>
                  <button type="button" role="tab" id="avisos-tab-plantillas" data-avtab="plantillas" aria-selected="false" tabindex="-1" class="avisos-tab-btn shrink-0 pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span>Plantillas</span>
                  </button>
                  <button type="button" role="tab" id="avisos-tab-registro" data-avtab="registro" aria-selected="false" tabindex="-1" class="avisos-tab-btn shrink-0 pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span>Registro de avisos</span>
                    <span id="pill-log-count" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                  </button>
                  <button type="button" role="tab" id="avisos-tab-internos" data-avtab="internos" aria-selected="false" tabindex="-1" class="avisos-tab-btn shrink-0 pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span>Avisos internos</span>
                    <span id="pill-bell-count" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                  </button>
                </div>
              </div>

              <!-- PANEL 1: CANALES Y FUNCIONAMIENTO -->
              <div id="avisos-panel-canales" role="tabpanel" aria-labelledby="avisos-tab-canales" class="space-y-gutter-lg">
                <div id="avisos-global-banner" hidden></div>

                <div class="space-y-gutter-sm">
                  <div class="flex items-center justify-between gap-2">
                    <h2 class="font-headline text-title-md text-light-on-surface">Métodos de envío a clientes</h2>
                    <span class="text-label-sm text-light-outline">Pulsa una tarjeta para ver el detalle técnico</span>
                  </div>
                  <div id="channels-cards-list" class="space-y-gutter-sm"></div>
                </div>

                <form id="policy-form" aria-labelledby="policy-heading" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-lg">
                  <h2 id="policy-heading" class="font-headline text-title-md text-light-on-surface">Funcionamiento interno y ventana de envío</h2>

                  <div class="grid grid-cols-1 xl:grid-cols-2 gap-gutter-lg">
                    <fieldset class="space-y-gutter-sm">
                      <legend class="text-label-md font-medium text-light-on-surface mb-1">Prioridad por defecto y respaldo</legend>
                      <div id="policy-channel-order" class="space-y-1.5"></div>
                      <label for="pol-fallback" class="flex items-start gap-2 pt-1 text-body-sm cursor-pointer">
                        <input id="pol-fallback" type="checkbox" class="mt-0.5 rounded text-light-primary" />
                        <span>Si el canal principal falla o no está disponible, reintentar por el siguiente canal autorizado (fallback)</span>
                      </label>
                    </fieldset>

                    <fieldset class="space-y-gutter-sm">
                      <legend class="text-label-md font-medium text-light-on-surface mb-1">Horario permitido (horas silenciosas)</legend>
                      <label for="pol-quiet" class="flex items-center gap-2 text-body-sm cursor-pointer">
                        <input id="pol-quiet" type="checkbox" class="rounded text-light-primary" />
                        <span>Restringir envíos automáticos a horario hábil</span>
                      </label>
                      <div class="grid grid-cols-2 gap-2">
                        <div>
                          <label for="pol-start" class="block text-label-sm text-light-outline mb-1">Desde</label>
                          <input id="pol-start" type="time" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
                        </div>
                        <div>
                          <label for="pol-end" class="block text-label-sm text-light-outline mb-1">Hasta</label>
                          <input id="pol-end" type="time" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
                        </div>
                      </div>
                      <label for="pol-sundays" class="flex items-center gap-2 text-body-sm cursor-pointer">
                        <input id="pol-sundays" type="checkbox" class="rounded text-light-primary" />
                        <span>No enviar domingos (posponer al lunes)</span>
                      </label>
                      <label for="pol-holidays" class="flex items-start gap-2 text-body-sm cursor-pointer">
                        <input id="pol-holidays" type="checkbox" class="mt-0.5 rounded text-light-primary" />
                        <span><span>Respetar festivos de la clínica</span><span id="pol-holidays-hint" class="block text-label-sm text-light-outline"></span></span>
                      </label>
                    </fieldset>
                  </div>

                  <fieldset class="border-t border-light-outline-variant pt-gutter-md space-y-gutter-md">
                    <legend class="text-label-md font-medium text-light-on-surface mb-1">Reintentos, seguridad y control operativo</legend>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                      <div>
                        <label for="pol-retries" class="block text-label-sm text-light-outline mb-1">Máx. reintentos tras fallo</label>
                        <input id="pol-retries" type="number" min="0" max="5" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
                      </div>
                      <div>
                        <label for="pol-retry-min" class="block text-label-sm text-light-outline mb-1">Espera entre reintentos (min)</label>
                        <input id="pol-retry-min" type="number" min="5" max="240" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
                      </div>
                      <div>
                        <label for="pol-min-notice" class="block text-label-sm text-light-outline mb-1">Antelación mínima cita (min)</label>
                        <input id="pol-min-notice" type="number" min="0" max="720" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-body-sm">
                      <label for="pol-cancel-reschedule" class="flex items-start gap-2 cursor-pointer"><input id="pol-cancel-reschedule" type="checkbox" class="mt-0.5 rounded text-light-primary" /><span>Cancelar recordatorios en cola si la cita se mueve o anula</span></label>
                      <label for="pol-bell-fail" class="flex items-start gap-2 cursor-pointer"><input id="pol-bell-fail" type="checkbox" class="mt-0.5 rounded text-light-primary" /><span>Avisar en la campana si falla un envío a cliente</span></label>
                      <label for="pol-bell-reply" class="flex items-start gap-2 cursor-pointer"><input id="pol-bell-reply" type="checkbox" class="mt-0.5 rounded text-light-primary" /><span>Avisar en la campana al recibir confirmación o cambio</span></label>
                      <label for="pol-test-mode" class="flex items-start gap-2 cursor-pointer"><input id="pol-test-mode" type="checkbox" class="mt-0.5 rounded text-light-primary" /><span>Modo pruebas (registrar envíos sin remitir a clientes)</span></label>
                      <label for="pol-master-paused" class="sm:col-span-2 flex items-start gap-2 p-2.5 rounded border border-status-waiting-fg/25 bg-status-waiting-bg/40 cursor-pointer"><input id="pol-master-paused" type="checkbox" class="mt-0.5 rounded text-light-primary" /><span><strong>Pausar todos los envíos automáticos</strong> (interruptor maestro de emergencia)</span></label>
                    </div>
                  </fieldset>

                  <div class="flex flex-wrap items-center justify-between gap-2 pt-gutter-sm border-t border-light-outline-variant">
                    <span id="policy-feedback" role="status" class="text-label-sm text-status-urgent-fg"></span>
                    <button type="submit" class="h-9 px-gutter-xl rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 ml-auto">
                      <span class="material-symbols-outlined text-[18px]">save</span>
                      <span>Guardar funcionamiento</span>
                    </button>
                  </div>
                </form>
              </div>

              <!-- PANEL 2: REGLAS DE ENVÍO -->
              <div id="avisos-panel-reglas" role="tabpanel" aria-labelledby="avisos-tab-reglas" hidden class="space-y-gutter-lg">
                <div id="rules-groups-container" class="space-y-gutter-lg"></div>
              </div>

              <!-- PANEL 3: PLANTILLAS -->
              <div id="avisos-panel-plantillas" role="tabpanel" aria-labelledby="avisos-tab-plantillas" hidden class="space-y-gutter-lg">
                <form id="template-editor-form" aria-labelledby="tpl-heading" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <h2 id="tpl-heading" class="font-headline text-title-md text-light-on-surface">Editor de plantillas</h2>
                    <div class="flex flex-wrap items-center gap-1.5">
                      <button type="button" data-tpl-ch="whatsapp" class="tpl-ch-btn"><span class="material-symbols-outlined text-[16px]">chat</span><span>WhatsApp</span></button>
                      <button type="button" data-tpl-ch="telegram" class="tpl-ch-btn"><span class="material-symbols-outlined text-[16px]">send</span><span>Telegram</span></button>
                      <button type="button" data-tpl-ch="email" class="tpl-ch-btn"><span class="material-symbols-outlined text-[16px]">mail</span><span>Correo</span></button>
                    </div>
                  </div>
                  <div>
                    <label for="tpl-select" class="block text-label-md mb-1">Plantilla</label>
                    <select id="tpl-select" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm"></select>
                  </div>
                  <div class="space-y-1.5">
                    <p class="text-label-sm text-light-outline">Insertar variable dinámica en el cursor:</p>
                    <div id="tpl-vars-bar" class="flex flex-wrap gap-1.5"></div>
                  </div>
                  <div id="tpl-channel-fields" class="space-y-gutter-md"></div>
                  <div class="flex flex-wrap items-center justify-between gap-2 pt-gutter-sm border-t border-light-outline-variant">
                    <button type="button" id="tpl-reset-btn" class="h-9 px-3 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low">Restaurar texto por defecto</button>
                    <button type="submit" class="h-9 px-gutter-xl rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                      <span class="material-symbols-outlined text-[18px]">save</span>
                      <span>Guardar plantilla</span>
                    </button>
                  </div>
                </form>
              </div>

              <!-- PANEL 4: REGISTRO DE AVISOS -->
              <div id="avisos-panel-registro" role="tabpanel" aria-labelledby="avisos-tab-registro" hidden class="space-y-gutter-md">
                <div id="log-kpi-strip" class="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm"></div>
                <div id="log-client-filter-pill" hidden class="px-gutter-md py-2 rounded border border-light-primary/35 bg-light-secondary-container/40 text-label-md text-light-on-surface flex items-center justify-between"></div>

                <search class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md space-y-gutter-sm">
                  <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-gutter-sm">
                    <input id="log-q" type="search" placeholder="Cliente, mascota o destino..." aria-label="Buscar en registro de avisos" class="xl:col-span-2 h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" />
                    <select id="log-channel" aria-label="Filtrar por canal" class="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">
                      <option value="all">Todos los canales</option>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="telegram">Telegram</option>
                      <option value="email">Correo electrónico</option>
                    </select>
                    <select id="log-status" aria-label="Filtrar por estado" class="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">
                      <option value="all">Todos los estados</option>
                      <option value="Confirmado">Confirmado</option>
                      <option value="Leído">Leído</option>
                      <option value="Entregado">Entregado</option>
                      <option value="Enviado">Enviado</option>
                      <option value="Programado">Programado</option>
                      <option value="Fallido">Fallido</option>
                      <option value="Omitido">Omitido</option>
                    </select>
                    <select id="log-type" aria-label="Filtrar por tipo de aviso" class="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">
                      <option value="all">Todos los tipos</option>
                      <option value="Cita">Cita</option>
                      <option value="Vacuna">Vacuna</option>
                      <option value="Cirugía">Cirugía</option>
                      <option value="Peluquería">Peluquería</option>
                      <option value="Factura / Presupuesto">Factura / Presupuesto</option>
                      <option value="Manual">Manual</option>
                    </select>
                    <div class="flex items-center gap-1.5">
                      <button type="button" id="log-clear-btn" class="h-9 px-2.5 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low">Limpiar</button>
                      <button type="button" id="log-export-csv-btn" class="flex-1 h-9 px-2.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center justify-center gap-1"><span class="material-symbols-outlined text-[16px]">download</span><span>CSV</span></button>
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-gutter-sm text-label-sm text-light-outline">
                    <label class="inline-flex items-center gap-1.5"><span>Desde:</span><input id="log-from" type="date" class="h-8 px-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-label-md text-light-on-surface" /></label>
                    <label class="inline-flex items-center gap-1.5"><span>Hasta:</span><input id="log-to" type="date" class="h-8 px-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-label-md text-light-on-surface" /></label>
                  </div>
                </search>

                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div class="hidden xl:grid xl:grid-cols-[120px_minmax(0,1.2fr)_minmax(0,1fr)_105px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span>Fecha / ID</span>
                    <span>Destinatario</span>
                    <span>Canal y tipo</span>
                    <span class="text-right">Estado</span>
                  </div>
                  <div id="log-table-rows" class="divide-y divide-light-outline-variant"></div>
                  <div id="log-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
                </div>
              </div>

              <!-- PANEL 5: AVISOS INTERNOS (CAMPANA) -->
              <div id="avisos-panel-internos" role="tabpanel" aria-labelledby="avisos-tab-internos" hidden class="space-y-gutter-lg">
                <div id="bell-events-container" class="space-y-gutter-lg"></div>
                <form id="bell-general-form" aria-labelledby="bell-gen-heading" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                  <h2 id="bell-gen-heading" class="font-headline text-title-md text-light-on-surface">Comportamiento de la campana</h2>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-center">
                    <div>
                      <label for="bell-retention" class="block text-label-md mb-1">Conservar avisos leídos (días)</label>
                      <input id="bell-retention" type="number" min="7" max="365" class="w-full h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
                    </div>
                    <label for="bell-toast" class="inline-flex items-center gap-2 text-body-sm cursor-pointer sm:pt-5"><input id="bell-toast" type="checkbox" class="rounded text-light-primary" /><span>Mostrar aviso flotante (toast)</span></label>
                    <label for="bell-sound" class="inline-flex items-center gap-2 text-body-sm cursor-pointer sm:pt-5"><input id="bell-sound" type="checkbox" class="rounded text-light-primary" /><span>Sonido discreto de alerta</span></label>
                  </div>
                  <div class="flex justify-end pt-gutter-sm border-t border-light-outline-variant">
                    <button type="submit" class="h-9 px-gutter-xl rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                      <span class="material-symbols-outlined text-[18px]">save</span>
                      <span>Guardar avisos internos</span>
                    </button>
                  </div>
                </form>
              </div>
            </section>

            <!-- Panel derecho contextual (380px) -->
            <aside id="avisos-right-rail" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>
        </main>
      </div>
    </div>

    <dialog id="notif-channel-dialog" closedby="any" aria-labelledby="channel-dialog-title" class="p-0 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface w-[min(680px,95vw)] backdrop:bg-light-on-surface/35"></dialog>

    <script>
${renderCoreRuntimeJs()}
(${notificationsView.toString()})();
    </script>
  </body>
</html>`;

writeScreen('screens/configuracion-avisos/ConfiguracionAvisos.html', html);
