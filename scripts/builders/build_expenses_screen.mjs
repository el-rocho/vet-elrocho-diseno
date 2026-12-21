import fs from 'node:fs';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs, renderPreviewModalHtml } from './common_v2.mjs';
import { exportBook } from './expenses_export.mjs';

const html = `${renderHead('Almacén · Gastos').replace('</head>', '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Cpath fill=%22%23005c55%22 d=%22M10 0h12v10h10v12H22v10H10V22H0V10h10z%22/%3E%3C/svg%3E"></head>')}
<body class="bg-light-surface text-light-on-surface font-body antialiased">
<style>
@media(max-width:1190px){header .leading-tight:has(#header-user-name){display:none}header:has(#global-search-form){height:auto;min-height:56px;flex-wrap:wrap;padding-block:8px}header:has(#global-search-form)>div:last-child{flex-wrap:wrap;max-width:100%}}
.exp{--action:#005c55;font-size:14px;font-variant-numeric:tabular-nums;--line:#dce3e5;--soft:#f5f8f9;--muted:#586970}
.exp .box,.exp dialog{background:white;border:1px solid var(--line);border-radius:10px;color:inherit}
.exp .bar,.exp .actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.exp .bar{justify-content:space-between}
.exp button{font-weight:600;cursor:pointer}.exp button:disabled{opacity:.45;cursor:default}.exp .btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:8px 13px;border:1px solid var(--line);background:white;border-radius:7px;font-size:13px}.exp .btn:hover{filter:brightness(.96)}.exp .material-symbols-outlined{font-size:19px}
.exp small,.exp label{display:block;color:var(--muted);font-size:12px}.exp label{font-weight:600;min-width:0}.exp select,.exp input:not([type=checkbox]){width:100%;margin-top:5px;border:1px solid #ccd6d9;border-radius:6px;padding:7px 10px;font-size:14px;color:#21353b;font-weight:400;height:37px}.exp select{padding-right:30px;text-overflow:ellipsis}
.exp .filters{display:grid;grid-template-columns:95px 120px 145px 1.3fr 1fr auto;align-items:end;gap:12px;padding:16px}.exp article{padding:15px 19px}.exp article strong{font-size:25px;letter-spacing:-.6px}.exp article footer{border-top:1px solid var(--line);margin-top:10px;padding-top:9px;font-size:13px}.exp article p{margin-top:4px;color:var(--muted);font-size:13px}
.exp table{width:100%;font-size:13px}.exp th,.exp td{padding:10px 12px;border-top:1px solid var(--line);text-align:left;overflow-wrap:anywhere}.exp th{background:var(--soft);font-size:12px;color:var(--muted)}.exp :is(td,th):nth-last-child(-n+4){text-align:right;white-space:nowrap}.exp tbody tr:hover,.exp tr:has(:checked){background:#eff8f6}.exp input[type=checkbox]{border-radius:4px;cursor:pointer}.exp dialog{margin:auto;padding:24px;width:min(94vw,800px)}.exp dialog::backdrop{background:#152c3966}.exp dialog label{margin-bottom:14px}.exp .strip{background:var(--soft);border-block:1px solid var(--line);padding:10px 16px}.exp .primary{background:var(--action,#006c68);color:white;border-color:transparent}
@media(max-width:1190px){.exp .filters{grid-template-columns:repeat(3,minmax(0,1fr))}.exp article{padding:12px}.exp td,.exp th{padding:9px 6px}}
@media(max-width:950px){.exp .filters{grid-template-columns:repeat(2,minmax(0,1fr))}.exp thead{display:none}.exp tr{display:flex;flex-wrap:wrap;align-items:center;border-top:1px solid var(--line)}.exp td{border:0}.exp td[data-label]:before{content:attr(data-label)' ';color:var(--muted)}}
@media print{body:has(#preview-modal:not([hidden])) > .min-h-screen{display:none!important}#preview-modal:not([hidden]){position:static!important;display:block!important;background:white!important;padding:0!important}#preview-modal *{max-height:none!important;overflow:visible!important;box-shadow:none!important}#preview-modal button{display:none!important}}
</style>
<div class="min-h-screen flex">${renderSidebar('gastos')}<div class="flex-1 min-w-0 flex flex-col">${renderHeader()}
<main class="exp p-page-margin space-y-5">
<header class="bar"><div><h1 class="font-headline text-headline-lg">Almacén · Gastos</h1><small>Resumen de la clínica · Comparativa de ingresos y gastos sin IVA</small></div>
<div class="actions"><button class="btn text-light-primary" id="dossier"><span class="material-symbols-outlined">folder_zip</span>Dossier trimestral</button><button class="btn primary" id="add"><span class="material-symbols-outlined">add</span>Registrar factura</button></div></header>
<section id="overview" class="grid lg:grid-cols-3 gap-4"></section>
<section class="box overflow-hidden"><div class="bar px-4 pt-4"><h2 class="font-headline text-title-md">Facturas de gasto</h2><div class="actions"><small id="scope"></small><button class="btn" id="pdf"><span class="material-symbols-outlined">print</span>Imprimir PDF</button><button class="btn" id="excel"><span class="material-symbols-outlined">download</span>Descargar Excel</button></div></div>
<div class="filters" id="filters"><label>Año<select id="year"></select></label><label>Trimestre<select id="quarter"></select></label><label>Mes<select id="month"></select></label><label>Concepto IRPF<select id="category"></select></label><label>Proveedor<select id="vendor"></select></label><button id="clear" class="text-light-primary h-9">Limpiar filtros</button></div>
<table><thead><tr><th><input class="text-light-primary" type="checkbox" id="all" aria-label="Seleccionar todas las facturas filtradas"></th><th>Fecha</th><th>N.º factura</th><th>Proveedor</th><th>Concepto IRPF</th><th>Base</th><th>IVA</th><th>Retención</th><th>Total a pagar</th></tr></thead><tbody id="rows"></tbody></table>
<div id="subtotal" class="bar strip"></div><footer class="bar p-3"><small id="range"></small><div class="actions"><button class="btn" id="prev">Anterior</button><span id="page"></span><button class="btn" id="next">Siguiente</button></div></footer></section>
<dialog id="entry" aria-labelledby="entryTitle"><form id="invoice"><h2 id="entryTitle" class="font-headline text-title-md mb-5"></h2><div class="grid md:grid-cols-[minmax(0,1fr)_380px] gap-5"><div>
<label>Proveedor<input required list="names" id="supplier" placeholder="Elegir o escribir proveedor" maxlength="85"><datalist id="names"></datalist></label>
<div class="grid grid-cols-2 gap-3"><label>N.º de factura<input required maxlength="32" id="number"></label><label>Fecha de factura<input type="date" required id="date" min="2000-01-01" max="2099-12-31"></label></div>
<label>Concepto IRPF · Estimación directa<select required id="concept"></select></label><small>Referencia: modelo 100 · Renta 2025</small></div>
<div class="rounded-lg bg-light-surface-container-low p-4"><div class="grid grid-cols-2 gap-3"><label>Base imponible (€)<input type="number" step="0.01" min="0.01" max="99999999" required id="base"></label><label>IVA<select id="rate"><option value="21">21 %</option><option value="10">10 %</option><option value="4">4 %</option><option value="0">0 %</option></select></label></div>
<label>Retención IRPF (€)<input type="number" step="0.01" min="0" id="ret" required value="0"></label><div id="amount" aria-live="polite"></div></div></div>
<p id="err" role="alert" class="text-red-700"></p><div class="actions mt-5 justify-end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn primary">Guardar factura</button></div></form></dialog>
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
  const concepts=['Compra de existencias','Otros consumos de explotación','Arrendamientos y cánones','Reparaciones y conservación','Suministros de electricidad','Suministros de agua','Suministros de gas','Suministros de telefonía e internet','Otros suministros','Servicios de profesionales independientes','Primas de seguros','Otros servicios exteriores','Gastos financieros','Otros tributos fiscalmente deducibles','Otros gastos fiscalmente deducibles','Gastos de manutención del contribuyente','Otros gastos del personal','IVA soportado','Dietas y asignaciones de viaje del personal empleado','Gastos no deducibles'];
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
  state.expenses ??= [[1,1,0,85,10],[4,3,1,76,21],[7,4,11,94,21],[10,2,0,165,21],[10,6,4,118,21],[11,7,9,180,21,27],[11,5,11,32,21],[12,0,0,128.4,10],[12,6,4,83.5,21],[12,3,1,45,21],[12,7,9,120,21,18],[12,4,11,90,21],[12,2,0,68,21],[12,1,0,92,10]].map(([m,s,c,b,r,t=0],i)=>expense(`2026-${pad(m)}-${pad(i+2)}`,`FV-26-${1041+i}`,suppliers[s]||'Proveedor clínico',concepts[c],cents(b),r,cents(t)));
  const data=state.expenses, selected=new Set(), size=7;
  let page=1, filtered=[], editing=null;
  const year=()=>+val('year'), month=x=>+x.date.slice(5,7), inYear=x=>+x.date.slice(0,4)===year();
  const sum=(rows,k)=>rows.reduce((s,x)=>s+x[k],0);
  const quarters=[1,2,3,4];
  function options(y){
    const years=new Set([Y,Y-1,...[...data,...issued,...cash].map(x=>Number(x.date.slice(0,4))).filter(Boolean)]);
    el('year').innerHTML=[...years].sort((a,b)=>b-a).map(n=>opt(n,n)).join('');el('year').value=y;
    el('vendor').innerHTML=opt('','Todos')+[...new Set([...suppliers,...data.map(x=>x.supplier)])].sort().map(s=>opt(s,s)).join('');
  }
  options(Y);el('quarter').innerHTML=opt('','Todos')+quarters.map(n=>opt(n,`${n}.º trim.`)).join('');
  el('month').innerHTML=opt('','Todos')+months.map((s,i)=>opt(i+1,s)).join('');
  const list=concepts.map(s=>opt(s,s)).join('');el('concept').innerHTML=opt('','Seleccionar concepto')+list;el('category').innerHTML=opt('','Todos')+list;
  el('names').innerHTML=suppliers.map(s=>opt(s,s)).join('');
  function reference(){return +val('month')||(+val('quarter')&&+val('quarter')!==q(M)?3*+val('quarter'):M)}
  function overview(){
    const m=reference(),t=q(m);
    el('overview').innerHTML=[[months[m-1]+' '+year(),x=>month(x)===m],[`${t}.º trimestre ${year()}`,x=>q(month(x))===t],['Año '+year(),()=>true]].map(([title,test])=>{
      const a=data.filter(x=>inYear(x)&&test(x)),b=issued.filter(x=>inYear(x)&&test(x));
      const base=sum(a,'base'),vat=sum(a,'vat'),income=sum(b,'base'),diff=income-base;
      return `<article class="box"><div class="bar"><b class="text-light-primary">${title}</b><small>Gastos con IVA</small></div><strong>${money(base+vat)}</strong><p class="bar"><span>Base ${money(base)}</span><span>IVA ${money(vat)}</span></p><footer class="bar"><span>Ingresos ${money(income)}</span><b class="${diff<0?'text-red-700':'text-emerald-700'}">Diferencia ${money(diff)}</b></footer></article>`;
    }).join('');
  }
  const chosen=()=>filtered.filter(x=>!selected.size||selected.has(x));
  function totals(){
    const a=chosen();el('all').checked=!!selected.size&&selected.size===filtered.length;el('all').indeterminate=selected.size>0&&!el('all').checked;
    el('scope').textContent=selected.size?`${selected.size} seleccionadas`:`Listado filtrado (${filtered.length})`;
    el('pdf').disabled=el('excel').disabled=!a.length;
    el('subtotal').innerHTML=`<b>${selected.size?'Selección':'Total filtrado'}</b><div class="actions">Base ${money(sum(a,'base'))} · IVA ${money(sum(a,'vat'))} · Retención ${money(sum(a,'ret'))}<b class="ml-2">A pagar ${money(sum(a,'total'))}</b></div>`;
  }
  function render(){
    const start=(page-1)*size, pages=Math.max(1,Math.ceil(filtered.length/size));
    el('rows').innerHTML=filtered.slice(start,start+size).map((x,i)=>`<tr><td><input type="checkbox" class="text-light-primary" data-index="${start+i}" aria-label="Seleccionar ${esc(x.number)}" ${selected.has(x)?'checked':''}></td><td>${formatIsoDateEs(x.date)}</td><td><button class="text-light-primary hover:underline" data-edit="${start+i}">${esc(x.number)}</button></td><td>${esc(x.supplier)}</td><td>${esc(x.concept)}</td>${['base','vat','ret','total'].map((k,j)=>`<td class="${j===3?'font-bold':''}" data-label="${['Base','IVA','Ret.','Total'][j]}">${money(x[k])}</td>`).join('')}</tr>`).join('')||'<tr><td colspan="9" style="text-align:center;padding:32px">No hay facturas con estos filtros.</td></tr>';
    el('range').textContent=`Mostrando ${filtered.length?start+1:0}–${Math.min(start+size,filtered.length)} de ${filtered.length}`;
    el('page').textContent=`${page}/${pages}`;el('prev').disabled=page===1;el('next').disabled=page>=pages;totals();
  }
  function filter(){
    selected.clear();page=1;
    filtered=data.filter(x=>inYear(x)&&(!val('quarter')||q(month(x))===+val('quarter'))&&(!val('month')||month(x)===+val('month'))&&(!val('category')||x.concept===val('category'))&&(!val('vendor')||x.supplier===val('vendor'))).sort((a,b)=>b.date.localeCompare(a.date));
    overview();render();
  }
  el('filters').onchange=({target})=>{
    if(target.id==='month'&&target.value)el('quarter').value=q(+target.value);
    if(target.id==='quarter')el('month').value='';filter();
  };
  el('clear').onclick=()=>{['month','quarter','category','vendor'].forEach(id=>el(id).value='');filter()};
  el('prev').onclick=()=>{page--;render()};el('next').onclick=()=>{page++;render()};
  el('all').onchange=e=>{selected.clear();if(e.target.checked)filtered.forEach(x=>selected.add(x));render()};
  el('rows').onchange=({target})=>{const x=filtered[target.dataset.index];target.checked?selected.add(x):selected.delete(x);totals()};
  el('rows').onclick=({target})=>{if(target.dataset.edit!==undefined)openEntry(filtered[target.dataset.edit])};
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  const read=()=>expense(val('date'),val('number').trim(),val('supplier').trim(),val('concept'),cents(val('base')),+val('rate'),cents(val('ret')));
  function calculate(){const x=read();el('amount').innerHTML=`<div class="bar">Cuota de IVA <b>${money(x.vat)}</b></div><div class="bar mt-3 text-lg">Total a pagar <b>${money(x.total)}</b></div>`}
  function openEntry(x){editing=x;el('invoice').reset();el('err').textContent='';el('entryTitle').textContent=x?'Editar factura de gasto':'Registrar factura de gasto';
    el('date').value=`${Y}-${pad(M)}-${pad(now.getDate())}`;
    if(x)for(const k of ['date','number','supplier','concept','base','rate','ret'])el(k).value=['base','ret'].includes(k)?x[k]/100:x[k];
    calculate();el('entry').showModal();
  }
  el('add').onclick=()=>openEntry(null);el('invoice').oninput=calculate;
  el('invoice').onsubmit=e=>{e.preventDefault();const x=read();
    if(!x.number||!x.supplier||x.ret>x.base){el('err').textContent='Comprueba el proveedor, el número y la retención.';return}
    if(data.some(r=>r!==editing&&r.supplier.toLowerCase()===x.supplier.toLowerCase()&&r.number.toLowerCase()===x.number.toLowerCase()&&r.date.slice(0,4)===x.date.slice(0,4))){el('err').textContent='Factura ya registrada para este proveedor y año.';return}
    if(editing)Object.assign(editing,x);else data.unshift(x);saveState(state);el('entry').close();options(+x.date.slice(0,4));el('clear').click();window.showGlobalToast('Factura guardada');
  };
  el('pdf').onclick=()=>{const a=chosen();openPreviewModal({title:'Facturas de gasto · '+year(),subtitle:`${a.length} facturas · Total a pagar ${money(sum(a,'total'))}`,html:`<table style="width:100%;font-size:11px;text-align:left"><thead><tr>${['Fecha','Factura','Proveedor','Concepto IRPF','Base','IVA','Ret.','A pagar'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${a.map(x=>`<tr>${[formatIsoDateEs(x.date),x.number,x.supplier,x.concept,...['base','vat','ret','total'].map(k=>money(x[k]))].map(s=>`<td style="padding:6px 3px;border-bottom:1px solid #ddd;overflow-wrap:anywhere">${esc(s)}</td>`).join('')}</tr>`).join('')}</tbody></table>`})};
  const quarterRows=a=>a.filter(x=>inYear(x)&&q(month(x))===+val('period'));
  function describe(){el('details').innerHTML=['Resumen fiscal · Ingresos, gastos, IVA y retenciones','Contabilidad · Facturas, cobros, gastos y arqueos',`Facturas emitidas (${quarterRows(issued).length})`,`Facturas de gastos (${quarterRows(data).length})`].map((s,i)=>`<div class="bar"><span>${s}</span><b class="text-light-primary">${i===1?'Excel':'PDF'}</b></div>`).join('')}
  el('period').onchange=describe;el('dossier').onclick=()=>{el('period').innerHTML=quarters.map(n=>opt(n,`${n}.º trimestre de ${year()}`)).join('');el('period').value=q(reference());describe();el('bundle').showModal()};
  async function download(bundle){
    const button=el(bundle?'zip':'excel'),label=button.innerHTML;button.disabled=true;button.textContent='Preparando…';
    try{await exportBook(bundle?quarterRows(data):chosen(),bundle?`${year()}-T${val('period')}`:'',quarterRows(issued),quarterRows(cash));if(bundle)el('bundle').close()}
    catch(e){console.error(e);alert('No se pudo preparar la descarga. Comprueba la conexión e inténtalo de nuevo.')}
    finally{button.innerHTML=label;button.disabled=false}
  }
  el('zip').onclick=()=>download(true);el('excel').onclick=()=>download(false);filter();
}
