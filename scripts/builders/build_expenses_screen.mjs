import fs from 'node:fs';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs, renderPreviewModalHtml } from './common_v2.mjs';
import { exportBook, exportAnnualExpensesBook, exportAssetsBook } from './expenses_export.mjs';
import { buildModel347Data, exportModel347 } from './model347_export.mjs';

const html = `${renderHead('Almacén · Gastos').replace('</head>', '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Cpath fill=%22%23005c55%22 d=%22M10 0h12v10h10v12H22v10H10V22H0V10h10z%22/%3E%3C/svg%3E"></head>')}
<body class="bg-light-surface text-light-on-surface font-body antialiased">
<style>
@media(max-width:1190px){header .leading-tight:has(#header-user-name){display:none}header:has(#global-search-form){height:auto;min-height:56px;flex-wrap:wrap;padding-block:8px}header:has(#global-search-form)>div:last-child{flex-wrap:wrap;max-width:100%}}
.exp{--action:#004F88;font-size:14px;font-variant-numeric:tabular-nums;--line:#dce3e5;--soft:#f5f8f9;--muted:#586970}
.exp [hidden]{display:none!important}
.exp .box,.exp dialog{background:white;border:1px solid var(--line);border-radius:10px;color:inherit}
.exp .bar,.exp .actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.exp .bar{justify-content:space-between}
.exp button{font-weight:600;cursor:pointer}.exp button:disabled{opacity:.45;cursor:default}.exp .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:7px 12px;border:1px solid var(--line);background:white;border-radius:7px;font-size:13px}.exp .btn:hover:not(:disabled){filter:brightness(.96)}.exp .material-symbols-outlined{font-size:18px}
.exp small,.exp label{display:block;color:var(--muted);font-size:12px}.exp label{font-weight:600;min-width:0}.exp select,.exp input:not([type=checkbox]){width:100%;margin-top:4px;border:1px solid #ccd6d9;border-radius:6px;padding:6px 9px;font-size:13.5px;color:#21353b;font-weight:400;height:36px}.exp select{padding-right:28px;text-overflow:ellipsis}
.exp .filters{display:grid;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line);background:#fbfdfe}
.exp .filter-row-1{display:grid;grid-template-columns:90px 126px 134px minmax(175px,1.1fr) minmax(200px,1.35fr);align-items:end;gap:10px}
.exp .filter-row-2{display:grid;grid-template-columns:minmax(180px,1.3fr) minmax(150px,1fr) minmax(160px,1fr) minmax(155px,.95fr) minmax(140px,.85fr) auto;align-items:end;gap:10px}
.exp .table-wrap{overflow-x:auto;max-inline-size:100%}
.exp article{padding:14px 18px}.exp article strong{font-size:23px;letter-spacing:-.5px}.exp article footer{border-top:1px solid var(--line);margin-top:9px;padding-top:8px;font-size:12.5px}.exp article p{margin-top:4px;color:var(--muted);font-size:12.5px}
.exp table{width:100%;font-size:13px;border-collapse:collapse}.exp th,.exp td{padding:7px 9px;border-top:1px solid var(--line);text-align:left;overflow-wrap:anywhere}.exp th{background:var(--soft);font-size:12px;color:var(--muted);position:sticky;inset-block-start:0;z-index:1}.exp .num{text-align:right;white-space:nowrap}.exp tbody tr:hover,.exp tr:has(:checked){background:#EEF6FF}.exp input[type=checkbox]{border-radius:4px;cursor:pointer}.exp dialog{margin:auto;padding:22px;width:min(94vw,840px);max-height:94dvh;overflow:auto}.exp dialog::backdrop{background:#152c3966}.exp dialog label{margin-bottom:12px}.exp .strip{background:var(--soft);border-block:1px solid var(--line);padding:10px 16px}.exp .primary{background:var(--action,#005F9E);color:white;border-color:transparent}
.exp .fiscal-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;background:#edf4fa;color:#174e88;font-size:12px;font-weight:500}
.exp .pill{display:inline-flex;align-items:center;gap:3px;padding:1px 6px;border-radius:4px;font-size:11px;font-weight:600;white-space:nowrap}
.exp .pill-blue{background:#e8f2fc;color:#004F88}
.exp .pill-green{background:#e6f6ee;color:#156943}
.exp .pill-amber{background:#fef3c7;color:#92400e}
.exp .pill-red{background:#fee2e2;color:#991b1b}
.exp .pill-slate{background:#f1f5f9;color:#475569}
.exp .pill-purple{background:#f3e8ff;color:#6b21a8}
.exp .row-acts{display:flex;align-items:center;justify-content:flex-end;gap:4px}
.exp .icon-btn{width:28px;height:28px;border-radius:6px;border:1px solid var(--line);background:white;display:inline-flex;align-items:center;justify-content:center;color:#475569}
.exp .icon-btn:hover{background:#f1f5f9;color:#004F88}.exp .icon-btn.danger{color:#b91c1c}.exp .icon-btn.danger:hover{background:#fef2f2}
.exp .icon-btn .material-symbols-outlined{font-size:16px}
.exp .tax-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.exp .tax-card{border:1px solid var(--line);border-radius:8px;padding:12px 14px;background:#fafcfe}
.exp .prog{height:6px;border-radius:99px;background:#e2e8f0;overflow:hidden;margin-top:4px}.exp .prog>span{display:block;height:100%;background:#004F88;border-radius:99px}
@media(max-width:1240px){.exp .filter-row-1,.exp .filter-row-2{grid-template-columns:repeat(3,minmax(0,1fr))}.exp .tax-grid{grid-template-columns:1fr}}
@media(max-width:950px){.exp .filter-row-1,.exp .filter-row-2{grid-template-columns:repeat(2,minmax(0,1fr))}.exp thead{display:none}.exp tr{display:flex;flex-wrap:wrap;align-items:center;border-top:1px solid var(--line)}.exp td{border:0}.exp td[data-label]:before{content:attr(data-label)' ';color:var(--muted)}}
@media print{body:has(#preview-modal:not([hidden])) > .min-h-screen{display:none!important}#preview-modal:not([hidden]){position:static!important;display:block!important;background:white!important;padding:0!important}#preview-modal *{max-height:none!important;overflow:visible!important;box-shadow:none!important}#preview-modal button{display:none!important}}
#entry{width:min(96vw,1080px);max-height:94dvh;padding:20px}
#entry.split-open{width:min(98vw,1520px);padding:16px}
#entryShell{display:grid;grid-template-columns:1fr;gap:16px}
#entry.split-open #entryShell{grid-template-columns:minmax(360px,43%) minmax(0,1fr);align-items:start}
#docPreviewPane{border:1px solid var(--line);border-radius:8px;background:#f8fafc;display:flex;flex-direction:column;height:78dvh;position:sticky;top:0;overflow:hidden}
#docPreviewBody{flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;padding:8px;background:#e9eef4}
#docPreviewBody iframe{width:100%;height:100%;border:0;background:white;border-radius:4px}
#docPreviewBody img{max-width:100%;max-height:100%;object-fit:contain;border-radius:4px;box-shadow:0 2px 10px #00000018}
@media(max-width:1050px){#entry.split-open #entryShell{grid-template-columns:1fr}#docPreviewPane{height:44dvh;position:static}}
#lineGrid{max-height:26vh;overflow:auto;padding:0 3px 3px;margin-top:8px;container-type:inline-size}
#invoice :is(.line,.lineHead){display:grid;grid-template-columns:minmax(0,2.4fr) .76fr 1.15fr 1.15fr .85fr 1fr 1.08fr 28px;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--line)}
#invoice .lineHead{position:sticky;top:0;background:white;z-index:1;font-size:12px;color:var(--muted);font-weight:600;line-height:1.2}
#invoice .lineHead span:is(:nth-child(2),:nth-child(3),:nth-child(4),:nth-child(7)){text-align:right}
#invoice .line>*{min-width:0;margin:0}#invoice .line output{overflow-wrap:anywhere}
@container (max-width:820px){#invoice :is(.line,.lineHead){gap:5px;grid-template-columns:minmax(0,1.8fr) .75fr 1fr 1fr 68px 76px 1.12fr 28px}#invoice .line select{padding:4px 18px 4px 4px;background-position:right 1px center;background-size:16px}#invoice .line :is(input,select,output){font-size:12px;padding-inline-start:3px}#invoice .lineHead{font-size:11px}}
@container (max-width:570px){#invoice :is(.line,.lineHead){min-width:565px}}
#invoice .line output{line-height:36px;text-align:right;font-weight:600}#invoice .line button:disabled{visibility:hidden}#invoice .line select:disabled{background-color:var(--soft);color:var(--muted)}#amount{display:flex;gap:16px;align-items:center;justify-content:flex-end;flex-wrap:wrap}#amount b{display:block}#rows tr:has(input){cursor:pointer}
#invoice label:has(>#off){display:flex;align-items:center;height:36px}#invoice label{margin-bottom:0}#invoice .line input.amount-source{border-color:#004F88;background:#EEF6FF}#invoice fieldset{min-width:0}#invoice .line input[type=number]{appearance:textfield}#invoice .line input::-webkit-inner-spin-button{appearance:none}#invoice .line input{padding-inline:7px}#invoice .line input[type=number]{text-align:right}#invoice input[type=checkbox]{margin-right:6px;border-radius:4px}#invoice .foot{position:sticky;bottom:-20px;background:white;padding:12px 0 16px;z-index:1;border-top:1px solid var(--line);margin-top:12px}#invoice #assetFields{border:1px solid var(--line);border-radius:8px;padding:12px}
.exp dialog:modal{overscroll-behavior:contain}.exp dialog::backdrop{overflow:hidden;overscroll-behavior:contain}
.exp .seg-bar{display:inline-flex;flex-wrap:wrap;align-items:center;gap:3px;padding:3px;border-radius:8px;background:#eef4f8;border:1px solid var(--line)}
.exp .seg-btn{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:6px;font-size:13px;color:var(--muted);background:transparent;border:0;transition:background .12s,color .12s}
.exp .seg-btn:hover{color:#0f293a}
.exp .seg-btn[aria-selected="true"]{background:white;color:#004F88;box-shadow:0 1px 2px #0f172a18}
.exp .seg-count{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;padding:1px 6px;border-radius:999px;background:#dce6ee;color:#334155}
.exp .seg-btn[aria-selected="true"] .seg-count{background:#dbf0ff;color:#004F88}
.exp .chip-btn{display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;border:1px solid #cbd9e6;background:#f4f9fd;color:#004F88;font-size:12px;font-weight:600}
.exp .chip-btn:hover:not(:disabled){background:#e2f0fc}
.exp .warn-box{border:1px solid #f59e0b;background:#fffbeb;color:#92400e;border-radius:8px;padding:9px 12px;font-size:12.5px}
.exp .link-inline{color:#004F88;font-size:12px;font-weight:600;background:none;border:0;padding:0;text-decoration:none}
.exp .link-inline:hover{text-decoration:underline}
#m347Dialog,#amortDialog,#ivaRegDialog{width:min(96vw,1080px)}
#assetAmortDialog{width:min(96vw,960px)}
#amortFormDialog,#ivaRegFormDialog{width:min(94vw,680px)}
#recDialog{width:min(94vw,720px)}
</style>
<div class="min-h-screen flex">${renderSidebar('gastos')}<div class="flex-1 min-w-0 flex flex-col">${renderHeader()}
<main class="exp p-page-margin space-y-4">
<header class="space-y-3">
  <div class="bar">
    <div>
      <h1 class="font-headline text-headline-lg">Almacén · Gastos</h1>
      <div id="fiscalScope" class="flex flex-wrap items-center gap-2 mt-1"></div>
    </div>
    <div class="actions">
      <button class="btn text-light-primary" id="annualBookBtn" title="Descargar Libro de Gastos anual en PDF o CSV según la configuración de facturación"><span class="material-symbols-outlined">menu_book</span><span>Libro de Gastos</span></button>
      <button class="btn text-light-primary" id="open347" title="Informe Modelo 347 de compras y gastos (Clave A · > 3.005,06 €)"><span class="material-symbols-outlined">summarize</span>Modelo 347</button>
      <button class="btn text-light-primary" id="dossier"><span class="material-symbols-outlined">folder_zip</span>Dossier trimestral</button>
      <button class="btn primary" id="add"><span class="material-symbols-outlined">add</span>Registrar factura</button>
    </div>
  </div>

  <!-- Pestañas superiores unificadas -->
  <div class="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant">
    <div role="tablist" aria-label="Secciones de gastos" class="flex flex-wrap items-center gap-5">
      <button type="button" role="tab" id="tab-invoices" data-gtab="invoices" aria-selected="true" class="gtab-btn pb-2.5 border-b-2 border-light-primary text-light-primary font-headline text-title-md inline-flex items-center gap-1.5">
        <span class="material-symbols-outlined">receipt_long</span><span>Facturas de gasto</span>
        <span id="tab-count-invoices" class="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">0</span>
      </button>
      <button type="button" role="tab" id="tab-assets" data-gtab="assets" aria-selected="false" class="gtab-btn pb-2.5 border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-1.5">
        <span class="material-symbols-outlined">precision_manufacturing</span><span>Bienes de inversión</span>
        <span id="tab-count-assets" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
      </button>
      <button type="button" role="tab" id="tab-recurring" data-gtab="recurring" aria-selected="false" class="gtab-btn pb-2.5 border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-1.5">
        <span class="material-symbols-outlined">event_repeat</span><span>Plantillas Gastos Recurrentes</span>
        <span id="tab-count-recurring" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
      </button>
    </div>
  </div>
</header>

<!-- ================= PESTAÑA 1: FACTURAS DE GASTO ================= -->
<div id="panel-invoices" role="tabpanel" aria-labelledby="tab-invoices" class="space-y-4">
  <section id="overview" class="grid lg:grid-cols-3 gap-4"></section>

  <!-- Tarjeta resumen de bases y cuotas para modelos fiscales -->
  <section id="taxModelsCard" class="box p-4 space-y-3" aria-label="Resumen de bases y cuotas para modelos fiscales">
    <div class="bar">
      <div>
        <h2 class="font-headline text-title-md text-light-on-surface flex items-center gap-1.5"><span class="material-symbols-outlined text-light-primary">calculate</span>Resumen de bases y cuotas para modelos fiscales</h2>
        <small id="taxModelsSubtitle">Cálculo orientativo según la configuración fiscal de la clínica.</small>
      </div>
      <div class="actions">
        <label class="flex items-center gap-2 text-xs font-semibold m-0">Periodo de revisión
          <select id="taxModelsPeriod" style="width:auto;margin:0;height:32px;font-size:12.5px"></select>
        </label>
        <button type="button" class="btn" id="toggleTaxModels" aria-expanded="true" style="padding:5px 10px;font-size:12px">Ocultar</button>
      </div>
    </div>
    <div id="taxModelsBody" class="space-y-2">
      <div id="taxModelsGrid" class="tax-grid"></div>
      <small>Importes orientativos para revisión con asesoría fiscal. El Modelo 130 muestra el acumulado desde el 1 de enero hasta el trimestre seleccionado.</small>
    </div>
  </section>

  <section class="box overflow-hidden">
    <div class="bar px-4 pt-4 pb-3"><h2 class="font-headline text-title-md">Facturas de gasto</h2><div class="actions"><small id="scope"></small><button class="btn" id="pdf"><span class="material-symbols-outlined">print</span>Imprimir PDF</button><button class="btn" id="excel"><span class="material-symbols-outlined">download</span>Descargar Excel</button></div></div>
    <div class="filters" id="filters">
      <div class="filter-row-1"><label>Año fiscal<select id="year"></select></label><label>Trimestre fiscal<select id="quarter"></select></label><label>Mes de factura<select id="month"></select></label><label>Actividad económica<select id="activityFilter"></select></label><label>Buscar<input type="search" id="search" placeholder="N.º factura, proveedor, concepto o bien…"></label></div>
      <div class="filter-row-2"><label><span id="categoryLabel">Concepto IRPF</span><select id="category"></select></label><label>Proveedor<select id="vendor"></select></label><label>Bien de inversión<select id="assetFilter"></select></label><label>Impuestos / Retención<select id="taxFilter"></select></label><label>Estado de pago<select id="payFilter"></select></label><button type="button" id="clear" class="text-light-primary h-9 px-2 whitespace-nowrap">Limpiar filtros</button></div>
    </div>
    <div class="table-wrap" tabindex="0" role="region" aria-label="Listado de facturas de gasto"><table><thead><tr><th><input class="text-light-primary" type="checkbox" id="all" aria-label="Seleccionar todas las facturas filtradas"></th><th>Fecha / Fiscal</th><th>N.º factura</th><th>Proveedor</th><th id="conceptColHead">Concepto IRPF</th><th>Pago</th><th class="num">Base</th><th class="num">IVA</th><th class="num">Retención</th><th class="num">Total a pagar</th><th class="num" aria-label="Acciones"></th></tr></thead><tbody id="rows"></tbody></table></div>
    <div id="subtotal" class="bar strip"></div><footer class="bar p-3"><small id="range"></small><div class="actions"><button class="btn" id="prev">Anterior</button><span id="page"></span><button class="btn" id="next">Siguiente</button></div></footer>
  </section>
</div>

<!-- ================= PESTAÑA 2: BIENES DE INVERSIÓN (INVENTARIO + AMORTIZACIONES + REGULARIZACIONES IVA) ================= -->
<div id="panel-assets" role="tabpanel" aria-labelledby="tab-assets" hidden class="space-y-4">
  <section id="assetsOverview" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"></section>
  <section class="box overflow-hidden">
    <div class="bar px-4 pt-4 pb-3 border-b border-light-outline-variant gap-3">
      <div role="tablist" aria-label="Vistas de bienes de inversión" class="seg-bar">
        <button type="button" role="tab" id="asub-inventory" data-asub="inventory" aria-selected="true" aria-controls="asub-panel-inventory" class="seg-btn">
          <span class="material-symbols-outlined">inventory_2</span><span>Inventario de bienes</span><span id="asub-count-inventory" class="seg-count">0</span>
        </button>
        <button type="button" role="tab" id="asub-amortizations" data-asub="amortizations" aria-selected="false" aria-controls="asub-panel-amortizations" class="seg-btn">
          <span class="material-symbols-outlined">trending_down</span><span>Amortizaciones registradas</span><span id="asub-count-amortizations" class="seg-count">0</span>
        </button>
        <button type="button" role="tab" id="asub-ivareg" data-asub="ivareg" aria-selected="false" aria-controls="asub-panel-ivareg" class="seg-btn">
          <span class="material-symbols-outlined">balance</span><span>Regularizaciones de IVA</span><span id="asub-count-ivareg" class="seg-count">0</span>
        </button>
      </div>
      <div class="actions" id="assetsHeaderActions">
        <button type="button" class="btn text-light-primary" id="assetsBookBtn" title="Descargar Libro registro de Bienes de Inversión en PDF o CSV"><span class="material-symbols-outlined">menu_book</span>Libro de Bienes de Inversión</button>
        <button type="button" class="btn text-light-primary" id="newManualAmortBtn" title="Registrar una amortización manual vinculada a un bien existente"><span class="material-symbols-outlined">edit_calendar</span>Nueva amortización manual</button>
        <button type="button" class="btn primary" id="openAmortBtn"><span class="material-symbols-outlined">auto_mode</span>Generar amortizaciones trimestrales</button>
        <button type="button" class="btn text-light-primary" id="newManualIvaRegBtn" hidden title="Registrar una regularización de IVA manual vinculada a un bien existente"><span class="material-symbols-outlined">edit_calendar</span>Nueva regularización manual</button>
        <button type="button" class="btn primary" id="openIvaRegBtn" hidden title="Calcular automáticamente las regularizaciones anuales de IVA (Art. 107 y 110 LIVA)"><span class="material-symbols-outlined">auto_mode</span>Calcular regularización anual</button>
      </div>
    </div>

    <!-- Subvista 1: Inventario plurianual de bienes -->
    <div id="asub-panel-inventory" role="tabpanel" aria-labelledby="asub-inventory">
      <div class="filters" style="grid-template-columns:repeat(3,minmax(160px,1fr)) auto;align-items:end">
        <label>Estado del bien<select id="assetStateFilter"><option value="all">Todos</option><option value="active">Activos (sin baja)</option><option value="pending">Con valor pendiente</option><option value="reg">En periodo de regularización IVA</option><option value="amortized">Amortizados 100 %</option><option value="off">Dados de baja</option></select></label>
        <label>Actividad económica<select id="assetActFilter"></select></label>
        <label>Tipo de bien<select id="assetKindFilter"></select></label>
        <button type="button" id="addAssetInvoice" class="btn text-light-primary h-9"><span class="material-symbols-outlined">add</span>Registrar nuevo bien</button>
      </div>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Registro de bienes de inversión">
        <table><thead><tr><th>Bien y adquisición</th><th>Actividad</th><th>Tipo</th><th class="num">Base adq.</th><th class="num">% / Cuota anual</th><th class="num">Cuota trim.</th><th>Amortización acumulada</th><th class="num">Valor neto</th><th>Regularización IVA</th><th class="num">Acciones</th></tr></thead><tbody id="assetsRows"></tbody></table>
      </div>
    </div>

    <!-- Subvista 2: Revisión global de amortizaciones registradas -->
    <div id="asub-panel-amortizations" role="tabpanel" aria-labelledby="asub-amortizations" hidden>
      <div class="filters" style="grid-template-columns:150px 135px minmax(200px,1.4fr) 155px auto;align-items:end">
        <label>Año fiscal<select id="amortListYear"></select></label>
        <label>Trimestre fiscal<select id="amortListQuarter"><option value="">Todos</option><option value="1">1.º trim.</option><option value="2">2.º trim.</option><option value="3">3.º trim.</option><option value="4">4.º trim.</option></select></label>
        <label>Bien de inversión<select id="amortListAsset"></select></label>
        <label>Origen<select id="amortListOrigin"><option value="">Todos</option><option value="auto">Automática</option><option value="adjusted">Ajustada</option><option value="manual">Manual</option></select></label>
        <button type="button" id="clearAmortFilters" class="text-light-primary h-9 px-2 whitespace-nowrap">Limpiar filtros</button>
      </div>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Listado de amortizaciones registradas">
        <table><thead><tr><th>Periodo / Fecha</th><th>Asiento</th><th>Bien de inversión</th><th>Actividad</th><th>Origen y motivo</th><th class="num">Importe</th><th class="num">Acciones</th></tr></thead><tbody id="amortListRows"></tbody></table>
      </div>
      <div id="amortListSummary" class="bar strip"></div>
    </div>

    <!-- Subvista 3: Regularizaciones anuales de IVA (Art. 107 y 110 LIVA · Casilla 43 Mod. 303) -->
    <div id="asub-panel-ivareg" role="tabpanel" aria-labelledby="asub-ivareg" hidden>
      <div class="filters" style="grid-template-columns:150px minmax(200px,1.4fr) 170px 145px auto;align-items:end">
        <label>Ejercicio<select id="ivaRegYear"></select></label>
        <label>Bien de inversión<select id="ivaRegAsset"></select></label>
        <label>Tipo<select id="ivaRegKindFilter"><option value="">Todos los tipos</option><option value="annual">Anual (Art. 107)</option><option value="disposal">Baja / Transmisión (Art. 110)</option><option value="manual">Ajuste manual</option></select></label>
        <label>Origen<select id="ivaRegOriginFilter"><option value="">Todos</option><option value="auto">Automática</option><option value="adjusted">Ajustada</option><option value="manual">Manual</option></select></label>
        <button type="button" id="clearIvaRegFilters" class="text-light-primary h-9 px-2 whitespace-nowrap">Limpiar filtros</button>
      </div>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Regularizaciones de IVA de bienes de inversión">
        <table><thead><tr><th>Ejercicio / Fecha</th><th>Asiento</th><th>Bien de inversión</th><th>Tipo</th><th class="num">Prorrata adq. → ejer.</th><th>Origen y motivo</th><th class="num">Ajuste IVA (Cas. 43)</th><th class="num">Acciones</th></tr></thead><tbody id="ivaRegRows"></tbody></table>
      </div>
      <div id="ivaRegSummary" class="bar strip"></div>
    </div>
  </section>
</div>

<!-- ================= PESTAÑA 3: GASTOS RECURRENTES ================= -->
<div id="panel-recurring" role="tabpanel" aria-labelledby="tab-recurring" hidden class="space-y-4">
  <section class="box overflow-hidden">
    <div class="bar px-4 pt-4 pb-3 border-b border-light-outline-variant">
      <div>
        <h2 class="font-headline text-title-md">Plantillas de gastos recurrentes</h2>
        <small>Alquileres, suministros, asesoría, seguros y cuotas periódicas listas para registrar en un clic.</small>
      </div>
      <div class="actions">
        <button type="button" class="btn text-light-primary" id="genDueRecurring"><span class="material-symbols-outlined">playlist_add_check</span>Generar pendientes del mes</button>
        <button type="button" class="btn primary" id="newRecurring"><span class="material-symbols-outlined">add</span>Nueva plantilla</button>
      </div>
    </div>
    <div class="table-wrap" tabindex="0" role="region" aria-label="Plantillas de gastos recurrentes">
      <table><thead><tr><th>Plantilla / Proveedor</th><th>Actividad y concepto</th><th>Periodicidad</th><th>Medio pago</th><th class="num">Base</th><th class="num">IVA / Ret.</th><th class="num">Total est.</th><th>Último registro</th><th class="num">Acciones</th></tr></thead><tbody id="recurringRows"></tbody></table>
    </div>
  </section>
</div>

<!-- ================= MODAL: REGISTRAR / EDITAR FACTURA (CON PANTALLA PARTIDA OPCIONAL) ================= -->
<dialog id="entry" aria-labelledby="entryTitle">
  <div id="entryShell">
    <aside id="docPreviewPane" hidden aria-label="Vista previa del documento adjunto">
      <div class="bar px-3 py-2 border-b border-light-outline-variant bg-white">
        <div class="min-w-0 flex items-center gap-1.5">
          <span class="material-symbols-outlined text-light-primary">description</span>
          <span id="docPreviewName" class="text-xs font-semibold truncate">Documento adjunto</span>
        </div>
        <div class="actions">
          <a id="docDownloadLink" class="btn" style="padding:4px 8px;font-size:12px" download><span class="material-symbols-outlined">download</span></a>
          <button type="button" id="hideSplitBtn" class="btn" style="padding:4px 8px;font-size:12px" title="Ocultar vista previa">Ocultar</button>
        </div>
      </div>
      <div id="docPreviewBody"></div>
    </aside>

    <form id="invoice" class="min-w-0">
      <div class="bar mb-4">
        <h2 id="entryTitle" class="font-headline text-title-md"></h2>
        <div class="actions">
          <input type="file" id="attachFile" accept="application/pdf,image/png,image/jpeg,image/webp" hidden>
          <button type="button" id="attachBtn" class="btn text-light-primary" title="Adjuntar factura en PDF o imagen (opcional) para verla en pantalla partida"><span class="material-symbols-outlined">attach_file</span><span id="attachBtnText">Adjuntar PDF / imagen</span></button>
          <button type="button" id="toggleSplitBtn" class="btn" hidden><span class="material-symbols-outlined">vertical_split</span><span>Ver documento</span></button>
          <button type="button" id="removeAttachBtn" class="btn text-status-cancelled-fg" hidden title="Quitar archivo adjunto"><span class="material-symbols-outlined">close</span></button>
        </div>
      </div>
      <div id="attachNotice" hidden class="mb-3 px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-xs flex items-center justify-between gap-2"></div>

      <div class="grid md:grid-cols-[minmax(0,1fr)_380px] gap-4">
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <label class="col-span-2 sm:col-span-3">Proveedor<input required list="names" id="supplier" placeholder="Elegir o escribir proveedor" maxlength="85"><datalist id="names"></datalist></label>
          <label>Tipo de documento<select id="docType"><option value="Factura ordinaria">Factura ordinaria</option><option value="Ticket / Simplificada">Ticket / Simplificada</option><option value="Factura rectificativa / abono">Factura rectificativa / abono</option></select></label>
          <label>Operación<select id="operationType"><option value="Nacional">Nacional</option><option value="Intracomunitaria (ISP)">Intracomunitaria (ISP)</option><option value="Importación">Importación</option></select></label>
          <label>N.º de factura<input required maxlength="32" id="number"></label>
          <label>Fecha de factura<input type="date" required id="date" min="2000-01-01" max="2099-12-31"></label>
          <label>Fecha recepción <span class="font-normal">(opc.)</span><input type="date" id="receiptDate" min="2000-01-01" max="2099-12-31"></label>
          <div class="grid grid-cols-2 gap-2">
            <label>Año fiscal<input id="fy" type="number" min="2000" max="2099" required></label>
            <label>Trimestre<select id="fq" required></select></label>
          </div>
        </div>
        <div class="rounded-lg bg-light-surface-container-low p-3.5 space-y-2.5">
          <label>Actividad económica<select id="activity" required></select></label>
          <label><span id="conceptFormLabel">Concepto IRPF</span><select id="concept" required></select></label>
          <div class="grid grid-cols-2 gap-2 pt-1 border-t border-light-outline-variant">
            <label>Estado de pago<select id="paymentStatus"><option value="Pagada">Pagada</option><option value="Pendiente">Pendiente</option></select></label>
            <label>Medio de pago<select id="paymentMethod"><option value="Transferencia">Transferencia</option><option value="Recibo domiciliado (SEPA)">Recibo domiciliado (SEPA)</option><option value="Tarjeta">Tarjeta</option><option value="Efectivo">Efectivo</option><option value="Bizum">Bizum</option></select></label>
          </div>
          <div id="cashSyncWrap" hidden class="pt-1">
            <label class="flex items-center gap-1.5 text-xs text-light-on-surface cursor-pointer"><input type="checkbox" id="syncCash" class="text-light-primary"><span>Registrar salida en <strong>Caja</strong> (efectivo del cajón)</span></label>
          </div>
          <small id="regime"></small>
        </div>
      </div>

      <div class="bar mt-4">
        <h3 class="font-semibold">Líneas de factura</h3>
        <div class="actions">
          <button type="button" class="btn text-amber-800" id="invertSignBtn" hidden title="Invertir el signo de los importes para abono / rectificativa"><span class="material-symbols-outlined">exposure</span>Invertir signo (±)</button>
          <button type="button" class="btn text-light-primary" id="newLine"><span class="material-symbols-outlined">add</span>Añadir línea</button>
        </div>
      </div>
      <div id="lineGrid"><div class="lineHead" aria-hidden="true"><span>Descripción</span><span>Cant.</span><span>Bruto sin IVA (€)</span><span>PVP con IVA (€)</span><span>IVA</span><span>Recargo</span><span>Total (€)</span><span></span></div><div id="lines"></div></div>
      <small class="my-2 whitespace-pre-wrap">Importes por unidad  ·  Utiliza Bruto (sin IVA) o PVP (con IVA)  ·  Si modificas el IVA se recalcula con el importe resaltado  ·  RE se suma aparte.</small>
      <div class="bar strip mt-3 rounded"><label style="width:155px;margin:0">Retención IRPF (€)<input type="number" step="0.01" id="ret" required value="0"></label><div id="amount" aria-live="polite"></div></div>

      <label class="my-3 py-2 flex items-center cursor-pointer"><input type="checkbox" id="asset" class="text-light-primary"><span class="text-sm text-light-on-surface">Bien de inversión</span></label>
      <fieldset id="assetFields" hidden disabled class="bg-light-surface-container-low grid grid-cols-2 md:grid-cols-6 gap-3">
        <label class="col-span-2">Descripción del bien<input id="assetDesc" maxlength="160" required pattern=".*\\S.*"></label>
        <label>% Amortización<input id="amort" type="number" min="0" max="100" step="0.01" required></label>
        <label>Años reg. IVA<input id="yearsRE" type="number" min="0" max="999" required></label>
        <label>% Prorrata adq.<input id="initialProrrata" type="number" min="0" max="100" step="1" placeholder="100"></label>
        <label>Tipo de bien<select id="assetType" required></select></label>
        <div class="col-span-2 md:col-span-3 flex items-end gap-3"><label class="flex items-center h-9 shrink-0"><input id="off" type="checkbox" class="text-light-primary">Baja</label><label>Fecha de baja<input type="date" id="offDate" disabled required></label></div>
        <label class="col-span-2 md:col-span-3">Observaciones<input id="notes" maxlength="500"></label>
      </fieldset>
      <p id="err" role="alert" class="text-red-700 text-sm mt-2"></p>
      <div class="actions foot justify-end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn primary">Guardar factura</button></div>
    </form>
  </div>
</dialog>

<!-- ================= MODAL: ELIMINAR FACTURA / ASIENTO ================= -->
<dialog id="remove" style="max-width:440px" aria-labelledby="removeTitle"><h2 id="removeTitle" class="font-headline text-title-md">¿Eliminar factura de gasto?</h2><p id="removeInfo" class="my-4 break-words"></p><small id="removeSmall">Se eliminarán todas sus líneas y, si estaba enlazada a Caja, su movimiento de efectivo. Esta acción no se puede deshacer.</small><div class="actions mt-5 justify-end"><button type="button" data-close autofocus class="btn">Cancelar</button><button type="button" class="btn text-status-cancelled-fg" id="confirmRemove">Eliminar factura</button></div></dialog>

<!-- ================= MODAL: DOSSIER TRIMESTRAL ================= -->
<dialog id="bundle" style="max-width:480px" aria-labelledby="bundleTitle"><h2 class="font-headline text-title-md" id="bundleTitle">Dossier trimestral</h2><p class="my-3">Incluye el trimestre completo, sin aplicar los demás filtros ni la selección de filas.</p><label>Periodo<select id="period"></select></label><div id="details" class="space-y-3 my-5"></div><div class="actions justify-end"><button data-close class="btn">Cancelar</button><button class="btn primary" id="zip">Descargar ZIP</button></div></dialog>

<!-- ================= MODAL: GENERAR AMORTIZACIONES TRIMESTRALES ================= -->
<dialog id="amortDialog" aria-labelledby="amortTitle">
  <div class="bar mb-3">
    <div><h2 id="amortTitle" class="font-headline text-title-md">Generar amortizaciones trimestrales</h2><small>Calcula automáticamente la cuota trimestral de cada bien activo (prorrateando altas y bajas) para que la revises antes de registrar. Si un trimestre ya existe, puedes ajustarlo directamente.</small></div>
    <button type="button" class="btn" data-close aria-label="Cerrar"><span class="material-symbols-outlined">close</span></button>
  </div>
  <div class="grid sm:grid-cols-3 gap-3 mb-4 items-end">
    <label>Año fiscal<select id="amortYear"></select></label>
    <label>Trimestre fiscal<select id="amortQuarter"><option value="1">1.º trimestre (31/03)</option><option value="2">2.º trimestre (30/06)</option><option value="3">3.º trimestre (30/09)</option><option value="4">4.º trimestre (31/12)</option></select></label>
    <div id="amortSummaryBadge" class="text-xs text-light-on-surface-variant pb-2"></div>
  </div>
  <div class="table-wrap border border-light-outline-variant rounded-lg mb-4" style="max-height:46dvh">
    <table><thead><tr><th style="width:32px"></th><th>Bien de inversión</th><th>Actividad</th><th class="num">Base / %</th><th>Cálculo del trimestre</th><th class="num">Pendiente</th><th class="num" style="width:155px">Cuota / Revisión</th></tr></thead><tbody id="amortPreviewRows"></tbody></table>
  </div>
  <div class="bar">
    <small id="amortTotalHint"></small>
    <div class="actions"><button type="button" class="btn" data-close>Cancelar</button><button type="button" class="btn primary" id="confirmAmortBtn">Registrar amortizaciones</button></div>
  </div>
</dialog>

<!-- ================= MODAL: CUADRO DEL BIEN (AMORTIZACIONES + REGULARIZACIONES IVA) ================= -->
<dialog id="assetAmortDialog" closedby="any" aria-labelledby="assetAmortTitle">
  <div class="bar mb-3">
    <div class="min-w-0">
      <h2 id="assetAmortTitle" class="font-headline text-title-md">Seguimiento del bien de inversión</h2>
      <small id="assetAmortMeta"></small>
    </div>
    <button type="button" class="btn" data-close aria-label="Cerrar"><span class="material-symbols-outlined">close</span></button>
  </div>
  <div id="assetAmortSummary" class="grid sm:grid-cols-4 gap-3 mb-3"></div>
  <div class="mb-3">
    <div role="tablist" aria-label="Seguimiento del bien" class="seg-bar">
      <button type="button" role="tab" id="amTab-amorts" data-amtab="amorts" aria-selected="true" aria-controls="amPanel-amorts" class="seg-btn">
        <span class="material-symbols-outlined">trending_down</span><span>Amortizaciones</span><span id="amCount-amorts" class="seg-count">0</span>
      </button>
      <button type="button" role="tab" id="amTab-ivareg" data-amtab="ivareg" aria-selected="false" aria-controls="amPanel-ivareg" class="seg-btn">
        <span class="material-symbols-outlined">balance</span><span>Regularizaciones IVA</span><span id="amCount-ivareg" class="seg-count">0</span>
      </button>
    </div>
  </div>
  <div id="amPanel-amorts" role="tabpanel" aria-labelledby="amTab-amorts" class="table-wrap border border-light-outline-variant rounded-lg mb-4" style="max-height:42dvh">
    <table><thead><tr><th>Periodo</th><th>Fecha</th><th>N.º asiento</th><th>Origen y motivo</th><th class="num">Importe</th><th class="num">Acciones</th></tr></thead><tbody id="assetAmortRows"></tbody></table>
  </div>
  <div id="amPanel-ivareg" role="tabpanel" aria-labelledby="amTab-ivareg" hidden class="table-wrap border border-light-outline-variant rounded-lg mb-4" style="max-height:42dvh">
    <table><thead><tr><th>Ejercicio</th><th>Fecha</th><th>N.º asiento</th><th>Tipo</th><th class="num">Prorrata</th><th>Origen y motivo</th><th class="num">Ajuste IVA</th><th class="num">Acciones</th></tr></thead><tbody id="assetIvaRegRows"></tbody></table>
  </div>
  <div class="bar">
    <small id="assetAmortFootInfo"></small>
    <div class="actions">
      <button type="button" class="btn" id="assetAmortEditAssetBtn"><span class="material-symbols-outlined">edit</span>Editar ficha del bien</button>
      <button type="button" class="btn primary" id="assetAmortAddBtn"><span class="material-symbols-outlined">add</span>Añadir amortización manual</button>
      <button type="button" class="btn primary" id="assetIvaRegAddBtn" hidden><span class="material-symbols-outlined">add</span>Añadir regularización manual</button>
      <button type="button" class="btn" data-close>Cerrar</button>
    </div>
  </div>
</dialog>

<!-- ================= MODAL: CALCULAR REGULARIZACIÓN ANUAL DE IVA (ART. 107 / 110 LIVA) ================= -->
<dialog id="ivaRegDialog" aria-labelledby="ivaRegTitle">
  <div class="bar mb-3">
    <div>
      <h2 id="ivaRegTitle" class="font-headline text-title-md">Calcular regularización anual de IVA (Casilla 43 · Mod. 303)</h2>
      <small>Aplica la regla de los 10 puntos (Art. 107 LIVA) y la regularización única por baja o transmisión anticipada (Art. 110 LIVA) para revisar antes de registrar.</small>
    </div>
    <button type="button" class="btn" data-close aria-label="Cerrar"><span class="material-symbols-outlined">close</span></button>
  </div>
  <div class="grid sm:grid-cols-3 gap-3 mb-4 items-end">
    <label>Ejercicio fiscal (4.º trim.)<select id="irYear"></select></label>
    <label>Prorrata definitiva del ejercicio (%)<input id="irDefProrrata" type="number" min="0" max="100" step="1" required></label>
    <div id="irSummaryBadge" class="text-xs text-light-on-surface-variant pb-2"></div>
  </div>
  <div class="table-wrap border border-light-outline-variant rounded-lg mb-4" style="max-height:46dvh">
    <table><thead><tr><th style="width:32px"></th><th>Bien de inversión</th><th>Periodo / IVA sop.</th><th class="num">Prorrata adq. → ejer.</th><th>Situación (Art. 107 / 110)</th><th class="num" style="width:170px">Ajuste IVA / Revisión</th></tr></thead><tbody id="irPreviewRows"></tbody></table>
  </div>
  <div class="bar">
    <small id="irTotalHint"></small>
    <div class="actions"><button type="button" class="btn" data-close>Cancelar</button><button type="button" class="btn primary" id="confirmIvaRegBtn">Registrar regularizaciones</button></div>
  </div>
</dialog>

<!-- ================= MODAL: NUEVA / EDITAR REGULARIZACIÓN DE IVA ================= -->
<dialog id="ivaRegFormDialog" aria-labelledby="ivaRegFormTitle">
  <form id="ivaRegForm" novalidate>
    <div class="bar mb-4">
      <div class="flex flex-wrap items-center gap-2">
        <h2 id="ivaRegFormTitle" class="font-headline text-title-md">Nueva regularización manual de IVA</h2>
        <span id="ivaRegFormOriginBadge" class="pill pill-purple" hidden>Manual</span>
      </div>
      <button type="button" class="btn" data-close aria-label="Cerrar"><span class="material-symbols-outlined">close</span></button>
    </div>

    <div class="space-y-3">
      <div>
        <div class="bar mb-1">
          <label for="irfAsset" class="m-0">Bien de inversión</label>
          <button type="button" id="irfRegisterAssetLink" class="link-inline">¿Falta el bien? Registrar nuevo bien</button>
        </div>
        <select id="irfAsset" required style="margin-top:0"></select>
        <div id="irfAssetInfo" class="mt-2 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-xs"></div>
      </div>

      <div class="grid sm:grid-cols-3 gap-3">
        <label class="m-0">Tipo de regularización<select id="irfKind" required><option value="annual">Anual por prorrata (Art. 107)</option><option value="disposal">Transmisión / baja anticipada (Art. 110)</option><option value="manual">Ajuste manual / asesoría</option></select></label>
        <label class="m-0">Ejercicio fiscal<input id="irfYear" type="number" min="2000" max="2099" required></label>
        <label class="m-0">Fecha del ajuste<input id="irfDate" type="date" min="2000-01-01" max="2099-12-31" required></label>
      </div>

      <div class="grid sm:grid-cols-2 gap-3">
        <label class="m-0">% Prorrata adquisición<input id="irfInitProrrata" type="number" min="0" max="100" step="1" required></label>
        <label class="m-0"><span id="irfYearProrrataLabel">% Prorrata definitiva del ejercicio</span><input id="irfYearProrrata" type="number" min="0" max="100" step="1" required></label>
      </div>
      <div id="irfDisposalQuick" hidden class="flex flex-wrap items-center gap-2 text-xs">
        <span class="text-light-on-surface-variant font-medium">Art. 110 (años restantes: <b id="irfRemYears">0</b>):</span>
        <button type="button" class="chip-btn" data-disp-pct="0">Entrega exenta / baja sin IVA (0 %)</button>
        <button type="button" class="chip-btn" data-disp-pct="100">Entrega sujeta y no exenta (100 %)</button>
      </div>

      <div>
        <label for="irfAmount" class="m-0">Ajuste IVA Casilla 43 (€) <span class="font-normal">(+ mayor deducción · − menor deducción / a ingresar)</span></label>
        <input id="irfAmount" type="number" step="0.01" required style="font-weight:600">
        <div id="irfQuickBtns" class="flex flex-wrap items-center gap-2 mt-2"></div>
      </div>

      <div>
        <label for="irfNote" class="m-0">Motivo / observación <span class="font-normal">(opcional)</span></label>
        <input id="irfNote" list="ivaRegReasons" maxlength="180" placeholder="Ej. Variación prorrata > 10 ptos., entrega exenta Art. 110, ajuste asesoría…">
        <datalist id="ivaRegReasons">
          <option value="Variación de prorrata definitiva superior a 10 puntos (Art. 107 LIVA)"></option>
          <option value="Transmisión exenta / baja durante periodo de regularización (Art. 110 LIVA)"></option>
          <option value="Transmisión sujeta y no exenta durante periodo de regularización (Art. 110 LIVA)"></option>
          <option value="Ajuste por paso a sectores diferenciados de IVA"></option>
          <option value="Ajuste por criterio de asesoría fiscal"></option>
        </datalist>
      </div>

      <div id="irfWarnings" class="warn-box space-y-1" hidden aria-live="polite"></div>
      <div id="irfErr" role="alert" class="text-red-700 text-sm"></div>
    </div>

    <div class="bar mt-5 pt-3 border-t border-light-outline-variant">
      <div><button type="button" id="irfDeleteBtn" class="btn text-status-cancelled-fg" hidden><span class="material-symbols-outlined">delete</span>Eliminar regularización</button></div>
      <div class="actions">
        <button type="button" class="btn" data-close>Cancelar</button>
        <button type="submit" class="btn primary" id="irfSubmitBtn">Registrar regularización</button>
      </div>
    </div>
  </form>
</dialog>

<!-- ================= MODAL: NUEVA / EDITAR AMORTIZACIÓN ================= -->
<dialog id="amortFormDialog" aria-labelledby="amortFormTitle">
  <form id="amortForm" novalidate>
    <div class="bar mb-4">
      <div class="flex flex-wrap items-center gap-2">
        <h2 id="amortFormTitle" class="font-headline text-title-md">Nueva amortización manual</h2>
        <span id="amortFormOriginBadge" class="pill pill-purple" hidden>Manual</span>
      </div>
      <button type="button" class="btn" data-close aria-label="Cerrar"><span class="material-symbols-outlined">close</span></button>
    </div>

    <div class="space-y-3">
      <div>
        <div class="bar mb-1">
          <label for="afAsset" class="m-0">Bien de inversión</label>
          <button type="button" id="afRegisterAssetLink" class="link-inline">¿Falta el bien? Registrar nuevo bien</button>
        </div>
        <select id="afAsset" required style="margin-top:0"></select>
        <div id="afAssetInfo" class="mt-2 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-xs"></div>
      </div>

      <div class="grid sm:grid-cols-3 gap-3">
        <label class="m-0">Año fiscal<input id="afYear" type="number" min="2000" max="2099" required></label>
        <label class="m-0">Trimestre fiscal<select id="afQuarter" required><option value="1">1.º trimestre</option><option value="2">2.º trimestre</option><option value="3">3.º trimestre</option><option value="4">4.º trimestre</option></select></label>
        <label class="m-0">Fecha del asiento<input id="afDate" type="date" min="2000-01-01" max="2099-12-31" required></label>
      </div>

      <div>
        <label for="afAmount" class="m-0">Importe a amortizar (€)</label>
        <input id="afAmount" type="number" step="0.01" min="0.01" required style="font-weight:600">
        <div id="afQuickBtns" class="flex flex-wrap items-center gap-2 mt-2"></div>
      </div>

      <div>
        <label for="afNote" class="m-0">Motivo / observación <span class="font-normal">(opcional)</span></label>
        <input id="afNote" list="amortReasons" maxlength="180" placeholder="Ej. Amortización acelerada, regularización cierre, ejercicios anteriores…">
        <datalist id="amortReasons">
          <option value="Amortización acelerada (ERD / pyme)"></option>
          <option value="Libertad de amortización (escaso valor)"></option>
          <option value="Regularización de cierre de ejercicio"></option>
          <option value="Amortización acumulada ejercicios anteriores"></option>
          <option value="Ajuste por criterio de asesoría fiscal"></option>
          <option value="Ajuste por baja o enajenación del bien"></option>
        </datalist>
      </div>

      <div id="afWarnings" class="warn-box space-y-1" hidden aria-live="polite"></div>
      <div id="afErr" role="alert" class="text-red-700 text-sm flex flex-wrap items-center gap-2"></div>
    </div>

    <div class="bar mt-5 pt-3 border-t border-light-outline-variant">
      <div><button type="button" id="afDeleteBtn" class="btn text-status-cancelled-fg" hidden><span class="material-symbols-outlined">delete</span>Eliminar asiento</button></div>
      <div class="actions">
        <button type="button" class="btn" data-close>Cancelar</button>
        <button type="submit" class="btn primary" id="afSubmitBtn">Guardar amortización</button>
      </div>
    </div>
  </form>
</dialog>

<!-- ================= MODAL: NUEVA / EDITAR PLANTILLA RECURRENTE ================= -->
<dialog id="recDialog" aria-labelledby="recTitle">
  <form id="recForm">
    <div class="bar mb-4"><h2 id="recTitle" class="font-headline text-title-md">Nueva plantilla de gasto recurrente</h2><button type="button" class="btn" data-close aria-label="Cerrar"><span class="material-symbols-outlined">close</span></button></div>
    <div class="grid sm:grid-cols-2 gap-3">
      <label class="sm:col-span-2">Nombre de la plantilla<input id="recName" required maxlength="90" placeholder="Ej. Alquiler local clínica"></label>
      <label>Proveedor<input id="recSupplier" required list="names" maxlength="85"></label>
      <label>Actividad económica<select id="recActivity" required></select></label>
      <label class="sm:col-span-2">Concepto IRPF / Gasto<select id="recConcept" required></select></label>
      <label>Periodicidad<select id="recFreq"><option value="Mensual">Mensual</option><option value="Bimestral">Bimestral</option><option value="Trimestral">Trimestral</option><option value="Anual">Anual</option></select></label>
      <label>Día habitual del mes<input id="recDay" type="number" min="1" max="28" value="1" required></label>
      <label>Medio de pago<select id="recPayMethod"><option value="Recibo domiciliado (SEPA)">Recibo domiciliado (SEPA)</option><option value="Transferencia">Transferencia</option><option value="Tarjeta">Tarjeta</option><option value="Efectivo">Efectivo</option><option value="Bizum">Bizum</option></select></label>
      <label>IVA (%)<select id="recRate"><option value="21">21 %</option><option value="10">10 %</option><option value="4">4 %</option><option value="0">0 %</option></select></label>
      <label>Base imponible (€)<input id="recBase" type="number" step="0.01" min="0.01" required></label>
      <label>Retención IRPF (€)<input id="recRet" type="number" step="0.01" min="0" value="0" required></label>
    </div>
    <label class="mt-3 flex items-center cursor-pointer"><input type="checkbox" id="recActive" checked class="text-light-primary"><span class="text-sm text-light-on-surface">Plantilla activa (incluir al generar pendientes del mes)</span></label>
    <div class="actions justify-end mt-5 pt-3 border-t border-light-outline-variant"><button type="button" class="btn" data-close>Cancelar</button><button class="btn primary">Guardar plantilla</button></div>
  </form>
</dialog>

<!-- ================= MODAL: INFORME MODELO 347 (COMPRAS · CLAVE A) ================= -->
<dialog id="m347Dialog" aria-labelledby="m347Title">
  <div class="bar mb-3">
    <div><h2 id="m347Title" class="font-headline text-title-md">Informe Modelo 347 · Gastos (Clave A)</h2><small>Operaciones anuales con proveedores superiores a 3.005,06 € (IVA incluido) con desglose trimestral.</small></div>
    <button type="button" class="btn" data-close aria-label="Cerrar"><span class="material-symbols-outlined">close</span></button>
  </div>
  <div class="flex flex-wrap items-center gap-4 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant mb-3">
    <label class="flex items-center gap-2 m-0">Ejercicio<select id="m347Year" style="width:92px;margin:0;height:32px"></select></label>
    <label class="flex items-center gap-1.5 m-0 cursor-pointer"><input type="checkbox" id="m347ExclRet" checked class="text-light-primary"><span>Excluir facturas con retención IRPF (Mod. 180/190)</span></label>
    <label class="flex items-center gap-1.5 m-0 cursor-pointer"><input type="checkbox" id="m347ExclIntra" checked class="text-light-primary"><span>Excluir intracomunitarias (Mod. 349)</span></label>
    <label class="flex items-center gap-1.5 m-0 cursor-pointer"><input type="checkbox" id="m347All" class="text-light-primary"><span>Mostrar también &le; 3.005,06 €</span></label>
  </div>
  <div id="m347Summary" class="grid sm:grid-cols-3 gap-3 mb-3"></div>
  <div class="table-wrap border border-light-outline-variant rounded-lg mb-4" style="max-height:44dvh">
    <table><thead><tr><th>NIF / CIF</th><th>Proveedor / Razón social</th><th>Prov.</th><th>Clave</th><th class="num">Fact.</th><th class="num">1T</th><th class="num">2T</th><th class="num">3T</th><th class="num">4T</th><th class="num">Total anual</th></tr></thead><tbody id="m347Rows"></tbody></table>
  </div>
  <div class="bar">
    <small>Uso orientativo. Las compras en Recargo de equivalencia se señalan con [RE] para su revisión con asesoría.</small>
    <div class="actions">
      <button type="button" class="btn text-light-primary" id="m347Pdf"><span class="material-symbols-outlined">picture_as_pdf</span>Descargar PDF</button>
      <button type="button" class="btn primary" id="m347Csv"><span class="material-symbols-outlined">table_view</span>Descargar CSV</button>
    </div>
  </div>
</dialog>

<!-- ================= MODAL UNIFICADO: DESCARGA DE LIBRO OFICIAL (PDF / CSV) ================= -->
<dialog id="bookExportDialog" style="max-width:500px" aria-labelledby="bookExportTitle">
  <div class="bar mb-3">
    <h2 id="bookExportTitle" class="font-headline text-title-md">Libro oficial</h2>
    <button type="button" class="btn" data-close aria-label="Cerrar"><span class="material-symbols-outlined">close</span></button>
  </div>
  <p id="bookExportDesc" class="text-sm text-light-on-surface-variant mb-4"></p>
  <label id="bookExportSelectWrap" class="mb-4"><span id="bookExportSelectLabel">Ejercicio fiscal</span><select id="bookExportSelect"></select></label>
  <div id="bookExportInfo" class="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-xs mb-4"></div>
  <div class="grid sm:grid-cols-2 gap-3 mb-4">
    <button type="button" id="bookExportPdfBtn" class="btn text-light-primary py-3 flex-col gap-1"><span class="material-symbols-outlined" style="font-size:24px">picture_as_pdf</span><span>Descargar PDF</span><small class="font-normal">Documento maquetado A4 horizontal</small></button>
    <button type="button" id="bookExportCsvBtn" class="btn primary py-3 flex-col gap-1"><span class="material-symbols-outlined" style="font-size:24px">table_view</span><span>Descargar CSV</span><small class="font-normal text-white/85">Hoja de cálculo estándar (UTF-8 · ;)</small></button>
  </div>
  <div class="actions justify-end"><button type="button" class="btn" data-close>Cerrar</button></div>
</dialog>
</main></div></div>${renderPreviewModalHtml()}<script>
${renderCoreRuntimeJs()}
initShell(); initPreviewModal();
const exportBook = ${exportBook.toString()};
const exportAnnualExpensesBook = ${exportAnnualExpensesBook.toString()};
const exportAssetsBook = ${exportAssetsBook.toString()};
const buildModel347Data = ${buildModel347Data.toString()};
const exportModel347 = ${exportModel347.toString()};
(${expenses.toString()})();
</script></body></html>`;
const dir = new URL('../../prototype/screens/gastos/',import.meta.url);
fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(new URL('Gastos.html',dir),html);

