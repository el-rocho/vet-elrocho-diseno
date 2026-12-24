import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderHead,
  renderSidebar,
  renderHeader,
  renderCheckoutModalHtml,
  renderPreviewModalHtml,
  renderCoreRuntimeJs,
} from "./common_v2.mjs";
import { consultationBilling } from "./consultation_billing.mjs";
import { consultationPdf } from "./consultation_pdf.mjs";
import { exportBillingExcel } from "./billing_export.mjs";
import { buildModel347Data, exportModel347 } from "./model347_export.mjs";
import { exportIncomeBook } from "./income_book_export.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(__dirname, "../../prototype");

function writeScreen(relPath, html) {
  const full = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
  console.log("Generated:", relPath, Buffer.byteLength(html, "utf8"), "bytes");
}

const searchBoxHtml = (id, hitsId, label, placeholder, icon) => `<div class="relative min-w-0">
  <span class="material-symbols-outlined absolute left-2 top-2 text-light-outline pointer-events-none" aria-hidden="true">${icon}</span>
  <input type="search" id="${id}" aria-label="${label}" placeholder="${placeholder}" role="combobox" autocomplete="off" aria-autocomplete="list" aria-expanded="false" aria-controls="${hitsId}">
  <div hidden id="${hitsId}" class="hits absolute z-30 bg-white border border-light-outline-variant rounded shadow-lg" role="listbox" aria-label="${label}"></div>
</div>`;

