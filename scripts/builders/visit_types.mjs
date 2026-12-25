// Shared by the clinic, appointments, visits, history and batch operations.
export function visitCatalog(state) {
  const key = s => s.trim().replace(/\s+/g,' ').toLocaleLowerCase('es');
  const records = () => [...state.appointments, ...state.visits];
  const old = 'Consulta general / Traumatología';
  const types = state.appointmentTypes;
  if (!types.length || typeof types[0] === 'string') {
    const names = types.splice(0);
    function add(name, active) {
      if (!name || types.some(t => key(t.name) === key(name))) return;
      types.push({id:crypto.randomUUID(), name, active, preventive:name==='Vacunación y desparasitación'});
    }
    for (const name of names) {
      if (name === old) { add('Consulta general',true); add('Traumatología',true); }
      else add(name,true);
    }
    if (!types.length) add('Consulta general',true);
    state.defaultVisitType = types[0].id;
    for (const r of records()) add(r.type,false);
  }
  const archived = state.archivedAppointmentTypes ??= [];
  const byId = id => types.find(t=>t.id===id) || archived.find(t=>t.id===id);
  const active = () => types.filter(t=>t.active);
  const standard = () => active().find(t=>t.id===state.defaultVisitType) || active()[0];
  function fields(t=standard()) {
    t.used=true;
    return {typeId:t.id,type:t.name};
  }
  for (const r of records()) {
    if (!r.typeId && r.type) r.typeId = types.find(t=>key(t.name)===key(r.type))?.id;
    if (r.typeId) { const t=byId(r.typeId); if(t) t.used=true; }
  }
  const actor = state.clinic.activeUser.staffId;
  const access = state.userAccess?.[actor] ?? (actor==='vet1' ? {enabled:true,level:'Administrador'} : {});
  const admin = typeof isAdminSession === 'function'
    ? isAdminSession()
    : (actor==='principal' || (access.enabled===true && access.level==='Administrador' && state.staff.some(s=>s.id===actor && s.active!==false)));
  function options(select, saved, preferred) {
    const selected = preferred || saved?.typeId || standard().id;
    select.replaceChildren();
    for(const t of active()) select.add(new Option(t.name,t.id));
    if(saved?.type && (!byId(saved.typeId)?.active || saved.type!==byId(saved.typeId)?.name)) {
      select.add(new Option(saved.type+' · histórico','historic'));
      if(selected===saved.typeId || selected==='historic') { select.value='historic'; return; }
    }
    select.value = byId(selected)?.active ? selected : standard().id;
  }
  function read(select,saved) {
    return select.value==='historic' ? {type:saved.type,typeId:saved.typeId} : fields(byId(select.value));
  }
  function batch(preventive) { return fields(preventive ? active().find(t=>t.preventive) : standard()); }
  const used = t => t.used || records().some(r=>r.typeId===t.id);
  function deletionBlock(t) {
    if(types.length<=1) return 'Debe quedar al menos un tipo.';
    if(t===standard()) return 'Tipo predeterminado';
    return '';
  }
  function archive(t) {
    const index=types.indexOf(t);
    if(!admin || index<0 || deletionBlock(t)) return false;
    t.active=false;
    t.deletedAt=new Date().toISOString();
    archived.push(t);
    types.splice(index,1);
    return true;
  }
  return {types, archived, archive, deletionBlock, key, active, standard, byId, fields, batch, options, read, admin, used};
}

