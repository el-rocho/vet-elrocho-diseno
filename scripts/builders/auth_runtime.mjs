// Shared authentication, session, role templates, and permission runtime for VetElRocho.
// Prototype-only client-side simulation: stores only indicators and permission matrices in localStorage, never real secrets.

export function renderAuthRuntimeJs() {
  return `
      const AUTH_PRINCIPAL_ID = 'principal';
      const AUTH_SESSION_TOKEN_KEY = 'vetelrocho_session_active_v1';

      const AUTH_LEVEL_ORDER = [
        'Administrador',
        'Veterinario',
        'Auxiliar veterinario',
        'Administrativo',
        'Recepción',
        'Peluquero',
      ];

      const AUTH_LEVEL_META = {
        Administrador: {
          short: 'Admin.',
          badgeCls: 'bg-light-primary/12 text-light-primary',
          description: 'Control total de la clínica, finanzas, conexiones oficiales, plantillas de permisos y accesos del equipo.',
          defaultHome: 'agenda',
          lockedTemplate: true,
        },
        Veterinario: {
          short: 'Veterinario',
          badgeCls: 'bg-light-secondary-container text-light-on-secondary-container',
          description: 'Gestión clínica completa: agenda, consultas, historial, hospitalización, lotes, recetas, presupuestos y cobros.',
          defaultHome: 'agenda',
        },
        'Auxiliar veterinario': {
          short: 'Auxiliar',
          badgeCls: 'bg-status-consulting-bg text-status-consulting-fg',
          description: 'Apoyo clínico en agenda, consultas, hospitalización y lotes, además de ventas y control de stock. Sin emisión de recetas.',
          defaultHome: 'agenda',
        },
        Administrativo: {
          short: 'Administ.',
          badgeCls: 'bg-status-waiting-bg text-status-waiting-fg',
          description: 'Facturación completa, caja, gastos, proveedores, equipo, avisos e informes fiscales AEAT. Sin actos clínicos ni recetas.',
          defaultHome: 'agenda',
        },
        'Recepción': {
          short: 'Recepción',
          badgeCls: 'bg-emerald-50 text-emerald-800',
          description: 'Operativa de mostrador: agenda, clientes, mascotas, ventas, peluquería, presupuestos, facturas diarias y arqueo/cierre de caja.',
          defaultHome: 'agenda',
        },
        Peluquero: {
          short: 'Peluquero',
          badgeCls: 'bg-purple-50 text-purple-800',
          description: 'Vista enfocada en peluquería, agenda de citas y tareas, con consulta básica de clientes y mascotas. Sin actos clínicos ni caja.',
          defaultHome: 'peluqueria',
        },
      };

      const AUTH_MODULE_GROUPS = [
        {
          id: 'daily',
          title: 'Operativa diaria',
          items: [
            { key: 'agenda', label: 'Agenda (Citas, Seguimientos y Tareas)', icon: 'calendar_month', href: '../agenda-principal/AgendaPrincipal.html' },
            { key: 'clientes', label: 'Clientes', icon: 'group', href: '../clientes/Clientes.html' },
            { key: 'mascotas', label: 'Mascotas (ficha básica)', icon: 'pets', href: '../mascotas/Mascotas.html' },
            { key: 'hospitalizacion', label: 'Hospitalización', icon: 'local_hospital', href: '../hospitalizacion/Hospitalizacion.html' },
            { key: 'consultas', label: 'Consultas y Consulta / Visita', icon: 'medical_information', href: '../consultas/Consultas.html' },
            { key: 'peluqueria', label: 'Peluquería', icon: 'content_cut', href: '../peluqueria/Peluqueria.html', activityId: 'grooming' },
            { key: 'ventas', label: 'Ventas (Tienda)', icon: 'point_of_sale', href: '../ventas/Ventas.html', activityId: 'shop' },
            { key: 'facturacion', label: 'Facturación y Presupuestos', icon: 'receipt_long', href: '../facturacion/Facturacion.html' },
            { key: 'caja', label: 'Caja', icon: 'account_balance_wallet', href: '../caja/Caja.html' },
          ],
        },
        {
          id: 'management',
          title: 'Más opciones · Gestión y almacén',
          items: [
            { key: 'lote', label: 'Consultas en Lote', icon: 'layers', href: '../operacion-lote/OperacionLote.html' },
            { key: 'informes', label: 'Informes', icon: 'bar_chart', href: '../informes/Informes.html' },
            { key: 'almacen_meds', label: 'Almacén · Medicamentos y Recetas', icon: 'medication', href: '../medicamentos/Medicamentos.html' },
            { key: 'almacen_stock', label: 'Almacén · Productos y Stock', icon: 'inventory', href: '../stock/Stock.html' },
            { key: 'almacen_proveedores', label: 'Almacén · Proveedores', icon: 'local_shipping', href: '../proveedores/Proveedores.html' },
            { key: 'almacen_gastos', label: 'Almacén · Gastos e Inversiones', icon: 'request_quote', href: '../gastos/Gastos.html' },
            { key: 'equipo', label: 'Equipo (Personal, Horario y Descanso)', icon: 'badge', href: '../equipo-personal/EquipoPersonal.html' },
          ],
        },
        {
          id: 'config',
          title: 'Configuración',
          items: [
            { key: 'config_clinica', label: 'Clínica, Impuestos, Servicios, Tarifas y Razas', icon: 'storefront', href: '../configuracion-clinica/ConfiguracionClinica.html' },
            { key: 'config_avisos', label: 'Avisos (canales, reglas y registro)', icon: 'notifications_active', href: '../configuracion-avisos/ConfiguracionAvisos.html' },
            { key: 'config_sistema', label: 'Usuarios y Aplicación (técnico)', icon: 'settings_applications', href: '../configuracion-aplicacion/ConfiguracionAplicacion.html' },
          ],
        },
      ];

      const AUTH_ACTION_CATALOG = [
        { key: 'clinicalWrite', label: 'Editar historial y actos clínicos', help: 'Crear o modificar consultas, diagnósticos, constantes, hospitalización, seguimientos e historial médico.' },
        { key: 'prescribe', label: 'Emitir recetas veterinarias', help: 'Prescribir medicamentos, generar recetas y consultar registros sanitarios RD 666/2023.' },
        { key: 'collectPayments', label: 'Cobrar y registrar pagos', help: 'Usar el modal Cobro y Deudas desde citas, consultas, ventas, peluquería y clientes.' },
        { key: 'applyDiscounts', label: 'Aplicar descuentos manuales', help: 'Aplicar descuentos por línea o globales (%↓) distintos de la tarifa asignada al cliente.' },
        { key: 'issueInvoices', label: 'Emitir facturas diarias', help: 'Convertir borradores en facturas definitivas y emitir documentos ordinarios.' },
        { key: 'rectifyInvoices', label: 'Rectificar y emitir recapitulativas', help: 'Emitir facturas rectificativas y facturación recapitulativa mensual.' },
        { key: 'manageCash', label: 'Arqueo, movimientos y cierre de Caja', help: 'Registrar entradas o salidas manuales de efectivo, realizar arqueos y cerrar la caja diaria.' },
        { key: 'deleteRecords', label: 'Eliminar registros', help: 'Borrar citas, consultas, borradores, clientes, gastos o movimientos.' },
        { key: 'viewFiscalReports', label: 'Ver datos económicos globales y AEAT', help: 'Consultar modelos AEAT, libros fiscales, márgenes y análisis global en Informes.' },
      ];

      const AUTH_ALL_MODULES = AUTH_MODULE_GROUPS.flatMap(g => g.items);

      function buildPermTemplate(enabledModules, enabledActions) {
        const modules = {};
        AUTH_ALL_MODULES.forEach(m => { modules[m.key] = enabledModules === '*' || enabledModules.includes(m.key); });
        const actions = {};
        AUTH_ACTION_CATALOG.forEach(a => { actions[a.key] = enabledActions === '*' || enabledActions.includes(a.key); });
        return { modules, actions };
      }

      const AUTH_DEFAULT_TEMPLATES = {
        Administrador: buildPermTemplate('*', '*'),
        Veterinario: buildPermTemplate(
          ['agenda', 'clientes', 'mascotas', 'hospitalizacion', 'consultas', 'ventas', 'facturacion', 'lote', 'informes', 'almacen_meds', 'almacen_stock'],
          ['clinicalWrite', 'prescribe', 'collectPayments', 'applyDiscounts']
        ),
        'Auxiliar veterinario': buildPermTemplate(
          ['agenda', 'clientes', 'mascotas', 'hospitalizacion', 'consultas', 'ventas', 'lote', 'almacen_meds', 'almacen_stock'],
          ['clinicalWrite']
        ),
        Administrativo: buildPermTemplate(
          ['agenda', 'clientes', 'mascotas', 'peluqueria', 'ventas', 'facturacion', 'caja', 'informes', 'almacen_meds', 'almacen_stock', 'almacen_proveedores', 'almacen_gastos', 'equipo', 'config_avisos'],
          ['collectPayments', 'applyDiscounts', 'issueInvoices', 'rectifyInvoices', 'manageCash', 'viewFiscalReports']
        ),
        'Recepción': buildPermTemplate(
          ['agenda', 'clientes', 'mascotas', 'peluqueria', 'ventas', 'facturacion', 'caja', 'almacen_stock'],
          ['collectPayments', 'issueInvoices', 'manageCash']
        ),
        Peluquero: buildPermTemplate(
          ['agenda', 'clientes', 'mascotas', 'peluqueria'],
          []
        ),
      };

      const AUTH_NAV_PERMISSION_MAP = {
        agenda: 'agenda',
        clientes: 'clientes',
        mascotas: 'mascotas',
        hospitalizacion: 'hospitalizacion',
        consultas: 'consultas',
        peluqueria: 'peluqueria',
        ventas: 'ventas',
        facturacion: 'facturacion',
        caja: 'caja',
        informes: 'informes',
        lote: 'lote',
        proveedores: 'almacen_proveedores',
        medicamentos: 'almacen_meds',
        productos: 'almacen_stock',
        stock: 'almacen_stock',
        gastos: 'almacen_gastos',
        personal: 'equipo',
        horario: 'equipo',
        descanso: 'equipo',
        clinica: 'config_clinica',
        servicios: 'config_clinica',
        tarifas: 'config_clinica',
        razas: 'config_clinica',
        usuarios: 'config_sistema',
        avisos: 'config_avisos',
        impuestos: 'config_clinica',
        aplicacion: 'config_sistema',
      };

      const AUTH_FILE_PERMISSION_MAP = {
        'AgendaPrincipal.html': { module: 'agenda' },
        'Cita.html': { module: 'agenda' },
        'Clientes.html': { module: 'clientes' },
        'Mascotas.html': { module: 'mascotas' },
        'HistorialClinico.html': { module: 'mascotas', anyOfActions: ['clinicalWrite'], anyOfModules: ['consultas'] },
        'Hospitalizacion.html': { module: 'hospitalizacion' },
        'Consultas.html': { module: 'consultas' },
        'ConsultaVisita.html': { module: 'consultas' },
        'Peluqueria.html': { module: 'peluqueria', activityId: 'grooming' },
        'Ventas.html': { module: 'ventas', activityId: 'shop' },
        'Facturacion.html': { module: 'facturacion' },
        'Caja.html': { module: 'caja' },
        'OperacionLote.html': { module: 'lote' },
        'Informes.html': { module: 'informes' },
        'Medicamentos.html': { module: 'almacen_meds' },
        'Productos.html': { module: 'almacen_stock' },
        'Stock.html': { module: 'almacen_stock' },
        'Proveedores.html': { module: 'almacen_proveedores' },
        'Gastos.html': { module: 'almacen_gastos' },
        'EquipoPersonal.html': { module: 'equipo' },
        'EquipoHorario.html': { module: 'equipo' },
        'EquipoDescanso.html': { module: 'equipo' },
        'ConfiguracionClinica.html': { module: 'config_clinica' },
        'Servicios.html': { module: 'config_clinica' },
        'Tarifas.html': { module: 'config_clinica' },
        'ConfiguracionRazas.html': { module: 'config_clinica' },
        'ConfiguracionAvisos.html': { module: 'config_avisos' },
        'ConfiguracionImpuestos.html': { module: 'config_clinica' },
        'ConfiguracionUsuarios.html': { selfAllowed: true },
        'ConfiguracionAplicacion.html': { module: 'config_sistema', legalBypass: true },
      };

      function cloneAuthObj(v) { return JSON.parse(JSON.stringify(v)); }

      function ensureAuthState(st) {
        if (!st || typeof st !== 'object') return false;
        let dirty = false;
        if (!st.principalAccount || typeof st.principalAccount !== 'object') {
          st.principalAccount = {
            name: 'administrador',
            lastLogin: '17/12/2026 08:05',
            security: { passwordConfigured: true, twoFactorEnabled: false },
          };
          dirty = true;
        } else {
          if (!st.principalAccount.name) { st.principalAccount.name = 'administrador'; dirty = true; }
          if (!st.principalAccount.security) { st.principalAccount.security = { passwordConfigured: true, twoFactorEnabled: false }; dirty = true; }
        }
        if (!st.roleTemplates || typeof st.roleTemplates !== 'object') {
          st.roleTemplates = cloneAuthObj(AUTH_DEFAULT_TEMPLATES);
          dirty = true;
        } else {
          AUTH_LEVEL_ORDER.forEach(lvl => {
            const def = AUTH_DEFAULT_TEMPLATES[lvl];
            if (!st.roleTemplates[lvl] || lvl === 'Administrador') {
              st.roleTemplates[lvl] = cloneAuthObj(def);
              dirty = true;
            } else {
              st.roleTemplates[lvl].modules ||= {};
              st.roleTemplates[lvl].actions ||= {};
              AUTH_ALL_MODULES.forEach(m => {
                if (typeof st.roleTemplates[lvl].modules[m.key] !== 'boolean') {
                  st.roleTemplates[lvl].modules[m.key] = def.modules[m.key];
                  dirty = true;
                }
              });
              AUTH_ACTION_CATALOG.forEach(a => {
                if (typeof st.roleTemplates[lvl].actions[a.key] !== 'boolean') {
                  st.roleTemplates[lvl].actions[a.key] = def.actions[a.key];
                  dirty = true;
                }
              });
            }
          });
        }
        if (!st.userAccess || typeof st.userAccess !== 'object') {
          st.userAccess = {};
          dirty = true;
        }
        const defaultUserAccess = {
          vet1: { level: 'Administrador', enabled: true, lastLogin: '17/12/2026 08:15', security: { passwordConfigured: true } },
          vet2: { level: 'Veterinario', enabled: true, lastLogin: '16/12/2026 17:20', security: { passwordConfigured: true, twoFactorEnabled: true } },
          vet3: { level: 'Veterinario', enabled: true, lastLogin: '17/12/2026 09:05', security: { passwordConfigured: true } },
          vet4: { level: 'Auxiliar veterinario', enabled: true, lastLogin: '17/12/2026 08:40', security: { passwordConfigured: true } },
          rec1: { level: 'Administrativo', enabled: true, lastLogin: '17/12/2026 08:50', security: { passwordConfigured: true } },
          rec2: { level: 'Recepción', enabled: true, lastLogin: '17/12/2026 08:30', security: { passwordConfigured: true } },
          pel1: { level: 'Peluquero', enabled: true, lastLogin: '16/12/2026 16:10', security: { passwordConfigured: true } },
          aux1: { level: 'Auxiliar veterinario', enabled: false, lastLogin: '', security: { passwordConfigured: false } },
        };
        if (!st._authRolesV2Seeded) {
          Object.entries(defaultUserAccess).forEach(([id, cfg]) => {
            if (!st.userAccess[id]) {
              st.userAccess[id] = cloneAuthObj(cfg);
              dirty = true;
            }
          });
          st._authRolesV2Seeded = true;
          dirty = true;
        }
        if (!st.authSettings || typeof st.authSettings !== 'object') {
          st.authSettings = {
            sharedTerminalPinEnabled: true,
            recommendAdmin2FA: true,
            pinMaxAttempts: 3,
          };
          dirty = true;
        }
        if (!st._authPinSeedV1Migrated) {
          ['vet1', 'vet4', 'rec2', 'pel1'].forEach(id => {
            if (st.userAccess[id]) {
              st.userAccess[id].security ||= { passwordConfigured: true };
              if (st.userAccess[id].security.pinConfigured === undefined) {
                st.userAccess[id].security.pinConfigured = true;
                dirty = true;
              }
            }
          });
          st._authPinSeedV1Migrated = true;
          dirty = true;
        }
        if (!st.authSession || typeof st.authSession !== 'object') {
          st.authSession = {
            loggedIn: false,
            accountId: '',
            rememberedAccountId: 'vet1',
            keepSignedIn: true,
            locked: false,
            lockedAt: '',
          };
          dirty = true;
        }
        return dirty;
      }

      function isWeakPin(pin) {
        const s = String(pin || '');
        if (!/^[0-9]{4,6}$/.test(s)) return true;
        if (/^(\\d)\\1+$/.test(s)) return true;
        const asc = '0123456789', desc = '9876543210';
        return asc.includes(s) || desc.includes(s);
      }

      function isSharedPinAllowedOnStation() {
        return !!(state.authSettings && state.authSettings.sharedTerminalPinEnabled !== false && state.authSession && state.authSession.locked === true);
      }

      function isSharedPinAvailableFor(accountId) {
        if (!isSharedPinAllowedOnStation() || !isAuthAccountAllowed(accountId)) return false;
        const rec = getAuthAccountRecord(accountId);
        const sec = rec.security || {};
        if (!sec.pinConfigured || sec.passwordReset || sec.activationPending || sec.passwordConfigured === false) return false;
        return true;
      }

      function getAuthAccountRecord(accountId) {
        if (accountId === AUTH_PRINCIPAL_ID) return state.principalAccount || { name: 'administrador', security: {} };
        return (state.userAccess && state.userAccess[accountId]) || {};
      }

      function getAuthAccountStaff(accountId) {
        if (accountId === AUTH_PRINCIPAL_ID) return null;
        return (state.staff || []).find(s => s.id === accountId) || null;
      }

      function getAuthAccountName(accountId) {
        if (accountId === AUTH_PRINCIPAL_ID) return (state.principalAccount && state.principalAccount.name) || 'administrador';
        const st = getAuthAccountStaff(accountId);
        return st ? st.name : 'Usuario';
      }

      function getAuthAccountEmail(accountId) {
        if (accountId === AUTH_PRINCIPAL_ID) return (state.principalAccount && state.principalAccount.name) || 'administrador';
        const st = getAuthAccountStaff(accountId);
        return (st && st.email) || '';
      }

      function getAuthAccountLevel(accountId) {
        if (accountId === AUTH_PRINCIPAL_ID) return 'Administrador';
        const rec = getAuthAccountRecord(accountId);
        return AUTH_LEVEL_ORDER.includes(rec.level) ? rec.level : '';
      }

      function isAuthAccountActive(accountId) {
        if (accountId === AUTH_PRINCIPAL_ID) return true;
        const st = getAuthAccountStaff(accountId);
        return !!st && st.active !== false;
      }

      function isAuthAccountAllowed(accountId) {
        if (accountId === AUTH_PRINCIPAL_ID) return true;
        const rec = getAuthAccountRecord(accountId);
        return isAuthAccountActive(accountId) && rec.enabled === true && AUTH_LEVEL_ORDER.includes(rec.level);
      }

      function getRoleTemplate(level) {
        if (level === 'Administrador') return cloneAuthObj(AUTH_DEFAULT_TEMPLATES.Administrador);
        const tpl = state.roleTemplates && state.roleTemplates[level];
        if (tpl && tpl.modules && tpl.actions) return cloneAuthObj(tpl);
        return cloneAuthObj(AUTH_DEFAULT_TEMPLATES[level] || AUTH_DEFAULT_TEMPLATES.Peluquero);
      }

      function getEffectivePermissions(accountId) {
        if (accountId === AUTH_PRINCIPAL_ID) return cloneAuthObj(AUTH_DEFAULT_TEMPLATES.Administrador);
        const lvl = getAuthAccountLevel(accountId);
        if (!lvl || !isAuthAccountAllowed(accountId)) return buildPermTemplate([], []);
        const base = getRoleTemplate(lvl);
        if (lvl === 'Administrador') return cloneAuthObj(AUTH_DEFAULT_TEMPLATES.Administrador);
        const rec = getAuthAccountRecord(accountId);
        const ov = rec.customPermissions;
        if (ov && typeof ov === 'object') {
          if (ov.modules && typeof ov.modules === 'object') {
            Object.entries(ov.modules).forEach(([k, v]) => {
              if (typeof v === 'boolean' && Object.hasOwn(base.modules, k)) base.modules[k] = v;
            });
          }
          if (ov.actions && typeof ov.actions === 'object') {
            Object.entries(ov.actions).forEach(([k, v]) => {
              if (typeof v === 'boolean' && Object.hasOwn(base.actions, k)) base.actions[k] = v;
            });
          }
        }
        return base;
      }

      function countPermissionOverrides(accountId) {
        if (accountId === AUTH_PRINCIPAL_ID || !isAuthAccountAllowed(accountId)) return { total: 0, added: 0, removed: 0 };
        const lvl = getAuthAccountLevel(accountId);
        if (!lvl || lvl === 'Administrador') return { total: 0, added: 0, removed: 0 };
        const base = getRoleTemplate(lvl);
        const eff = getEffectivePermissions(accountId);
        let added = 0, removed = 0;
        AUTH_ALL_MODULES.forEach(m => {
          if (eff.modules[m.key] !== base.modules[m.key]) {
            if (eff.modules[m.key]) added++; else removed++;
          }
        });
        AUTH_ACTION_CATALOG.forEach(a => {
          if (eff.actions[a.key] !== base.actions[a.key]) {
            if (eff.actions[a.key]) added++; else removed++;
          }
        });
        return { total: added + removed, added, removed };
      }

      function isSessionAuthenticated() {
        const sess = state.authSession;
        if (!sess || sess.loggedIn !== true || sess.locked === true || !sess.accountId) return false;
        if (!isAuthAccountAllowed(sess.accountId)) return false;
        if (sess.keepSignedIn === false) {
          try {
            if (sessionStorage.getItem(AUTH_SESSION_TOKEN_KEY) !== sess.accountId) return false;
          } catch {}
        }
        return true;
      }

      function getActiveSessionAccount() {
        const sess = state.authSession || {};
        const id = (sess.loggedIn && sess.accountId) ? sess.accountId : (state.clinic?.activeUser?.staffId || 'vet1');
        if (id === AUTH_PRINCIPAL_ID) {
          const nm = getAuthAccountName(AUTH_PRINCIPAL_ID);
          return {
            id: AUTH_PRINCIPAL_ID,
            isPrincipal: true,
            name: nm,
            initials: 'AP',
            level: 'Administrador',
            role: 'Administrador principal',
            email: nm,
            collegiateNumber: '',
            room: '',
          };
        }
        const st = getAuthAccountStaff(id) || (state.staff || [])[0] || { id: 'vet1', name: 'Dra. Marta Gómez', role: 'Veterinaria', room: 'Consulta 1' };
        return {
          id: st.id,
          isPrincipal: false,
          name: st.name,
          initials: typeof getStaffInitials === 'function' ? getStaffInitials(st.name) : st.name.slice(0, 2).toUpperCase(),
          level: getAuthAccountLevel(st.id) || 'Sin asignar',
          role: st.role || st.category || '',
          email: st.email || '',
          collegiateNumber: st.collegiateNumber || '',
          room: st.room || '',
        };
      }

      function canModule(moduleKey, accountId) {
        const id = accountId || getActiveSessionAccount().id;
        if (id === AUTH_PRINCIPAL_ID) return true;
        const eff = getEffectivePermissions(id);
        return eff.modules[moduleKey] === true;
      }

      function canAction(actionKey, accountId) {
        const id = accountId || getActiveSessionAccount().id;
        if (id === AUTH_PRINCIPAL_ID) return true;
        const eff = getEffectivePermissions(id);
        return eff.actions[actionKey] === true;
      }

      function isAdminSession(accountId) {
        const id = accountId || getActiveSessionAccount().id;
        return id === AUTH_PRINCIPAL_ID || (isAuthAccountAllowed(id) && getAuthAccountLevel(id) === 'Administrador');
      }

      function getHomeHrefForAccount(accountId) {
        const id = accountId || getActiveSessionAccount().id;
        const rec = getAuthAccountRecord(id);
        const lvl = getAuthAccountLevel(id);
        const pref = rec.startPage && rec.startPage !== 'auto' ? rec.startPage : (AUTH_LEVEL_META[lvl]?.defaultHome || 'agenda');
        const isActOn = actId => !actId || (typeof isActivityEnabled === 'function' ? isActivityEnabled(actId) : true);
        const candidateKeys = [pref, 'agenda', 'peluqueria', 'clientes', 'mascotas', 'ventas', 'facturacion', 'caja', 'consultas', 'hospitalizacion'];
        for (const key of candidateKeys) {
          const item = AUTH_ALL_MODULES.find(m => m.key === key);
          if (item && canModule(item.key, id) && isActOn(item.activityId)) return item.href;
        }
        return '../configuracion-usuarios/ConfiguracionUsuarios.html';
      }

      function formatNowLoginStamp() {
        const d = new Date();
        const pad = n => String(n).padStart(2, '0');
        return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
      }

      function completeLoginSession(accountId, opts) {
        const cfg = opts || {};
        const keep = cfg.keepSignedIn !== false;
        const stamp = formatNowLoginStamp();
        if (accountId === AUTH_PRINCIPAL_ID) {
          state.principalAccount = { ...(state.principalAccount || { name: 'administrador' }), lastLogin: stamp };
        } else {
          state.userAccess ||= {};
          state.userAccess[accountId] = { ...(state.userAccess[accountId] || {}), lastLogin: stamp };
        }
        state.authSession = {
          loggedIn: true,
          accountId,
          rememberedAccountId: accountId,
          keepSignedIn: keep,
          locked: false,
          lockedAt: '',
        };
        try {
          sessionStorage.setItem(AUTH_SESSION_TOKEN_KEY, accountId);
        } catch {}
        const acc = getActiveSessionAccount();
        if (state.clinic) {
          state.clinic.activeUser = {
            staffId: acc.id,
            initials: acc.initials,
            name: acc.name,
            role: acc.isPrincipal ? 'Administrador principal' : [acc.role, acc.room].filter(Boolean).join(' · '),
          };
        }
        saveState(state);
      }

      function getCurrentRelativeScreenPath() {
        const m = location.pathname.match(/screens\\/([^/]+\\/[^/]+\\.html)$/i);
        const rel = m ? ('../' + m[1]) : '';
        return rel ? (rel + (location.search || '')) : '';
      }

      function redirectToLogin(opts) {
        const cfg = opts || {};
        const next = cfg.next !== undefined ? cfg.next : getCurrentRelativeScreenPath();
        const params = new URLSearchParams();
        if (cfg.locked) params.set('locked', '1');
        if (cfg.reason) params.set('reason', cfg.reason);
        if (next && !/IniciarSesion\\.html/i.test(next)) params.set('next', next);
        const qs = params.toString();
        location.replace('../inicio-sesion/IniciarSesion.html' + (qs ? '?' + qs : ''));
      }

      function lockScreenSession() {
        const cur = getActiveSessionAccount();
        state.authSession = {
          ...(state.authSession || {}),
          loggedIn: false,
          locked: true,
          rememberedAccountId: cur.id,
          lockedAt: formatNowLoginStamp(),
        };
        try { sessionStorage.removeItem(AUTH_SESSION_TOKEN_KEY); } catch {}
        saveState(state);
        redirectToLogin({ locked: true });
      }

      function logoutSession() {
        const cur = getActiveSessionAccount();
        state.authSession = {
          ...(state.authSession || {}),
          loggedIn: false,
          locked: false,
          accountId: '',
          rememberedAccountId: cur.id,
          lockedAt: '',
        };
        try { sessionStorage.removeItem(AUTH_SESSION_TOKEN_KEY); } catch {}
        saveState(state);
        redirectToLogin({ next: '' });
      }

      function checkCurrentScreenAccess() {
        const file = (location.pathname.split('/').pop() || '').trim();
        if (!file || /^IniciarSesion\\.html$/i.test(file)) return { ok: true };
        if (!isSessionAuthenticated()) {
          if (document.body) document.body.style.visibility = 'hidden';
          redirectToLogin({ locked: !!(state.authSession && state.authSession.locked) });
          return { ok: false, redirected: true };
        }
        const rule = AUTH_FILE_PERMISSION_MAP[file];
        if (!rule || rule.selfAllowed) return { ok: true };
        if (rule.legalBypass) {
          const sec = new URLSearchParams(location.search).get('section');
          if (sec === 'declaracion' || sec === 'aviso') return { ok: true, legalOnly: !canModule(rule.module) };
        }
        const acc = getActiveSessionAccount();
        if (rule.module && !canModule(rule.module, acc.id)) {
          return { ok: false, reason: 'Tu perfil (' + acc.level + ') no tiene acceso a esta sección.' };
        }
        if (rule.anyOfActions || rule.anyOfModules) {
          const hasA = (rule.anyOfActions || []).some(a => canAction(a, acc.id));
          const hasM = (rule.anyOfModules || []).some(m => canModule(m, acc.id));
          if (!hasA && !hasM) {
            return { ok: false, reason: 'Tu perfil (' + acc.level + ') no tiene permiso para consultar el historial clínico completo.' };
          }
        }
        return { ok: true };
      }

      function renderAccessDeniedView(reason) {
        const main = document.querySelector('main');
        if (!main) return;
        Array.from(main.children).forEach(ch => {
          if (ch.id === 'access-denied-view') return;
          ch.hidden = true;
          ch.setAttribute('inert', '');
          ch.style.display = 'none';
        });
        let box = document.getElementById('access-denied-view');
        if (!box) {
          box = document.createElement('section');
          box.id = 'access-denied-view';
          main.prepend(box);
        }
        const acc = getActiveSessionAccount();
        const homeHref = getHomeHrefForAccount(acc.id);
        box.innerHTML = \`
          <div class="max-w-lg mx-auto my-12 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center space-y-gutter-md">
            <div class="w-12 h-12 mx-auto rounded-full bg-amber-50 text-amber-800 flex items-center justify-center">
              <span class="material-symbols-outlined text-[26px]">lock</span>
            </div>
            <div class="space-y-1">
              <h1 class="font-headline text-headline-md text-light-on-surface">Acceso restringido</h1>
              <p class="text-body-sm text-light-on-surface-variant">\${escHtml(reason || 'No tienes permiso para acceder a esta pantalla.')}</p>
              <p class="text-label-sm text-light-outline pt-1">Sesión actual: <strong>\${escHtml(acc.name)}</strong> · \${escHtml(acc.level)}</p>
            </div>
            <div class="flex flex-wrap items-center justify-center gap-gutter-sm pt-2">
              <a href="\${escHtml(homeHref)}" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">home</span>
                <span>Ir a mi pantalla inicial</span>
              </a>
              <button type="button" id="denied-switch-user-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">switch_account</span>
                <span>Cambiar de usuario</span>
              </button>
            </div>
          </div>
        \`;
        document.getElementById('denied-switch-user-btn')?.addEventListener('click', lockScreenSession);
      }

      window.AUTH_PRINCIPAL_ID = AUTH_PRINCIPAL_ID;
      window.AUTH_LEVEL_ORDER = AUTH_LEVEL_ORDER;
      window.AUTH_LEVEL_META = AUTH_LEVEL_META;
      window.AUTH_MODULE_GROUPS = AUTH_MODULE_GROUPS;
      window.AUTH_ACTION_CATALOG = AUTH_ACTION_CATALOG;
      window.AUTH_DEFAULT_TEMPLATES = AUTH_DEFAULT_TEMPLATES;
      window.canModule = canModule;
      window.canAction = canAction;
      window.isAdminSession = isAdminSession;
      window.getActiveSessionAccount = getActiveSessionAccount;
      window.getEffectivePermissions = getEffectivePermissions;
      window.countPermissionOverrides = countPermissionOverrides;
      window.getRoleTemplate = getRoleTemplate;
      window.getHomeHrefForAccount = getHomeHrefForAccount;
      window.lockScreenSession = lockScreenSession;
      window.logoutSession = logoutSession;
      window.completeLoginSession = completeLoginSession;
      window.isWeakPin = isWeakPin;
      window.isSharedPinAllowedOnStation = isSharedPinAllowedOnStation;
      window.isSharedPinAvailableFor = isSharedPinAvailableFor;
  `;
}