function expenses(){
  const el=id=>document.getElementById(id), val=id=>el(id).value, esc=escHtml;
  const money=n=>(n/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'}), cents=n=>Math.round(Number(n)*100);
  const eurVal=n=>(Number(n)||0).toLocaleString('es-ES',{style:'currency',currency:'EUR'});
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
  const todayIso=`${Y}-${pad(M)}-${pad(now.getDate())}`;
  const iso=d=>{if(/^\d{4}-/.test(d))return d;const [day,m,y]=String(d).split(' ');return `${y}-${pad(months.findIndex(x=>x.toLowerCase().startsWith(m?.slice(0,3).toLowerCase()))+1)}-${pad(day)}`};
  const suppliers=state.suppliers.map(x=>x.name);
  const issued=state.invoices.filter(x=>!x.isDraft && x.status!=='Borrador' && x.status!=='Anulada').map(x=>{
    const b=calcInvoiceBreakdown(x.items);return {date:iso(x.date),number:x.id,base:cents(b.base),vat:cents(b.total)-cents(b.base),total:cents(b.total),paid:cents(x.paidAmount||0),method:x.method};
  });
  const cash=state.cashClosings.map(x=>({...x,date:iso(x.date)}));
  function expense(date,number,supplier,concept,base,rate,ret){
    const vat=Math.round(base*rate/100);return {date,number,supplier,concept,base,rate,ret,vat,total:base+vat-ret};
  }
  const clinicCfg = state.clinic || SEED_DATA.clinic;
  const isCompany = /Sociedad mercantil|Impuesto sobre Sociedades/i.test(clinicCfg.legalForm || '');
  const allActivities = clinicCfg.economicActivities ?? SEED_DATA.clinic.economicActivities;
  const active = allActivities.filter(a=>a.enabled);
  const configuredCommonGroups = Array.isArray(clinicCfg.commonExpenseGroups)
    ? clinicCfg.commonExpenseGroups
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

  if (isCompany) {
    el('categoryLabel').textContent = 'Concepto de gasto';
    el('conceptColHead').textContent = 'Concepto de gasto';
    el('conceptFormLabel').textContent = 'Concepto de gasto';
  }

  function renderFiscalScope() {
    const shortForm = isCompany
      ? 'Sociedad mercantil (IS)'
      : (/Comunidad de bienes|Sociedad civil/i.test(clinicCfg.legalForm || '') ? 'Comunidad de bienes (IRPF)' : 'Autónomo (IRPF)');
    const sectorsTxt = clinicCfg.differentiatedSectors
      ? `Sectores diferenciados · Prorrata comunes ${Number(clinicCfg.provisionalProrrata ?? 100)} %`
      : 'Actividad unificada';
    const seriesTxt = clinicCfg.separateSeriesByActivity ? 'Series por actividad' : 'Serie única';
    const periodTxt = clinicCfg.seriesPeriodicity === 'monthly' ? 'Periodicidad mensual' : 'Periodicidad anual';
    el('fiscalScope').innerHTML = `<span class="fiscal-pill"><span class="material-symbols-outlined text-[15px]">account_balance</span>${esc(shortForm)} · ${esc(sectorsTxt)} · ${esc(seriesTxt)} · ${esc(periodTxt)}</span><a href="../configuracion-clinica/ConfiguracionClinica.html?tab=facturacion" class="text-xs font-semibold text-light-primary hover:underline">Configurar facturación</a>`;
  }
  renderFiscalScope();

  // Almacenamiento en memoria para adjuntos pesados de la sesión (evita QuotaExceededError en localStorage)
  const sessionAttachments = new WeakMap();
  let currentAttach = null;
  let splitVisible = false;

  const fresh=!state.expenses;
  state.expenses ??= [
    ...[[1,1,0,85,10],[4,3,1,76,21],[7,4,11,94,21],[10,2,0,165,21],[10,6,4,118,21],[11,7,9,180,21,27],[11,5,11,32,21],[12,0,0,128.4,10],[12,6,4,83.5,21],[12,3,1,45,21],[12,7,9,120,21,18],[12,4,11,90,21],[12,2,0,68,21],[12,1,0,92,10]].map(([m,s,c,b,r,t=0],i)=>expense(`2026-${pad(m)}-${pad(i+2)}`,`FV-26-${1041+i}`,suppliers[s]||'Proveedor clínico',({0:catalog.stock,1:catalog.stock,4:catalog.utilities,9:catalog.professional,11:catalog.external})[c],cents(b),r,cents(t))),
    {
      ...expense('2026-03-18','FV-26-1055',suppliers[3]||'B. Braun VetCare',catalog.amort,cents(2650),21,0),
      _seedAct:'vet',
      _seedDesc:'Autoclave de sobremesa Clase B 18L',
      paymentStatus:'Pagada',
      paymentMethod:'Transferencia',
      asset:{id:'ast-autoclave-2026',assetDesc:'Autoclave de sobremesa Clase B 18L',amort:12,yearsRE:5,assetType:'Maquinaria',notes:'Quirófano · Garantía 3 años',offDate:''}
    },
    {
      ...expense('2026-09-14','FV-26-1056',suppliers[1]||'Centauro Veterinaria',catalog.stock,cents(112.5),21,0),
      _seedAct:'grooming',
      _seedDesc:'Cosmética dermatológica y cuchillas de peluquería',
      paymentStatus:'Pendiente',
      paymentMethod:'Recibo domiciliado (SEPA)'
    },
    {
      ...expense('2025-05-10','FV-25-0812',suppliers[0]||'Distrivet · Covetrus',catalog.amort,cents(3800),21,0),
      _seedAct:'vet',
      _seedDesc:'Ecógrafo portátil Doppler veterinario',
      paymentStatus:'Pagada',
      paymentMethod:'Transferencia',
      asset:{id:'ast-ecografo-2025',assetDesc:'Ecógrafo portátil Doppler veterinario',amort:12,yearsRE:4,assetType:'Maquinaria',notes:'Sala de imagen y consulta 2',offDate:''}
    },
    // Amortizaciones trimestrales 2025 del Ecógrafo (permite revisar/ajustar desde el primer uso sin afectar 2026)
    ...[
      ['2025-06-30',2,'AMORT-2025-T2-01',6514,'Prorrateo alta 10/05/2025 (52/91 días)'],
      ['2025-09-30',3,'AMORT-2025-T3-01',11400,''],
      ['2025-12-31',4,'AMORT-2025-T4-01',11400,''],
    ].map(([d,tq,num,amt,note])=>({
      date:d, receiptDate:'', docType:'Asiento de amortización', operationType:'Nacional',
      number:num, supplier:'Amortización inmovilizado',
      activity:'vet', activityName:active.find(a=>a.id==='vet')?.name||'Clínica veterinaria',
      fy:2025, fq:tq, paymentStatus:'No aplica', paymentMethod:'—', cashMovementId:'',
      isAmortization:true, amortAssetId:'ast-ecografo-2025',
      amortAssetKey:`2025-05-10|FV-25-0812|${suppliers[0]||'Distrivet · Covetrus'}`,
      amortOrigin:'auto', amortOriginalCents:amt, amortNote:note,
      attachment:null, asset:null, concept:catalog.amort,
      lines:[{desc:`Amortización T${tq}/2025 · Ecógrafo portátil Doppler veterinario${note?' · '+note:''}`,source:'price',qty:1,price:amt,pvp:amt,base:amt,rate:0,reRate:0,vat:0,re:0,total:amt}],
      base:amt, vat:0, re:0, ret:0, total:amt
    }))
  ];
  const data=state.expenses, selected=new Set(), size=7;
  const legacyAssetKeyOf = x => `${x.date}|${x.number}|${x.supplier}`;
  for(const x of data){
    x.concept=currentConcept(x.concept);
    for(const l of x.lines||[])if(l.concept)l.concept=currentConcept(l.concept);
    x.fy??=+x.date.slice(0,4);x.fq??=q(+x.date.slice(5,7));
    x.docType??=(x.isAmortization?'Asiento de amortización':'Factura ordinaria');
    x.operationType??='Nacional';
    x.receiptDate??='';
    x.paymentStatus??=(x.isAmortization?'No aplica':'Pagada');
    if(!x.paymentMethod){
      const supObj=state.suppliers.find(s=>s.name===x.supplier);
      x.paymentMethod=x.isAmortization?'—':(supObj?.paymentMethod==='Contado / Efectivo'?'Efectivo':(supObj?.paymentMethod||'Transferencia'));
    }
    if(x.asset && !x.asset.id){
      x.asset.id = 'ast-' + String(x.date||'').replace(/\D/g,'') + '-' + String(x.number||'').replace(/[^a-zA-Z0-9]/g,'').toLowerCase();
    }
    if(x.isAmortization){
      x.amortOrigin ??= 'auto';
      if (x.amortOrigin === 'auto' && x.amortOriginalCents == null) x.amortOriginalCents = x.base || 0;
      x.amortNote ??= '';
    }
    if(x.lines)continue;
    const id=fresh?(x._seedAct||(['sup7','sup8'].some(k=>state.suppliers.some(s=>s.id===k&&s.name===x.supplier))?'common':x.supplier===suppliers[2]?'shop':'vet')):'';
    const a=active.find(a=>a.id===id);
    const cg=commonGroups.find(g=>g.id===id);
    x.activity=a?.id||(cg?cg.id:'');
    x.activityName=a?.name||(cg?cg.name:'Sin asignar');x.re=0;
    const reRate=a?.ivaRegime==='Recargo de equivalencia'?surcharge(x.rate):0;
    x.re=Math.round(x.base*Math.round(reRate*10)/1000);x.total+=x.re;
    x.lines=[{desc:x._seedDesc||'',qty:1,price:x.base,base:x.base,rate:x.rate,vat:x.vat,reRate,re:x.re,total:x.total+x.ret}];
    delete x._seedAct; delete x._seedDesc;
  }
  // Enlace retrocompatible amortAssetId <-> amortAssetKey
  const keyToAssetId = new Map(data.filter(x => x.asset).map(x => [legacyAssetKeyOf(x), x.asset.id]));
  for (const r of data) {
    if (r.isAmortization && !r.amortAssetId && r.amortAssetKey && keyToAssetId.has(r.amortAssetKey)) {
      r.amortAssetId = keyToAssetId.get(r.amortAssetKey);
    }
  }

  // Colección propia de Regularizaciones de IVA en bienes de inversión (Arts. 107 y 110 LIVA · Casilla 43 Mod. 303)
  state.ivaRegularizations ??= [];
  const ivaRegs = state.ivaRegularizations;
  for (const reg of ivaRegs) {
    if (!reg.assetId && reg.assetKey && keyToAssetId.has(reg.assetKey)) reg.assetId = keyToAssetId.get(reg.assetKey);
    reg.origin ??= 'auto';
    reg.kind ??= 'annual';
    reg.note ??= '';
  }

  // Plantillas de gastos recurrentes
  state.recurringExpenses ??= [
    { id:'rec-1', name:'Alquiler local clínica', supplier:'Patrimonial El Rocho S.L.', activity:commonGroups[0]?.id||'vet', concept:catalog.rent, freq:'Mensual', day:1, paymentMethod:'Transferencia', base:cents(1100), rate:21, ret:cents(209), active:true, lastGenerated:'' },
    { id:'rec-2', name:'Suministro eléctrico clínica', supplier:suppliers[6]||'Iberdrola Energía', activity:commonGroups[0]?.id||'vet', concept:catalog.utilities, freq:'Mensual', day:5, paymentMethod:'Recibo domiciliado (SEPA)', base:cents(95), rate:21, ret:0, active:true, lastGenerated:'2026-12' },
    { id:'rec-3', name:'Asesoría fiscal y laboral', supplier:suppliers[7]||'Gestoría Fiscal Sur', activity:commonGroups[0]?.id||'vet', concept:catalog.professional, freq:'Mensual', day:10, paymentMethod:'Recibo domiciliado (SEPA)', base:cents(120), rate:21, ret:cents(18), active:true, lastGenerated:'2026-12' },
    { id:'rec-4', name:'Recogida residuos biosanitarios', supplier:suppliers[5]||'Envialia Clínicas', activity:'vet', concept:catalog.external, freq:'Trimestral', day:15, paymentMethod:'Recibo domiciliado (SEPA)', base:cents(78), rate:21, ret:0, active:true, lastGenerated:'2026-11' },
  ];

  const iconBtn=(attrs,icon,title,cls='')=>`<button type="button" ${attrs} title="${esc(title)}" aria-label="${esc(title)}" class="icon-btn ${cls}"><span class="material-symbols-outlined">${icon}</span></button>`;
  let activeTab='invoices', page=1, filtered=[], editing=null, editingRec=null, pendingTemplate=null;
  const year=()=>+val('year'), month=x=>+x.date.slice(5,7), inYear=x=>(x.fy??+x.date.slice(0,4))===year();
  const fiscalQ=x=>x.fq??q(month(x));
  const sum=(rows,k)=>rows.reduce((s,x)=>s+(Number(x[k])||0),0);
  const quarters=[1,2,3,4];

  function safePersist() {
    try {
      saveState(state);
    } catch {
      // Si localStorage se llena por algún adjunto, quitamos los dataUrl grandes y guardamos el resto
      for (const x of data) {
        if (x.attachment?.dataUrl && x.attachment.dataUrl.length > 120000) {
          sessionAttachments.set(x, { ...x.attachment });
          x.attachment = { name: x.attachment.name, mime: x.attachment.mime, size: x.attachment.size, inSessionOnly: true };
        }
      }
      saveState(state);
    }
  }

  function setTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.gtab-btn').forEach(btn => {
      const on = btn.dataset.gtab === tab;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.className = 'gtab-btn pb-2.5 border-b-2 font-headline text-title-md inline-flex items-center gap-1.5 '
        + (on ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface');
    });
    el('panel-invoices').hidden = tab !== 'invoices';
    el('panel-assets').hidden = tab !== 'assets';
    el('panel-recurring').hidden = tab !== 'recurring';
    if (tab === 'assets') renderAssetsTab();
    if (tab === 'recurring') renderRecurringTab();
  }
  document.querySelectorAll('.gtab-btn').forEach(b => b.onclick = () => setTab(b.dataset.gtab));

  function updateTabCounts() {
    el('tab-count-invoices').textContent = String(data.filter(inYear).length);
    el('tab-count-assets').textContent = String(data.filter(x => x.asset).length);
    el('tab-count-recurring').textContent = String((state.recurringExpenses || []).filter(r => r.active).length);
  }

  function populateActivityFilter() {
    const prev = val('activityFilter');
    const prevAsset = val('assetActFilter');
    const opts = [opt('', 'Todas las actividades')];
    const seen = new Set();
    for (const a of active) { opts.push(opt(a.id, a.name)); seen.add(a.id); }
    for (const g of commonGroups) { opts.push(opt(g.id, g.name)); seen.add(g.id); }
    for (const x of data) {
      if (x.activity && !seen.has(x.activity)) { opts.push(opt(x.activity, x.activityName || x.activity)); seen.add(x.activity); }
    }
    if (data.some(x => !x.activity)) opts.push(opt('__unassigned__', 'Sin asignar'));
    const htmlOpts = opts.join('');
    el('activityFilter').innerHTML = htmlOpts;
    el('assetActFilter').innerHTML = htmlOpts;
    if ([...el('activityFilter').options].some(o => o.value === prev)) el('activityFilter').value = prev;
    if ([...el('assetActFilter').options].some(o => o.value === prevAsset)) el('assetActFilter').value = prevAsset;
  }

  function options(y){
    const years=new Set([Y,Y-1,...[...data,...issued,...cash].map(x=>x.fy??Number(x.date.slice(0,4))).filter(Boolean)]);
    el('year').innerHTML=[...years].sort((a,b)=>b-a).map(n=>opt(n,n)).join('');el('year').value=y;
    el('vendor').innerHTML=opt('','Todos')+[...new Set([...suppliers,...data.filter(x=>!x.isAmortization).map(x=>x.supplier)])].sort().map(s=>opt(s,s)).join('');
    populateActivityFilter();
  }
  el('fq').innerHTML=quarters.map(n=>opt(n,n+'.º trimestre')).join('');
  const types=['Edificios y construcciones','Elementos de transporte','Equipos informáticos y software','Instalaciones y mobiliario','Maquinaria','Útiles y herramientas'];
  el('assetType').innerHTML=opt('','Seleccionar tipo')+types.map(t=>opt(t,t)).join('');
  el('assetKindFilter').innerHTML=opt('','Todos los tipos')+types.map(t=>opt(t,t)).join('');
  options(Y);el('quarter').innerHTML=opt('','Todos')+quarters.map(n=>opt(n,`${n}.º trim.`)).join('');
  el('month').innerHTML=opt('','Todos')+months.map((s,i)=>opt(i+1,s)).join('');
  const list=concepts.map(s=>opt(s,s)).join('');el('concept').innerHTML=opt('','Seleccionar concepto')+list;el('category').innerHTML=opt('','Todos los conceptos')+list;
  el('recConcept').innerHTML=opt('','Seleccionar concepto')+list;
  el('assetFilter').innerHTML=[opt('','Todos'),opt('only','Solo bienes de inversión'),opt('active','Bienes activos (sin baja)'),opt('off','Bienes dados de baja'),opt('exclude','Excluir bienes de inversión')].join('');
  el('taxFilter').innerHTML=[opt('','Todos'),opt('with-ret','Con retención IRPF'),opt('no-ret','Sin retención IRPF'),opt('with-re','Con recargo de equivalencia'),opt('vat-0','IVA 0 % / Exento'),opt('intra','Intracomunitarias (ISP)'),opt('rect','Rectificativas / abonos'),opt('amort','Asientos de amortización')].join('');
  el('payFilter').innerHTML=[opt('','Todos'),opt('Pagada','Pagadas'),opt('Pendiente','Pendientes'),opt('cash','Efectivo en Caja')].join('');
  el('names').innerHTML=suppliers.map(s=>opt(s,s)).join('');

  // ---- Cálculo orientativo IVA deducible según configuración de Clínica ----
  function getDeductPct(x) {
    if (/no deducible/i.test(x.concept || '')) return 0;
    const act = allActivities.find(a => a.id === x.activity);
    const cg = findCommonGroup(x.activity);
    const diffSectors = !!clinicCfg.differentiatedSectors;
    const prorrata = Math.min(100, Math.max(0, Number(clinicCfg.provisionalProrrata ?? 100)));
    const rule = clinicCfg.commonExpensesRule || '';
    if (act) {
      if (act.ivaRegime === 'Recargo de equivalencia' || act.ivaRegime === 'Exento / No sujeto') return 0;
      if (diffSectors && rule === 'Prorrata general única') return prorrata;
      return 100;
    }
    if (cg) {
      const members = (cg.activityIds || []).map(id => allActivities.find(a => a.id === id)).filter(Boolean);
      const allNonDed = members.length > 0 && members.every(m => m.ivaRegime === 'Recargo de equivalencia' || m.ivaRegime === 'Exento / No sujeto');
      const anyNonDed = members.some(m => m.ivaRegime === 'Recargo de equivalencia' || m.ivaRegime === 'Exento / No sujeto');
      if (allNonDed) return 0;
      if (diffSectors && (anyNonDed || prorrata < 100)) return prorrata;
      return 100;
    }
    return 0;
  }

  // ---- Tarjeta resumen de bases y cuotas para modelos fiscales ----
  function syncTaxModelsPeriodOptions() {
    const y = year();
    const cur = el('taxModelsPeriod').value;
    const defVal = val('quarter') ? 'T' + val('quarter') : 'T' + q(reference());
    el('taxModelsPeriod').innerHTML = [
      opt('T1', `1.º trimestre ${y}`),
      opt('T2', `2.º trimestre ${y}`),
      opt('T3', `3.º trimestre ${y}`),
      opt('T4', `4.º trimestre ${y}`),
      opt('ALL', `Ejercicio completo ${y}`),
    ].join('');
    el('taxModelsPeriod').value = cur && [...el('taxModelsPeriod').options].some(o => o.value === cur) ? cur : defVal;
  }

  function renderTaxModels() {
    const y = year();
    const mode = el('taxModelsPeriod').value || ('T' + q(reference()));
    const isFull = mode === 'ALL';
    const selQ = isFull ? 4 : Number(mode.slice(1));
    const qMatch = x => (x.fy ?? +x.date.slice(0, 4)) === y && (isFull || fiscalQ(x) === selQ);
    const ytMatch = x => (x.fy ?? +x.date.slice(0, 4)) === y && fiscalQ(x) <= selQ;

    const expPeriod = data.filter(qMatch);
    const incPeriod = issued.filter(x => +x.date.slice(0, 4) === y && (isFull || q(+x.date.slice(5, 7)) === selQ));
    const expYtd = data.filter(ytMatch);
    const incYtd = issued.filter(x => +x.date.slice(0, 4) === y && q(+x.date.slice(5, 7)) <= selQ);

    const vatRep = sum(incPeriod, 'vat');
    const vatSop = sum(expPeriod, 'vat');
    const vatDed = expPeriod.reduce((s, x) => s + Math.round((x.vat || 0) * getDeductPct(x) / 100), 0);
    const includeIvaReg = isFull || selQ === 4;
    const ivaRegYearRows = includeIvaReg ? ivaRegs.filter(r => r.year === y) : [];
    const ivaRegTotal = ivaRegYearRows.reduce((s, r) => s + (Number(r.adjustmentCents) || 0), 0);
    const vatDiff = vatRep - (vatDed + ivaRegTotal);
    const reTot = sum(expPeriod, 're');
    const intraTot = expPeriod.filter(x => x.operationType === 'Intracomunitaria (ISP)').reduce((s, x) => s + (x.base || 0), 0);

    const rateSums = [21, 10, 4, 0].map(r => {
      const b = expPeriod.reduce((s, x) => s + (x.lines || []).filter(l => Number(l.rate) === r).reduce((ls, l) => ls + (l.base || 0), 0), 0);
      return b ? `${r}%: ${money(b)}` : '';
    }).filter(Boolean);

    // Modelo 130 (acumulado YTD) o Resultado IS
    const ytdIncome = sum(incYtd, 'base');
    const ytdDedExpense = expYtd.reduce((s, x) => {
      if (/no deducible/i.test(x.concept || '')) return s;
      const dedVat = Math.round((x.vat || 0) * getDeductPct(x) / 100);
      const nonDedTaxes = (x.vat || 0) - dedVat + (x.re || 0);
      return s + (x.base || 0) + nonDedTaxes;
    }, 0);
    const ytdNet = ytdIncome - ytdDedExpense;
    const est130 = ytdNet > 0 ? Math.round(ytdNet * 0.2) : 0;

    // Modelos 111 y 115 (retenciones practicadas en el periodo)
    const ret115Rows = expPeriod.filter(x => (x.ret || 0) > 0 && x.concept === catalog.rent);
    const ret111Rows = expPeriod.filter(x => (x.ret || 0) > 0 && x.concept !== catalog.rent);
    const ret115 = sum(ret115Rows, 'ret');
    const ret111 = sum(ret111Rows, 'ret');
    const ret115Parties = new Set(ret115Rows.map(x => x.supplier)).size;
    const ret111Parties = new Set(ret111Rows.map(x => x.supplier)).size;

    const periodLabel = isFull ? `Ejercicio ${y}` : `${selQ}.º trimestre ${y}`;
    el('taxModelsSubtitle').textContent = `${periodLabel} · ${expPeriod.length} gastos y ${incPeriod.length} facturas emitidas`;
    el('taxModelsGrid').innerHTML = `
      <div class="tax-card">
        <div class="bar mb-1"><b class="text-light-primary text-sm">Modelo 303 · IVA</b><span class="pill pill-blue">${esc(periodLabel)}</span></div>
        <div class="space-y-1 text-xs">
          <div class="bar"><span>IVA repercutido (ventas)</span><b>${money(vatRep)}</b></div>
          <div class="bar"><span>IVA soportado (${clinicCfg.differentiatedSectors ? 'deducible orient.' : 'gastos'})</span><b>${money(vatDed)}${vatDed !== vatSop ? ` <span class="text-light-outline font-normal">(de ${money(vatSop)})</span>` : ''}</b></div>
          ${ivaRegYearRows.length ? `<div class="bar"><span>Regularización bienes inversión (Cas. 43)</span><b class="${ivaRegTotal >= 0 ? 'text-emerald-700' : 'text-red-700'}">${signedMoney(ivaRegTotal)}</b></div>` : ''}
          <div class="bar pt-1 border-t border-light-outline-variant"><span>Diferencia orientativa</span><b class="${vatDiff >= 0 ? 'text-light-primary' : 'text-emerald-700'}">${money(vatDiff)}</b></div>
          <small class="pt-1">Bases gastos: ${rateSums.length ? rateSums.join(' · ') : '0,00 €'}${reTot ? ` · RE ${money(reTot)}` : ''}${intraTot ? ` · ISP ${money(intraTot)}` : ''}</small>
        </div>
      </div>
      <div class="tax-card">
        <div class="bar mb-1"><b class="text-light-primary text-sm">${isCompany ? 'Resultado acumulado · IS' : 'Modelo 130 · IRPF'}</b><span class="pill pill-slate">Acum. T1–T${selQ} ${y}</span></div>
        <div class="space-y-1 text-xs">
          <div class="bar"><span>Ingresos acumulados (sin IVA)</span><b>${money(ytdIncome)}</b></div>
          <div class="bar"><span>Gastos deducibles acumulados</span><b>${money(ytdDedExpense)}</b></div>
          <div class="bar pt-1 border-t border-light-outline-variant"><span>Rendimiento neto orientativo</span><b class="${ytdNet < 0 ? 'text-red-700' : 'text-emerald-700'}">${money(ytdNet)}</b></div>
          <small class="pt-1">${isCompany ? 'Base previa orientativa (Impuesto sobre Sociedades).' : `Pago fraccionado orientativo (20 %): ${money(est130)}`}</small>
        </div>
      </div>
      <div class="tax-card">
        <div class="bar mb-1"><b class="text-light-primary text-sm">Modelos 111 y 115 · Retenciones</b><span class="pill pill-amber">${esc(periodLabel)}</span></div>
        <div class="space-y-1 text-xs">
          <div class="bar"><span>Mod. 111 (profesionales · ${ret111Parties} perc.)</span><b>${money(ret111)}</b></div>
          <div class="bar"><span>Mod. 115 (alquileres · ${ret115Parties} perc.)</span><b>${money(ret115)}</b></div>
          <div class="bar pt-1 border-t border-light-outline-variant"><span>Total retenciones a ingresar</span><b class="text-light-primary">${money(ret111 + ret115)}</b></div>
          <small class="pt-1">${(ret111 + ret115) > 0 ? 'Las facturas con retención se excluyen por defecto del Modelo 347.' : 'Sin retenciones practicadas en este periodo.'}</small>
        </div>
      </div>
    `;
  }
  el('taxModelsPeriod').onchange = renderTaxModels;
  el('toggleTaxModels').onclick = () => {
    const body = el('taxModelsBody');
    const willHide = !body.hidden;
    body.hidden = willHide;
    el('toggleTaxModels').textContent = willHide ? 'Mostrar' : 'Ocultar';
    el('toggleTaxModels').setAttribute('aria-expanded', willHide ? 'false' : 'true');
  };

  function syncAnnualBookButtons() {
    const y = year();
    const yearCount = data.filter(inYear).length;
    el('annualBookBtn').title = yearCount
      ? `Descargar Libro de Gastos ${y} (${yearCount} registros) en PDF o CSV conforme a la configuración de facturación`
      : `Abrir opciones de descarga del Libro de Gastos`;
  }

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
    el('rows').innerHTML=filtered.slice(start,start+size).map((x,i)=>{
      const idx = start + i;
      const docTags = [
        x.isAmortization ? '<span class="pill pill-purple">Amortización</span>' : (x.docType && x.docType !== 'Factura ordinaria' ? `<span class="pill ${x.docType.includes('rectificativa') ? 'pill-red' : 'pill-slate'}">${esc(x.docType.includes('rectificativa') ? 'Rectificativa' : 'Ticket')}</span>` : ''),
        x.operationType && x.operationType !== 'Nacional' ? `<span class="pill pill-amber">${esc(x.operationType === 'Intracomunitaria (ISP)' ? 'ISP' : x.operationType)}</span>` : '',
        (x.attachment || sessionAttachments.has(x)) ? '<span class="pill pill-slate" title="Tiene documento adjunto"><span class="material-symbols-outlined" style="font-size:13px">attach_file</span>Adj.</span>' : '',
      ].filter(Boolean).join(' ');
      const assetHtml=x.asset
        ? `<div class="mt-0.5"><span class="pill ${x.asset.offDate?'pill-slate':'pill-blue'}" title="${esc(x.asset.assetDesc||'')}">${x.asset.offDate?'Bien de inversión · Baja':'Bien de inversión'}</span>${x.asset.assetDesc?`<small>${esc(x.asset.assetDesc)}</small>`:''}</div>`
        : '';
      const payHtml = x.isAmortization
        ? '<span class="pill pill-slate">Interno</span>'
        : `<button type="button" data-toggle-pay="${idx}" title="Cambiar estado de pago" class="pill ${x.paymentStatus==='Pagada'?'pill-green':'pill-amber'}">${esc(x.paymentStatus||'Pagada')}</button><small>${esc(x.paymentMethod||'—')}${x.cashMovementId?' · <b class="text-light-primary">Caja</b>':''}</small>`;
      return `<tr data-row="${idx}" title="Doble clic para editar">
        <td><input type="checkbox" class="text-light-primary" data-index="${idx}" aria-label="Seleccionar ${esc(x.number)}" ${selected.has(x)?'checked':''}></td>
        <td>${formatIsoDateEs(x.date)}<small>T${x.fq} · ${x.fy}</small></td>
        <td><button class="text-light-primary hover:underline font-medium" data-edit="${idx}">${esc(x.number)}</button>${docTags?`<div class="flex flex-wrap gap-1 mt-0.5">${docTags}</div>`:''}</td>
        <td>${esc(x.supplier)}<small>${esc(x.activityName)}</small></td>
        <td>${esc(x.concept)}${assetHtml}</td>
        <td data-label="Pago">${payHtml}</td>
        <td class="num" data-label="Base">${money(x.base)}</td>
        <td class="num" data-label="IVA">${money(x.vat)}${x.re?'<small>RE '+money(x.re)+'</small>':''}</td>
        <td class="num" data-label="Ret.">${money(x.ret)}</td>
        <td class="num font-bold" data-label="Total">${money(x.total)}</td>
        <td><div class="row-acts">${x.isAmortization?'':iconBtn(`data-dup="${idx}"`,'content_copy','Duplicar factura '+x.number)}${iconBtn(`data-delete="${idx}"`,'delete','Eliminar factura '+x.number,'danger')}</div></td>
      </tr>`;
    }).join('')||'<tr><td colspan="11" style="text-align:center;padding:32px">No hay facturas con estos filtros.</td></tr>';
    el('range').textContent=`Mostrando ${filtered.length?start+1:0}–${Math.min(start+size,filtered.length)} de ${filtered.length}`;
    el('page').textContent=`${page}/${pages}`;el('prev').disabled=page===1;el('next').disabled=page>=pages;totals();
  }

  function matchesAsset(x, mode) {
    if (!mode) return true;
    if (mode === 'only') return !!x.asset;
    if (mode === 'active') return !!x.asset && !x.asset.offDate;
    if (mode === 'off') return !!x.asset && !!x.asset.offDate;
    if (mode === 'exclude') return !x.asset;
    return true;
  }
  function matchesTax(x, mode) {
    if (!mode) return true;
    if (mode === 'with-ret') return (x.ret || 0) > 0;
    if (mode === 'no-ret') return !(x.ret > 0);
    if (mode === 'with-re') return (x.re || 0) > 0;
    if (mode === 'vat-0') return (x.lines || []).some(l => Number(l.rate) === 0);
    if (mode === 'intra') return x.operationType === 'Intracomunitaria (ISP)';
    if (mode === 'rect') return x.docType === 'Factura rectificativa / abono';
    if (mode === 'amort') return !!x.isAmortization;
    return true;
  }
  function matchesPay(x, mode) {
    if (!mode) return true;
    if (mode === 'cash') return !!x.cashMovementId;
    return (x.paymentStatus || 'Pagada') === mode;
  }
  function matchesActivity(x, mode) {
    if (!mode) return true;
    if (mode === '__unassigned__') return !x.activity;
    return x.activity === mode;
  }
  function matchesQuery(x, query) {
    if (!query) return true;
    const hay = [
      x.number, x.supplier, x.concept, x.activityName, x.docType, x.operationType,
      x.asset?.assetDesc, x.asset?.assetType, x.asset?.notes,
      ...(x.lines || []).map(l => l.desc)
    ].filter(Boolean).join(' ').toLowerCase();
    return hay.includes(query);
  }
  function filter(){
    selected.clear();page=1;
    const qText = val('search').trim().toLowerCase();
    const actF = val('activityFilter');
    const assetF = val('assetFilter');
    const taxF = val('taxFilter');
    const payF = val('payFilter');
    filtered=data.filter(x=>
      inYear(x)
      && (!val('quarter')||fiscalQ(x)===+val('quarter'))
      && (!val('month')||month(x)===+val('month'))
      && (!val('category')||(x.concept===val('category')||x.lines.some(l=>l.concept===val('category'))))
      && (!val('vendor')||x.supplier===val('vendor'))
      && matchesActivity(x, actF)
      && matchesAsset(x, assetF)
      && matchesTax(x, taxF)
      && matchesPay(x, payF)
      && matchesQuery(x, qText)
    ).sort((a,b)=>b.date.localeCompare(a.date));
    overview();syncTaxModelsPeriodOptions();renderTaxModels();syncAnnualBookButtons();updateTabCounts();render();
  }
  el('filters').onchange=({target})=>{if(target.id!=='search')filter()};
  el('search').oninput=()=>{filter()};
  el('clear').onclick=()=>{['month','quarter','activityFilter','search','category','vendor','assetFilter','taxFilter','payFilter'].forEach(id=>el(id).value='');filter()};
  el('prev').onclick=()=>{page--;render()};el('next').onclick=()=>{page++;render()};
  el('all').onchange=e=>{selected.clear();if(e.target.checked)filtered.forEach(x=>selected.add(x));render()};
  el('rows').onchange=({target})=>{const x=filtered[target.dataset.index];target.checked?selected.add(x):selected.delete(x);totals()};

  // ---- Sincronización con Caja cuando se paga en efectivo ----
  function syncCashMovementForExpense(x, shouldSync) {
    if (!state.cashSession) {
      state.cashSession = { id: 'CAJA-' + Date.now(), date: todayIso, isOpen: true, openingFloat: 150, movements: [] };
    }
    state.cashSession.movements ??= [];
    const movs = state.cashSession.movements;
    const existingIdx = x.cashMovementId ? movs.findIndex(m => m.id === x.cashMovementId) : -1;

    if (shouldSync && x.paymentStatus === 'Pagada' && x.paymentMethod === 'Efectivo' && x.total > 0 && !x.isAmortization) {
      const amountEur = -Number((Math.abs(x.total) / 100).toFixed(2));
      const label = `Pago gasto ${x.number} · ${x.supplier}`;
      const staffName = (typeof getActiveUserStaff === 'function' ? getActiveUserStaff().name : clinicCfg.activeUser?.name) || 'Recepción';
      const nowT = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      if (existingIdx >= 0) {
        movs[existingIdx].amount = amountEur;
        movs[existingIdx].label = label;
        movs[existingIdx].clientName = x.supplier;
        movs[existingIdx].docRef = x.number;
      } else {
        const movId = 'mov-exp-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        movs.push({
          id: movId,
          time: nowT,
          type: 'cash_out',
          method: 'Efectivo',
          label,
          clientName: x.supplier,
          docRef: x.number,
          amount: amountEur,
          by: staffName,
        });
        x.cashMovementId = movId;
      }
      return true;
    } else {
      if (existingIdx >= 0) movs.splice(existingIdx, 1);
      x.cashMovementId = '';
      return false;
    }
  }

  let pending = null, pendingIvaReg = null;
  function signedMoney(c) {
    const n = Number(c) || 0;
    if (n > 0) return '+' + money(n);
    if (n < 0) return '−' + money(Math.abs(n));
    return money(0);
  }
  function openRemoveModal(item, opts = {}) {
    if (opts.isIvaReg) {
      pending = null;
      pendingIvaReg = item;
      const linked = findAssetForIvaReg(item);
      el('removeTitle').textContent = '¿Eliminar regularización de IVA?';
      el('removeInfo').textContent = `${item.number} · Ejercicio ${item.year} · ${linked ? linked.asset.assetDesc : 'Bien de inversión'} · ${signedMoney(item.adjustmentCents)}`;
      el('removeSmall').textContent = 'Se eliminará este ajuste de la Casilla 43 del Modelo 303 y del Libro de Bienes de Inversión. Esta acción no se puede deshacer.';
      el('confirmRemove').textContent = 'Eliminar regularización';
      el('remove').showModal();
      return;
    }
    pendingIvaReg = null;
    pending = item;
    if (item.isAmortization) {
      const linked = findAssetForAmort(item);
      el('removeTitle').textContent = '¿Eliminar asiento de amortización?';
      el('removeInfo').textContent = `${item.number} · T${item.fq}/${item.fy} · ${linked ? linked.asset.assetDesc : item.supplier} · ${money(item.base)}`;
      el('removeSmall').textContent = 'Se eliminará este asiento y se actualizará el valor amortizado acumulado del bien. Esta acción no se puede deshacer.';
      el('confirmRemove').textContent = 'Eliminar asiento';
    } else {
      el('removeTitle').textContent = '¿Eliminar factura de gasto?';
      el('removeInfo').textContent = `${item.number} · ${item.supplier} · ${money(item.total)}`;
      el('removeSmall').textContent = 'Se eliminarán todas sus líneas y, si estaba enlazada a Caja, su movimiento de efectivo. Esta acción no se puede deshacer.';
      el('confirmRemove').textContent = 'Eliminar factura';
    }
    el('remove').showModal();
  }
  el('rows').onclick=({target})=>{
    const del=target.closest('[data-delete]');
    if(del){openRemoveModal(filtered[del.dataset.delete]);return}
    const dup=target.closest('[data-dup]');
    if(dup){openDuplicate(filtered[dup.dataset.dup]);return}
    const togPay=target.closest('[data-toggle-pay]');
    if(togPay){
      const item=filtered[togPay.dataset.togglePay];
      if(!item || item.isAmortization) return;
      item.paymentStatus = item.paymentStatus === 'Pagada' ? 'Pendiente' : 'Pagada';
      if (item.paymentStatus === 'Pendiente' && item.cashMovementId) {
        syncCashMovementForExpense(item, false);
        window.showGlobalToast('Factura marcada como pendiente (salida retirada de Caja)');
      } else if (item.paymentStatus === 'Pagada' && item.paymentMethod === 'Efectivo') {
        syncCashMovementForExpense(item, true);
        window.showGlobalToast('Factura pagada en efectivo · salida registrada en Caja');
      } else {
        window.showGlobalToast(`Estado de pago actualizado a ${item.paymentStatus}`);
      }
      safePersist();
      render();
      return;
    }
    if(target.dataset.edit!==undefined){
      const item = filtered[target.dataset.edit];
      if (item?.isAmortization) openAmortForm(item);
      else openEntry(item);
    }
  };
  el('confirmRemove').onclick=()=>{
    if (pendingIvaReg) {
      const idx = ivaRegs.indexOf(pendingIvaReg);
      if (idx >= 0) ivaRegs.splice(idx, 1);
      pendingIvaReg = null;
      safePersist(); el('remove').close();
      if (el('ivaRegFormDialog').open) el('ivaRegFormDialog').close();
      renderTaxModels();
      if (activeTab === 'assets') renderAssetsTab();
      if (el('assetAmortDialog').open && activeAssetModal) renderAssetAmortModal(activeAssetModal);
      if (el('ivaRegDialog').open) renderIvaRegPreview();
      window.showGlobalToast('Regularización de IVA eliminada');
      return;
    }
    const i=data.indexOf(pending);if(i<0)return;
    const wasAmort = !!pending.isAmortization;
    if(pending.cashMovementId) syncCashMovementForExpense(pending, false);
    data.splice(i,1);safePersist();el('remove').close();
    if(el('amortFormDialog').open) el('amortFormDialog').close();
    options(year());filter();
    if(activeTab==='assets')renderAssetsTab();
    if(el('assetAmortDialog').open && activeAssetModal) renderAssetAmortModal(activeAssetModal);
    if(el('amortDialog').open) renderAmortPreview();
    if(el('ivaRegDialog').open) renderIvaRegPreview();
    window.showGlobalToast(wasAmort ? 'Asiento de amortización eliminado' : 'Factura eliminada');
  };
  el('rows').ondblclick=({target})=>{
    const row=target.closest('[data-row]');
    if(row&&!target.closest('button,input')){
      const item = filtered[row.dataset.row];
      if (item?.isAmortization) openAmortForm(item);
      else openEntry(item);
    }
  };
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOut = (e, d) => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
    document.querySelectorAll('dialog[closedby="any"]').forEach(d => {
      let downOut = false;
      d.addEventListener('pointerdown', e => { downOut = isOut(e, d); });
      d.addEventListener('pointerup', e => { if (downOut && isOut(e, d)) d.close(); });
    });
  }

  // ---- Gestión de adjunto y pantalla partida opcional ----
  function renderAttachmentUi() {
    const hasAtt = !!currentAttach;
    el('attachBtnText').textContent = hasAtt ? 'Cambiar adjunto' : 'Adjuntar PDF / imagen';
    el('toggleSplitBtn').hidden = !hasAtt;
    el('removeAttachBtn').hidden = !hasAtt;
    el('toggleSplitBtn').querySelector('span:last-child').textContent = splitVisible ? 'Ocultar documento' : 'Ver documento';

    if (hasAtt) {
      const kb = Math.max(1, Math.round((currentAttach.size || 0) / 1024));
      el('attachNotice').hidden = false;
      el('attachNotice').innerHTML = `<span><strong>Adjunto:</strong> ${esc(currentAttach.name)} (${kb} KB)${currentAttach.inSessionOnly ? ' · Solo disponible en esta sesión' : ''}</span><span class="text-light-primary font-semibold">${splitVisible ? 'Vista partida activa' : 'Vista previa oculta'}</span>`;
    } else {
      el('attachNotice').hidden = true;
    }

    const canShow = hasAtt && splitVisible && currentAttach.dataUrl;
    el('entry').classList.toggle('split-open', !!canShow);
    el('docPreviewPane').hidden = !canShow;
    if (canShow) {
      el('docPreviewName').textContent = currentAttach.name || 'Documento';
      el('docDownloadLink').href = currentAttach.dataUrl;
      el('docDownloadLink').download = currentAttach.name || 'factura';
      if (/pdf/i.test(currentAttach.mime || '')) {
        el('docPreviewBody').innerHTML = `<iframe src="${currentAttach.dataUrl}" title="Vista previa PDF de la factura"></iframe>`;
      } else {
        el('docPreviewBody').innerHTML = `<img src="${currentAttach.dataUrl}" alt="Vista previa de la factura adjunta">`;
      }
    } else {
      el('docPreviewBody').innerHTML = '';
    }
  }
  el('attachBtn').onclick = () => el('attachFile').click();
  el('attachFile').onchange = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      el('err').textContent = 'El archivo supera el límite de 8 MB.';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      currentAttach = {
        name: file.name,
        mime: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/png'),
        size: file.size,
        dataUrl: String(reader.result || ''),
        inSessionOnly: file.size > 350 * 1024,
      };
      splitVisible = true;
      el('err').textContent = '';
      renderAttachmentUi();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };
  el('toggleSplitBtn').onclick = () => { splitVisible = !splitVisible; renderAttachmentUi(); };
  el('hideSplitBtn').onclick = () => { splitVisible = false; renderAttachmentUi(); };
  el('removeAttachBtn').onclick = () => { currentAttach = null; splitVisible = false; renderAttachmentUi(); };

  // ---- Formulario factura de gasto ----
  const activity=()=>active.find(a=>a.id===val('activity'));
  const commonGroup=()=>findCommonGroup(val('activity'));
  const hasRE=()=>activity()?.ivaRegime==='Recargo de equivalencia';
  const isRectDoc=()=>val('docType')==='Factura rectificativa / abono';
  const lines=()=>Array.from(el('lines').children);
  function surcharge(rate){return {21:5.2,10:1.4,4:0.5}[rate]||0}
  function updateRE(row){
    const rate=+row.querySelector('.rate').value,field=row.querySelector('.re');
    const pct=hasRE()?surcharge(rate):0;
    field.disabled=!pct;
    field.innerHTML=(pct?opt(pct,String(pct).replace('.',',')+' %'):'')+opt(0,'Sin RE');
    if(row.dataset.exempt==='yes')field.value='0';
  }
  function syncLineConstraints(){
    const rect = isRectDoc();
    el('invertSignBtn').hidden = !rect;
    lines().forEach(row => {
      for (const k of ['price', 'pvp']) {
        const inp = row.querySelector('.' + k);
        if (rect) inp.min = '-9999999';
        else inp.min = '0.0001';
      }
    });
  }
  function syncCashWrap(defaultChecked) {
    const show = val('paymentStatus') === 'Pagada' && val('paymentMethod') === 'Efectivo' && !editing?.isAmortization;
    el('cashSyncWrap').hidden = !show;
    if (show && defaultChecked !== undefined) el('syncCash').checked = !!defaultChecked;
  }
  function addLine(l={}){
    const last=el('lines').lastElementChild,row=document.createElement('div');row.className='line';
    const minAttr = isRectDoc() ? '-9999999' : '0.0001';
    row.innerHTML=`<input aria-label="Descripción" class="desc" maxlength="120" placeholder="Artículo o servicio" value="${esc(l.desc)}">
      <input aria-label="Cantidad" class="qty" type="number" min="0.001" max="100000" step="0.001" required value="${l.qty??1}">
      <input aria-label="Bruto sin IVA (€)" class="price" type="number" min="${minAttr}" max="9999999" step="0.0001" required value="${l.price?Number((l.price/100).toFixed(4)):''}">
      <input aria-label="PVP con IVA (€)" class="pvp" type="number" min="${minAttr}" max="12099999" step="0.0001" required value="${l.pvp?Number((l.pvp/100).toFixed(4)):''}">
      <select aria-label="IVA" class="rate">${[21,10,4,0].map(n=>opt(n,n+' %')).join('')}</select>
      <select aria-label="Recargo" class="re"></select><output aria-label="Total de línea"></output>${iconBtn('','delete','Eliminar línea','danger')}`;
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
    const attMeta = currentAttach
      ? (currentAttach.inSessionOnly ? { name: currentAttach.name, mime: currentAttach.mime, size: currentAttach.size, inSessionOnly: true } : { ...currentAttach })
      : null;
    return {
      date:val('date'), receiptDate:val('receiptDate'),
      docType:editing?.isAmortization ? 'Asiento de amortización' : val('docType'),
      operationType:val('operationType'),
      number:val('number').trim(), supplier:val('supplier').trim(),
      activity:val('activity'),
      activityName:activity()?.name||commonGroup()?.name||(editing?.activity===val('activity')?editing.activityName:common),
      fy:+val('fy'), fq:+val('fq'),
      paymentStatus:editing?.isAmortization ? 'No aplica' : val('paymentStatus'),
      paymentMethod:editing?.isAmortization ? '—' : val('paymentMethod'),
      cashMovementId:editing?.cashMovementId || '',
      isAmortization:!!editing?.isAmortization,
      amortAssetId:editing?.amortAssetId || '',
      amortAssetKey:editing?.amortAssetKey || '',
      amortOrigin:editing?.amortOrigin || '',
      amortOriginalCents:editing?.amortOriginalCents ?? null,
      amortNote:editing?.amortNote || '',
      attachment:attMeta,
      asset:el('asset').checked?{id:editing?.asset?.id || ('ast-' + Date.now() + '-' + Math.floor(Math.random()*1000)),assetDesc:val('assetDesc').trim(),amort:+val('amort'),yearsRE:+val('yearsRE'),initialProrrata:val('initialProrrata')===''?getDeductPct({activity:val('activity'),concept:val('concept')}):Math.min(100,Math.max(0,Math.round(+val('initialProrrata')))),assetType:val('assetType'),notes:val('notes'),offDate:el('off').checked?val('offDate'):''}:null,
      lines:items, concept:val('concept'),
      base:sum(items,'base'), vat:sum(items,'vat'), re:sum(items,'re'), ret,
      total:sum(items,'total')-ret
    };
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

  function openEntry(x, opts = {}){
    editing = opts.isDuplicate ? null : x;
    pendingTemplate = opts.fromTemplate || null;
    el('invoice').reset();el('err').textContent='';
    el('entryTitle').textContent = editing ? 'Editar factura de gasto' : (opts.isDuplicate ? 'Duplicar factura de gasto' : (opts.fromTemplate ? 'Generar factura desde plantilla' : 'Registrar factura de gasto'));
    const extraLegacy=x&&x.activity&&!active.some(a=>a.id===x.activity)&&!commonGroups.some(g=>g.id===x.activity)?opt(x.activity,x.activityName||x.activity):'';
    el('activity').innerHTML=opt('','Seleccionar actividad')+active.map(a=>opt(a.id,a.name)).join('')+commonGroups.map(g=>opt(g.id,g.name)).join('')+extraLegacy;
    el('activity').value=x?x.activity:(active.find(a=>a.isPrimary)||active[0])?.id||'';
    const dVal = opts.overrideDate || (opts.isDuplicate ? todayIso : (x?.date || todayIso));
    el('date').value=dVal;
    el('receiptDate').value=opts.isDuplicate ? '' : (x?.receiptDate || '');
    el('docType').value=(x?.docType && x.docType !== 'Asiento de amortización') ? x.docType : 'Factura ordinaria';
    el('operationType').value=x?.operationType || 'Nacional';
    el('concept').value=concepts.includes(x?.concept)?x.concept:'';
    el('fy').value=(opts.isDuplicate || opts.overrideDate) ? +dVal.slice(0,4) : (x?.fy || Y);
    el('fq').value=(opts.isDuplicate || opts.overrideDate) ? q(+dVal.slice(5,7)) : (x?.fq || q(M));
    manualPeriod=!!editing&&(editing.fy!==+editing.date.slice(0,4)||editing.fq!==q(month(editing)));
    el('paymentStatus').value=(x?.paymentStatus && x.paymentStatus !== 'No aplica') ? x.paymentStatus : 'Pagada';
    el('paymentMethod').value=(x?.paymentMethod && x.paymentMethod !== '—') ? x.paymentMethod : 'Transferencia';
    syncCashWrap(editing ? !!editing.cashMovementId : true);

    const isAsset = opts.forceAsset ? true : (!opts.isDuplicate && !!x?.asset);
    el('asset').checked=isAsset;el('off').checked=!opts.isDuplicate && !!x?.asset?.offDate;
    if(isAsset && x?.asset) {
      for(const k of ['assetDesc','amort','yearsRE','assetType','notes','offDate']) el(k).value=x.asset[k];
      el('initialProrrata').value = x.asset.initialProrrata ?? getDeductPct(x);
    } else {
      el('initialProrrata').value = String(getDeductPct({ activity: val('activity'), concept: val('concept') }));
    }
    syncAsset();

    // Adjunto
    if (editing) {
      currentAttach = sessionAttachments.get(editing) || (editing.attachment?.dataUrl ? { ...editing.attachment } : (editing.attachment ? { ...editing.attachment } : null));
    } else {
      currentAttach = null;
    }
    splitVisible = !!(currentAttach && currentAttach.dataUrl);
    renderAttachmentUi();

    el('entry').scrollTop=0;
    if(x){
      el('number').value = opts.isDuplicate ? '' : (x.number || '');
      el('supplier').value = x.supplier || '';
      el('ret').value = (x.ret || 0) / 100;
    }
    el('lineGrid').scrollTo(0,0);el('lines').replaceChildren();
    (x?.lines||[{}]).forEach(addLine);
    syncLineConstraints();
    regime();
    el('entry').showModal();
    if (opts.isDuplicate || opts.fromTemplate) setTimeout(() => el('number').focus(), 40);
  }

  function openDuplicate(x) {
    openEntry(x, { isDuplicate: true });
  }

  el('add').onclick=()=>openEntry(null);
  el('addAssetInvoice').onclick=()=>openEntry(null, { forceAsset: true });
  el('newLine').onclick=()=>{const row=addLine();syncLineConstraints();calculate();row.querySelector('input').focus()};
  el('invertSignBtn').onclick=()=>{
    lines().forEach(row=>{
      const src = row.dataset.source || 'price';
      const inp = row.querySelector('.' + src);
      if (inp.value) inp.value = String(-Number(inp.value));
    });
    calculate();
  };
  el('lines').onclick=({target})=>{if(target.closest('button')&&lines().length>1){target.closest('.line').remove();calculate()}};
  el('supplier').addEventListener('change', () => {
    if (editing) return;
    const sup = state.suppliers.find(s => s.name.toLowerCase() === val('supplier').trim().toLowerCase());
    if (sup?.paymentMethod) {
      const m = sup.paymentMethod === 'Contado / Efectivo' ? 'Efectivo' : sup.paymentMethod;
      if ([...el('paymentMethod').options].some(o => o.value === m)) {
        el('paymentMethod').value = m;
        syncCashWrap(true);
      }
    }
  });
  el('invoice').oninput=({target})=>{
    if(target.matches('.price,.pvp'))target.closest('.line').dataset.source=target.matches('.price')?'price':'pvp';
    if(target.matches('#fy,#fq'))manualPeriod=true;
    if(target.id==='date'&&!manualPeriod&&target.value){el('fy').value=target.value.slice(0,4);el('fq').value=q(+target.value.slice(5,7))}
    if(target.matches('#asset,#off,#date'))syncAsset();
    if(target.id==='docType'){syncLineConstraints();calculate();return}
    if(target.matches('#paymentStatus,#paymentMethod')){syncCashWrap(target.id==='paymentMethod'&&val('paymentMethod')==='Efectivo'?true:undefined);return}
    if(target.id==='activity')return regime();
    if(target.matches('.rate'))updateRE(target.closest('.line'));
    if(target.matches('.re'))target.closest('.line').dataset.exempt=target.value==='0'?'yes':'no';
    calculate();
  };
  el('invoice').onsubmit=e=>{e.preventDefault();const x=read();
    const rect = x.docType === 'Factura rectificativa / abono';
    if(!x.number||!x.supplier||(!rect && (x.ret>x.base||x.base<=0))||(rect && (x.base===0 || Math.abs(x.ret)>Math.abs(x.base)))){
      el('err').textContent='Comprueba el proveedor, el número, el importe y la retención.';return
    }
    if(data.some(r=>r!==editing&&r.supplier.toLowerCase()===x.supplier.toLowerCase()&&r.number.toLowerCase()===x.number.toLowerCase()&&r.date.slice(0,4)===x.date.slice(0,4))){
      el('err').textContent='Factura ya registrada para este proveedor y año.';return
    }
    const syncedCash = syncCashMovementForExpense(x, el('syncCash').checked);
    if(editing){
      const idx = data.indexOf(editing);
      const oldAssetId = editing.asset?.id;
      const oldAssetKey = legacyAssetKeyOf(editing);
      data[idx] = x;
      if (x.asset) {
        const newKey = legacyAssetKeyOf(x);
        for (const r of data) {
          if (r.isAmortization && ((oldAssetId && r.amortAssetId === oldAssetId) || r.amortAssetKey === oldAssetKey)) {
            r.amortAssetId = x.asset.id;
            r.amortAssetKey = newKey;
            r.activity = x.activity;
            r.activityName = x.activityName;
          }
        }
        for (const reg of ivaRegs) {
          if ((oldAssetId && reg.assetId === oldAssetId) || reg.assetKey === oldAssetKey) {
            reg.assetId = x.asset.id;
            reg.assetKey = newKey;
          }
        }
      }
      if (currentAttach && currentAttach.dataUrl) sessionAttachments.set(x, { ...currentAttach });
    } else {
      data.unshift(x);
      if (currentAttach && currentAttach.dataUrl) sessionAttachments.set(x, { ...currentAttach });
    }
    if (pendingTemplate) {
      pendingTemplate.lastGenerated = x.date.slice(0, 7);
      pendingTemplate = null;
    }
    safePersist();el('entry').close();options(x.fy);el('clear').click();
    if(activeTab==='assets')renderAssetsTab();
    if(el('assetAmortDialog').open && activeAssetModal) {
      const updated = data.find(r => r.asset?.id === activeAssetModal.asset?.id);
      if (updated) { activeAssetModal = updated; renderAssetAmortModal(updated); }
      else el('assetAmortDialog').close();
    }
    if(activeTab==='recurring')renderRecurringTab();
    window.showGlobalToast(syncedCash ? 'Factura guardada y salida anotada en Caja' : 'Factura guardada');
  };

  // ---- Pestaña 2: Bienes de inversión (Inventario + Amortizaciones registradas + Regularizaciones IVA) ----
  const assetKeyOf = x => legacyAssetKeyOf(x);
  const assetIdOf = x => x?.asset?.id || assetKeyOf(x);
  const IVA_REG_MIN_BASE = 300506; // 3.005,06 € umbral Art. 108 LIVA
  function matchesAssetRecord(amortRow, assetRow) {
    if (!amortRow?.isAmortization || !assetRow?.asset) return false;
    if (amortRow.amortAssetId && assetRow.asset.id) return amortRow.amortAssetId === assetRow.asset.id;
    return amortRow.amortAssetKey === assetKeyOf(assetRow);
  }
  function findAssetForAmort(amortRow) {
    if (!amortRow?.isAmortization) return null;
    return data.find(x => x.asset && matchesAssetRecord(amortRow, x)) || null;
  }
  function matchesIvaRegAsset(reg, assetRow) {
    if (!reg || !assetRow?.asset) return false;
    if (reg.assetId && assetRow.asset.id) return reg.assetId === assetRow.asset.id;
    return reg.assetKey === assetKeyOf(assetRow);
  }
  function findAssetForIvaReg(reg) {
    if (!reg) return null;
    return data.find(x => x.asset && matchesIvaRegAsset(reg, x)) || null;
  }
  function getAssetInitialProrrata(x) {
    if (x?.asset?.initialProrrata != null && x.asset.initialProrrata !== '') {
      return Math.min(100, Math.max(0, Number(x.asset.initialProrrata)));
    }
    return getDeductPct(x);
  }
  function ivaRegKindMeta(kind) {
    if (kind === 'disposal') return { code: 'disposal', label: 'Art. 110 · Baja/Transm.', cls: 'pill-amber' };
    if (kind === 'manual') return { code: 'manual', label: 'Ajuste manual', cls: 'pill-purple' };
    return { code: 'annual', label: 'Art. 107 · Anual', cls: 'pill-blue' };
  }
  function calcIvaRegMetrics({ assetRow, year: ry, kind, initialProrrata, yearProrrata }) {
    const acqYear = +String(assetRow.date || '').slice(0, 4);
    const yearsRE = Number(assetRow.asset?.yearsRE) || 0;
    const totalPeriods = yearsRE > 0 ? yearsRE + 1 : 5;
    const regEndYear = acqYear + yearsRE;
    const diffPts = (Number(yearProrrata) || 0) - (Number(initialProrrata) || 0);
    const remainingYears = yearsRE > 0 ? Math.max(1, Math.min(totalPeriods, regEndYear - ry + 1)) : 1;
    const vatCents = Number(assetRow.vat) || 0;
    let suggestedCents = 0;
    if (kind === 'disposal') {
      suggestedCents = Math.round(vatCents * diffPts * remainingYears / (100 * totalPeriods));
    } else {
      suggestedCents = Math.round(vatCents * diffPts / (100 * totalPeriods));
    }
    return { acqYear, yearsRE, totalPeriods, regEndYear, diffPts, remainingYears, vatCents, suggestedCents };
  }
  function getAssetStats(x, excludeAmort = null) {
    const key = assetKeyOf(x);
    const id = assetIdOf(x);
    const acqYear = +String(x.date || '').slice(0, 4);
    const annualPct = Number(x.asset?.amort) || 0;
    const annualQuota = Math.round((x.base || 0) * annualPct / 100);
    const quarterQuota = Math.round(annualQuota / 4);
    const recordedAmorts = data.filter(r => r !== excludeAmort && matchesAssetRecord(r, x));
    const accumulated = Math.min(x.base || 0, sum(recordedAmorts, 'base'));
    const netValue = Math.max(0, (x.base || 0) - accumulated);
    const pctDone = x.base > 0 ? Math.min(100, Math.round((accumulated / x.base) * 100)) : 0;
    const yearsRE = Number(x.asset?.yearsRE) || 0;
    const regEndYear = acqYear + yearsRE;
    const inRegWindow = yearsRE > 0 && !x.asset?.offDate && Y <= regEndYear;
    const initialProrrata = getAssetInitialProrrata(x);
    const assetIvaRegs = ivaRegs.filter(r => matchesIvaRegAsset(r, x));
    const ivaRegTotal = assetIvaRegs.reduce((s, r) => s + (Number(r.adjustmentCents) || 0), 0);
    return {
      id, key, acqYear, annualPct, annualQuota, quarterQuota,
      recordedAmorts, recordedCount: recordedAmorts.length, accumulated, netValue, pctDone,
      yearsRE, regEndYear, inRegWindow, initialProrrata,
      ivaRegs: assetIvaRegs, ivaRegCount: assetIvaRegs.length, ivaRegTotal,
    };
  }
  function originMeta(r) {
    const o = r.amortOrigin || r.origin || 'auto';
    if (o === 'manual') return { code: 'manual', label: 'Manual', cls: 'pill-purple' };
    if (o === 'adjusted') return { code: 'adjusted', label: 'Ajustada', cls: 'pill-amber' };
    return { code: 'auto', label: 'Automática', cls: 'pill-blue' };
  }

  let activeAssetSub = 'inventory';
  let activeAssetModal = null;
  let activeAssetModalTab = 'amorts';
  let editingAmort = null;
  let amortDateManual = false;
  let editingIvaReg = null;
  let ivaRegDateManual = false;

  function setAssetSubTab(sub) {
    activeAssetSub = sub;
    document.querySelectorAll('[data-asub]').forEach(btn => {
      btn.setAttribute('aria-selected', btn.dataset.asub === sub ? 'true' : 'false');
    });
    el('asub-panel-inventory').hidden = sub !== 'inventory';
    el('asub-panel-amortizations').hidden = sub !== 'amortizations';
    el('asub-panel-ivareg').hidden = sub !== 'ivareg';
    const isIva = sub === 'ivareg';
    el('newManualAmortBtn').hidden = isIva;
    el('openAmortBtn').hidden = isIva;
    el('newManualIvaRegBtn').hidden = !isIva;
    el('openIvaRegBtn').hidden = !isIva;
    if (sub === 'amortizations') renderAmortList();
    if (sub === 'ivareg') renderIvaRegSubtab();
  }
  document.querySelectorAll('[data-asub]').forEach(b => b.onclick = () => setAssetSubTab(b.dataset.asub));

  function populateAssetSubFilters(allAssets) {
    const allAmorts = data.filter(r => r.isAmortization);
    const prevY = val('amortListYear');
    const prevA = val('amortListAsset');
    const yrs = [...new Set([Y, Y - 1, ...allAmorts.map(r => r.fy), ...ivaRegs.map(r => r.year), ...allAssets.map(a => +a.date.slice(0, 4))])].filter(Boolean).sort((a, b) => b - a);
    el('amortListYear').innerHTML = opt('', 'Todos los años') + yrs.map(n => opt(n, String(n))).join('');
    el('amortListYear').value = [...el('amortListYear').options].some(o => o.value === prevY) ? prevY : '';
    el('amortListAsset').innerHTML = opt('', 'Todos los bienes') + allAssets.map(a => opt(assetIdOf(a), `${a.asset.assetDesc} (${a.number})`)).join('');
    el('amortListAsset').value = [...el('amortListAsset').options].some(o => o.value === prevA) ? prevA : '';

    const prevRY = val('ivaRegYear');
    const prevRA = val('ivaRegAsset');
    el('ivaRegYear').innerHTML = opt('', 'Todos los años') + yrs.map(n => opt(n, String(n))).join('');
    el('ivaRegYear').value = [...el('ivaRegYear').options].some(o => o.value === prevRY) ? prevRY : '';
    el('ivaRegAsset').innerHTML = opt('', 'Todos los bienes') + allAssets.map(a => opt(assetIdOf(a), `${a.asset.assetDesc} (${a.number})`)).join('');
    el('ivaRegAsset').value = [...el('ivaRegAsset').options].some(o => o.value === prevRA) ? prevRA : '';
  }

  function renderAmortList() {
    const allAmorts = data.filter(r => r.isAmortization).sort((a, b) =>
      (b.fy - a.fy) || (b.fq - a.fq) || String(b.date || '').localeCompare(String(a.date || '')) || String(b.number || '').localeCompare(String(a.number || ''))
    );
    const fyF = val('amortListYear'), fqF = val('amortListQuarter'), astF = val('amortListAsset'), orgF = val('amortListOrigin');
    const vis = allAmorts.filter(r => {
      if (fyF && r.fy !== Number(fyF)) return false;
      if (fqF && r.fq !== Number(fqF)) return false;
      if (astF) {
        const linked = findAssetForAmort(r);
        if (!linked || assetIdOf(linked) !== astF) return false;
      }
      if (orgF && (r.amortOrigin || 'auto') !== orgF) return false;
      return true;
    });

    el('amortListRows').innerHTML = vis.map(r => {
      const idx = data.indexOf(r);
      const linked = findAssetForAmort(r);
      const om = originMeta(r);
      const origHint = om.code === 'adjusted' && r.amortOriginalCents != null && r.amortOriginalCents !== r.base
        ? `Cálculo inicial: ${money(r.amortOriginalCents)}`
        : '';
      const noteBits = [r.amortNote, origHint].filter(Boolean).join(' · ');
      return `<tr data-amort-row="${idx}" style="cursor:pointer" title="Doble clic para editar amortización">
        <td><b>T${r.fq} · ${r.fy}</b><small>${formatIsoDateEs(r.date)}</small></td>
        <td><button type="button" class="text-light-primary hover:underline font-medium" data-edit-amort="${idx}">${esc(r.number)}</button></td>
        <td>${linked ? `<b>${esc(linked.asset.assetDesc)}</b><small>${esc(linked.number)} · ${esc(linked.supplier)}</small>` : `<span class="text-light-on-surface-variant">${esc(r.lines?.[0]?.desc || 'Bien no encontrado')}</span>`}</td>
        <td>${esc(r.activityName || '—')}</td>
        <td><span class="pill ${om.cls}">${om.label}</span>${noteBits ? `<small>${esc(noteBits)}</small>` : ''}</td>
        <td class="num font-bold">${money(r.base)}</td>
        <td><div class="row-acts">
          ${iconBtn(`data-edit-amort="${idx}"`, 'edit', 'Revisar / ajustar amortización ' + r.number)}
          ${iconBtn(`data-del-amort="${idx}"`, 'delete', 'Eliminar amortización ' + r.number, 'danger')}
        </div></td>
      </tr>`;
    }).join('') || `<tr><td colspan="7" style="text-align:center;padding:30px">No hay amortizaciones registradas con estos filtros. Puedes usar «Generar amortizaciones trimestrales» o «Nueva amortización manual».</td></tr>`;

    const tot = sum(vis, 'base');
    const cAuto = vis.filter(r => (r.amortOrigin || 'auto') === 'auto').length;
    const cAdj = vis.filter(r => r.amortOrigin === 'adjusted').length;
    const cMan = vis.filter(r => r.amortOrigin === 'manual').length;
    el('amortListSummary').innerHTML = `<span><b>${vis.length}</b> asiento${vis.length === 1 ? '' : 's'} mostrado${vis.length === 1 ? '' : 's'} <small class="inline ml-2">(${cAuto} auto · ${cAdj} ajustada${cAdj===1?'':'s'} · ${cMan} manual${cMan===1?'':'es'})</small></span><b class="text-light-primary">Total amortizado: ${money(tot)}</b>`;
  }

  function renderIvaRegSubtab() {
    const sorted = [...ivaRegs].sort((a, b) =>
      (b.year - a.year) || String(b.date || '').localeCompare(String(a.date || '')) || String(b.number || '').localeCompare(String(a.number || ''))
    );
    const yF = val('ivaRegYear'), astF = val('ivaRegAsset'), kindF = val('ivaRegKindFilter'), orgF = val('ivaRegOriginFilter');
    const vis = sorted.filter(r => {
      if (yF && r.year !== Number(yF)) return false;
      if (astF) {
        const linked = findAssetForIvaReg(r);
        if (!linked || assetIdOf(linked) !== astF) return false;
      }
      if (kindF && (r.kind || 'annual') !== kindF) return false;
      if (orgF && (r.origin || 'auto') !== orgF) return false;
      return true;
    });

    const inWindowCount = data.filter(x => x.asset && getAssetStats(x).inRegWindow).length;
    const prorrata = Number(clinicCfg.provisionalProrrata ?? 100);

    el('ivaRegRows').innerHTML = vis.map(r => {
      const idx = ivaRegs.indexOf(r);
      const linked = findAssetForIvaReg(r);
      const km = ivaRegKindMeta(r.kind);
      const om = originMeta(r);
      const diff = (Number(r.yearProrrata) || 0) - (Number(r.initialProrrata) || 0);
      const origHint = om.code === 'adjusted' && r.originalCents != null && r.originalCents !== r.adjustmentCents
        ? `Inicial: ${signedMoney(r.originalCents)}`
        : '';
      const noteBits = [r.note, origHint].filter(Boolean).join(' · ');
      const adjCls = r.adjustmentCents > 0 ? 'text-emerald-700' : (r.adjustmentCents < 0 ? 'text-red-700' : '');
      const adjSub = r.adjustmentCents > 0 ? 'A deducir' : (r.adjustmentCents < 0 ? 'A ingresar' : '');
      return `<tr data-ivareg-row="${idx}" style="cursor:pointer" title="Doble clic para revisar / ajustar regularización">
        <td><b>${r.year}</b><small>${formatIsoDateEs(r.date)} · 4.º trim.</small></td>
        <td><button type="button" class="text-light-primary hover:underline font-medium" data-edit-ivareg="${idx}">${esc(r.number)}</button></td>
        <td>${linked ? `<b>${esc(linked.asset.assetDesc)}</b><small>${esc(linked.number)} · IVA sop. ${money(linked.vat)}</small>` : '<span class="text-light-on-surface-variant">Bien no encontrado</span>'}</td>
        <td><span class="pill ${km.cls}">${km.label}</span>${r.kind === 'disposal' && r.remainingYears ? `<small>${r.remainingYears} de ${r.totalPeriods || 5} años</small>` : ''}</td>
        <td class="num">${r.initialProrrata ?? 100} % → ${r.yearProrrata ?? 100} %<small>Dif. ${diff > 0 ? '+' : ''}${diff} ptos.</small></td>
        <td><span class="pill ${om.cls}">${om.label}</span>${noteBits ? `<small>${esc(noteBits)}</small>` : ''}</td>
        <td class="num font-bold ${adjCls}">${signedMoney(r.adjustmentCents)}${adjSub ? `<small class="font-normal">${adjSub}</small>` : ''}</td>
        <td><div class="row-acts">
          ${iconBtn(`data-edit-ivareg="${idx}"`, 'edit', 'Revisar / ajustar ' + r.number)}
          ${iconBtn(`data-del-ivareg="${idx}"`, 'delete', 'Eliminar ' + r.number, 'danger')}
        </div></td>
      </tr>`;
    }).join('') || `<tr><td colspan="8" style="text-align:center;padding:30px">
      <div class="space-y-2">
        <div>No hay regularizaciones de IVA registradas${(yF || astF || kindF || orgF) ? ' con estos filtros' : ''}.</div>
        <small>Actualmente hay <b>${inWindowCount}</b> bien${inWindowCount===1?'':'es'} en periodo de vigilancia (prorrata provisional: ${prorrata} %). Usa «Calcular regularización anual» o «Nueva regularización manual» para revisar el ejercicio.</small>
      </div>
    </td></tr>`;

    const tot = vis.reduce((s, r) => s + (Number(r.adjustmentCents) || 0), 0);
    const cAuto = vis.filter(r => (r.origin || 'auto') === 'auto').length;
    const cAdj = vis.filter(r => r.origin === 'adjusted').length;
    const cMan = vis.filter(r => r.origin === 'manual').length;
    const totTag = tot > 0 ? ' (mayor deducción)' : (tot < 0 ? ' (menor deducción / a ingresar)' : '');
    el('ivaRegSummary').innerHTML = `<span><b>${vis.length}</b> regularización${vis.length===1?'':'es'} mostrada${vis.length===1?'':'s'} <small class="inline ml-2">(${cAuto} auto · ${cAdj} ajustada${cAdj===1?'':'s'} · ${cMan} manual${cMan===1?'':'es'})</small></span><b class="${tot > 0 ? 'text-emerald-700' : (tot < 0 ? 'text-red-700' : 'text-light-primary')}">Total Casilla 43: ${signedMoney(tot)}${totTag}</b>`;
  }

  function renderAssetsTab() {
    const allAssets = data.filter(x => x.asset).sort((a, b) => b.date.localeCompare(a.date));
    const statsList = allAssets.map(x => ({ x, st: getAssetStats(x) }));
    const allAmorts = data.filter(r => r.isAmortization);

    const totBase = statsList.reduce((s, o) => s + (o.x.base || 0), 0);
    const totAccum = statsList.reduce((s, o) => s + o.st.accumulated, 0);
    const totNet = statsList.reduce((s, o) => s + o.st.netValue, 0);
    const activeCount = statsList.filter(o => !o.x.asset.offDate).length;
    const regCount = statsList.filter(o => o.st.inRegWindow).length;
    const regYearTot = ivaRegs.filter(r => r.year === year()).reduce((s, r) => s + (Number(r.adjustmentCents) || 0), 0);

    el('asub-count-inventory').textContent = String(allAssets.length);
    el('asub-count-amortizations').textContent = String(allAmorts.length);
    el('asub-count-ivareg').textContent = String(ivaRegs.length);
    el('newManualAmortBtn').disabled = !allAssets.length;
    el('newManualIvaRegBtn').disabled = !allAssets.length;
    el('openIvaRegBtn').disabled = !allAssets.length;

    el('assetsOverview').innerHTML = [
      ['Inversión total (base)', money(totBase), `${allAssets.length} bien${allAssets.length === 1 ? '' : 'es'} en inventario`],
      ['Amortización acumulada', money(totAccum), `${totBase ? Math.round(totAccum / totBase * 100) : 0} % del valor de adquisición`],
      ['Valor neto pendiente', money(totNet), `${activeCount} activo${activeCount === 1 ? '' : 's'} · ${allAssets.length - activeCount} baja`],
      ['Regularización IVA vigente', String(regCount), ivaRegs.length ? `${ivaRegs.length} ajuste${ivaRegs.length===1?'':'s'} · Cas. 43 (${year()}): ${signedMoney(regYearTot)}` : `Con vigilancia de prorrata en ${Y}`],
    ].map(([t, v, sub]) => `<article class="box"><small class="font-semibold text-light-primary">${t}</small><strong class="block mt-1">${v}</strong><p>${sub}</p></article>`).join('');

    const stF = val('assetStateFilter'), actF = val('assetActFilter'), kindF = val('assetKindFilter');
    const vis = statsList.filter(({ x, st }) => {
      if (stF === 'active' && x.asset.offDate) return false;
      if (stF === 'off' && !x.asset.offDate) return false;
      if (stF === 'pending' && (x.asset.offDate || st.netValue <= 0)) return false;
      if (stF === 'amortized' && st.netValue > 0) return false;
      if (stF === 'reg' && !st.inRegWindow) return false;
      if (actF && !matchesActivity(x, actF)) return false;
      if (kindF && x.asset.assetType !== kindF) return false;
      return true;
    });

    el('assetsRows').innerHTML = vis.map(({ x, st }) => {
      const idx = data.indexOf(x);
      const regPill = st.yearsRE
        ? (x.asset.offDate ? `<span class="pill pill-slate">Baja ${formatIsoDateEs(x.asset.offDate)}</span>` : (st.inRegWindow ? `<span class="pill pill-blue">${st.acqYear}–${st.regEndYear} · Vigente</span>` : `<span class="pill pill-slate">Finalizada (${st.regEndYear})</span>`))
        : '<span class="pill pill-slate">No aplica</span>';
      const regExtra = st.ivaRegCount
        ? `<small class="${st.ivaRegTotal >= 0 ? 'text-emerald-700' : 'text-red-700'} font-semibold">${st.ivaRegCount} reg. · ${signedMoney(st.ivaRegTotal)}</small>`
        : (st.yearsRE ? `<small>Prorrata adq. ${st.initialProrrata} %</small>` : '');
      return `<tr>
        <td><b>${esc(x.asset.assetDesc)}</b><small>${formatIsoDateEs(x.date)} · ${esc(x.number)} · ${esc(x.supplier)}</small></td>
        <td style="white-space:nowrap">${esc(x.activityName)}</td>
        <td>${esc(x.asset.assetType)}</td>
        <td class="num font-semibold">${money(x.base)}</td>
        <td class="num">${st.annualPct} %<small>${money(st.annualQuota)} / año</small></td>
        <td class="num">${money(st.quarterQuota)}</td>
        <td style="min-width:155px"><div class="bar text-xs"><span>${money(st.accumulated)}</span><span class="font-semibold">${st.pctDone} %</span></div><div class="prog"><span style="width:${st.pctDone}%"></span></div><button type="button" class="link-inline mt-0.5" data-view-amorts="${idx}">${st.recordedCount} asiento${st.recordedCount===1?'':'s'} registrado${st.recordedCount===1?'':'s'}</button></td>
        <td class="num font-bold">${money(st.netValue)}</td>
        <td><button type="button" class="text-left" style="background:none;border:0;padding:0" data-view-ivareg="${idx}" title="Abrir regularizaciones de IVA de ${esc(x.asset.assetDesc)}">${regPill}${regExtra}</button></td>
        <td><div class="row-acts">
          ${iconBtn(`data-view-amorts="${idx}"`, 'list_alt', 'Ver amortizaciones y regularizaciones de ' + x.asset.assetDesc)}
          ${iconBtn(`data-edit-asset="${idx}"`, 'edit', 'Editar ficha del bien ' + x.asset.assetDesc)}
        </div></td>
      </tr>`;
    }).join('') || '<tr><td colspan="10" style="text-align:center;padding:30px">No hay bienes de inversión con estos filtros.</td></tr>';

    populateAssetSubFilters(allAssets);
    if (activeAssetSub === 'amortizations') renderAmortList();
    if (activeAssetSub === 'ivareg') renderIvaRegSubtab();
  }
  el('assetStateFilter').onchange = el('assetActFilter').onchange = el('assetKindFilter').onchange = renderAssetsTab;
  el('amortListYear').onchange = el('amortListQuarter').onchange = el('amortListAsset').onchange = el('amortListOrigin').onchange = renderAmortList;
  el('clearAmortFilters').onclick = () => {
    ['amortListYear', 'amortListQuarter', 'amortListAsset', 'amortListOrigin'].forEach(id => el(id).value = '');
    renderAmortList();
  };
  el('ivaRegYear').onchange = el('ivaRegAsset').onchange = el('ivaRegKindFilter').onchange = el('ivaRegOriginFilter').onchange = renderIvaRegSubtab;
  el('clearIvaRegFilters').onclick = () => {
    ['ivaRegYear', 'ivaRegAsset', 'ivaRegKindFilter', 'ivaRegOriginFilter'].forEach(id => el(id).value = '');
    renderIvaRegSubtab();
  };

  el('assetsRows').onclick = ({ target }) => {
    const viewIva = target.closest('[data-view-ivareg]');
    if (viewIva) { openAssetAmortModal(data[Number(viewIva.dataset.viewIvareg)], 'ivareg'); return; }
    const viewA = target.closest('[data-view-amorts]');
    if (viewA) { openAssetAmortModal(data[Number(viewA.dataset.viewAmorts)], 'amorts'); return; }
    const b = target.closest('[data-edit-asset]');
    if (b) openEntry(data[Number(b.dataset.editAsset)]);
  };
  el('amortListRows').onclick = ({ target }) => {
    const ed = target.closest('[data-edit-amort]');
    if (ed) { openAmortForm(data[Number(ed.dataset.editAmort)]); return; }
    const dl = target.closest('[data-del-amort]');
    if (dl) { openRemoveModal(data[Number(dl.dataset.delAmort)]); return; }
  };
  el('amortListRows').ondblclick = ({ target }) => {
    const row = target.closest('[data-amort-row]');
    if (row && !target.closest('button')) openAmortForm(data[Number(row.dataset.amortRow)]);
  };
  el('ivaRegRows').onclick = ({ target }) => {
    const ed = target.closest('[data-edit-ivareg]');
    if (ed) { openIvaRegForm(ivaRegs[Number(ed.dataset.editIvareg)]); return; }
    const dl = target.closest('[data-del-ivareg]');
    if (dl) { openRemoveModal(ivaRegs[Number(dl.dataset.delIvareg)], { isIvaReg: true }); return; }
  };
  el('ivaRegRows').ondblclick = ({ target }) => {
    const row = target.closest('[data-ivareg-row]');
    if (row && !target.closest('button')) openIvaRegForm(ivaRegs[Number(row.dataset.ivaregRow)]);
  };

  // ---- Modal unificado del bien: Amortizaciones | Regularizaciones IVA ----
  function setAssetModalTab(tab) {
    activeAssetModalTab = tab;
    document.querySelectorAll('[data-amtab]').forEach(btn => {
      btn.setAttribute('aria-selected', btn.dataset.amtab === tab ? 'true' : 'false');
    });
    el('amPanel-amorts').hidden = tab !== 'amorts';
    el('amPanel-ivareg').hidden = tab !== 'ivareg';
    el('assetAmortAddBtn').hidden = tab !== 'amorts';
    el('assetIvaRegAddBtn').hidden = tab !== 'ivareg';
    if (activeAssetModal) {
      const st = getAssetStats(activeAssetModal);
      el('assetAmortFootInfo').textContent = tab === 'amorts'
        ? `${st.recordedCount} asiento${st.recordedCount===1?'':'s'} · Total amortizado ${money(st.accumulated)}`
        : `${st.ivaRegCount} regularización${st.ivaRegCount===1?'':'es'} IVA · Acumulado Casilla 43: ${signedMoney(st.ivaRegTotal)}`;
    }
  }
  document.querySelectorAll('[data-amtab]').forEach(b => b.onclick = () => setAssetModalTab(b.dataset.amtab));

  function renderAssetAmortModal(assetRow) {
    if (!assetRow?.asset) return;
    activeAssetModal = assetRow;
    const st = getAssetStats(assetRow);
    const list = [...st.recordedAmorts].sort((a, b) => (a.fy - b.fy) || (a.fq - b.fq) || String(a.date || '').localeCompare(String(b.date || '')));
    const regList = [...st.ivaRegs].sort((a, b) => (a.year - b.year) || String(a.date || '').localeCompare(String(b.date || '')));

    el('assetAmortTitle').textContent = assetRow.asset.assetDesc;
    el('assetAmortMeta').textContent = `Adq. ${formatIsoDateEs(assetRow.date)} · ${assetRow.number} · ${assetRow.supplier} · ${assetRow.activityName}${assetRow.asset.offDate ? ' · Baja ' + formatIsoDateEs(assetRow.asset.offDate) : ''}`;
    el('amCount-amorts').textContent = String(list.length);
    el('amCount-ivareg').textContent = String(regList.length);
    el('assetAmortSummary').innerHTML = `
      <div class="box p-3"><small>Base adq. / IVA soportado</small><strong class="text-lg">${money(assetRow.base)}</strong><small>IVA ${money(assetRow.vat)} · Prorrata adq. ${st.initialProrrata} %</small></div>
      <div class="box p-3"><small>% anual / Cuota trim.</small><strong class="text-lg">${st.annualPct} %</strong><small>${money(st.annualQuota)}/año · ${money(st.quarterQuota)}/trim.</small></div>
      <div class="box p-3"><small>Amortización acumulada</small><strong class="text-lg text-light-primary">${money(st.accumulated)}</strong><div class="prog"><span style="width:${st.pctDone}%"></span></div></div>
      <div class="box p-3"><small>Valor neto / Reg. IVA</small><strong class="text-lg">${money(st.netValue)}</strong><small>${st.yearsRE ? `Reg. ${st.acqYear}–${st.regEndYear} · ${signedMoney(st.ivaRegTotal)}` : 'Sin reg. IVA'}</small></div>
    `;
    el('assetAmortRows').innerHTML = list.map(r => {
      const idx = data.indexOf(r);
      const om = originMeta(r);
      const origHint = om.code === 'adjusted' && r.amortOriginalCents != null && r.amortOriginalCents !== r.base
        ? `Inicial: ${money(r.amortOriginalCents)}`
        : '';
      const noteBits = [r.amortNote, origHint].filter(Boolean).join(' · ');
      return `<tr>
        <td><b>T${r.fq} · ${r.fy}</b></td>
        <td>${formatIsoDateEs(r.date)}</td>
        <td><button type="button" class="text-light-primary hover:underline font-medium" data-modal-edit-amort="${idx}">${esc(r.number)}</button></td>
        <td><span class="pill ${om.cls}">${om.label}</span>${noteBits ? `<small>${esc(noteBits)}</small>` : ''}</td>
        <td class="num font-bold">${money(r.base)}</td>
        <td><div class="row-acts">
          ${iconBtn(`data-modal-edit-amort="${idx}"`, 'edit', 'Editar asiento ' + r.number)}
          ${iconBtn(`data-modal-del-amort="${idx}"`, 'delete', 'Eliminar asiento ' + r.number, 'danger')}
        </div></td>
      </tr>`;
    }).join('') || `<tr><td colspan="6" style="text-align:center;padding:24px">Este bien todavía no tiene amortizaciones registradas.</td></tr>`;

    el('assetIvaRegRows').innerHTML = regList.map(r => {
      const idx = ivaRegs.indexOf(r);
      const km = ivaRegKindMeta(r.kind);
      const om = originMeta(r);
      const diff = (Number(r.yearProrrata) || 0) - (Number(r.initialProrrata) || 0);
      const origHint = om.code === 'adjusted' && r.originalCents != null && r.originalCents !== r.adjustmentCents
        ? `Inicial: ${signedMoney(r.originalCents)}`
        : '';
      const noteBits = [r.note, origHint].filter(Boolean).join(' · ');
      const adjCls = r.adjustmentCents > 0 ? 'text-emerald-700' : (r.adjustmentCents < 0 ? 'text-red-700' : '');
      return `<tr>
        <td><b>${r.year}</b></td>
        <td>${formatIsoDateEs(r.date)}</td>
        <td><button type="button" class="text-light-primary hover:underline font-medium" data-modal-edit-ivareg="${idx}">${esc(r.number)}</button></td>
        <td><span class="pill ${km.cls}">${km.label}</span></td>
        <td class="num">${r.initialProrrata ?? 100}% → ${r.yearProrrata ?? 100}%<small>${diff > 0 ? '+' : ''}${diff} ptos.</small></td>
        <td><span class="pill ${om.cls}">${om.label}</span>${noteBits ? `<small>${esc(noteBits)}</small>` : ''}</td>
        <td class="num font-bold ${adjCls}">${signedMoney(r.adjustmentCents)}</td>
        <td><div class="row-acts">
          ${iconBtn(`data-modal-edit-ivareg="${idx}"`, 'edit', 'Editar regularización ' + r.number)}
          ${iconBtn(`data-modal-del-ivareg="${idx}"`, 'delete', 'Eliminar regularización ' + r.number, 'danger')}
        </div></td>
      </tr>`;
    }).join('') || `<tr><td colspan="8" style="text-align:center;padding:24px">Este bien todavía no tiene regularizaciones de IVA registradas.</td></tr>`;

    el('assetAmortAddBtn').disabled = st.netValue <= 0;
    el('assetAmortAddBtn').title = st.netValue <= 0 ? 'Este bien ya está amortizado al 100 %' : 'Añadir una amortización manual a este bien';
    setAssetModalTab(activeAssetModalTab);
  }

  function openAssetAmortModal(assetRow, tab = 'amorts') {
    if (!assetRow?.asset) return;
    activeAssetModalTab = tab;
    renderAssetAmortModal(assetRow);
    el('assetAmortDialog').showModal();
  }
  el('assetAmortRows').onclick = ({ target }) => {
    const ed = target.closest('[data-modal-edit-amort]');
    if (ed) { openAmortForm(data[Number(ed.dataset.modalEditAmort)]); return; }
    const dl = target.closest('[data-modal-del-amort]');
    if (dl) { openRemoveModal(data[Number(dl.dataset.modalDelAmort)]); return; }
  };
  el('assetIvaRegRows').onclick = ({ target }) => {
    const ed = target.closest('[data-modal-edit-ivareg]');
    if (ed) { openIvaRegForm(ivaRegs[Number(ed.dataset.modalEditIvareg)]); return; }
    const dl = target.closest('[data-modal-del-ivareg]');
    if (dl) { openRemoveModal(ivaRegs[Number(dl.dataset.modalDelIvareg)], { isIvaReg: true }); return; }
  };
  el('assetAmortEditAssetBtn').onclick = () => {
    if (activeAssetModal) openEntry(activeAssetModal);
  };
  el('assetAmortAddBtn').onclick = () => {
    if (activeAssetModal) openAmortForm(null, { assetRow: activeAssetModal });
  };
  el('assetIvaRegAddBtn').onclick = () => {
    if (activeAssetModal) openIvaRegForm(null, { assetRow: activeAssetModal });
  };

  // ---- Asistente: Calcular regularización anual de IVA (Art. 107 y 110 LIVA) ----
  let ivaRegProposals = [];
  function nextIvaRegNumber(ry, prefix = 'REGIVA') {
    const existing = new Set(ivaRegs.map(r => r.number));
    let seq = 1;
    let candidate = `${prefix}-${ry}-${pad(seq)}`;
    while (existing.has(candidate)) {
      seq++;
      candidate = `${prefix}-${ry}-${pad(seq)}`;
    }
    return candidate;
  }

  function renderIvaRegPreview() {
    const ry = +val('irYear');
    const defP = Math.min(100, Math.max(0, Math.round(Number(val('irDefProrrata')) || 0)));
    const regAssets = data.filter(x => x.asset && Number(x.asset.yearsRE) > 0);

    ivaRegProposals = regAssets.map(x => {
      const st = getAssetStats(x);
      const already = ivaRegs.find(r => matchesIvaRegAsset(r, x) && r.year === ry);
      const offYear = x.asset.offDate ? +x.asset.offDate.slice(0, 4) : 0;
      const disposedThisYear = offYear === ry && ry >= st.acqYear && ry <= st.regEndYear;
      const disposedBefore = offYear > 0 && offYear < ry;
      const beforeAcq = ry < st.acqYear;
      const sameAcqYear = ry === st.acqYear && !disposedThisYear;
      const afterEnd = ry > st.regEndYear;
      const belowMinBase = (x.base || 0) <= IVA_REG_MIN_BASE;

      let kind = disposedThisYear ? 'disposal' : 'annual';
      let yearProrrata = disposedThisYear ? 0 : defP; // Baja anticipada sugiere exenta (0 %) modificable a sujeta (100 %)
      const m = calcIvaRegMetrics({ assetRow: x, year: ry, kind, initialProrrata: st.initialProrrata, yearProrrata });

      let status = 'ok', detail = '';
      if (already) {
        status = 'exists';
        detail = `Ya registrada (${already.number} · ${signedMoney(already.adjustmentCents)})`;
      } else if (beforeAcq) {
        status = 'skip'; detail = `Adquirido después (${st.acqYear})`;
      } else if (disposedBefore) {
        status = 'skip'; detail = `Dado de baja en ${offYear}`;
      } else if (afterEnd) {
        status = 'skip'; detail = `Periodo finalizado (${st.regEndYear})`;
      } else if (sameAcqYear) {
        status = 'skip'; detail = `Año de adquisición (empieza en ${st.acqYear + 1})`;
      } else if (disposedThisYear) {
        status = m.suggestedCents !== 0 ? 'ok' : 'skip';
        detail = `Baja ${formatIsoDateEs(x.asset.offDate)} · Art. 110 (${m.remainingYears}/${m.totalPeriods} años)`;
      } else if (Math.abs(m.diffPts) <= 10) {
        status = 'skip';
        detail = `No procede (dif. ${Math.abs(m.diffPts)} ptos. ≤ 10)`;
      } else {
        status = m.suggestedCents !== 0 ? 'ok' : 'skip';
        detail = `Art. 107 · Dif. ${m.diffPts > 0 ? '+' : ''}${m.diffPts} ptos. (÷${m.totalPeriods})`;
      }

      return {
        x, st, already, kind, initialProrrata: st.initialProrrata, yearProrrata,
        remainingYears: m.remainingYears, totalPeriods: m.totalPeriods,
        status, detail, belowMinBase,
        suggestedCents: status === 'ok' ? m.suggestedCents : 0,
        checked: status === 'ok',
        amountCents: status === 'ok' ? m.suggestedCents : 0,
      };
    });

    const eligibleCount = ivaRegProposals.filter(p => p.status === 'ok').length;
    const existsCount = ivaRegProposals.filter(p => p.status === 'exists').length;
    const skipCount = ivaRegProposals.filter(p => p.status === 'skip').length;
    el('irSummaryBadge').innerHTML = `<strong>${eligibleCount}</strong> a regularizar · ${existsCount} ya registrada${existsCount===1?'':'s'} · ${skipCount} sin ajuste`;

    el('irPreviewRows').innerHTML = ivaRegProposals.map((p, idx) => {
      const disabled = p.status !== 'ok';
      const dispToggle = p.kind === 'disposal' && p.status !== 'exists'
        ? `<div class="mt-1 flex gap-1"><button type="button" class="chip-btn" style="padding:1px 6px;font-size:11px" data-ir-disp="${idx}:0">Exenta 0%</button><button type="button" class="chip-btn" style="padding:1px 6px;font-size:11px" data-ir-disp="${idx}:100">Sujeta 100%</button></div>`
        : '';
      const rightCell = p.status === 'exists' && p.already
        ? `<button type="button" class="btn text-light-primary" style="padding:4px 9px;font-size:12px" data-ir-review="${ivaRegs.indexOf(p.already)}">Revisar / Ajustar</button>`
        : `<input type="number" step="0.01" data-ir-amt="${idx}" value="${p.status==='ok'?(p.amountCents/100).toFixed(2):''}" ${disabled?'disabled':''} style="height:30px;margin:0;text-align:right">`;
      return `<tr class="${p.status === 'skip' ? 'opacity-60' : ''}">
        <td><input type="checkbox" data-ir-check="${idx}" class="text-light-primary" ${p.checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}></td>
        <td><b>${esc(p.x.asset.assetDesc)}</b><small>${esc(p.x.number)} · Base ${money(p.x.base)}${p.belowMinBase ? ' · <span class="text-amber-700 font-semibold">≤ 3.005,06 € (Art. 108)</span>' : ''}</small></td>
        <td><span class="pill pill-slate">${p.st.acqYear}–${p.st.regEndYear}</span><small>IVA sop. ${money(p.x.vat)} (N=${p.totalPeriods})</small></td>
        <td class="num">${p.initialProrrata} % → ${p.yearProrrata} %<small>Dif. ${p.yearProrrata - p.initialProrrata > 0 ? '+' : ''}${p.yearProrrata - p.initialProrrata} ptos.</small></td>
        <td><span class="pill ${p.status==='ok'?(p.kind==='disposal'?'pill-amber':'pill-blue'):(p.status==='exists'?'pill-green':'pill-slate')}">${esc(p.detail)}</span>${dispToggle}</td>
        <td class="num">${rightCell}</td>
      </tr>`;
    }).join('') || '<tr><td colspan="6" style="text-align:center;padding:24px">No hay bienes de inversión con años de regularización configurados.</td></tr>';
    syncIvaRegTotals();
  }

  function syncIvaRegTotals() {
    const sel = ivaRegProposals.filter(p => p.status === 'ok' && p.checked && p.amountCents !== 0);
    const totalCents = sel.reduce((s, p) => s + p.amountCents, 0);
    el('confirmIvaRegBtn').disabled = !sel.length;
    el('confirmIvaRegBtn').textContent = sel.length ? `Registrar regularizaciones (${sel.length})` : 'Nada pendiente por registrar';
    el('irTotalHint').textContent = sel.length
      ? `Total Casilla 43 (${val('irYear')}): ${signedMoney(totalCents)} ${totalCents > 0 ? '(mayor deducción a favor)' : '(menor deducción / a ingresar)'}.`
      : 'No hay bienes con diferencia > 10 puntos o baja anticipada seleccionados para este ejercicio.';
  }

  el('irPreviewRows').oninput = ({ target }) => {
    if (target.dataset.irAmt !== undefined) {
      const p = ivaRegProposals[Number(target.dataset.irAmt)];
      if (p) { p.amountCents = cents(target.value || 0); syncIvaRegTotals(); }
    }
  };
  el('irPreviewRows').onchange = ({ target }) => {
    if (target.dataset.irCheck !== undefined) {
      const p = ivaRegProposals[Number(target.dataset.irCheck)];
      if (p) { p.checked = target.checked; syncIvaRegTotals(); }
    }
  };
  el('irPreviewRows').onclick = ({ target }) => {
    const rev = target.closest('[data-ir-review]');
    if (rev) { openIvaRegForm(ivaRegs[Number(rev.dataset.irReview)]); return; }
    const disp = target.closest('[data-ir-disp]');
    if (disp) {
      const [idxStr, pctStr] = disp.dataset.irDisp.split(':');
      const p = ivaRegProposals[Number(idxStr)];
      if (!p) return;
      p.yearProrrata = Number(pctStr);
      const m = calcIvaRegMetrics({ assetRow: p.x, year: +val('irYear'), kind: 'disposal', initialProrrata: p.initialProrrata, yearProrrata: p.yearProrrata });
      p.suggestedCents = m.suggestedCents;
      p.amountCents = m.suggestedCents;
      p.status = m.suggestedCents !== 0 ? 'ok' : 'skip';
      p.checked = p.status === 'ok';
      const amtInput = el('irPreviewRows').querySelector(`[data-ir-amt="${idxStr}"]`);
      const chkInput = el('irPreviewRows').querySelector(`[data-ir-check="${idxStr}"]`);
      if (amtInput) { amtInput.disabled = p.status !== 'ok'; amtInput.value = p.status === 'ok' ? (p.amountCents / 100).toFixed(2) : ''; }
      if (chkInput) { chkInput.disabled = p.status !== 'ok'; chkInput.checked = p.checked; }
      const row = disp.closest('tr');
      if (row) {
        const prCell = row.children[3];
        if (prCell) prCell.innerHTML = `${p.initialProrrata} % → ${p.yearProrrata} %<small>Dif. ${p.yearProrrata - p.initialProrrata > 0 ? '+' : ''}${p.yearProrrata - p.initialProrrata} ptos.</small>`;
      }
      syncIvaRegTotals();
    }
  };
  el('irYear').onchange = el('irDefProrrata').oninput = renderIvaRegPreview;
  el('openIvaRegBtn').onclick = () => {
    const yrs = [...new Set([Y, Y - 1, ...data.filter(x => x.asset).map(x => +x.date.slice(0, 4)), ...ivaRegs.map(r => r.year)])].sort((a, b) => b - a);
    el('irYear').innerHTML = yrs.map(n => opt(n, String(n))).join('');
    el('irYear').value = String(year());
    el('irDefProrrata').value = String(Number(clinicCfg.provisionalProrrata ?? 100));
    renderIvaRegPreview();
    el('ivaRegDialog').showModal();
  };
  el('confirmIvaRegBtn').onclick = () => {
    const ry = +val('irYear');
    const chosenProps = ivaRegProposals.filter(p => p.status === 'ok' && p.checked && p.amountCents !== 0);
    if (!chosenProps.length) return;
    for (const p of chosenProps) {
      const isAdjusted = p.amountCents !== p.suggestedCents;
      ivaRegs.unshift({
        id: 'ivareg-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        number: nextIvaRegNumber(ry, 'REGIVA'),
        assetId: p.x.asset.id,
        assetKey: p.st.key,
        year: ry,
        date: p.kind === 'disposal' && p.x.asset.offDate ? p.x.asset.offDate : `${ry}-12-31`,
        kind: p.kind,
        initialProrrata: p.initialProrrata,
        yearProrrata: p.yearProrrata,
        remainingYears: p.kind === 'disposal' ? p.remainingYears : 0,
        totalPeriods: p.totalPeriods,
        adjustmentCents: p.amountCents,
        originalCents: p.suggestedCents,
        origin: isAdjusted ? 'adjusted' : 'auto',
        note: p.kind === 'disposal' ? `Baja / transmisión Art. 110 (${p.yearProrrata === 100 ? 'sujeta' : 'exenta'})` : `Prorrata definitiva ${p.yearProrrata} % (Art. 107)`,
      });
    }
    safePersist();
    el('ivaRegDialog').close();
    renderTaxModels();
    renderAssetsTab();
    if (el('assetAmortDialog').open && activeAssetModal) renderAssetAmortModal(activeAssetModal);
    window.showGlobalToast(`${chosenProps.length} regularización${chosenProps.length===1?'':'es'} de IVA registrada${chosenProps.length===1?'':'s'} (Casilla 43)`);
  };

  // ---- Modal dedicado: Nueva regularización manual de IVA / Revisar y ajustar ----
  function getSelectedIvaRegAsset() {
    const id = val('irfAsset');
    return data.find(x => x.asset && assetIdOf(x) === id) || null;
  }

  function refreshIvaRegFormContext() {
    const assetRow = getSelectedIvaRegAsset();
    el('irfErr').textContent = '';
    if (!assetRow) {
      el('irfAssetInfo').innerHTML = 'Selecciona un bien de inversión registrado.';
      el('irfQuickBtns').innerHTML = '';
      el('irfWarnings').hidden = true;
      return;
    }
    const st = getAssetStats(assetRow);
    const ry = +val('irfYear') || Y;
    const kind = val('irfKind') || 'annual';
    const initP = Math.min(100, Math.max(0, Number(val('irfInitProrrata')) || 0));
    const yrP = Math.min(100, Math.max(0, Number(val('irfYearProrrata')) || 0));
    const m = calcIvaRegMetrics({ assetRow, year: ry, kind, initialProrrata: initP, yearProrrata: yrP });

    el('irfDisposalQuick').hidden = kind !== 'disposal';
    el('irfRemYears').textContent = `${m.remainingYears} de ${m.totalPeriods}`;
    el('irfYearProrrataLabel').textContent = kind === 'disposal' ? '% Prorrata entrega (0 % exenta · 100 % sujeta)' : '% Prorrata definitiva del ejercicio';

    el('irfAssetInfo').innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span><strong>Base adq.:</strong> ${money(assetRow.base)} · <strong>IVA soportado:</strong> ${money(assetRow.vat)}</span>
        <span><strong>Periodo legal:</strong> ${st.yearsRE ? `${st.acqYear}–${st.regEndYear} (N=${m.totalPeriods})` : 'Sin regularización configurada'} · <strong>Prorrata adq.:</strong> ${st.initialProrrata} %</span>
      </div>
    `;

    const chips = [];
    if (kind !== 'manual' && m.suggestedCents !== 0) {
      const lbl = kind === 'disposal' ? `Aplicar cálculo Art. 110 (${signedMoney(m.suggestedCents)})` : `Aplicar cálculo Art. 107 (${signedMoney(m.suggestedCents)})`;
      chips.push(`<button type="button" class="chip-btn" data-irf-quick="${m.suggestedCents}">${lbl}</button>`);
    }
    if (editingIvaReg && editingIvaReg.originalCents != null && editingIvaReg.originalCents !== 0) {
      chips.push(`<button type="button" class="chip-btn" data-irf-quick="${editingIvaReg.originalCents}">Restaurar calculada (${signedMoney(editingIvaReg.originalCents)})</button>`);
    }
    el('irfQuickBtns').innerHTML = chips.join('');
    updateIvaRegFormWarnings();
  }

  function updateIvaRegFormWarnings() {
    const assetRow = getSelectedIvaRegAsset();
    if (!assetRow) { el('irfWarnings').hidden = true; return; }
    const st = getAssetStats(assetRow);
    const ry = +val('irfYear') || Y;
    const kind = val('irfKind') || 'annual';
    const initP = Math.min(100, Math.max(0, Number(val('irfInitProrrata')) || 0));
    const yrP = Math.min(100, Math.max(0, Number(val('irfYearProrrata')) || 0));
    const diffPts = yrP - initP;
    const warns = [];

    if ((assetRow.base || 0) <= IVA_REG_MIN_BASE) {
      warns.push(`La base de adquisición (${money(assetRow.base)}) no supera los 3.005,06 € del Art. 108 LIVA.`);
    }
    if (st.yearsRE <= 0) {
      warns.push('Este bien tiene 0 años de regularización configurados en su ficha.');
    } else if (ry === st.acqYear && kind === 'annual') {
      warns.push(`El ejercicio ${ry} coincide con el año de adquisición; la regularización anual del Art. 107 comienza en ${st.acqYear + 1}.`);
    } else if (ry < st.acqYear || ry > st.regEndYear) {
      warns.push(`El ejercicio ${ry} queda fuera del periodo legal de regularización del bien (${st.acqYear}–${st.regEndYear}).`);
    }
    if (kind === 'annual' && Math.abs(diffPts) <= 10) {
      warns.push(`La diferencia de prorrata (${Math.abs(diffPts)} puntos) no supera el umbral de 10 puntos del Art. 107 LIVA.`);
    }
    if (kind === 'disposal' && yrP === 100) {
      warns.push('En entregas sujetas (Art. 110), la deducción complementaria tiene como límite el IVA repercutido en la transmisión del bien.');
    }
    const sameY = ivaRegs.filter(r => r !== editingIvaReg && matchesIvaRegAsset(r, assetRow) && r.year === ry);
    if (sameY.length) {
      warns.push(`Ya existe una regularización registrada para este bien en ${ry} (${sameY.map(r => r.number).join(', ')}). Se guardará como ajuste complementario.`);
    }

    if (warns.length) {
      el('irfWarnings').hidden = false;
      el('irfWarnings').innerHTML = warns.map(w => `<div>• ${esc(w)}</div>`).join('');
    } else {
      el('irfWarnings').hidden = true;
      el('irfWarnings').innerHTML = '';
    }
  }

  function openIvaRegForm(regRow = null, opts = {}) {
    const allAssets = data.filter(x => x.asset).sort((a, b) => b.date.localeCompare(a.date));
    if (!allAssets.length) {
      window.showGlobalToast('Registra primero al menos un bien de inversión.');
      return;
    }
    editingIvaReg = regRow || null;
    ivaRegDateManual = !!editingIvaReg;
    el('ivaRegForm').reset();
    el('irfErr').textContent = '';
    el('irfAsset').innerHTML = allAssets.map(a => opt(assetIdOf(a), `${a.asset.assetDesc} · ${a.number} (${formatIsoDateEs(a.date)})`)).join('');

    if (editingIvaReg) {
      const linked = findAssetForIvaReg(editingIvaReg);
      const om = originMeta(editingIvaReg);
      el('ivaRegFormTitle').textContent = `Revisar / ajustar ${editingIvaReg.number}`;
      el('ivaRegFormOriginBadge').hidden = false;
      el('ivaRegFormOriginBadge').className = 'pill ' + om.cls;
      el('ivaRegFormOriginBadge').textContent = om.label;
      el('irfRegisterAssetLink').hidden = true;
      el('irfDeleteBtn').hidden = false;
      el('irfSubmitBtn').textContent = 'Guardar ajuste';
      if (linked) el('irfAsset').value = assetIdOf(linked);
      el('irfKind').value = editingIvaReg.kind || 'annual';
      el('irfYear').value = String(editingIvaReg.year);
      el('irfDate').value = editingIvaReg.date;
      el('irfInitProrrata').value = String(editingIvaReg.initialProrrata ?? 100);
      el('irfYearProrrata').value = String(editingIvaReg.yearProrrata ?? 100);
      el('irfAmount').value = (editingIvaReg.adjustmentCents / 100).toFixed(2);
      el('irfNote').value = editingIvaReg.note || '';
    } else {
      const targetAsset = opts.assetRow || allAssets.find(a => getAssetStats(a).inRegWindow) || allAssets[0];
      const st = getAssetStats(targetAsset);
      const defY = Number(val('ivaRegYear')) || year();
      const defP = Number(clinicCfg.provisionalProrrata ?? 100);
      el('ivaRegFormTitle').textContent = 'Nueva regularización manual de IVA';
      el('ivaRegFormOriginBadge').hidden = false;
      el('ivaRegFormOriginBadge').className = 'pill pill-purple';
      el('ivaRegFormOriginBadge').textContent = 'Manual';
      el('irfRegisterAssetLink').hidden = false;
      el('irfDeleteBtn').hidden = true;
      el('irfSubmitBtn').textContent = 'Registrar regularización';
      el('irfAsset').value = assetIdOf(targetAsset);
      el('irfKind').value = targetAsset.asset.offDate && +targetAsset.asset.offDate.slice(0, 4) === defY ? 'disposal' : 'annual';
      el('irfYear').value = String(defY);
      el('irfDate').value = `${defY}-12-31`;
      el('irfInitProrrata').value = String(st.initialProrrata);
      el('irfYearProrrata').value = String(defP);
      const m = calcIvaRegMetrics({ assetRow: targetAsset, year: defY, kind: el('irfKind').value, initialProrrata: st.initialProrrata, yearProrrata: defP });
      el('irfAmount').value = m.suggestedCents ? (m.suggestedCents / 100).toFixed(2) : '';
      el('irfNote').value = '';
    }
    refreshIvaRegFormContext();
    el('ivaRegFormDialog').showModal();
  }

  el('newManualIvaRegBtn').onclick = () => openIvaRegForm(null);
  el('irfRegisterAssetLink').onclick = () => {
    el('ivaRegFormDialog').close();
    openEntry(null, { forceAsset: true });
  };
  el('irfAsset').onchange = () => {
    const assetRow = getSelectedIvaRegAsset();
    if (!editingIvaReg && assetRow) {
      el('irfInitProrrata').value = String(getAssetInitialProrrata(assetRow));
    }
    refreshIvaRegFormContext();
  };
  el('irfYear').onchange = () => {
    const ry = +val('irfYear');
    if (!ivaRegDateManual && ry >= 2000 && ry <= 2099) el('irfDate').value = `${ry}-12-31`;
    refreshIvaRegFormContext();
  };
  el('irfDate').oninput = () => { ivaRegDateManual = true; updateIvaRegFormWarnings(); };
  el('irfKind').onchange = el('irfInitProrrata').oninput = el('irfYearProrrata').oninput = refreshIvaRegFormContext;
  el('irfAmount').oninput = () => { el('irfErr').textContent = ''; };
  el('irfDisposalQuick').onclick = ({ target }) => {
    const btn = target.closest('[data-disp-pct]');
    if (!btn) return;
    el('irfYearProrrata').value = btn.dataset.dispPct;
    refreshIvaRegFormContext();
    const assetRow = getSelectedIvaRegAsset();
    if (assetRow) {
      const m = calcIvaRegMetrics({ assetRow, year: +val('irfYear') || Y, kind: 'disposal', initialProrrata: +val('irfInitProrrata'), yearProrrata: +val('irfYearProrrata') });
      el('irfAmount').value = (m.suggestedCents / 100).toFixed(2);
    }
  };
  el('irfQuickBtns').onclick = ({ target }) => {
    const btn = target.closest('[data-irf-quick]');
    if (!btn) return;
    el('irfAmount').value = (Number(btn.dataset.irfQuick) / 100).toFixed(2);
    el('irfErr').textContent = '';
  };
  el('irfDeleteBtn').onclick = () => {
    if (editingIvaReg) openRemoveModal(editingIvaReg, { isIvaReg: true });
  };

  el('ivaRegForm').onsubmit = e => {
    e.preventDefault();
    const assetRow = getSelectedIvaRegAsset();
    if (!assetRow) {
      el('irfErr').textContent = 'Selecciona un bien de inversión.';
      el('irfAsset').focus();
      return;
    }
    const ry = +val('irfYear'), d = val('irfDate');
    const kind = val('irfKind') || 'annual';
    const initP = Math.min(100, Math.max(0, Math.round(Number(val('irfInitProrrata')) || 0)));
    const yrP = Math.min(100, Math.max(0, Math.round(Number(val('irfYearProrrata')) || 0)));
    const amt = cents(val('irfAmount'));
    const note = val('irfNote').trim();

    if (!ry || ry < 2000 || ry > 2099 || !d) {
      el('irfErr').textContent = 'Revisa el ejercicio fiscal y la fecha del ajuste.';
      el('irfYear').focus();
      return;
    }
    if (!Number.isFinite(amt) || amt === 0) {
      el('irfErr').textContent = 'Introduce un importe de regularización distinto de 0,00 € (+ a deducir o − a ingresar).';
      el('irfAmount').focus();
      return;
    }
    if (assetRow.vat > 0 && Math.abs(amt) > assetRow.vat) {
      el('irfErr').textContent = `El ajuste absoluto no puede superar el IVA soportado del bien (${money(assetRow.vat)}).`;
      el('irfAmount').focus();
      return;
    }

    const m = calcIvaRegMetrics({ assetRow, year: ry, kind, initialProrrata: initP, yearProrrata: yrP });
    if (editingIvaReg) {
      const wasAutoBase = editingIvaReg.origin === 'auto' || editingIvaReg.originalCents != null;
      const origCents = editingIvaReg.originalCents ?? (editingIvaReg.origin === 'auto' ? editingIvaReg.adjustmentCents : null);
      let newOrigin = editingIvaReg.origin || 'manual';
      if (wasAutoBase) {
        newOrigin = (origCents != null && amt === origCents && editingIvaReg.year === ry && editingIvaReg.kind === kind && editingIvaReg.yearProrrata === yrP) ? 'auto' : 'adjusted';
      }
      Object.assign(editingIvaReg, {
        assetId: assetRow.asset.id, assetKey: assetKeyOf(assetRow),
        year: ry, date: d, kind,
        initialProrrata: initP, yearProrrata: yrP,
        remainingYears: kind === 'disposal' ? m.remainingYears : 0,
        totalPeriods: m.totalPeriods,
        adjustmentCents: amt, originalCents: origCents,
        origin: newOrigin, note,
      });
    } else {
      ivaRegs.unshift({
        id: 'ivareg-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        number: nextIvaRegNumber(ry, 'REGIVA-M'),
        assetId: assetRow.asset.id, assetKey: assetKeyOf(assetRow),
        year: ry, date: d, kind,
        initialProrrata: initP, yearProrrata: yrP,
        remainingYears: kind === 'disposal' ? m.remainingYears : 0,
        totalPeriods: m.totalPeriods,
        adjustmentCents: amt, originalCents: null,
        origin: 'manual', note,
      });
    }
    const wasEdit = !!editingIvaReg;
    safePersist();
    el('ivaRegFormDialog').close();
    renderTaxModels();
    renderAssetsTab();
    if (el('assetAmortDialog').open && activeAssetModal) renderAssetAmortModal(activeAssetModal);
    if (el('ivaRegDialog').open) renderIvaRegPreview();
    window.showGlobalToast(wasEdit ? 'Regularización de IVA actualizada' : 'Regularización de IVA registrada (Casilla 43)');
  };

  // ---- Modal dedicado: Nueva amortización manual / Editar amortización ----
  function getSelectedAmortAsset() {
    const id = val('afAsset');
    return data.find(x => x.asset && assetIdOf(x) === id) || null;
  }

  function refreshAmortFormContext() {
    const assetRow = getSelectedAmortAsset();
    el('afErr').innerHTML = '';
    if (!assetRow) {
      el('afAssetInfo').innerHTML = 'Selecciona un bien de inversión registrado.';
      el('afQuickBtns').innerHTML = '';
      el('afWarnings').hidden = true;
      return;
    }
    const st = getAssetStats(assetRow, editingAmort);
    el('afAssetInfo').innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span><strong>Base adq.:</strong> ${money(assetRow.base)} · <strong>${st.annualPct} % anual</strong> (${money(st.quarterQuota)}/trim.)</span>
        <span><strong>Acumulado${editingAmort ? ' (otros asientos)' : ''}:</strong> ${money(st.accumulated)} · <strong class="text-light-primary">Disponible: ${money(st.netValue)}</strong></span>
      </div>
    `;
    const chips = [];
    if (st.quarterQuota > 0 && st.netValue > 0) {
      const qAmt = Math.min(st.netValue, st.quarterQuota);
      chips.push(`<button type="button" class="chip-btn" data-quick-cents="${qAmt}">Cuota trimestral (${money(qAmt)})</button>`);
    }
    if (st.annualQuota > 0 && st.netValue > 0 && st.annualQuota !== st.quarterQuota) {
      const aAmt = Math.min(st.netValue, st.annualQuota);
      chips.push(`<button type="button" class="chip-btn" data-quick-cents="${aAmt}">Cuota anual (${money(aAmt)})</button>`);
    }
    if (st.netValue > 0) {
      chips.push(`<button type="button" class="chip-btn" data-quick-cents="${st.netValue}">Resto pendiente (${money(st.netValue)})</button>`);
    }
    if (editingAmort && editingAmort.amortOriginalCents != null && editingAmort.amortOriginalCents > 0 && editingAmort.amortOriginalCents <= st.netValue) {
      chips.push(`<button type="button" class="chip-btn" data-quick-cents="${editingAmort.amortOriginalCents}" data-restore-auto="1">Restaurar calculada (${money(editingAmort.amortOriginalCents)})</button>`);
    }
    el('afQuickBtns').innerHTML = chips.join('');
    updateAmortFormWarnings();
  }

  function updateAmortFormWarnings() {
    const assetRow = getSelectedAmortAsset();
    if (!assetRow) { el('afWarnings').hidden = true; return; }
    const st = getAssetStats(assetRow, editingAmort);
    const ay = +val('afYear'), aq = +val('afQuarter'), d = val('afDate');
    const amtCents = Math.max(0, cents(val('afAmount') || 0));
    const warns = [];

    const sameQ = data.filter(r => r !== editingAmort && matchesAssetRecord(r, assetRow) && r.fy === ay && r.fq === aq);
    if (sameQ.length) {
      warns.push(`Ya existe ${sameQ.length === 1 ? 'un asiento' : sameQ.length + ' asientos'} para este bien en T${aq}/${ay} (${sameQ.map(r => r.number).join(', ')}). Se guardará como asiento complementario.`);
    }
    if (st.quarterQuota > 0 && amtCents > st.quarterQuota && amtCents <= st.netValue) {
      warns.push(`El importe (${money(amtCents)}) supera la cuota trimestral estándar (${money(st.quarterQuota)}). Revisa si corresponde a amortización acelerada, libertad de amortización o ajuste anual.`);
    }
    if (d && assetRow.date && d < assetRow.date) {
      warns.push(`La fecha del asiento (${formatIsoDateEs(d)}) es anterior a la fecha de adquisición del bien (${formatIsoDateEs(assetRow.date)}).`);
    }
    if (d && assetRow.asset.offDate && d > assetRow.asset.offDate) {
      warns.push(`La fecha del asiento (${formatIsoDateEs(d)}) es posterior a la fecha de baja del bien (${formatIsoDateEs(assetRow.asset.offDate)}).`);
    }
    if (warns.length) {
      el('afWarnings').hidden = false;
      el('afWarnings').innerHTML = warns.map(w => `<div>• ${esc(w)}</div>`).join('');
    } else {
      el('afWarnings').hidden = true;
      el('afWarnings').innerHTML = '';
    }
  }

  function openAmortForm(amortRow = null, opts = {}) {
    const allAssets = data.filter(x => x.asset).sort((a, b) => b.date.localeCompare(a.date));
    if (!allAssets.length) {
      window.showGlobalToast('Registra primero al menos un bien de inversión.');
      return;
    }
    editingAmort = amortRow || null;
    amortDateManual = !!editingAmort;
    el('amortForm').reset();
    el('afErr').innerHTML = '';
    el('afAsset').innerHTML = allAssets.map(a => opt(assetIdOf(a), `${a.asset.assetDesc} · ${a.number} (${formatIsoDateEs(a.date)})`)).join('');

    if (editingAmort) {
      const linked = findAssetForAmort(editingAmort);
      const om = originMeta(editingAmort);
      el('amortFormTitle').textContent = `Revisar / ajustar ${editingAmort.number}`;
      el('amortFormOriginBadge').hidden = false;
      el('amortFormOriginBadge').className = 'pill ' + om.cls;
      el('amortFormOriginBadge').textContent = om.label;
      el('afRegisterAssetLink').hidden = true;
      el('afDeleteBtn').hidden = false;
      el('afSubmitBtn').textContent = 'Guardar ajuste';
      if (linked) el('afAsset').value = assetIdOf(linked);
      el('afYear').value = String(editingAmort.fy);
      el('afQuarter').value = String(editingAmort.fq);
      el('afDate').value = editingAmort.date;
      el('afAmount').value = (editingAmort.base / 100).toFixed(2);
      el('afNote').value = editingAmort.amortNote || '';
    } else {
      const targetAsset = opts.assetRow || allAssets.find(a => getAssetStats(a).netValue > 0) || allAssets[0];
      const defY = Number(val('amortListYear')) || year();
      const defQ = Number(val('amortListQuarter')) || Number(val('quarter')) || q(M);
      const { end } = quarterBounds(defY, defQ);
      const st = getAssetStats(targetAsset);
      el('amortFormTitle').textContent = 'Nueva amortización manual';
      el('amortFormOriginBadge').hidden = false;
      el('amortFormOriginBadge').className = 'pill pill-purple';
      el('amortFormOriginBadge').textContent = 'Manual';
      el('afRegisterAssetLink').hidden = false;
      el('afDeleteBtn').hidden = true;
      el('afSubmitBtn').textContent = 'Registrar amortización';
      el('afAsset').value = assetIdOf(targetAsset);
      el('afYear').value = String(defY);
      el('afQuarter').value = String(defQ);
      el('afDate').value = end;
      const suggested = Math.min(st.netValue, st.quarterQuota || st.netValue);
      el('afAmount').value = suggested > 0 ? (suggested / 100).toFixed(2) : '';
      el('afNote').value = '';
    }
    refreshAmortFormContext();
    el('amortFormDialog').showModal();
  }

  el('newManualAmortBtn').onclick = () => openAmortForm(null);
  el('afRegisterAssetLink').onclick = () => {
    el('amortFormDialog').close();
    openEntry(null, { forceAsset: true });
  };
  el('afAsset').onchange = () => {
    const assetRow = getSelectedAmortAsset();
    if (!editingAmort && assetRow) {
      const st = getAssetStats(assetRow);
      const sug = Math.min(st.netValue, st.quarterQuota || st.netValue);
      el('afAmount').value = sug > 0 ? (sug / 100).toFixed(2) : '';
    }
    refreshAmortFormContext();
  };
  el('afYear').onchange = el('afQuarter').onchange = () => {
    const ay = +val('afYear'), aq = +val('afQuarter');
    if (!amortDateManual && ay >= 2000 && ay <= 2099 && aq >= 1 && aq <= 4) {
      el('afDate').value = quarterBounds(ay, aq).end;
    }
    updateAmortFormWarnings();
  };
  el('afDate').oninput = () => { amortDateManual = true; updateAmortFormWarnings(); };
  el('afAmount').oninput = () => { el('afErr').innerHTML = ''; updateAmortFormWarnings(); };
  el('afQuickBtns').onclick = ({ target }) => {
    const btn = target.closest('[data-quick-cents]');
    if (!btn) return;
    el('afAmount').value = (Number(btn.dataset.quickCents) / 100).toFixed(2);
    el('afErr').innerHTML = '';
    updateAmortFormWarnings();
  };
  el('afDeleteBtn').onclick = () => {
    if (editingAmort) openRemoveModal(editingAmort);
  };

  function nextAmortNumber(ay, aq, prefix = 'AMORT') {
    const existing = new Set(data.filter(r => r.isAmortization).map(r => r.number));
    let seq = 1;
    let candidate = `${prefix}-${ay}-T${aq}-${pad(seq)}`;
    while (existing.has(candidate)) {
      seq++;
      candidate = `${prefix}-${ay}-T${aq}-${pad(seq)}`;
    }
    return candidate;
  }

  el('amortForm').onsubmit = e => {
    e.preventDefault();
    const assetRow = getSelectedAmortAsset();
    if (!assetRow) {
      el('afErr').textContent = 'Selecciona un bien de inversión.';
      el('afAsset').focus();
      return;
    }
    const ay = +val('afYear'), aq = +val('afQuarter'), d = val('afDate');
    const amt = cents(val('afAmount'));
    const note = val('afNote').trim();
    if (!ay || ay < 2000 || ay > 2099 || !aq || !d) {
      el('afErr').textContent = 'Revisa el año fiscal, trimestre y fecha del asiento.';
      el('afYear').focus();
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      el('afErr').textContent = 'Introduce un importe mayor que 0,00 €.';
      el('afAmount').focus();
      return;
    }
    const st = getAssetStats(assetRow, editingAmort);
    if (amt > st.netValue) {
      if (st.netValue <= 0) {
        el('afErr').textContent = 'Este bien ya está amortizado al 100 % y no admite más importe.';
      } else {
        el('afErr').innerHTML = `<span>El importe supera el valor pendiente de amortizar (${money(st.netValue)}).</span><button type="button" class="chip-btn" id="afClampBtn">Ajustar a ${money(st.netValue)}</button>`;
        el('afClampBtn').onclick = () => {
          el('afAmount').value = (st.netValue / 100).toFixed(2);
          el('afErr').innerHTML = '';
          updateAmortFormWarnings();
        };
      }
      el('afAmount').focus();
      return;
    }

    const lineDesc = `Amortización T${aq}/${ay} · ${assetRow.asset.assetDesc}${note ? ' · ' + note : ''}`;
    if (editingAmort) {
      const wasAutoBase = editingAmort.amortOrigin === 'auto' || editingAmort.amortOriginalCents != null;
      const origCents = editingAmort.amortOriginalCents ?? (editingAmort.amortOrigin === 'auto' ? editingAmort.base : null);
      let newOrigin = editingAmort.amortOrigin || 'manual';
      if (wasAutoBase) {
        newOrigin = (origCents != null && amt === origCents && !note && editingAmort.fy === ay && editingAmort.fq === aq && editingAmort.date === d) ? 'auto' : 'adjusted';
      }
      Object.assign(editingAmort, {
        date: d, fy: ay, fq: aq,
        activity: assetRow.activity, activityName: assetRow.activityName,
        amortAssetId: assetRow.asset.id, amortAssetKey: assetKeyOf(assetRow),
        amortOrigin: newOrigin, amortOriginalCents: origCents, amortNote: note,
        lines: [{ desc: lineDesc, source: 'price', qty: 1, price: amt, pvp: amt, base: amt, rate: 0, reRate: 0, vat: 0, re: 0, total: amt }],
        base: amt, vat: 0, re: 0, ret: 0, total: amt,
      });
    } else {
      data.unshift({
        date: d, receiptDate: '', docType: 'Asiento de amortización', operationType: 'Nacional',
        number: nextAmortNumber(ay, aq, 'AMORT-M'),
        supplier: 'Amortización inmovilizado',
        activity: assetRow.activity, activityName: assetRow.activityName,
        fy: ay, fq: aq, paymentStatus: 'No aplica', paymentMethod: '—', cashMovementId: '',
        isAmortization: true,
        amortAssetId: assetRow.asset.id, amortAssetKey: assetKeyOf(assetRow),
        amortOrigin: 'manual', amortOriginalCents: null, amortNote: note,
        attachment: null, asset: null, concept: catalog.amort,
        lines: [{ desc: lineDesc, source: 'price', qty: 1, price: amt, pvp: amt, base: amt, rate: 0, reRate: 0, vat: 0, re: 0, total: amt }],
        base: amt, vat: 0, re: 0, ret: 0, total: amt,
      });
    }
    const wasEdit = !!editingAmort;
    safePersist();
    el('amortFormDialog').close();
    options(year());
    filter();
    renderAssetsTab();
    if (el('assetAmortDialog').open && activeAssetModal) renderAssetAmortModal(activeAssetModal);
    if (el('amortDialog').open) renderAmortPreview();
    window.showGlobalToast(wasEdit ? 'Amortización actualizada' : 'Amortización manual registrada');
  };

  // ---- Generador automático revisable de amortizaciones trimestrales ----
  function quarterBounds(ay, aq) {
    const starts = ['', '01-01', '04-01', '07-01', '10-01'];
    const ends = ['', '03-31', '06-30', '09-30', '12-31'];
    return { start: `${ay}-${starts[aq]}`, end: `${ay}-${ends[aq]}` };
  }
  function daysInclusive(aIso, bIso) {
    const a = new Date(aIso + 'T00:00:00Z'), b = new Date(bIso + 'T00:00:00Z');
    return Math.max(0, Math.round((b - a) / 86400000) + 1);
  }

  let amortProposals = [];
  function renderAmortPreview() {
    const ay = +val('amortYear'), aq = +val('amortQuarter');
    const { start, end } = quarterBounds(ay, aq);
    const qDays = daysInclusive(start, end);
    const allAssets = data.filter(x => x.asset);

    amortProposals = allAssets.map(x => {
      const st = getAssetStats(x);
      const already = data.find(r => matchesAssetRecord(r, x) && r.fy === ay && r.fq === aq);
      const acqAfter = x.date > end;
      const offBefore = x.asset.offDate && x.asset.offDate < start;
      let status = 'ok', detail = 'Trimestre completo', suggested = 0;

      if (already) { status = 'exists'; detail = `Ya registrada (${already.number} · ${money(already.base)})`; }
      else if (acqAfter) { status = 'skip'; detail = `Adquirido después (${formatIsoDateEs(x.date)})`; }
      else if (offBefore) { status = 'skip'; detail = `Dado de baja antes (${formatIsoDateEs(x.asset.offDate)})`; }
      else if (st.annualPct <= 0) { status = 'skip'; detail = '0 % de amortización'; }
      else if (st.netValue <= 0) { status = 'skip'; detail = 'Amortizado al 100 %'; }
      else {
        const effStart = x.date > start ? x.date : start;
        const effEnd = (x.asset.offDate && x.asset.offDate < end) ? x.asset.offDate : end;
        const activeDays = daysInclusive(effStart, effEnd);
        const raw = activeDays === qDays ? st.quarterQuota : Math.round(st.quarterQuota * activeDays / qDays);
        suggested = Math.min(st.netValue, Math.max(1, raw));
        if (activeDays !== qDays) detail = `Prorrateo ${activeDays}/${qDays} días`;
      }
      return { x, st, already, status, detail, suggested, checked: status === 'ok', amountCents: suggested };
    });

    const eligibleCount = amortProposals.filter(p => p.status === 'ok').length;
    const existsCount = amortProposals.filter(p => p.status === 'exists').length;
    el('amortSummaryBadge').innerHTML = `<strong>${eligibleCount}</strong> pendiente${eligibleCount===1?'':'s'} · ${existsCount} ya registrada${existsCount===1?'':'s'}`;

    el('amortPreviewRows').innerHTML = amortProposals.map((p, idx) => {
      const disabled = p.status !== 'ok';
      const rightCell = p.status === 'exists' && p.already
        ? `<button type="button" class="btn text-light-primary" style="padding:4px 9px;font-size:12px" data-amort-review="${data.indexOf(p.already)}">Revisar / Ajustar</button>`
        : `<input type="number" step="0.01" min="0.01" max="${(p.st.netValue/100).toFixed(2)}" data-amort-amt="${idx}" value="${p.status==='ok'?(p.amountCents/100).toFixed(2):''}" ${disabled?'disabled':''} style="height:30px;margin:0;text-align:right">`;
      return `<tr class="${p.status === 'skip' ? 'opacity-60' : ''}">
        <td><input type="checkbox" data-amort-check="${idx}" class="text-light-primary" ${p.checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}></td>
        <td><b>${esc(p.x.asset.assetDesc)}</b><small>${esc(p.x.number)} · Adq. ${formatIsoDateEs(p.x.date)}</small></td>
        <td>${esc(p.x.activityName)}</td>
        <td class="num">${money(p.x.base)}<small>${p.st.annualPct} % anual</small></td>
        <td><span class="pill ${p.status==='ok'?'pill-blue':(p.status==='exists'?'pill-green':'pill-slate')}">${esc(p.detail)}</span></td>
        <td class="num">${money(p.st.netValue)}</td>
        <td class="num">${rightCell}</td>
      </tr>`;
    }).join('') || '<tr><td colspan="7" style="text-align:center;padding:24px">No hay bienes de inversión registrados.</td></tr>';
    syncAmortTotals();
  }

  function syncAmortTotals() {
    const sel = amortProposals.filter(p => p.status === 'ok' && p.checked && p.amountCents > 0);
    const totalCents = sel.reduce((s, p) => s + p.amountCents, 0);
    el('confirmAmortBtn').disabled = !sel.length;
    el('confirmAmortBtn').textContent = sel.length ? `Registrar amortizaciones (${sel.length})` : 'Nada pendiente por registrar';
    el('amortTotalHint').textContent = sel.length ? `Se crearán ${sel.length} asiento${sel.length===1?'':'s'} en Concepto «Amortizaciones.» (IVA 0 %) por un total de ${money(totalCents)}.` : 'Selecciona al menos un bien pendiente para registrar.';
  }

  el('amortPreviewRows').oninput = ({ target }) => {
    if (target.dataset.amortAmt !== undefined) {
      const p = amortProposals[Number(target.dataset.amortAmt)];
      if (p) { p.amountCents = Math.max(0, cents(target.value || 0)); syncAmortTotals(); }
    }
  };
  el('amortPreviewRows').onchange = ({ target }) => {
    if (target.dataset.amortCheck !== undefined) {
      const p = amortProposals[Number(target.dataset.amortCheck)];
      if (p) { p.checked = target.checked; syncAmortTotals(); }
    }
  };
  el('amortPreviewRows').onclick = ({ target }) => {
    const rev = target.closest('[data-amort-review]');
    if (rev) openAmortForm(data[Number(rev.dataset.amortReview)]);
  };
  el('amortYear').onchange = el('amortQuarter').onchange = renderAmortPreview;
  el('openAmortBtn').onclick = () => {
    const yrs = [...new Set([Y, Y - 1, ...data.map(x => x.fy)])].sort((a, b) => b - a);
    el('amortYear').innerHTML = yrs.map(n => opt(n, n)).join('');
    el('amortYear').value = year();
    el('amortQuarter').value = +val('quarter') || q(M);
    renderAmortPreview();
    el('amortDialog').showModal();
  };
  el('confirmAmortBtn').onclick = () => {
    const ay = +val('amortYear'), aq = +val('amortQuarter');
    const { end } = quarterBounds(ay, aq);
    const chosenProps = amortProposals.filter(p => p.status === 'ok' && p.checked && p.amountCents > 0);
    if (!chosenProps.length) return;
    for (const p of chosenProps) {
      const amt = Math.min(p.st.netValue, p.amountCents);
      const isAdjusted = amt !== p.suggested;
      data.unshift({
        date: end,
        receiptDate: '',
        docType: 'Asiento de amortización',
        operationType: 'Nacional',
        number: nextAmortNumber(ay, aq, 'AMORT'),
        supplier: 'Amortización inmovilizado',
        activity: p.x.activity,
        activityName: p.x.activityName,
        fy: ay,
        fq: aq,
        paymentStatus: 'No aplica',
        paymentMethod: '—',
        cashMovementId: '',
        isAmortization: true,
        amortAssetId: p.x.asset.id,
        amortAssetKey: p.st.key,
        amortOrigin: isAdjusted ? 'adjusted' : 'auto',
        amortOriginalCents: p.suggested,
        amortNote: p.detail.startsWith('Prorrateo') ? p.detail : '',
        attachment: null,
        asset: null,
        concept: catalog.amort,
        lines: [{
          desc: `Amortización T${aq}/${ay} · ${p.x.asset.assetDesc}`,
          source: 'price', qty: 1, price: amt, pvp: amt, base: amt, rate: 0, reRate: 0, vat: 0, re: 0, total: amt
        }],
        base: amt, vat: 0, re: 0, ret: 0, total: amt,
      });
    }
    safePersist();
    el('amortDialog').close();
    options(ay);
    filter();
    renderAssetsTab();
    window.showGlobalToast(`${chosenProps.length} amortización${chosenProps.length===1?'':'es'} trimestral${chosenProps.length===1?'':'es'} registrada${chosenProps.length===1?'':'s'}`);
  };

  // ---- Pestaña 3: Gastos recurrentes ----
  function renderRecurringTab() {
    const recs = state.recurringExpenses || [];
    const curYm = `${Y}-${pad(M)}`;
    el('recurringRows').innerHTML = recs.map((r, idx) => {
      const actName = allActivities.find(a => a.id === r.activity)?.name || findCommonGroup(r.activity)?.name || 'Sin asignar';
      const vat = Math.round(r.base * (Number(r.rate) || 0) / 100);
      const total = r.base + vat - (r.ret || 0);
      const doneThisMonth = r.lastGenerated === curYm;
      return `<tr class="${r.active ? '' : 'opacity-60'}">
        <td><b>${esc(r.name)}</b><small>${esc(r.supplier)}${r.active ? '' : ' · Pausada'}</small></td>
        <td>${esc(actName)}<small>${esc(r.concept)}</small></td>
        <td><span class="pill pill-blue">${esc(r.freq)}</span><small>Día ${r.day || 1}</small></td>
        <td>${esc(r.paymentMethod || 'Transferencia')}</td>
        <td class="num">${money(r.base)}</td>
        <td class="num">IVA ${r.rate}%${r.ret ? `<small>Ret. ${money(r.ret)}</small>` : ''}</td>
        <td class="num font-bold">${money(total)}</td>
        <td>${r.lastGenerated ? `<span class="pill ${doneThisMonth?'pill-green':'pill-slate'}">${esc(r.lastGenerated)}</span>` : '<span class="pill pill-amber">Sin generar</span>'}</td>
        <td><div class="row-acts">
          <button type="button" class="btn text-light-primary" style="padding:4px 9px;font-size:12px" data-rec-gen="${idx}">Generar</button>
          ${iconBtn(`data-rec-edit="${idx}"`, 'edit', 'Editar plantilla')}
          ${iconBtn(`data-rec-del="${idx}"`, 'delete', 'Eliminar plantilla', 'danger')}
        </div></td>
      </tr>`;
    }).join('') || '<tr><td colspan="9" style="text-align:center;padding:30px">No hay plantillas de gastos recurrentes. Pulsa «Nueva plantilla» para crear una.</td></tr>';
  }

  function openRecurringModal(r) {
    editingRec = r || null;
    el('recForm').reset();
    el('recTitle').textContent = editingRec ? 'Editar plantilla de gasto recurrente' : 'Nueva plantilla de gasto recurrente';
    el('recActivity').innerHTML = opt('', 'Seleccionar actividad') + active.map(a => opt(a.id, a.name)).join('') + commonGroups.map(g => opt(g.id, g.name)).join('');
    if (editingRec) {
      el('recName').value = editingRec.name;
      el('recSupplier').value = editingRec.supplier;
      el('recActivity').value = editingRec.activity;
      el('recConcept').value = editingRec.concept;
      el('recFreq').value = editingRec.freq;
      el('recDay').value = editingRec.day || 1;
      el('recPayMethod').value = editingRec.paymentMethod || 'Transferencia';
      el('recRate').value = String(editingRec.rate ?? 21);
      el('recBase').value = (editingRec.base / 100).toFixed(2);
      el('recRet').value = ((editingRec.ret || 0) / 100).toFixed(2);
      el('recActive').checked = editingRec.active !== false;
    } else {
      el('recActivity').value = commonGroups[0]?.id || active[0]?.id || '';
      el('recConcept').value = catalog.utilities;
      el('recActive').checked = true;
    }
    el('recDialog').showModal();
  }

  el('newRecurring').onclick = () => openRecurringModal(null);
  el('recForm').onsubmit = e => {
    e.preventDefault();
    const obj = {
      id: editingRec?.id || ('rec-' + Date.now()),
      name: val('recName').trim(),
      supplier: val('recSupplier').trim(),
      activity: val('recActivity'),
      concept: val('recConcept'),
      freq: val('recFreq'),
      day: Math.min(28, Math.max(1, +val('recDay') || 1)),
      paymentMethod: val('recPayMethod'),
      rate: +val('recRate'),
      base: cents(val('recBase')),
      ret: cents(val('recRet')),
      active: el('recActive').checked,
      lastGenerated: editingRec?.lastGenerated || '',
    };
    if (editingRec) state.recurringExpenses[state.recurringExpenses.indexOf(editingRec)] = obj;
    else state.recurringExpenses.push(obj);
    safePersist();
    el('recDialog').close();
    updateTabCounts();
    renderRecurringTab();
    window.showGlobalToast('Plantilla recurrente guardada');
  };

  el('recurringRows').onclick = ({ target }) => {
    const gen = target.closest('[data-rec-gen]');
    if (gen) {
      const r = state.recurringExpenses[Number(gen.dataset.recGen)];
      if (!r) return;
      const d = `${Y}-${pad(M)}-${pad(r.day || 1)}`;
      const vat = Math.round(r.base * (Number(r.rate) || 0) / 100);
      openEntry({
        date: d, number: '', supplier: r.supplier, activity: r.activity, concept: r.concept,
        docType: 'Factura ordinaria', operationType: 'Nacional',
        paymentStatus: 'Pendiente', paymentMethod: r.paymentMethod || 'Transferencia',
        ret: r.ret || 0,
        lines: [{ desc: r.name, source: 'price', qty: 1, price: r.base, base: r.base, rate: r.rate, reRate: 0, vat, re: 0, total: r.base + vat }],
      }, { fromTemplate: r, overrideDate: d });
      return;
    }
    const ed = target.closest('[data-rec-edit]');
    if (ed) { openRecurringModal(state.recurringExpenses[Number(ed.dataset.recEdit)]); return; }
    const dl = target.closest('[data-rec-del]');
    if (dl) {
      state.recurringExpenses.splice(Number(dl.dataset.recDel), 1);
      safePersist(); updateTabCounts(); renderRecurringTab();
      window.showGlobalToast('Plantilla eliminada');
    }
  };

  el('genDueRecurring').onclick = () => {
    const curYm = `${Y}-${pad(M)}`;
    const due = (state.recurringExpenses || []).filter(r => r.active && r.freq === 'Mensual' && r.lastGenerated !== curYm);
    if (!due.length) {
      window.showGlobalToast(`No hay plantillas mensuales pendientes para ${months[M - 1]} ${Y}`);
      return;
    }
    let created = 0;
    for (const r of due) {
      const d = `${Y}-${pad(M)}-${pad(r.day || 1)}`;
      const act = active.find(a => a.id === r.activity);
      const cg = findCommonGroup(r.activity);
      const vat = Math.round(r.base * (Number(r.rate) || 0) / 100);
      const reRate = act?.ivaRegime === 'Recargo de equivalencia' ? surcharge(r.rate) : 0;
      const re = Math.round(r.base * Math.round(reRate * 10) / 1000);
      const numStr = `REC-${Y}${pad(M)}-${pad(created + 1)}`;
      data.unshift({
        date: d, receiptDate: '', docType: 'Factura ordinaria', operationType: 'Nacional',
        number: numStr, supplier: r.supplier, activity: r.activity,
        activityName: act?.name || cg?.name || common,
        fy: Y, fq: q(M), paymentStatus: 'Pendiente', paymentMethod: r.paymentMethod || 'Transferencia',
        cashMovementId: '', isAmortization: false, amortAssetKey: '', attachment: null, asset: null,
        concept: r.concept,
        lines: [{ desc: r.name, source: 'price', qty: 1, price: r.base, pvp: Math.round(r.base * (100 + r.rate) / 100), base: r.base, rate: r.rate, reRate, vat, re, total: r.base + vat + re }],
        base: r.base, vat, re, ret: r.ret || 0, total: r.base + vat + re - (r.ret || 0),
      });
      r.lastGenerated = curYm;
      created++;
    }
    safePersist();
    options(Y);
    filter();
    renderRecurringTab();
    window.showGlobalToast(`${created} factura${created===1?'':'s'} recurrente${created===1?'':'s'} generada${created===1?'':'s'} como Pendiente para revisión`);
  };

  // ---- Informe Modelo 347 (Gastos · Clave A) ----
  let last347Report = null;
  function buildExpenses347Records() {
    const supByName = new Map();
    for (const s of (state.suppliers || [])) {
      if (s.name) supByName.set(s.name.trim().toLowerCase(), s);
      if (s.legalName) supByName.set(s.legalName.trim().toLowerCase(), s);
    }
    return data.map(x => {
      const sup = supByName.get(String(x.supplier || '').trim().toLowerCase());
      return {
        year: x.fy ?? +x.date.slice(0, 4),
        quarter: fiscalQ(x),
        date: x.date,
        number: x.number,
        docType: x.docType || 'Factura ordinaria',
        name: sup?.legalName || x.supplier,
        nif: sup?.cif || '',
        postalCode: sup?.postalCode || '',
        province: sup?.province || '',
        country: sup?.country || 'España',
        grossTotal: ((x.base || 0) + (x.vat || 0) + (x.re || 0)) / 100,
        withholding: (x.ret || 0) / 100,
        isIntracommunity: x.operationType === 'Intracomunitaria (ISP)',
        isInternal: !!x.isAmortization,
        hasRE: (x.re || 0) > 0,
      };
    });
  }

  function render347Modal() {
    last347Report = buildModel347Data({
      mode: 'expenses',
      year: +val('m347Year'),
      records: buildExpenses347Records(),
      excludeWithheld: el('m347ExclRet').checked,
      excludeIntracommunity: el('m347ExclIntra').checked,
      includeBelowThreshold: el('m347All').checked,
    });
    const r = last347Report;
    el('m347Summary').innerHTML = `
      <div class="box p-3"><small>Proveedores declarables (&gt; 3.005,06 €)</small><strong class="text-xl text-light-primary">${r.totals.declarableCount}</strong></div>
      <div class="box p-3"><small>Importe anual declarable (Clave A)</small><strong class="text-xl text-light-primary">${eurVal(r.totals.declarableTotal)}</strong></div>
      <div class="box p-3"><small>Facturas excluidas automáticamente</small><strong class="text-base">${r.excludedWithheldCount} retención · ${r.excludedIntraCount} ISP</strong></div>
    `;
    el('m347Rows').innerHTML = r.rows.map(p => `<tr>
      <td class="font-mono text-xs">${esc(p.nif)}</td>
      <td><b>${esc(p.name)}</b>${p.hasRE ? ' <span class="pill pill-amber">RE</span>' : ''}${p.declarable ? '' : ' <span class="pill pill-slate">&le; 3.005,06 €</span>'}</td>
      <td class="font-mono text-xs">${esc(p.provinceCode)}</td>
      <td><span class="pill pill-blue">${p.operationKey}</span></td>
      <td class="num">${p.invoiceCount}</td>
      <td class="num">${eurVal(p.q1)}</td>
      <td class="num">${eurVal(p.q2)}</td>
      <td class="num">${eurVal(p.q3)}</td>
      <td class="num">${eurVal(p.q4)}</td>
      <td class="num font-bold">${eurVal(p.total)}</td>
    </tr>`).join('') || `<tr><td colspan="10" style="text-align:center;padding:26px">Ningún proveedor supera los 3.005,06 € en ${r.year} con los criterios marcados. Marca «Mostrar también &le; 3.005,06 €» para ver el detalle completo.</td></tr>`;
  }

  el('open347').onclick = () => {
    const yrs = [...new Set([Y, Y - 1, ...data.map(x => x.fy)])].sort((a, b) => b - a);
    el('m347Year').innerHTML = yrs.map(n => opt(n, n)).join('');
    el('m347Year').value = year();
    render347Modal();
    el('m347Dialog').showModal();
  };
  el('m347Year').onchange = el('m347ExclRet').onchange = el('m347ExclIntra').onchange = el('m347All').onchange = render347Modal;
  async function download347(format) {
    if (!last347Report) return;
    const btn = el(format === 'pdf' ? 'm347Pdf' : 'm347Csv'), orig = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'Preparando…';
    try {
      await exportModel347({ format, report: last347Report, clinic: clinicCfg });
      window.showGlobalToast(`Informe Modelo 347 (${last347Report.year}) descargado en ${format.toUpperCase()}`);
    } catch (e) { console.error(e); alert('No se pudo generar el informe Modelo 347.'); }
    finally { btn.innerHTML = orig; btn.disabled = false; }
  }
  el('m347Pdf').onclick = () => download347('pdf');
  el('m347Csv').onclick = () => download347('csv');

  // ---- Impresión, Excel filtrado, Dossier trimestral y Libro anual ----
  el('pdf').onclick=()=>{const a=chosen();openPreviewModal({title:'Facturas de gasto · '+year(),subtitle:`${a.length} facturas · Total a pagar ${money(sum(a,'total'))}`,html:`<table style="width:100%;font-size:11px;text-align:left"><thead><tr>${['Fecha','Factura','Proveedor / Actividad',isCompany?'Concepto de gasto':'Concepto IRPF','Pago','Base','IVA','RE','Ret.','A pagar'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${a.map(x=>`<tr>${[formatIsoDateEs(x.date)+' · T'+x.fq+'/'+x.fy,x.number,x.supplier+' · '+x.activityName,x.concept+(x.asset?' (Bien inversión)':''),x.paymentStatus||'Pagada',...['base','vat','re','ret','total'].map(k=>money(x[k]))].map(s=>`<td style="padding:6px 3px;border-bottom:1px solid #ddd;overflow-wrap:anywhere">${esc(s)}</td>`).join('')}</tr>`).join('')}</tbody></table>`})};
  const quarterRows=a=>a.filter(x=>inYear(x)&&fiscalQ(x)===+val('period'));
  function describe(){
    const qExp = quarterRows(data);
    const attCount = qExp.filter(x => sessionAttachments.has(x) || x.attachment?.dataUrl).length;
    el('details').innerHTML=[
      'Resumen fiscal · Ingresos, gastos, IVA y retenciones',
      'Contabilidad · Facturas, cobros, gastos y arqueos',
      `Facturas emitidas (${quarterRows(issued).length})`,
      `Facturas de gastos (${qExp.length})`,
      ...(attCount ? [`Justificantes adjuntos (${attCount})`] : []),
    ].map((s,i)=>`<div class="bar"><span>${s}</span><b class="text-light-primary">${i===1?'Excel':(i===4?'Adjuntos':'PDF')}</b></div>`).join('');
  }
  el('period').onchange=describe;el('dossier').onclick=()=>{el('period').innerHTML=quarters.map(n=>opt(n,`${n}.º trimestre de ${year()}`)).join('');el('period').value=+val('quarter')||q(reference());describe();el('bundle').showModal()};
  async function download(bundle){
    const button=el(bundle?'zip':'excel'),label=button.innerHTML;button.disabled=true;button.textContent='Preparando…';
    try{
      const rowsToExport = bundle ? quarterRows(data) : chosen();
      const attMap = new Map();
      if (bundle) for (const x of rowsToExport) { const a = sessionAttachments.get(x) || (x.attachment?.dataUrl ? x.attachment : null); if (a) attMap.set(x, a); }
      await exportBook(rowsToExport,bundle?`${year()}-T${val('period')}`:'',quarterRows(issued),quarterRows(cash),attMap);
      if(bundle)el('bundle').close();
    }
    catch(e){console.error(e);alert('No se pudo preparar la descarga. Comprueba la conexión e inténtalo de nuevo.')}
    finally{button.innerHTML=label;button.disabled=false}
  }
  // ---- Diálogo unificado para Libro de Gastos y Libro de Bienes de Inversión (PDF / CSV) ----
  let bookExportKind = 'expenses';
  function getAssetBookRows(scope) {
    const allAssets = data.filter(x => x.asset).map(x => {
      const st = getAssetStats(x);
      return {
        id: st.id,
        date: x.date, number: x.number, supplier: x.supplier, activityName: x.activityName,
        assetDesc: x.asset.assetDesc, assetType: x.asset.assetType, notes: x.asset.notes, offDate: x.asset.offDate,
        base: x.base, vat: x.vat, annualPct: st.annualPct, annualQuota: st.annualQuota,
        accumulated: st.accumulated, netValue: st.netValue, yearsRE: st.yearsRE,
        acqYear: st.acqYear, regEndYear: st.regEndYear,
        initialProrrata: st.initialProrrata, ivaRegCount: st.ivaRegCount, ivaRegTotal: st.ivaRegTotal,
      };
    });
    if (scope === 'active') return allAssets.filter(a => !a.offDate);
    if (/^\d{4}$/.test(scope)) return allAssets.filter(a => a.acqYear === Number(scope));
    return allAssets;
  }

  function updateBookExportInfo() {
    const sel = val('bookExportSelect');
    if (bookExportKind === 'expenses') {
      const y = Number(sel);
      const rowsY = data.filter(x => (x.fy ?? +x.date.slice(0, 4)) === y);
      el('bookExportInfo').innerHTML = `<strong>Ejercicio ${y}:</strong> ${rowsY.length} registro${rowsY.length === 1 ? '' : 's'} · Base ${money(sum(rowsY, 'base'))} · IVA ${money(sum(rowsY, 'vat'))} · Total a pagar ${money(sum(rowsY, 'total'))}<br><span class="text-light-outline">Generado conforme a la configuración fiscal de la clínica (${esc(clinicCfg.differentiatedSectors ? 'sectores diferenciados' : 'actividad unificada')}).</span>`;
      el('bookExportPdfBtn').disabled = el('bookExportCsvBtn').disabled = !rowsY.length;
    } else {
      const rowsA = getAssetBookRows(sel);
      const totBase = rowsA.reduce((s, r) => s + (r.base || 0), 0);
      const totNet = rowsA.reduce((s, r) => s + (r.netValue || 0), 0);
      el('bookExportInfo').innerHTML = `<strong>Bienes incluidos:</strong> ${rowsA.length} bien${rowsA.length === 1 ? '' : 'es'} · Base adquisición ${money(totBase)} · Valor neto pendiente ${money(totNet)}`;
      el('bookExportPdfBtn').disabled = el('bookExportCsvBtn').disabled = !rowsA.length;
    }
  }

  function openBookExportDialog(kind) {
    bookExportKind = kind;
    const yrs = [...new Set([Y, Y - 1, ...data.map(x => x.fy ?? Number(x.date.slice(0, 4))).filter(Boolean)])].sort((a, b) => b - a);
    if (kind === 'expenses') {
      el('bookExportTitle').textContent = 'Libro de Gastos';
      el('bookExportDesc').textContent = 'Genera el libro registro anual de compras, gastos y facturas recibidas según la configuración de facturación de la clínica.';
      el('bookExportSelectLabel').textContent = 'Ejercicio fiscal';
      el('bookExportSelect').innerHTML = yrs.map(n => opt(n, String(n))).join('');
      el('bookExportSelect').value = String(year());
    } else {
      el('bookExportTitle').textContent = 'Libro de Bienes de Inversión';
      el('bookExportDesc').textContent = 'Genera el libro registro de bienes de inversión con amortizaciones acumuladas, valor neto y periodos de regularización de IVA.';
      el('bookExportSelectLabel').textContent = 'Ámbito del libro';
      const assetYears = [...new Set(data.filter(x => x.asset).map(x => Number(x.date.slice(0, 4))).filter(Boolean))].sort((a, b) => b - a);
      el('bookExportSelect').innerHTML = [
        opt('all', 'Todos los bienes registrados (plurianual)'),
        opt('active', 'Solo bienes activos (sin baja)'),
        ...assetYears.map(n => opt(String(n), `Adquiridos en ${n}`)),
      ].join('');
      el('bookExportSelect').value = 'all';
    }
    updateBookExportInfo();
    el('bookExportDialog').showModal();
  }

  async function runBookExport(format) {
    const btn = el(format === 'pdf' ? 'bookExportPdfBtn' : 'bookExportCsvBtn');
    const orig = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'Preparando…';
    try {
      const sel = val('bookExportSelect');
      if (bookExportKind === 'expenses') {
        const y = Number(sel);
        const yearRows = data.filter(x => (x.fy ?? +x.date.slice(0, 4)) === y);
        if (!yearRows.length) return;
        await exportAnnualExpensesBook({
          format, year: y, rows: yearRows, clinic: clinicCfg,
          suppliers: state.suppliers || [], allActivities, commonGroups: configuredCommonGroups,
        });
        window.showGlobalToast(`Libro de Gastos ${y} descargado (${format.toUpperCase()})`);
      } else {
        const rowsA = getAssetBookRows(sel);
        if (!rowsA.length) return;
        const includedIds = new Set(rowsA.map(r => r.id));
        const bookIvaRegs = ivaRegs
          .map(r => {
            const linked = findAssetForIvaReg(r);
            return linked && includedIds.has(assetIdOf(linked))
              ? { ...r, assetDesc: linked.asset.assetDesc }
              : null;
          })
          .filter(Boolean);
        const lbl = el('bookExportSelect').selectedOptions[0]?.textContent || 'Registro plurianual';
        await exportAssetsBook({ format, scopeLabel: lbl, rows: rowsA, ivaRegularizations: bookIvaRegs, clinic: clinicCfg, suppliers: state.suppliers || [] });
        window.showGlobalToast(`Libro de Bienes de Inversión descargado (${format.toUpperCase()})`);
      }
      el('bookExportDialog').close();
    } catch (e) {
      console.error(e);
      alert('No se pudo generar el libro. Comprueba la conexión e inténtalo de nuevo.');
    } finally {
      btn.innerHTML = orig;
      updateBookExportInfo();
    }
  }

  el('annualBookBtn').onclick = () => openBookExportDialog('expenses');
  el('assetsBookBtn').onclick = () => openBookExportDialog('assets');
  el('bookExportSelect').onchange = updateBookExportInfo;
  el('bookExportPdfBtn').onclick = () => runBookExport('pdf');
  el('bookExportCsvBtn').onclick = () => runBookExport('csv');
  el('zip').onclick=()=>download(true);el('excel').onclick=()=>download(false);
  filter();
}
