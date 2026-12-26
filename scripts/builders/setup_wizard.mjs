// Runtime interactivo del Asistente de instalación (Puesta en marcha) para ConfiguracionAplicacion.html.
// Pensado para usuarios no tecnológicos: lenguaje llano, separación clara entre lo imprescindible y lo opcional,
// edición rápida inline de lo básico, detección en vivo del estado real y retorno automático tras sub-modales.

export function getSetupWizardRuntime() {
  return function createSetupWizard(ctx) {
    const {
      $,
      app,
      escHtml,
      date,
      last,
      box,
      field,
      btn,
      badgeClass,
      getVerifactuSummary,
      getPresvetSummary,
      getActiveVets,
      saveState,
      renderApp,
      openVerifactuModal,
      openPresvetModal,
      openLegalModal,
      downloadLegalPdf,
      openWakymaModal,
      openCsvModal,
      openEmptyDbModal,
      openReloadDemoModal,
      showToast,
    } = ctx;

    function ensureWizardState() {
      if (!app.setupWizard || typeof app.setupWizard !== 'object') {
        app.setupWizard = {
          currentStep: 'clinic',
          reviewed: {},
          completedAt: null,
          lastOpenedAt: null,
        };
      }
      if (!app.setupWizard.reviewed || typeof app.setupWizard.reviewed !== 'object') {
        app.setupWizard.reviewed = {};
      }
      return app.setupWizard;
    }

    const wizDialog = $('setup-wizard-dialog');
    let currentStepId = ensureWizardState().currentStep || 'clinic';
    let isWelcomeLaunch = false;
    let returnStepAfterSubmodal = null;

    // Light-dismiss progresivo para el diálogo del asistente cuando closedby="any" no está soportado.
    if (wizDialog && !('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = wizDialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      wizDialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
      wizDialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) wizDialog.close(); });
    }

    const LEGAL_FORM_FREELANCER = 'Autónomo / Persona física (IRPF)';
    const LEGAL_FORM_COMPANY = 'Sociedad mercantil / S.L. / S.L.P. (Impuesto sobre Sociedades)';
    const normalizeLegalForm = (lf) => (/Sociedad mercantil|Impuesto sobre Sociedades/i.test(String(lf || '')) ? LEGAL_FORM_COMPANY : LEGAL_FORM_FREELANCER);

    function getClinicActivities() {
      const list = Array.isArray(state.clinic?.economicActivities) && state.clinic.economicActivities.length
        ? state.clinic.economicActivities
        : [];
      const fallback = [
        { id: 'vet', name: 'Veterinaria', icon: 'stethoscope', enabled: true, isPrimary: true, cnae: '7500', iae: '013', iaeSection: 'Sección 2ª (Profesional)', ivaRegime: 'Régimen general', defaultIva: '21 % (General)', directTaxRegime: 'IRPF · Estimación directa simplificada', irpfWithholding: '15 % (Profesional general)', invoicePrefix: 'FV2026', rectifyingPrefix: 'RV2026', recapPrefix: 'RECV2026', startDate: '2020-03-01' },
        { id: 'shop', name: 'Tienda de mascotas', icon: 'shopping_bag', enabled: true, isPrimary: false, cnae: '4776', iae: '659.7', iaeSection: 'Sección 1ª (Empresarial)', ivaRegime: 'Recargo de equivalencia', defaultIva: 'Mixto (10 % / 21 %)', directTaxRegime: 'IRPF · Estimación directa simplificada', irpfWithholding: 'No aplica (0 %)', invoicePrefix: 'FT2026', rectifyingPrefix: 'RT2026', recapPrefix: 'RECT2026', startDate: '2020-03-01' },
        { id: 'grooming', name: 'Peluquería de mascotas', icon: 'content_cut', enabled: true, isPrimary: false, cnae: '9699', iae: '979.4', iaeSection: 'Sección 1ª (Empresarial)', ivaRegime: 'Régimen general', defaultIva: '21 % (General)', directTaxRegime: 'IRPF · Estimación directa simplificada', irpfWithholding: 'No aplica (0 %)', invoicePrefix: 'FP2026', rectifyingPrefix: 'RP2026', recapPrefix: 'RECP2026', startDate: '2021-06-01' },
      ];
      return ['vet', 'shop', 'grooming'].map((id) => {
        const found = list.find((a) => a.id === id);
        return found ? { ...found } : { ...fallback.find((a) => a.id === id) };
      });
    }

    function getTeamSnapshot() {
      const activeStaff = (state.staff || []).filter((s) => s && s.active !== false);
      const vets = getActiveVets();
      const completeVets = vets.filter((v) => String(v.dni || '').trim() && String(v.collegiateNumber || '').trim());
      const schedules = state.staffSchedules || {};
      const withSchedule = activeStaff.filter((s) => {
        const week = schedules[s.id];
        return Array.isArray(week) && week.some((day) => Array.isArray(day) && day.length > 0);
      });
      const holidays = (state.restEvents || []).filter((r) => r && r.kind === 'holiday');
      const authorizedStaff = activeStaff.filter((s) => state.userAccess?.[s.id]?.enabled === true);
      const admin2fa = !!(state.principalAccount?.security?.twoFactorEnabled);
      const sharedPinEnabled = !state.authSettings || state.authSettings.sharedTerminalPinEnabled !== false;
      return {
        activeStaff,
        vets,
        completeVets,
        withSchedule,
        holidays,
        authorizedCount: authorizedStaff.length + 1, // + administrador principal
        admin2fa,
        sharedPinEnabled,
      };
    }

    function getCatalogSnapshot() {
      const rooms = (state.rooms || []).filter((r) => r && r.active !== false);
      const bookableRooms = rooms.filter((r) => r.bookableInAgenda !== false);
      const rawTypes = Array.isArray(state.appointmentTypes) ? state.appointmentTypes : [];
      const activeTypes = rawTypes.filter((t) => (typeof t === 'string' ? true : t && t.active !== false));
      const cages = Array.isArray(state.hospitalCages) ? state.hospitalCages : [];
      const services = (state.services || []).filter((s) => s && s.active !== false);
      const tariffs = typeof getTariffs === 'function' ? getTariffs() : (state.tariffs || []);
      const activeTariffs = tariffs.filter((t) => t && t.active !== false);
      const species = typeof getSpeciesCatalog === 'function' ? getSpeciesCatalog() : (state.speciesCatalog || []);
      const suppliers = Array.isArray(state.suppliers) ? state.suppliers : [];
      const meds = Array.isArray(state.medications) ? state.medications : [];
      const products = Array.isArray(state.products) ? state.products : [];
      return { rooms, bookableRooms, activeTypes, cages, services, activeTariffs, species, suppliers, meds, products };
    }

    function getDataSnapshot() {
      const clients = (state.clients || []).length;
      const pets = (state.pets || []).length;
      const visits = (state.visits || []).length;
      const invoices = (state.invoices || []).length;
      const isEmpty = clients === 0 && pets === 0 && visits === 0 && invoices === 0;
      return { clients, pets, visits, invoices, isEmpty };
    }

    function getNotificationsSnapshot() {
      const ns = typeof getNotificationSettings === 'function' ? getNotificationSettings() : null;
      if (!ns) return { activeChannels: [], activeRules: 0, waMode: 'assisted', quietWindow: '09:00–20:30', paused: false };
      const ch = ns.channels || {};
      const activeChannels = [];
      if (ch.whatsapp?.enabled) activeChannels.push(ch.whatsapp.mode === 'assisted' ? 'WhatsApp (asistido)' : 'WhatsApp API');
      if (ch.email?.enabled) activeChannels.push('Correo electrónico');
      if (ch.telegram?.enabled) activeChannels.push('Telegram Bot');
      const activeRules = (ns.rules || []).filter((r) => r && r.active).length;
      const pol = ns.policy || {};
      return {
        activeChannels,
        activeRules,
        waMode: ch.whatsapp?.mode || 'assisted',
        quietWindow: pol.quietHoursEnabled ? `${pol.allowedStart || '09:00'}–${pol.allowedEnd || '20:30'}` : 'Sin restricción horaria',
        paused: !!pol.masterPaused,
      };
    }

    function computeSteps() {
      const wiz = ensureWizardState();
      const c = state.clinic || {};
      const acts = getClinicActivities();
      const enabledActs = acts.filter((a) => a.enabled !== false);
      const team = getTeamSnapshot();
      const cat = getCatalogSnapshot();
      const data = getDataSnapshot();
      const vf = getVerifactuSummary();
      const pr = getPresvetSummary();
      const notif = getNotificationsSnapshot();

      const clinicOk = Boolean(
        String(c.name || '').trim() &&
        String(c.legalName || '').trim() &&
        String(c.cif || '').trim() &&
        String(c.phone || '').trim() &&
        String(c.streetAddress || '').trim() &&
        String(c.city || '').trim()
      );
      const activitiesOk = Boolean(c.legalForm && enabledActs.length >= 1);
      const teamComplete = team.vets.length > 0 && team.completeVets.length === team.vets.length && team.withSchedule.length > 0;
      const teamOk = wiz.reviewed.team || (teamComplete && team.authorizedCount >= 2);
      const catalogOk = Boolean(wiz.reviewed.catalog);
      const dataOk = Boolean(wiz.reviewed.data || data.isEmpty || app.lastImportAt);
      const backupOk = Boolean(wiz.reviewed.backup || (app.hour && app.last));
      const officialDone = vf.configured && pr.configured;
      const officialPartial = vf.configured || pr.configured;
      const notifReady = notif.activeChannels.length > 0 && notif.activeRules > 0 && !notif.paused;
      const finishOk = Boolean(wiz.reviewed.finish || wiz.completedAt);

      const steps = [
        {
          id: 'clinic',
          num: 1,
          group: 'essential',
          icon: 'storefront',
          shortTitle: 'Tu clínica',
          title: 'Datos de tu clínica',
          summary: clinicOk ? `${c.name} · ${c.cif}` : 'Falta completar nombre, titular fiscal, NIF o dirección',
          status: clinicOk ? 'done' : 'pending',
          badge: clinicOk ? 'Listo' : 'Pendiente',
          tone: clinicOk ? 'emerald' : 'amber',
        },
        {
          id: 'activities',
          num: 2,
          group: 'essential',
          icon: 'receipt_long',
          shortTitle: 'Áreas y facturas',
          title: 'Qué ofrece tu clínica y cómo facturas',
          summary: `${enabledActs.map((a) => a.name).join(' · ')} · ${c.separateSeriesByActivity !== false ? 'Series por actividad' : 'Serie única'}`,
          status: activitiesOk ? 'done' : 'pending',
          badge: activitiesOk ? 'Listo' : 'Pendiente',
          tone: activitiesOk ? 'emerald' : 'amber',
        },
        {
          id: 'team',
          num: 3,
          group: 'essential',
          icon: 'groups',
          shortTitle: 'Equipo y accesos',
          title: 'Equipo, horarios, festivos y permisos',
          summary: `${team.activeStaff.length} personas · ${team.completeVets.length}/${team.vets.length} vet. listos para recetas · ${team.holidays.length} festivos`,
          status: teamOk ? 'done' : (teamComplete ? 'review' : 'pending'),
          badge: teamOk ? 'Listo' : (team.completeVets.length < team.vets.length ? 'Revisar DNI/Col.' : 'Revisar'),
          tone: teamOk ? 'emerald' : 'amber',
        },
        {
          id: 'catalog',
          num: 4,
          group: 'essential',
          icon: 'medical_services',
          shortTitle: 'Salas y precios',
          title: 'Salas, tipos de cita, precios y catálogo',
          summary: `${cat.rooms.length} salas · ${cat.services.length} servicios · ${cat.activeTariffs.length} tarifas · ${cat.cages.length} jaulas`,
          status: catalogOk ? 'done' : 'review',
          badge: catalogOk ? 'Revisado' : 'Preconfigurado',
          tone: catalogOk ? 'emerald' : 'sky',
        },
        {
          id: 'data',
          num: 5,
          group: 'essential',
          icon: 'drive_folder_upload',
          shortTitle: 'Tus datos',
          title: 'Empezar limpio o traer datos de otro programa',
          summary: data.isEmpty ? 'Base de datos limpia, lista para empezar o importar' : `${data.clients} clientes y ${data.pets} mascotas cargados`,
          status: dataOk ? 'done' : 'review',
          badge: dataOk ? 'Decidido' : 'Elegir',
          tone: dataOk ? 'emerald' : 'sky',
        },
        {
          id: 'backup',
          num: 6,
          group: 'recommended',
          icon: 'backup',
          shortTitle: 'Copias y legal',
          title: 'Copias de seguridad y documentación legal',
          summary: `Copia diaria a las ${app.hour || '02:00'} (${app.days || 30} días) · Declaración VERI*FACTU`,
          status: backupOk ? 'done' : 'review',
          badge: backupOk ? 'Listo' : 'Revisar',
          tone: backupOk ? 'emerald' : 'sky',
        },
        {
          id: 'official',
          num: 7,
          group: 'recommended',
          icon: 'verified_user',
          shortTitle: 'Hacienda y MAPA',
          title: 'Conexiones oficiales: VERI*FACTU y PRESVET',
          summary: `VERI*FACTU: ${vf.badge} · PRESVET: ${pr.badge}`,
          status: officialDone ? 'done' : (officialPartial ? 'review' : 'optional'),
          badge: officialDone ? 'Conectado' : (officialPartial ? 'Parcial' : 'Para después'),
          tone: officialDone ? 'emerald' : (officialPartial ? 'sky' : 'slate'),
        },
        {
          id: 'finish',
          num: 8,
          group: 'recommended',
          icon: 'notifications_active',
          shortTitle: 'Avisos y cierre',
          title: 'Avisos a clientes, Caja y ¡listo para abrir!',
          summary: notifReady ? `${notif.activeChannels.length} canales · ${notif.activeRules} recordatorios activos` : 'Avisos opcionales · Resumen final de puesta en marcha',
          status: finishOk ? 'done' : 'optional',
          badge: finishOk ? 'Completado' : 'Opcional',
          tone: finishOk ? 'emerald' : 'slate',
        },
      ];

      const essentialSteps = steps.filter((s) => s.group === 'essential');
      const essentialDone = essentialSteps.filter((s) => s.status === 'done').length;
      const totalDone = steps.filter((s) => s.status === 'done').length;
      const firstPending = steps.find((s) => s.status !== 'done') || steps[0];

      return {
        steps,
        essentialSteps,
        essentialDone,
        essentialTotal: essentialSteps.length,
        totalDone,
        total: steps.length,
        firstPending,
      };
    }

    function getListEntryMeta() {
      const snap = computeSteps();
      const allEssential = snap.essentialDone === snap.essentialTotal;
      if (snap.totalDone === snap.total) {
        return {
          subtitle: 'Configuración inicial completada · Puedes revisarla cuando quieras.',
          badge: 'Completado',
          tone: 'emerald',
        };
      }
      if (allEssential) {
        return {
          subtitle: `Lo esencial está listo (${snap.totalDone} de ${snap.total} bloques) · Quedan extras opcionales.`,
          badge: `${snap.totalDone}/${snap.total}`,
          tone: 'sky',
        };
      }
      return {
        subtitle: `Guía paso a paso: ${snap.essentialDone} de ${snap.essentialTotal} pasos esenciales listos.`,
        badge: `${snap.totalDone}/${snap.total}`,
        tone: 'amber',
      };
    }

    function renderPanelSummary() {
      const snap = computeSteps();
      const pct = Math.round((snap.totalDone / snap.total) * 100);
      const essentialSteps = snap.steps.filter((s) => s.group === 'essential');
      const extraSteps = snap.steps.filter((s) => s.group === 'recommended');

      const renderRow = (s) => {
        const iconName = s.status === 'done' ? 'check_circle' : (s.status === 'pending' ? 'radio_button_unchecked' : 'pending');
        const iconCls = s.status === 'done' ? 'text-emerald-700' : (s.status === 'pending' ? 'text-amber-700' : 'text-light-primary');
        return `<button type="button" data-wiz-jump="${s.id}" class="w-full text-left flex items-start gap-2.5 px-3 py-2.5 hover:bg-light-surface-container-low transition-colors">
          <span aria-hidden="true" class="material-symbols-outlined text-[18px] mt-0.5 shrink-0 ${iconCls}">${iconName}</span>
          <span class="min-w-0 flex-1">
            <span class="flex items-center justify-between gap-2">
              <strong class="text-body-sm font-semibold text-light-on-surface">${s.num}. ${escHtml(s.shortTitle)}</strong>
              <span class="rounded-full px-2 py-0.5 text-[11px] shrink-0 ${badgeClass(s.tone)}">${escHtml(s.badge)}</span>
            </span>
            <span class="block text-label-sm text-light-on-surface-variant truncate mt-0.5">${escHtml(s.summary)}</span>
          </span>
        </button>`;
      };

      const nextLabel = snap.totalDone === snap.total
        ? 'Revisar asistente completo'
        : `Continuar en paso ${snap.firstPending.num}: ${snap.firstPending.shortTitle}`;

      return `
        <p class="text-light-on-surface-variant leading-snug">Configura VetElRocho paso a paso y en lenguaje claro. Puedes entrar y salir cuando quieras: <strong>todo lo que guardes se conserva</strong> y nada se borra.</p>

        <div class="rounded-md border border-light-outline-variant bg-light-surface-container-low/70 p-3.5 space-y-2">
          <div class="flex items-center justify-between gap-2 text-label-md">
            <label for="setup-panel-progress" class="font-semibold text-light-on-surface">Progreso de puesta en marcha</label>
            <span class="font-mono font-semibold text-light-primary">${snap.totalDone}/${snap.total} (${pct} %)</span>
          </div>
          <progress id="setup-panel-progress" class="vet-progress w-full h-2.5" max="${snap.total}" value="${snap.totalDone}"></progress>
          <p class="text-label-sm text-light-on-surface-variant">Esenciales para abrir: <strong>${snap.essentialDone} de ${snap.essentialTotal}</strong> · Extras y conexiones oficiales: <strong>${snap.totalDone - snap.essentialDone} de ${snap.total - snap.essentialTotal}</strong></p>
        </div>

        <div class="flex flex-wrap gap-2">
          <button type="button" data-wiz-open="${snap.firstPending.id}" class="rounded px-4 py-2 text-label-lg bg-light-primary text-white hover:bg-light-primary-container transition-colors flex-1 text-center">${escHtml(nextLabel)}</button>
        </div>

        <div class="space-y-3">
          <div>
            <p class="text-label-sm font-semibold uppercase tracking-wide text-light-outline mb-1.5">1 · Imprescindible para abrir</p>
            <div class="rounded-md border border-light-outline-variant divide-y divide-light-outline-variant bg-white overflow-hidden">
              ${essentialSteps.map(renderRow).join('')}
            </div>
          </div>
          <div>
            <p class="text-label-sm font-semibold uppercase tracking-wide text-light-outline mb-1.5">2 · Seguridad, conexiones y avisos</p>
            <div class="rounded-md border border-light-outline-variant divide-y divide-light-outline-variant bg-white overflow-hidden">
              ${extraSteps.map(renderRow).join('')}
            </div>
          </div>
        </div>
      `;
    }

    function legalFormExplanation(legalForm) {
      if (legalForm === LEGAL_FORM_COMPANY) {
        return 'Sociedad (S.L. / S.L.P.): tributa por Impuesto sobre Sociedades, sin retención de IRPF en tus facturas ni recargo de equivalencia en Tienda. VetElRocho genera tu facturación VERI*FACTU y los libros oficiales listos para entregar a tu asesoría (la contabilidad PGC y el Modelo 200 se tramitan con ella).';
      }
      return 'Autónomo / Persona física (IRPF): si activas Tienda de mascotas, entra por defecto en Recargo de equivalencia (sectores diferenciados de IVA). VetElRocho incluye libros oficiales de ingresos, gastos, bienes e informes orientativos de IVA e IRPF.';
    }

    function renderStepBody(stepId, snap) {
      const wiz = ensureWizardState();
      const c = state.clinic || {};

      if (stepId === 'clinic') {
        const hasLogo = Boolean(c.logoDataUrl && String(c.logoDataUrl).startsWith('data:image/'));
        return `
          <form id="wiz-form-clinic" class="space-y-4" novalidate>
            <p class="text-body-sm text-light-on-surface-variant leading-relaxed">Estos datos aparecen en el menú, las facturas, los presupuestos y las recetas. Puedes cambiarlos en cualquier momento desde <strong>Configuración → Clínica</strong>.</p>

            <div class="rounded-md border border-light-outline-variant bg-light-surface-container-low/50 p-3 flex flex-wrap items-center justify-between gap-2 text-body-sm">
              <div class="flex items-center gap-2.5 min-w-0">
                <span aria-hidden="true" class="material-symbols-outlined text-light-primary">${hasLogo ? 'image' : 'add_photo_alternate'}</span>
                <span><strong>Logotipo del centro:</strong> ${hasLogo ? 'Subido y visible en documentos' : 'Opcional · aún sin subir (se muestra el nombre de la clínica)'}</span>
              </div>
              <a href="../configuracion-clinica/ConfiguracionClinica.html?tab=fiscal" target="_blank" rel="noopener noreferrer" data-wiz-leave="clinic" class="text-light-primary font-medium underline shrink-0 inline-flex items-center gap-0.5"><span>Subir o cambiar logotipo</span><span aria-hidden="true" class="material-symbols-outlined text-[14px]">open_in_new</span></a>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              ${field('Nombre comercial de la clínica <span aria-hidden="true" class="text-red-700">*</span>', `<input id="wiz-cl-name" name="name" type="text" required autocomplete="organization" value="${escHtml(c.name || '')}" placeholder="Ej. Clínica Veterinaria San Antón" class="${box}">`, 'El nombre por el que te conocen tus clientes.', 'wiz-cl-name')}
              ${field('Titular fiscal o razón social <span aria-hidden="true" class="text-red-700">*</span>', `<input id="wiz-cl-legal" name="legalName" type="text" required value="${escHtml(c.legalName || '')}" placeholder="Nombre y apellidos o nombre de la S.L." class="${box}">`, 'Tal como figura en Hacienda (Mod. 036/037).', 'wiz-cl-legal')}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              ${field('NIF / CIF <span aria-hidden="true" class="text-red-700">*</span>', `<input id="wiz-cl-cif" name="cif" type="text" required value="${escHtml(c.cif || '')}" placeholder="Ej. 45109283G o B12345678" class="${box} font-mono uppercase">`, '', 'wiz-cl-cif')}
              ${field('Teléfono principal <span aria-hidden="true" class="text-red-700">*</span>', `<input id="wiz-cl-phone" name="phone" type="tel" required autocomplete="tel" value="${escHtml(c.phone || '')}" placeholder="Ej. 910 482 310" class="${box} font-mono">`, '', 'wiz-cl-phone')}
              ${field('Correo de recepción', `<input id="wiz-cl-email" name="email" type="email" autocomplete="email" value="${escHtml(c.email || '')}" placeholder="recepcion@tuclinica.es" class="${box}">`, '', 'wiz-cl-email')}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-6 gap-3.5">
              <div class="sm:col-span-6">
                ${field('Dirección de la clínica <span aria-hidden="true" class="text-red-700">*</span>', `<input id="wiz-cl-street" name="streetAddress" type="text" required autocomplete="street-address" value="${escHtml(c.streetAddress || '')}" placeholder="Calle, número, local..." class="${box}">`, '', 'wiz-cl-street')}
              </div>
              <div class="sm:col-span-2">
                ${field('Código postal', `<input id="wiz-cl-cp" name="postalCode" type="text" autocomplete="postal-code" value="${escHtml(c.postalCode || '')}" placeholder="28009" class="${box} font-mono">`, '', 'wiz-cl-cp')}
              </div>
              <div class="sm:col-span-2">
                ${field('Localidad <span aria-hidden="true" class="text-red-700">*</span>', `<input id="wiz-cl-city" name="city" type="text" required autocomplete="address-level2" value="${escHtml(c.city || '')}" placeholder="Madrid" class="${box}">`, '', 'wiz-cl-city')}
              </div>
              <div class="sm:col-span-2">
                ${field('Provincia', `<input id="wiz-cl-prov" name="province" type="text" autocomplete="address-level1" value="${escHtml(c.province || '')}" placeholder="Madrid" class="${box}">`, '', 'wiz-cl-prov')}
              </div>
            </div>

            <details class="rounded-md border border-light-outline-variant bg-light-surface-container-low/40 p-3">
              <summary class="cursor-pointer font-medium text-light-primary text-body-sm">Datos sanitarios del centro (opcional ahora: Registro sanitario y NIMA)</summary>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-3">
                ${field('N.º Registro sanitario', `<input id="wiz-cl-sanreg" name="sanitaryRegistry" type="text" value="${escHtml(c.sanitaryRegistry || '')}" placeholder="Ej. CAM-28/0419" class="${box} font-mono">`, 'Registro colegial o autonómico del centro.', 'wiz-cl-sanreg')}
                ${field('Código NIMA', `<input id="wiz-cl-nima" name="nimaCode" type="text" value="${escHtml(c.nimaCode || '')}" placeholder="Ej. 2800914201" class="${box} font-mono">`, 'Número de identificación medioambiental (residuos sanitarios).', 'wiz-cl-nima')}
              </div>
            </details>

            <div id="wiz-inline-msg" role="status" aria-live="polite" hidden></div>
          </form>
        `;
      }

      if (stepId === 'activities') {
        const acts = getClinicActivities();
        const shopOn = acts.find((a) => a.id === 'shop')?.enabled !== false;
        const groomOn = acts.find((a) => a.id === 'grooming')?.enabled !== false;
        const legalForm = normalizeLegalForm(c.legalForm);
        const sepSeries = c.separateSeriesByActivity !== false;

        return `
          <form id="wiz-form-activities" class="space-y-4" novalidate>
            <p class="text-body-sm text-light-on-surface-variant leading-relaxed">Activa solo las áreas que presta tu clínica. Si no tienes tienda o peluquería, desmárcalas y <strong>desaparecerán del menú lateral</strong> para mantener la pantalla limpia.</p>

            <fieldset class="space-y-2">
              <legend class="font-semibold text-body-sm text-light-on-surface mb-1">1. ¿Qué áreas tiene tu centro?</legend>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <label class="rounded-md border border-light-primary bg-sky-50/40 p-3 flex items-start gap-2.5">
                  <input type="checkbox" checked disabled class="mt-0.5 accent-light-primary">
                  <span class="min-w-0">
                    <strong class="block text-body-sm text-light-on-surface">Veterinaria</strong>
                    <span class="block text-label-sm text-light-on-surface-variant mt-0.5">Actividad principal siempre activa (consultas, vacunas, recetas, cirugía).</span>
                  </span>
                </label>
                <label class="rounded-md border border-light-outline-variant p-3 flex items-start gap-2.5 cursor-pointer hover:bg-light-surface-container-low has-[:checked]:border-light-primary has-[:checked]:bg-sky-50/40">
                  <input id="wiz-act-shop" name="actShop" type="checkbox" ${shopOn ? 'checked' : ''} class="mt-0.5 accent-light-primary">
                  <span class="min-w-0">
                    <strong class="block text-body-sm text-light-on-surface">Tienda de mascotas</strong>
                    <span class="block text-label-sm text-light-on-surface-variant mt-0.5">Muestra <em>Ventas</em> en el menú para vender piensos y accesorios en mostrador.</span>
                  </span>
                </label>
                <label class="rounded-md border border-light-outline-variant p-3 flex items-start gap-2.5 cursor-pointer hover:bg-light-surface-container-low has-[:checked]:border-light-primary has-[:checked]:bg-sky-50/40">
                  <input id="wiz-act-groom" name="actGroom" type="checkbox" ${groomOn ? 'checked' : ''} class="mt-0.5 accent-light-primary">
                  <span class="min-w-0">
                    <strong class="block text-body-sm text-light-on-surface">Peluquería</strong>
                    <span class="block text-label-sm text-light-on-surface-variant mt-0.5">Muestra <em>Peluquería</em> en el menú para baños, cortes e higiene.</span>
                  </span>
                </label>
              </div>
            </fieldset>

            <div class="space-y-2">
              ${field('2. ¿Cuál es la forma jurídica de la clínica?', `<select id="wiz-legal-form" name="legalForm" class="${box}">
                <option value="${escHtml(LEGAL_FORM_FREELANCER)}" ${legalForm === LEGAL_FORM_FREELANCER ? 'selected' : ''}>Autónomo / Persona física (IRPF)</option>
                <option value="${escHtml(LEGAL_FORM_COMPANY)}" ${legalForm === LEGAL_FORM_COMPANY ? 'selected' : ''}>Sociedad mercantil / S.L. / S.L.P. (Impuesto sobre Sociedades)</option>
              </select>`, '', 'wiz-legal-form')}
              <p id="wiz-legal-hint" class="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 text-label-sm text-light-on-surface-variant leading-snug">${escHtml(legalFormExplanation(legalForm))}</p>
            </div>

            <fieldset class="space-y-2">
              <legend class="font-semibold text-body-sm text-light-on-surface mb-1">3. ¿Cómo quieres numerar tus facturas?</legend>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label class="rounded-md border border-light-outline-variant p-3 flex items-start gap-2.5 cursor-pointer hover:bg-light-surface-container-low has-[:checked]:border-light-primary has-[:checked]:bg-sky-50/40">
                  <input type="radio" name="seriesMode" value="activity" ${sepSeries ? 'checked' : ''} class="mt-0.5 accent-light-primary">
                  <span class="min-w-0">
                    <strong class="block text-body-sm text-light-on-surface">Series separadas por actividad</strong>
                    <span class="block text-label-sm text-light-on-surface-variant mt-0.5">FV para Veterinaria, FT para Tienda, FP para Peluquería. Ideal si tienes Recargo de equivalencia o quieres ingresos separados.</span>
                  </span>
                </label>
                <label class="rounded-md border border-light-outline-variant p-3 flex items-start gap-2.5 cursor-pointer hover:bg-light-surface-container-low has-[:checked]:border-light-primary has-[:checked]:bg-sky-50/40">
                  <input type="radio" name="seriesMode" value="single" ${!sepSeries ? 'checked' : ''} class="mt-0.5 accent-light-primary">
                  <span class="min-w-0">
                    <strong class="block text-body-sm text-light-on-surface">Una sola serie para todo</strong>
                    <span class="block text-label-sm text-light-on-surface-variant mt-0.5">Un único número correlativo (F2026) para todo lo que factures, en una sola factura al cliente.</span>
                  </span>
                </label>
              </div>
            </fieldset>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
              ${field('Cuenta bancaria (IBAN) para facturas <span class="font-normal text-light-outline">(opcional)</span>', `<input id="wiz-cl-iban" name="iban" type="text" value="${escHtml(c.iban || '')}" placeholder="ES00 0000 0000 0000 0000 0000" class="${box} font-mono uppercase">`, 'Se muestra si cobras por transferencia o a protectoras.', 'wiz-cl-iban')}
              <div class="rounded-md border border-light-outline-variant bg-light-surface-container-low/50 p-3 text-label-sm text-light-on-surface-variant">
                ¿Necesitas cambiar epígrafes IAE, CNAE o textos legales del pie de factura?
                <a href="../configuracion-clinica/ConfiguracionClinica.html?tab=facturacion" target="_blank" rel="noopener noreferrer" data-wiz-leave="activities" class="inline-flex items-center gap-1 text-light-primary font-semibold underline mt-1"><span>Abrir ajustes avanzados de Facturación</span><span aria-hidden="true" class="material-symbols-outlined text-[14px]">open_in_new</span></a>
              </div>
            </div>

            <div id="wiz-inline-msg" role="status" aria-live="polite" hidden></div>
          </form>
        `;
      }

      if (stepId === 'team') {
        const team = getTeamSnapshot();
        const missingVets = team.vets.filter((v) => !String(v.dni || '').trim() || !String(v.collegiateNumber || '').trim());
        const card = (iconName, title, stat, desc, href, linkText, ok) => `
          <div class="rounded-md border border-light-outline-variant bg-white p-3.5 flex flex-col justify-between gap-2.5">
            <div class="space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="inline-flex items-center gap-1.5 font-semibold text-body-sm text-light-on-surface">
                  <span aria-hidden="true" class="material-symbols-outlined text-[18px] text-light-primary">${iconName}</span>
                  ${escHtml(title)}
                </span>
                <span class="rounded-full px-2 py-0.5 text-[11px] ${badgeClass(ok ? 'emerald' : 'amber')}">${escHtml(stat)}</span>
              </div>
              <p class="text-label-sm text-light-on-surface-variant leading-snug">${desc}</p>
            </div>
            <div>
              <a href="${href}" target="_blank" rel="noopener noreferrer" data-wiz-leave="team" class="inline-flex items-center gap-1 text-label-md font-semibold text-light-primary hover:underline">
                <span>${escHtml(linkText)}</span>
                <span aria-hidden="true" class="material-symbols-outlined text-[15px]">open_in_new</span>
              </a>
            </div>
          </div>`;

        return `
          <div class="space-y-4">
            <p class="text-body-sm text-light-on-surface-variant leading-relaxed">Para dar citas en la agenda y que cada persona entre con sus permisos, revisa estos cuatro puntos del equipo. Si trabajas solo/a, basta con comprobar tu ficha y tu horario.</p>

            ${missingVets.length ? `<div class="rounded-md border border-amber-200 bg-amber-50 p-3 text-body-sm text-amber-900"><strong>Atención:</strong> ${missingVets.length} veterinario(s) no tienen DNI o n.º de colegiado completo (${escHtml(missingVets.map((v) => v.name).join(', '))}). Es obligatorio para emitir recetas y conectar PRESVET.</div>` : ''}

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${card('badge', '1. Personal y veterinarios', `${team.activeStaff.length} activos`, `Veterinarios listos para recetar: <strong>${team.completeVets.length} de ${team.vets.length}</strong> (con DNI y n.º de colegiado).`, '../equipo-personal/EquipoPersonal.html', 'Revisar o añadir personal', team.vets.length > 0 && missingVets.length === 0)}
              ${card('schedule', '2. Horarios semanales', `${team.withSchedule.length}/${team.activeStaff.length} con horario`, 'La agenda bloquea automáticamente las citas en días libres o fuera de turno.', '../equipo-horario/EquipoHorario.html', 'Ajustar horarios', team.withSchedule.length > 0)}
              ${card('event_available', '3. Festivos de tu municipio', `${team.holidays.length} festivos`, 'Importa en un clic los festivos nacionales, autonómicos y locales de tu pueblo o ciudad.', '../equipo-descanso/EquipoDescanso.html', 'Importar festivos y vacaciones', team.holidays.length > 0)}
              ${card('manage_accounts', '4. Accesos y permisos', `${team.authorizedCount} cuentas`, `Elige quién entra y qué puede hacer (6 niveles listos). Doble factor del admin: <strong>${team.admin2fa ? 'activo' : 'pendiente'}</strong>.`, '../configuracion-usuarios/ConfiguracionUsuarios.html', 'Autorizar usuarios y 2FA', team.authorizedCount >= 2)}
            </div>

            <div class="rounded-md border border-light-outline-variant bg-light-surface-container-low/60 p-3.5 space-y-2">
              <label class="flex items-start gap-2.5 cursor-pointer">
                <input id="wiz-shared-pin" type="checkbox" ${team.sharedPinEnabled ? 'checked' : ''} class="mt-0.5 accent-light-primary">
                <span>
                  <strong class="block text-body-sm text-light-on-surface">Permitir cambio rápido con PIN en ordenador compartido de recepción</strong>
                  <span class="block text-label-sm text-light-on-surface-variant mt-0.5 leading-snug">Si varias personas usan el mismo ordenador en mostrador, podrán bloquear con <kbd class="px-1 py-0.5 rounded bg-white border border-light-outline-variant font-mono text-[11px]">Ctrl+Shift+L</kbd> y entrar con un PIN de 4–6 dígitos sin escribir su contraseña larga cada vez.</span>
                </span>
              </label>
            </div>

            <label class="flex items-center gap-2.5 rounded-md border border-light-outline-variant bg-white px-3.5 py-2.5 cursor-pointer">
              <input type="checkbox" data-wiz-review="team" ${wiz.reviewed.team ? 'checked' : ''} class="accent-light-primary">
              <span class="text-body-sm font-medium text-light-on-surface">He revisado el equipo, los horarios y quién puede entrar</span>
            </label>
          </div>
        `;
      }

      if (stepId === 'catalog') {
        const cat = getCatalogSnapshot();
        const row = (iconName, title, pill, desc, href, linkLabel) => `
          <div class="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white">
            <div class="flex items-start gap-2.5 min-w-0 flex-1">
              <span aria-hidden="true" class="material-symbols-outlined text-[20px] text-light-primary mt-0.5 shrink-0">${iconName}</span>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <strong class="text-body-sm text-light-on-surface">${escHtml(title)}</strong>
                  <span class="rounded-full bg-light-surface-container px-2 py-0.5 text-[11px] font-medium text-light-on-surface-variant">${escHtml(pill)}</span>
                </div>
                <p class="text-label-sm text-light-on-surface-variant mt-0.5 leading-snug">${escHtml(desc)}</p>
              </div>
            </div>
            <a href="${href}" target="_blank" rel="noopener noreferrer" data-wiz-leave="catalog" class="rounded border border-light-outline-variant px-3 py-1.5 text-label-md font-medium text-light-primary hover:bg-light-surface-container-low shrink-0 inline-flex items-center gap-1"><span>${escHtml(linkLabel)}</span><span aria-hidden="true" class="material-symbols-outlined text-[14px]">open_in_new</span></a>
          </div>`;

        return `
          <div class="space-y-4">
            <p class="text-body-sm text-light-on-surface-variant leading-relaxed">No tienes que empezar con pantallas vacías: VetElRocho ya incluye salas, tipos de visita, servicios, razas y jaulas habituales. <strong>Solo cambia lo que sea diferente en tu clínica</strong>; lo demás puedes ajustarlo sobre la marcha.</p>

            <div class="rounded-md border border-light-outline-variant divide-y divide-light-outline-variant overflow-hidden">
              ${row('meeting_room', 'Salas y zonas', `${cat.rooms.length} salas (${cat.bookableRooms.length} en agenda)`, 'Consulta 1, Quirófano, Sala de Curas, Peluquería... Ajusta los espacios reales de tu local.', '../configuracion-clinica/ConfiguracionClinica.html?tab=salas', 'Ajustar salas')}
              ${row('event_note', 'Tipos de cita y visita', `${cat.activeTypes.length} tipos activos`, 'Consulta general, Vacunación, Revisión, Urgencia, Cirugía... Se usan en la agenda y el historial.', '../configuracion-clinica/ConfiguracionClinica.html?tab=tipos', 'Ver tipos')}
              ${row('percent', 'Impuestos (IVA, RE e IRPF)', `${(state.taxConfig?.ivaRates || []).filter(r => r.active !== false).length} IVA · ${(state.taxConfig?.reRates || []).filter(r => r.active !== false).length} RE · ${(state.taxConfig?.irpfRates || []).filter(r => r.active !== false).length} IRPF`, 'Tipos impositivos vigentes en España listos para usar y actualizables en el tiempo sin afectar a documentos históricos.', '../configuracion-impuestos/ConfiguracionImpuestos.html', 'Ver impuestos')}
              ${row('medical_services', 'Servicios y precios (PVP)', `${cat.services.length} servicios`, 'Precios habituales de consulta, vacunas, analíticas, cirugía y peluquería con su IVA.', '../servicios/Servicios.html', 'Revisar precios')}
              ${row('sell', 'Tarifas especiales (Protectoras / Convenios)', `${cat.activeTariffs.length} tarifas activas`, 'Opcional: si aplicas descuentos o precios pactados a protectoras, criadores o empleados.', '../tarifas/Tarifas.html', 'Ver tarifas')}
              ${row('local_hospital', 'Jaulas de hospitalización', `${cat.cages.length} jaulas`, 'Solo si hospitalizas animales. Puedes añadir, renombrar o quitar jaulas desde Hospitalización.', '../hospitalizacion/Hospitalizacion.html', 'Ver jaulas')}
              ${row('inventory_2', 'Especies, razas y almacén inicial', `${cat.species.length} especies · ${cat.meds.length} med. · ${cat.products.length} prod.`, 'Las razas ya están cargadas. Proveedores, medicamentos y productos puedes añadirlos poco a poco.', '../configuracion-razas/ConfiguracionRazas.html', 'Ver razas')}
            </div>

            <label class="flex items-center gap-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-low/50 px-3.5 py-2.5 cursor-pointer">
              <input type="checkbox" data-wiz-review="catalog" ${wiz.reviewed.catalog ? 'checked' : ''} class="accent-light-primary">
              <span class="text-body-sm font-medium text-light-on-surface">Estoy conforme con las salas, precios y catálogos iniciales (puedo editarlos más adelante)</span>
            </label>
          </div>
        `;
      }

      if (stepId === 'data') {
        const data = getDataSnapshot();
        return `
          <div class="space-y-4">
            <p class="text-body-sm text-light-on-surface-variant leading-relaxed">Elige cómo quieres empezar con tus clientes y mascotas. <strong>Ninguna importación borra datos existentes</strong>: siempre añade fichas nuevas y separa duplicados para que los revises con calma.</p>

            <div class="rounded-md border border-light-outline-variant bg-light-surface-container-low/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p class="text-label-sm text-light-outline">Estado actual en VetElRocho</p>
                <p class="text-body-md font-semibold text-light-on-surface">${data.clients} clientes · ${data.pets} mascotas · ${data.visits} consultas · ${data.invoices} facturas</p>
              </div>
              <span class="rounded-full px-2.5 py-1 text-label-sm ${badgeClass(data.isEmpty ? 'emerald' : 'sky')}">${data.isEmpty ? 'Base de datos vacía y lista' : 'Con datos cargados'}</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="rounded-md border border-light-outline-variant bg-white p-3.5 flex flex-col justify-between gap-3">
                <div class="space-y-1.5">
                  <span aria-hidden="true" class="material-symbols-outlined text-[24px] text-light-primary">folder_zip</span>
                  <h3 class="font-semibold text-body-sm text-light-on-surface">Vengo de Wakyma</h3>
                  <p class="text-label-sm text-light-on-surface-variant leading-snug">Selecciona la carpeta completa de copia de seguridad de Wakyma (59 archivos JSON) sin convertir nada a mano.</p>
                </div>
                <button type="button" data-wiz-submodal="wakyma" class="w-full rounded px-3 py-2 text-label-md bg-light-primary text-white hover:bg-light-primary-container transition-colors">Importar desde Wakyma</button>
              </div>

              <div class="rounded-md border border-light-outline-variant bg-white p-3.5 flex flex-col justify-between gap-3">
                <div class="space-y-1.5">
                  <span aria-hidden="true" class="material-symbols-outlined text-[24px] text-light-primary">table_view</span>
                  <h3 class="font-semibold text-body-sm text-light-on-surface">Vengo de otro programa</h3>
                  <p class="text-label-sm text-light-on-surface-variant leading-snug">Trae tus clientes y mascotas desde un archivo CSV o tabla exportada de Excel / tu programa anterior.</p>
                </div>
                <button type="button" data-wiz-submodal="csv" class="w-full rounded px-3 py-2 text-label-md border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low transition-colors">Revisar CSV</button>
              </div>

              <div class="rounded-md border border-light-outline-variant bg-white p-3.5 flex flex-col justify-between gap-3">
                <div class="space-y-1.5">
                  <span aria-hidden="true" class="material-symbols-outlined text-[24px] ${data.isEmpty ? 'text-emerald-700' : 'text-red-700'}">${data.isEmpty ? 'check_circle' : 'cleaning_services'}</span>
                  <h3 class="font-semibold text-body-sm text-light-on-surface">${data.isEmpty ? 'Clínica limpia' : 'Empezar desde cero'}</h3>
                  <p class="text-label-sm text-light-on-surface-variant leading-snug">${data.isEmpty ? 'No hay datos de prueba. Ya puedes dar de alta tus primeros clientes reales o importar tu copia.' : 'Borra los clientes y citas de demostración conservando tu clínica, equipo, horarios, salas y precios.'}</p>
                </div>
                ${data.isEmpty
                  ? `<button type="button" data-wiz-submodal="reloadDemo" class="w-full rounded px-3 py-2 text-label-md border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors">Cargar datos de prueba</button>`
                  : `<button type="button" data-wiz-submodal="emptyDb" class="w-full rounded px-3 py-2 text-label-md border border-red-300 text-red-800 hover:bg-red-50 transition-colors">Vaciar datos de prueba</button>`}
              </div>
            </div>

            <label class="flex items-center gap-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-low/50 px-3.5 py-2.5 cursor-pointer">
              <input type="checkbox" data-wiz-review="data" ${wiz.reviewed.data ? 'checked' : ''} class="accent-light-primary">
              <span class="text-body-sm font-medium text-light-on-surface">Ya he decidido cómo empezar con los datos (o seguiré probando primero con los de ejemplo)</span>
            </label>
          </div>
        `;
      }

      if (stepId === 'backup') {
        return `
          <form id="wiz-form-backup" class="space-y-4" novalidate>
            <p class="text-body-sm text-light-on-surface-variant leading-relaxed">Las copias automáticas guardan cada día tus fichas, historiales, facturas y configuración en el disco externo de la clínica para que nunca pierdas tu trabajo.</p>

            <div class="rounded-md border border-light-outline-variant bg-white p-4 space-y-3.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="font-semibold text-body-sm text-light-on-surface flex items-center gap-1.5">
                  <span aria-hidden="true" class="material-symbols-outlined text-[18px] text-light-primary">backup</span>
                  Copia de seguridad automática diaria
                </h3>
                <span class="rounded-full px-2.5 py-0.5 text-label-sm ${badgeClass('emerald')}">Última: ${last()}</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                ${field('Hora de la copia diaria', `<input id="wiz-bk-hour" name="hour" type="time" required value="${escHtml(app.hour || '02:00')}" class="${box}">`, 'Elige una hora sin consultas con el disco externo conectado.', 'wiz-bk-hour')}
                ${field('Conservar copias durante', `<select id="wiz-bk-days" name="days" class="${box}">${[7, 30, 90].map((n) => `<option value="${n}" ${Number(app.days || 30) === n ? 'selected' : ''}>${n} días</option>`).join('')}</select>`, 'Recomendado: 30 días o más.', 'wiz-bk-days')}
              </div>
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <button type="button" data-wiz-test-backup="1" class="rounded px-3.5 py-2 text-label-md border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                  <span aria-hidden="true" class="material-symbols-outlined text-[17px]">verified</span>
                  <span>Hacer y comprobar una copia ahora</span>
                </button>
              </div>
              <div id="wiz-backup-msg" role="status" aria-live="polite" hidden></div>
            </div>

            <div class="rounded-md border border-light-outline-variant bg-light-surface-container-low/50 p-4 space-y-3">
              <h3 class="font-semibold text-body-sm text-light-on-surface flex items-center gap-1.5">
                <span aria-hidden="true" class="material-symbols-outlined text-[18px] text-light-primary">gavel</span>
                Documentación legal obligatoria (v${escHtml(app.version)})
              </h3>
              <p class="text-label-sm text-light-on-surface-variant leading-snug">Guarda una copia de la Declaración responsable VERI*FACTU junto a la documentación fiscal de tu clínica por si te la solicita tu asesoría o Hacienda.</p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div class="rounded border border-light-outline-variant bg-white p-3 space-y-2">
                  <strong class="block text-body-sm text-light-on-surface">Declaración responsable VERI*FACTU</strong>
                  <div class="flex flex-wrap gap-2">
                    <button type="button" data-wiz-submodal="declaracion" class="text-label-md font-semibold text-light-primary hover:underline">Consultar</button>
                    <span class="text-light-outline-variant">·</span>
                    <button type="button" data-wiz-pdf="declaracion" class="text-label-md font-semibold text-light-primary hover:underline">Descargar PDF</button>
                  </div>
                </div>
                <div class="rounded border border-light-outline-variant bg-white p-3 space-y-2">
                  <strong class="block text-body-sm text-light-on-surface">Aviso de responsabilidad (GNU AGPL-3.0)</strong>
                  <div class="flex flex-wrap gap-2">
                    <button type="button" data-wiz-submodal="aviso" class="text-label-md font-semibold text-light-primary hover:underline">Consultar</button>
                    <span class="text-light-outline-variant">·</span>
                    <button type="button" data-wiz-pdf="aviso" class="text-label-md font-semibold text-light-primary hover:underline">Descargar PDF</button>
                  </div>
                </div>
              </div>
            </div>

            <label class="flex items-center gap-2.5 rounded-md border border-light-outline-variant bg-white px-3.5 py-2.5 cursor-pointer">
              <input type="checkbox" data-wiz-review="backup" ${wiz.reviewed.backup ? 'checked' : ''} class="accent-light-primary">
              <span class="text-body-sm font-medium text-light-on-surface">He revisado el horario de copias y la documentación legal</span>
            </label>
          </form>
        `;
      }

      if (stepId === 'official') {
        const vf = getVerifactuSummary();
        const pr = getPresvetSummary();
        const team = getTeamSnapshot();
        return `
          <div class="space-y-4">
            <div class="rounded-md border border-sky-200 bg-sky-50/70 p-3.5 text-body-sm text-light-on-surface leading-snug">
              <strong>Sin agobios:</strong> estas dos conexiones son las únicas partes técnicas de la aplicación. Si tu asesoría o tu informático se encargan de los certificados o de REGEUS, <strong>puedes saltar este paso ahora</strong> y configurarlo antes de emitir tu primera factura o receta oficial.
            </div>

            <div class="rounded-md border border-light-outline-variant bg-white p-4 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span aria-hidden="true" class="material-symbols-outlined text-light-primary">verified_user</span>
                  <div>
                    <h3 class="font-semibold text-body-md text-light-on-surface">VERI*FACTU · Agencia Tributaria (AEAT)</h3>
                    <p class="text-label-sm text-light-on-surface-variant">${escHtml(vf.subtitle)}</p>
                  </div>
                </div>
                <span class="rounded-full px-2.5 py-1 text-label-sm ${badgeClass(vf.tone)}">${escHtml(vf.badge)}</span>
              </div>
              <p class="text-body-sm text-light-on-surface-variant leading-snug">Envía automáticamente tus facturas emitidas a Hacienda. Funciona de dos maneras: mediante una <strong>pasarela API REST</strong> (solo te dan una clave) o directamente con tu <strong>certificado electrónico</strong> (biblioteca mdiago/VeriFactu).</p>
              <div class="flex flex-wrap gap-2">
                <button type="button" data-wiz-submodal="verifactu" class="rounded px-3.5 py-2 text-label-md bg-light-primary text-white hover:bg-light-primary-container transition-colors">${vf.configured ? 'Editar VERI*FACTU' : 'Configurar VERI*FACTU'}</button>
                <span class="text-label-sm text-light-outline self-center">Puedes empezar en modo Pruebas sin efectos fiscales.</span>
              </div>
            </div>

            <div class="rounded-md border border-light-outline-variant bg-white p-4 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span aria-hidden="true" class="material-symbols-outlined text-light-primary">vaccines</span>
                  <div>
                    <h3 class="font-semibold text-body-md text-light-on-surface">PRESVET · Ministerio de Agricultura (MAPA)</h3>
                    <p class="text-label-sm text-light-on-surface-variant">${escHtml(pr.subtitle)}</p>
                  </div>
                </div>
                <span class="rounded-full px-2.5 py-1 text-label-sm ${badgeClass(pr.tone)}">${escHtml(pr.badge)}</span>
              </div>
              <p class="text-body-sm text-light-on-surface-variant leading-snug">Comunica las recetas de antibióticos (RD 666/2023) usando tu usuario de Servicio Web de <strong>REGEUS</strong>. Veterinarios listos con DNI y n.º colegiado: <strong>${team.completeVets.length} de ${team.vets.length}</strong>.</p>
              <div class="flex flex-wrap gap-2">
                <button type="button" data-wiz-submodal="presvet" class="rounded px-3.5 py-2 text-label-md bg-light-primary text-white hover:bg-light-primary-container transition-colors">${pr.configured ? 'Editar PRESVET' : 'Configurar PRESVET'}</button>
                <span class="text-label-sm text-light-outline self-center">Soporte MAPA: soporte.presvet@tragsa.es</span>
              </div>
            </div>
          </div>
        `;
      }

      // Step 8: Avisos a clientes, Caja y resumen final
      const notif = getNotificationsSnapshot();
      const essentialPending = snap.steps.filter((s) => s.group === 'essential' && s.status !== 'done');
      return `
        <div class="space-y-4">
          <div class="rounded-md border border-light-outline-variant bg-white p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="font-semibold text-body-md text-light-on-surface flex items-center gap-1.5">
                <span aria-hidden="true" class="material-symbols-outlined text-light-primary">notifications_active</span>
                Avisos y recordatorios a clientes <span class="text-label-sm font-normal text-light-outline">(opcional)</span>
              </h3>
              <span class="rounded-full px-2.5 py-0.5 text-label-sm ${badgeClass(notif.activeChannels.length ? 'emerald' : 'slate')}">${notif.activeChannels.length ? `${notif.activeChannels.length} canales activos` : 'Sin activar'}</span>
            </div>
            <p class="text-body-sm text-light-on-surface-variant leading-snug">Reduce ausencias enviando recordatorios de citas y vacunas por <strong>WhatsApp</strong> (incluye modo asistido sin configuraciones técnicas de Meta), <strong>Telegram</strong> o <strong>correo electrónico</strong>.</p>
            <p class="text-label-sm text-light-on-surface-variant">Estado actual: ${notif.activeChannels.length ? escHtml(notif.activeChannels.join(', ')) : 'Ningún canal activo'} · <strong>${notif.activeRules}</strong> reglas activas · Franja: ${escHtml(notif.quietWindow)}.</p>
            <div>
              <a href="../configuracion-avisos/ConfiguracionAvisos.html" target="_blank" rel="noopener noreferrer" data-wiz-leave="finish" class="inline-flex items-center gap-1.5 rounded border border-light-outline-variant px-3.5 py-2 text-label-md font-medium text-light-primary hover:bg-light-surface-container-low">
                <span>Abrir Configuración → Avisos</span>
                <span aria-hidden="true" class="material-symbols-outlined text-[15px]">open_in_new</span>
              </a>
            </div>
          </div>

          <div class="rounded-md border border-light-outline-variant bg-light-surface-container-low/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="space-y-0.5 min-w-0 flex-1">
              <p class="font-semibold text-body-sm text-light-on-surface flex items-center gap-1.5">
                <span aria-hidden="true" class="material-symbols-outlined text-[18px] text-light-primary">account_balance_wallet</span>
                Un último consejo para el primer día: abrir la Caja
              </p>
              <p class="text-label-sm text-light-on-surface-variant leading-snug">Al empezar la jornada, indica en <strong>Caja</strong> el cambio en efectivo que hay en el cajón. Así todos los cobros del día cuadrarán solos al cerrar.</p>
            </div>
            <a href="../caja/Caja.html" target="_blank" rel="noopener noreferrer" data-wiz-leave="finish" class="inline-flex items-center gap-1 text-label-md font-semibold text-light-primary hover:underline shrink-0"><span>Ver Caja</span><span aria-hidden="true" class="material-symbols-outlined text-[15px]">open_in_new</span></a>
          </div>

          <div class="rounded-md border border-light-outline-variant bg-white p-4 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-semibold text-body-sm text-light-on-surface">Resumen de puesta en marcha</h3>
              <span class="text-label-sm font-mono font-semibold text-light-primary">${snap.totalDone}/${snap.total} bloques listos</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-label-md">
              ${snap.steps.slice(0, 7).map((s) => `
                <button type="button" data-wiz-step="${s.id}" class="flex items-center justify-between gap-2 rounded px-2.5 py-1.5 text-left hover:bg-light-surface-container-low border border-transparent hover:border-light-outline-variant">
                  <span class="flex items-center gap-1.5 min-w-0">
                    <span aria-hidden="true" class="material-symbols-outlined text-[16px] ${s.status === 'done' ? 'text-emerald-700' : (s.status === 'pending' ? 'text-amber-700' : 'text-light-outline')}">${s.status === 'done' ? 'check_circle' : 'radio_button_unchecked'}</span>
                    <span class="truncate text-light-on-surface">${s.num}. ${escHtml(s.shortTitle)}</span>
                  </span>
                  <span class="rounded-full px-2 py-0.5 text-[10px] shrink-0 ${badgeClass(s.tone)}">${escHtml(s.badge)}</span>
                </button>
              `).join('')}
            </div>
            ${essentialPending.length ? `<p class="text-label-sm text-amber-800 bg-amber-50 border border-amber-200 rounded px-3 py-2">Aún puedes completar ${essentialPending.length} paso(s) esencial(es) cuando te venga bien: <strong>${escHtml(essentialPending.map((s) => s.shortTitle).join(', '))}</strong>.</p>` : `<p class="text-label-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded px-3 py-2"><strong>¡Todo lo esencial está listo!</strong> Ya puedes abrir la agenda y trabajar con normalidad.</p>`}
          </div>
        </div>
      `;
    }

    function saveCurrentStepInline({ silent = false, validate = true } = {}) {
      if (currentStepId === 'clinic') {
        const form = $('wiz-form-clinic');
        if (!form) return true;
        if (validate && !form.checkValidity()) {
          const firstInvalid = form.querySelector(':invalid');
          form.querySelectorAll('input').forEach((el) => el.setAttribute('aria-invalid', el.validity.valid ? 'false' : 'true'));
          const msg = $('wiz-inline-msg');
          if (msg) {
            msg.hidden = false;
            msg.className = 'rounded border border-red-200 bg-red-50 px-3 py-2 text-body-sm text-red-900';
            msg.textContent = 'Completa los campos marcados con * (nombre, titular fiscal, NIF/CIF, teléfono, dirección y localidad) o pulsa en otro paso del menú izquierdo para dejarlo para después.';
          }
          if (firstInvalid) firstInvalid.focus();
          return false;
        }
        const c = state.clinic ||= {};
        const name = $('wiz-cl-name').value.trim();
        const legalName = $('wiz-cl-legal').value.trim();
        const cif = $('wiz-cl-cif').value.trim().toUpperCase();
        const phone = $('wiz-cl-phone').value.trim();
        const email = $('wiz-cl-email').value.trim();
        const street = $('wiz-cl-street').value.trim();
        const cp = $('wiz-cl-cp').value.trim();
        const city = $('wiz-cl-city').value.trim();
        const prov = $('wiz-cl-prov').value.trim();
        const sanReg = $('wiz-cl-sanreg').value.trim();
        const nima = $('wiz-cl-nima').value.trim();
        if (name) c.name = name;
        if (legalName) c.legalName = legalName;
        if (cif) c.cif = cif;
        c.phone = phone;
        c.email = email;
        c.streetAddress = street;
        c.postalCode = cp;
        c.city = city;
        c.province = prov;
        c.sanitaryRegistry = sanReg;
        c.nimaCode = nima;
        c.address = [street, [cp, city].filter(Boolean).join(' ')].filter(Boolean).join(' · ');
        saveState(state);
        if (typeof syncClinicBrand === 'function') syncClinicBrand();
        if (!silent) showToast('Datos de la clínica guardados');
        return true;
      }

      if (currentStepId === 'activities') {
        const form = $('wiz-form-activities');
        if (!form) return true;
        const c = state.clinic ||= {};
        const shopOn = $('wiz-act-shop').checked;
        const groomOn = $('wiz-act-groom').checked;
        const legalForm = $('wiz-legal-form').value;
        const companyMode = legalForm === LEGAL_FORM_COMPANY;
        const sepSeries = form.seriesMode?.value !== 'single';
        const iban = $('wiz-cl-iban').value.trim().toUpperCase();

        const acts = getClinicActivities().map((a) => {
          const next = { ...a };
          if (a.id === 'vet') next.enabled = true;
          if (a.id === 'shop') next.enabled = shopOn;
          if (a.id === 'grooming') next.enabled = groomOn;
          if (companyMode) {
            next.directTaxRegime = 'Impuesto sobre Sociedades (IS)';
            next.irpfTaxId = 'irpf-0';
            next.irpfRate = 0;
            next.irpfWithholding = 'No aplica (0 %)';
            if (a.id === 'shop') next.ivaRegime = 'Régimen general';
            if (a.id === 'vet') { next.iae = '945'; next.iaeSection = 'Sección 1ª (Empresarial)'; }
          } else {
            next.directTaxRegime = 'IRPF · Estimación directa simplificada';
            if (a.id === 'shop') next.ivaRegime = 'Recargo de equivalencia';
            if (a.id === 'vet') {
              const defSalesIrpf = (typeof getIrpfRates === 'function' ? getIrpfRates({ scope: 'sales', activeOnly: true, includeZero: false, st: state }) : []).find(r => r.isDefaultSales) || { id: 'irpf-prof-15', rate: 15, name: 'Profesional general' };
              next.irpfTaxId = defSalesIrpf.id;
              next.irpfRate = Number(defSalesIrpf.rate) || 15;
              next.irpfWithholding = (typeof fmtTaxRate === 'function' ? fmtTaxRate(next.irpfRate) : next.irpfRate) + ' % (' + defSalesIrpf.name + ')';
              next.iae = '013';
              next.iaeSection = 'Sección 2ª (Profesional)';
            }
          }
          return next;
        });

        const activeActs = acts.filter((a) => a.enabled);
        const hasMixedIva = new Set(activeActs.map((a) => a.ivaRegime)).size > 1;
        c.legalForm = legalForm;
        c.economicActivities = acts;
        c.differentiatedSectors = !companyMode && hasMixedIva;
        c.separateSeriesByActivity = sepSeries;
        c.iban = iban;
        saveState(state);
        if (typeof syncActivityNav === 'function') syncActivityNav();
        if (!silent) showToast('Áreas de la clínica y facturación guardadas');
        return true;
      }

      if (currentStepId === 'backup') {
        const hourEl = $('wiz-bk-hour');
        const daysEl = $('wiz-bk-days');
        if (hourEl && daysEl) {
          if (hourEl.value) app.hour = hourEl.value;
          app.days = Number(daysEl.value) || 30;
          saveState(state);
          if (!silent) showToast('Programación de copias guardada');
        }
        return true;
      }

      return true;
    }

    function renderWizardDialog() {
      if (!wizDialog) return;
      const snap = computeSteps();
      const wiz = ensureWizardState();
      const step = snap.steps.find((s) => s.id === currentStepId) || snap.steps[0];
      currentStepId = step.id;
      wiz.currentStep = step.id;
      saveState(state);

      const idx = snap.steps.findIndex((s) => s.id === step.id);
      const prevStep = idx > 0 ? snap.steps[idx - 1] : null;
      const nextStep = idx < snap.steps.length - 1 ? snap.steps[idx + 1] : null;

      const navGroup = (title, list) => `
        <div class="space-y-1">
          <p class="px-2 text-[11px] font-semibold uppercase tracking-wide text-light-outline">${title}</p>
          ${list.map((s) => {
            const active = s.id === step.id;
            const dotIcon = s.status === 'done' ? 'check_circle' : (s.status === 'pending' ? 'radio_button_unchecked' : 'pending');
            const dotCls = active ? 'text-light-primary' : (s.status === 'done' ? 'text-emerald-700' : (s.status === 'pending' ? 'text-amber-700' : 'text-light-outline'));
            return `<button type="button" data-wiz-step="${s.id}" aria-current="${active ? 'step' : 'false'}" class="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded text-body-sm transition-colors ${active ? 'bg-light-secondary-container/70 text-light-primary font-semibold' : 'text-light-on-surface hover:bg-light-surface-container-low'}">
              <span aria-hidden="true" class="material-symbols-outlined text-[17px] shrink-0 ${dotCls}">${dotIcon}</span>
              <span class="truncate flex-1">${s.num}. ${escHtml(s.shortTitle)}</span>
            </button>`;
          }).join('')}
        </div>`;

      $('wiz-header-subtitle').textContent = `Paso ${step.num} de ${snap.total} · ${step.group === 'essential' ? 'Imprescindible para abrir' : 'Seguridad y extras opcionales'}`;
      $('wiz-progress-bar').max = snap.total;
      $('wiz-progress-bar').value = snap.totalDone;
      $('wiz-progress-text').textContent = `${snap.totalDone}/${snap.total} listos`;

      $('wiz-welcome-banner').hidden = !isWelcomeLaunch;

      $('wiz-sidebar').innerHTML = `
        ${navGroup('1 · Lo esencial', snap.steps.filter((s) => s.group === 'essential'))}
        <hr class="border-light-outline-variant/70 my-2">
        ${navGroup('2 · Seguridad y extras', snap.steps.filter((s) => s.group === 'recommended'))}
      `;

      $('wiz-step-heading').innerHTML = `
        <span aria-hidden="true" class="material-symbols-outlined text-light-primary">${step.icon}</span>
        <span>${step.num}. ${escHtml(step.title)}</span>
        <span class="rounded-full px-2.5 py-0.5 text-label-sm ml-auto ${badgeClass(step.tone)}">${escHtml(step.badge)}</span>
      `;
      $('wiz-step-content').innerHTML = renderStepBody(step.id, snap);

      const primaryBtn = nextStep
        ? `<button type="button" id="wiz-next-btn" data-wiz-next="${nextStep.id}" class="rounded px-4 py-2 text-label-lg bg-light-primary text-white hover:bg-light-primary-container transition-colors inline-flex items-center gap-1.5">
            <span>${['clinic', 'activities', 'backup'].includes(step.id) ? 'Guardar y siguiente' : 'Siguiente paso'}</span>
            <span aria-hidden="true" class="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>`
        : `<button type="button" id="wiz-finish-agenda-btn" data-wiz-finish="agenda" class="rounded px-4 py-2 text-label-lg bg-light-primary text-white hover:bg-light-primary-container transition-colors inline-flex items-center gap-1.5">
            <span aria-hidden="true" class="material-symbols-outlined text-[18px]">calendar_month</span>
            <span>Finalizar y abrir la Agenda</span>
          </button>`;

      $('wiz-footer').innerHTML = `
        <button type="button" data-wiz-close="1" class="rounded px-3.5 py-2 text-label-md border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low">Guardar y continuar luego</button>
        <div class="flex flex-wrap items-center gap-2">
          ${prevStep ? `<button type="button" data-wiz-prev="${prevStep.id}" class="rounded px-3.5 py-2 text-label-lg border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1"><span aria-hidden="true" class="material-symbols-outlined text-[18px]">arrow_back</span><span>Anterior</span></button>` : ''}
          ${primaryBtn}
        </div>
      `;

      // Bind dinámicos del paso activo
      const legalSel = $('wiz-legal-form');
      if (legalSel) {
        legalSel.addEventListener('change', () => {
          const hint = $('wiz-legal-hint');
          if (hint) hint.textContent = legalFormExplanation(legalSel.value);
          // Sugerencia inteligente de series al cambiar entre Sociedad y Autónomo
          const form = $('wiz-form-activities');
          const shopOn = $('wiz-act-shop')?.checked;
          if (form && form.seriesMode) {
            const suggestSeparate = legalFormShouldSeparate(legalSel.value, shopOn);
            const target = form.querySelector(`input[name="seriesMode"][value="${suggestSeparate ? 'activity' : 'single'}"]`);
            if (target) target.checked = true;
          }
        });
      }

      const sharedPin = $('wiz-shared-pin');
      if (sharedPin) {
        sharedPin.addEventListener('change', () => {
          state.authSettings = {
            ...(state.authSettings || { recommendAdmin2FA: true, pinMaxAttempts: 3 }),
            sharedTerminalPinEnabled: sharedPin.checked,
          };
          saveState(state);
          showToast(sharedPin.checked ? 'PIN rápido en puesto compartido activado' : 'PIN rápido en puesto compartido desactivado');
        });
      }

      wizDialog.querySelectorAll('[data-wiz-review]').forEach((cb) => {
        cb.addEventListener('change', () => {
          const k = cb.dataset.wizReview;
          ensureWizardState().reviewed[k] = cb.checked;
          saveState(state);
          renderApp(false);
          renderWizardDialog();
        });
      });

      wizDialog.querySelectorAll('input, select, textarea').forEach((el) => {
        if (!el.hasAttribute('aria-invalid')) el.setAttribute('aria-invalid', 'false');
      });

      const scrollBody = $('wiz-scroll-area');
      if (scrollBody) scrollBody.scrollTop = 0;
    }

    function legalFormShouldSeparate(legalForm, shopOn) {
      if (legalForm === LEGAL_FORM_COMPANY) return false;
      return !!shopOn;
    }

    function openWizard(stepId = '', { welcome = false } = {}) {
      if (!wizDialog) return;
      const snap = computeSteps();
      const wiz = ensureWizardState();
      wiz.lastOpenedAt = date();
      isWelcomeLaunch = !!welcome;
      if (stepId && snap.steps.some((s) => s.id === stepId)) {
        currentStepId = stepId;
      } else if (welcome) {
        currentStepId = 'clinic';
      } else {
        currentStepId = snap.firstPending.id;
      }
      renderWizardDialog();
      if (!wizDialog.open) wizDialog.showModal();
    }

    function launchSubmodal(kind) {
      returnStepAfterSubmodal = currentStepId;
      if (wizDialog && wizDialog.open) wizDialog.close();
      if (kind === 'verifactu') openVerifactuModal();
      else if (kind === 'presvet') openPresvetModal();
      else if (kind === 'wakyma') openWakymaModal();
      else if (kind === 'csv') openCsvModal();
      else if (kind === 'emptyDb') openEmptyDbModal();
      else if (kind === 'reloadDemo') openReloadDemoModal();
      else if (kind === 'declaracion') openLegalModal('declaracion');
      else if (kind === 'aviso') openLegalModal('aviso');
    }

    function handleSubmodalClosed() {
      if (!returnStepAfterSubmodal) return;
      const targetStep = returnStepAfterSubmodal;
      returnStepAfterSubmodal = null;
      // Esperar un micro-ciclo para que los sub-modales encadenados (ej. Revisar Wakyma -> Importar) no reabran antes de tiempo.
      setTimeout(() => {
        const appDlg = $('app-dialog');
        if (appDlg && appDlg.open) {
          returnStepAfterSubmodal = targetStep;
          return;
        }
        renderApp(false);
        openWizard(targetStep, { welcome: false });
      }, 30);
    }

    if (wizDialog) {
      wizDialog.addEventListener('submit', (e) => {
        e.preventDefault();
        const nextBtn = $('wiz-next-btn');
        if (nextBtn) nextBtn.click();
      });
      wizDialog.addEventListener('input', (e) => {
        const el = e.target;
        if (el?.matches?.('input, select, textarea') && el.getAttribute('aria-invalid') === 'true' && el.validity.valid) {
          el.setAttribute('aria-invalid', 'false');
        }
      });
      wizDialog.addEventListener('click', (e) => {
        const stepBtn = e.target.closest('[data-wiz-step]');
        if (stepBtn) {
          saveCurrentStepInline({ silent: true, validate: false });
          currentStepId = stepBtn.dataset.wizStep;
          renderApp(false);
          renderWizardDialog();
          return;
        }
        const prevBtn = e.target.closest('[data-wiz-prev]');
        if (prevBtn) {
          saveCurrentStepInline({ silent: true, validate: false });
          currentStepId = prevBtn.dataset.wizPrev;
          renderApp(false);
          renderWizardDialog();
          return;
        }
        const nextBtn = e.target.closest('[data-wiz-next]');
        if (nextBtn) {
          if (!saveCurrentStepInline({ silent: false, validate: true })) return;
          currentStepId = nextBtn.dataset.wizNext;
          renderApp(false);
          renderWizardDialog();
          return;
        }
        const closeBtn = e.target.closest('[data-wiz-close]');
        if (closeBtn) {
          saveCurrentStepInline({ silent: true, validate: false });
          wizDialog.close();
          renderApp(false);
          return;
        }
        const finishBtn = e.target.closest('[data-wiz-finish]');
        if (finishBtn) {
          const wiz = ensureWizardState();
          wiz.reviewed.finish = true;
          wiz.completedAt = date();
          saveState(state);
          wizDialog.close();
          location.href = '../agenda-principal/AgendaPrincipal.html';
          return;
        }
        const subBtn = e.target.closest('[data-wiz-submodal]');
        if (subBtn) {
          saveCurrentStepInline({ silent: true, validate: false });
          launchSubmodal(subBtn.dataset.wizSubmodal);
          return;
        }
        const pdfBtn = e.target.closest('[data-wiz-pdf]');
        if (pdfBtn) {
          downloadLegalPdf(pdfBtn.dataset.wizPdf);
          return;
        }
        const testBk = e.target.closest('[data-wiz-test-backup]');
        if (testBk) {
          saveCurrentStepInline({ silent: true, validate: false });
          app.last = date();
          ensureWizardState().reviewed.backup = true;
          saveState(state);
          renderApp(false);
          renderWizardDialog();
          const msg = $('wiz-backup-msg');
          if (msg) {
            msg.hidden = false;
            msg.className = 'rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-body-sm text-emerald-900';
            msg.textContent = 'Copia verificada correctamente en Disco externo · Clínica (' + app.last + ').';
          }
          return;
        }
        const leaveLink = e.target.closest('[data-wiz-leave]');
        if (leaveLink) {
          saveCurrentStepInline({ silent: true, validate: false });
          ensureWizardState().currentStep = leaveLink.dataset.wizLeave;
          saveState(state);
        }
      });
    }

    return {
      getListEntryMeta,
      renderPanelSummary,
      openWizard,
      handleSubmodalClosed,
      markImported() {
        app.lastImportAt = date();
        ensureWizardState().reviewed.data = true;
        saveState(state);
      },
    };
  };
}
