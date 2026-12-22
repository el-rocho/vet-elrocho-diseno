import fs from 'node:fs';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs, renderPreviewModalHtml } from './common_v2.mjs';
import { exportBook } from './expenses_export.mjs';

const html = `${renderHead('Almacén · Gastos').replace('</head>', '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Cpath fill=%22%23005c55%22 d=%22M10 0h12v10h10v12H22v10H10V22H0V10h10z%22/%3E%3C/svg%3E"></head>')}
<body class="bg-light-surface text-light-on-surface font-body antialiased">
<style>
@media(max-width:1190px){header .leading-tight:has(#header-user-name){display:none}header:has(#global-search-form){height:auto;min-height:56px;flex-wrap:wrap;padding-block:8px}header:has(#global-search-form)>div:last-child{flex-wrap:wrap;max-width:100%}}
.exp{--action:#004F88;font-size:14px;font-variant-numeric:tabular-nums;--line:#dce3e5;--soft:#f5f8f9;--muted:#586970}
.exp .box,.exp dialog{background:white;border:1px solid var(--line);border-radius:10px;color:inherit}
.exp .bar,.exp .actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.exp .bar{justify-content:space-between}
.exp button{font-weight:600;cursor:pointer}.exp button:disabled{opacity:.45;cursor:default}.exp .btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:8px 13px;border:1px solid var(--line);background:white;border-radius:7px;font-size:13px}.exp .btn:hover{filter:brightness(.96)}.exp .material-symbols-outlined{font-size:19px}
.exp small,.exp label{display:block;color:var(--muted);font-size:12px}.exp label{font-weight:600;min-width:0}.exp select,.exp input:not([type=checkbox]){width:100%;margin-top:5px;border:1px solid #ccd6d9;border-radius:6px;padding:7px 10px;font-size:14px;color:#21353b;font-weight:400;height:37px}.exp select{padding-right:30px;text-overflow:ellipsis}
.exp .filters{display:grid;grid-template-columns:95px 120px 145px 1.3fr 1fr auto;align-items:end;gap:12px;padding:16px}.exp article{padding:15px 19px}.exp article strong{font-size:25px;letter-spacing:-.6px}.exp article footer{border-top:1px solid var(--line);margin-top:10px;padding-top:9px;font-size:13px}.exp article p{margin-top:4px;color:var(--muted);font-size:13px}
.exp table{width:100%;font-size:13px}.exp th,.exp td{padding:10px 12px;border-top:1px solid var(--line);text-align:left;overflow-wrap:anywhere}.exp th{background:var(--soft);font-size:12px;color:var(--muted)}.exp :is(td,th):nth-last-child(-n+4){text-align:right;white-space:nowrap}.exp tbody tr:hover,.exp tr:has(:checked){background:#EEF6FF}.exp input[type=checkbox]{border-radius:4px;cursor:pointer}.exp dialog{margin:auto;padding:24px;width:min(94vw,800px)}.exp dialog::backdrop{background:#152c3966}.exp dialog label{margin-bottom:14px}.exp .strip{background:var(--soft);border-block:1px solid var(--line);padding:10px 16px}.exp .primary{background:var(--action,#005F9E);color:white;border-color:transparent}
@media(max-width:1190px){.exp .filters{grid-template-columns:repeat(3,minmax(0,1fr))}.exp article{padding:12px}.exp td,.exp th{padding:9px 6px}}
@media(max-width:950px){.exp .filters{grid-template-columns:repeat(2,minmax(0,1fr))}.exp thead{display:none}.exp tr{display:flex;flex-wrap:wrap;align-items:center;border-top:1px solid var(--line)}.exp td{border:0}.exp td[data-label]:before{content:attr(data-label)' ';color:var(--muted)}}
@media print{body:has(#preview-modal:not([hidden])) > .min-h-screen{display:none!important}#preview-modal:not([hidden]){position:static!important;display:block!important;background:white!important;padding:0!important}#preview-modal *{max-height:none!important;overflow:visible!important;box-shadow:none!important}#preview-modal button{display:none!important}}
#entry{width:min(96vw,1080px);max-height:94vh}
#lineGrid{max-height:29vh;overflow:auto;padding:0 3px 3px;margin-top:8px;container-type:inline-size}
#invoice :is(.line,.lineHead){display:grid;grid-template-columns:minmax(0,2.4fr) .76fr 1.15fr 1.15fr .85fr 1fr 1.08fr 28px;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--line)}
#invoice .lineHead{position:sticky;top:0;background:white;z-index:1;font-size:12px;color:var(--muted);font-weight:600;line-height:1.2}
#invoice .lineHead span:is(:nth-child(2),:nth-child(3),:nth-child(4),:nth-child(7)){text-align:right}
#invoice .line>*{min-width:0;margin:0}#invoice .line output{overflow-wrap:anywhere}
@container (max-width:820px){#invoice :is(.line,.lineHead){gap:5px;grid-template-columns:minmax(0,1.8fr) .75fr 1fr 1fr 68px 76px 1.12fr 28px}#invoice .line select{padding:4px 18px 4px 4px;background-position:right 1px center;background-size:16px}#invoice .line :is(input,select,output){font-size:12px;padding-inline-start:3px}#invoice .lineHead{font-size:11px}}
@container (max-width:570px){#invoice :is(.line,.lineHead){min-width:565px}}
#invoice .line output{line-height:37px;text-align:right;font-weight:600}#invoice .line button:disabled{visibility:hidden}#invoice .line select:disabled{background-color:var(--soft);color:var(--muted)}#amount{display:flex;gap:18px;align-items:center;justify-content:flex-end;flex-wrap:wrap}#amount b{display:block}#rows tr:has(input){cursor:pointer}.exp td,.exp th{padding:7px 9px}.exp :is(td,th):nth-last-child(5){text-align:right;white-space:nowrap}.exp td:last-child button{margin-left:auto}.exp .trash .material-symbols-outlined{font-size:16px}
@media(max-width:1050px){.exp td,.exp th{padding:6px}}
#invoice label:has(>#off){display:flex;align-items:center;height:37px}#invoice label{margin-bottom:0}#invoice .line input.amount-source{border-color:#004F88;background:#EEF6FF}#invoice [hidden]{display:none!important}#invoice fieldset{min-width:0}#invoice .line input[type=number]{appearance:textfield}#invoice .line input::-webkit-inner-spin-button{appearance:none}#invoice .line input{padding-inline:7px}#invoice .line input[type=number]{text-align:right}#invoice input[type=checkbox]{margin-right:6px;border-radius:4px}#invoice .foot{position:sticky;bottom:-24px;background:white;padding:14px 0 20px;z-index:1}#invoice #assetFields{border:1px solid var(--line);border-radius:8px;padding:12px}
</style>
<div class="min-h-screen flex">${renderSidebar('gastos')}<div class="flex-1 min-w-0 flex flex-col">${renderHeader()}
<main class="exp p-page-margin space-y-5">
<header class="bar"><div><h1 class="font-headline text-headline-lg">Almacén · Gastos</h1><small>Resumen de la clínica · Comparativa de ingresos y gastos sin IVA</small></div>
<div class="actions"><button class="btn text-light-primary" id="dossier"><span class="material-symbols-outlined">folder_zip</span>Dossier trimestral</button><button class="btn primary" id="add"><span class="material-symbols-outlined">add</span>Registrar factura</button></div></header>
<section id="overview" class="grid lg:grid-cols-3 gap-4"></section>
<section class="box overflow-hidden"><div class="bar px-4 pt-4"><h2 class="font-headline text-title-md">Facturas de gasto</h2><div class="actions"><small id="scope"></small><button class="btn" id="pdf"><span class="material-symbols-outlined">print</span>Imprimir PDF</button><button class="btn" id="excel"><span class="material-symbols-outlined">download</span>Descargar Excel</button></div></div>
<div class="filters" id="filters"><label>Año fiscal<select id="year"></select></label><label>Trimestre fiscal<select id="quarter"></select></label><label>Mes de factura<select id="month"></select></label><label>Concepto IRPF<select id="category"></select></label><label>Proveedor<select id="vendor"></select></label><button id="clear" class="text-light-primary h-9">Limpiar filtros</button></div>
<table><thead><tr><th><input class="text-light-primary" type="checkbox" id="all" aria-label="Seleccionar todas las facturas filtradas"></th><th>Fecha / Fiscal</th><th>N.º factura</th><th>Proveedor</th><th>Concepto IRPF</th><th>Base</th><th>IVA</th><th>Retención</th><th>Total a pagar</th><th aria-label="Acciones"></th></tr></thead><tbody id="rows"></tbody></table>
<div id="subtotal" class="bar strip"></div><footer class="bar p-3"><small id="range"></small><div class="actions"><button class="btn" id="prev">Anterior</button><span id="page"></span><button class="btn" id="next">Siguiente</button></div></footer></section>
<dialog id="entry" aria-labelledby="entryTitle"><form id="invoice"><h2 id="entryTitle" class="font-headline text-title-md mb-5"></h2><div class="grid md:grid-cols-[minmax(0,1fr)_380px] gap-5"><div class="grid grid-cols-2 gap-3"><label class="col-span-2">Proveedor<input required list="names" id="supplier" placeholder="Elegir o escribir proveedor" maxlength="85"><datalist id="names"></datalist></label><label>N.º de factura<input required maxlength="32" id="number"></label><label>Fecha de factura<input type="date" required id="date" min="2000-01-01" max="2099-12-31"></label><label>Año fiscal<input id="fy" type="number" min="2000" max="2099" required></label><label>Trimestre fiscal<select id="fq" required></select></label></div>
<div class="rounded-lg bg-light-surface-container-low p-4"><label>Actividad económica<select id="activity" required></select></label><label class="mt-3">Concepto IRPF<select id="concept" required></select></label><small id="regime" class="mt-3"></small></div></div>
<div class="bar mt-4"><h3 class="font-semibold">Líneas de factura</h3><button type="button" class="btn text-light-primary" id="newLine"><span class="material-symbols-outlined">add</span>Añadir línea</button></div>
<div id="lineGrid"><div class="lineHead" aria-hidden="true"><span>Descripción</span><span>Cant.</span><span>Bruto sin IVA (€)</span><span>PVP con IVA (€)</span><span>IVA</span><span>Recargo</span><span>Total (€)</span><span></span></div><div id="lines"></div></div><small class="my-2 whitespace-pre-wrap">Importes por unidad  ·  Utiliza Bruto (sin IVA) o PVP (con IVA)  ·  Si modificas el IVA se recalcula con el importe resaltado  ·  RE se suma aparte.</small>
<div class="bar strip mt-4 rounded"><label style="width:155px;margin:0">Retención IRPF (€)<input type="number" step="0.01" min="0" id="ret" required value="0"></label><div id="amount" aria-live="polite"></div></div>
<label class="my-3 py-3"><input type="checkbox" id="asset" class="text-light-primary"><span class="text-sm text-light-on-surface">Bien de inversión</span></label>
<fieldset id="assetFields" hidden disabled class="bg-light-surface-container-low grid grid-cols-2 md:grid-cols-6 gap-3">
<label class="col-span-2">Descripción del bien<input id="assetDesc" maxlength="160" required pattern=".*\\S.*"></label><label>% Amortización<input id="amort" type="number" min="0" max="100" step="0.01" required></label><label>Años regularización<input id="yearsRE" type="number" min="0" max="999" required></label><label class="col-span-2">Tipo de bien<select id="assetType" required></select></label>
<div class="col-span-2 md:col-span-3 flex items-end gap-3"><label class="flex items-center h-9 shrink-0"><input id="off" type="checkbox" class="text-light-primary">Baja</label><label>Fecha de baja<input type="date" id="offDate" disabled required></label></div><label class="col-span-2 md:col-span-3">Observaciones<input id="notes" maxlength="500"></label></fieldset>
<p id="err" role="alert" class="text-red-700"></p><div class="actions foot justify-end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn primary">Guardar factura</button></div></form></dialog>
<dialog id="remove" style="max-width:440px" aria-labelledby="removeTitle"><h2 id="removeTitle" class="font-headline text-title-md">¿Eliminar factura de gasto?</h2><p id="removeInfo" class="my-4 break-words"></p><small>Se eliminarán todas sus líneas. Esta acción no se puede deshacer.</small><div class="actions mt-5 justify-end"><button data-close autofocus class="btn">Cancelar</button><button class="btn text-status-cancelled-fg" id="confirmRemove">Eliminar factura</button></div></dialog>
<dialog id="bundle" style="max-width:480px" aria-labelledby="bundleTitle"><h2 class="font-headline text-title-md" id="bundleTitle">Dossier trimestral</h2><p class="my-3">Incluye el trimestre completo, sin aplicar los demás filtros ni la selección de filas.</p><label>Periodo<select id="period"></select></label><div id="details" class="space-y-3 my-5"></div><div class="actions justify-end"><button data-close class="btn">Cancelar</button><button class="btn primary" id="zip">Descargar ZIP</button></div></dialog>
</main></div></div>${renderPreviewModalHtml()}<script>
${renderCoreRuntimeJs()}
initShell(); initPreviewModal();
const exportBook = ${exportBook.toString()};
(${expenses.toString()})();
</script></body></html>`;
const dir = new URL('../../prototype/screens/gastos/',import.meta.url);
fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(new URL('Gastos.html',dir),html);