const facturacionHtml = `${renderHead("Facturación")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <style>
      #facturacion-app { container-type: inline-size; font-size: 14px; --rule: #dae2ec; --blue: #174e88; --pale: #edf5ff; }
      #facturacion-app [hidden], dialog [hidden] { display: none !important; }
      #facturacion-app .box { border: 1px solid var(--rule); background: white; border-radius: 9px; }
      #facturacion-app .material-symbols-outlined, dialog .material-symbols-outlined { font-size: 19px; vertical-align: middle; }
      #facturacion-app button, dialog button { transition: background .12s, border-color .12s; }
      #facturacion-app button:disabled, dialog button:disabled { opacity: .45; cursor: default; }
      #facturacion-app :focus-visible, dialog :focus-visible { outline: 2px solid #337dc5; outline-offset: 2px; }
      #facturacion-app .btn, dialog .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid #ccd9e7; padding: 0 12px; min-height: 34px; background: white; color: #174e88; border-radius: 6px; font-size: 13px; font-weight: 600; white-space: nowrap; }
      #facturacion-app .btn:hover:enabled, dialog .btn:hover:enabled { background: #edf5ff; border-color: #6292c6; }
      #facturacion-app .btn.primary, dialog .btn.primary { color: white; background: #164f8c; border-color: #164f8c; }
      #facturacion-app .btn.primary:hover:enabled, dialog .btn.primary:hover:enabled { color: white; background: #103e6f; }
      #facturacion-app .btn.danger, dialog .btn.danger { color: #b91c1c; border-color: #f3c6c6; background: white; }
      #facturacion-app .btn.danger:hover:enabled, dialog .btn.danger:hover:enabled { background: #fef2f2; border-color: #dc2626; }
      .summary-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
      .summary-grid button { padding: 10px 14px; text-align: left; display: grid; gap: 4px; grid-template-columns: 1fr auto; align-items: baseline; color: #495f75; }
      .summary-grid button:hover, .summary-grid button[aria-pressed="true"] { border-color: #5087bb; background: #f1f7ff; }
      .summary-grid button[aria-pressed="true"] { box-shadow: inset 0 0 0 1px #5087bb; }
      .summary-grid strong { font-size: 22px; line-height: 1.15; color: #183852; }
      .summary-grid span:first-child { grid-column: span 2; font-size: 13px; font-weight: 600; }
      .summary-grid small { font-size: 13px; font-variant-numeric: tabular-nums; }
      .summary-grid .amt-warn { color: #9a5400; font-weight: 600; }
      .filters-box :is(input, select) { border: 1px solid #cbd6e3; background: white; border-radius: 6px; height: 36px; font-size: 13px; padding: 0 9px; min-width: 0; max-width: 100%; }
      .filters-box input[type="search"] { width: 100%; padding-left: 34px; }
      .filters-box label { font-size: 13px; display: flex; align-items: center; gap: 6px; }
      .filters-box [data-range], .filters-box [data-activity] { font-size: 12.5px; color: var(--blue); padding: 5px 9px; border-radius: 5px; display: inline-flex; align-items: center; gap: 4px; font-weight: 500; }
      .filters-box [data-range]:hover, .filters-box [data-range][aria-pressed="true"],
      .filters-box [data-activity]:hover, .filters-box [data-activity][aria-pressed="true"] { background: #dfedff; font-weight: 600; }
      .filters-box [data-activity] { border: 1px solid #d5e1ee; background: #f8fbff; }
      .filters-box [data-activity][aria-pressed="true"] { border-color: #5087bb; background: #dfedff; }
      .filter-grid-inv { display: grid; grid-template-columns: 1.15fr 1fr 1.35fr minmax(145px, 0.95fr) minmax(135px, 0.9fr); gap: 8px; }
      .filter-grid-qt { display: grid; grid-template-columns: 1.15fr 1fr 1.4fr minmax(145px, 0.95fr); gap: 8px; }
      .filters-box .hits { width: max(100%, 260px); max-width: 85vw; top: 40px; max-height: 270px; overflow: auto; padding: 4px; }
      .hits button { display: block; width: 100%; padding: 7px 10px; text-align: left; border-radius: 4px; overflow-wrap: anywhere; }
      .hits button:hover, .hits button[aria-selected="true"] { background: var(--pale); }
      #facturacion-app small { display: block; font-size: 12px; color: #53677c; }
      #facturacion-app input[type="checkbox"], dialog input[type="checkbox"] { width: 16px; height: 16px; accent-color: #164f8c; cursor: pointer; }
      .inv-grid-row { display: grid; grid-template-columns: 18px 136px 92px minmax(0, 1.45fr) minmax(0, 1.05fr) 94px 102px 124px; gap: 10px; padding: 10px 14px; align-items: center; border-top: 1px solid var(--rule); font-size: 13px; }
      .qt-grid-row { display: grid; grid-template-columns: 120px 108px minmax(0, 1.15fr) minmax(0, 1.4fr) 94px 102px 124px; gap: 10px; padding: 10px 14px; align-items: center; border-top: 1px solid var(--rule); font-size: 13px; }
      .inv-grid-row > *, .qt-grid-row > * { min-width: 0; overflow-wrap: anywhere; }
      .inv-grid-row.clickable, .qt-grid-row.clickable { cursor: pointer; }
      .inv-grid-row:has(input:checked) { background: #f0f7ff; }
      .inv-grid-row .price, .qt-grid-row .price { font-variant-numeric: tabular-nums; text-align: right; font-weight: 600; }
      #facturacion-app .actions button { width: 34px; min-height: 34px; padding: 0; }
      .act-pill { display: inline-flex; align-items: center; gap: 3px; font-size: 11px; font-weight: 600; padding: 1px 6px; border-radius: 4px; }
      .act-vet { background: #e8f1fb; color: #164f8c; }
      .act-shop { background: #eaf7f0; color: #146342; }
      .act-grooming { background: #f4ecff; color: #5b3391; }
      .monthly-pill { color: var(--blue); font-size: 11px; background: #e6f1ff; display: inline-flex; align-items: center; gap: 3px; padding: 1px 5px; border-radius: 4px; margin-top: 2px; }
      .totals-strip { background: #f6f9fc; border-top: 1px solid var(--rule); padding: 9px 14px; font-size: 12.5px; font-variant-numeric: tabular-nums; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
      /* Dialogs & Slide-over Drawer (Modern Web Guidance) */
      dialog:modal { overscroll-behavior: contain; }
      dialog::backdrop { background: rgba(18, 38, 63, 0.42); overflow: hidden; overscroll-behavior: contain; }
      dialog.cd { margin: auto; padding: 22px; background: white; border-radius: 12px; color: #203449; width: min(560px, 94vw); max-height: 92dvh; overflow: auto; box-shadow: 0 18px 70px rgba(17, 38, 70, 0.25); border: 1px solid #d7e2ee; }
      dialog.cd.wide { width: min(760px, 95vw); }
      dialog.cd.recap-modal[open] { display: flex; flex-direction: column; overflow: hidden; max-height: 90dvh; }
      #recap-candidates-list { flex: 1 1 auto; min-height: 240px; max-height: 46dvh; overflow-y: auto; }
      dialog.drawer { margin: 0 0 0 auto; padding: 0; height: 100dvh; max-height: 100dvh; width: min(560px, 96vw); border: 0; border-left: 1px solid #d4dfec; background: white; color: #1b2d40; box-shadow: -12px 0 48px rgba(15, 34, 58, 0.22); }
      dialog.drawer[open] { display: flex; flex-direction: column; }
      #pdf-dialog { width: min(980px, 94vw); padding: 14px; }
      #pdf-dialog iframe { margin-top: 12px; width: 100%; height: 75vh; background: #f1f4f8; border: 1px solid #dae2ec; border-radius: 6px; }
      @container (max-width: 1060px) {
        .filter-grid-inv { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .filter-grid-qt { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @container (max-width: 900px) {
        .summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #facturacion-app .grid-head { display: none; }
        .inv-grid-row { grid-template-columns: 18px 1.2fr 1fr 90px 110px; gap: 6px 10px; }
        .qt-grid-row { grid-template-columns: 1.2fr 1fr 90px 110px; gap: 6px 10px; }
      }
    </style>

    <div class="min-h-screen flex">
${renderSidebar("facturacion")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <section id="facturacion-app" class="max-w-[1600px] mx-auto space-y-3">
            <!-- Pestañas superiores unificadas + acciones globales -->
            <div class="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant">
              <div role="tablist" aria-label="Secciones de facturación" class="flex items-center gap-gutter-lg">
                <button type="button" role="tab" data-section="facturacion" aria-selected="true" class="section-tab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary font-headline text-title-md inline-flex items-center gap-2 transition-colors">
                  <span class="material-symbols-outlined text-[18px]">receipt_long</span>
                  <span>Facturación</span>
                  <span id="tab-count-facturacion" class="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm font-mono">0</span>
                </button>
                <button type="button" role="tab" data-section="presupuestos" aria-selected="false" class="section-tab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-2 transition-colors">
                  <span class="material-symbols-outlined text-[18px]">request_quote</span>
                  <span>Presupuestos</span>
                  <span id="tab-count-presupuestos" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono">0</span>
                </button>
              </div>

              <div id="billing-top-actions" class="flex flex-wrap items-center gap-2 pb-2">
                <button type="button" id="open-recap-btn" class="btn">
                  <span class="material-symbols-outlined">calendar_month</span>
                  <span>Recapitulativa mensual</span>
                  <span id="recap-pending-badge" hidden class="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-mono text-[11px]">0</span>
                </button>
                <button type="button" id="income-book-pdf-btn" class="btn" title="Descargar Libro de Ingresos anual en PDF o CSV según la configuración de facturación">
                  <span class="material-symbols-outlined">menu_book</span>
                  <span>Libro de Ingresos</span>
                </button>
                <button type="button" id="open-347-btn" class="btn" title="Informe Modelo 347 de ingresos (Clave B · clientes > 3.005,06 €)">
                  <span class="material-symbols-outlined">summarize</span>
                  <span>Modelo 347</span>
                </button>
                <button type="button" id="export-excel-btn" class="btn" disabled title="Selecciona uno o más documentos para exportar a Excel">
                  <span class="material-symbols-outlined">download</span>
                  <span>Exportar Excel</span>
                </button>
              </div>

              <div id="quotes-top-actions" hidden class="flex flex-wrap items-center gap-2 pb-2">
                <button type="button" id="new-quote-btn" class="btn primary">
                  <span class="material-symbols-outlined">note_add</span>
                  <span>Nuevo presupuesto</span>
                </button>
              </div>
            </div>

            <!-- ================= PESTAÑA 1: FACTURACIÓN ================= -->
            <div id="tab-panel-facturacion" class="space-y-3">
              <div id="billing-summary" class="summary-grid" aria-label="Resumen de facturación"></div>

              <section id="billing-filters" class="box filters-box p-3 space-y-2" aria-label="Filtros de facturación">
                <div class="flex gap-2 flex-wrap items-center">
                  <label>Desde <input id="bill-date-from" type="date"></label>
                  <label>Hasta <input id="bill-date-to" type="date"></label>
                  <div class="flex flex-wrap gap-1" role="group" aria-label="Rangos rápidos">
                    <button type="button" data-range="today">Hoy</button>
                    <button type="button" data-range="yesterday">Ayer</button>
                    <button type="button" data-range="week">Esta semana</button>
                    <button type="button" data-range="month">Este mes</button>
                    <button type="button" data-range="quarter">Trimestre</button>
                    <button type="button" data-range="year">Este año</button>
                  </div>
                  <div id="bill-activity-pills" class="flex flex-wrap gap-1 items-center border-l border-light-outline-variant pl-2" role="group" aria-label="Filtrar por actividad económica"></div>
                  <button type="button" id="billing-reset" class="ml-auto text-light-primary font-medium text-label-md hover:underline">Limpiar filtros</button>
                </div>

                <div class="filter-grid-inv">
                  ${searchBoxHtml("bill-client-filter", "bill-client-hits", "Buscar cliente pagador", "Cliente, teléfono o NIF", "person_search")}
                  ${searchBoxHtml("bill-pet-filter", "bill-pet-hits", "Buscar mascota", "Mascota", "pets")}
                  <div class="relative min-w-0">
                    <span class="material-symbols-outlined absolute left-2 top-2 text-light-outline pointer-events-none" aria-hidden="true">search</span>
                    <input id="invoice-search-input" type="search" aria-label="Buscar documento o concepto" placeholder="Nº factura, concepto, origen…">
                  </div>
                  <select id="invoice-status-filter" aria-label="Tipo de documento">
                    <option value="all">Todos los documentos</option>
                    <option value="drafts">Borrador</option>
                    <option value="numbered">Factura (todas)</option>
                    <option value="Ordinaria">Ordinaria</option>
                    <option value="Simplificada">Simplificada</option>
                    <option value="Recapitulativa">Recapitulativa</option>
                    <option value="Rectificativa">Rectificativa</option>
                    <option value="cancelled">Factura anulada</option>
                  </select>
                  <select id="invoice-payment-filter" aria-label="Estado del cobro">
                    <option value="all">Todos los cobros</option>
                    <option value="unpaid">Sin cobrar</option>
                    <option value="partial">Cobro parcial</option>
                    <option value="paid">Cobro completo</option>
                  </select>
                </div>
                <p id="bill-filter-note" class="text-amber-800 text-sm" role="status" hidden>La fecha inicial es posterior a la fecha final.</p>
              </section>

              <section class="box overflow-hidden" aria-label="Listado de documentos de facturación">
                <div class="px-3 py-2 flex flex-wrap items-center gap-3 text-label-md">
                  <label class="flex items-center gap-2 cursor-pointer"><input id="bill-select-all" type="checkbox"><span id="bill-select-label">Seleccionar todo (0)</span></label>
                  <span id="invoices-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono">0 documentos</span>
                  <div id="bill-batch" hidden class="flex flex-wrap items-center gap-2 ml-auto">
                    <span id="bill-selected-count" aria-live="polite" class="font-medium text-light-on-surface"></span>
                    <button type="button" class="btn primary" id="bill-batch-issue">Emitir (0)</button>
                    <button type="button" class="btn" id="bill-batch-download">Descargar PDF (0)</button>
                    <button type="button" class="btn" id="bill-batch-excel">Excel (0)</button>
                    <button type="button" id="bill-clear-selection" class="text-light-primary hover:underline text-label-md">Deseleccionar</button>
                  </div>
                </div>
                <div id="billing-notice" role="status" hidden class="bg-blue-50 text-blue-900 px-4 py-2 text-sm border-t border-light-outline-variant"></div>

                <div class="inv-grid-row grid-head bg-light-surface-container-low text-light-outline font-medium">
                  <span></span>
                  <span>Documento</span>
                  <span>Fecha</span>
                  <span>Ref. Actividad y origen</span>
                  <span>Cliente pagador</span>
                  <span class="text-right">Total</span>
                  <span>Cobro</span>
                  <span class="text-right">Acciones</span>
                </div>
                <div id="invoices-list"></div>
                <div id="invoices-empty" hidden class="border-t py-8 text-center">
                  <strong>No hay documentos con estos filtros</strong>
                  <small>Prueba otras fechas, actividades o limpia los filtros.</small>
                </div>
                <div id="billing-totals-strip" class="totals-strip"></div>
                <footer class="px-4 py-2 flex gap-2 flex-wrap justify-between items-center border-t text-label-md text-light-outline">
                  <span id="bill-pagination-count">Mostrando 0 de 0</span>
                  <div class="flex items-center gap-2">
                    <button type="button" class="btn" id="bill-prev">Anterior</button>
                    <span id="bill-page" class="font-mono">1 / 1</span>
                    <button type="button" class="btn" id="bill-next">Siguiente</button>
                  </div>
                </footer>
              </section>
            </div>

            <!-- ================= PESTAÑA 2: PRESUPUESTOS ================= -->
            <div id="tab-panel-presupuestos" hidden class="space-y-3">
              <div id="quotes-summary" class="summary-grid" aria-label="Resumen de presupuestos"></div>

              <section id="quotes-filters" class="box filters-box p-3 space-y-2" aria-label="Filtros de presupuestos">
                <div class="flex gap-2 flex-wrap items-center">
                  <label>Desde <input id="qt-date-from" type="date"></label>
                  <label>Hasta <input id="qt-date-to" type="date"></label>
                  <span id="quotes-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono">0 presupuestos</span>
                  <button type="button" id="qt-reset" class="ml-auto text-light-primary font-medium text-label-md hover:underline">Limpiar filtros</button>
                </div>
                <div class="filter-grid-qt">
                  ${searchBoxHtml("qt-client-filter", "qt-client-hits", "Buscar cliente de presupuesto", "Cliente, teléfono o NIF", "person_search")}
                  ${searchBoxHtml("qt-pet-filter", "qt-pet-hits", "Buscar mascota en presupuestos", "Mascota", "pets")}
                  <div class="relative min-w-0">
                    <span class="material-symbols-outlined absolute left-2 top-2 text-light-outline pointer-events-none" aria-hidden="true">search</span>
                    <input id="qt-search-input" type="search" aria-label="Buscar presupuesto" placeholder="Nº presupuesto, concepto, notas…">
                  </div>
                  <select id="qt-status-filter" aria-label="Estado del presupuesto">
                    <option value="all">Todos los estados</option>
                    <option value="Borrador">Borrador</option>
                    <option value="Enviado">Enviado</option>
                    <option value="Aceptado">Aceptado</option>
                    <option value="Rechazado">Rechazado</option>
                    <option value="Caducado">Caducado</option>
                  </select>
                </div>
              </section>

              <section class="box overflow-hidden" aria-label="Listado de presupuestos">
                <div class="qt-grid-row grid-head bg-light-surface-container-low text-light-outline font-medium">
                  <span>Presupuesto</span>
                  <span>Validez</span>
                  <span>Cliente</span>
                  <span>Paciente y conceptos</span>
                  <span class="text-right">Total</span>
                  <span>Estado</span>
                  <span class="text-right">Acciones</span>
                </div>
                <div id="quotes-list"></div>
                <div id="quotes-empty" hidden class="border-t py-8 text-center">
                  <strong>No hay presupuestos con estos filtros</strong>
                  <small>Crea un presupuesto nuevo o limpia los filtros activos.</small>
                </div>
                <footer class="px-4 py-2 flex gap-2 flex-wrap justify-between items-center border-t text-label-md text-light-outline">
                  <span id="qt-pagination-count">Mostrando 0 de 0</span>
                  <div class="flex items-center gap-2">
                    <button type="button" class="btn" id="qt-prev">Anterior</button>
                    <span id="qt-page" class="font-mono">1 / 1</span>
                    <button type="button" class="btn" id="qt-next">Siguiente</button>
                  </div>
                </footer>
              </section>
            </div>
          </section>
        </main>
      </div>
    </div>

    <!-- Drawer lateral de detalle de Factura / Borrador -->
    <dialog id="doc-drawer" class="drawer" closedby="any" aria-labelledby="doc-drawer-title">
      <div class="px-5 py-4 border-b border-light-outline-variant flex items-start justify-between gap-3 shrink-0 bg-light-surface-container-low/50">
        <div class="min-w-0">
          <div id="doc-drawer-badges" class="flex flex-wrap items-center gap-1.5 mb-1"></div>
          <h1 id="doc-drawer-title" class="font-headline text-headline-md text-light-on-surface truncate">Detalle</h1>
          <p id="doc-drawer-subtitle" class="text-label-sm text-light-outline mt-0.5"></p>
        </div>
        <button type="button" id="close-doc-drawer" aria-label="Cerrar detalle" class="w-8 h-8 rounded border border-light-outline-variant bg-white flex items-center justify-center hover:bg-light-surface-container-low shrink-0">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <div id="doc-drawer-body" class="flex-1 overflow-y-auto p-5 space-y-4"></div>
      <div id="doc-drawer-footer" class="px-5 py-3 border-t border-light-outline-variant bg-light-surface-container-low/50 shrink-0 space-y-2"></div>
    </dialog>

    <!-- Drawer lateral de Presupuesto (detalle + editor con catálogo de Servicios y Productos) -->
    <dialog id="quote-drawer" class="drawer" closedby="any" aria-labelledby="quote-drawer-title">
      <div class="px-5 py-4 border-b border-light-outline-variant flex items-start justify-between gap-3 shrink-0 bg-light-surface-container-low/50">
        <div class="min-w-0">
          <div id="quote-drawer-badges" class="flex flex-wrap items-center gap-1.5 mb-1"></div>
          <h1 id="quote-drawer-title" class="font-headline text-headline-md text-light-on-surface truncate">Presupuesto</h1>
          <p id="quote-drawer-subtitle" class="text-label-sm text-light-outline mt-0.5"></p>
        </div>
        <button type="button" id="close-quote-drawer" aria-label="Cerrar presupuesto" class="w-8 h-8 rounded border border-light-outline-variant bg-white flex items-center justify-center hover:bg-light-surface-container-low shrink-0">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <div id="quote-drawer-body" class="flex-1 overflow-y-auto p-5 space-y-4"></div>
      <div id="quote-drawer-footer" class="px-5 py-3 border-t border-light-outline-variant bg-light-surface-container-low/50 shrink-0 space-y-2"></div>
    </dialog>

    <!-- Modal: Emitir factura rectificativa -->
    <dialog id="rectify-dialog" class="cd wide" closedby="any" aria-labelledby="rectify-title">
      <div class="flex items-start justify-between gap-3 pb-3 border-b border-light-outline-variant">
        <div>
          <h1 id="rectify-title" class="font-headline text-headline-md text-light-on-surface">Emitir factura rectificativa</h1>
          <p id="rectify-subtitle" class="text-body-sm text-light-outline mt-0.5"></p>
        </div>
        <button type="button" id="close-rectify-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <form id="rectify-form" class="mt-4 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label class="flex items-start gap-2.5 p-3 rounded border border-light-outline-variant cursor-pointer has-[:checked]:border-light-primary has-[:checked]:bg-light-secondary-container/25">
            <input type="radio" name="rect-mode" value="full" checked class="mt-0.5 text-light-primary">
            <span>
              <strong class="block text-body-sm text-light-on-surface">Abono total (anulación contable)</strong>
              <span class="block text-label-sm text-light-outline">Genera rectificativa negativa por el importe completo de la factura original.</span>
            </span>
          </label>
          <label class="flex items-start gap-2.5 p-3 rounded border border-light-outline-variant cursor-pointer has-[:checked]:border-light-primary has-[:checked]:bg-light-secondary-container/25">
            <input type="radio" name="rect-mode" value="partial" class="mt-0.5 text-light-primary">
            <span>
              <strong class="block text-body-sm text-light-on-surface">Rectificativa por diferencia / parcial</strong>
              <span class="block text-label-sm text-light-outline">Ajusta importes concretos (negativos o positivos) o devuelve líneas parciales.</span>
            </span>
          </label>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="rect-reason-type" class="block text-label-md mb-1">Motivo de rectificación *</label>
            <select id="rect-reason-type" required class="w-full h-9 px-2.5 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
              <option value="Error en importe o tarifa aplicada">Error en importe o tarifa aplicada</option>
              <option value="Devolución de producto o servicio">Devolución de producto o servicio</option>
              <option value="Error en datos fiscales del cliente">Error en datos fiscales del cliente</option>
              <option value="Cancelación de servicio facturado">Cancelación de servicio facturado</option>
              <option value="Descuento o convenio aplicado con posterioridad">Descuento o convenio aplicado con posterioridad</option>
              <option value="Otro motivo">Otro motivo</option>
            </select>
          </div>
          <div>
            <label for="rect-reason-note" class="block text-label-md mb-1">Detalle / observación</label>
            <input id="rect-reason-note" type="text" placeholder="Ej. Ajuste tarifa protectora, devolución saco..." class="w-full h-9 px-2.5 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
          </div>
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-label-lg text-light-on-surface">Líneas de la rectificativa</span>
            <button type="button" id="rect-add-line" hidden class="btn"><span class="material-symbols-outlined">add</span>Añadir línea</button>
          </div>
          <div id="rect-lines" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden"></div>
        </div>

        <div class="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-wrap items-center justify-between gap-2 text-body-sm">
          <div>
            <span class="text-label-sm text-light-outline block">Serie prevista (según Configuración → Clínica)</span>
            <strong id="rect-series-preview" class="font-mono text-light-primary"></strong>
          </div>
          <div class="text-right">
            <span class="text-label-sm text-light-outline block">Total factura rectificativa</span>
            <strong id="rect-total-preview" class="font-mono text-headline-md text-light-on-surface">0,00 €</strong>
          </div>
        </div>
        <p id="rect-error" hidden class="text-label-md text-status-urgent-fg" role="alert"></p>

        <div class="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
          <button type="button" id="cancel-rectify-btn" class="btn" autofocus>Cancelar</button>
          <button type="submit" class="btn primary"><span class="material-symbols-outlined">receipt_long</span>Emitir rectificativa</button>
        </div>
      </form>
    </dialog>

    <!-- Modal: Asistente de Facturación Recapitulativa Mensual -->
    <dialog id="recap-dialog" class="cd wide recap-modal" closedby="any" aria-labelledby="recap-title">
      <div class="flex items-start justify-between gap-3 pb-3 border-b border-light-outline-variant shrink-0">
        <div>
          <h1 id="recap-title" class="font-headline text-headline-md text-light-on-surface">Facturación recapitulativa mensual</h1>
          <p class="text-body-sm text-light-outline mt-0.5">Agrupa borradores emitibles del mismo cliente y mes en una única factura recapitulativa.</p>
        </div>
        <button type="button" id="close-recap-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low shrink-0">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <div class="mt-4 flex-1 min-h-0 flex flex-col gap-3.5">
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 shrink-0">
          <div class="sm:col-span-5">
            <label for="recap-client" class="block text-label-md mb-1">Cliente con recapitulativa mensual</label>
            <select id="recap-client" class="w-full h-9 px-2.5 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
          </div>
          <div class="sm:col-span-2">
            <label for="recap-year" class="block text-label-md mb-1">Año</label>
            <select id="recap-year" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm font-mono"></select>
          </div>
          <div class="sm:col-span-2">
            <label for="recap-month" class="block text-label-md mb-1">Mes</label>
            <select id="recap-month" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
          </div>
          <div class="sm:col-span-3">
            <label for="recap-activity" class="block text-label-md mb-1">Actividad económica</label>
            <select id="recap-activity" class="w-full h-9 px-2.5 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
          </div>
        </div>

        <div id="recap-existing-alert" hidden class="p-3 rounded border text-body-sm space-y-2.5 shrink-0"></div>

        <div class="flex-1 min-h-0 flex flex-col gap-1.5">
          <div class="flex items-center justify-between text-label-md shrink-0">
            <span class="font-semibold text-light-on-surface">Borradores elegibles (<span id="recap-candidates-count">0</span>)</span>
            <label class="inline-flex items-center gap-1.5 cursor-pointer text-label-sm"><input type="checkbox" id="recap-check-all" checked>Seleccionar todos</label>
          </div>
          <div id="recap-candidates-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded bg-white"></div>
        </div>

        <div class="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-wrap items-center justify-between gap-2 text-body-sm shrink-0">
          <div>
            <span class="text-label-sm text-light-outline block">Serie recapitulativa prevista</span>
            <strong id="recap-series-preview" class="font-mono text-light-primary"></strong>
          </div>
          <div class="text-right">
            <span id="recap-paid-preview" class="text-label-sm text-light-outline block"></span>
            <strong id="recap-total-preview" class="font-mono text-headline-md text-light-on-surface">0,00 €</strong>
          </div>
        </div>
        <p id="recap-note" class="text-label-sm text-light-outline shrink-0"></p>

        <div class="flex justify-end gap-2 pt-2 border-t border-light-outline-variant shrink-0">
          <button type="button" id="cancel-recap-btn" class="btn" autofocus>Cancelar</button>
          <button type="button" id="confirm-recap-btn" class="btn primary"><span class="material-symbols-outlined">receipt_long</span>Emitir factura recapitulativa</button>
        </div>
      </div>
    </dialog>

    <!-- Modal: Aviso de facturación recapitulativa mensual al emitir individual/lote -->
    <dialog id="monthly-dialog" class="cd" closedby="any" aria-labelledby="monthly-title">
      <h1 id="monthly-title" class="font-headline text-headline-md text-light-on-surface">Facturación recapitulativa mensual</h1>
      <p class="mt-3 text-body-sm">Estos clientes tienen configurada la facturación mensual:</p>
      <ul id="monthly-list" class="my-3 p-3 rounded bg-blue-50 text-body-sm max-h-44 overflow-auto space-y-1"></ul>
      <p class="text-body-sm">Si continúas, se emitirá una factura individual por cada borrador y estos trabajos quedarán fuera de la próxima recapitulativa.</p>
      <label class="flex items-center gap-2 my-4 text-body-sm cursor-pointer"><input type="checkbox" id="remember-monthly"><span id="remember-label"></span></label>
      <div class="flex flex-wrap justify-end gap-2">
        <button type="button" class="btn" id="cancel-monthly" autofocus>Cancelar</button>
        <button type="button" class="btn" id="exclude-monthly">Solo ordinarias</button>
        <button type="button" class="btn primary" id="issue-monthly">Facturar individualmente</button>
      </div>
    </dialog>

    <!-- Modal: Confirmación destructiva (Anular factura / Eliminar borrador o presupuesto) -->
    <dialog id="confirm-dialog" class="cd" style="max-width:440px" closedby="any" aria-labelledby="confirm-title">
      <h1 id="confirm-title" class="font-headline text-headline-md text-light-on-surface">Confirmar acción</h1>
      <p id="confirm-message" class="my-3 text-body-sm text-light-on-surface-variant"></p>
      <div class="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
        <button type="button" id="confirm-cancel-btn" class="btn" autofocus>Cancelar</button>
        <button type="button" id="confirm-accept-btn" class="btn danger">Confirmar</button>
      </div>
    </dialog>

    <!-- Modal: Informe Modelo 347 (Ingresos · Clave B) -->
    <dialog id="m347-dialog" class="cd" style="width:min(96vw,1080px)" closedby="any" aria-labelledby="m347-title">
      <div class="flex items-start justify-between gap-3 mb-3">
        <div>
          <h1 id="m347-title" class="font-headline text-headline-md text-light-on-surface">Informe Modelo 347 · Ingresos (Clave B)</h1>
          <p class="text-label-sm text-light-outline mt-0.5">Clientes con facturación anual superior a 3.005,06 € (IVA incluido), desglose trimestral y control de cobros en efectivo (&gt; 6.000 €).</p>
        </div>
        <button type="button" id="close-347-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div class="flex flex-wrap items-center gap-4 p-3 rounded bg-light-surface-container-low border border-light-outline-variant mb-3 text-body-sm">
        <label class="flex items-center gap-2 font-medium">Ejercicio <select id="m347-year" class="h-8 px-2 rounded border border-light-outline-variant bg-white font-mono"></select></label>
        <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" id="m347-excl-ret" checked><span>Excluir facturas con retención IRPF (Mod. 190)</span></label>
        <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" id="m347-all"><span>Mostrar también clientes &le; 3.005,06 €</span></label>
      </div>
      <div id="m347-summary" class="grid sm:grid-cols-3 gap-3 mb-3"></div>
      <div class="border border-light-outline-variant rounded overflow-auto mb-4" style="max-height:44dvh">
        <table class="w-full text-left border-collapse text-[13px]" style="font-variant-numeric:tabular-nums">
          <thead class="bg-light-surface-container-low text-light-outline text-[12px] sticky top-0">
            <tr>
              <th class="py-2 px-2.5">NIF / CIF</th>
              <th class="py-2 px-2.5">Cliente / Razón social</th>
              <th class="py-2 px-2.5">Prov.</th>
              <th class="py-2 px-2.5">Clave</th>
              <th class="py-2 px-2.5 text-right">Fact.</th>
              <th class="py-2 px-2.5 text-right">1T</th>
              <th class="py-2 px-2.5 text-right">2T</th>
              <th class="py-2 px-2.5 text-right">3T</th>
              <th class="py-2 px-2.5 text-right">4T</th>
              <th class="py-2 px-2.5 text-right">Total anual</th>
              <th class="py-2 px-2.5 text-right">Efectivo</th>
            </tr>
          </thead>
          <tbody id="m347-rows" class="divide-y divide-light-outline-variant"></tbody>
        </table>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
        <span class="text-label-sm text-light-outline">Incluye facturas emitidas vigentes (ordinarias, simplificadas, recapitulativas y rectificativas); excluye borradores y anuladas.</span>
        <div class="flex items-center gap-2">
          <button type="button" id="m347-pdf-btn" class="btn"><span class="material-symbols-outlined">picture_as_pdf</span>Descargar PDF</button>
          <button type="button" id="m347-csv-btn" class="btn primary"><span class="material-symbols-outlined">table_view</span>Descargar CSV</button>
        </div>
      </div>
    </dialog>

    <!-- Modal: Libro de Ingresos (PDF / CSV) -->
    <dialog id="income-book-dialog" class="cd" style="max-width:500px" closedby="any" aria-labelledby="income-book-title">
      <div class="flex items-start justify-between gap-3 mb-2">
        <h1 id="income-book-title" class="font-headline text-headline-md text-light-on-surface">Libro de Ingresos</h1>
        <button type="button" id="close-income-book-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined">close</span></button>
      </div>
      <p class="text-body-sm text-light-on-surface-variant mb-4">Genera el libro registro anual de ventas, ingresos y facturas expedidas según la configuración de facturación de la clínica.</p>
      <label class="block text-label-md text-light-on-surface mb-3">Ejercicio fiscal
        <select id="income-book-year" class="mt-1 w-full h-9 px-2.5 rounded border border-light-outline-variant bg-white font-mono text-body-sm"></select>
      </label>
      <div id="income-book-info" class="p-3 rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm mb-4"></div>
      <div class="grid sm:grid-cols-2 gap-3 mb-4">
        <button type="button" id="income-book-download-pdf" class="btn py-3 flex-col gap-1" style="height:auto"><span class="material-symbols-outlined" style="font-size:24px">picture_as_pdf</span><span>Descargar PDF</span><small class="font-normal">Documento A4 horizontal</small></button>
        <button type="button" id="income-book-download-csv" class="btn primary py-3 flex-col gap-1" style="height:auto"><span class="material-symbols-outlined" style="font-size:24px">table_view</span><span>Descargar CSV</span><small class="font-normal" style="color:rgba(255,255,255,.85)">Hoja de cálculo estándar (UTF-8 · ;)</small></button>
      </div>
      <div class="flex justify-end"><button type="button" id="cancel-income-book-btn" class="btn">Cerrar</button></div>
    </dialog>

    <!-- Modal: Vista previa y descarga de PDF real -->
    <dialog id="pdf-dialog" class="cd" closedby="any" aria-labelledby="pdf-title">
      <div class="flex items-center gap-2 flex-wrap">
        <h1 id="pdf-title" class="font-headline text-title-md mr-auto"></h1>
        <button type="button" class="btn primary" id="save-pdf"><span class="material-symbols-outlined">download</span>Descargar PDF</button>
        <button type="button" id="close-pdf" class="btn">Cerrar</button>
      </div>
      <iframe title="Vista PDF del documento"></iframe>
    </dialog>

${renderCheckoutModalHtml()}
${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

${consultationBilling.toString()}
${consultationPdf.toString()}
${exportBillingExcel.toString()}
${buildModel347Data.toString()}
${exportModel347.toString()}
${exportIncomeBook.toString()}

      // Fallback light-dismiss para navegadores sin HTMLDialogElement.closedBy (Safari)
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        const isOutside = (e, d) => {
          const r = d.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        document.querySelectorAll('dialog[closedby="any"]').forEach(d => {
          let downOut = false;
          d.addEventListener('pointerdown', e => { downOut = isOutside(e, d); });
          d.addEventListener('pointerup', e => { if (downOut && isOutside(e, d)) d.close(); });
        });
      }

      (function billingApp() {
        const $ = id => document.getElementById(id);
        const esc = escHtml;
        const baseBilling = consultationBilling();
        const notice = msg => { $('billing-notice').textContent = msg; $('billing-notice').hidden = !msg; };
        const showPdf = consultationPdf(baseBilling, notice);
        const norm = s => String(s ?? '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().trim();
        const terms = s => norm(s).split(/\\s+/).filter(Boolean);
        const matches = (text, words) => words.every(w => text.includes(w));
        const icon = name => '<span aria-hidden="true" class="material-symbols-outlined">' + name + '</span>';

        const ACT_META = {
          vet: { label: 'Veterinaria', icon: 'stethoscope', cls: 'act-vet' },
          shop: { label: 'Tienda', icon: 'shopping_bag', cls: 'act-shop' },
          grooming: { label: 'Peluquería', icon: 'content_cut', cls: 'act-grooming' },
        };

        const PAGE_SIZE = 12;
        let activeSection = urlParams.get('tab') === 'presupuestos' ? 'presupuestos' : 'facturacion';
        let billPage = 1, billCard = 'all', billRange = '', billActivity = 'all';
        const selectedIds = new Set();
        let indexedInvoices = [], filteredInvoices = [], visibleInvoices = [], invLookup = new Map();
        let activeDrawerInvId = null;

        let qtPage = 1, qtCard = 'all';
        let activeQuoteId = null;

        // --- Confirmación accesible reutilizable ---
        function askConfirm({ title, message, acceptLabel, onAccept }) {
          $('confirm-title').textContent = title;
          $('confirm-message').textContent = message;
          $('confirm-accept-btn').textContent = acceptLabel || 'Confirmar';
          const dlg = $('confirm-dialog');
          $('confirm-cancel-btn').onclick = () => dlg.close();
          $('confirm-accept-btn').onclick = () => { dlg.close(); onAccept(); };
          dlg.showModal();
        }

        // --- Buscador combobox reutilizable ---
        function createFinder(inputId, hitsId, getRecords, onChange) {
          const input = $(inputId), box = $(hitsId);
          let id = '', hits = [], active = -1, choices = new Map();
          function rebuild() {
            choices = new Map(getRecords().map(r => [r.id, { ...r, search: norm([r.name, r.detail, r.extra].join(' ')) }]));
          }
          rebuild();
          function close() { box.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; }
          function open() {
            close();
            const words = terms(input.value);
            if (!words.length || id) return;
            hits = [];
            for (const entry of choices.values()) {
              if (matches(entry.search, words)) hits.push(entry);
              if (hits.length === 8) break;
            }
            box.innerHTML = hits.map((h, i) => '<button type="button" role="option" id="' + hitsId + '-' + i + '" data-hit="' + i + '" tabindex="-1"><b>' + esc(h.name) + '</b><small>' + esc(h.detail) + '</small></button>').join('') || '<small class="p-2">Sin coincidencias</small>';
            box.hidden = false; input.setAttribute('aria-expanded', 'true');
          }
          function choose(i) { const h = hits[i]; if (!h) return; id = h.id; input.value = h.name; close(); onChange(); }
          input.oninput = () => { id = ''; open(); onChange(); };
          input.onfocus = open;
          input.onblur = close;
          input.onkeydown = e => {
            if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); close(); }
            if (e.key === 'Enter' && active >= 0) { e.preventDefault(); choose(active); }
            if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
            if (box.hidden) open();
            if (box.hidden || !hits.length) return;
            e.preventDefault();
            active = (active + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
            Array.from(box.children).forEach((el, i) => el.setAttribute('aria-selected', String(i === active)));
            input.setAttribute('aria-activedescendant', box.children[active].id);
            box.children[active].scrollIntoView({ block: 'nearest' });
          };
          box.onmousedown = e => e.preventDefault();
          box.onclick = e => { const el = e.target.closest('[data-hit]'); if (el) choose(Number(el.dataset.hit)); };
          return {
            rebuild,
            setById(targetId) {
              const entry = choices.get(targetId);
              if (!entry) return;
              id = entry.id; input.value = entry.name; close();
            },
            clear() { input.value = ''; id = ''; close(); },
            filter() {
              const words = terms(input.value);
              if (!words.length && !id) return () => true;
              return key => id ? key === id : matches(choices.get(key)?.search || '', words);
            },
          };
        }

        const getClientRecords = () => [getClientById('walkin'), ...state.clients].map(c => ({
          id: c.id,
          name: c.name,
          detail: [c.phone, c.dni].filter(Boolean).join(' · '),
          extra: [c.phone2, ...[c.phone, c.phone2, c.dni].map(s => String(s || '').replace(/\\W/g, ''))].join(' '),
        }));
        const getPetRecords = () => {
          const cmap = new Map(state.clients.map(c => [c.id, c]));
          return state.pets.map(p => ({
            id: p.id,
            name: p.name,
            detail: [p.species, cmap.get(p.clientId)?.name, p.chip].filter(Boolean).join(' · '),
          }));
        };

        const billClientFinder = createFinder('bill-client-filter', 'bill-client-hits', getClientRecords, () => { billPage = 1; selectedIds.clear(); renderBilling(); });
        const billPetFinder = createFinder('bill-pet-filter', 'bill-pet-hits', getPetRecords, () => { billPage = 1; selectedIds.clear(); renderBilling(); });
        const qtClientFinder = createFinder('qt-client-filter', 'qt-client-hits', getClientRecords, () => { qtPage = 1; renderQuotes(); });
        const qtPetFinder = createFinder('qt-pet-filter', 'qt-pet-hits', getPetRecords, () => { qtPage = 1; renderQuotes(); });

        // --- Indexación de documentos de Facturación ---
        function resolveOriginLink(inv, sources, shared) {
          if (inv.batchId) return { href: '../operacion-lote/OperacionLote.html?batchId=' + encodeURIComponent(inv.batchId) + '&from=facturacion', label: 'Abrir lote ' + inv.batchId, shortLabel: 'Lote · ' + inv.batchId };
          if (shared) {
            const hist = (state.batchHistory || []).find(b => b.invoiceId === inv.id || (Array.isArray(b.invoiceIds) && b.invoiceIds.includes(inv.id)));
            if (hist) return { href: '../operacion-lote/OperacionLote.html?batchId=' + encodeURIComponent(hist.id) + '&from=facturacion', label: 'Abrir lote ' + hist.id, shortLabel: 'Lote · ' + hist.id };
            const visitCount = sources.filter(s => state.visits.includes(s)).length;
            return { href: '../consultas/Consultas.html?draftId=' + encodeURIComponent(inv.id), label: visitCount ? ('Ver ' + visitCount + ' consultas en Consultas') : 'Ver en Consultas', shortLabel: visitCount ? ('Lote compartido (' + visitCount + ')') : 'Lote compartido' };
          }
          const src = sources[0];
          if (src) {
            if (state.sales.includes(src)) return { href: '../ventas/Ventas.html?saleId=' + encodeURIComponent(src.id), label: 'Abrir venta ' + src.id, shortLabel: 'Venta · ' + src.id };
            if ((state.groomings || []).includes(src)) return { href: '../peluqueria/Peluqueria.html?groomingId=' + encodeURIComponent(src.id), label: 'Abrir peluquería ' + src.id, shortLabel: 'Peluquería · ' + src.id };
            return { href: '../consulta-visita/ConsultaVisita.html?tab=billing&visitId=' + encodeURIComponent(src.id) + '&from=facturacion', label: 'Abrir consulta ' + src.id, shortLabel: 'Consulta · ' + src.id };
          }
          if (inv.visitId && state.visits.some(v => v.id === inv.visitId)) {
            return { href: '../consulta-visita/ConsultaVisita.html?tab=billing&visitId=' + encodeURIComponent(inv.visitId) + '&from=facturacion', label: 'Abrir consulta ' + inv.visitId, shortLabel: 'Consulta · ' + inv.visitId };
          }
          if (inv.saleId && state.sales.some(s => s.id === inv.saleId)) {
            return { href: '../ventas/Ventas.html?saleId=' + encodeURIComponent(inv.saleId), label: 'Abrir venta ' + inv.saleId, shortLabel: 'Venta · ' + inv.saleId };
          }
          if (inv.groomingId && (state.groomings || []).some(g => g.id === inv.groomingId)) {
            return { href: '../peluqueria/Peluqueria.html?groomingId=' + encodeURIComponent(inv.groomingId), label: 'Abrir peluquería ' + inv.groomingId, shortLabel: 'Peluquería · ' + inv.groomingId };
          }
          return null;
        }

        function rebuildInvoiceIndex() {
          const clients = new Map(state.clients.map(c => [c.id, c]));
          clients.set('walkin', getClientById('walkin'));
          const pets = new Map(state.pets.map(p => [p.id, p]));
          const rectMap = new Map();
          for (const inv of state.invoices) {
            if (inv.corrects) {
              if (!rectMap.has(inv.corrects)) rectMap.set(inv.corrects, []);
              rectMap.get(inv.corrects).push(inv);
            }
          }
          indexedInvoices = state.invoices.map(inv => {
            const payer = clients.get(inv.payerClientId) || getClientById(inv.payerClientId);
            const owner = clients.get(inv.ownerClientId || inv.payerClientId) || payer;
            const pet = inv.petId ? pets.get(inv.petId) : null;
            const actId = drafts.activityOf(inv, state);
            const actMeta = ACT_META[actId] || ACT_META.vet;
            const br = calcInvoiceBreakdown(inv.items || []);
            const paid = Number(inv.paidAmount) || 0;
            const pending = getInvoicePending(inv);
            const sources = drafts.sources(inv);
            const shared = inv.isDraft && drafts.shared(inv) && !inv.batchId;
            const independent = inv.isDraft && !sources.length && !shared && !inv.batchId && !paid;
            const canIssue = drafts.canIssue(inv);
            const openVisit = inv.isDraft && state.visits.some(v => v.invoiceId === inv.id && v.status !== 'Finalizada');
            const lockReason = !inv.isDraft ? '' : shared ? 'Lote compartido' : openVisit ? 'Consulta sin finalizar' : !canIssue ? 'Revisar conceptos' : '';
            const docKind = inv.isDraft ? 'drafts' : inv.status === 'Anulada' ? 'cancelled' : 'numbered';
            const docType = inv.isDraft ? 'Borrador' : inv.status === 'Anulada' ? 'Anulada' : (inv.documentType || 'Ordinaria');
            const docTypeLabel = inv.isDraft ? 'Borrador' : inv.status === 'Anulada' ? 'Factura anulada' : (inv.documentType || 'Ordinaria');
            const payKind = (docKind === 'cancelled' || br.total <= 0) ? 'none' : pending <= 0.005 ? 'paid' : paid > 0 ? 'partial' : 'unpaid';
            const payLabel = { unpaid: 'Sin cobrar', partial: 'Parcial', paid: 'Pagada', none: '—' }[payKind];
            const date = baseBilling.iso(inv.date);
            const opDate = baseBilling.iso(inv.operationDate || inv.date);
            const monthly = !!payer?.monthlyRecapBilling;
            const originLink = resolveOriginLink(inv, sources, shared);
            const rectifications = rectMap.get(inv.id) || [];
            const search = norm([
              inv.id, inv.date, inv.origin, inv.documentType, docTypeLabel, actMeta.label,
              inv.petLabel, pet?.name, owner?.name, payer?.name, payer?.dni, inv.method,
              inv.corrects, inv.rectificationReason, inv.exampleSet === 'billing-v1' ? 'demo' : '',
              ...(inv.items || []).map(i => i.desc || i.name),
            ].join(' '));
            return {
              inv, payer, owner, pet, actId, actMeta, activityLabel: actMeta.label,
              br, paid, pending, sources, shared, independent, canIssue, lockReason,
              docKind, docType, docTypeLabel, payKind, payLabel, date, opDate,
              monthly, originLink, rectifications, search,
            };
          }).sort((a, b) => (b.date || '').localeCompare(a.date || '') || Number(b.inv.isDraft) - Number(a.inv.isDraft) || String(b.inv.id).localeCompare(String(a.inv.id)));
          invLookup = new Map(indexedInvoices.map(r => [r.inv.id, r]));
        }

        function renderActivityPills() {
          const clinicActs = Array.isArray(state.clinic?.economicActivities) ? state.clinic.economicActivities : [];
          const present = new Set(indexedInvoices.map(r => r.actId));
          const list = [
            { id: 'all', label: 'Todas', icon: 'apps' },
            ...['vet', 'shop', 'grooming'].filter(id => {
              const cfg = clinicActs.find(a => a.id === id);
              return (cfg ? cfg.enabled !== false : true) || present.has(id);
            }).map(id => ({ id, ...ACT_META[id] })),
          ];
          $('bill-activity-pills').innerHTML = list.map(a =>
            '<button type="button" data-activity="' + a.id + '" aria-pressed="' + (billActivity === a.id) + '">' + icon(a.icon) + '<span>' + esc(a.label) + '</span></button>'
          ).join('');
        }

        function updateRecapButtonBadge() {
          const eligibleClients = new Set(
            indexedInvoices.filter(r => r.inv.isDraft && r.monthly && (r.canIssue || r.shared)).map(r => r.payer?.id).filter(Boolean)
          );
          const badge = $('recap-pending-badge');
          badge.hidden = !eligibleClients.size;
          badge.textContent = String(eligibleClients.size);
        }

        function updateSectionTabs() {
          const isBilling = activeSection === 'facturacion';
          $('tab-panel-facturacion').hidden = !isBilling;
          $('tab-panel-presupuestos').hidden = isBilling;
          $('billing-top-actions').hidden = !isBilling;
          $('quotes-top-actions').hidden = isBilling;
          $('tab-count-facturacion').textContent = String(state.invoices.length);
          $('tab-count-presupuestos').textContent = String(state.quotes.length);
          document.querySelectorAll('.section-tab-btn').forEach(btn => {
            const on = btn.dataset.section === activeSection;
            btn.setAttribute('aria-selected', String(on));
            btn.className = on
              ? 'section-tab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary font-headline text-title-md inline-flex items-center gap-2 transition-colors'
              : 'section-tab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-2 transition-colors';
            const pill = btn.querySelector('span[id^="tab-count-"]');
            if (pill) {
              pill.className = on
                ? 'px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm font-mono'
                : 'px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono';
            }
          });
        }

        function renderBillingSummary(baseRows) {
          const draftsRows = baseRows.filter(r => r.docKind === 'drafts');
          const issuedRows = baseRows.filter(r => r.docKind === 'numbered');
          const unpaidRows = baseRows.filter(r => r.pending > 0.005 && r.docKind !== 'cancelled');
          const cards = [
            { key: 'all', label: 'Todos los documentos', count: baseRows.length, amount: fmtEuro(baseRows.reduce((s, r) => s + (r.docKind === 'cancelled' ? 0 : r.br.total), 0)) },
            { key: 'drafts', label: 'Borradores por emitir', count: draftsRows.length, amount: fmtEuro(draftsRows.reduce((s, r) => s + r.br.total, 0)) },
            { key: 'issued', label: 'Facturas emitidas', count: issuedRows.length, amount: fmtEuro(issuedRows.reduce((s, r) => s + r.br.total, 0)) },
            { key: 'unpaid', label: 'Pendientes de cobro', count: unpaidRows.length, amount: fmtEuro(unpaidRows.reduce((s, r) => s + r.pending, 0)), warn: unpaidRows.length > 0 },
          ];
          $('billing-summary').innerHTML = cards.map(c =>
            '<button type="button" class="box" data-card="' + c.key + '" aria-pressed="' + (billCard === c.key) + '">'
            + '<span>' + c.label + '</span><strong>' + c.count + '</strong>'
            + '<small class="' + (c.warn ? 'amt-warn' : '') + '">' + c.amount + '</small></button>'
          ).join('');
        }

        function renderInvoiceRow(r) {
          const { inv, payer, owner, actMeta, br, paid, pending, canIssue, lockReason, docKind, docTypeLabel, payKind, payLabel, date, opDate, monthly, originLink } = r;
          const isSel = selectedIds.has(inv.id);
          const conceptPreview = (inv.items || []).map(i => i.desc || i.name).filter(Boolean).slice(0, 2).join(', ') + ((inv.items || []).length > 2 ? ' (+' + (inv.items.length - 2) + ')' : '');
          const docSub = inv.isDraft
            ? (lockReason || 'Listo para emitir')
            : inv.documentType === 'Rectificativa' && inv.corrects
              ? 'Rectifica ' + inv.corrects
              : docTypeLabel;
          const paySub = docKind === 'cancelled'
            ? 'Anulada'
            : pending > 0.005
              ? 'Pend. ' + fmtEuro(pending)
              : (inv.method && inv.method !== '—' ? inv.method : '');
          const payBadgeCls = payKind === 'none' ? 'bg-light-surface-container text-light-outline' : badgeClassFor(payKind === 'paid' ? 'Pagada' : payKind === 'partial' ? 'Parcial' : 'Pendiente');
          const actBtn = (key, title, sym, primary) =>
            '<button type="button" class="btn ' + (primary ? 'primary' : '') + '" data-act="' + key + '" title="' + esc(title) + '" aria-label="' + esc(title) + '">' + icon(sym) + '</button>';
          const btns = [
            (pending > 0.005 && !r.shared && docKind !== 'cancelled') ? actBtn('pay', 'Cobrar · ' + (inv.isDraft ? 'Borrador' : inv.id), 'payments', false) : '',
            canIssue ? actBtn('issue', 'Emitir factura · ' + (payer?.name || inv.id), 'receipt_long', true) : '',
            !inv.isDraft ? actBtn('view', 'Ver PDF ' + inv.id, 'visibility', false) + actBtn('download', 'Descargar PDF ' + inv.id, 'download', false) : '',
          ].join('');

          const clientHtml = payer && payer.id !== 'walkin'
            ? '<a class="block truncate text-light-on-surface font-medium hover:text-light-primary hover:underline" data-stop href="../clientes/Clientes.html?clientId=' + encodeURIComponent(payer.id) + '" title="' + esc(payer.name) + '">' + esc(payer.name) + '</a>'
            : '<span class="block truncate font-medium">' + esc(payer?.name || 'Cliente de paso') + '</span>';

          const originHtml = originLink
            ? '<a data-stop href="' + originLink.href + '" class="text-light-primary font-medium hover:underline truncate">' + esc(originLink.shortLabel) + '</a>'
            : '<span class="font-medium text-light-on-surface truncate">' + esc(inv.origin || 'Documento') + '</span>';

          return '<article data-invoice-id="' + esc(inv.id) + '" class="inv-grid-row clickable hover:bg-light-surface-container-low">'
            + '<input type="checkbox" data-stop aria-label="Seleccionar ' + esc(inv.isDraft ? 'borrador ' + inv.id : inv.id) + '" ' + (isSel ? 'checked' : '') + '>'
            + '<div class="min-w-0"><span class="block ' + (inv.isDraft ? '' : 'font-mono ') + 'font-semibold truncate ' + (docKind === 'cancelled' ? 'text-status-cancelled-fg line-through' : inv.isDraft ? 'text-amber-800' : 'text-light-on-surface') + '">' + esc(inv.isDraft ? 'Borrador' : inv.id) + '</span><small class="truncate">' + esc(docSub) + '</small></div>'
            + '<div class="date">' + esc(formatIsoDateEs(date) || inv.date || '—') + (opDate && opDate !== date ? '<small>Op. ' + esc(formatIsoDateEs(opDate)) + '</small>' : '') + '</div>'
            + '<div class="min-w-0 space-y-0.5"><div class="flex items-center gap-1.5 min-w-0"><span class="act-pill ' + actMeta.cls + ' shrink-0">' + icon(actMeta.icon) + '<span>' + esc(actMeta.label) + '</span></span>' + originHtml + '</div><small class="truncate">' + esc([inv.petLabel, conceptPreview].filter(Boolean).join(' · ')) + '</small></div>'
            + '<div class="min-w-0">' + clientHtml + '<small class="truncate font-mono">' + esc(payer?.dni || '—') + (owner && owner.id !== payer?.id ? ' · Tit.: ' + esc(owner.name) : '') + '</small>' + (monthly ? '<span class="monthly-pill" title="Facturación recapitulativa mensual">' + icon('calendar_month') + ' Mensual</span>' : '') + '</div>'
            + '<div class="price">' + fmtEuro(br.total) + '<small class="font-normal">Base ' + fmtEuro(br.base) + '</small></div>'
            + '<div><span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm ' + payBadgeCls + '">' + esc(payLabel) + '</span>' + (paySub ? '<small class="truncate">' + esc(paySub) + '</small>' : '') + '</div>'
            + '<div class="actions flex justify-end gap-1" data-stop>' + btns + '</div>'
            + '</article>';
        }

        function renderBillingTotalsStrip() {
          const chosen = selectedIds.size ? [...selectedIds].map(id => invLookup.get(id)).filter(Boolean) : visibleInvoices;
          const activeRows = chosen.filter(r => r.docKind !== 'cancelled');
          const sumBase = activeRows.reduce((s, r) => s + r.br.base, 0);
          const sumIva = activeRows.reduce((s, r) => s + r.br.iva, 0);
          const sumTotal = activeRows.reduce((s, r) => s + r.br.total, 0);
          const sumPaid = activeRows.reduce((s, r) => s + r.paid, 0);
          const sumPending = activeRows.reduce((s, r) => s + r.pending, 0);
          $('billing-totals-strip').innerHTML =
            '<span class="font-semibold text-light-on-surface">' + (selectedIds.size ? 'Totales de selección (' + chosen.length + ')' : 'Totales del listado (' + visibleInvoices.length + ')') + '</span>'
            + '<div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-light-on-surface-variant">'
            + '<span>Base <strong class="text-light-on-surface">' + fmtEuro(sumBase) + '</strong></span>'
            + '<span>IVA <strong class="text-light-on-surface">' + fmtEuro(sumIva) + '</strong></span>'
            + '<span>Total <strong class="text-light-primary">' + fmtEuro(sumTotal) + '</strong></span>'
            + '<span>Cobrado <strong class="text-status-confirmed-fg">' + fmtEuro(sumPaid) + '</strong></span>'
            + '<span>Por cobrar <strong class="' + (sumPending > 0 ? 'text-status-waiting-fg' : 'text-status-confirmed-fg') + '">' + fmtEuro(sumPending) + '</strong></span>'
            + '</div>';
        }

        function updateBatchBar() {
          const inView = visibleInvoices.filter(r => selectedIds.has(r.inv.id)).length;
          const allChk = $('bill-select-all');
          allChk.checked = !!inView && inView === visibleInvoices.length;
          allChk.indeterminate = !!inView && !allChk.checked;
          allChk.disabled = !visibleInvoices.length;
          $('bill-select-label').textContent = 'Seleccionar todo (' + visibleInvoices.length + ')';
          $('bill-batch').hidden = !selectedIds.size;
          const chosen = [...selectedIds].map(id => invLookup.get(id)).filter(Boolean);
          const ready = chosen.filter(r => r.canIssue).length;
          const docs = chosen.filter(r => !r.inv.isDraft).length;
          $('bill-selected-count').textContent = selectedIds.size + ' seleccionados' + (inView < selectedIds.size ? ' · ' + (selectedIds.size - inView) + ' fuera del filtro' : '');
          $('bill-batch-issue').textContent = 'Emitir (' + ready + ')';
          $('bill-batch-issue').disabled = !ready;
          $('bill-batch-download').textContent = 'Descargar PDF (' + docs + ')';
          $('bill-batch-download').disabled = !docs;
          $('bill-batch-excel').textContent = 'Excel (' + chosen.length + ')';
          const topExcel = $('export-excel-btn');
          topExcel.disabled = !chosen.length;
          topExcel.title = chosen.length ? 'Exportar ' + chosen.length + ' documentos seleccionados a Excel' : 'Selecciona uno o más documentos para exportar a Excel';
          topExcel.querySelector('span:last-child').textContent = chosen.length ? 'Exportar Excel (' + chosen.length + ')' : 'Exportar Excel';
          renderBillingTotalsStrip();
        }

        function renderBilling() {
          const from = $('bill-date-from').value, to = $('bill-date-to').value;
          const words = terms($('invoice-search-input').value);
          const docFilter = $('invoice-status-filter').value;
          const payFilter = $('invoice-payment-filter').value;
          const clientOk = billClientFinder.filter();
          const petOk = billPetFinder.filter();

          filteredInvoices = indexedInvoices.filter(r => {
            if (from && (!r.date || r.date < from)) return false;
            if (to && (!r.date || r.date > to)) return false;
            if (billActivity !== 'all' && r.actId !== billActivity) return false;
            if (docFilter !== 'all') {
              if (['drafts', 'numbered', 'cancelled'].includes(docFilter)) {
                if (r.docKind !== docFilter) return false;
              } else if (r.docType !== docFilter) {
                return false;
              }
            }
            if (payFilter !== 'all' && r.payKind !== payFilter) return false;
            if (!petOk(r.inv.petId)) return false;
            if (!(clientOk(r.inv.payerClientId) || clientOk(r.inv.ownerClientId))) return false;
            if (words.length && !matches(r.search, words)) return false;
            return true;
          });

          renderBillingSummary(filteredInvoices);
          visibleInvoices = billCard === 'all'
            ? filteredInvoices
            : billCard === 'drafts'
              ? filteredInvoices.filter(r => r.docKind === 'drafts')
              : billCard === 'issued'
                ? filteredInvoices.filter(r => r.docKind === 'numbered')
                : filteredInvoices.filter(r => r.pending > 0.005 && r.docKind !== 'cancelled');

          document.querySelectorAll('#billing-filters [data-range]').forEach(b => b.setAttribute('aria-pressed', String(billRange === b.dataset.range)));
          renderActivityPills();
          $('bill-filter-note').hidden = !(from && to && from > to);
          $('invoices-count').textContent = visibleInvoices.length + (visibleInvoices.length === 1 ? ' documento' : ' documentos');

          const total = visibleInvoices.length;
          const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
          billPage = Math.min(pages, Math.max(1, billPage));
          const start = (billPage - 1) * PAGE_SIZE;
          $('invoices-list').innerHTML = visibleInvoices.slice(start, start + PAGE_SIZE).map(renderInvoiceRow).join('');
          $('invoices-empty').hidden = !!total;
          $('bill-pagination-count').textContent = total ? 'Mostrando ' + (start + 1) + '–' + Math.min(total, start + PAGE_SIZE) + ' de ' + total : 'Mostrando 0 de 0';
          $('bill-page').textContent = billPage + ' / ' + pages;
          $('bill-prev').disabled = billPage <= 1;
          $('bill-next').disabled = billPage >= pages;
          updateBatchBar();
          updateRecapButtonBadge();
        }

        // --- Emisión individual y en lote con control de clientes mensuales ---
        function requestIssueRows(rows) {
          const ready = rows.filter(r => r && r.canIssue);
          if (!ready.length) return;
          const warnings = new Map();
          for (const r of ready) {
            if (!r.monthly || sessionStorage.getItem(drafts.keyFor(r.payer.id)) === 'yes') continue;
            const g = warnings.get(r.payer.id) || { name: r.payer.name, count: 0 };
            g.count++; warnings.set(r.payer.id, g);
          }
          if (!warnings.size) return commitIssueRows(ready);

          const modal = $('monthly-dialog');
          $('monthly-list').innerHTML = [...warnings.values()].map(g => '<li><strong>' + esc(g.name) + '</strong> · ' + g.count + ' ' + (g.count === 1 ? 'borrador' : 'borradores') + '</li>').join('');
          $('remember-label').textContent = 'No volver a avisar para ' + (warnings.size === 1 ? 'este cliente' : 'estos clientes') + ' durante esta sesión.';
          $('remember-monthly').checked = false;
          const ordinary = ready.filter(r => !r.monthly);
          $('exclude-monthly').hidden = !ordinary.length;
          $('exclude-monthly').textContent = 'Solo ordinarias (' + ordinary.length + ')';
          $('cancel-monthly').onclick = () => modal.close();
          $('exclude-monthly').onclick = () => { modal.close(); commitIssueRows(ordinary); };
          $('issue-monthly').onclick = () => {
            modal.close();
            if ($('remember-monthly').checked) for (const cid of warnings.keys()) sessionStorage.setItem(drafts.keyFor(cid), 'yes');
            commitIssueRows(ready);
          };
          modal.showModal();
        }

        function commitIssueRows(ready) {
          if (!ready.length || !drafts.fresh()) return;
          const issuedDocs = [];
          for (const r of ready) {
            const inv = state.invoices.find(x => x.id === r.inv.id);
            if (!inv || !drafts.canIssue(inv)) continue;
            drafts.number(state, inv, r.opDate || r.date, { activityId: r.actId, docKind: 'ordinary', documentType: 'Ordinaria' });
            inv.parties = baseBilling.identities(state, getClientById(inv.payerClientId));
            issuedDocs.push(inv);
          }
          if (!issuedDocs.length) return;
          saveState(state);
          rebuildInvoiceIndex();
          selectedIds.clear();
          updateSectionTabs();
          renderBilling();
          if (activeDrawerInvId && issuedDocs.some(d => d.draftRef === activeDrawerInvId)) {
            activeDrawerInvId = issuedDocs.find(d => d.draftRef === activeDrawerInvId).id;
            renderDocDrawer();
          }
          notice(issuedDocs.length === 1
            ? 'Factura ' + issuedDocs[0].id + ' emitida · ' + drafts.summary(issuedDocs[0])
            : issuedDocs.length + ' facturas emitidas según la serie configurada. Se han conservado los cobros.');
        }

        // --- Drawer de detalle de Factura / Borrador ---
        let drawerEditLines = false;
        function openDocDrawer(invId) {
          activeDrawerInvId = invId;
          drawerEditLines = false;
          renderDocDrawer();
          const dlg = $('doc-drawer');
          if (!dlg.open) dlg.showModal();
        }

        function renderDocDrawer() {
          const r = invLookup.get(activeDrawerInvId);
          const dlg = $('doc-drawer');
          if (!r) { if (dlg.open) dlg.close(); return; }
          const { inv, payer, owner, actMeta, br, paid, pending, independent, shared, canIssue, lockReason, docKind, docTypeLabel, payKind, payLabel, date, opDate, monthly, originLink, rectifications } = r;
          if (!independent) drawerEditLines = false;

          $('doc-drawer-badges').innerHTML =
            '<span class="act-pill ' + actMeta.cls + '">' + icon(actMeta.icon) + '<span>' + esc(actMeta.label) + '</span></span>'
            + '<span class="px-2 py-0.5 rounded-sm text-label-sm ' + badgeClassFor(docKind === 'cancelled' ? 'Anulada' : inv.isDraft ? 'Borrador' : 'Facturada') + '">' + esc(docTypeLabel) + '</span>'
            + (payKind !== 'none' ? '<span class="px-2 py-0.5 rounded-sm text-label-sm ' + badgeClassFor(payKind === 'paid' ? 'Pagada' : payKind === 'partial' ? 'Parcial' : 'Pendiente') + '">' + esc(payLabel) + '</span>' : '');
          $('doc-drawer-title').textContent = inv.isDraft ? 'Borrador sin numerar' : inv.id;
          $('doc-drawer-subtitle').textContent = [
            inv.isDraft ? 'Fecha: ' + (formatIsoDateEs(date) || inv.date) : 'Expedición: ' + (formatIsoDateEs(date) || inv.date),
            opDate && opDate !== date ? 'Operación: ' + formatIsoDateEs(opDate) : '',
            inv.origin || '',
          ].filter(Boolean).join(' · ');

          const diffPayer = payer && owner && payer.id !== owner.id;
          const nextSeriesHint = inv.isDraft ? drafts.seriesPrefix(state, { activityId: r.actId, docKind: 'ordinary' }) : '';

          $('doc-drawer-body').innerHTML = ''
            + (inv.corrects ? '<div class="p-3 rounded bg-blue-50 border border-blue-200 text-body-sm flex items-center justify-between gap-2"><div><strong>Rectifica a la factura ' + esc(inv.corrects) + '</strong>' + (inv.rectificationReason ? '<p class="text-label-sm text-light-on-surface-variant mt-0.5">Motivo: ' + esc(inv.rectificationReason) + '</p>' : '') + '</div><button type="button" data-open-ref="' + esc(inv.corrects) + '" class="btn">Ver original</button></div>' : '')
            + (rectifications.length ? '<div class="p-3 rounded bg-amber-50 border border-amber-200 text-body-sm space-y-1"><strong class="block text-amber-900">Facturas rectificativas asociadas (' + rectifications.length + ')</strong>' + rectifications.map(rc => '<button type="button" data-open-ref="' + esc(rc.id) + '" class="text-light-primary hover:underline font-mono text-label-md block">' + esc(rc.id) + ' · ' + fmtEuro(getInvoiceTotal(rc)) + (rc.rectificationReason ? ' (' + esc(rc.rectificationReason) + ')' : '') + '</button>').join('') + '</div>' : '')
            + (lockReason ? '<div class="p-3 rounded bg-status-waiting-bg/70 text-status-waiting-fg text-body-sm flex items-center gap-2">' + icon('info') + '<span><strong>' + esc(lockReason) + '.</strong> ' + (shared ? 'Los borradores combinados se desglosan desde Consultas o mediante Recapitulativa mensual.' : 'Finaliza o revisa el registro de origen antes de emitir.') + '</span></div>' : '')
            + '<div class="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant space-y-2 text-body-sm">'
            + '<div class="flex items-center justify-between gap-2"><span class="text-label-sm text-light-outline uppercase tracking-wide">Cliente pagador</span>' + (payer && payer.id !== 'walkin' ? '<a href="../clientes/Clientes.html?clientId=' + encodeURIComponent(payer.id) + '" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-1">' + icon('group') + '<span>Ver ficha</span></a>' : '') + '</div>'
            + (independent
              ? '<select id="dr-payer-select" class="w-full h-9 px-2 rounded bg-white border border-light-outline-variant text-body-sm">' + [...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es')).map(c => '<option value="' + c.id + '" ' + (c.id === inv.payerClientId ? 'selected' : '') + '>' + esc(c.name) + ' (' + esc(c.dni) + ')</option>').join('') + '<option value="walkin" ' + (inv.payerClientId === 'walkin' ? 'selected' : '') + '>Cliente de paso</option></select>'
              : '<div><p class="text-title-md text-light-on-surface">' + esc(payer?.name || 'Cliente de paso') + '</p><p class="text-label-sm font-mono text-light-outline">' + esc(payer?.dni || '—') + (payer?.address && payer.address !== '—' ? ' · ' + esc(formatClientAddress(payer)) : '') + '</p></div>')
            + '<div class="pt-2 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2 text-label-sm">'
            + '<span><span class="text-light-outline">Paciente:</span> <strong class="text-light-on-surface">' + esc(inv.petLabel || '—') + '</strong>' + (diffPayer ? ' <span class="text-status-waiting-fg">· Propietario: ' + esc(owner.name) + '</span>' : '') + '</span>'
            + '<span class="inline-flex items-center gap-2">'
            + (inv.fromVisitId && state.visits.some(v => v.id === inv.fromVisitId) ? '<a href="../consulta-visita/ConsultaVisita.html?tab=billing&visitId=' + encodeURIComponent(inv.fromVisitId) + '&from=facturacion" class="text-light-primary hover:underline inline-flex items-center gap-0.5">' + icon('stethoscope') + '<span>Consulta ' + esc(inv.fromVisitId) + '</span></a>' : '')
            + (originLink ? '<a href="' + originLink.href + '" class="text-light-primary font-medium hover:underline inline-flex items-center gap-1">' + icon('open_in_new') + '<span>' + esc(originLink.label) + '</span></a>' : '')
            + '</span>'
            + '</div>'
            + (monthly ? '<p class="text-label-sm text-light-primary flex items-center gap-1">' + icon('calendar_month') + '<span>Cliente configurado con facturación recapitulativa mensual</span></p>' : '')
            + '</div>'
            + '<div class="space-y-2">'
            + '<div class="flex flex-wrap items-center justify-between gap-2"><h2 class="text-title-md text-light-on-surface">Conceptos (' + (inv.items || []).length + ')</h2>'
            + '<div class="flex items-center gap-2">'
            + (independent && drawerEditLines && (inv.items || []).length ? renderGlobalDiscountBtnHtml('id="dr-global-disc-btn"', inv.items, false, 'Descuento global') : '')
            + (independent ? '<button type="button" id="dr-toggle-edit" class="text-label-sm text-light-primary font-medium hover:underline">' + (drawerEditLines ? 'Terminar edición' : 'Editar líneas') + '</button>'
              : inv.isDraft && originLink ? '<a href="' + originLink.href + '" class="text-label-sm text-light-primary font-medium hover:underline">Editar en origen</a>'
              : '<span class="text-label-sm text-light-outline">Documento numerado</span>')
            + '</div></div>'
            + '<div class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden">'
            + (inv.items || []).map((it, idx) => {
              const p = calcLinePricing(it);
              const discLine = p.hasDiscount
                ? '<p class="text-[11px] text-status-confirmed-fg mt-0.5 flex items-center gap-1"><span class="px-1.5 py-0 rounded-sm bg-status-confirmed-bg font-mono font-semibold">' + (p.discountPct >= 100 ? 'Gratis' : ('−' + fmtDiscountPct(p.discountPct))) + '</span>' + (p.discountReason ? '<span class="text-light-outline truncate">· ' + esc(p.discountReason) + '</span>' : '') + '</p>'
                : '';
              const amtHtml = p.hasDiscount
                ? '<div class="text-right leading-tight"><span class="font-mono font-semibold text-status-confirmed-fg block">' + fmtEuro(p.netTotal) + '</span><span class="font-mono text-[11px] text-light-outline line-through block">' + fmtEuro(p.grossTotal) + '</span></div>'
                : '<span class="font-mono font-semibold">' + fmtEuro(p.netTotal) + '</span>';
              const lineSrcHtml = it.visitId && state.visits.some(v => v.id === it.visitId) && (inv.visitId !== it.visitId || inv.batchId || inv.documentType === 'Recapitulativa')
                ? ' · <a href="../consulta-visita/ConsultaVisita.html?tab=billing&visitId=' + encodeURIComponent(it.visitId) + '&from=facturacion" class="text-light-primary hover:underline font-sans">Consulta ' + esc(it.visitId) + '</a>'
                : it.saleId && state.sales.some(s => s.id === it.saleId) && inv.saleId !== it.saleId
                  ? ' · <a href="../ventas/Ventas.html?saleId=' + encodeURIComponent(it.saleId) + '" class="text-light-primary hover:underline font-sans">Venta ' + esc(it.saleId) + '</a>'
                  : it.groomingId && (state.groomings || []).some(g => g.id === it.groomingId) && inv.groomingId !== it.groomingId
                    ? ' · <a href="../peluqueria/Peluqueria.html?groomingId=' + encodeURIComponent(it.groomingId) + '" class="text-light-primary hover:underline font-sans">Peluquería ' + esc(it.groomingId) + '</a>'
                    : '';
              return '<div class="px-3 py-2 flex items-center justify-between gap-2 text-body-sm bg-white"><div class="min-w-0"><p class="text-light-on-surface">' + esc(it.desc || it.name) + '</p><p class="text-label-sm font-mono text-light-outline">' + p.qty + ' × ' + fmtEuro(p.unitPvp) + ' · IVA ' + p.iva + '%' + lineSrcHtml + '</p>' + discLine + '</div><div class="flex items-center gap-1.5 shrink-0">' + amtHtml + (independent && drawerEditLines ? renderDiscountBtnHtml('data-dr-disc="' + idx + '"', p, false) + '<button type="button" data-dr-del="' + idx + '" class="w-7 h-7 rounded text-light-outline hover:text-status-cancelled-fg flex items-center justify-center" aria-label="Eliminar línea">' + icon('delete') + '</button>' : '') + '</div></div>';
            }).join('')
            + '</div>'
            + (independent ? '<form id="dr-add-line-form" class="grid grid-cols-[minmax(0,1fr)_82px_68px_auto] gap-1.5 pt-1"><input id="dr-desc" type="text" required placeholder="Añadir concepto..." class="h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"><input id="dr-price" type="number" step="0.01" required placeholder="PVP €" class="h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right"><select id="dr-iva" class="h-8 px-1 rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm"><option value="21">21%</option><option value="10">10%</option><option value="0">0%</option></select><button type="submit" class="btn primary" style="min-height:32px;padding:0 10px">+</button></form>' : '')
            + '</div>'
            + '<div class="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm">'
            + (Math.abs(br.discountBase) > 0.005 ? '<div class="flex justify-between text-status-confirmed-fg"><span>Descuentos (sobre bruto)</span><span class="font-mono">' + fmtEuro(-br.discountBase) + '</span></div>' : '')
            + (br.base0 ? '<div class="flex justify-between"><span class="text-light-outline">Base exenta (0%)</span><span class="font-mono">' + fmtEuro(br.base0) + '</span></div>' : '')
            + (br.base10 ? '<div class="flex justify-between"><span class="text-light-outline">Base / IVA 10%</span><span class="font-mono">' + fmtEuro(br.base10) + ' / ' + fmtEuro(br.iva10) + '</span></div>' : '')
            + (br.base21 ? '<div class="flex justify-between"><span class="text-light-outline">Base / IVA 21%</span><span class="font-mono">' + fmtEuro(br.base21) + ' / ' + fmtEuro(br.iva21) + '</span></div>' : '')
            + '<div class="flex justify-between items-center pt-1.5 border-t border-light-outline-variant"><span class="text-title-md">Total documento</span><span class="font-mono text-headline-md text-light-on-surface">' + fmtEuro(br.total) + '</span></div>'
            + (docKind !== 'cancelled' ? '<div class="flex justify-between text-label-md pt-1.5 border-t border-light-outline-variant"><span class="text-light-outline">Cobrado: <strong class="font-mono text-status-confirmed-fg">' + fmtEuro(paid) + '</strong>' + (inv.method && inv.method !== '—' ? ' (' + esc(inv.method) + ')' : '') + '</span><span class="text-light-outline">Por cobrar: <strong class="font-mono ' + (pending > 0.005 ? 'text-status-waiting-fg' : 'text-status-confirmed-fg') + '">' + fmtEuro(pending) + '</strong></span></div>' : '')
            + (inv.isDraft && canIssue ? '<p class="text-label-sm text-light-outline pt-1">Al emitir se numerará en la serie <strong class="font-mono text-light-primary">' + esc(nextSeriesHint) + '</strong>.</p>' : '')
            + '</div>';

          $('doc-drawer-footer').innerHTML = ''
            + '<div class="flex flex-wrap gap-2">'
            + (inv.isDraft ? '<button type="button" id="dr-emit-btn" class="btn primary flex-1" ' + (canIssue ? '' : 'disabled') + '>' + icon('receipt_long') + '<span>Numerar y emitir factura</span></button>' : '')
            + (pending > 0.005 && !shared && docKind !== 'cancelled' ? '<button type="button" id="dr-pay-btn" class="btn primary flex-1">' + icon('payments') + '<span>Cobrar ahora (' + fmtEuro(pending) + ')</span></button>' : '')
            + '</div>'
            + '<div class="flex flex-wrap gap-2">'
            + '<button type="button" id="dr-pdf-view" class="btn flex-1">' + icon('visibility') + '<span>Ver PDF</span></button>'
            + '<button type="button" id="dr-pdf-dl" class="btn flex-1">' + icon('download') + '<span>Descargar PDF</span></button>'
            + (!inv.isDraft && docKind !== 'cancelled' && inv.documentType !== 'Rectificativa' ? '<button type="button" id="dr-rectify-btn" class="btn">' + icon('assignment_return') + '<span>Emitir rectificativa</span></button>' : '')
            + (!inv.isDraft && docKind !== 'cancelled' ? '<button type="button" id="dr-annul-btn" class="btn danger">' + icon('cancel') + '<span>Anular</span></button>' : '')
            + (inv.isDraft ? '<button type="button" id="dr-delete-btn" class="btn danger" ' + (independent ? '' : 'disabled') + ' title="' + (independent ? 'Eliminar borrador' : 'Los borradores vinculados se eliminan desde su origen') + '">' + icon('delete') + '<span>Eliminar</span></button>' : '')
            + '</div>';

          $('doc-drawer-body').querySelectorAll('[data-open-ref]').forEach(btn => {
            btn.onclick = () => openDocDrawer(btn.dataset.openRef);
          });
          $('dr-payer-select')?.addEventListener('change', e => {
            inv.payerClientId = e.target.value; saveState(state); rebuildInvoiceIndex(); renderBilling(); renderDocDrawer();
          });
          $('dr-toggle-edit')?.addEventListener('click', () => { drawerEditLines = !drawerEditLines; renderDocDrawer(); });
          $('dr-global-disc-btn')?.addEventListener('click', () => {
            if (!independent || !(inv.items || []).length) return;
            openGlobalDiscountModal({
              title: 'Descuento global del borrador',
              subtitle: inv.items.length + (inv.items.length === 1 ? ' concepto' : ' conceptos') + ' · Tarifa ' + fmtEuro(calcInvoiceBreakdown(inv.items).grossTotal),
              items: inv.items,
              paidAmount: paid,
              onApply(res) {
                inv.items.forEach(it => applyDiscountToLine(it, res));
                saveState(state); rebuildInvoiceIndex(); renderBilling(); renderDocDrawer();
              },
            });
          });
          $('doc-drawer-body').querySelectorAll('[data-dr-disc]').forEach(btn => {
            btn.onclick = () => {
              const idx = Number(btn.dataset.drDisc);
              const it = inv.items[idx];
              if (!it) return;
              const otherTotal = calcInvoiceBreakdown(inv.items.filter((_, i) => i !== idx)).total;
              const minAllowedLineNet = Math.max(0, paid - otherTotal);
              openLineDiscountModal({
                item: it,
                minAllowedLineNet,
                paidAmount: paid,
                onApply(res) {
                  applyDiscountToLine(it, res);
                  saveState(state); rebuildInvoiceIndex(); renderBilling(); renderDocDrawer();
                },
              });
            };
          });
          $('doc-drawer-body').querySelectorAll('[data-dr-del]').forEach(btn => {
            btn.onclick = () => {
              if (inv.items.length <= 1) return;
              const idx = Number(btn.dataset.drDel);
              const nextTotal = calcInvoiceBreakdown(inv.items.filter((_, i) => i !== idx)).total;
              if (nextTotal + 0.005 < paid) { notice('No se puede reducir el total por debajo de lo cobrado.'); return; }
              inv.items.splice(idx, 1);
              saveState(state); rebuildInvoiceIndex(); renderBilling(); renderDocDrawer();
            };
          });
          $('dr-add-line-form')?.addEventListener('submit', e => {
            e.preventDefault();
            inv.items.push({ desc: $('dr-desc').value.trim(), qty: 1, unitPrice: parseFloat($('dr-price').value) || 0, iva: Number($('dr-iva').value) });
            saveState(state); rebuildInvoiceIndex(); renderBilling(); renderDocDrawer();
          });
          $('dr-emit-btn')?.addEventListener('click', () => requestIssueRows([r]));
          $('dr-pay-btn')?.addEventListener('click', () => {
            dlg.close();
            drafts.checkout(inv, () => { rebuildInvoiceIndex(); renderBilling(); openDocDrawer(inv.id); });
          });
          $('dr-pdf-view')?.addEventListener('click', () => showPdf([inv], true, { allowDraft: inv.isDraft }));
          $('dr-pdf-dl')?.addEventListener('click', () => showPdf([inv], false, { allowDraft: inv.isDraft }));
          $('dr-rectify-btn')?.addEventListener('click', () => openRectifyModal(r));
          $('dr-annul-btn')?.addEventListener('click', () => {
            askConfirm({
              title: '¿Anular la factura ' + inv.id + '?',
              message: 'El documento quedará marcado como Anulada y dejará de computar en cobros pendientes. Si necesitas reflejar un abono fiscal, usa «Emitir rectificativa».',
              acceptLabel: 'Anular factura',
              onAccept() {
                inv.status = 'Anulada';
                saveState(state); rebuildInvoiceIndex(); renderBilling(); renderDocDrawer();
                notice('Factura ' + inv.id + ' marcada como anulada.');
              },
            });
          });
          $('dr-delete-btn')?.addEventListener('click', () => {
            if (!independent) return;
            askConfirm({
              title: '¿Eliminar borrador?',
              message: 'Se eliminará definitivamente este borrador sin origen. Esta acción no se puede deshacer.',
              acceptLabel: 'Eliminar borrador',
              onAccept() {
                state.invoices = state.invoices.filter(x => x.id !== inv.id);
                saveState(state); dlg.close(); rebuildInvoiceIndex(); updateSectionTabs(); renderBilling();
                notice('Borrador eliminado.');
              },
            });
          });
        }

        // --- Modal: Emitir Factura Rectificativa ---
        let rectifySourceRow = null;
        let rectifyItems = [];
        function openRectifyModal(row) {
          rectifySourceRow = row;
          const inv = row.inv;
          $('rectify-subtitle').textContent = 'Original: ' + inv.id + ' · ' + (row.payer?.name || '') + ' · ' + fmtEuro(row.br.total) + ' (' + row.activityLabel + ')';
          $('rectify-form').querySelector('input[value="full"]').checked = true;
          $('rect-reason-type').selectedIndex = 0;
          $('rect-reason-note').value = '';
          $('rect-error').hidden = true;
          resetRectifyLines('full');
          $('rectify-dialog').showModal();
        }
        function resetRectifyLines(mode) {
          const inv = rectifySourceRow.inv;
          rectifyItems = (inv.items || []).map(it => {
            const out = {
              desc: (mode === 'full' ? 'Abono · ' : 'Ajuste · ') + (it.desc || it.name),
              qty: Number(it.qty) || 1,
              unitPrice: mode === 'full' ? -Math.abs(Number(it.unitPrice ?? it.pvp) || 0) : -Math.abs(Number(it.unitPrice ?? it.pvp) || 0),
              iva: Number(it.iva ?? 21),
            };
            if (Number(it.discountPct) > 0) {
              out.discountPct = Number(it.discountPct);
              if (it.discountMode) out.discountMode = it.discountMode;
              if (it.discountReason) out.discountReason = it.discountReason;
            }
            return out;
          });
          $('rect-add-line').hidden = mode === 'full';
          renderRectifyLines(mode === 'partial');
        }
        function renderRectifyLines(editable) {
          $('rect-lines').innerHTML = rectifyItems.map((it, idx) => {
            const p = calcLinePricing(it);
            return editable
              ? '<div class="p-2 grid grid-cols-[minmax(0,1.6fr)_62px_94px_66px_30px] gap-1.5 items-center bg-white">'
                + '<input type="text" data-rfield="desc" data-ridx="' + idx + '" value="' + esc(it.desc) + '" class="h-8 px-2 rounded border border-light-outline-variant text-body-sm">'
                + '<input type="number" step="1" min="1" data-rfield="qty" data-ridx="' + idx + '" value="' + it.qty + '" class="h-8 px-1.5 rounded border border-light-outline-variant font-mono text-body-sm text-right">'
                + '<input type="number" step="0.01" data-rfield="unitPrice" data-ridx="' + idx + '" value="' + Number(it.unitPrice).toFixed(2) + '" class="h-8 px-1.5 rounded border border-light-outline-variant font-mono text-body-sm text-right">'
                + '<select data-rfield="iva" data-ridx="' + idx + '" class="h-8 px-1 rounded border border-light-outline-variant text-label-sm"><option value="21" ' + (it.iva === 21 ? 'selected' : '') + '>21%</option><option value="10" ' + (it.iva === 10 ? 'selected' : '') + '>10%</option><option value="0" ' + (it.iva === 0 ? 'selected' : '') + '>0%</option></select>'
                + '<button type="button" data-rdel="' + idx + '" class="text-light-outline hover:text-status-cancelled-fg" ' + (rectifyItems.length <= 1 ? 'disabled' : '') + '>' + icon('delete') + '</button></div>'
              : '<div class="px-3 py-2 flex items-center justify-between gap-2 text-body-sm bg-white"><div class="min-w-0"><p class="truncate">' + esc(it.desc) + '</p><small>' + p.qty + ' × ' + fmtEuro(p.unitPvp) + (p.hasDiscount ? ' · Dto. −' + fmtDiscountPct(p.discountPct) : '') + ' · IVA ' + p.iva + '%</small></div><strong class="font-mono">' + fmtEuro(p.netTotal) + '</strong></div>';
          }).join('');
          updateRectifyPreview();
        }
        function updateRectifyPreview() {
          const br = calcInvoiceBreakdown(rectifyItems);
          const prefix = drafts.seriesPrefix(state, { activityId: rectifySourceRow.actId, docKind: 'rectifying' });
          $('rect-series-preview').textContent = prefix + '-XXXX';
          $('rect-total-preview').textContent = fmtEuro(br.total);
        }
        $('rectify-form').addEventListener('change', e => {
          if (e.target.name === 'rect-mode') resetRectifyLines(e.target.value);
        });
        $('rect-lines').addEventListener('input', e => {
          const f = e.target.dataset.rfield;
          if (!f) return;
          const it = rectifyItems[Number(e.target.dataset.ridx)];
          if (!it) return;
          it[f] = f === 'desc' ? e.target.value : Number(e.target.value);
          updateRectifyPreview();
        });
        $('rect-lines').addEventListener('click', e => {
          const del = e.target.closest('[data-rdel]');
          if (!del || rectifyItems.length <= 1) return;
          rectifyItems.splice(Number(del.dataset.rdel), 1);
          renderRectifyLines(true);
        });
        $('rect-add-line').onclick = () => {
          rectifyItems.push({ desc: 'Ajuste de rectificación', qty: 1, unitPrice: -10, iva: 21 });
          renderRectifyLines(true);
        };
        $('close-rectify-btn').onclick = () => $('rectify-dialog').close();
        $('cancel-rectify-btn').onclick = () => $('rectify-dialog').close();
        $('rectify-form').onsubmit = e => {
          e.preventDefault();
          const br = calcInvoiceBreakdown(rectifyItems);
          if (!rectifyItems.length || Math.abs(br.total) < 0.005 || rectifyItems.some(i => !String(i.desc || '').trim())) {
            $('rect-error').textContent = 'Indica al menos una línea válida con importe distinto de cero.';
            $('rect-error').hidden = false;
            return;
          }
          const today = baseBilling.day();
          const orig = rectifySourceRow.inv;
          const id = drafts.nextNumber(state, { activityId: rectifySourceRow.actId, docKind: 'rectifying', dateIso: today });
          const reason = [$('rect-reason-type').value, $('rect-reason-note').value.trim()].filter(Boolean).join(' · ');
          const rectDoc = {
            id,
            activityId: rectifySourceRow.actId,
            isDraft: false,
            documentType: 'Rectificativa',
            corrects: orig.id,
            rectificationReason: reason,
            date: today,
            operationDate: rectifySourceRow.opDate || rectifySourceRow.date || today,
            origin: 'Rectificativa · ' + orig.id,
            ownerClientId: orig.ownerClientId || orig.payerClientId,
            payerClientId: orig.payerClientId,
            petId: orig.petId || null,
            petLabel: orig.petLabel || '—',
            status: br.total <= 0 ? 'Pagada' : 'Pendiente',
            method: br.total <= 0 ? (orig.method || '—') : '—',
            paidAmount: br.total <= 0 ? 0 : 0,
            items: rectifyItems.map(i => {
              const out = { desc: i.desc.trim(), qty: Number(i.qty) || 1, unitPrice: Number(i.unitPrice) || 0, iva: Number(i.iva ?? 21) };
              if (Number(i.discountPct) > 0) {
                out.discountPct = Number(i.discountPct);
                if (i.discountMode) out.discountMode = i.discountMode;
                if (i.discountReason) out.discountReason = i.discountReason;
              }
              return out;
            }),
            parties: baseBilling.identities(state, getClientById(orig.payerClientId)),
          };
          state.invoices.unshift(rectDoc);
          saveState(state);
          $('rectify-dialog').close();
          rebuildInvoiceIndex();
          updateSectionTabs();
          renderBilling();
          openDocDrawer(rectDoc.id);
          notice('Factura rectificativa ' + rectDoc.id + ' emitida correctamente.');
        };

        // --- Modal: Asistente de Facturación Recapitulativa Mensual ---
        function getRecapEligibleDrafts(clientId, monthYm, actFilter) {
          return indexedInvoices.filter(r =>
            r.inv.isDraft
            && r.payer?.id === clientId
            && (r.canIssue || r.shared)
            && (!monthYm || (r.date || '').slice(0, 7) === monthYm)
            && (!actFilter || actFilter === 'all' || r.actId === actFilter)
          );
        }

        const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

        function getRecapYm() {
          const y = $('recap-year').value;
          const m = $('recap-month').value;
          return y && m ? y + '-' + m : '';
        }

        function openRecapModal() {
          const monthlyClients = state.clients.filter(c => c.monthlyRecapBilling).sort((a, b) => a.name.localeCompare(b.name, 'es'));
          const sel = $('recap-client');
          if (!monthlyClients.length) {
            sel.innerHTML = '<option value="">No hay clientes con facturación mensual</option>';
          } else {
            sel.innerHTML = monthlyClients.map(c => {
              const cnt = indexedInvoices.filter(r => r.inv.isDraft && r.payer?.id === c.id && (r.canIssue || r.shared)).length;
              return '<option value="' + c.id + '">' + esc(c.name) + ' (' + cnt + ' borradores)</option>';
            }).join('');
            const firstWithDrafts = monthlyClients.find(c => indexedInvoices.some(r => r.inv.isDraft && r.payer?.id === c.id && (r.canIssue || r.shared)));
            if (firstWithDrafts) sel.value = firstWithDrafts.id;
          }
          // Desplegables de Año y Mes
          const todayIso = baseBilling.day();
          const curYear = Number(todayIso.slice(0, 4));
          const yearsSet = new Set([curYear, curYear - 1]);
          for (const r of indexedInvoices) {
            const y = Number((r.date || '').slice(0, 4));
            if (y >= 2000 && y <= 2099) yearsSet.add(y);
          }
          const sortedYears = [...yearsSet].sort((a, b) => b - a);
          $('recap-year').innerHTML = sortedYears.map(y => '<option value="' + y + '">' + y + '</option>').join('');
          $('recap-month').innerHTML = MONTHS_ES.map((name, idx) => '<option value="' + String(idx + 1).padStart(2, '0') + '">' + name + '</option>').join('');

          const clientDrafts = indexedInvoices.filter(r => r.inv.isDraft && r.payer?.id === sel.value && (r.canIssue || r.shared) && r.date);
          const sample = clientDrafts.find(r => r.actId === 'vet') || clientDrafts[0];
          const defaultYm = sample ? sample.date.slice(0, 7) : todayIso.slice(0, 7);
          $('recap-year').value = defaultYm.slice(0, 4);
          $('recap-month').value = defaultYm.slice(5, 7);

          const separate = !!state.clinic?.separateSeriesByActivity;
          const actSel = $('recap-activity');
          const actOpts = separate
            ? ['vet', 'shop', 'grooming'].map(id => '<option value="' + id + '">' + esc(ACT_META[id].label) + '</option>').join('')
            : '<option value="all">Todas las actividades (serie única)</option>' + ['vet', 'shop', 'grooming'].map(id => '<option value="' + id + '">' + esc(ACT_META[id].label) + '</option>').join('');
          actSel.innerHTML = actOpts;
          if (sample && separate) actSel.value = sample.actId;
          renderRecapCandidates();
          $('recap-dialog').showModal();
        }

        function findExistingRecaps(clientId, monthYm, actFilter) {
          if (!clientId || !monthYm) return [];
          const separate = !!state.clinic?.separateSeriesByActivity;
          return state.invoices.filter(inv => {
            if (inv.isDraft || inv.status === 'Anulada' || inv.documentType !== 'Recapitulativa') return false;
            if (inv.payerClientId !== clientId) return false;
            const originYm = String(inv.origin || '').match(/20\d{2}-\d{2}/)?.[0] || '';
            const opYm = (baseBilling.iso(inv.operationDate || inv.date) || '').slice(0, 7);
            if ((originYm || opYm) !== monthYm) return false;
            if (separate && actFilter && actFilter !== 'all' && drafts.activityOf(inv, state) !== actFilter) return false;
            return true;
          });
        }

        let currentExistingRecap = null;

        function renderRecapCandidates() {
          const cid = $('recap-client').value;
          const ym = getRecapYm();
          const act = $('recap-activity').value;
          const list = cid ? getRecapEligibleDrafts(cid, ym, act) : [];
          const existingList = findExistingRecaps(cid, ym, act);
          currentExistingRecap = existingList[0] || null;

          const alertEl = $('recap-existing-alert');
          const monthIdx = Math.max(0, Math.min(11, Number((ym || '').slice(5, 7)) - 1));
          const periodLabel = ym ? MONTHS_ES[monthIdx] + ' ' + ym.slice(0, 4) : 'el periodo seleccionado';

          if (currentExistingRecap) {
            const exTot = fmtEuro(getInvoiceTotal(currentExistingRecap));
            const exDate = formatIsoDateEs(baseBilling.iso(currentExistingRecap.date)) || currentExistingRecap.date;
            if (!list.length) {
              alertEl.className = 'p-3 rounded border border-blue-200 bg-blue-50/80 text-body-sm space-y-1.5 shrink-0';
              alertEl.innerHTML = '<div class="flex items-start justify-between gap-2">'
                + '<div class="flex items-start gap-2">' + icon('info') + '<div><strong>Ya existe una factura recapitulativa para ' + esc(periodLabel) + '</strong>'
                + '<p class="text-label-sm text-light-on-surface-variant mt-0.5">Factura <strong class="font-mono">' + esc(currentExistingRecap.id) + '</strong> (emitida el ' + esc(exDate) + ' · ' + exTot + '). No quedan borradores pendientes de incluir en este periodo.</p></div></div>'
                + '<button type="button" id="recap-open-existing" class="btn shrink-0">Ver factura</button></div>';
            } else {
              alertEl.className = 'p-3 rounded border border-amber-300 bg-amber-50/90 text-body-sm space-y-2.5 shrink-0';
              alertEl.innerHTML = '<div class="flex items-start justify-between gap-2">'
                + '<div class="flex items-start gap-2 text-amber-950">' + icon('warning') + '<div><strong>Ya existe la recapitulativa <span class="font-mono">' + esc(currentExistingRecap.id) + '</span> (' + exTot + ') en ' + esc(periodLabel) + ' y hay ' + list.length + (list.length === 1 ? ' borrador pendiente' : ' borradores pendientes') + '</strong>'
                + '<p class="text-label-sm text-amber-900 mt-0.5">El plazo habitual de expedición y presentación es hasta el <strong>día 15 del mes siguiente</strong>. Indica si deseas incluirlos en la factura existente o emitir una rectificativa:</p></div></div>'
                + '<button type="button" id="recap-open-existing" class="btn shrink-0">Ver ' + esc(currentExistingRecap.id) + '</button></div>'
                + '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">'
                + '<label class="flex items-start gap-2 p-2 rounded border border-amber-200 bg-white cursor-pointer has-[:checked]:border-light-primary has-[:checked]:bg-blue-50/40"><input type="radio" name="recap-existing-action" value="include" checked class="mt-0.5 text-light-primary"><span><strong class="block text-label-md text-light-on-surface">Incluir en ' + esc(currentExistingRecap.id) + '</strong><span class="block text-[11px] text-light-outline">Aún en plazo: incorpora los borradores a la recapitulativa existente.</span></span></label>'
                + '<label class="flex items-start gap-2 p-2 rounded border border-amber-200 bg-white cursor-pointer has-[:checked]:border-light-primary has-[:checked]:bg-blue-50/40"><input type="radio" name="recap-existing-action" value="rectify" class="mt-0.5 text-light-primary"><span><strong class="block text-label-md text-light-on-surface">Emitir factura rectificativa</strong><span class="block text-[11px] text-light-outline">Fuera de plazo o ya presentada: crea una rectificativa vinculada a ' + esc(currentExistingRecap.id) + '.</span></span></label>'
                + '</div>';
            }
            alertEl.hidden = false;
            $('recap-open-existing')?.addEventListener('click', () => {
              const idToOpen = currentExistingRecap.id;
              $('recap-dialog').close();
              openDocDrawer(idToOpen);
            });
            alertEl.querySelectorAll('input[name="recap-existing-action"]').forEach(r => { r.onchange = updateRecapSummary; });
          } else {
            alertEl.hidden = true;
            alertEl.innerHTML = '';
          }

          $('recap-candidates-count').textContent = String(list.length);
          $('recap-check-all').checked = list.length > 0;
          $('recap-check-all').disabled = !list.length;
          $('recap-candidates-list').innerHTML = list.length ? list.map(r =>
            '<label class="p-2.5 flex items-center justify-between gap-3 bg-white hover:bg-light-surface-container-low cursor-pointer text-body-sm">'
            + '<div class="flex items-center gap-2.5 min-w-0"><input type="checkbox" class="recap-item-chk" value="' + esc(r.inv.id) + '" checked>'
            + '<div class="min-w-0"><p class="font-medium truncate">' + esc(r.inv.origin || r.inv.id) + ' · ' + esc(r.inv.petLabel || '—') + '</p>'
            + '<small class="truncate">' + esc(formatIsoDateEs(r.date) || r.inv.date) + ' · ' + r.actMeta.label + ' · ' + r.inv.items.length + ' conceptos' + (r.paid > 0 ? ' · Cobrado: ' + fmtEuro(r.paid) : '') + '</small></div></div>'
            + '<strong class="font-mono shrink-0">' + fmtEuro(r.br.total) + '</strong></label>'
          ).join('') : '<div class="p-5 text-center text-body-sm text-light-outline">' + (currentExistingRecap ? 'No quedan borradores pendientes para este periodo.' : 'No hay borradores emitibles para este cliente, mes y actividad.') + '</div>';
          updateRecapSummary();
        }

        function getRecapActionMode() {
          if (!currentExistingRecap) return 'new';
          return $('recap-existing-alert').querySelector('input[name="recap-existing-action"]:checked')?.value || 'include';
        }

        function updateRecapSummary() {
          const checkedIds = [...$('recap-candidates-list').querySelectorAll('.recap-item-chk:checked')].map(i => i.value);
          const rows = checkedIds.map(id => invLookup.get(id)).filter(Boolean);
          const total = rows.reduce((s, r) => s + r.br.total, 0);
          const paid = rows.reduce((s, r) => s + r.paid, 0);
          const actId = $('recap-activity').value === 'all' ? 'vet' : $('recap-activity').value;
          const mode = getRecapActionMode();
          if (mode === 'include' && currentExistingRecap) {
            $('recap-series-preview').textContent = 'Actualizar ' + currentExistingRecap.id;
            $('confirm-recap-btn').innerHTML = icon('add_circle') + '<span>Incluir en ' + esc(currentExistingRecap.id) + '</span>';
          } else if (mode === 'rectify' && currentExistingRecap) {
            const rPrefix = drafts.seriesPrefix(state, { activityId: actId, docKind: 'rectifying' });
            $('recap-series-preview').textContent = rPrefix + '-XXXX (sobre ' + currentExistingRecap.id + ')';
            $('confirm-recap-btn').innerHTML = icon('assignment_return') + '<span>Emitir rectificativa</span>';
          } else {
            const prefix = drafts.seriesPrefix(state, { activityId: actId, docKind: 'recap' });
            $('recap-series-preview').textContent = prefix + '-XXXX';
            $('confirm-recap-btn').innerHTML = icon('receipt_long') + '<span>Emitir factura recapitulativa</span>';
          }
          $('recap-total-preview').textContent = fmtEuro(total);
          $('recap-paid-preview').textContent = paid > 0 ? 'Cobros previos conservados: ' + fmtEuro(paid) : 'Importe seleccionado (' + rows.length + ' borradores)';
          $('confirm-recap-btn').disabled = !rows.length;
          $('recap-note').textContent = state.clinic?.separateSeriesByActivity
            ? 'Series diferenciadas activas en Configuración → Clínica: cada actividad genera su propia recapitulativa.'
            : 'Serie única activa en Configuración → Clínica: puedes agrupar actividades en una misma recapitulativa.';
        }

        $('open-recap-btn').onclick = openRecapModal;
        $('close-recap-btn').onclick = () => $('recap-dialog').close();
        $('cancel-recap-btn').onclick = () => $('recap-dialog').close();
        $('recap-client').onchange = renderRecapCandidates;
        $('recap-year').onchange = renderRecapCandidates;
        $('recap-month').onchange = renderRecapCandidates;
        $('recap-activity').onchange = renderRecapCandidates;
        $('recap-check-all').onchange = e => {
          $('recap-candidates-list').querySelectorAll('.recap-item-chk').forEach(c => { c.checked = e.target.checked; });
          updateRecapSummary();
        };
        $('recap-candidates-list').onchange = updateRecapSummary;

        $('confirm-recap-btn').onclick = () => {
          if (!drafts.fresh()) return;
          const checkedIds = [...$('recap-candidates-list').querySelectorAll('.recap-item-chk:checked')].map(i => i.value);
          const rows = checkedIds.map(id => invLookup.get(id)).filter(Boolean);
          if (!rows.length) return;
          const cid = $('recap-client').value;
          const ym = getRecapYm();
          const actId = $('recap-activity').value === 'all' ? (rows[0].actId || 'vet') : $('recap-activity').value;
          const today = baseBilling.day();
          const mode = getRecapActionMode();
          const combinedItems = [];
          let combinedPaid = 0;
          const petNames = new Set();
          const consumedDraftIds = new Set();

          for (const r of rows) {
            consumedDraftIds.add(r.inv.id);
            combinedPaid += r.paid;
            if (r.pet?.name) petNames.add(r.pet.name);
            else if (r.inv.petLabel && r.inv.petLabel !== '—') petNames.add(r.inv.petLabel);
            const op = r.opDate || r.date || today;
            for (const it of (r.inv.items || [])) {
              combinedItems.push({
                ...it,
                operationDate: it.operationDate || op,
                visitId: it.visitId || r.inv.visitId || undefined,
                saleId: it.saleId || r.inv.saleId || undefined,
                groomingId: it.groomingId || r.inv.groomingId || undefined,
                desc: (formatIsoDateEs(op) ? formatIsoDateEs(op) + ' · ' : '') + (!r.inv.batchId && r.pet?.name ? r.pet.name + ' · ' : '') + (it.desc || it.name),
              });
            }
          }

          let targetId = '';
          let msg = '';
          const payer = getClientById(cid);

          if (mode === 'include' && currentExistingRecap) {
            const target = state.invoices.find(d => d.id === currentExistingRecap.id);
            if (!target) return;
            target.items = [...(target.items || []), ...combinedItems];
            target.paidAmount = Number(((Number(target.paidAmount) || 0) + combinedPaid).toFixed(2));
            target.status = drafts.settlement(target);
            const mergedPets = new Set([...String(target.petLabel || '').split(',').map(s => s.trim()).filter(Boolean), ...petNames]);
            target.petLabel = [...mergedPets].slice(0, 4).join(', ') + (mergedPets.size > 4 ? ' (+' + (mergedPets.size - 4) + ')' : '');
            state.invoices = state.invoices.filter(d => !consumedDraftIds.has(d.id));
            targetId = target.id;
            msg = 'Se han incluido ' + rows.length + (rows.length === 1 ? ' borrador' : ' borradores') + ' en la factura recapitulativa ' + target.id + '.';
          } else if (mode === 'rectify' && currentExistingRecap) {
            const rectId = drafts.nextNumber(state, { activityId: actId, docKind: 'rectifying', dateIso: today });
            const rectDoc = {
              id: rectId,
              activityId: actId,
              isDraft: false,
              documentType: 'Rectificativa',
              corrects: currentExistingRecap.id,
              rectificationReason: 'Inclusión de operaciones pendientes del periodo ' + (ym || today.slice(0, 7)),
              date: today,
              operationDate: ym ? ym + '-01' : today,
              origin: 'Rectificativa · ' + currentExistingRecap.id,
              ownerClientId: cid,
              payerClientId: cid,
              petId: null,
              petLabel: petNames.size ? [...petNames].slice(0, 4).join(', ') + (petNames.size > 4 ? ' (+' + (petNames.size - 4) + ')' : '') : 'Varios pacientes',
              method: combinedPaid > 0 ? (rows.find(r => r.paid > 0)?.inv.method || 'Transferencia') : '—',
              paidAmount: Number(combinedPaid.toFixed(2)),
              items: combinedItems,
              parties: baseBilling.identities(state, payer),
            };
            rectDoc.status = drafts.settlement(rectDoc);
            state.invoices = [rectDoc, ...state.invoices.filter(d => !consumedDraftIds.has(d.id))];
            targetId = rectId;
            msg = 'Factura rectificativa ' + rectId + ' emitida sobre ' + currentExistingRecap.id + ' con ' + rows.length + (rows.length === 1 ? ' borrador.' : ' borradores.');
          } else {
            const newId = drafts.nextNumber(state, { activityId: actId, docKind: 'recap', dateIso: today });
            const recapDoc = {
              id: newId,
              activityId: actId,
              isDraft: false,
              documentType: 'Recapitulativa',
              date: today,
              operationDate: ym ? ym + '-01' : today,
              origin: 'Recapitulativa mensual · ' + (ym || today.slice(0, 7)),
              ownerClientId: cid,
              payerClientId: cid,
              petId: null,
              petLabel: petNames.size ? [...petNames].slice(0, 4).join(', ') + (petNames.size > 4 ? ' (+' + (petNames.size - 4) + ')' : '') : 'Varios pacientes',
              method: combinedPaid > 0 ? (rows.find(r => r.paid > 0)?.inv.method || 'Transferencia') : '—',
              paidAmount: Number(combinedPaid.toFixed(2)),
              items: combinedItems,
              parties: baseBilling.identities(state, payer),
            };
            recapDoc.status = drafts.settlement(recapDoc);
            state.invoices = [recapDoc, ...state.invoices.filter(d => !consumedDraftIds.has(d.id))];
            targetId = newId;
            msg = 'Factura recapitulativa ' + newId + ' emitida agrupando ' + rows.length + ' borradores.';
          }

          for (const v of state.visits) if (consumedDraftIds.has(v.invoiceId)) { v.invoiceId = targetId; v.billingStatus = 'Facturada'; }
          for (const s of state.sales) if (consumedDraftIds.has(s.invoiceId)) { s.invoiceId = targetId; s.status = 'Facturada'; }
          for (const g of (state.groomings || [])) if (consumedDraftIds.has(g.invoiceId)) { g.invoiceId = targetId; g.status = 'Facturada'; }
          for (const b of (state.batchHistory || [])) {
            if (consumedDraftIds.has(b.invoiceId)) b.invoiceId = targetId;
            if (Array.isArray(b.invoiceIds)) b.invoiceIds = b.invoiceIds.map(x => consumedDraftIds.has(x) ? targetId : x);
          }

          saveState(state);
          $('recap-dialog').close();
          rebuildInvoiceIndex();
          updateSectionTabs();
          renderBilling();
          openDocDrawer(targetId);
          notice(msg);
        };

        // --- Eventos del listado de Facturación ---
        $('billing-summary').onclick = e => {
          const b = e.target.closest('[data-card]');
          if (!b) return;
          billCard = b.dataset.card; billPage = 1; selectedIds.clear(); renderBilling();
        };
        $('bill-activity-pills').onclick = e => {
          const b = e.target.closest('[data-activity]');
          if (!b) return;
          billActivity = b.dataset.activity; billPage = 1; selectedIds.clear(); renderBilling();
        };
        document.querySelectorAll('#billing-filters [data-range]').forEach(b => {
          b.onclick = () => {
            const a = new Date(), z = new Date(a);
            billRange = b.dataset.range;
            if (billRange === 'yesterday') { a.setDate(a.getDate() - 1); z.setTime(+a); }
            if (billRange === 'week') { a.setDate(a.getDate() - (a.getDay() + 6) % 7); z.setTime(+a); z.setDate(z.getDate() + 6); }
            if (billRange === 'month') { a.setDate(1); z.setMonth(z.getMonth() + 1, 0); }
            if (billRange === 'quarter') { const qm = Math.floor(a.getMonth() / 3) * 3; a.setMonth(qm, 1); z.setMonth(qm + 3, 0); }
            if (billRange === 'year') { a.setMonth(0, 1); z.setMonth(11, 31); }
            $('bill-date-from').value = baseBilling.day(a);
            $('bill-date-to').value = baseBilling.day(z);
            billPage = 1; selectedIds.clear(); renderBilling();
          };
        });
        for (const id of ['bill-date-from', 'bill-date-to', 'invoice-search-input', 'invoice-status-filter', 'invoice-payment-filter']) {
          $(id).oninput = () => {
            if (id === 'bill-date-from' || id === 'bill-date-to') billRange = '';
            billPage = 1; selectedIds.clear(); notice(''); renderBilling();
          };
        }
        $('billing-reset').onclick = () => {
          $('bill-date-from').value = ''; $('bill-date-to').value = '';
          $('invoice-search-input').value = ''; $('invoice-status-filter').value = 'all';
          $('invoice-payment-filter').value = 'all';
          billRange = ''; billCard = 'all'; billActivity = 'all'; billPage = 1;
          selectedIds.clear(); billClientFinder.clear(); billPetFinder.clear(); notice('');
          renderBilling();
        };
        $('bill-prev').onclick = () => { billPage--; renderBilling(); };
        $('bill-next').onclick = () => { billPage++; renderBilling(); };
        $('bill-select-all').onchange = e => {
          selectedIds.clear();
          if (e.target.checked) visibleInvoices.forEach(r => selectedIds.add(r.inv.id));
          renderBilling();
        };
        $('bill-clear-selection').onclick = () => { selectedIds.clear(); renderBilling(); };
        $('invoices-list').onchange = e => {
          if (!e.target.matches('input[type="checkbox"]')) return;
          const id = e.target.closest('article')?.dataset.invoiceId;
          if (!id) return;
          if (e.target.checked) selectedIds.add(id); else selectedIds.delete(id);
          updateBatchBar();
        };
        $('invoices-list').onclick = e => {
          const actBtn = e.target.closest('[data-act]');
          const art = e.target.closest('article[data-invoice-id]');
          if (!art) return;
          const r = invLookup.get(art.dataset.invoiceId);
          if (!r) return;
          if (actBtn) {
            const act = actBtn.dataset.act;
            if (act === 'pay') drafts.checkout(r.inv, () => { rebuildInvoiceIndex(); renderBilling(); });
            else if (act === 'issue') requestIssueRows([r]);
            else if (act === 'view') showPdf([r.inv], true);
            else if (act === 'download') showPdf([r.inv], false);
            return;
          }
          if (e.target.closest('[data-stop]')) return;
          openDocDrawer(r.inv.id);
        };
        $('bill-batch-issue').onclick = () => requestIssueRows([...selectedIds].map(id => invLookup.get(id)).filter(Boolean));
        $('bill-batch-download').onclick = () => showPdf([...selectedIds].map(id => invLookup.get(id)).filter(r => r && !r.inv.isDraft).map(r => r.inv), false);
        $('bill-batch-excel').onclick = () => exportBillingExcel([...selectedIds].map(id => invLookup.get(id)).filter(Boolean), state.clinic?.name, notice);
        $('export-excel-btn').onclick = () => {
          const rows = [...selectedIds].map(id => invLookup.get(id)).filter(Boolean);
          if (!rows.length) return;
          exportBillingExcel(rows, state.clinic?.name, notice);
        };
        $('close-doc-drawer').onclick = () => $('doc-drawer').close();

        // ================= INFORME MODELO 347 (INGRESOS · CLAVE B) =================
        let lastBilling347 = null;
        function buildIncome347Records() {
          const isCompanyClinic = /Sociedad mercantil|Impuesto sobre Sociedades/i.test(state.clinic?.legalForm || '');
          return indexedInvoices.map(r => {
            const y = r.date ? Number(r.date.slice(0, 4)) : new Date().getFullYear();
            const m = r.date ? Number(r.date.slice(5, 7)) : 1;
            const hasRet = !isCompanyClinic && !!r.payer?.applyIrpf && r.actId === 'vet' && r.br.base > 0;
            return {
              year: y,
              quarter: Math.ceil(m / 3),
              date: r.date || '',
              number: r.inv.id,
              docType: r.docTypeLabel,
              name: r.payer?.name || 'Cliente de mostrador',
              nif: r.payer?.dni || '',
              postalCode: r.payer?.postalCode || '',
              province: r.payer?.province || '',
              country: r.payer?.country || 'España',
              grossTotal: r.br.total,
              cashPaid: r.inv.method === 'Efectivo' ? r.paid : 0,
              withholding: hasRet ? Math.round(r.br.base * 0.15 * 100) / 100 : 0,
              isDraft: !!r.inv.isDraft,
              isCancelled: r.inv.status === 'Anulada',
            };
          });
        }
        function renderBilling347() {
          lastBilling347 = buildModel347Data({
            mode: 'income',
            year: Number($('m347-year').value),
            records: buildIncome347Records(),
            excludeWithheld: $('m347-excl-ret').checked,
            excludeIntracommunity: false,
            includeBelowThreshold: $('m347-all').checked,
          });
          const rep = lastBilling347;
          $('m347-summary').innerHTML = \`
            <div class="p-3 rounded border border-light-outline-variant bg-white"><small>Clientes declarables (&gt; 3.005,06 €)</small><strong class="text-xl text-light-primary">\${rep.totals.declarableCount}</strong></div>
            <div class="p-3 rounded border border-light-outline-variant bg-white"><small>Importe anual declarable (Clave B)</small><strong class="text-xl text-light-primary">\${fmtEuro(rep.totals.declarableTotal)}</strong></div>
            <div class="p-3 rounded border border-light-outline-variant bg-white"><small>Cobros en efectivo &gt; 6.000 €</small><strong class="text-xl \${rep.totals.cashOver6000Count ? 'text-amber-700' : 'text-light-on-surface'}">\${rep.totals.cashOver6000Count}</strong></div>
          \`;
          $('m347-rows').innerHTML = rep.rows.map(p => \`<tr>
            <td class="py-2 px-2.5 font-mono text-xs">\${escHtml(p.nif)}</td>
            <td class="py-2 px-2.5"><b>\${escHtml(p.name)}</b>\${p.declarable ? '' : ' <span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">&le; 3.005,06 €</span>'}</td>
            <td class="py-2 px-2.5 font-mono text-xs">\${escHtml(p.provinceCode)}</td>
            <td class="py-2 px-2.5"><span class="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 text-[11px] font-semibold">\${p.operationKey}</span></td>
            <td class="py-2 px-2.5 text-right">\${p.invoiceCount}</td>
            <td class="py-2 px-2.5 text-right">\${fmtEuro(p.q1)}</td>
            <td class="py-2 px-2.5 text-right">\${fmtEuro(p.q2)}</td>
            <td class="py-2 px-2.5 text-right">\${fmtEuro(p.q3)}</td>
            <td class="py-2 px-2.5 text-right">\${fmtEuro(p.q4)}</td>
            <td class="py-2 px-2.5 text-right font-bold">\${fmtEuro(p.total)}</td>
            <td class="py-2 px-2.5 text-right \${p.cashOver6000 ? 'font-bold text-amber-800' : 'text-light-outline'}">\${p.cashTotal > 0 ? fmtEuro(p.cashTotal) + (p.cashOver6000 ? ' (>6k)' : '') : '—'}</td>
          </tr>\`).join('') || \`<tr><td colspan="11" class="py-6 text-center text-light-outline">Ningún cliente supera los 3.005,06 € en \${rep.year} con los criterios seleccionados. Marca «Mostrar también clientes &le; 3.005,06 €» para ver el detalle completo.</td></tr>\`;
        }
        $('open-347-btn').onclick = () => {
          const curY = new Date().getFullYear();
          const yrs = [...new Set([curY, curY - 1, ...indexedInvoices.map(r => r.date ? Number(r.date.slice(0, 4)) : curY).filter(Boolean)])].sort((a, b) => b - a);
          $('m347-year').innerHTML = yrs.map(y => \`<option value="\${y}">\${y}</option>\`).join('');
          $('m347-year').value = String(curY);
          renderBilling347();
          $('m347-dialog').showModal();
        };
        $('close-347-btn').onclick = () => $('m347-dialog').close();
        $('m347-year').onchange = $('m347-excl-ret').onchange = $('m347-all').onchange = renderBilling347;
        async function runBilling347Export(format) {
          if (!lastBilling347) return;
          const btn = $(format === 'pdf' ? 'm347-pdf-btn' : 'm347-csv-btn');
          const orig = btn.innerHTML;
          btn.disabled = true; btn.textContent = 'Preparando…';
          try {
            await exportModel347({ format, report: lastBilling347, clinic: state.clinic });
            if (window.showGlobalToast) window.showGlobalToast(\`Informe Modelo 347 ingresos (\${lastBilling347.year}) descargado (\${format.toUpperCase()})\`);
          } catch (e) { console.error(e); notice('No se pudo generar el informe Modelo 347.'); }
          finally { btn.innerHTML = orig; btn.disabled = false; }
        }
        $('m347-pdf-btn').onclick = () => runBilling347Export('pdf');
        $('m347-csv-btn').onclick = () => runBilling347Export('csv');

        // ================= LIBRO DE INGRESOS (PDF / CSV) =================
        function getIncomeBookRows(y) {
          return indexedInvoices
            .filter(r => !r.inv.isDraft && r.date && Number(r.date.slice(0, 4)) === Number(y))
            .map(r => ({
              isDraft: false,
              isCancelled: r.inv.status === 'Anulada',
              date: r.date,
              opDate: r.opDate,
              number: r.inv.id,
              docTypeLabel: r.docTypeLabel,
              activityLabel: r.activityLabel,
              payerName: r.payer?.name || 'Cliente de mostrador',
              payerNif: r.payer?.dni || '',
              base0: r.br.base0,
              base10: r.br.base10,
              iva10: r.br.iva10,
              base21: r.br.base21,
              iva21: r.br.iva21,
              base: r.br.base,
              vat: r.br.iva10 + r.br.iva21,
              total: r.br.total,
              paid: r.paid,
              pending: r.pending,
              payLabel: r.payLabel,
              method: r.inv.method || '',
              corrects: r.inv.corrects || '',
            }));
        }
        function updateIncomeBookInfo() {
          const y = Number($('income-book-year').value);
          const rows = getIncomeBookRows(y);
          const active = rows.filter(r => !r.isCancelled);
          const totBase = active.reduce((s, r) => s + r.base, 0);
          const totVat = active.reduce((s, r) => s + r.vat, 0);
          const totAll = active.reduce((s, r) => s + r.total, 0);
          const cfgLabel = state.clinic?.separateSeriesByActivity ? 'series diferenciadas' : 'serie única';
          $('income-book-info').innerHTML = \`<strong>Ejercicio \${y}:</strong> \${active.length} facturas vigentes (\${rows.length - active.length} anuladas) · Base \${fmtEuro(totBase)} · IVA \${fmtEuro(totVat)} · Total \${fmtEuro(totAll)}<br><span class="text-light-outline">Configuración aplicada: \${escHtml(state.clinic?.legalForm || 'Autónomo (IRPF)')} · \${cfgLabel}.</span>\`;
          $('income-book-download-pdf').disabled = $('income-book-download-csv').disabled = !rows.length;
        }
        $('income-book-pdf-btn').onclick = () => {
          const curY = new Date().getFullYear();
          const yrs = [...new Set([curY, curY - 1, ...indexedInvoices.filter(r => !r.inv.isDraft && r.date).map(r => Number(r.date.slice(0, 4)))])].sort((a, b) => b - a);
          $('income-book-year').innerHTML = yrs.map(y => \`<option value="\${y}">\${y}</option>\`).join('');
          $('income-book-year').value = String(curY);
          updateIncomeBookInfo();
          $('income-book-dialog').showModal();
        };
        $('close-income-book-btn').onclick = $('cancel-income-book-btn').onclick = () => $('income-book-dialog').close();
        $('income-book-year').onchange = updateIncomeBookInfo;
        async function runIncomeBookExport(format) {
          const y = Number($('income-book-year').value);
          const rows = getIncomeBookRows(y);
          if (!rows.length) return;
          const btn = $(format === 'pdf' ? 'income-book-download-pdf' : 'income-book-download-csv');
          const orig = btn.innerHTML;
          btn.disabled = true; btn.textContent = 'Preparando…';
          try {
            await exportIncomeBook({ format, year: y, rows, clinic: state.clinic });
            if (window.showGlobalToast) window.showGlobalToast(\`Libro de Ingresos \${y} descargado (\${format.toUpperCase()})\`);
            $('income-book-dialog').close();
          } catch (e) { console.error(e); notice('No se pudo generar el Libro de Ingresos.'); }
          finally { btn.innerHTML = orig; updateIncomeBookInfo(); }
        }
        $('income-book-download-pdf').onclick = () => runIncomeBookExport('pdf');
        $('income-book-download-csv').onclick = () => runIncomeBookExport('csv');

        // ================= PESTAÑA 2: PRESUPUESTOS =================
        function getFilteredQuotes() {
          const from = $('qt-date-from').value, to = $('qt-date-to').value;
          const words = terms($('qt-search-input').value);
          const stF = $('qt-status-filter').value;
          const cliOk = qtClientFinder.filter();
          const petOk = qtPetFinder.filter();
          return (state.quotes || []).filter(qt => {
            const d = baseBilling.iso(qt.date);
            if (from && (!d || d < from)) return false;
            if (to && (!d || d > to)) return false;
            if (stF !== 'all' && qt.status !== stF) return false;
            if (!petOk(qt.petId)) return false;
            if (!(cliOk(qt.payerClientId) || cliOk(qt.ownerClientId))) return false;
            if (words.length) {
              const cli = getClientById(qt.payerClientId);
              const hay = norm([qt.id, qt.date, qt.validUntil, qt.status, qt.petLabel, qt.notes, cli?.name, cli?.dni, ...(qt.items || []).map(i => i.desc)].join(' '));
              if (!matches(hay, words)) return false;
            }
            return true;
          });
        }

        function renderQuotes() {
          const base = getFilteredQuotes();
          const pendingQ = base.filter(q => q.status === 'Borrador' || q.status === 'Enviado');
          const acceptedQ = base.filter(q => q.status === 'Aceptado');
          const closedQ = base.filter(q => q.status === 'Rechazado' || q.status === 'Caducado');
          const sumQ = arr => fmtEuro(arr.reduce((s, q) => s + calcInvoiceBreakdown(q.items).total, 0));

          $('quotes-summary').innerHTML = [
            ['all', 'Todos los presupuestos', base.length, sumQ(base)],
            ['pending', 'Borrador / Enviado', pendingQ.length, sumQ(pendingQ)],
            ['accepted', 'Aceptados', acceptedQ.length, sumQ(acceptedQ)],
            ['closed', 'Rechazados / Caducados', closedQ.length, sumQ(closedQ)],
          ].map(([k, lbl, cnt, amt]) =>
            '<button type="button" class="box" data-qcard="' + k + '" aria-pressed="' + (qtCard === k) + '"><span>' + lbl + '</span><strong>' + cnt + '</strong><small>' + amt + '</small></button>'
          ).join('');

          const rows = qtCard === 'all' ? base : qtCard === 'pending' ? pendingQ : qtCard === 'accepted' ? acceptedQ : closedQ;
          $('quotes-count').textContent = rows.length + (rows.length === 1 ? ' presupuesto' : ' presupuestos');
          const total = rows.length, pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
          qtPage = Math.min(pages, Math.max(1, qtPage));
          const start = (qtPage - 1) * PAGE_SIZE;

          $('quotes-list').innerHTML = rows.slice(start, start + PAGE_SIZE).map(qt => {
            const cli = getClientById(qt.payerClientId);
            const tot = calcInvoiceBreakdown(qt.items).total;
            const concepts = (qt.items || []).map(i => i.desc).slice(0, 2).join(', ') + ((qt.items || []).length > 2 ? ' (+' + (qt.items.length - 2) + ')' : '');
            const canConvert = qt.status !== 'Rechazado' && qt.status !== 'Caducado';
            return '<article data-quote-id="' + esc(qt.id) + '" class="qt-grid-row clickable hover:bg-light-surface-container-low">'
              + '<div class="font-mono font-semibold text-light-on-surface">' + esc(qt.id) + '<small class="font-normal">' + esc(qt.date) + '</small></div>'
              + '<div class="font-mono text-label-sm text-light-outline">' + esc(qt.validUntil || '—') + '</div>'
              + '<div class="min-w-0"><p class="font-medium text-light-on-surface truncate">' + esc(cli?.name || '—') + '</p><small class="font-mono truncate">' + esc(cli?.dni || '—') + '</small></div>'
              + '<div class="min-w-0"><p class="text-light-on-surface truncate">' + esc(qt.petLabel || '—') + '</p><small class="truncate">' + esc(concepts || 'Sin conceptos') + '</small></div>'
              + '<div class="price">' + fmtEuro(tot) + '</div>'
              + '<div><span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm ' + badgeClassFor(qt.status) + '">' + esc(qt.status) + '</span></div>'
              + '<div class="actions flex justify-end gap-1" data-stop>'
              + '<button type="button" class="btn" data-qact="view" title="Ver PDF ' + esc(qt.id) + '">' + icon('visibility') + '</button>'
              + '<button type="button" class="btn" data-qact="download" title="Descargar PDF ' + esc(qt.id) + '">' + icon('download') + '</button>'
              + (canConvert ? '<button type="button" class="btn primary" data-qact="convert" title="Convertir a borrador de factura">' + icon('transform') + '</button>' : '')
              + '</div></article>';
          }).join('');

          $('quotes-empty').hidden = !!total;
          $('qt-pagination-count').textContent = total ? 'Mostrando ' + (start + 1) + '–' + Math.min(total, start + PAGE_SIZE) + ' de ' + total : 'Mostrando 0 de 0';
          $('qt-page').textContent = qtPage + ' / ' + pages;
          $('qt-prev').disabled = qtPage <= 1;
          $('qt-next').disabled = qtPage >= pages;
        }

        function convertQuoteToDraft(qt) {
          const hasOnlyProducts = qt.items.length > 0 && qt.items.every(i => i.sourceKind === 'product');
          const hasOnlyGrooming = qt.items.length > 0 && qt.items.every(i => i.sourceKind === 'grooming');
          const actId = hasOnlyGrooming ? 'grooming' : hasOnlyProducts ? 'shop' : 'vet';
          const draft = {
            id: 'draft-qt-' + Date.now(),
            activityId: actId,
            isDraft: true,
            documentType: 'Borrador',
            date: baseBilling.day(),
            origin: 'Presupuesto · ' + qt.id,
            ownerClientId: qt.ownerClientId || qt.payerClientId,
            payerClientId: qt.payerClientId,
            petId: qt.petId || null,
            petLabel: qt.petLabel || '—',
            status: 'Borrador',
            method: '—',
            paidAmount: 0,
            items: clone(qt.items || []),
          };
          qt.status = 'Aceptado';
          state.invoices.unshift(draft);
          saveState(state);
          if ($('quote-drawer').open) $('quote-drawer').close();
          activeSection = 'facturacion';
          rebuildInvoiceIndex();
          updateSectionTabs();
          renderBilling();
          openDocDrawer(draft.id);
          notice('Presupuesto ' + qt.id + ' convertido a borrador en Facturación.');
        }

        // --- Drawer / Editor de Presupuesto ---
        function openQuoteDrawer(quoteId) {
          activeQuoteId = quoteId;
          renderQuoteDrawer();
          const dlg = $('quote-drawer');
          if (!dlg.open) dlg.showModal();
        }

        function renderQuoteDrawer() {
          const qt = (state.quotes || []).find(q => q.id === activeQuoteId);
          const dlg = $('quote-drawer');
          if (!qt) { if (dlg.open) dlg.close(); return; }
          const cli = getClientById(qt.payerClientId);
          const br = calcInvoiceBreakdown(qt.items || []);
          const editable = qt.status === 'Borrador' || qt.status === 'Enviado';
          const clientPets = state.pets.filter(p => p.clientId === qt.payerClientId).sort((a, b) => a.name.localeCompare(b.name, 'es'));
          const isShelter = cli?.type === 'Refugio / Protectora';

          $('quote-drawer-badges').innerHTML = '<span class="px-2 py-0.5 rounded-sm text-label-sm ' + badgeClassFor(qt.status) + '">' + esc(qt.status) + '</span>';
          $('quote-drawer-title').textContent = qt.id;
          $('quote-drawer-subtitle').textContent = 'Emitido ' + qt.date + ' · Válido hasta ' + (qt.validUntil || '—');

          const activeServices = (state.services || []).filter(s => s.active !== false);
          const products = state.products || [];

          $('quote-drawer-body').innerHTML = ''
            + '<div class="grid grid-cols-2 gap-3">'
            + '<div><label for="qd-status" class="block text-label-sm text-light-outline mb-1">Estado</label><select id="qd-status" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">'
            + ['Borrador', 'Enviado', 'Aceptado', 'Rechazado', 'Caducado'].map(s => '<option value="' + s + '" ' + (qt.status === s ? 'selected' : '') + '>' + s + '</option>').join('')
            + '</select></div>'
            + '<div><label for="qd-valid" class="block text-label-sm text-light-outline mb-1">Válido hasta</label><input id="qd-valid" type="text" value="' + esc(qt.validUntil || '') + '" ' + (editable ? '' : 'disabled') + ' class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm"></div>'
            + '</div>'
            + '<div class="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant space-y-2.5 text-body-sm">'
            + '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">'
            + '<div><label for="qd-client" class="block text-label-sm text-light-outline mb-1">Cliente</label><select id="qd-client" ' + (editable ? '' : 'disabled') + ' class="w-full h-9 px-2 rounded bg-white border border-light-outline-variant text-body-sm">'
            + [...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es')).map(c => '<option value="' + c.id + '" ' + (c.id === qt.payerClientId ? 'selected' : '') + '>' + esc(c.name) + ' (' + esc(c.dni) + ')</option>').join('')
            + '</select></div>'
            + '<div><label for="qd-pet" class="block text-label-sm text-light-outline mb-1">Mascota</label><select id="qd-pet" ' + (editable ? '' : 'disabled') + ' class="w-full h-9 px-2 rounded bg-white border border-light-outline-variant text-body-sm">'
            + '<option value="">Sin mascota / Lote</option>'
            + clientPets.map(p => '<option value="' + p.id + '" ' + (p.id === qt.petId ? 'selected' : '') + '>' + esc(p.name) + ' (' + esc(p.species) + ')</option>').join('')
            + '</select></div></div>'
            + (isShelter ? '<p class="text-label-sm text-light-primary">Tarifa convenio protectora aplicada automáticamente al seleccionar servicios.</p>' : '')
            + '</div>'
            + '<div class="space-y-2">'
            + '<div class="flex flex-wrap items-center justify-between gap-2"><h2 class="text-title-md text-light-on-surface">Conceptos presupuestados (' + (qt.items || []).length + ')</h2>'
            + (editable && (qt.items || []).length ? renderGlobalDiscountBtnHtml('id="qd-global-disc-btn"', qt.items, false, 'Descuento global') : '')
            + '</div>'
            + '<div class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden">'
            + (qt.items || []).map((it, idx) => {
              const p = calcLinePricing(it);
              const discLine = p.hasDiscount
                ? '<p class="text-[11px] text-status-confirmed-fg mt-0.5 flex items-center gap-1"><span class="px-1.5 py-0 rounded-sm bg-status-confirmed-bg font-mono font-semibold">' + (p.discountPct >= 100 ? 'Gratis' : ('−' + fmtDiscountPct(p.discountPct))) + '</span>' + (p.discountReason ? '<span class="text-light-outline truncate">· ' + esc(p.discountReason) + '</span>' : '') + '</p>'
                : '';
              const amtHtml = p.hasDiscount
                ? '<div class="text-right leading-tight"><strong class="font-mono text-status-confirmed-fg block">' + fmtEuro(p.netTotal) + '</strong><span class="font-mono text-[11px] text-light-outline line-through block">' + fmtEuro(p.grossTotal) + '</span></div>'
                : '<strong class="font-mono">' + fmtEuro(p.netTotal) + '</strong>';
              return '<div class="px-3 py-2 flex items-center justify-between gap-2 text-body-sm bg-white"><div class="min-w-0"><p>' + esc(it.desc) + '</p><small>' + p.qty + ' × ' + fmtEuro(p.unitPvp) + ' · IVA ' + p.iva + '%</small>' + discLine + '</div><div class="flex items-center gap-1.5 shrink-0">' + amtHtml + (editable ? renderDiscountBtnHtml('data-qdisc="' + idx + '"', p, false) + '<button type="button" data-qdel="' + idx + '" class="w-7 h-7 rounded text-light-outline hover:text-status-cancelled-fg flex items-center justify-center" aria-label="Quitar línea">' + icon('delete') + '</button>' : '') + '</div></div>';
            }).join('')
            + '</div>'
            + (editable
              ? '<form id="qd-add-form" class="p-3 rounded bg-light-surface-container-low border border-light-outline-variant space-y-2">'
                + '<div class="grid grid-cols-[120px_minmax(0,1fr)] gap-2"><select id="qd-src-kind" class="h-8 px-2 rounded bg-white border border-light-outline-variant text-label-md"><option value="service">Servicio</option><option value="product">Producto</option><option value="custom">Libre</option></select>'
                + '<select id="qd-catalog-pick" class="h-8 px-2 rounded bg-white border border-light-outline-variant text-body-sm"></select>'
                + '<input id="qd-custom-desc" hidden type="text" placeholder="Descripción del concepto..." class="h-8 px-2 rounded bg-white border border-light-outline-variant text-body-sm"></div>'
                + '<div class="grid grid-cols-[64px_92px_70px_auto] gap-2 items-center">'
                + '<input id="qd-qty" type="number" min="1" value="1" aria-label="Cantidad" class="h-8 px-2 rounded bg-white border border-light-outline-variant font-mono text-body-sm text-right">'
                + '<input id="qd-price" type="number" step="0.01" min="0" aria-label="PVP" placeholder="PVP €" class="h-8 px-2 rounded bg-white border border-light-outline-variant font-mono text-body-sm text-right">'
                + '<select id="qd-iva" aria-label="IVA" class="h-8 px-1 rounded bg-white border border-light-outline-variant text-label-sm"><option value="21">21%</option><option value="10">10%</option><option value="0">0%</option></select>'
                + '<button type="submit" class="btn primary" style="min-height:32px">' + icon('add') + '<span>Añadir</span></button></div></form>'
              : '')
            + '</div>'
            + '<div><label for="qd-notes" class="block text-label-sm text-light-outline mb-1">Observaciones / condiciones</label><textarea id="qd-notes" rows="2" ' + (editable ? '' : 'disabled') + ' class="w-full p-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">' + esc(qt.notes || '') + '</textarea></div>'
            + '<div class="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm">'
            + (br.discountBase > 0.005 ? '<div class="flex justify-between text-status-confirmed-fg"><span>Descuentos (sobre bruto)</span><span class="font-mono">−' + fmtEuro(br.discountBase) + '</span></div>' : '')
            + (br.base0 ? '<div class="flex justify-between"><span class="text-light-outline">Base exenta (0%)</span><span class="font-mono">' + fmtEuro(br.base0) + '</span></div>' : '')
            + (br.base10 ? '<div class="flex justify-between"><span class="text-light-outline">Base / IVA 10%</span><span class="font-mono">' + fmtEuro(br.base10) + ' / ' + fmtEuro(br.iva10) + '</span></div>' : '')
            + (br.base21 ? '<div class="flex justify-between"><span class="text-light-outline">Base / IVA 21%</span><span class="font-mono">' + fmtEuro(br.base21) + ' / ' + fmtEuro(br.iva21) + '</span></div>' : '')
            + '<div class="flex justify-between items-center pt-1.5 border-t border-light-outline-variant"><span class="text-title-md">Total presupuesto</span><span class="font-mono text-headline-md text-light-primary">' + fmtEuro(br.total) + '</span></div>'
            + '</div>';

          $('quote-drawer-footer').innerHTML = ''
            + (qt.status !== 'Rechazado' && qt.status !== 'Caducado' ? '<button type="button" id="qd-convert-btn" class="btn primary w-full">' + icon('transform') + '<span>Convertir a borrador de factura</span></button>' : '')
            + '<div class="flex flex-wrap gap-2">'
            + '<button type="button" id="qd-pdf-view" class="btn flex-1">' + icon('visibility') + '<span>Ver PDF</span></button>'
            + '<button type="button" id="qd-pdf-dl" class="btn flex-1">' + icon('download') + '<span>Descargar PDF</span></button>'
            + '<button type="button" id="qd-del-btn" class="btn danger">' + icon('delete') + '<span>Eliminar</span></button>'
            + '</div>';

          $('qd-status').onchange = e => { qt.status = e.target.value; saveState(state); renderQuotes(); renderQuoteDrawer(); };
          $('qd-valid').onchange = e => { qt.validUntil = e.target.value.trim(); saveState(state); renderQuotes(); };
          $('qd-notes').onchange = e => { qt.notes = e.target.value.trim(); saveState(state); };
          $('qd-client').onchange = e => {
            qt.payerClientId = e.target.value; qt.ownerClientId = e.target.value;
            const fp = state.pets.find(p => p.clientId === e.target.value);
            qt.petId = fp ? fp.id : null;
            qt.petLabel = fp ? fp.name + ' (' + fp.species + ')' : '—';
            saveState(state); renderQuotes(); renderQuoteDrawer();
          };
          $('qd-pet').onchange = e => {
            const p = getPetById(e.target.value);
            qt.petId = p ? p.id : null;
            qt.petLabel = p ? p.name + ' (' + p.species + ')' : '—';
            saveState(state); renderQuotes();
          };
          $('qd-global-disc-btn')?.addEventListener('click', () => {
            if (!editable || !(qt.items || []).length) return;
            openGlobalDiscountModal({
              title: 'Descuento global del presupuesto',
              subtitle: qt.items.length + (qt.items.length === 1 ? ' concepto' : ' conceptos') + ' · Tarifa ' + fmtEuro(calcInvoiceBreakdown(qt.items).grossTotal),
              items: qt.items,
              onApply(res) {
                qt.items.forEach(it => applyDiscountToLine(it, res));
                saveState(state); renderQuotes(); renderQuoteDrawer();
              },
            });
          });
          $('quote-drawer-body').querySelectorAll('[data-qdisc]').forEach(b => {
            b.onclick = () => {
              const idx = Number(b.dataset.qdisc);
              const it = qt.items[idx];
              if (!it) return;
              openLineDiscountModal({
                item: it,
                onApply(res) {
                  applyDiscountToLine(it, res);
                  saveState(state); renderQuotes(); renderQuoteDrawer();
                },
              });
            };
          });
          $('quote-drawer-body').querySelectorAll('[data-qdel]').forEach(b => {
            b.onclick = () => {
              if (qt.items.length <= 1) return;
              qt.items.splice(Number(b.dataset.qdel), 1);
              saveState(state); renderQuotes(); renderQuoteDrawer();
            };
          });

          if (editable) {
            const kindSel = $('qd-src-kind'), catSel = $('qd-catalog-pick'), customInp = $('qd-custom-desc');
            const syncCatalog = () => {
              const k = kindSel.value;
              catSel.hidden = k === 'custom';
              customInp.hidden = k !== 'custom';
              if (k === 'service') {
                catSel.innerHTML = activeServices.map(s => {
                  const pr = (isShelter && s.shelterPvp != null) ? Number(s.shelterPvp) : Number(s.pvp);
                  return '<option value="' + esc(s.id) + '" data-pvp="' + pr + '" data-iva="' + (s.iva ?? 21) + '" data-groom="' + (/peluquer/i.test(s.type) ? '1' : '') + '">' + esc(s.name) + ' · ' + fmtEuro(pr) + '</option>';
                }).join('');
              } else if (k === 'product') {
                catSel.innerHTML = products.map(p => '<option value="' + esc(p.id) + '" data-pvp="' + p.pvp + '" data-iva="' + (p.iva ?? 21) + '">' + esc(p.name) + ' · ' + fmtEuro(p.pvp) + '</option>').join('');
              }
              if (k !== 'custom' && catSel.selectedOptions[0]) {
                $('qd-price').value = Number(catSel.selectedOptions[0].dataset.pvp || 0).toFixed(2);
                $('qd-iva').value = catSel.selectedOptions[0].dataset.iva || '21';
              }
            };
            kindSel.onchange = syncCatalog;
            catSel.onchange = () => {
              const o = catSel.selectedOptions[0];
              if (o) { $('qd-price').value = Number(o.dataset.pvp || 0).toFixed(2); $('qd-iva').value = o.dataset.iva || '21'; }
            };
            syncCatalog();
            $('qd-add-form').onsubmit = e => {
              e.preventDefault();
              const k = kindSel.value;
              let desc = '', sourceKind = k;
              if (k === 'custom') {
                desc = customInp.value.trim();
              } else {
                const o = catSel.selectedOptions[0];
                if (!o) return;
                desc = o.textContent.split(' · ')[0].trim();
                if (k === 'service' && o.dataset.groom === '1') sourceKind = 'grooming';
              }
              if (!desc) return;
              qt.items.push({ desc, qty: Math.max(1, Number($('qd-qty').value) || 1), unitPrice: Number($('qd-price').value) || 0, iva: Number($('qd-iva').value), sourceKind });
              saveState(state); renderQuotes(); renderQuoteDrawer();
            };
          }

          $('qd-convert-btn')?.addEventListener('click', () => convertQuoteToDraft(qt));
          $('qd-pdf-view')?.addEventListener('click', () => showPdf([{ ...qt, isQuote: true }], true));
          $('qd-pdf-dl')?.addEventListener('click', () => showPdf([{ ...qt, isQuote: true }], false));
          $('qd-del-btn')?.addEventListener('click', () => {
            askConfirm({
              title: '¿Eliminar presupuesto ' + qt.id + '?',
              message: 'Se eliminará definitivamente el presupuesto seleccionado.',
              acceptLabel: 'Eliminar presupuesto',
              onAccept() {
                state.quotes = state.quotes.filter(x => x.id !== qt.id);
                saveState(state); dlg.close(); updateSectionTabs(); renderQuotes();
              },
            });
          });
        }

        // --- Eventos de Presupuestos ---
        $('quotes-summary').onclick = e => {
          const b = e.target.closest('[data-qcard]');
          if (!b) return;
          qtCard = b.dataset.qcard; qtPage = 1; renderQuotes();
        };
        for (const id of ['qt-date-from', 'qt-date-to', 'qt-search-input', 'qt-status-filter']) {
          $(id).oninput = () => { qtPage = 1; renderQuotes(); };
        }
        $('qt-reset').onclick = () => {
          $('qt-date-from').value = ''; $('qt-date-to').value = '';
          $('qt-search-input').value = ''; $('qt-status-filter').value = 'all';
          qtCard = 'all'; qtPage = 1; qtClientFinder.clear(); qtPetFinder.clear(); renderQuotes();
        };
        $('qt-prev').onclick = () => { qtPage--; renderQuotes(); };
        $('qt-next').onclick = () => { qtPage++; renderQuotes(); };
        $('quotes-list').onclick = e => {
          const art = e.target.closest('article[data-quote-id]');
          if (!art) return;
          const qt = (state.quotes || []).find(q => q.id === art.dataset.quoteId);
          if (!qt) return;
          const actBtn = e.target.closest('[data-qact]');
          if (actBtn) {
            const act = actBtn.dataset.qact;
            if (act === 'view') showPdf([{ ...qt, isQuote: true }], true);
            else if (act === 'download') showPdf([{ ...qt, isQuote: true }], false);
            else if (act === 'convert') convertQuoteToDraft(qt);
            return;
          }
          openQuoteDrawer(qt.id);
        };
        $('new-quote-btn').onclick = () => {
          const today = baseBilling.day();
          const validDate = new Date(); validDate.setDate(validDate.getDate() + 30);
          const id = drafts.nextNumber(state, { docKind: 'quote', dateIso: today });
          const firstCli = state.clients[0];
          const firstPet = state.pets.find(p => p.clientId === firstCli.id);
          const newQt = {
            id,
            date: formatIsoDateEs(today),
            validUntil: formatIsoDateEs(baseBilling.day(validDate)),
            ownerClientId: firstCli.id,
            payerClientId: firstCli.id,
            petId: firstPet ? firstPet.id : null,
            petLabel: firstPet ? firstPet.name + ' (' + firstPet.species + ')' : '—',
            status: 'Borrador',
            notes: 'Validez 30 días. Los importes incluyen IVA.',
            items: [{ desc: 'Consulta clínica general', qty: 1, unitPrice: 38.0, iva: 21 }],
          };
          state.quotes.unshift(newQt);
          saveState(state);
          updateSectionTabs();
          renderQuotes();
          openQuoteDrawer(newQt.id);
        };
        $('close-quote-drawer').onclick = () => $('quote-drawer').close();

        // --- Cambio de pestañas superiores ---
        document.querySelectorAll('.section-tab-btn').forEach(btn => {
          btn.onclick = () => {
            if (activeSection === btn.dataset.section) return;
            activeSection = btn.dataset.section;
            updateSectionTabs();
            if (activeSection === 'facturacion') renderBilling();
            else renderQuotes();
          };
        });

        // --- Inicialización y parámetros URL (?clientId=... / ?invoiceId=... / ?tab=presupuestos) ---
        rebuildInvoiceIndex();
        const paramClientId = urlParams.get('clientId');
        const paramInvId = urlParams.get('invoiceId');
        if (paramClientId) billClientFinder.setById(paramClientId);
        updateSectionTabs();
        if (activeSection === 'facturacion') renderBilling();
        else renderQuotes();
        if (paramInvId && invLookup.has(paramInvId)) {
          openDocDrawer(paramInvId);
        }
      })();
    </script>
  </body>
</html>`;

writeScreen("screens/facturacion/Facturacion.html", facturacionHtml);
