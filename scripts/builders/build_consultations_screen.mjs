import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';
import { consultationBilling } from './consultation_billing.mjs';
import { consultationPdf } from './consultation_pdf.mjs';
import { consultationsView } from './consultations_view.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../prototype/screens/consultas');
const search = (id,label,placeholder,icon) => `<div class="relative min-w-0">
  <span class="material-symbols-outlined absolute left-2 top-2 text-light-outline pointer-events-none" aria-hidden="true">${icon}</span>
  <input type="search" id="consultation-${id}-filter" aria-label="${label}" placeholder="${placeholder}" role="combobox" autocomplete="off" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-hits">
  <div hidden id="${id}-hits" class="hits absolute z-30 bg-white border border-light-outline-variant rounded shadow-lg" role="listbox" aria-label="${label}"></div></div>`;
const html = `${renderHead('Consultas')}
<body class="bg-light-surface text-light-on-surface font-body antialiased">
<style>
  #consultas {container-type:inline-size;font-size:14px;--rule:#dae2ec;--blue:#174e88;--pale:#edf5ff}
  #consultas [hidden],dialog [hidden]{display:none!important}
  #consultas .box{border:1px solid var(--rule);background:white;border-radius:9px}
  #consultas .material-symbols-outlined,dialog .material-symbols-outlined{font-size:19px;vertical-align:middle}
  #consultas button,.cd button{transition:background .12s,border-color .12s}
  #consultas button:disabled{opacity:.45;cursor:default}
  #consultas :focus-visible,.cd :focus-visible{outline:2px solid #337dc5;outline-offset:2px}
  #consultas .btn,.cd .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid #ccd9e7;padding:0 12px;min-height:34px;background:white;color:#174e88;border-radius:6px;font-size:13px;font-weight:600}
  #consultas .btn:hover:enabled,.cd .btn:hover{background:#edf5ff;border-color:#6292c6}
  #consultas .primary,.cd .primary{color:white;background:#164f8c;border-color:#164f8c}
  #consultas .primary:hover:enabled,.cd .primary:hover{color:white;background:#103e6f}
  #consultation-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
  #consultation-summary button{padding:10px 14px;text-align:left;display:grid;gap:4px;grid-template-columns:1fr auto;align-items:baseline;color:#495f75}
  #consultation-summary button:hover,#consultation-summary button[aria-pressed=true]{border-color:#5087bb;background:#f1f7ff}
  #consultation-summary button[aria-pressed=true]{box-shadow:inset 0 0 0 1px #5087bb}
  #consultation-summary strong{font-size:22px;line-height:1.15;color:#183852}
  #consultation-summary span:first-child{grid-column:span 2;font-size:13px;font-weight:600}
  #consultation-summary small{font-size:13px;font-variant-numeric:tabular-nums}
  #filters :is(input,select){border:1px solid #cbd6e3;background:white;border-radius:6px;height:36px;font-size:13px;padding:0 9px;min-width:0;max-width:100%}
  #filters input[type=search]{width:100%;padding-left:34px}
  #filters label{font-size:13px;display:flex;align-items:center;gap:6px}
  #filters [data-range]{font-size:13px;color:var(--blue);padding:6px 9px;border-radius:5px}
  #filters [data-range]:hover,#filters [aria-pressed=true]{background:#dfedff}
  .filter-grid{display:grid;grid-template-columns:1fr 1.15fr 1.3fr minmax(110px,.78fr) minmax(150px,1fr);gap:8px}
  #filters .hits{width:max(100%,260px);max-width:85vw;top:40px;max-height:270px;overflow:auto;padding:4px}
  .hits button{display:block;width:100%;padding:7px 10px;text-align:left;border-radius:4px;overflow-wrap:anywhere}
  .hits button:hover,.hits button[aria-selected=true]{background:var(--pale)}
  #consultas small{display:block;font-size:12px;color:#53677c}
  #consultas input[type=checkbox],.cd input{width:16px;height:16px;accent-color:#164f8c;cursor:pointer}
  .visit-row{display:grid;grid-template-columns:18px 90px minmax(0,1.5fr) minmax(0,1fr) 97px 83px 116px 80px;gap:10px;padding:10px 14px;align-items:center;border-top:1px solid var(--rule);font-size:13px}
  .visit-row>*{min-width:0;overflow-wrap:anywhere}
  .visit-row a:hover{text-decoration:underline}
  .visit-row:has(input:checked){background:#f0f7ff}
  .visit-row .price{font-variant-numeric:tabular-nums;text-align:right;font-weight:600}
  .visit-row .bill{font-size:12px;font-weight:600}
  .bill.pending{color:#925400}.bill.issued{color:#136948}.bill.other,.bill.free{color:#546579}
  .monthly{color:var(--blue);font-size:11px;background:#e6f1ff;display:inline-flex;align-items:center;gap:3px;padding:1px 5px;border-radius:4px;margin-top:3px}
  #consultas .actions button{width:35px;padding:0}
  .cd{margin:auto;padding:22px;background:white;border-radius:12px;color:#203449;width:min(540px,94vw);max-height:92vh;box-shadow:0 15px 70px #11264633}
  .cd::backdrop{background:#142c4766}.cd h2{font-size:19px;font-weight:700}
  #pdf-dialog{width:min(980px,94vw);padding:14px}#pdf-dialog iframe{margin-top:12px;width:100%;height:75vh;background:#f1f4f8}
  @container(max-width:980px){.filter-grid{grid-template-columns:repeat(6,1fr)}.filter-grid>*{grid-column:span 2}.filter-grid>select{grid-column:span 3}}
  @container(max-width:865px){
    #consultas .visit-head{display:none}.visit-row{grid-template-columns:18px 1.3fr 1fr 86px 80px;gap:6px 10px}
    .visit-row input{grid-row:1/3}.visit-row .date{grid-column:2;grid-row:2}.visit-row .date small{display:inline;margin-left:5px}
    .visit-row .clinical{grid-column:3;grid-row:2}.visit-row .bill{grid-column:4;grid-row:2;text-align:right}
    .visit-row .actions{grid-column:5;grid-row:1/3}
    #consultation-summary{grid-template-columns:repeat(2,minmax(0,1fr))}
  }
  @container(max-width:610px){.filter-grid{grid-template-columns:1fr 1fr}.filter-grid>*,.filter-grid>select{grid-column:span 1}.filter-grid>:nth-child(3){grid-column:span 2}
    #filters .hits{width:100%;max-width:100%}.visit-row{grid-template-columns:18px 1fr 1fr;gap:6px 8px}
    .visit-row input{grid-row:1/4}.visit-row .date,.visit-row .clinical,.visit-row .price,.visit-row .bill,.visit-row .actions{grid-column:auto;grid-row:auto;text-align:left}.visit-row .actions{grid-column:2/4}
    #consultation-summary button{padding:9px;display:flex;flex-wrap:wrap;justify-content:space-between}#consultation-summary span:first-child{width:100%}}
</style>
<div class="min-h-screen flex">
${renderSidebar('consultas')}
<div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
<main class="flex-1 p-page-margin">
<section id="consultas" class="max-w-[1600px] mx-auto space-y-3">
  <h1 class="font-headline text-headline-lg">Consultas</h1>
  <div id="consultation-summary" aria-label="Filtrar por facturación"></div>
  <section id="filters" class="box p-3 space-y-2" aria-label="Filtros de consultas">
    <div class="flex gap-2 flex-wrap items-center">
      <label>Desde <input id="consultation-date-from" type="date"></label>
      <label>Hasta <input id="consultation-date-to" type="date"></label>
      <div class="flex flex-wrap gap-1">${[['today','Hoy'],['yesterday','Ayer'],['week','Esta semana'],['month','Este mes']].map(([key,title])=>`<button data-range="${key}">${title}</button>`).join('')}</div>
      <button id="consultation-reset" class="ml-auto text-light-primary font-medium text-label-md">Limpiar filtros</button>
    </div>
    <div class="filter-grid">
      ${search('pet','Buscar mascota','Mascota','pets')}
      ${search('client','Buscar cliente','Cliente, teléfono o NIF','person_search')}
      <div class="relative min-w-0"><span class="material-symbols-outlined absolute left-2 top-2 text-light-outline" aria-hidden="true">search</span><input id="consultation-search" type="search" aria-label="Buscar consultas" placeholder="Motivo, diagnóstico, factura…"></div>
      <select id="consultation-status-filter" aria-label="Estado clínico"><option value="">Todos los estados</option><option>En consulta</option><option>Finalizada</option></select>
      <select id="mode" aria-label="Modalidad de facturación"><option value="">Todas las modalidades</option><option value="ordinary">Ordinaria</option><option value="monthly">Recapitulativa mensual</option></select>
    </div>
    <p id="consultation-filter-note" class="text-amber-800 text-sm" role="status" hidden>La fecha inicial es posterior a la fecha final.</p>
  </section>
  <section class="box" aria-label="Listado de consultas">
    <div class="px-3 py-2 flex flex-wrap items-center gap-3 text-label-md">
      <label class="flex items-center gap-2 cursor-pointer"><input id="select-all" type="checkbox"><span id="select-label"></span></label>
      <div id="batch" hidden class="flex flex-wrap items-center gap-2 ml-auto">
        <span id="selected-count" aria-live="polite"></span><button class="btn primary" id="batch-issue"></button><button class="btn" id="batch-download"></button><button id="clear-selection" class="text-light-primary">Deseleccionar</button>
      </div>
    </div>
    <div id="notice" role="status" hidden class="bg-blue-50 text-blue-900 px-4 py-2 text-sm"></div>
    <div class="visit-row visit-head bg-light-surface-container-low text-light-outline font-medium"><span></span><span>Fecha</span><span>Consulta y mascota</span><span>Cliente</span><span>Estado</span><span class="text-right">Total</span><span>Facturación</span><span class="text-right">Acciones</span></div>
    <div id="consultations-list"></div>
    <div id="consultations-empty" hidden class="border-t py-8 text-center"><strong>No hay consultas con estos filtros</strong><small>Prueba otras fechas o limpia los filtros.</small></div>
    <footer class="px-4 py-2 flex gap-2 flex-wrap justify-between items-center border-t text-label-md text-light-outline"><span id="consultation-pagination-count"></span><div class="flex items-center gap-2"><button class="btn" id="consultation-previous">Anterior</button><span id="consultation-page"></span><button class="btn" id="consultation-next">Siguiente</button></div></footer>
  </section>
</section>
</main></div></div>
<dialog id="monthly-dialog" class="cd" aria-labelledby="monthly-title">
  <h2 id="monthly-title">Facturación recapitulativa mensual</h2>
  <p class="mt-3 text-sm">Estos clientes tienen configurada la facturación mensual:</p>
  <ul id="monthly-list" class="my-3 p-3 rounded bg-blue-50 text-sm max-h-44 overflow-auto"></ul>
  <p class="text-sm">Si continúas, se emitirá una factura por consulta. Estos trabajos no se incluirán en la próxima recapitulativa.</p>
  <label class="flex items-center gap-2 my-4 text-sm"><input type="checkbox" id="remember-monthly"><span id="remember-label"></span></label>
  <div class="flex flex-wrap justify-end gap-2"><button class="btn" id="cancel-monthly" autofocus>Cancelar</button><button class="btn" id="exclude-monthly">Excluir mensuales</button><button class="btn primary" id="issue-monthly">Facturar individualmente</button></div>
</dialog>
<dialog id="pdf-dialog" class="cd" aria-labelledby="pdf-title"><div class="flex items-center gap-2 flex-wrap"><h2 id="pdf-title" class="mr-auto"></h2><button class="btn primary" id="save-pdf">Descargar PDF</button><button id="close-pdf" class="btn">Cerrar</button></div><iframe title="Vista PDF de la factura"></iframe></dialog>
<script>
${renderCoreRuntimeJs()}
initShell();
${consultationBilling.toString()}
${consultationPdf.toString()}
(${consultationsView.toString()})();
</script></body></html>`;
fs.mkdirSync(root,{recursive:true});
fs.writeFileSync(path.join(root,'Consultas.html'),html.replace(/[ \t]+$/gm,''),'utf8');
console.log('✓ Generado: Consultas/Consultas.html');
