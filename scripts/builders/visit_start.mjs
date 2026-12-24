// Se serializa dentro de ConsultaVisita.html. No monta el editor ni activa su autoguardado.
export function reviewVisitStart({ pet, apt, followupId, createVisitFor, backBtn }) {
  const editor = document.querySelector('main');
  editor.hidden = true;
  const review = document.createElement('section');
  review.id = 'visit-review';
  review.className = 'flex-1 p-page-margin bg-[#FCF7DF]';
  editor.before(review);
  const owner = pet && state.clients.find(c => c.id === pet.clientId);
  const today = typeof getTodayIso === 'function' ? getTodayIso() : new Date().toLocaleDateString('sv-SE');
  const pending = ['Programada', 'Confirmada', 'En espera', 'En consulta'];
  const invalid = !owner || (apt && (!pending.includes(apt.status) || apt.petId !== pet.id || apt.clientId !== owner.id));
  const open = state.visits.filter(v => v.petId === pet?.id && v.status === 'En consulta');
  const appointments = state.appointments.filter(a => a.petId === pet?.id && a.id !== apt?.id &&
    pending.includes(a.status) && a.date >= today && !open.some(v => v.appointmentId === a.id))
    .sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time));
  const row = (text, href, label) => `<div class="flex items-center justify-between gap-3 py-3 border-b border-light-outline-variant"><span class="text-body-sm">${escHtml(text)}</span><a class="text-light-primary text-label-lg shrink-0 hover:underline" href="${escHtml(href)}">${label}</a></div>`;
  const follow = state.followups.find(f => f.id === followupId);
  const relevant = open.length || appointments.some(a => a.date === today);
  const source = apt ? 'Cita ' + formatIsoDateEs(apt.date) + ' · ' + apt.time + (apt.vet ? ' · ' + apt.vet : '') + ' · ' + apt.reason : 'Sin cita · Profesional por asignar';
  review.innerHTML = `<div class="mx-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden" style="max-width:760px">
    <h1 class="p-gutter-lg font-headline text-headline-md bg-[#F4E07F]">Nueva consulta${pet ? ' · ' + escHtml(pet.name) : ''}</h1>
    <div class="p-gutter-lg space-y-gutter-md">
    ${invalid ? '<p role="alert">No se puede iniciar esta consulta. Revisa el paciente y el estado de la cita.</p>' : `
      <p class="text-body-md">${escHtml(owner.name)} · ${escHtml(pet.species)} · ${escHtml(pet.chip || 'Sin microchip')}</p>
      ${open.length ? `<div><h2 class="text-title-md">Consultas abiertas</h2>${open.map(v => row([v.date, v.time, v.vet, v.reason || 'Sin motivo indicado', v.id].join(' · '), 'ConsultaVisita.html?visitId=' + encodeURIComponent(v.id), 'Retomar consulta')).join('')}</div>` : ''}
      ${appointments.length ? `<div><h2 class="text-title-md">Citas pendientes</h2>${appointments.map(a => row([a.date === today ? 'Hoy' : formatIsoDateEs(a.date), a.time, a.vet, a.reason, a.status].join(' · '), '../cita/Cita.html?appointmentId=' + encodeURIComponent(a.id), 'Ver cita')).join('')}</div>` : ''}
      <div class="rounded bg-light-surface-container-low p-gutter-md space-y-1"><h2 class="text-title-md">${apt ? 'Consulta de la cita seleccionada' : follow ? 'Consulta de seguimiento' : 'Consulta independiente'}</h2>
      <p class="text-body-sm">${escHtml(source)}</p>${follow ? `<p class="text-body-sm">Seguimiento: ${escHtml(follow.reason || follow.id)}</p>` : ''}
      ${relevant ? '<p class="text-body-sm font-semibold">Iniciar consulta creará un registro nuevo. No cerrará las consultas abiertas ni modificará otras citas.</p>' : ''}</div>`}
      <div id="start-error" hidden></div>
      <div class="flex justify-end gap-3"><a id="cancel-visit-start" class="rounded border border-light-outline-variant px-4 py-2 text-label-lg" href="${escHtml(backBtn.href)}">Cancelar</a>
      ${invalid ? '' : '<button type="button" id="confirm-visit-start" class="rounded bg-light-primary text-light-on-primary px-4 py-2 text-label-lg hover:bg-light-primary-container">Iniciar consulta</button>'}</div>
    </div></div>`;
  if (invalid) return;
  const button = review.querySelector('#confirm-visit-start');
  const revision = localStorage.getItem(STORAGE_KEY);
  const direct = !open.length && !appointments.length;
  if (direct) review.hidden = true;
  function warn(message) {
    review.hidden = false;
    const alert = review.querySelector('#start-error');
    alert.hidden = false;
    alert.setAttribute('role','alert');
    alert.textContent = message + ' ';
    const reload = document.createElement('button');
    reload.className = 'text-light-primary underline';
    reload.textContent = 'Revisar de nuevo';
    reload.onclick = () => location.reload();
    alert.append(reload);
  }
  function start() {
    if (localStorage.getItem(STORAGE_KEY) !== revision) {
      warn('Los datos han cambiado. Comprueba las consultas y citas antes de continuar.');
      return;
    }
    const visit = createVisitFor({pet, apt, followupId});
    const next = { ...state, visits: [visit, ...state.visits], appointments: state.appointments.map(a => a.id === apt?.id ? {...a, status:'En consulta'} : a) };
    economicDrafts(next).sync(visit);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    const query = new URLSearchParams(location.search);
    query.delete('mode');
    query.delete('followupId');
    query.set('visitId',visit.id);
    location.replace('ConsultaVisita.html?' + query);
  }
  async function requestStart() {
    if (button.disabled) return;
    button.disabled = true;
    try {
      if (navigator.locks) await navigator.locks.request(STORAGE_KEY + ':start-visit', start);
      else start();
    } catch { warn('No se pudo confirmar el inicio de la consulta.'); }
  }
  button.addEventListener('click', requestStart);
  if (direct) requestStart();
}