function expenses(){
  const el=id=>document.getElementById(id), val=id=>el(id).value, esc=escHtml;
  const money=n=>(n/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'}), cents=n=>Math.round(Number(n)*100);
  const months='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ');
  const catalog={
    amort:'Amortizaciones.',
    rent:'Arrendamientos y cánones.',
    stock:'Consumos de explotación (compra de existencias).',
    finance:'Gastos financieros.',
    excluded:'Gastos no deducibles',
    other:'Otros gastos fiscalmente deducibles.',
    staff:'Otros gastos de personal.',
    external:'Otros servicios exteriores.',
    insurance:'Primas de seguros.',
    repairs:'Reparaciones y conservación',
    social:'Seguridad social a cargo de la empresa.',
    professional:'Servicios de profesionales independientes.',
    wages:'Sueldos y salarios.',
    utilities:'Suministros (Electricidad, agua, gas, telefonía e internet)',
    taxes:'Tributos fiscalmente deducibles.'
  };
  const concepts=Object.values(catalog);
  const aliases=new Map(concepts.map(s=>[s.replace(/\.$/,''),s]));
  for(const name of ['Suministros de electricidad','Suministros de agua','Suministros de gas','Suministros de telefonía e internet'])aliases.set(name,catalog.utilities);
  aliases.set('Compra de existencias',catalog.stock);
  aliases.set('Otros tributos fiscalmente deducibles',catalog.taxes);
  aliases.set('Otros gastos del personal',catalog.staff);
  const currentConcept=s=>aliases.get(s)??s;
  const opt=(key,label)=>`<option value="${esc(key)}">${esc(label)}</option>`;
  const q=m=>Math.ceil(m/3), pad=n=>String(n).padStart(2,'0');
  const now=new Date(), Y=now.getFullYear(), M=now.getMonth()+1;
  const iso=d=>{if(/^\d{4}-/.test(d))return d;const [day,m,y]=String(d).split(' ');return `${y}-${pad(months.findIndex(x=>x.toLowerCase().startsWith(m?.slice(0,3).toLowerCase()))+1)}-${pad(day)}`};
  const suppliers=state.suppliers.map(x=>x.name);
  const issued=state.invoices.filter(x=>!x.isDraft && x.status!=='Borrador').map(x=>{
    const b=calcInvoiceBreakdown(x.items);return {date:iso(x.date),number:x.id,base:cents(b.base),vat:cents(b.total)-cents(b.base),total:cents(b.total),paid:cents(x.paidAmount||0),method:x.method};
  });
  const cash=state.cashClosings.map(x=>({...x,date:iso(x.date)}));
  function expense(date,number,supplier,concept,base,rate,ret){
    const vat=Math.round(base*rate/100);return {date,number,supplier,concept,base,rate,ret,vat,total:base+vat-ret};
  }
  const allActivities = state.clinic.economicActivities ?? SEED_DATA.clinic.economicActivities;
  const active = allActivities.filter(a=>a.enabled);
  const configuredCommonGroups = Array.isArray(state.clinic.commonExpenseGroups)
    ? state.clinic.commonExpenseGroups
    : (SEED_DATA.clinic.commonExpenseGroups || []);
  const activeIds = new Set(active.map(a => a.id));
  const commonGroups = configuredCommonGroups
    .map(g => ({
      id: g.id,
      name: g.name,
      activityIds: (g.activityIds || []).filter(id => activeIds.has(id)),
      allIds: g.activityIds || [],
    }))
    .filter(g => g.activityIds.length >= 2 && g.activityIds.length === g.allIds.length);
  const common = commonGroups[0]?.name || 'Gasto común (todas las actividades)';
  const findCommonGroup = id => configuredCommonGroups.find(g => g.id === id);
  const fresh=!state.expenses;
  state.expenses ??= [[1,1,0,85,10],[4,3,1,76,21],[7,4,11,94,21],[10,2,0,165,21],[10,6,4,118,21],[11,7,9,180,21,27],[11,5,11,32,21],[12,0,0,128.4,10],[12,6,4,83.5,21],[12,3,1,45,21],[12,7,9,120,21,18],[12,4,11,90,21],[12,2,0,68,21],[12,1,0,92,10]].map(([m,s,c,b,r,t=0],i)=>expense(`2026-${pad(m)}-${pad(i+2)}`,`FV-26-${1041+i}`,suppliers[s]||'Proveedor clínico',({0:catalog.stock,1:catalog.stock,4:catalog.utilities,9:catalog.professional,11:catalog.external})[c],cents(b),r,cents(t)));
  const data=state.expenses, selected=new Set(), size=7;
  for(const x of data){
    x.concept=currentConcept(x.concept);
    for(const l of x.lines||[])if(l.concept)l.concept=currentConcept(l.concept);
    x.fy??=+x.date.slice(0,4);x.fq??=q(+x.date.slice(5,7));
    if(x.lines)continue;
    const id=fresh?(['sup7','sup8'].some(k=>state.suppliers.some(s=>s.id===k&&s.name===x.supplier))?'common':x.supplier===suppliers[2]?'shop':'vet'):'';
    const a=active.find(a=>a.id===id);
    const cg=commonGroups.find(g=>g.id===id);
    x.activity=a?.id||(cg?cg.id:'');
    x.activityName=a?.name||(cg?cg.name:'Sin asignar');x.re=0;
    const reRate=a?.ivaRegime==='Recargo de equivalencia'?surcharge(x.rate):0;
    x.re=Math.round(x.base*Math.round(reRate*10)/1000);x.total+=x.re;
    x.lines=[{desc:'',qty:1,price:x.base,base:x.base,rate:x.rate,vat:x.vat,reRate,re:x.re,total:x.total+x.ret}];
  }
  const trash=(attrs,title)=>`<button type="button" ${attrs} title="${esc(title)}" aria-label="${esc(title)}" class="trash w-7 h-7 rounded border border-light-outline-variant hover:bg-status-cancelled-bg text-status-cancelled-fg flex items-center justify-center"><span class="material-symbols-outlined">delete</span></button>`;
  let page=1, filtered=[], editing=null;
  const year=()=>+val('year'), month=x=>+x.date.slice(5,7), inYear=x=>(x.fy??+x.date.slice(0,4))===year();
  const fiscalQ=x=>x.fq??q(month(x));
  const sum=(rows,k)=>rows.reduce((s,x)=>s+x[k],0);
  const quarters=[1,2,3,4];
  function options(y){
    const years=new Set([Y,Y-1,...[...data,...issued,...cash].map(x=>x.fy??Number(x.date.slice(0,4))).filter(Boolean)]);
    el('year').innerHTML=[...years].sort((a,b)=>b-a).map(n=>opt(n,n)).join('');el('year').value=y;
    el('vendor').innerHTML=opt('','Todos')+[...new Set([...suppliers,...data.map(x=>x.supplier)])].sort().map(s=>opt(s,s)).join('');
  }
  el('fq').innerHTML=quarters.map(n=>opt(n,n+'.º trimestre')).join('');
  const types=['Edificios y construcciones','Elementos de transporte','Equipos informáticos y software','Instalaciones y mobiliario','Maquinaria','Útiles y herramientas'];
  el('assetType').innerHTML=opt('','Seleccionar tipo')+types.map(t=>opt(t,t)).join('');
  options(Y);el('quarter').innerHTML=opt('','Todos')+quarters.map(n=>opt(n,`${n}.º trim.`)).join('');
  el('month').innerHTML=opt('','Todos')+months.map((s,i)=>opt(i+1,s)).join('');
  const list=concepts.map(s=>opt(s,s)).join('');el('concept').innerHTML=opt('','Seleccionar concepto')+list;el('category').innerHTML=el('concept').innerHTML;
  el('names').innerHTML=suppliers.map(s=>opt(s,s)).join('');
  function reference(){return +val('month')||(+val('quarter')&&+val('quarter')!==q(M)?3*+val('quarter'):M)}
  function overview(){
    const m=reference(),t=+val('quarter')||q(m);
    el('overview').innerHTML=[[months[m-1]+' '+year()+' · Fecha factura',x=>month(x)===m&&+x.date.slice(0,4)===year()],[`${t}.º trimestre fiscal ${year()}`,x=>inYear(x)&&fiscalQ(x)===t],['Año fiscal '+year(),inYear]].map(([title,test])=>{
      const a=data.filter(test),b=issued.filter(test);
      const base=sum(a,'base'),vat=sum(a,'vat'),income=sum(b,'base'),diff=income-base;
      return `<article class="box"><div class="bar"><b class="text-light-primary">${title}</b><small>Gastos con IVA</small></div><strong>${money(base+vat+sum(a,'re'))}</strong><p class="bar"><span>Base ${money(base)}</span><span>IVA ${money(vat)}</span>${sum(a,'re')?'<span>Recargo '+money(sum(a,'re'))+'</span>':''}</p><footer class="bar"><span>Ingresos ${money(income)}</span><b class="${diff<0?'text-red-700':'text-emerald-700'}">Diferencia ${money(diff)}</b></footer></article>`;
    }).join('');
  }
  const chosen=()=>filtered.filter(x=>!selected.size||selected.has(x));
  function totals(){
    const a=chosen();el('all').checked=!!selected.size&&selected.size===filtered.length;el('all').indeterminate=selected.size>0&&!el('all').checked;
    el('scope').textContent=selected.size?`${selected.size} seleccionadas`:`Listado filtrado (${filtered.length})`;
    el('pdf').disabled=el('excel').disabled=!a.length;
    el('subtotal').innerHTML=`<b>${selected.size?'Selección':'Total filtrado'}</b><div class="actions">Base ${money(sum(a,'base'))} · IVA ${money(sum(a,'vat'))} · Recargo ${money(sum(a,'re'))} · Retención ${money(sum(a,'ret'))}<b class="ml-2">A pagar ${money(sum(a,'total'))}</b></div>`;
  }
  function render(){
    const start=(page-1)*size, pages=Math.max(1,Math.ceil(filtered.length/size));
    el('rows').innerHTML=filtered.slice(start,start+size).map((x,i)=>`<tr data-row="${start+i}" title="Doble clic para editar"><td><input type="checkbox" class="text-light-primary" data-index="${start+i}" aria-label="Seleccionar ${esc(x.number)}" ${selected.has(x)?'checked':''}></td><td>${formatIsoDateEs(x.date)}<small>T${x.fq} · ${x.fy}</small></td><td><button class="text-light-primary hover:underline" data-edit="${start+i}">${esc(x.number)}</button></td><td>${esc(x.supplier)}<small>${esc(x.activityName)}</small></td><td>${esc(x.concept)}${x.asset?'<small class="text-light-primary">Bien de inversión</small>':''}</td>${['base','vat','ret','total'].map((k,j)=>`<td class="${j===3?'font-bold':''}" data-label="${['Base','IVA','Ret.','Total'][j]}">${money(x[k])}${k==='vat'&&x.re?'<small>RE '+money(x.re)+'</small>':''}</td>`).join('')}<td>${trash('data-delete="'+(start+i)+'"','Eliminar factura '+x.number)}</td></tr>`).join('')||'<tr><td colspan="10" style="text-align:center;padding:32px">No hay facturas con estos filtros.</td></tr>';
    el('range').textContent=`Mostrando ${filtered.length?start+1:0}–${Math.min(start+size,filtered.length)} de ${filtered.length}`;
    el('page').textContent=`${page}/${pages}`;el('prev').disabled=page===1;el('next').disabled=page>=pages;totals();
  }
  function filter(){
    selected.clear();page=1;
    filtered=data.filter(x=>inYear(x)&&(!val('quarter')||fiscalQ(x)===+val('quarter'))&&(!val('month')||month(x)===+val('month'))&&(!val('category')||(x.concept===val('category')||x.lines.some(l=>l.concept===val('category'))))&&(!val('vendor')||x.supplier===val('vendor'))).sort((a,b)=>b.date.localeCompare(a.date));
    overview();render();
  }
  el('filters').onchange=({target})=>{
    filter();
  };
  el('clear').onclick=()=>{['month','quarter','category','vendor'].forEach(id=>el(id).value='');filter()};
  el('prev').onclick=()=>{page--;render()};el('next').onclick=()=>{page++;render()};
  el('all').onchange=e=>{selected.clear();if(e.target.checked)filtered.forEach(x=>selected.add(x));render()};
  el('rows').onchange=({target})=>{const x=filtered[target.dataset.index];target.checked?selected.add(x):selected.delete(x);totals()};
  let pending;
  el('rows').onclick=({target})=>{
    const del=target.closest('[data-delete]');
    if(del){pending=filtered[del.dataset.delete];el('removeInfo').textContent=`${pending.number} · ${pending.supplier} · ${money(pending.total)}`;el('remove').showModal();return}
    if(target.dataset.edit!==undefined)openEntry(filtered[target.dataset.edit]);
  };
  el('confirmRemove').onclick=()=>{
    const i=data.indexOf(pending);if(i<0)return;
    data.splice(i,1);saveState(state);el('remove').close();filter();window.showGlobalToast('Factura eliminada');
  };
  el('rows').ondblclick=({target})=>{
    const row=target.closest('[data-row]');if(row&&!target.closest('button,input'))openEntry(filtered[row.dataset.row]);
  };
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  const activity=()=>active.find(a=>a.id===val('activity'));
  const commonGroup=()=>findCommonGroup(val('activity'));
  const hasRE=()=>activity()?.ivaRegime==='Recargo de equivalencia';
  const lines=()=>Array.from(el('lines').children);
  function surcharge(rate){return {21:5.2,10:1.4,4:0.5}[rate]||0}
  function updateRE(row){
    const rate=+row.querySelector('.rate').value,field=row.querySelector('.re');
    const pct=hasRE()?surcharge(rate):0;
    field.disabled=!pct;
    field.innerHTML=(pct?opt(pct,String(pct).replace('.',',')+' %'):'')+opt(0,'Sin RE');
    if(row.dataset.exempt==='yes')field.value='0';
  }
  function addLine(l={}){
    const last=el('lines').lastElementChild,row=document.createElement('div');row.className='line';
    row.innerHTML=`<input aria-label="Descripción" class="desc" maxlength="120" placeholder="Artículo o servicio" value="${esc(l.desc)}">
      <input aria-label="Cantidad" class="qty" type="number" min="0.001" max="100000" step="0.001" required value="${l.qty??1}">
      <input aria-label="Bruto sin IVA (€)" class="price" type="number" min="0.0001" max="9999999" step="0.0001" required value="${l.price?Number((l.price/100).toFixed(4)):''}">
      <input aria-label="PVP con IVA (€)" class="pvp" type="number" min="0.0001" max="12099999" step="0.0001" required value="${l.pvp?Number((l.pvp/100).toFixed(4)):''}">
      <select aria-label="IVA" class="rate">${[21,10,4,0].map(n=>opt(n,n+' %')).join('')}</select>
      <select aria-label="Recargo" class="re"></select><output aria-label="Total de línea"></output>${trash('','Eliminar línea')}`;
    row.dataset.source=l.source||'price';
    row.querySelector('.rate').value=l.rate??last?.querySelector('.rate').value??21;
    if(l.reRate===0&&hasRE()&&l.rate)row.dataset.exempt='yes';
    el('lines').append(row);updateRE(row);return row;
  }
  function read(){
    const items=lines().map(row=>{
      const get=k=>row.querySelector('.'+k).value;
      const qty=+get('qty'),rate=+get('rate'),reRate=+get('re'),source=row.dataset.source;
      const fromPvp=source==='pvp',units=Math.round(+get(source)*10000);
      const price=(fromPvp?Math.round(units*100/(100+rate)):units)/100;
      const pvp=(fromPvp?units:Math.round(units*(100+rate)/100))/100;
      const line=Math.round(Math.round(qty*1000)*units/100000);
      const base=fromPvp?Math.round(line*100/(100+rate)):line;
      const vat=fromPvp?line-base:Math.round(base*rate/100),re=Math.round(base*Math.round(reRate*10)/1000);
      return {desc:get('desc').trim(),source,qty,price,pvp,base,rate,reRate,vat,re,total:base+vat+re};
    });
    const ret=cents(val('ret'));
    return {date:val('date'),number:val('number').trim(),supplier:val('supplier').trim(),activity:val('activity'),activityName:activity()?.name||commonGroup()?.name||(editing?.activity===val('activity')?editing.activityName:common),
      fy:+val('fy'),fq:+val('fq'),asset:el('asset').checked?{assetDesc:val('assetDesc').trim(),amort:+val('amort'),yearsRE:+val('yearsRE'),assetType:val('assetType'),notes:val('notes'),offDate:el('off').checked?val('offDate'):''}:null,
      lines:items,concept:val('concept'),base:sum(items,'base'),vat:sum(items,'vat'),re:sum(items,'re'),ret,total:sum(items,'total')-ret};
  }
  function calculate(){
    const x=read();lines().forEach((row,i)=>{for(const k of ['price','pvp']){
      const input=row.querySelector('.'+k),l=x.lines[i];input.classList.toggle('amount-source',l.source===k&&!!l[k]);
      if(l.source!==k)input.value=l[k]?Number((l[k]/100).toFixed(4)):'';
    }row.querySelector('output').textContent=money(x.lines[i].total);row.querySelector('button').disabled=x.lines.length===1});
    el('amount').innerHTML=['Base','IVA','Recargo','Total a pagar'].map((label,i)=>`<div><small>${label}</small><b class="${i===3?'text-light-primary text-lg':''}">${money([x.base,x.vat,x.re,x.total][i])}</b></div>`).join('');
  }
  function regime(){
    const cg=commonGroup();
    const hideNote=val('activity')==='shop'||!!cg;
    el('regime').hidden=hideNote&&!cg;
    if(cg){
      const names=(cg.activityIds||[]).map(id=>allActivities.find(a=>a.id===id)?.name||id).join(' + ');
      el('regime').textContent='Gasto común: '+names;
    } else {
      el('regime').textContent=hideNote?'':activity()?.ivaRegime||'Selecciona una actividad de la clínica.';
    }
    lines().forEach(updateRE);calculate();
  }
  let manualPeriod=false;
  function syncAsset(){
    el('assetFields').hidden=el('assetFields').disabled=!el('asset').checked;
    el('offDate').disabled=!el('off').checked;el('offDate').min=val('date');
  }
  function openEntry(x){
    editing=x;el('invoice').reset();el('err').textContent='';el('entryTitle').textContent=x?'Editar factura de gasto':'Registrar factura de gasto';
    const extraLegacy=x&&x.activity&&!active.some(a=>a.id===x.activity)&&!commonGroups.some(g=>g.id===x.activity)?opt(x.activity,x.activityName||x.activity):'';
    el('activity').innerHTML=opt('','Seleccionar actividad')+active.map(a=>opt(a.id,a.name)).join('')+commonGroups.map(g=>opt(g.id,g.name)).join('')+extraLegacy;
    el('activity').value=x?x.activity:(active.find(a=>a.isPrimary)||active[0])?.id||'';
    el('date').value=x?.date||`${Y}-${pad(M)}-${pad(now.getDate())}`;
    el('concept').value=concepts.includes(x?.concept)?x.concept:'';
    el('fy').value=x?.fy||Y;el('fq').value=x?.fq||q(M);
    manualPeriod=!!x&&(x.fy!==+x.date.slice(0,4)||x.fq!==q(month(x)));
    el('asset').checked=!!x?.asset;el('off').checked=!!x?.asset?.offDate;
    if(x?.asset)for(const k of ['assetDesc','amort','yearsRE','assetType','notes','offDate'])el(k).value=x.asset[k];
    syncAsset();el('entry').scrollTop=0;
    if(x){el('number').value=x.number;el('supplier').value=x.supplier;el('ret').value=x.ret/100}
    el('lineGrid').scrollTo(0,0);el('lines').replaceChildren();(x?.lines||[{}]).forEach(addLine);regime();el('entry').showModal();
  }
  el('add').onclick=()=>openEntry(null);
  el('newLine').onclick=()=>{const row=addLine();calculate();row.querySelector('input').focus()};
  el('lines').onclick=({target})=>{if(target.closest('button')&&lines().length>1){target.closest('.line').remove();calculate()}};
  el('invoice').oninput=({target})=>{
    if(target.matches('.price,.pvp'))target.closest('.line').dataset.source=target.matches('.price')?'price':'pvp';
    if(target.matches('#fy,#fq'))manualPeriod=true;
    if(target.id==='date'&&!manualPeriod&&target.value){el('fy').value=target.value.slice(0,4);el('fq').value=q(+target.value.slice(5,7))}
    if(target.matches('#asset,#off,#date'))syncAsset();
    if(target.id==='activity')return regime();
    if(target.matches('.rate'))updateRE(target.closest('.line'));
    if(target.matches('.re'))target.closest('.line').dataset.exempt=target.value==='0'?'yes':'no';
    calculate();
  };
  el('invoice').onsubmit=e=>{e.preventDefault();const x=read();
    if(!x.number||!x.supplier||x.ret>x.base||!x.base){el('err').textContent='Comprueba el proveedor, el número y la retención.';return}
    if(data.some(r=>r!==editing&&r.supplier.toLowerCase()===x.supplier.toLowerCase()&&r.number.toLowerCase()===x.number.toLowerCase()&&r.date.slice(0,4)===x.date.slice(0,4))){el('err').textContent='Factura ya registrada para este proveedor y año.';return}
    if(editing)data[data.indexOf(editing)]=x;else data.unshift(x);saveState(state);el('entry').close();options(x.fy);el('clear').click();window.showGlobalToast('Factura guardada');
  };
  el('pdf').onclick=()=>{const a=chosen();openPreviewModal({title:'Facturas de gasto · '+year(),subtitle:`${a.length} facturas · Total a pagar ${money(sum(a,'total'))}`,html:`<table style="width:100%;font-size:11px;text-align:left"><thead><tr>${['Fecha','Factura','Proveedor / Actividad','Concepto IRPF','Base','IVA','RE','Ret.','A pagar'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${a.map(x=>`<tr>${[formatIsoDateEs(x.date)+' · T'+x.fq+'/'+x.fy,x.number,x.supplier+' · '+x.activityName,x.concept,...['base','vat','re','ret','total'].map(k=>money(x[k]))].map(s=>`<td style="padding:6px 3px;border-bottom:1px solid #ddd;overflow-wrap:anywhere">${esc(s)}</td>`).join('')}</tr>`).join('')}</tbody></table>`})};
  const quarterRows=a=>a.filter(x=>inYear(x)&&fiscalQ(x)===+val('period'));
  function describe(){el('details').innerHTML=['Resumen fiscal · Ingresos, gastos, IVA y retenciones','Contabilidad · Facturas, cobros, gastos y arqueos',`Facturas emitidas (${quarterRows(issued).length})`,`Facturas de gastos (${quarterRows(data).length})`].map((s,i)=>`<div class="bar"><span>${s}</span><b class="text-light-primary">${i===1?'Excel':'PDF'}</b></div>`).join('')}
  el('period').onchange=describe;el('dossier').onclick=()=>{el('period').innerHTML=quarters.map(n=>opt(n,`${n}.º trimestre de ${year()}`)).join('');el('period').value=+val('quarter')||q(reference());describe();el('bundle').showModal()};
  async function download(bundle){
    const button=el(bundle?'zip':'excel'),label=button.innerHTML;button.disabled=true;button.textContent='Preparando…';
    try{await exportBook(bundle?quarterRows(data):chosen(),bundle?`${year()}-T${val('period')}`:'',quarterRows(issued),quarterRows(cash));if(bundle)el('bundle').close()}
    catch(e){console.error(e);alert('No se pudo preparar la descarga. Comprueba la conexión e inténtalo de nuevo.')}
    finally{button.innerHTML=label;button.disabled=false}
  }
  el('zip').onclick=()=>download(true);el('excel').onclick=()=>download(false);filter();
}
