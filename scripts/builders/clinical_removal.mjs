// Función de navegador compartida por Cita y Consulta / Visita.
export function clinicalRemoval(kind, record) {
  if (!record) return;
  const isVisit = kind === 'visits';
  const label = isVisit ? 'consulta' : 'cita';
  const dialog = document.createElement('dialog');
  dialog.className = 'rounded-md p-gutter-xl text-light-on-surface shadow-lg';
  dialog.style.cssText = 'margin:auto;width:min(460px,92vw)';
  dialog.innerHTML = `<h2 class="text-title-md" id="delete-heading">Eliminar ${label}</h2>
    <p class="my-3 text-body-md" id="delete-target"></p><p id="delete-detail" class="text-body-sm" role="status"></p>
    <div class="flex justify-end gap-3 mt-5">
      <button autofocus type="button" id="cancel-clinical-delete" class="px-4 py-2 rounded border border-light-outline-variant text-label-lg">Cancelar</button>
      <button type="button" id="confirm-clinical-delete" class="px-4 py-2 rounded text-white text-label-lg" style="background:#b42318">Eliminar ${label}</button>
    </div>`;
  dialog.setAttribute('aria-labelledby','delete-heading');
  dialog.setAttribute('aria-describedby','delete-target delete-detail');
  document.body.append(dialog);
  const cancel = dialog.querySelector('#cancel-clinical-delete');
  const confirm = dialog.querySelector('#confirm-clinical-delete');
  const detail = dialog.querySelector('#delete-detail');
  dialog.querySelector('#delete-target').textContent = [getPetById(record.petId)?.name,record.id,record.date,record.time,record.vet].filter(Boolean).join(' · ');
  const stop = message => { detail.textContent=message; confirm.hidden=true; cancel.textContent='Cerrar'; cancel.focus(); };
  const changed = 'Los datos han cambiado. Recarga la página antes de continuar.';
  const signature = JSON.stringify(record);
  function check(commit) {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      const item = data?.[kind]?.find(r=>r.id===record.id);
      if (!item || JSON.stringify(item)!==signature || JSON.stringify(record)!==signature) return stop(changed);
      if (!isVisit) {
        if (data.visits.some(v=>v.appointmentId===item.id) || ['En consulta','Finalizada'].includes(item.status)) return stop('No se puede eliminar una cita en curso, finalizada o con una consulta vinculada.');
        if (data.followups?.some(f=>f.events?.some(e=>e.appointmentId===item.id))) return stop('Esta cita consta en el historial de un seguimiento. Puedes cancelarla en lugar de eliminarla.');
      } else {
        const apt = data.appointments.find(a=>a.id===item.appointmentId);
        const fields = ['weight','temp','hr','rr','trc','mucosa','anamnesis','exam','diagnosis','clinicMed','nextReview','rxText'];
        const hasLinked = Boolean(item.linkedSaleId || item.linkedGroomingId || (data.sales||[]).some(s=>s.fromVisitId===item.id) || (data.groomings||[]).some(g=>g.fromVisitId===item.id));
        const hasWork = hasLinked || fields.some(k=>String(item[k]??'').trim()) || item.prescriptions?.length || item.tests?.length ||
          item.concepts?.some(c=>c.name!=='Consulta clínica general' || c.qty!==1 || c.unitPrice!==38 || c.refId) || item.concepts?.length>1 ||
          (item.reason && item.reason!==apt?.reason) || item.createdFollowupId || data.followups?.some(f=>f.events?.some(e=>e.visitId===item.id));
        const docs=data.invoices.filter(i=>i.id===item.invoiceId || i.visitId===item.id || i.origin==='Consulta / Visita · '+item.id);
        const draft=docs[0];
        const safe=!item.invoiceId && !draft || docs.length===1 && draft.id===item.invoiceId && draft.visitId===item.id && draft.isDraft && !draft.paidAmount &&
          !data.sales.some(s=>s.invoiceId===draft.id) && !data.visits.some(v=>v!==item && v.invoiceId===draft.id) && draft.items.length===1 && draft.items[0].desc==='Consulta clínica general' && draft.items[0].qty===1 && draft.items[0].unitPrice===38;
        if (item.status!=='En consulta' || !safe || item.billingStatus!=='Borrador' || hasWork) return stop('Solo se pueden eliminar consultas abiertas por error, sin datos clínicos, recetas, pruebas, cobros ni facturas emitidas.');
        if(draft) data.invoices=data.invoices.filter(i=>i!==draft);
        if (item.appointmentId) {
          if (!apt || apt.petId!==item.petId || apt.status!=='En consulta' || !['Programada','Confirmada','En espera'].includes(item.previousAppointmentStatus) || data.visits.some(v=>v.id!==item.id && v.appointmentId===apt.id)) return stop('No se puede recuperar con seguridad el estado anterior de la cita.');
          apt.status = item.previousAppointmentStatus;
          detail.textContent = 'La cita '+apt.id+' volverá a «'+apt.status+'». ';
        }
      }
      if (!commit) { detail.textContent += '¿Eliminar esta '+label+'? Esta acción no se puede deshacer.'; return; }
      const number = Number(item.id.split('-').at(-1));
      data.clinicalCounters ??= {};
      if (Number.isSafeInteger(number)) data.clinicalCounters[kind] = Math.max(data.clinicalCounters[kind] || 0, number);
      data[kind] = data[kind].filter(r=>r.id!==record.id);
      localStorage.setItem(STORAGE_KEY,JSON.stringify(data));
      location.replace('../agenda-principal/AgendaPrincipal.html');
    } catch { stop('No se pudo completar la operación. Revisa los datos antes de intentarlo de nuevo.'); }
  }
  cancel.onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  confirm.onclick = async () => {
    if (confirm.disabled || confirm.hidden) return;
    confirm.disabled = true;
    const remove = () => { if (dialog.open) check(true); };
    try {
      if (navigator.locks) await navigator.locks.request(STORAGE_KEY + ':start-visit',remove);
      else remove();
    } catch { stop(changed); }
  };
  dialog.showModal();
  check(false);
}