export function visitManager(list, refresh=()=>{}) {
  const {types,standard,deletionBlock,admin,key} = catalog;
  if(!admin) { list.textContent='Solo los administradores pueden gestionar los tipos de cita / visita.'; return; }
  const primary='h-9 px-4 rounded bg-light-primary text-light-on-primary text-label-lg';
  const plain='h-9 px-3 rounded border border-light-outline-variant text-label-md';
  const card='rounded-md border border-light-outline-variant bg-light-surface-container-lowest';
  const grid='grid grid-cols-[76px_minmax(0,1fr)_110px_130px_32px] gap-2 items-center px-3 py-2';
  function confirmRemoval(target) {
    if(!target || deletionBlock(target)) return;
    const modal=document.createElement('dialog');
    modal.dataset.archive='';
    modal.className='m-auto w-[min(440px,92vw)] rounded-md text-light-on-surface backdrop:bg-black/40';
    modal.setAttribute('aria-labelledby','type-delete-title');
    modal.setAttribute('aria-describedby','type-delete-description');
    modal.innerHTML=`<div class="${card} p-5 space-y-4 text-body-sm">
      <h2 id="type-delete-title" class="font-headline text-title-md">Eliminar tipo de cita / visita</h2>
      <p id="type-delete-description" class="break-words">¿Eliminar <strong>«${escHtml(target.name)}»</strong> del listado? Las citas y los historiales conservarán el texto original.</p>
      <div class="flex gap-2 justify-end">
        <button type="button" data-cancel autofocus class="${plain}">Cancelar</button>
        <button type="button" data-confirm class="h-9 px-4 rounded bg-status-cancelled-fg text-white text-label-lg inline-flex items-center gap-1"><span aria-hidden="true" class="material-symbols-outlined text-[16px]">delete</span>Eliminar</button>
      </div></div>`;
    document.body.append(modal);
    modal.onclose=()=>modal.remove();
    modal.querySelector('[data-cancel]').onclick=()=>modal.close();
    modal.querySelector('[data-confirm]').onclick=()=>{
      modal.close();
      if(catalog.archive(target)) commit('Tipo eliminado.','[data-new]');
    };
    modal.showModal();
  }
  function commit(message,focus) {
    saveState(state); refresh(); draw();
    list.querySelector('[role=status]').textContent=message;
    if(focus) list.querySelector(focus)?.focus({preventScroll:true});
  }
  function draw() {
    const preferred=standard();
    list.innerHTML=`<div class="${card} overflow-x-auto"><div class="flex items-center p-3 gap-4">
      <h2 class="font-headline text-title-md shrink-0">Tipos de cita / visita</h2>
      <p class="text-label-md text-light-on-surface-variant">Puede eliminar o modificar el texto de cualquier elemento, pero los historiales conservarán el texto original guardado.</p>
      <button type="button" data-new class="${primary} ml-auto shrink-0">+ Nuevo tipo</button></div>
      <div class="${grid} text-label-md bg-light-surface-container-low"><span>Orden</span><span>Denominación</span><span class="text-center">Estado</span><span class="text-center">Predeterminado</span><span></span></div>
      ${types.map((t,i)=>`<div data-type-row="${i}" class="${grid} border-t border-light-outline-variant text-body-sm hover:bg-light-surface-container-low">      <div class="flex">${[-1,1].map(d=>`<button type="button" class="w-8 h-8 rounded hover:bg-light-surface-container disabled:opacity-25" data-move="${d}" data-index="${i}" aria-label="${d<0?'Subir':'Bajar'} ${escHtml(t.name)}" ${types[i+d]?'':'disabled'}>${d<0?'↑':'↓'}</button>`).join('')}</div>
      <button type="button" data-edit="${i}" title="Doble clic para editar" class="text-left min-w-0 break-words py-1 hover:underline">${escHtml(t.name)}</button>
      <button type="button" data-toggle="${i}" aria-pressed="${t.active}" ${preferred===t?'disabled':''} class="text-label-md py-1 enabled:hover:underline ${t.active?'text-light-primary':'text-light-on-surface-variant'}">${t.active?'Activo':'Desactivado'}</button>
      <input type="radio" name="preferred" value="${i}" aria-label="Predeterminado: ${escHtml(t.name)}" class="justify-self-center w-4 h-4 accent-light-primary enabled:cursor-pointer" ${preferred===t?'checked':''} ${t.active?'':'disabled'}>
      <button type="button" data-remove="${i}" title="${deletionBlock(t)||'Eliminar'}" aria-label="Eliminar ${escHtml(t.name)}" ${deletionBlock(t)?'disabled':''} class="w-8 h-8 inline-flex items-center justify-center rounded text-status-cancelled-fg enabled:hover:bg-status-cancelled-bg disabled:text-light-outline disabled:opacity-45 disabled:cursor-not-allowed"><span class="material-symbols-outlined text-[16px]">delete</span></button></div>`).join('')}</div><p role="status" class="mt-2 text-label-md text-light-primary"></p>`;
  }
  function edit(current) {
    const modal=document.createElement('dialog');
    modal.className='m-auto w-[min(440px,92vw)] rounded-md text-light-on-surface backdrop:bg-black/40';
    modal.setAttribute('aria-labelledby','type-name-heading');
    modal.innerHTML=`<form class="${card} p-5 space-y-4 text-body-sm"><h2 id="type-name-heading" class="font-headline text-title-md">${current?'Editar tipo':'Nuevo tipo'}</h2>
      <label class="block">Denominación<input name="label" required maxlength="90" class="block mt-1 w-full h-9 border border-light-outline-variant rounded px-3 bg-light-surface-container-low"></label>
      <p role="alert" class="text-status-urgent-fg empty:hidden"></p><div class="flex gap-2 justify-end">
      <button type="button" data-cancel class="${plain}">Cancelar</button><button type="submit" class="${primary}">Guardar</button></div></form>`;
    document.body.append(modal);
    const form=modal.querySelector('form'), label=form.elements.label;
    label.value=current?.name||'';
    modal.onclose=()=>modal.remove();
    form.querySelector('[data-cancel]').onclick=()=>modal.close();
    modal.showModal(); label.select();
    form.onsubmit=e=>{
      e.preventDefault(); const name=label.value.trim().replace(/\s+/g,' ');
      if(!name || types.some(t=>t!==current && key(t.name)===key(name))) {
        form.querySelector('[role=alert]').textContent=name?'Ya existe un tipo con ese nombre.':'Escribe una denominación.'; return;
      }
      const t=current||{id:crypto.randomUUID(),active:true};
      if(!current) types.push(t);
      t.name=name;
      modal.close();
      commit('Tipo guardado.',`[data-edit="${types.indexOf(t)}"]`);
    };
  }
  list.ondblclick=e=>{
    const row=e.target.closest('[data-type-row]');
    if(row && !e.target.closest('input,button:not([data-edit])')) edit(types[row.dataset.typeRow]);
  };
  list.onchange=e=>{
    if(!e.target.matches('input[name=preferred]:checked')) return;
    const type=types[e.target.value];
    if(!type?.active) return;
    state.defaultVisitType=type.id;
    commit('Predeterminado actualizado.','input[name=preferred]:checked');
  };
  list.onclick=e=>{
    const b=e.target.closest('button'); if(!b||b.disabled)return;
    if(b.hasAttribute('data-new')) edit();
    else if(b.dataset.edit!==undefined && e.detail===0) edit(types[b.dataset.edit]);
    else if(b.dataset.toggle!==undefined) {
      const type=types[b.dataset.toggle];
      if(type===standard()) return;
      type.active=!type.active;
      commit(type.active?'Tipo activado.':'Tipo desactivado.',`[data-toggle="${b.dataset.toggle}"]`);
    }
    else if(b.dataset.remove!==undefined) confirmRemoval(types[b.dataset.remove]);
    else if(b.dataset.move){const i=Number(b.dataset.index),j=i+Number(b.dataset.move); [types[i],types[j]]=[types[j],types[i]];commit('Orden guardado.');}
  };
  draw();
}

