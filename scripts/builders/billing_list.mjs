// Marcado común: mantener el editor y las acciones propias de cada origen fuera de la tabla.
export function billingList(mode=false){
  const kind=mode==='grooming'?'grooming':mode?'sales':'consultations';
  const isCommerce=kind!=='consultations', isGrooming=kind==='grooming';
  const root=isGrooming?'grooming-list-view':isCommerce?'sales-list-view':'consultas';
  const prefix=isGrooming?'grooming':isCommerce?'sale':'consultation';
  const plural=isGrooming?'servicios de peluquería':isCommerce?'ventas':'consultas';
  const title=isGrooming?'Peluquería':isCommerce?'Ventas':'Consultas';
const search = (id,label,placeholder,icon) => `<div class="relative min-w-0">
  <span class="material-symbols-outlined absolute left-2 top-2 text-light-outline pointer-events-none" aria-hidden="true">${icon}</span>
  <input type="search" id="${isCommerce&&id==='pet'?prefix+'-pet-search':prefix+'-'+id+'-filter'}" aria-label="${label}" placeholder="${placeholder}" role="combobox" autocomplete="off" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-hits">
  <div hidden id="${id}-hits" class="hits absolute z-30 bg-white border border-light-outline-variant rounded shadow-lg" role="listbox" aria-label="${label}"></div></div>`;
  return `<style>
  #${root} {container-type:inline-size;font-size:14px;--rule:#dae2ec;--blue:#174e88;--pale:#edf5ff}
  #${root} [hidden],dialog [hidden]{display:none!important}
  #${root} .box{border:1px solid var(--rule);background:white;border-radius:9px}
  #${root} .material-symbols-outlined,dialog .material-symbols-outlined{font-size:19px;vertical-align:middle}
  #${root} button,.cd button{transition:background .12s,border-color .12s}
  #${root} button:disabled{opacity:.45;cursor:default}
  #${root} :focus-visible,.cd :focus-visible{outline:2px solid #337dc5;outline-offset:2px}
  #${root} .btn,.cd .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid #ccd9e7;padding:0 12px;min-height:34px;background:white;color:#174e88;border-radius:6px;font-size:13px;font-weight:600}
  #${root} .btn:hover:enabled,.cd .btn:hover{background:#edf5ff;border-color:#6292c6}
  #${root} .primary,.cd .primary{color:white;background:#164f8c;border-color:#164f8c}
  #${root} .primary:hover:enabled,.cd .primary:hover{color:white;background:#103e6f}
  #${prefix}-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
  #${prefix}-summary button{padding:10px 14px;text-align:left;display:grid;gap:4px;grid-template-columns:1fr auto;align-items:baseline;color:#495f75}
  #${prefix}-summary button:hover,#${prefix}-summary button[aria-pressed=true]{border-color:#5087bb;background:#f1f7ff}
  #${prefix}-summary button[aria-pressed=true]{box-shadow:inset 0 0 0 1px #5087bb}
  #${prefix}-summary strong{font-size:22px;line-height:1.15;color:#183852}
  #${prefix}-summary span:first-child{grid-column:span 2;font-size:13px;font-weight:600}
  #${prefix}-summary small{font-size:13px;font-variant-numeric:tabular-nums}
  #filters :is(input,select){border:1px solid #cbd6e3;background:white;border-radius:6px;height:36px;font-size:13px;padding:0 9px;min-width:0;max-width:100%}
  #filters input[type=search]{width:100%;padding-left:34px}
  #filters label{font-size:13px;display:flex;align-items:center;gap:6px}
  #filters [data-range]{font-size:13px;color:var(--blue);padding:6px 9px;border-radius:5px}
  #filters [data-range]:hover,#filters [aria-pressed=true]{background:#dfedff}
  .filter-grid{display:grid;grid-template-columns:1fr 1.15fr 1.3fr minmax(110px,.78fr) minmax(150px,1fr);gap:8px}
  #filters .hits{width:max(100%,260px);max-width:85vw;top:40px;max-height:270px;overflow:auto;padding:4px}
  .hits button{display:block;width:100%;padding:7px 10px;text-align:left;border-radius:4px;overflow-wrap:anywhere}
  .hits button:hover,.hits button[aria-selected=true]{background:var(--pale)}
  #${root} small{display:block;font-size:12px;color:#53677c}
  #${root} input[type=checkbox],.cd input{width:16px;height:16px;accent-color:#164f8c;cursor:pointer}
  .visit-row{display:grid;grid-template-columns:18px 90px minmax(0,1.5fr) minmax(0,1fr) 97px 83px 116px ${isCommerce?'115px':'80px'};gap:10px;padding:10px 14px;align-items:center;border-top:1px solid var(--rule);font-size:13px}
  .visit-row>*{min-width:0;overflow-wrap:anywhere}
  .visit-row a:hover{text-decoration:underline}
  .visit-row:has(input:checked){background:#f0f7ff}
  .visit-row .price{font-variant-numeric:tabular-nums;text-align:right;font-weight:600}
  .visit-row .bill{font-size:12px;font-weight:600}
  .bill.pending{color:#925400}.bill.issued{color:#136948}.bill.other,.bill.free{color:#546579}
  .monthly{color:var(--blue);font-size:11px;background:#e6f1ff;display:inline-flex;align-items:center;gap:3px;padding:1px 5px;border-radius:4px;margin-top:3px}
  #${root} .actions button{width:35px;padding:0}
  .cd{margin:auto;padding:22px;background:white;border-radius:12px;color:#203449;width:min(540px,94vw);max-height:92vh;box-shadow:0 15px 70px #11264633}
  .cd::backdrop{background:#142c4766}.cd h2{font-size:19px;font-weight:700}
  #pdf-dialog{width:min(980px,94vw);padding:14px}#pdf-dialog iframe{margin-top:12px;width:100%;height:75vh;background:#f1f4f8}
  @container(max-width:980px){.filter-grid{grid-template-columns:repeat(6,1fr)}.filter-grid>*{grid-column:span 2}.filter-grid>select{grid-column:span 3}}
  @container(max-width:865px){
    #${root} .visit-head{display:none}.visit-row{grid-template-columns:18px 1.3fr 1fr 86px ${isCommerce?'115px':'80px'};gap:6px 10px}
    .visit-row input{grid-row:1/3}.visit-row .date{grid-column:2;grid-row:2}.visit-row .date small{display:inline;margin-left:5px}
    .visit-row .clinical{grid-column:3;grid-row:2}.visit-row .bill{grid-column:4;grid-row:2;text-align:right}
    .visit-row .actions{grid-column:5;grid-row:1/3}
    #${prefix}-summary{grid-template-columns:repeat(2,minmax(0,1fr))}
  }
  @container(max-width:610px){.filter-grid{grid-template-columns:1fr 1fr}.filter-grid>*,.filter-grid>select{grid-column:span 1}.filter-grid>:nth-child(3){grid-column:span 2}
    #filters .hits{width:100%;max-width:100%}.visit-row{grid-template-columns:18px 1fr 1fr;gap:6px 8px}
    .visit-row input{grid-row:1/4}.visit-row .date,.visit-row .clinical,.visit-row .price,.visit-row .bill,.visit-row .actions{grid-column:auto;grid-row:auto;text-align:left}.visit-row .actions{grid-column:2/4}
    #${prefix}-summary button{padding:9px;display:flex;flex-wrap:wrap;justify-content:space-between}#${prefix}-summary span:first-child{width:100%}}
</style>
<section id="${root}" class="max-w-[1600px] mx-auto space-y-3">
  ${isGrooming?'<div class="flex items-center justify-between"><h1 class="font-headline text-headline-lg">Peluquería</h1><button id="new-grooming-btn" class="btn primary"><span class="material-symbols-outlined">content_cut</span>Nuevo servicio</button></div>':isCommerce?'<div class="flex items-center justify-between"><h1 class="font-headline text-headline-lg">Ventas</h1><button id="new-sale-btn" class="btn primary"><span class="material-symbols-outlined">add_shopping_cart</span>Nueva venta</button></div>':'<div class="flex items-center justify-between gap-2 flex-wrap"><h1 class="font-headline text-headline-lg">Consultas</h1><a href="../operacion-lote/OperacionLote.html?from=consultas" class="btn"><span class="material-symbols-outlined">layers</span>Consultas en Lote</a></div>'}
  <div id="${prefix}-summary" aria-label="Filtrar por facturación"></div>
  <section id="filters" class="box p-3 space-y-2" aria-label="Filtros de ${plural}">
    <div class="flex gap-2 flex-wrap items-center">
      <label>Desde <input id="${prefix}-date-from" type="date"></label>
      <label>Hasta <input id="${prefix}-date-to" type="date"></label>
      <div class="flex flex-wrap gap-1">${[['today','Hoy'],['yesterday','Ayer'],['week','Esta semana'],['month','Este mes']].map(([key,label])=>`<button data-range="${key}">${label}</button>`).join('')}</div>
      ${isCommerce&&!isGrooming?`<select id="${prefix}-pet-filter" aria-label="Asociación con mascota"><option value="">Con o sin mascota</option><option value="with">Con mascota</option><option value="without">Mostrador / sin mascota</option></select>`:''}
      <button id="${prefix}-reset" class="ml-auto text-light-primary font-medium text-label-md">Limpiar filtros</button>
    </div>
    <div class="filter-grid">
      ${search('pet','Buscar mascota','Mascota','pets')}
      ${search('client','Buscar cliente','Cliente, teléfono o NIF','person_search')}
      <div class="relative min-w-0"><span class="material-symbols-outlined absolute left-2 top-2 text-light-outline" aria-hidden="true">search</span><input id="${isCommerce?prefix+'-search-input':'consultation-search'}" type="search" aria-label="Buscar ${plural}" placeholder="${isGrooming?'Servicio, peluquería, factura…':isCommerce?'Venta, producto, factura…':'Motivo, diagnóstico, factura…'}"></div>
      ${isCommerce?`<select id="${prefix}-status-filter" aria-label="Estado de cobro"><option value="">Todos los cobros</option><option>Pendiente</option><option>Parcial</option><option>Pagada</option><option>Anulada</option></select>`:`<select id="${prefix}-status-filter" aria-label="Estado clínico"><option value="">Todos los estados</option><option>En consulta</option><option>Finalizada</option></select>`}
      <select id="mode" aria-label="Modalidad de facturación"><option value="">Todas las modalidades</option><option value="ordinary">Ordinaria</option><option value="monthly">Recapitulativa mensual</option></select>
    </div>
    <p id="${prefix}-filter-note" class="text-amber-800 text-sm" role="status" hidden>La fecha inicial es posterior a la fecha final.</p>
  </section>
  <section class="box" aria-label="Listado de ${plural}">
    <div class="px-3 py-2 flex flex-wrap items-center gap-3 text-label-md">
      <label class="flex items-center gap-2 cursor-pointer"><input id="select-all" type="checkbox"><span id="select-label"></span></label>
      <div id="batch" hidden class="flex flex-wrap items-center gap-2 ml-auto">
        <span id="selected-count" aria-live="polite"></span><button class="btn primary" id="batch-issue"></button><button class="btn" id="batch-download"></button><button id="clear-selection" class="text-light-primary">Deseleccionar</button>
      </div>
    </div>
    <div id="notice" role="status" hidden class="bg-blue-50 text-blue-900 px-4 py-2 text-sm"></div>
    <div class="visit-row visit-head bg-light-surface-container-low text-light-outline font-medium"><span></span><span>Fecha</span><span>${isGrooming?'Ref. Servicio y conceptos':isCommerce?'Ref. Venta y productos':'Consulta y mascota'}</span><span>Cliente</span><span>${isCommerce?'Cobro':'Estado'}</span><span class="text-right">Total</span><span>Facturación</span><span class="text-right">Acciones</span></div>
    <div id="${prefix}s-list"></div>
    <div id="${prefix}s-empty" hidden class="border-t py-8 text-center"><strong>No hay ${plural} con estos filtros</strong><small>Prueba otras fechas o limpia los filtros.</small></div>
    <footer class="px-4 py-2 flex gap-2 flex-wrap justify-between items-center border-t text-label-md text-light-outline"><span id="${prefix}-pagination-count"></span><div class="flex items-center gap-2"><button class="btn" id="${prefix}-previous">Anterior</button><span id="${prefix}-page"></span><button class="btn" id="${prefix}-next">Siguiente</button></div></footer>
  </section>
</section>`;
}
export function billingDialogs(mode=false){
  const kind=mode==='grooming'?'grooming':mode?'sales':'consultations';
  const noun=kind==='grooming'?'servicio de peluquería':kind==='sales'?'venta':'consulta';
  return `<dialog id="monthly-dialog" class="cd" aria-labelledby="monthly-title">
  <h2 id="monthly-title">Facturación recapitulativa mensual</h2>
  <p class="mt-3 text-sm">Estos clientes tienen configurada la facturación mensual:</p>
  <ul id="monthly-list" class="my-3 p-3 rounded bg-blue-50 text-sm max-h-44 overflow-auto"></ul>
  <p class="text-sm">Si continúas, se emitirá una factura por ${noun}. Estos trabajos no se incluirán en la próxima recapitulativa.</p>
  <label class="flex items-center gap-2 my-4 text-sm"><input type="checkbox" id="remember-monthly"><span id="remember-label"></span></label>
  <div class="flex flex-wrap justify-end gap-2"><button class="btn" id="cancel-monthly" autofocus>Cancelar</button><button class="btn" id="exclude-monthly">Excluir mensuales</button><button class="btn primary" id="issue-monthly">Facturar individualmente</button></div>
</dialog>
<dialog id="pdf-dialog" class="cd" aria-labelledby="pdf-title"><div class="flex items-center gap-2 flex-wrap"><h2 id="pdf-title" class="mr-auto"></h2><button class="btn primary" id="save-pdf">Descargar PDF</button><button id="close-pdf" class="btn">Cerrar</button></div><iframe title="Vista PDF de la factura"></iframe></dialog>`;
}
