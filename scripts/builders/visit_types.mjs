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
  const byId = id => types.find(t=>t.id===id);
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
  const admin = actor==='principal' || (access.enabled===true && access.level==='Administrador' && state.staff.some(s=>s.id===actor && s.active!==false));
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
  return {types, key, active, standard, byId, fields, batch, options, read, admin, used};
}

export function visitManager(list, editor, refresh=()=>{}) {
  const {types,standard,byId,used,admin,key} = catalog;
  if(!admin) { list.textContent='Solo los administradores pueden gestionar los tipos de cita / visita.'; editor.hidden=true; return; }
  const primary='h-9 px-4 rounded bg-light-primary text-light-on-primary text-label-lg';
  const plain='h-9 px-3 rounded border border-light-outline-variant text-label-md';
  const card='rounded-md border border-light-outline-variant bg-light-surface-container-lowest';
  const grid='grid grid-cols-[76px_minmax(0,1fr)_70px_32px] gap-2 items-center px-3 py-2';
  function deletionBlock(t) {
    if(types.length<=1) return 'Debe quedar al menos un tipo.';
    if(t===standard()) return 'Tipo predeterminado';
    if(used(t)) return 'Tipo utilizado: puedes desactivarlo.';
    return '';
  }
  let selected=standard().id;
  function commit(message) {
    saveState(state); refresh(); draw(); list.querySelector('[role=status]').textContent=message;
  }
  function draw() {
    const current=byId(selected), isDefault=current===standard();
    list.innerHTML=`<div class="${card}"><div class="flex items-center justify-between p-3 gap-2"><h2 class="font-headline text-title-md">Tipos de cita / visita</h2><button type="button" data-new class="${primary}">+ Nuevo tipo</button></div>
      <div class="${grid} text-label-md bg-light-surface-container-low"><span>Orden</span><span>Denominación</span><span>Estado</span></div>
      ${types.map((t,i)=>`<div class="${grid} border-t border-light-outline-variant text-body-sm ${current===t?'bg-light-primary-container':''}">
      <div class="flex">${[-1,1].map(d=>`<button type="button" class="w-8 h-8 rounded hover:bg-light-surface-container disabled:opacity-25" data-move="${d}" data-index="${i}" aria-label="${d<0?'Subir':'Bajar'} ${escHtml(t.name)}" ${types[i+d]?'':'disabled'}>${d<0?'↑':'↓'}</button>`).join('')}</div>
      <button type="button" data-edit="${i}" class="text-left break-words py-1 hover:underline">${escHtml(t.name)} ${t===standard()?'<span class="text-light-primary text-label-sm">★ Predeterminado</span>':''}</button>
      <span class="text-label-md ${t.active?'text-light-primary':'text-light-outline'}">${t.active?'Activo':'Inactivo'}</span>
      <button type="button" data-remove="${i}" title="${deletionBlock(t)||'Eliminar'}" aria-label="Eliminar ${escHtml(t.name)}" ${deletionBlock(t)?'disabled':''} class="w-8 h-8 inline-flex items-center justify-center rounded text-status-cancelled-fg enabled:hover:bg-status-cancelled-bg disabled:text-light-outline disabled:opacity-45 disabled:cursor-not-allowed"><span class="material-symbols-outlined text-[16px]">delete</span></button></div>`).join('')}</div><p role="status" class="mt-2 text-label-md text-light-primary"></p>`;
    editor.innerHTML=`<form class="${card} p-4 space-y-4 text-body-sm"><h2 class="font-headline text-title-md">${current?'Editar tipo':'Nuevo tipo'}</h2>
      <label class="block">Denominación<input name="label" required maxlength="90" class="block mt-1 w-full h-9 border border-light-outline-variant rounded px-3 bg-light-surface-container-low" value="${escHtml(current?.name||'')}"></label>
      <label class="flex gap-2 items-center"><input name="enabled" type="checkbox" ${current?.active===false?'':'checked'} ${isDefault?'disabled':''}>Activo</label>
      <label class="flex gap-2 items-center"><input name="preferred" type="checkbox" ${isDefault?'checked disabled':''}>Predeterminado</label>
      ${current && !isDefault && used(current)?'<p class="text-light-on-surface-variant text-label-md">Tipo utilizado, en los historiales se conservará el texto original.</p>':''}
      <p role="alert" class="text-status-urgent-fg"></p><div class="flex gap-2 flex-wrap justify-end">
      <button type="button" data-cancel class="${plain}">Cancelar</button><button class="${primary}">Guardar</button></div></form>`;
    const form=editor.querySelector('form'), {label,enabled,preferred}=form.elements;
    preferred.onchange=()=>{if(preferred.checked)enabled.checked=true;};
    enabled.onchange=()=>{if(!enabled.checked)preferred.checked=false;};
    form.querySelector('[data-cancel]').onclick=()=>{selected=current?.id||standard().id; draw();};
    form.onsubmit=e=>{
      e.preventDefault(); const name=label.value.trim().replace(/\s+/g,' ');
      if(!name || types.some(t=>t!==current && key(t.name)===key(name))) {
        form.querySelector('[role=alert]').textContent=name?'Ya existe un tipo con ese nombre.':'Escribe una denominación.'; return;
      }
      const t=current||{id:crypto.randomUUID()};
      if(!current) types.push(t);
      t.name=name; t.active=enabled.checked; selected=t.id;
      if(preferred.checked) state.defaultVisitType=t.id;
      commit('Tipo guardado.');
    };
  }
  list.onclick=e=>{
    const b=e.target.closest('button'); if(!b||b.disabled)return;
    if(b.hasAttribute('data-new')) { selected=null; draw(); editor.querySelector('input').focus(); }
    else if(b.dataset.remove!==undefined) {
      const target=types[b.dataset.remove];
      if(!target || deletionBlock(target) || !confirm('¿Eliminar «'+target.name+'»?')) return;
      types.splice(types.indexOf(target),1);
      if(selected===target.id) selected=standard().id;
      commit('Tipo eliminado.');
    }
    else if(b.dataset.edit!==undefined){selected=types[b.dataset.edit].id;draw();}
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
  dialog.innerHTML='<div class="flex justify-end mb-3"><button type="button" class="text-label-lg text-light-primary">Cerrar ✕</button></div><div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_330px]"><section></section><aside></aside></div>';
  document.body.append(dialog); dialog.querySelector('button').onclick=()=>dialog.close();
  btn.onclick=()=>{visitManager(dialog.querySelector('section'),dialog.querySelector('aside'),()=>catalog.options(select,record,select.value));dialog.showModal();};
}

export function typeRuntime(editor=false) {
  return `const migrateTypes=typeof state.appointmentTypes[0] !== 'object';\nconst catalog=(${visitCatalog.toString()})(state);\nif(migrateTypes) saveState(state);\n${editor?visitManager.toString()+'\n'+typeShortcut.toString():''}`;
}
