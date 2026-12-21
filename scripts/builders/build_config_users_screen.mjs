import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../prototype');
const qrLib=fs.readFileSync(new URL('../vendor/qrcode-generator.js',import.meta.url),'utf8');
function usersView() {
  const $ = id => document.getElementById(id);
  const actor = state.clinic?.activeUser?.staffId;
  const principal = 'principal';
  initShell();
  const staff = id => state.staff.find(s=>s.id===id);
  const record = id => id===principal ? state.principalAccount || {} : state.userAccess?.[id] || {};
  const name = id => id===principal ? record(id).name || 'administrador' : staff(id)?.name;
  const level = id => id===principal ? 'Administrador' : record(id).level;
  const active = id => id===principal || !!staff(id) && staff(id).active!==false;
  const allowed = id => id===principal || active(id) && record(id).enabled===true;
  const admin = () => allowed(actor) && level(actor)==='Administrador';
  const panel = $('users-detail'), modal=$('users-modal');
  const levels = {
    Administrador: 'Gestionar la clínica, el personal, la facturación y los accesos. No puede consultar contraseñas ni códigos de otras personas.',
    Veterinario: 'Gestionar citas, historias clínicas, consultas, recetas y hospitalización. Sin gestión de accesos.',
    'Auxiliar veterinario': 'Gestionar citas, fichas y cuidados pautados. No puede emitir recetas ni administrar usuarios.',
    Administrativo: 'Gestionar citas, clientes, ventas, facturación y caja. No puede modificar historias clínicas ni administrar usuarios.'
  };
  // Datos de la sesión ficticia. Nunca reemplazar un acceso que el usuario ya haya editado.
  state.userAccess ||= {};
  state.userAccess.vet1 ??= {level:'Administrador',enabled:true,lastLogin:'17/12/2026 08:15',security:{passwordConfigured:true}};
  state.userAccess.vet2 ??= {level:'Veterinario',enabled:true,lastLogin:'16/12/2026 17:20',security:{passwordConfigured:true,twoFactorEnabled:true}};
  if(actor===principal){
    state.clinic.activeUser={staffId:principal,name:name(actor),initials:'AP'};
    $('header-user-name').textContent=name(actor); $('header-user-initials').textContent='AP';
  }
  let snapshot=localStorage.getItem(STORAGE_KEY);
  function fresh(){
    if(snapshot===localStorage.getItem(STORAGE_KEY))return true;
    panel.replaceChildren(); modal.remove(); location.reload(); return false;
  }
  function persist(){
    if(!fresh())return false;
    try {snapshot=JSON.stringify(state);localStorage.setItem(STORAGE_KEY,snapshot);return true;}
    catch {panel.textContent='No se pudieron guardar los cambios. Recarga la página.';return false;}
  }
  window.addEventListener('storage',e=>{if(e.key===STORAGE_KEY||e.key===null)fresh()});
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  window.addEventListener('pagehide',()=>{panel.replaceChildren();modal.replaceChildren()});
  let selected=actor;
  const button=(id,label,primary=false)=>`<button id="${id}" type="button" class="rounded px-3 py-2 text-label-lg ${primary?'bg-light-primary text-white':'text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low'}">${label}</button>`;
  const grid='xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_100px_100px_105px] gap-2 px-3 items-center';
  const identity=id=>`<h2 class="font-headline text-title-md break-words">${escHtml(name(id))}</h2><p class="text-body-sm text-light-outline">${escHtml(id===principal?'Administrador principal':staff(id)?.category||'Personal')}</p>`;
  function show(title,body,confirm,accept){
    modal.innerHTML=`<h2 id="modal-heading" class="font-headline text-title-md">${title}</h2><div class="my-4 space-y-3 text-body-sm">${body}</div><div class="flex flex-wrap gap-2 justify-end">${button('modal-close',confirm?'Cancelar':'Cerrar')}${confirm?button('confirm-reset',confirm,true):''}</div>`;
    $('modal-close').onclick=()=>{modal.close();modal.replaceChildren()};
    if(confirm)$('confirm-reset').onclick=()=>{modal.close();accept()};
    modal.showModal();
  }
  modal.onclose=()=>modal.replaceChildren();
  function permissions(){
    const chosen=$('user-level')?.value || level(selected);
    show('Permisos por nivel',Object.entries(levels).map(([key,text])=>`<section class="rounded p-3 ${key===chosen?'bg-light-surface-container-low border border-light-primary':''}"><strong>${key}</strong><p>${text}</p></section>`).join(''));
  }
  function row(id){
    const a=record(id),ok=allowed(id),off=!active(id),sec=a.security||{};
    const factor=!ok?'—':sec.twoFactorEnabled?'Activado':a.requireFactor||sec.factorReset?'Pendiente':'Desactivado';
    const badge=off?'bg-red-50 text-red-800':ok?'bg-emerald-50 text-emerald-800':'bg-slate-100 text-slate-700';
    const date=String(a.lastLogin||'Sin registro').split(' ');
    return `<button type="button" ${id===principal?'id="principal-admin-row"':''} data-user-id="${escHtml(id)}" aria-pressed="${selected===id}" class="w-full text-left grid grid-cols-1 ${grid} py-3 text-body-sm ${selected===id?'bg-light-secondary-container/35':'hover:bg-light-surface-container-low'}">
      <span class="min-w-0"><span class="block font-medium break-words">${escHtml(name(id))}</span><span class="block text-label-sm text-light-outline">${id===principal?'Cuenta permanente':escHtml(staff(id).category||'Personal')}${actor===id?' · Tú':''}</span></span>
      <span class="break-words">${escHtml(level(id)||'Sin asignar')}</span><span class="justify-self-start text-label-sm rounded-full px-2 py-1 ${badge}">${off?'De baja':ok?'Autorizado':'Sin acceso'}</span>
      <span class="text-label-sm ${factor==='Pendiente'?'text-amber-800':''}"><span class="xl:hidden">Doble factor: </span>${factor}</span>
      <span class="text-label-sm"><span class="xl:hidden">Último acceso: </span>${date.map(escHtml).join(a.lastLogin?'<br>':' ')}</span></button>`;
  }
  function render(){
    if(!allowed(actor)){$('users-layout').textContent='Esta cuenta no tiene acceso. Consulta con el administrador de la clínica.';return;}
    if(admin()){
      const q=$('users-search').value.trim().toLocaleLowerCase('es');
      const ids=[principal,...state.staff.slice().sort((a,b)=>a.name.localeCompare(b.name,'es')).map(s=>s.id)].filter(id=>[name(id),level(id),id===principal?'Administrador principal':staff(id).category].join(' ').toLocaleLowerCase('es').includes(q));
      if(!ids.includes(selected))selected=ids[0];
      $('users-list').innerHTML=ids.map(row).join('') || '<p class="p-4 text-body-sm">No hay usuarios que coincidan con la búsqueda.</p>';
    }
    if(!selected){panel.textContent='Prueba con otro nombre o nivel de acceso.';return;}
    if(selected===actor){
      panel.innerHTML=`<div><p class="text-label-sm uppercase text-light-primary">Mi seguridad</p>${identity(actor)}</div><p class="text-body-sm">${escHtml(level(actor))} · Solo tú puedes configurar tu contraseña y tu doble factor.</p>${actor===principal?renameForm():''}<div id="user-security"></div>`;
      if(actor===principal)bindRename();
      renderSecurity();return;
    }
    if(!admin())return;
    if(selected===principal){
      panel.innerHTML=`${identity(principal)}<p class="text-body-sm">Cuenta permanente. No se puede eliminar, desactivar ni cambiar de nivel.</p>${renameForm()}<p class="text-body-sm">Solo el titular puede gestionar su seguridad.</p>`;bindRename();return;
    }
    manage(selected);
  }
  function renameForm(){return `<form id="principal-name-form" class="space-y-2"><label class="text-label-md" for="principal-name-input">Nombre de usuario</label><input id="principal-name-input" required maxlength="60" pattern=".*[^ ].*" class="w-full rounded border-light-outline-variant" value="${escHtml(name(principal))}"><button class="text-label-lg text-light-primary">Guardar nombre</button></form>`;}
  function bindRename(){$('principal-name-form').onsubmit=e=>{e.preventDefault();const n=$('principal-name-input').value.trim();if(!n||!admin())return;state.principalAccount={...record(principal),name:n};if(persist()){if(actor===principal)$('header-user-name').textContent=n;render();window.showGlobalToast('Nombre actualizado.')}};}
  function manage(id){
    const a=record(id),sec=a.security||{};
    panel.innerHTML=`<div>${identity(id)}</div><p class="text-body-sm break-words">${escHtml(staff(id).email||'Sin correo en la ficha de personal')}</p>`;
    if(!active(id)){panel.innerHTML+='<p class="text-red-800 text-body-sm">Empleado de baja. Acceso no disponible.</p>';return;}
    panel.innerHTML+=`<form id="user-access-form" class="space-y-3 text-body-sm"><div class="flex justify-between items-center"><label for="user-level">Nivel de acceso</label><button type="button" id="permissions" class="text-light-primary font-medium">Ver permisos</button></div>
      <select id="user-level" class="w-full rounded border-light-outline-variant text-body-sm"><option value="">Seleccionar nivel</option>${Object.keys(levels).map(l=>`<option ${a.level===l?'selected':''}>${l}</option>`).join('')}</select>
      <label class="flex gap-2 items-center"><input id="user-enabled" type="checkbox" ${allowed(id)?'checked':''}> Autorizar acceso</label>
      <label class="flex gap-2 items-center"><input id="required" type="checkbox" ${a.requireFactor?'checked':''}> Exigir doble factor</label>
      <p role="status" id="user-feedback" class="text-red-800"></p><button id="save-access" class="w-full rounded bg-light-primary text-white py-2 text-label-lg">Guardar acceso</button></form>
      <section class="space-y-3 pt-4 border-t border-light-outline-variant text-body-sm"><h3 class="font-headline text-title-sm">Recuperar acceso</h3><p>El titular configura su contraseña y sus códigos en «Mi seguridad».</p>
      ${allowed(id)?`${sec.passwordReset?'<p>Contraseña pendiente de renovación.</p>':button('reset-password','Restablecer contraseña')}${sec.twoFactorEnabled?button('reset-factor','Restablecer doble factor'):sec.factorReset||a.requireFactor?'<p>Doble factor pendiente de configurar.</p>':''}`:'<p>Autoriza primero el acceso.</p>'}</section>`;
    $('permissions').onclick=permissions;
    $('user-access-form').onsubmit=e=>{
      e.preventDefault();if(!admin()||id===actor||selected!==id)return;
      const level=$('user-level').value,enabled=$('user-enabled').checked;
      if(enabled&&!Object.hasOwn(levels,level)){$('user-feedback').textContent='Selecciona un nivel para autorizar el acceso.';return;}
      state.userAccess[id]={...a,level,enabled,requireFactor:$('required').checked};
      if(persist()){render();window.showGlobalToast('Acceso actualizado.');}
    };
    function reset(factor){
      const title=factor?'Restablecer doble factor':'Restablecer contraseña';
      show(title,`<strong>${escHtml(name(id))}</strong><p>Comprueba primero la identidad del empleado.</p><p>${factor?'El móvil anterior y los códigos de recuperación dejarán de servir. El titular deberá vincular su móvil de nuevo.':'El titular deberá crear una contraseña nueva en su próximo acceso. El doble factor no cambiará.'}</p>`,'Restablecer',()=>{
        if(!admin()||selected!==id||actor===id||!allowed(id)||!fresh())return;
        a.security={...sec,...(factor?{twoFactorEnabled:false,factorReset:true}:{passwordConfigured:false,passwordReset:true})};
        if(persist()){render();window.showGlobalToast('Restablecimiento solicitado.');}
      });
    }
    if($('reset-password'))$('reset-password').onclick=()=>reset(false);
    if($('reset-factor'))$('reset-factor').onclick=()=>reset(true);
  }
  function randomText(n){return Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[v%32]).join('');}
  function drawQR(canvas){
    const qr=qrcode(0,'M');
    qr.addData('otpauth://totp/VetElRocho:Demo?secret='+randomText(16)+'&issuer=VetElRocho');qr.make();
    const ctx=canvas.getContext('2d'),n=qr.getModuleCount(),size=Math.floor(270/(n+8)),offset=Math.floor((270-n*size)/2);
    ctx.fillStyle='white';ctx.fillRect(0,0,270,270);ctx.fillStyle='black';
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))ctx.fillRect(offset+j*size,offset+i*size,size,size);
  }
  function renderSecurity(){
    if(actor!==selected||!allowed(actor))return;
    const a=record(actor),security=a.security||{},required=a.requireFactor||security.factorReset;
    const container=$('user-security');
    const storeSecurity=updates=>{
      if(actor!==selected||!allowed(actor)||!fresh())return false;
      const updated={...a,security:{...security,...updates}};
      if(actor===principal)state.principalAccount=updated;else state.userAccess[actor]=updated;
      return persist();
    };
    container.innerHTML = `<div class="border-t border-light-outline-variant pt-gutter-md space-y-gutter-sm">
      <h3 class="font-headline text-title-sm">Contraseña y doble factor</h3>
      ${security.passwordReset?'<p class="text-amber-800 text-body-sm">Crea una nueva contraseña para recuperar el acceso.</p>':''}
      ${required?'<p class="text-body-sm text-amber-800">'+(security.twoFactorEnabled?'Doble factor obligatorio.':'Configura el doble factor para completar tu acceso.')+'</p>':''}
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
      <dialog id="security-factor-dialog" aria-labelledby="factor-heading" style="margin:auto" class="w-[420px] rounded-md p-5 text-light-on-surface backdrop:bg-black/40">
      <form id="security-factor-form" class="space-y-3">
        <h3 id="factor-heading" class="font-headline text-title-md">${security.twoFactorEnabled ? 'Desactivar doble factor' : 'Configurar doble factor'}</h3>
        <p class="text-body-sm text-light-on-surface-variant">${security.twoFactorEnabled ? 'Introduce el código de tu aplicación autenticadora para desactivar el doble factor.' : 'Abre la aplicación de autenticación en tu móvil, añade una cuenta y escanea este código QR.'}</p>
      ${security.twoFactorEnabled?'':'<canvas id="factor-qr" width="270" height="270" class="block mx-auto max-w-full h-auto" aria-label="Código QR de configuración"></canvas>'}
        <label for="security-code" class="block text-label-sm">Código de 6 dígitos</label><input id="security-code" type="text" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]{6}" required class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant font-mono text-body-sm" />
        <p id="security-factor-error" role="status" class="text-label-sm text-status-urgent-fg"></p>
        <div class="flex gap-2"><button type="submit" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md">${security.twoFactorEnabled ? 'Confirmar desactivación' : 'Activar doble factor'}</button><button type="button" id="security-factor-cancel" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md">Cancelar</button></div>
      </form></dialog>
      </div>`;
    const passwordForm = document.getElementById('security-password-form');
    const factorForm = document.getElementById('security-factor-form');
    const resetPasswordForm = () => { passwordForm.reset(); passwordForm.querySelectorAll('input[data-password], input[type="password"]').forEach(input => { input.type = 'password'; }); document.getElementById('security-password-error').textContent = ''; };
    document.getElementById('security-password-toggle').addEventListener('click', () => { passwordForm.hidden = !passwordForm.hidden; resetPasswordForm(); });
    document.getElementById('security-password-cancel').addEventListener('click', () => { resetPasswordForm(); passwordForm.hidden = true; });
    document.getElementById('security-show').addEventListener('change', event => { passwordForm.querySelectorAll('input[type="password"], input[data-password]').forEach(input => { input.dataset.password = 'true'; input.type = event.target.checked ? 'text' : 'password'; }); });
    passwordForm.addEventListener('submit', event => {
      event.preventDefault();
      const pass = document.getElementById('security-new').value;
      if (pass.length < 12) { document.getElementById('security-password-error').textContent = 'Usa al menos 12 caracteres.'; return; }
      if (pass !== document.getElementById('security-confirm').value) { document.getElementById('security-password-error').textContent = 'Las contraseñas no coinciden.'; return; }
      if(!storeSecurity({passwordConfigured:true,passwordReset:false}))return;
      passwordForm.reset();render();
      if (window.showGlobalToast) window.showGlobalToast('Contraseña actualizada.');
    });
    const factorDialog = document.getElementById('security-factor-dialog');
    const toggle = document.getElementById('security-factor-toggle');
    toggle.disabled=!!(required&&security.twoFactorEnabled);
    toggle.setAttribute('aria-haspopup','dialog');
    toggle.setAttribute('aria-label', security.twoFactorEnabled ? 'Desactivar doble factor' : 'Configurar doble factor');
    toggle.addEventListener('click', () => {
      if(toggle.disabled||!fresh())return;
      if(!security.twoFactorEnabled)drawQR($('factor-qr'));
      resetPasswordForm(); passwordForm.hidden = true;
      factorDialog.showModal();
      document.getElementById('security-code').focus({preventScroll:true});
      factorDialog.scrollTop = 0;
    });
    factorDialog.addEventListener('close', () => {
      const canvas=factorDialog.querySelector('canvas');if(canvas)canvas.width=270;
      factorForm.reset();
      factorForm.querySelector('#security-factor-error').textContent = '';
    });
    document.getElementById('security-factor-cancel').addEventListener('click', () => factorDialog.close());
    factorForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!/^[0-9]{6}$/.test(document.getElementById('security-code').value)) { document.getElementById('security-factor-error').textContent = 'Introduce un código de seis dígitos.'; return; }
      if(toggle.disabled||!storeSecurity({twoFactorEnabled:!security.twoFactorEnabled,factorReset:false}))return;
      factorDialog.close();render();
      if(!security.twoFactorEnabled){
        const codes=Array.from({length:6},()=>randomText(5)+'-'+randomText(5));
        show('Códigos de recuperación','<p>Guárdalos ahora en un lugar seguro. Solo se muestran una vez. Cada código es de un solo uso.</p><div id="recovery" class="font-mono grid grid-cols-2 gap-3 p-3 bg-light-surface-container-low">'+codes.map(x=>'<span>'+x+'</span>').join('')+'</div>');
      }else window.showGlobalToast('Doble factor desactivado.');
    });
  }
  if(admin()){
    $('user-header').className='hidden xl:grid '+grid+' py-3 bg-light-surface-container-low border-b border-light-outline-variant text-label-sm text-light-outline';
    $('users-list').onclick=e=>{const row=e.target.closest('[data-user-id]');if(row){selected=row.dataset.userId;render();}};
    $('users-search').oninput=render;
    $('mine').onclick=()=>{$('users-search').value='';selected=actor;render();panel.focus()};
    $('all-permissions').onclick=permissions;
  } else {
    $('directory').remove();$('users-layout').className='max-w-lg mx-auto';
  }
  render();
}

