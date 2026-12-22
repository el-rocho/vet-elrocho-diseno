import fs from 'node:fs';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';

// Solo escenarios de diseño. No leer archivos ni solicitar secretos.
function applicationView() {
  const $ = id => document.getElementById(id);
  const app = state.applicationDemo ||= {hour:'02:00', days:30, version:'1.4.0'};
  const icon = name => `<span aria-hidden="true" class="material-symbols-outlined text-light-primary">${name}</span>`;
  const btn = (key,text,primary=false) => `<button type="button" data-action="${key}" class="rounded px-4 py-2 text-label-lg ${primary?'bg-light-primary text-white':'border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low'}">${text}</button>`;
  const field = (label,html) => `<label class="block space-y-1"><span class="block font-medium">${label}</span>${html}</label>`;
  const box = 'w-full rounded border border-light-outline-variant p-2 bg-white';
  const date = () => new Date().toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'});
  const last = () => escHtml(app.last || 'Hoy, 02:00');
  const updated = () => app.version === '1.4.1';
  const dialog = $('app-dialog');
  const showLogs = new URLSearchParams(location.search).get('tab') === 'logs';
  let selected = showLogs ? 'logs' : 'copies';
  function openLogs(){
    // Ejemplos independientes de la actividad y los datos del navegador.
    const events = [
      ['EV-108','2026-12-22 12:41:06','Ana Ruiz','Recetas','Modificación','Receta R-032','Estado','Borrador','Firmada'],
      ['EV-107','2026-12-22 12:35:10','Ana Ruiz','Recetas','Creación','Receta R-032','Estado',null,'Borrador'],
      ['EV-106','2026-12-22 11:52:31','Luis Gil','Facturación','Eliminación','Presupuesto P-045','Estado','Borrador',null],
      ['EV-105','2026-12-22 10:17:29','Luis Gil','Agenda','Modificación','Cita C-781','Hora','11:30','13:00'],
      ['EV-104','2026-12-21 18:02:12','Ana Ruiz','Historial clínico','Creación','Visita V-312','Tipo',null,'Revisión'],
      ['EV-103','2026-12-21 16:43:20','Luis Gil','Almacén','Modificación','Lote L-082','Unidades','24','22'],
      ['EV-102','2026-12-21 13:15:50','Administrador','Usuarios','Modificación','Usuario U-014','Acceso','Activo','Desactivado'],
      ['EV-101','2026-12-20 09:14:08','Luis Gil','Agenda','Eliminación','Cita C-770','Estado','Duplicada',null]
    ].map(([id,time,user,area,action,item,key,before,after])=>({id,time,user,area,action,item,key,before,after}));
    const filter = (key,label,all)=>field(label,`<select name="${key}" class="${box}"><option value="">${all}</option>${[...new Set(events.map(e=>e[key]))].sort().map(v=>`<option>${escHtml(v)}</option>`).join('')}</select>`);
    dialog.style.width='min(980px, 96vw)';
    dialog.addEventListener('close',()=>dialog.style.removeProperty('width'),{once:true});
    modal('Registro de actividad',`<form id="log-filters" class="grid gap-3 sm:grid-cols-3">
      ${field('Desde',`<input name="from" type="date" class="${box}">`)}${field('Hasta',`<input name="to" type="date" class="${box}">`)}
      ${field('Buscar',`<input name="query" type="search" placeholder="Referencia o ID del evento" class="${box}">`)}
      ${filter('area','Área','Todas')}${filter('user','Usuario','Todos')}${filter('action','Acción','Todas')}
    </form><div class="flex justify-between items-center"><span role="status" id="log-count"></span><button id="log-clear" class="text-light-primary font-semibold">Limpiar filtros</button></div>
    <div class="divide-y border rounded-md" id="log-list"></div>
    <div class="flex gap-3 justify-end items-center"><button id="log-prev" class="text-light-primary disabled:opacity-40">Anterior</button><span id="log-page"></span><button id="log-next" class="text-light-primary disabled:opacity-40">Siguiente</button></div>`);
    const form=$('log-filters'), size=5;
    let page=0;
    function draw(){
      const f=Object.fromEntries(new FormData(form));
      const invalid=f.from && f.to && f.from>f.to;
      const rows=events.filter(e=>(!f.from||e.time.slice(0,10)>=f.from)&&(!f.to||e.time.slice(0,10)<=f.to)&&
        ['area','user','action'].every(k=>!f[k]||f[k]===e[k])&&`${e.item} ${e.id}`.toLowerCase().includes(f.query.trim().toLowerCase()));
      const start=page*size, total=rows.length;
      $('log-count').textContent=invalid?'La fecha inicial debe ser anterior o igual a la final.':total?`Mostrando ${start+1}–${Math.min(start+size,total)} de ${total}`:'No hay eventos con estos filtros.';
      $('log-page').textContent=total?`${page+1}/${Math.ceil(total/size)}`:'';
      $('log-prev').disabled=!page;
      $('log-next').disabled=start+size>=total;
      $('log-list').hidden=!total;
      $('log-list').innerHTML=rows.slice(start,start+size).map(e=>{
        const [day,hour]=e.time.split(' ');
        const color=e.action==='Eliminación'?'text-red-700':e.action==='Creación'?'text-emerald-800':'text-light-primary';
        return `<details><summary class="cursor-pointer p-3 hover:bg-light-surface-container-low"><span class="inline-grid w-[94%] align-middle gap-2 sm:grid-cols-2 xl:grid-cols-4"><span class="tabular-nums">${day.split('-').reverse().join('/')} · ${hour}</span><span>${escHtml(e.user)}</span><strong class="${color}">${e.action}</strong><span>${escHtml(e.item)}</span></span></summary>
          <div class="bg-light-surface-container-low p-3"><p class="font-semibold mb-2">${e.id} · ${escHtml(e.area)} · ${escHtml(e.key)}</p><div class="grid sm:grid-cols-2 gap-2"><p>Antes: <b>${escHtml(e.before??'No existía')}</b></p><p>Después: <b>${escHtml(e.after??'Eliminado')}</b></p></div></div></details>`;
      }).join('');
    }
    form.onsubmit=e=>e.preventDefault();
    form.oninput=()=>{page=0;draw();};
    $('log-clear').onclick=()=>{form.reset();page=0;draw();};
    $('log-prev').onclick=()=>{page--;draw();};
    $('log-next').onclick=()=>{page++;draw();};
    draw();
  }
  function entries(){return [
    ['Mantenimiento',[
      ['copies','backup','Copias de seguridad',`Última copia verificada: ${last()}`,'Al día'],
      ['updates','system_update_alt','Actualizaciones',`Versión instalada: ${escHtml(app.version)}`,updated()?'Al día':app.checked?'Nueva versión':''] ,
      ['logs','history','Gestión de registros (logs)','Consultar quién hizo cada cambio y cuándo.',''],
      ['help','health_and_safety','Solucionar problemas','Comprobar la aplicación o recuperar datos.','']]],
    ['Conexiones con organismos oficiales',[
      ['cert','verified_user','VERI*FACTU',app.renewed?'Certificado electrónico renovado':'Certificado electrónico · Caduca en 12 días',app.renewed?'Válido':'Revisar'],
      ['pres','key','PRESVET','Acceso para comunicar prescripciones.',app.linked?'Conectado':'Sin configurar']]],
    ['Puesta en marcha',[
      ['setup','checklist','Asistente de instalación','Revisar la configuración inicial sin empezar de cero.',''],
      ['import','drive_folder_upload','Importar datos','Traer clientes y mascotas de otro programa.','']]]
  ];}
  function render(focus=false){
    const groups = entries();
    $('app-list').innerHTML = groups.map(([title,rows])=>`<section><h2 class="font-headline text-title-md mb-2">${title}</h2><div class="bg-white border border-light-outline-variant rounded-md divide-y divide-light-outline-variant overflow-hidden">${rows.map(([id,symbol,name,sub,status])=>`<button data-action="${id}" aria-controls="app-panel" aria-pressed="${selected===id}" class="flex items-center gap-3 p-4 w-full text-left hover:bg-light-surface-container-low ${selected===id?'bg-light-surface-container-low border-l-4 border-light-primary':''}">${icon(symbol)}<span class="flex-1"><strong class="block text-body-md font-semibold">${name}</strong><span class="text-body-sm text-light-on-surface-variant">${sub}</span></span>${status?`<span class="rounded-full px-2 py-1 text-label-sm ${status==='Revisar'?'bg-amber-100 text-amber-900':status==='Sin configurar'||status==='Nueva versión'?'bg-slate-100 text-slate-700':'bg-emerald-50 text-emerald-800'}">${status}</span>`:''}${icon('chevron_right')}</button>`).join('')}</div></section>`).join('');
    const [,symbol,name] = groups.flatMap(g=>g[1]).find(r=>r[0]===selected);
    const panels = {
      logs:`<p>Consulta las creaciones, modificaciones y eliminaciones por fecha, usuario o área.</p><p class="rounded bg-light-surface-container-low p-3">Abre un evento para comparar los valores anteriores y posteriores. Los registros son de solo lectura.</p>${btn('openLogs','Consultar registros',true)}`,
      copies:`<p>Se guardan las fichas, los historiales, los documentos y la configuración.</p><dl class="rounded bg-light-surface-container-low p-4 space-y-3">${[['Frecuencia','Todos los días a las '+escHtml(app.hour)],['Destino','Disco externo · Clínica'],['Conservar durante',escHtml(String(app.days))+' días']].map(([a,b])=>`<div><dt class="text-light-outline">${a}</dt><dd class="font-semibold">${b}</dd></div>`).join('')}</dl>${btn('plan','Cambiar programación')}<hr><p>La próxima copia se hará automáticamente. También puedes hacer una ahora.</p>${btn('backup','Hacer una copia ahora',true)}`,
      updates:`<p>Versión instalada: <b>${escHtml(app.version)}</b></p><p>Buscar una versión nueva no interrumpe el trabajo de la clínica.</p>${btn('check','Buscar actualizaciones',!app.checked)}${app.checked?updated()?'<p>Ya tienes la última versión.</p>':`<p><b>Versión 1.4.1 disponible</b><br>Corrige un problema al imprimir listados.</p><p>Elige un momento sin consultas. Se hará y comprobará una copia antes de instalar. Si falla, la actualización se detendrá.</p>${btn('prepare','Preparar actualización',true)}`:''}`,
      help:`<p>Empieza por comprobar si la aplicación y el disco de copias responden. No se cambiarán los datos.</p>${btn('diagnose','Comprobar funcionamiento',true)}<hr><h3 class="font-semibold">¿Faltan datos?</h3><p>Consulta las copias disponibles. Ver la lista no restaura nada.</p>${btn('history','Ver copias para recuperar')}`,
      cert:`<p>Certificado electrónico de la clínica para el envío de registros de facturación.</p><p class="rounded p-3 ${app.renewed?'bg-emerald-50':'bg-amber-50'}">${app.renewed?'El nuevo certificado está activo.':'Caduca en 12 días. Sustitúyelo antes de que venza para evitar interrupciones.'}</p>${btn('chooseCert','Cambiar certificado',true)}`,
      pres:`<p>Vincula el acceso del veterinario que comunica las prescripciones. No uses la contraseña de VetElRocho.</p>${btn('access',app.linked?'Revisar acceso':'Configurar acceso',true)}`,
      setup:`<p>Revisa los datos de la clínica, el acceso del equipo y las copias de seguridad. Puedes salir en cualquier momento sin borrar lo que ya tienes.</p>${btn('step1','Abrir asistente',true)}`,
      import:`<section class="space-y-3"><h3 class="font-semibold text-body-md">Desde Wakyma</h3><p>Selecciona la carpeta completa de la copia de seguridad de Wakyma. Contiene <strong>59 archivos JSON</strong>. No tienes que abrirlos uno a uno ni convertirlos a CSV.</p>${btn('wakyma','Seleccionar carpeta de Wakyma',true)}</section><hr><section class="space-y-3"><h3 class="font-semibold text-body-md">Desde otro programa</h3><p>Usa un archivo CSV con clientes y mascotas.</p>${btn('inspect','Revisar CSV de ejemplo')}</section><p class="rounded bg-light-surface-container-low p-3">Podrás revisar las fichas antes de importar. Las que ya existen no se sobrescribirán.</p>`
    };
    $('app-panel').innerHTML=`<h2 class="flex gap-2 items-center text-title-md font-headline">${icon(symbol)}${name}</h2>${panels[selected]}<button data-action="back" class="block lg:hidden text-light-primary">Volver a la lista</button>`;
    if(focus){$('app-panel').focus({preventScroll:true});$('app-panel').scrollIntoView({block:'nearest'});}
  }
  function modal(title,body,action='',label='',danger=false){
    $('app-title').textContent=title;
    $('app-body').innerHTML=body;
    $('app-actions').innerHTML=action==='close' ? btn('close',label,true) : btn('close',action?'Cancelar':'Cerrar')+(action?btn(action,label,!danger):'');
    if(danger) $('app-actions').lastElementChild.className='bg-red-700 text-white rounded px-4 py-2 text-label-lg';
    if(!dialog.open)dialog.showModal();
    $('app-actions').firstElementChild.focus();
  }
  function done(title,body){saveState(state);render();modal(title,body);}
  const actions={
    close:()=>dialog.close(), back:()=>document.querySelector('[aria-pressed=true][data-action]').focus(),
    plan:()=>modal('Programar copias',field('Todos los días a las',`<input type="time" required class="${box}" id="hour" value="${escHtml(app.hour)}">`)+field('Conservar las copias',`<select class="${box}" id="days">${[7,30,90].map(n=>`<option value="${n}" ${n===app.days?'selected':''}>${n} días</option>`).join('')}</select>`)+'<p>El disco externo debe estar conectado a esa hora.</p>','schedule','Guardar horario'),
    schedule(){if(!$('hour').reportValidity())return;app.hour=$('hour').value;app.days=Number($('days').value);done('Horario guardado','Copias diarias a las '+escHtml(app.hour)+'.');},
    backup(){app.last=date();done('Copia verificada','Guardada en Disco externo · Clínica. La programación no ha cambiado.');},
    check(){app.checked=true;saveState(state);render(true);},
    prepare:()=>modal('Antes de actualizar','<p>Guarda el trabajo y pide al equipo que cierre VetElRocho. Durante la instalación no se podrá trabajar.</p><p>Primero se creará una copia. Después podrás decidir si instalas la versión 1.4.1.</p>','protect','Crear y verificar copia'),
    protect(){app.last=date();saveState(state);render();modal('Copia verificada · '+last(),'La aplicación se reiniciará. Si cancelas ahora, conservarás la copia y tu versión actual.','install','Instalar 1.4.1');},
    install(){app.version='1.4.1';done('Aplicación actualizada','Versión 1.4.1 · Se conserva la copia anterior a la instalación.');},
    diagnose:()=>modal('Comprobación terminada','<p>La aplicación responde y el disco externo está disponible.</p><p>Si el problema continúa, anota qué estabas haciendo y la versión '+escHtml(app.version)+' antes de pedir ayuda.</p>'),
    history:()=>modal('Elegir una copia',field('Disco externo · Clínica',`<select class="${box}" id="restore-date"><option>${last()}</option><option>Ayer, 02:00</option></select>`),'review','Revisar copia'),
    review:()=>modal('Recuperar datos','<p>Copia seleccionada: <b>'+escHtml($('restore-date').value)+'</b></p><p class="bg-red-50 text-red-800 p-3 rounded">Se sustituirán los datos actuales. Los cambios posteriores a esta copia dejarán de aparecer.</p><p>Se guardará una copia del estado actual antes de continuar.</p>','restore','Restaurar esta copia',true),
    restore:()=>modal('Recuperación terminada','Revisa las fichas y la agenda antes de retomar el trabajo.'),
    chooseCert:()=>modal('Cambiar certificado','<p>Selecciona el nuevo certificado de la clínica. El anterior seguirá activo hasta que se compruebe el sustituto.</p>'+field('Certificado disponible',`<select class="${box}"><option>Clínica veterinaria El Rocho · Nuevo</option></select>`),'verify','Comprobar certificado'),
    verify:()=>modal('Certificado válido','Titular: Clínica veterinaria El Rocho. ¿Quieres usarlo en lugar del anterior?','renew','Usar este certificado'),
    renew(){app.renewed=true;done('Certificado actualizado','El nuevo certificado queda asociado a VERI*FACTU.');},
    access:()=>modal('Acceso a PRESVET','<p>Cuenta del veterinario</p><div class="rounded border p-3">Usuario · Veterinario de ejemplo<br>Contraseña · ••••••••</div><p>La prueba no envía prescripciones.</p>','test','Probar conexión'),
    test:()=>modal('Conexión correcta','¿Usar esta cuenta para comunicar prescripciones?','link','Vincular cuenta'),
    link(){app.linked=true;done('Cuenta vinculada','PRESVET está conectado.');},
    step1:()=>modal('1 de 3 · Clínica','<p>Comprueba el nombre, la dirección y los datos fiscales del centro.</p><a class="text-light-primary underline" href="../configuracion-clinica/ConfiguracionClinica.html">Abrir datos de la clínica</a>','step2','Siguiente'),
    step2:()=>modal('2 de 3 · Equipo','<p>Revisa quién puede entrar en la aplicación.</p><a class="text-light-primary underline" href="../configuracion-usuarios/ConfiguracionUsuarios.html">Revisar usuarios</a>','step3','Siguiente'),
    step3:()=>modal('3 de 3 · Copias','Cada día a las '+escHtml(app.hour)+' en el disco externo. Puedes cambiar el horario en Copias de seguridad.','close','Finalizar'),
    wakyma:()=>modal('Copia de seguridad de Wakyma',`<div class="flex items-center gap-3 rounded border border-light-outline-variant p-3">${icon('folder')}<div><strong>Wakyma · Copia de ejemplo</strong><p>59 archivos JSON</p></div></div><p>Revisa el contenido antes de importar. Este paso no modifica las fichas de la clínica.</p>`,'reviewWakyma','Revisar carpeta'),
    reviewWakyma:()=>modal('Revisar importación de Wakyma','<p class="rounded bg-emerald-50 text-emerald-800 p-3">59 de 59 archivos JSON encontrados</p><p>Se añadirán 18 clientes y 24 mascotas vinculadas a sus propietarios.</p><p>Se omiten 2 posibles duplicados y 1 mascota sin propietario identificado.</p>','bring','Importar 42 fichas'),
    inspect:()=>modal('Revisar importación','<p>Clientes y mascotas · CSV de ejemplo</p><p>Se añadirán 18 clientes y 24 mascotas.</p><p>Se omiten 2 posibles duplicados y 1 mascota sin propietario identificado. Corrige esas fichas en el archivo de origen.</p>','bring','Importar 42 fichas'),
    bring:()=>modal('Importación terminada','42 fichas incorporadas. Quedan 3 para revisar. No se han sustituido fichas existentes.')
  };
  for(const root of [$('app-main'),dialog])root.addEventListener('click',e=>{
    const key=e.target.closest('[data-action]')?.dataset.action;
    if(!key)return;
    if(Object.hasOwn(actions,key))actions[key]();else{selected=key;render(true);}
  });
  dialog.addEventListener('close',()=>{if(document.activeElement===document.body)$('app-panel').focus();});
  actions.openLogs=openLogs;
  render();
  if(showLogs)openLogs();
}
const html=`${renderHead('Configuración · Aplicación').replace('</head>', '<link rel="icon" href="data:,"></head>')}
<body class="bg-light-surface text-light-on-surface font-body antialiased">
<div class="min-h-screen flex">${renderSidebar('aplicacion')}<div class="flex-1 min-w-0 flex flex-col">${renderHeader()}
<main id="app-main" class="flex-1 p-page-margin">
<h1 class="font-headline text-headline-lg">Configuración · Aplicación</h1>
<div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start mt-5">
<div id="app-list" class="space-y-5"></div>
<aside id="app-panel" tabindex="-1" class="lg:sticky lg:top-24 rounded-md border border-light-outline-variant bg-white p-gutter-lg space-y-4 text-body-sm focus:outline-none"></aside>
</div></main></div></div>
<dialog id="app-dialog" aria-labelledby="app-title" class="m-auto w-[440px] rounded-md p-6 text-light-on-surface backdrop:bg-black/40"><h2 id="app-title" class="font-headline text-title-md"></h2><div id="app-body" class="my-5 space-y-4 text-body-sm"></div><div id="app-actions" class="flex flex-wrap justify-end gap-2"></div></dialog>
<script>${renderCoreRuntimeJs()}
initShell();
(${applicationView.toString()})();
</script></body></html>`;
const dir=new URL('../../prototype/screens/configuracion-aplicacion/',import.meta.url);
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(new URL('ConfiguracionAplicacion.html',dir),html);