export function typeShortcut(select,record) {
  if(!catalog.admin)return;
  const btn=document.createElement('button');
  btn.type='button'; btn.title='Gestionar tipos de cita / visita'; btn.setAttribute('aria-label',btn.title);
  btn.className='shrink-0 w-9 h-9 rounded border border-light-outline-variant text-light-primary material-symbols-outlined'; btn.textContent='settings';
  const row=document.createElement('div'); row.className='flex items-center gap-2'; select.before(row); select.style.minWidth='0'; row.append(select,btn);
  const dialog=document.createElement('dialog'); dialog.className='m-auto p-5 rounded-md bg-light-surface text-light-on-surface backdrop:bg-black/40';
  dialog.style.width='min(980px,95vw)'; dialog.style.maxHeight='90vh'; dialog.setAttribute('aria-label',btn.title);
  dialog.innerHTML='<div class="flex justify-end mb-3"><button type="button" class="text-label-lg text-light-primary">Cerrar ✕</button></div><section></section>';
  document.body.append(dialog); dialog.querySelector('button').onclick=()=>dialog.close();
  btn.onclick=()=>{visitManager(dialog.querySelector('section'),()=>catalog.options(select,record,select.value));dialog.showModal();};
}

export function typeRuntime(editor=false) {
  return `const migrateTypes=typeof state.appointmentTypes[0] !== 'object';\nconst catalog=(${visitCatalog.toString()})(state);\nif(migrateTypes) saveState(state);\n${editor?visitManager.toString()+'\n'+typeShortcut.toString():''}`;
}