const html = `${renderHead('Configuración · Usuarios').replace('</head>', '<link rel="icon" href="data:,"></head>')}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar('usuarios')}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <style>@media(max-width:1199px){header #header-new-task-btn,header #header-new-cita-btn,header #header-new-visit-btn{padding-inline:6px}header #header-clinic-name{display:none}header #header-user-name{max-width:95px;overflow-wrap:anywhere}}</style>
        <main class="flex-1 p-page-margin">
          <div id="users-layout" class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section id="directory" class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div><h1 class="font-headline text-headline-lg text-light-on-surface">Configuración · Usuarios</h1>
                  <p class="text-body-sm text-light-outline">Gestiona el acceso del equipo y revisa quién tiene el doble factor activado.</p></div>
                <button id="mine" class="inline-flex items-center gap-2 rounded border border-light-outline-variant px-3 py-2 text-light-primary text-label-lg"><span class="material-symbols-outlined">shield</span>Mi seguridad</button></div>
              <div class="flex flex-wrap gap-2 justify-between items-center"><input id="users-search" type="search" placeholder="Buscar usuario o nivel…" aria-label="Buscar usuario o nivel" class="h-9 w-56 px-3 rounded border-light-outline-variant text-body-sm"><button id="all-permissions" class="text-label-lg text-light-primary">Ver permisos</button></div>
              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div id="user-header"><span>Usuario</span><span>Nivel de acceso</span><span>Acceso</span><span>Doble factor</span><span>Último acceso</span></div>
                <div id="users-list" class="divide-y divide-light-outline-variant"></div>
              </div>
              <a href="../equipo-personal/EquipoPersonal.html" class="inline-flex items-center gap-1 text-label-lg text-light-primary"><span class="material-symbols-outlined text-[18px]">badge</span>Gestionar personal</a>
            </section>
            <aside id="users-detail" tabindex="-1" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>
        </main>
      </div>
    </div>
    <dialog id="users-modal" aria-labelledby="modal-heading" class="m-auto w-[460px] p-5 rounded-md text-light-on-surface backdrop:bg-black/40"></dialog>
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
