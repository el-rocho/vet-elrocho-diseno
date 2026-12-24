// Runtime JS de navegador para el seguimiento clínico.
// Se importa desde common_v2.mjs y se incrusta en todas las pantallas.
// El código devuelto usa el ámbito global del script de cada pantalla
// (state, saveState, escHtml, getActiveUserStaff, getPetById, showGlobalToast...).

export function renderFollowupRuntimeJs() {
  return `
      // --- Seguimiento clínico: helpers globales de navegador ---
      const FOLLOW_STATUS_ACTIVE = 'En seguimiento';
      const FOLLOW_STATUS_DISCHARGED = 'Alta médica';
      const FOLLOW_STATUS_CLOSED = 'Cerrado sin alta';

      function followNowIso() { return getTodayIso() + 'T' + getNowTimeHHMM() + ':00'; }
      function followToday() { return getTodayIso(); }
      function followById(id) { return (state.followups || []).find(f => f && f.id === id) || null; }
      function followPet(f) { return f ? ((state.pets || []).find(p => p && p.id === f.petId) || null) : null; }

      function activeFollowups(petId) {
        const list = (state.followups || []).filter(f => f && f.status === FOLLOW_STATUS_ACTIVE);
        return petId ? list.filter(f => f.petId === petId) : list;
      }

      function followAppointment(f) {
        if (typeof f === 'string') f = followById(f);
        if (!f) return null;
        const today = followToday();
        const valid = (state.appointments || []).filter(a => {
          if (!a || a.followupId !== f.id || a.petId !== f.petId) return false;
          const st = String(a.status || '').trim().toLowerCase();
          if (st.indexOf('cancelad') === 0 || st.indexOf('inasistencia') === 0 || st.indexOf('finaliz') === 0) return false;
          const date = String(a.date || '').trim().slice(0, 10);
          if (!date || date < today) return false;
          return true;
        });
        valid.sort((a, b) => (String(a.date || '') + ' ' + String(a.time || '')).localeCompare(String(b.date || '') + ' ' + String(b.time || '')));
        return valid[0] || null;
      }

      function followSituation(f) {
        if (typeof f === 'string') f = followById(f);
        if (!f) return 'Sin fecha';
        const today = followToday();
        const due = String(f.due || '').trim().slice(0, 10);
        const apt = followAppointment(f);
        if (apt) {
          const aptDate = String(apt.date || '').trim().slice(0, 10);
          if (due && aptDate > due) return 'Fuera de plazo';
          return 'Con cita';
        }
        if (!due) return 'Sin fecha';
        if (due < today) return 'Vencida';
        return 'Sin cita';
      }

      function followFmtDate(value) {
        const raw = String(value || '').trim();
        if (!raw) return '—';
        const m = raw.match(/^(\\d{4})-(\\d{2})-(\\d{2})/);
        if (m) return m[3] + '/' + m[2] + '/' + m[1];
        return raw;
      }

      function followFmtDateTime(value) {
        const raw = String(value || '').trim();
        if (!raw) return '—';
        const m = raw.match(/^(\\d{4})-(\\d{2})-(\\d{2})[T ](\\d{2}):(\\d{2})/);
        if (m) return m[3] + '/' + m[2] + '/' + m[1] + ' ' + m[4] + ':' + m[5];
        return followFmtDate(raw);
      }

      function followEventWhen(e) {
        if (!e) return '';
        return String(e.at || e.date || e.datetime || e.when || e.fecha || '').trim();
      }

      function followVisitStamp(v) {
        if (!v) return '';
        const rawDate = String(v.date || '').trim();
        const months = { ene: '01', feb: '02', mar: '03', abr: '04', may: '05', jun: '06', jul: '07', ago: '08', sep: '09', oct: '10', nov: '11', dic: '12' };
        let isoDate = '';
        const isoMatch = rawDate.match(/^(\\d{4})-(\\d{2})-(\\d{2})/);
        if (isoMatch) {
          isoDate = isoMatch[1] + '-' + isoMatch[2] + '-' + isoMatch[3];
        } else {
          const esMatch = rawDate.toLowerCase().match(/(\\d{1,2})\\s+([a-záéíóú]+)\\s+(\\d{4})/);
          if (esMatch) {
            const mm = months[esMatch[2].slice(0, 3)] || '01';
            isoDate = esMatch[3] + '-' + mm + '-' + (esMatch[1].length === 1 ? '0' + esMatch[1] : esMatch[1]);
          }
        }
        if (!isoDate) return String(v.at || v.datetime || '').trim();
        const time = String(v.time || '').trim();
        const hhmm = /^\\d{2}:\\d{2}/.test(time) ? time.slice(0, 5) : '00:00';
        return isoDate + 'T' + hhmm;
      }

      function followStatusClass(status) {
        if (status === FOLLOW_STATUS_ACTIVE) return 'bg-status-consulting-bg text-status-consulting-fg';
        if (status === FOLLOW_STATUS_DISCHARGED) return 'bg-status-confirmed-bg text-status-confirmed-fg';
        if (status === FOLLOW_STATUS_CLOSED) return 'bg-status-finished-bg text-status-finished-fg';
        return 'bg-light-surface-container text-light-on-surface-variant';
      }

      function followSituationClass(situation) {
        if (situation === 'Con cita') return 'bg-status-confirmed-bg text-status-confirmed-fg';
        if (situation === 'Sin cita') return 'bg-status-waiting-bg text-status-waiting-fg';
        if (situation === 'Sin fecha') return 'bg-status-scheduled-bg text-status-scheduled-fg';
        if (situation === 'Vencida') return 'bg-status-cancelled-bg text-status-cancelled-fg';
        if (situation === 'Fuera de plazo') return 'bg-status-inasistencia-bg text-status-inasistencia-fg';
        return 'bg-light-surface-container text-light-on-surface-variant';
      }

      function followEventTypeClass(type) {
        const t = String(type || '').toLowerCase();
        if (t.indexOf('alta') === 0) return 'bg-status-confirmed-bg text-status-confirmed-fg';
        if (t.indexOf('cierre') === 0) return 'bg-status-finished-bg text-status-finished-fg';
        if (t.indexOf('inasistencia') === 0 || t.indexOf('cancelaci') === 0 || t.indexOf('vencim') === 0) return 'bg-status-cancelled-bg text-status-cancelled-fg';
        if (t.indexOf('reapertura') === 0) return 'bg-status-waiting-bg text-status-waiting-fg';
        if (t.indexOf('cita') === 0) return 'bg-status-scheduled-bg text-status-scheduled-fg';
        if (t.indexOf('visita') === 0 || t.indexOf('inicio') === 0) return 'bg-status-consulting-bg text-status-consulting-fg';
        return 'bg-light-surface-container text-light-on-surface-variant';
      }

      function followPill(text, cls) {
        return '<span class="inline-flex items-center px-2 py-0.5 rounded-sm text-label-sm ' + cls + '">' + escHtml(String(text || '')) + '</span>';
      }

      function ensureFollowModal(modalId) {
        let modal = document.getElementById(modalId);
        if (!modal) {
          modal = document.createElement('div');
          modal.id = modalId;
          modal.className = 'modal-surface fixed inset-0 z-[60] bg-light-on-surface/35 flex items-center justify-center p-gutter-lg';
          modal.hidden = true;
          document.body.appendChild(modal);
          modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
        }
        if (!window._followModalEscBound) {
          window._followModalEscBound = true;
          document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            ['follow-evolution-modal', 'follow-manage-modal'].forEach((mid) => {
              const m = document.getElementById(mid);
              if (m && !m.hidden) m.hidden = true;
            });
          });
        }
        return modal;
      }

      function showEvolution(id) {
        const f = followById(id);
        if (!f) {
          if (window.showGlobalToast) window.showGlobalToast('Seguimiento no encontrado.');
          return false;
        }
        const modal = ensureFollowModal('follow-evolution-modal');
        const pet = followPet(f);
        const petName = pet ? pet.name : (f.petId || 'Mascota');
        const live = f.status === FOLLOW_STATUS_ACTIVE;
        const situation = live ? followSituation(f) : '';
        const linkedApts = (state.appointments || []).filter(a => a && a.petId === f.petId && a.followupId === f.id);
                const visits = (state.visits || []).filter(v => v && v.petId === f.petId && v.followupId === f.id);
        visits.sort((a, b) => String(followVisitStamp(a)).localeCompare(String(followVisitStamp(b))));
        const rawEvents = Array.isArray(f.events) ? f.events.slice() : [];
        rawEvents.sort((a, b) => String(followEventWhen(a)).localeCompare(String(followEventWhen(b))));

        const visitHtml = visits.length
          ? visits.map(v => {
              const metaParts = [v.date, v.time, v.vet].filter(Boolean).map(x => escHtml(String(x)));
              const rows = [];
              if (v.reason) rows.push('<p class="text-body-sm text-light-on-surface-variant mt-1"><span class="font-medium text-light-on-surface">Motivo:</span> ' + escHtml(String(v.reason)) + '</p>');
              if (v.diagnosis) rows.push('<p class="text-body-sm text-light-on-surface-variant mt-1"><span class="font-medium text-light-on-surface">Diagnóstico:</span> ' + escHtml(String(v.diagnosis)) + '</p>');
              return '<li class="border border-light-outline-variant rounded p-gutter-md bg-light-surface-container-lowest">' +
                '<div class="flex items-start justify-between gap-gutter-sm">' +
                  '<p class="text-label-lg text-light-on-surface">' + escHtml(String(v.type || 'Visita')) + '</p>' +
                  '<span class="font-mono text-label-sm text-light-outline shrink-0">' + escHtml(String(v.id || '')) + '</span>' +
                '</div>' +
                '<p class="text-label-sm text-light-outline mt-0.5">' + metaParts.join(' · ') + '</p>' +
                rows.join('') +
              '</li>';
            }).join('')
          : '<li class="text-body-sm text-light-outline">Sin visitas vinculadas todavía.</li>';

        const eventHtml = rawEvents.length
          ? rawEvents.map(e => {
              const item = e || {};
              const etype = String(item.type || item.kind || item.event || item.label || item.title || item.titulo || 'Evento');
              const etext = String(item.text || item.note || item.notes || item.detail || item.description || item.detalle || '');
              const eby = String(item.by || item.user || item.who || item.staff || item.staffName || item.usuario || '');
              const eat = followEventWhen(item);
              const meta = [eat ? followFmtDateTime(eat) : '', eby].filter(Boolean).join(' · ');
              return '<li class="relative pl-gutter-lg">' +
                '<span class="absolute left-0 top-1.5 w-2 h-2 rounded-full bg-light-primary"></span>' +
                '<div class="flex flex-wrap items-center gap-gutter-xs">' +
                  '<span class="inline-flex items-center px-2 py-0.5 rounded-sm text-label-sm ' + followEventTypeClass(etype) + '">' + escHtml(etype) + '</span>' +
                  (meta ? '<span class="text-label-sm text-light-outline">' + escHtml(meta) + '</span>' : '') +
                '</div>' +
                (etext && etext !== etype ? '<p class="text-body-sm text-light-on-surface mt-1">' + escHtml(etext) + '</p>' : '') +
              '</li>';
            }).join('')
          : '<li class="text-body-sm text-light-outline">Sin eventos registrados.</li>';

        const metaCell = (label, value) => '<div><p class="text-label-sm uppercase text-light-outline">' + escHtml(label) + '</p><p class="text-body-sm text-light-on-surface">' + escHtml(value) + '</p></div>';

        modal.innerHTML =
          '<div role="dialog" aria-modal="true" aria-labelledby="follow-evolution-title" class="w-full max-w-2xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">' +
            '<div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-start justify-between gap-gutter-md shrink-0">' +
              '<div class="min-w-0">' +
                '<h2 id="follow-evolution-title" class="font-headline text-headline-md text-light-on-surface truncate">Evolución del seguimiento</h2>' +
                '<p class="text-label-md text-light-outline truncate">' + escHtml(petName + ' · ' + (f.title || 'Seguimiento')) + '</p>' +
              '</div>' +
              '<button type="button" data-follow-close="1" aria-label="Cerrar evolución" class="w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[18px]">close</span></button>' +
            '</div>' +
            '<div class="p-gutter-xl overflow-y-auto space-y-gutter-md flex-1 min-h-0">' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                followPill(f.status || FOLLOW_STATUS_ACTIVE, followStatusClass(f.status)) +
                (live ? followPill(situation, followSituationClass(situation)) : '') +
              '</div>' +
              '<div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-md">' +
                metaCell('Responsable', f.vet || '—') +
                metaCell('Inicio', followFmtDate(f.start)) +
                metaCell('Fecha prevista', f.due ? followFmtDate(f.due) : 'Sin fecha') +
              '</div>' +
              (f.notes ? '<div class="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-md"><p class="text-label-sm uppercase text-light-outline mb-0.5">Notas del seguimiento</p><p class="text-body-sm text-light-on-surface">' + escHtml(String(f.notes)) + '</p></div>' : '') +
              '<section><h3 class="text-title-md text-light-on-surface mb-2">Visitas vinculadas (' + visits.length + ')</h3><ul class="space-y-gutter-sm">' + visitHtml + '</ul></section>' +
              '<section><h3 class="text-title-md text-light-on-surface mb-2">Eventos (' + rawEvents.length + ')</h3><ul class="space-y-gutter-sm">' + eventHtml + '</ul></section>' +
            '</div>' +
            '<div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant flex items-center justify-end gap-gutter-sm shrink-0">' +
              '<button type="button" data-follow-manage="1" class="h-9 px-gutter-lg rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low">Gestionar seguimiento</button>' +
              '<button type="button" data-follow-close="1" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Cerrar</button>' +
            '</div>' +
          '</div>';

        modal.querySelectorAll('[data-follow-close]').forEach(btn => btn.addEventListener('click', () => { modal.hidden = true; }));
        const manageBtn = modal.querySelector('[data-follow-manage]');
        if (manageBtn) manageBtn.addEventListener('click', () => { modal.hidden = true; followManage(f.id); });
        modal.hidden = false;
        setTimeout(() => { const first = modal.querySelector('[data-follow-close]'); if (first) first.focus(); }, 20);
        return true;
      }

      function closeFollowup(id, reason, notes, discharge = reason === 'Alta médica') {
        const f = followById(id);
        if (!f) return false;
        const rawReason = String(reason || '').trim();
        if (!rawReason) return false;
        const isAlta = discharge === true;
        const now = followNowIso();
        const by = getActiveUserStaff().name;
        const extra = String(notes || '').trim();
        f.status = isAlta ? FOLLOW_STATUS_DISCHARGED : FOLLOW_STATUS_CLOSED;
        f.closedAt = now;
        f.closedBy = by;
        f.closeReason = isAlta ? '' : rawReason;
        f.events = Array.isArray(f.events) ? f.events : [];
        f.events.push({
          id: 'ev-' + String(f.id) + '-' + String(f.events.length + 1),
          type: isAlta ? 'Alta médica' : 'Cierre sin alta',
          at: now,
          by: by,
          text: isAlta ? (extra || 'Alta médica del seguimiento.') : (rawReason + (extra ? ' · ' + extra : '')),
        });
        saveState(state);
        return true;
      }

      function reopenFollowup(id, motivo) {
        const f = followById(id);
        if (!f) return false;
        if (f.status === FOLLOW_STATUS_ACTIVE) return false;
        const why = String(motivo || '').trim();
        const now = followNowIso();
        const by = getActiveUserStaff().name;
        f.status = FOLLOW_STATUS_ACTIVE;
        f.closedAt = '';
        f.closedBy = '';
        f.closeReason = '';
        f.events = Array.isArray(f.events) ? f.events : [];
        f.events.push({
          id: 'ev-' + String(f.id) + '-' + String(f.events.length + 1),
          type: 'Reapertura',
          at: now,
          by: by,
          text: why || 'Seguimiento reabierto.',
        });
        saveState(state);
        return true;
      }

      function followBook(id) {
        if (!followById(id)) {
          if (window.showGlobalToast) window.showGlobalToast('Seguimiento no encontrado.');
          return false;
        }
        window.location.href = '../cita/Cita.html?followupId=' + encodeURIComponent(String(id));
        return true;
      }

      function followManage(id) {
        const f = followById(id);
        if (!f) {
          if (window.showGlobalToast) window.showGlobalToast('Seguimiento no encontrado.');
          return false;
        }
        const modal = ensureFollowModal('follow-manage-modal');
        const pet = followPet(f);
        const petName = pet ? pet.name : (f.petId || 'Mascota');
        const live = f.status === FOLLOW_STATUS_ACTIVE;
        const situation = live ? followSituation(f) : '';
        const byNow = getActiveUserStaff().name;
        const nowLabel = followFmtDateTime(followNowIso());

        const summary = '<div class="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-md space-y-1">' +
            '<div class="flex flex-wrap items-center justify-between gap-gutter-sm">' +
              '<p class="text-title-md text-light-on-surface">' + escHtml((f.title || 'Seguimiento') + ' · ' + petName) + '</p>' +
              '<div class="flex flex-wrap items-center gap-1.5">' + followPill(f.status, followStatusClass(f.status)) + (live ? followPill(situation, followSituationClass(situation)) : '') + '</div>' +
            '</div>' +
            '<p class="text-label-md text-light-outline">Responsable: ' + escHtml(f.vet || '—') + ' · Inicio: ' + escHtml(followFmtDate(f.start)) + ' · Fecha prevista: ' + escHtml(f.due ? followFmtDate(f.due) : 'Sin fecha') + '</p>' +
            (f.notes ? '<p class="text-body-sm text-light-on-surface-variant">' + escHtml(String(f.notes)) + '</p>' : '') +
          '</div>';

        const head = '<div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-start justify-between gap-gutter-md shrink-0">' +
            '<div class="min-w-0">' +
              '<h2 id="follow-manage-title" class="font-headline text-headline-md text-light-on-surface truncate">Gestionar seguimiento</h2>' +
              '<p class="text-label-md text-light-outline truncate">' + escHtml(petName + ' · ' + (f.title || '')) + '</p>' +
            '</div>' +
            '<button type="button" data-follow-close="1" aria-label="Cerrar gestión del seguimiento" class="w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[18px]">close</span></button>' +
          '</div>';

        if (live) {
          modal.innerHTML =
            '<div role="dialog" aria-modal="true" aria-labelledby="follow-manage-title" class="w-full max-w-xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">' +
              head +
              '<form id="follow-manage-form" novalidate class="flex-1 min-h-0 flex flex-col">' +
                '<div class="p-gutter-xl overflow-y-auto space-y-gutter-md flex-1 min-h-0">' +
                  summary +
                  '<div>' +
                    '<label for="follow-manage-action" class="block text-label-md text-light-on-surface mb-1">Acción</label>' +
                    '<select id="follow-manage-action" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">' +
                      '<option value="alta">Dar de alta médica</option>' +
                      '<option value="cierre">Cerrar sin alta</option>' +
                    '</select>' +
                  '</div>' +
                  '<div>' +
                    '<label for="follow-manage-reason" id="follow-manage-reason-label" class="block text-label-md text-light-on-surface mb-1">Notas del alta (opcional)</label>' +
                    '<textarea id="follow-manage-reason" rows="3" placeholder="Añade una nota breve para el historial" class="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>' +
                    '<p id="follow-manage-error" class="text-label-sm text-status-cancelled-fg mt-1" hidden></p>' +
                  '</div>' +
                  '<p class="text-label-sm text-light-outline">Quedará registrado quién y cuándo: ' + escHtml(byNow) + ' · ' + escHtml(nowLabel) + '</p>' +
                '</div>' +
                '<div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant flex items-center justify-end gap-gutter-sm shrink-0">' +
                  '<button type="button" data-follow-close="1" class="h-9 px-gutter-lg rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low">Cancelar</button>' +
                  '<button type="submit" id="follow-manage-submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Dar de alta</button>' +
                '</div>' +
              '</form>' +
            '</div>';

          modal.querySelectorAll('[data-follow-close]').forEach(btn => btn.addEventListener('click', () => { modal.hidden = true; }));
          const form = modal.querySelector('#follow-manage-form');
          const actionSel = modal.querySelector('#follow-manage-action');
          const reasonInp = modal.querySelector('#follow-manage-reason');
          const reasonLabel = modal.querySelector('#follow-manage-reason-label');
          const errEl = modal.querySelector('#follow-manage-error');
          const submitBtn = modal.querySelector('#follow-manage-submit');
          const syncActionUi = () => {
            const isCierre = actionSel.value === 'cierre';
            reasonLabel.textContent = isCierre ? 'Motivo del cierre (obligatorio)' : 'Notas del alta (opcional)';
            reasonInp.placeholder = isCierre ? 'Explica por qué se interrumpe el seguimiento' : 'Añade una nota breve para el historial';
            submitBtn.textContent = isCierre ? 'Cerrar sin alta' : 'Dar de alta';
            errEl.hidden = true;
            reasonInp.setAttribute('aria-invalid', 'false');
          };
          actionSel.addEventListener('change', syncActionUi);
          syncActionUi();
          form.addEventListener('submit', (ev) => {
            ev.preventDefault();
            const isCierre = actionSel.value === 'cierre';
            const text = (reasonInp.value || '').trim();
            if (isCierre && !text) {
              errEl.textContent = 'Indica el motivo del cierre.';
              errEl.hidden = false;
              reasonInp.setAttribute('aria-invalid', 'true');
              reasonInp.focus();
              return;
            }
            if (isCierre) closeFollowup(id, text, '', false);
            else closeFollowup(id, 'Alta médica', text);
            modal.hidden = true;
            window.location.reload();
          });
          modal.hidden = false;
          setTimeout(() => { if (actionSel) actionSel.focus(); }, 20);
          return true;
        }

        const evs = Array.isArray(f.events) ? f.events : [];
        let traceEvent = null;
        for (let i = evs.length - 1; i >= 0; i--) {
          const e = evs[i] || {};
          const t = String(e.type || e.kind || e.event || e.label || '');
          if (/alta|cierre|cerrad/i.test(t)) { traceEvent = e; break; }
        }
        const closedBy = f.closedBy || (traceEvent && (traceEvent.by || traceEvent.user || traceEvent.who || traceEvent.staff)) || '';
        const closedAt = f.closedAt || followEventWhen(traceEvent);
        const closeReason = f.closeReason || (f.status === FOLLOW_STATUS_CLOSED ? String((traceEvent && (traceEvent.text || traceEvent.note || traceEvent.detail)) || '') : '');
        const traceHtml = '<div class="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-md space-y-1">' +
            '<p class="text-label-lg text-light-on-surface">Trazabilidad del cierre</p>' +
            '<p class="text-body-sm text-light-on-surface-variant">Estado: <strong>' + escHtml(String(f.status || '')) + '</strong></p>' +
            '<p class="text-body-sm text-light-on-surface-variant">Quién: <strong>' + escHtml(closedBy || 'No registrado') + '</strong> · Cuándo: <strong>' + escHtml(closedAt ? followFmtDateTime(closedAt) : 'No registrado') + '</strong></p>' +
            (closeReason ? '<p class="text-body-sm text-light-on-surface-variant">Motivo: ' + escHtml(closeReason) + '</p>' : '') +
          '</div>';

        modal.innerHTML =
          '<div role="dialog" aria-modal="true" aria-labelledby="follow-manage-title" class="w-full max-w-xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">' +
            head +
            '<form id="follow-manage-form" novalidate class="flex-1 min-h-0 flex flex-col">' +
              '<div class="p-gutter-xl overflow-y-auto space-y-gutter-md flex-1 min-h-0">' +
                summary +
                traceHtml +
                '<div>' +
                  '<label for="follow-manage-reason" class="block text-label-md text-light-on-surface mb-1">Motivo de la reapertura (opcional)</label>' +
                  '<textarea id="follow-manage-reason" rows="3" placeholder="Explica por qué se retoma el seguimiento" class="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>' +
                '</div>' +
                '<p class="text-label-sm text-light-outline">Quedará registrado quién y cuándo: ' + escHtml(byNow) + ' · ' + escHtml(nowLabel) + '</p>' +
              '</div>' +
              '<div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant flex items-center justify-end gap-gutter-sm shrink-0">' +
                '<button type="button" data-follow-close="1" class="h-9 px-gutter-lg rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:bg-light-surface-container-low">Cancelar</button>' +
                '<button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Reabrir seguimiento</button>' +
              '</div>' +
            '</form>' +
          '</div>';

        modal.querySelectorAll('[data-follow-close]').forEach(btn => btn.addEventListener('click', () => { modal.hidden = true; }));
        const form = modal.querySelector('#follow-manage-form');
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const reasonInp = modal.querySelector('#follow-manage-reason');
          const text = reasonInp ? (reasonInp.value || '').trim() : '';
          reopenFollowup(id, text);
          modal.hidden = true;
          window.location.reload();
        });
        modal.hidden = false;
        setTimeout(() => { const inp = modal.querySelector('#follow-manage-reason'); if (inp) inp.focus(); }, 20);
        return true;
      }

      function followTask(id) {
        const f = followById(id);
        if (!f) {
          const direct = (state.tasks || []).find(t => t && t.id === id);
          if (!direct) return false;
          if (typeof window.openTaskModal === 'function') { window.openTaskModal(direct); return true; }
          window.location.href = '../agenda-principal/AgendaPrincipal.html?tab=tareas&taskId=' + encodeURIComponent(String(direct.id));
          return true;
        }
        const tasks = Array.isArray(state.tasks) ? state.tasks : [];
        let task = f.taskId ? tasks.find(t => t && t.id === f.taskId) : null;
        if (!task) task = tasks.find(t => t && t.followupId === f.id && t.status !== 'Completada') || tasks.find(t => t && t.followupId === f.id);
        if (!task) {
          // Si no hay tarea vinculada, se crea una para llamar al propietario y se abre para editarla.
          const pet = followPet(f);
          const petName = pet ? pet.name : 'mascota';
          const owner = pet && pet.clientId ? getClientById(pet.clientId) : null;
          const staff = (state.staff || []).find(s => s && s.name === f.vet) || null;
          const year = followToday().slice(0, 4);
          let seq = 1;
          tasks.forEach(t => {
            const m = t && /^T-\d{4}-(\d+)$/.exec(String(t.id || ''));
            if (m) seq = Math.max(seq, Number(m[1]) + 1);
          });
          let newId = 'T-' + year + '-' + String(seq).padStart(3, '0');
          while (tasks.some(t => t && t.id === newId)) { seq += 1; newId = 'T-' + year + '-' + String(seq).padStart(3, '0'); }
          const title = 'Llamar al propietario de ' + petName + ' · ' + (f.title || 'seguimiento clínico');
          const details = 'Tarea vinculada al seguimiento ' + f.id + '.' + (f.notes ? ' ' + f.notes : '');
          task = {
            id: newId,
            staffId: staff ? staff.id : '',
            staffName: staff ? staff.name : '',
            title: title,
            details: details,
            priority: 'Normal',
            dueDate: followToday(),
            clientId: owner ? owner.id : null,
            clientName: owner ? owner.name : null,
            status: 'Pendiente',
            followupId: f.id,
          };
          state.tasks = tasks;
          tasks.unshift(task);
          f.taskId = task.id;
          f.events = Array.isArray(f.events) ? f.events : [];
          f.events.push({
            id: 'ev-' + String(f.id) + '-' + String(f.events.length + 1),
            type: 'Tarea',
            at: followNowIso(),
            by: getActiveUserStaff().name,
            text: 'Tarea creada: ' + title + '.',
            taskId: task.id,
          });
          saveState(state);
        }
        if (typeof window.openTaskModal === 'function') {
          window.openTaskModal(task);
          return true;
        }
        window.location.href = '../agenda-principal/AgendaPrincipal.html?tab=tareas&taskId=' + encodeURIComponent(String(task.id));
        return true;
      }

      window.activeFollowups = activeFollowups;
      window.followToday = followToday;
      window.followNowIso = followNowIso;
      window.followAppointment = followAppointment;
      window.followSituation = followSituation;
      window.showEvolution = showEvolution;
      window.closeFollowup = closeFollowup;
      window.followBook = followBook;
      window.followManage = followManage;
      window.followTask = followTask;
  `;
}
