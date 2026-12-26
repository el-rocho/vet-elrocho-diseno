import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderHead,
  renderSidebar,
  renderHeader,
  renderPreviewModalHtml,
  renderCoreRuntimeJs,
} from "./common_v2.mjs";
import { exportIncomeBook } from "./income_book_export.mjs";
import { exportAnnualExpensesBook, exportAssetsBook } from "./expenses_export.mjs";
import { exportStockValuation } from "./stock_export.mjs";
import { exportRxBook } from "./rx_book_export.mjs";
import { buildMedTransactionsData, exportMedRegisterBook } from "./med_books_export.mjs";
import { buildModel347Data, exportModel347 } from "./model347_export.mjs";
import { exportGenericReport, exportPriceListDocument } from "./reports_export.mjs";
import { buildAnalyticsModule } from "./reports_analytics.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(__dirname, "../../prototype");

function writeScreen(relPath, html) {
  const full = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
  console.log("Generated:", relPath, Buffer.byteLength(html, "utf8"), "bytes");
}

const informesHtml = `${renderHead("Informes")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <style>
      #informes-app { container-type: inline-size; font-size: 14px; --rule: #dae2ec; --blue: #164f8c; --teal: #005c55; --pale: #edf5ff; }
      #informes-app [hidden], dialog [hidden] { display: none !important; }
      #informes-app .box { border: 1px solid var(--rule); background: #fff; border-radius: 10px; }
      #informes-app .material-symbols-outlined, dialog .material-symbols-outlined { font-size: 19px; vertical-align: middle; }
      #informes-app :focus-visible, dialog :focus-visible { outline: 2px solid #337dc5; outline-offset: 2px; }
      #informes-app .btn, dialog .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid #ccd9e7; padding: 0 12px; min-height: 34px; background: #fff; color: var(--blue); border-radius: 6px; font-size: 13px; font-weight: 600; white-space: nowrap; transition: background .12s, border-color .12s; }
      #informes-app .btn:hover:enabled, dialog .btn:hover:enabled { background: var(--pale); border-color: #6292c6; }
      #informes-app .btn.primary, dialog .btn.primary { color: #fff; background: var(--blue); border-color: var(--blue); }
      #informes-app .btn.primary:hover:enabled, dialog .btn.primary:hover:enabled { background: #103e6f; }
      #informes-app .btn:disabled, dialog .btn:disabled { opacity: .45; cursor: default; }

      /* Pestañas superiores unificadas (Modern Web Guidance: single-row scrollable, ::after underline) */
      .rtab-list { display: flex; flex-wrap: nowrap; overflow-x: auto; gap: 22px; border-bottom: 1px solid var(--rule); scrollbar-width: none; }
      .rtab-list::-webkit-scrollbar { display: none; }
      .rtab-btn { position: relative; flex: none; padding: 0 2px 10px; display: inline-flex; align-items: center; gap: 7px; color: #546676; white-space: nowrap; transition: color .12s; }
      .rtab-btn:hover { color: #1a2d3d; }
      .rtab-btn[aria-selected="true"] { color: var(--blue); }
      .rtab-btn[aria-selected="true"]::after { content: ""; position: absolute; inset: auto 0 0; border-block-end: 2px solid var(--blue); }
      .rtab-count { padding: 1px 6px; border-radius: 4px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; background: #edf1f6; color: #4c6072; }
      .rtab-btn[aria-selected="true"] .rtab-count { background: #dcebfa; color: var(--blue); }

      /* Tarjetas de catálogo de informes */
      .report-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
      .report-card { border: 1px solid var(--rule); background: #fff; border-radius: 10px; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; transition: border-color .14s, box-shadow .14s; }
      .report-card.clickable:hover { border-color: #6b99c9; box-shadow: 0 4px 16px rgba(22, 79, 140, .08); }
      .report-card.upcoming { background: #f8fafc; border-style: dashed; border-color: #cbd7e3; }
      .rc-icon { width: 34px; height: 34px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
      .rc-icon.blue { background: #e8f1fb; color: #164f8c; }
      .rc-icon.teal { background: #e5f4f2; color: #005c55; }
      .rc-icon.amber { background: #fef3df; color: #9a5400; }
      .rc-icon.purple { background: #f3ecff; color: #5b3391; }
      .rc-icon.red { background: #fdecec; color: #991b1b; }
      .rc-icon.slate { background: #edf1f5; color: #4a5d6e; }

      .pill { display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 999px; font-size: 11px; font-weight: 600; white-space: nowrap; }
      .pill-blue { background: #e8f1fb; color: #164f8c; }
      .pill-teal { background: #e5f4f2; color: #005c55; }
      .pill-amber { background: #fef3df; color: #92400e; }
      .pill-slate { background: #edf1f6; color: #4a5d6e; }
      .pill-green { background: #e6f6ee; color: #146342; }
      .pill-red { background: #fdecec; color: #991b1b; }

      .fiscal-pill { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #edf4fb; color: #164f8c; border: 1px solid #cce0f4; }
      .tax-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
      .tax-card { border: 1px solid var(--rule); border-radius: 8px; padding: 12px 14px; background: #fbfdff; font-variant-numeric: tabular-nums; }
      .tax-card .bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .kpi-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
      .kpi-card { border: 1px solid var(--rule); background: #fff; border-radius: 10px; padding: 13px 15px; font-variant-numeric: tabular-nums; }

      /* Diálogos modales (Modern Web Guidance: overscroll-behavior + backdrop) */
      dialog:modal { overscroll-behavior: contain; }
      dialog::backdrop { background: rgba(18, 38, 63, 0.42); overflow: hidden; overscroll-behavior: contain; }
      dialog.rd { margin: auto; padding: 22px; background: #fff; border-radius: 12px; color: #1d3142; width: min(680px, 95vw); max-height: 92dvh; overflow: auto; box-shadow: 0 18px 70px rgba(17, 38, 70, 0.25); border: 1px solid #d7e2ee; }
      dialog.rd.wide { width: min(1080px, 96vw); }
      dialog.rd :is(input:not([type="checkbox"]):not([type="radio"]), select) { border: 1px solid #cbd6e3; background: #fff; border-radius: 6px; height: 34px; font-size: 13px; padding: 0 9px; width: 100%; }
      dialog.rd label.field { display: block; font-size: 12px; font-weight: 600; color: #435769; }
      dialog.rd label.field > :is(input, select) { margin-top: 4px; font-weight: 400; color: #1b2f40; }

      /* Tablas responsivas accesibles */
      .table-wrap { overflow: auto; max-inline-size: 100%; border: 1px solid var(--rule); border-radius: 8px; }
      .table-wrap table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 12.5px; font-variant-numeric: tabular-nums; text-align: left; }
      .table-wrap thead { position: sticky; inset-block-start: 0; z-index: 1; background: #f2f6fa; }
      .table-wrap th { padding: 8px 10px; font-size: 11.5px; font-weight: 700; color: #465b6e; border-bottom: 1px solid var(--rule); white-space: nowrap; }
      .table-wrap td { padding: 7px 10px; border-bottom: 1px solid #edf2f7; vertical-align: top; }
      .table-wrap .num { text-align: right; white-space: nowrap; }

      @container (max-width: 1100px) {
        .report-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .tax-grid { grid-template-columns: 1fr; }
        .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @container (max-width: 700px) {
        .report-grid { grid-template-columns: 1fr; }
        .kpi-grid { grid-template-columns: 1fr; }
      }
    </style>

    <div class="min-h-screen flex">
${renderSidebar("informes")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <section id="informes-app" class="max-w-[1600px] mx-auto space-y-4">
            <!-- Cabecera + Buscador universal de informes -->
            <header class="flex flex-wrap items-start justify-between gap-3">
              <div class="space-y-1">
                <h1 class="font-headline text-headline-lg text-light-on-surface">Informes</h1>
                <div id="reports-fiscal-scope" class="flex flex-wrap items-center gap-2"></div>
              </div>
              <div class="relative w-full sm:w-[370px]">
                <span class="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-light-outline pointer-events-none" aria-hidden="true">search</span>
                <input id="reports-search-input" type="search" aria-label="Buscar informe, libro, modelo AEAT o tarifa" placeholder="Buscar informe, modelo AEAT, libro o tarifa…" class="w-full h-9 pl-9 pr-3 rounded-md bg-white border border-light-outline-variant text-body-sm focus:border-light-primary" />
              </div>
            </header>

            <!-- Pestañas superiores unificadas -->
            <div role="tablist" aria-label="Categorías de informes" class="rtab-list" id="reports-tablist">
              <button type="button" role="tab" id="rtab-aeat" data-rtab="aeat" aria-selected="true" class="rtab-btn font-headline text-title-md">
                <span class="material-symbols-outlined">account_balance</span>
                <span>AEAT</span>
                <span class="rtab-count">10</span>
              </button>
              <button type="button" role="tab" id="rtab-libros" data-rtab="libros" aria-selected="false" class="rtab-btn font-headline text-title-md">
                <span class="material-symbols-outlined">menu_book</span>
                <span>Libros Oficiales</span>
                <span class="rtab-count">7</span>
              </button>
              <button type="button" role="tab" id="rtab-gestion" data-rtab="gestion" aria-selected="false" class="rtab-btn font-headline text-title-md">
                <span class="material-symbols-outlined">analytics</span>
                <span>Gestión económica</span>
                <span class="rtab-count">9</span>
              </button>
              <button type="button" role="tab" id="rtab-directorios" data-rtab="directorios" aria-selected="false" class="rtab-btn font-headline text-title-md">
                <span class="material-symbols-outlined">contacts</span>
                <span>Directorios</span>
                <span class="rtab-count">4</span>
              </button>
              <button type="button" role="tab" id="rtab-analisis" data-rtab="analisis" aria-selected="false" class="rtab-btn font-headline text-title-md">
                <span class="material-symbols-outlined">monitoring</span>
                <span>Análisis y Gráficos</span>
                <span class="rtab-count">7</span>
              </button>
            </div>

            <!-- Resultados instantáneos del buscador universal (cruza todas las pestañas) -->
            <section id="reports-search-view" hidden class="space-y-3" aria-label="Resultados de búsqueda de informes">
              <div class="flex items-center justify-between gap-2">
                <p id="reports-search-meta" class="text-body-sm text-light-on-surface-variant font-medium"></p>
                <button type="button" id="reports-search-clear" class="text-label-md text-light-primary hover:underline">Limpiar búsqueda</button>
              </div>
              <div id="reports-search-grid" class="report-grid"></div>
            </section>

            <!-- ================= PESTAÑA 1: AEAT ================= -->
            <div id="rpanel-aeat" role="tabpanel" aria-labelledby="rtab-aeat">
              <div class="space-y-5">
                <!-- Tarjeta resumen de bases y cuotas (trasladada desde Almacén -> Gastos) -->
                <section id="taxModelsCard" class="box p-4 space-y-3" aria-label="Resumen de bases y cuotas para modelos fiscales">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 class="font-headline text-title-md text-light-on-surface flex items-center gap-1.5">
                        <span class="material-symbols-outlined text-light-primary">calculate</span>
                        <span>Resumen de bases y cuotas para modelos fiscales</span>
                      </h2>
                      <p id="taxModelsSubtitle" class="text-label-sm text-light-outline">Cálculo orientativo según la configuración fiscal de la clínica.</p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                      <label class="flex items-center gap-1.5 text-xs font-semibold text-light-on-surface-variant">Ejercicio
                        <select id="taxModelsYear" class="h-8 px-2 rounded border border-light-outline-variant bg-white font-mono text-xs"></select>
                      </label>
                      <label class="flex items-center gap-1.5 text-xs font-semibold text-light-on-surface-variant">Periodo
                        <select id="taxModelsPeriod" class="h-8 px-2 rounded border border-light-outline-variant bg-white text-xs"></select>
                      </label>
                    </div>
                  </div>
                  <div id="taxModelsGrid" class="tax-grid"></div>
                  <p id="taxModelsFootnote" class="text-label-sm text-light-outline">Importes orientativos para revisión con asesoría fiscal. El Modelo 130 muestra el acumulado desde el 1 de enero hasta el trimestre seleccionado; la casilla 43 (regularización bienes de inversión) se incorpora en el 4.º trimestre y en el ejercicio completo.</p>
                </section>

                <div id="aeat-company-note" hidden class="p-3.5 rounded-lg border border-blue-200 bg-blue-50/70 text-body-sm text-blue-950 flex items-start gap-2.5">
                  <span class="material-symbols-outlined text-blue-800 shrink-0 mt-0.5">info</span>
                  <div>
                    <strong>Clínica configurada como Sociedad Mercantil:</strong> la declaración del Impuesto sobre Sociedades requiere contabilidad mercantil completa (PGC, Balance y Cuenta de Pérdidas y Ganancias) y se tramita con la asesoría fiscal a partir de los Libros Oficiales y Resúmenes Anuales exportados desde esta aplicación.
                  </div>
                </div>

                <section class="space-y-2.5">
                  <div>
                    <h2 class="font-headline text-title-md text-light-on-surface">Declaraciones trimestrales / periódicas</h2>
                    <p id="aeat-quarterly-subtitle" class="text-label-sm text-light-outline">Autoliquidaciones periódicas de IVA, IRPF, retenciones y operaciones intracomunitarias.</p>
                  </div>
                  <div id="aeat-quarterly-grid" class="report-grid"></div>
                </section>

                <section class="space-y-2.5">
                  <div>
                    <h2 class="font-headline text-title-md text-light-on-surface">Declaraciones anuales e informativas</h2>
                    <p class="text-label-sm text-light-outline">El Modelo 347 reúne en un único informe la Clave A (compras a proveedores) y la Clave B (ventas a clientes).</p>
                  </div>
                  <div id="aeat-annual-grid" class="report-grid"></div>
                </section>
              </div>
            </div>

            <!-- ================= PESTAÑA 2: LIBROS OFICIALES ================= -->
            <div id="rpanel-libros" role="tabpanel" aria-labelledby="rtab-libros" hidden>
              <div class="space-y-5">
                <section class="space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 class="font-headline text-title-md text-light-on-surface">Libros fiscales y contables obligatorios (AEAT)</h2>
                      <p class="text-label-sm text-light-outline">Adaptados a la configuración de facturación y régimen fiscal definidos en Configuración → Clínica. También accesibles desde sus pantallas de origen.</p>
                    </div>
                    <span class="pill pill-blue">PDF · CSV</span>
                  </div>
                  <div id="books-fiscal-grid" class="report-grid"></div>
                </section>

                <section class="space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 class="font-headline text-title-md text-light-on-surface">Registros sanitarios veterinarios (Sanidad / Agricultura)</h2>
                      <p class="text-label-sm text-light-outline">Trazabilidad de recetas, sustancias controladas y registro informatizado de transacciones (RD 666/2023 · conservación obligatoria 5 años).</p>
                    </div>
                    <span class="pill pill-teal">PDF · CSV</span>
                  </div>
                  <div id="books-sanitary-grid" class="report-grid"></div>
                </section>
              </div>
            </div>

            <!-- ================= PESTAÑA 3: GESTIÓN ECONÓMICA ================= -->
            <div id="rpanel-gestion" role="tabpanel" aria-labelledby="rtab-gestion" hidden>
              <div class="space-y-5">
                <section class="space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 class="font-headline text-title-md text-light-on-surface">Resúmenes anuales y cuadros de apoyo fiscal</h2>
                      <p class="text-label-sm text-light-outline">Información resumida y estructurada para la confección de modelos fiscales, cierres y revisiones con asesoría.</p>
                    </div>
                    <span class="pill pill-blue">PDF · CSV</span>
                  </div>
                  <div id="mgmt-summaries-grid" class="report-grid"></div>
                </section>

                <section class="space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 class="font-headline text-title-md text-light-on-surface">Listados operativos de facturación y almacén</h2>
                      <p class="text-label-sm text-light-outline">Listados filtrables por fechas, actividad, estado, proveedor o existencias disponibles.</p>
                    </div>
                    <span class="pill pill-teal">PDF · CSV</span>
                  </div>
                  <div id="mgmt-lists-grid" class="report-grid"></div>
                </section>

                <section class="space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 class="font-headline text-title-md text-light-on-surface">Listas de precios dinámicas imprimibles</h2>
                      <p class="text-label-sm text-light-outline">Actualizadas automáticamente a partir del catálogo actual de servicios, peluquería, productos y medicamentos. Lista general (PVP) y listas independientes por cada tarifa configurada.</p>
                    </div>
                    <span class="pill pill-blue">PDF vertical · CSV</span>
                  </div>
                  <div id="dir-prices-grid" class="report-grid"></div>
                </section>
              </div>
            </div>

            <!-- ================= PESTAÑA 4: DIRECTORIOS ================= -->
            <div id="rpanel-directorios" role="tabpanel" aria-labelledby="rtab-directorios" hidden>
              <div class="space-y-5">
                <section class="space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 class="font-headline text-title-md text-light-on-surface">Directorios maestros</h2>
                      <p class="text-label-sm text-light-outline">Listados filtrables y descargables de clientes, mascotas, proveedores y usuarios / personal de la clínica.</p>
                    </div>
                    <span class="pill pill-teal">PDF · CSV</span>
                  </div>
                  <div id="dir-masters-grid" class="report-grid"></div>
                </section>
              </div>
            </div>

            <!-- ================= PESTAÑA 5: ANÁLISIS Y GRÁFICOS ================= -->
            <div id="rpanel-analisis" role="tabpanel" aria-labelledby="rtab-analisis" hidden>
              <div class="space-y-5">
                <!-- Barra de control del cuadro de mando -->
                <section class="box p-3.5 flex flex-wrap items-center justify-between gap-3" aria-label="Filtros del cuadro de mando">
                  <div class="flex flex-wrap items-center gap-3">
                    <div>
                      <h2 class="font-headline text-title-md text-light-on-surface flex items-center gap-1.5">
                        <span class="material-symbols-outlined text-light-primary">monitoring</span>
                        <span>Cuadro de mando de empresa</span>
                      </h2>
                      <p class="text-[11.5px] text-light-outline">Indicadores financieros, clínicos, equipo, clientes y almacén en tiempo real.</p>
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <label class="flex items-center gap-1.5 text-xs font-semibold text-light-on-surface-variant">Periodo
                      <select id="an-year-filter" class="h-8 px-2 rounded border border-light-outline-variant bg-white font-mono text-xs"></select>
                    </label>
                    <label class="flex items-center gap-1.5 text-xs font-semibold text-light-on-surface-variant">Actividad
                      <select id="an-act-filter" class="h-8 px-2 rounded border border-light-outline-variant bg-white text-xs"></select>
                    </label>
                    <button type="button" id="an-pdf-btn" class="btn" style="min-height:32px;font-size:12.5px"><span class="material-symbols-outlined" style="font-size:16px">picture_as_pdf</span><span>Resumen PDF</span></button>
                    <button type="button" id="an-csv-btn" class="btn primary" style="min-height:32px;font-size:12.5px"><span class="material-symbols-outlined" style="font-size:16px">table_view</span><span>Indicadores CSV</span></button>
                  </div>
                </section>

                <!-- 6 KPIs ejecutivos -->
                <div id="analysis-kpi-strip" class="kpi-grid"></div>

                <!-- Gráficos interactivos SVG -->
                <div id="analysis-charts-container" class="space-y-4"></div>

                <!-- 7 Informes de análisis operativo y seguimiento (activos PDF · CSV) -->
                <section class="space-y-2.5 pt-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 class="font-headline text-title-md text-light-on-surface">Informes de análisis operativo y seguimiento</h2>
                      <p class="text-label-sm text-light-outline">Informes detallados y descargables de morosidad, caja, productividad clínica, presupuestos, descuentos, control preventivo y márgenes.</p>
                    </div>
                    <span class="pill pill-blue">PDF · CSV</span>
                  </div>
                  <div id="mgmt-ops-grid" class="report-grid"></div>
                </section>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>

    <!-- ================= MODAL: MODELO 347 UNIFICADO (CLAVE A + CLAVE B) ================= -->
    <dialog id="m347-dialog" class="rd wide" closedby="any" aria-labelledby="m347-title">
      <div class="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 id="m347-title" class="font-headline text-headline-md text-light-on-surface">Informe Modelo 347 · Operaciones con Terceros</h2>
          <p class="text-label-sm text-light-outline mt-0.5">Operaciones anuales superiores a 3.005,06 € (IVA incluido) con desglose trimestral, unificando Clave A (Compras/Proveedores) y Clave B (Ventas/Clientes).</p>
        </div>
        <button type="button" id="m347-close" aria-label="Cerrar" class="btn px-2"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div class="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant mb-3 text-body-sm">
        <label class="flex items-center gap-2 font-semibold text-xs">Ejercicio
          <select id="m347-year" style="width:92px;height:32px" class="font-mono"></select>
        </label>
        <label class="flex items-center gap-2 font-semibold text-xs">Ámbito
          <select id="m347-mode" style="width:230px;height:32px">
            <option value="both">Completo · Claves A y B</option>
            <option value="expenses">Solo Compras / Gastos (Clave A)</option>
            <option value="income">Solo Ventas / Ingresos (Clave B)</option>
          </select>
        </label>
        <label class="flex items-center gap-1.5 cursor-pointer text-xs"><input type="checkbox" id="m347-excl-ret" checked><span>Excluir con retención IRPF (180/190)</span></label>
        <label class="flex items-center gap-1.5 cursor-pointer text-xs"><input type="checkbox" id="m347-excl-intra" checked><span>Excluir intracomunitarias (349)</span></label>
        <label class="flex items-center gap-1.5 cursor-pointer text-xs"><input type="checkbox" id="m347-all"><span>Mostrar también &le; 3.005,06 €</span></label>
      </div>
      <div id="m347-summary" class="grid sm:grid-cols-3 gap-3 mb-3"></div>
      <div class="table-wrap mb-4" tabindex="0" role="region" aria-label="Detalle Modelo 347" style="max-height:44dvh">
        <table>
          <thead>
            <tr>
              <th>NIF / CIF</th>
              <th>Tercero (Proveedor / Cliente)</th>
              <th>Prov.</th>
              <th>Clave</th>
              <th class="num">Fact.</th>
              <th class="num">1T</th>
              <th class="num">2T</th>
              <th class="num">3T</th>
              <th class="num">4T</th>
              <th class="num">Total anual</th>
              <th class="num">Efectivo / Nota</th>
            </tr>
          </thead>
          <tbody id="m347-rows"></tbody>
        </table>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
        <span class="text-label-sm text-light-outline">Documento orientativo. Excluye borradores, facturas anuladas y asientos internos de amortización.</span>
        <div class="flex items-center gap-2">
          <button type="button" id="m347-pdf" class="btn"><span class="material-symbols-outlined">picture_as_pdf</span>Descargar PDF</button>
          <button type="button" id="m347-csv" class="btn primary"><span class="material-symbols-outlined">table_view</span>Descargar CSV</button>
        </div>
      </div>
    </dialog>

    <!-- ================= MODAL UNIVERSAL DE CONFIGURACIÓN, VISTA PREVIA Y DESCARGA (PDF / CSV) ================= -->
    <dialog id="report-runner-dialog" class="rd wide" closedby="any" aria-labelledby="rr-title">
      <div class="flex items-start justify-between gap-3 mb-3">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h2 id="rr-title" class="font-headline text-headline-md text-light-on-surface">Informe</h2>
            <span id="rr-badge" class="pill pill-blue"></span>
          </div>
          <p id="rr-desc" class="text-label-sm text-light-outline mt-0.5"></p>
        </div>
        <button type="button" id="rr-close" aria-label="Cerrar" class="btn px-2"><span class="material-symbols-outlined">close</span></button>
      </div>

      <div id="rr-filters" class="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant mb-3 grid sm:grid-cols-2 lg:grid-cols-4 gap-3"></div>
      <div id="rr-summary" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3"></div>
      <div id="rr-preview-wrap" class="table-wrap mb-4" tabindex="0" role="region" aria-label="Vista previa del informe" style="max-height:40dvh">
        <table>
          <thead id="rr-thead"></thead>
          <tbody id="rr-tbody"></tbody>
        </table>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
        <span id="rr-foot-note" class="text-label-sm text-light-outline"></span>
        <div class="flex items-center gap-2">
          <button type="button" id="rr-cancel" class="btn">Cerrar</button>
          <button type="button" id="rr-pdf" class="btn"><span class="material-symbols-outlined">picture_as_pdf</span>Descargar PDF</button>
          <button type="button" id="rr-csv" class="btn primary"><span class="material-symbols-outlined">table_view</span>Descargar CSV</button>
        </div>
      </div>
    </dialog>

${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

${exportIncomeBook.toString()}
${exportAnnualExpensesBook.toString()}
${exportAssetsBook.toString()}
${exportStockValuation.toString()}
${exportRxBook.toString()}
${buildMedTransactionsData.toString()}
${exportMedRegisterBook.toString()}
${buildModel347Data.toString()}
${exportModel347.toString()}
${exportGenericReport.toString()}
${exportPriceListDocument.toString()}
${buildAnalyticsModule.toString()}

      // Fallback light-dismiss para navegadores sin HTMLDialogElement.closedBy (Safari)
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        document.querySelectorAll('dialog[closedby="any"]').forEach(d => {
          d.addEventListener('click', (event) => {
            if (event.target !== d) return;
            const rect = d.getBoundingClientRect();
            const inside = rect.top <= event.clientY && event.clientY <= rect.top + rect.height && rect.left <= event.clientX && event.clientX <= rect.left + rect.width;
            if (!inside) d.close();
          });
        });
      }

      (function informesApp() {
        const $ = id => document.getElementById(id);
        const esc = escHtml;
        const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
        const cents = n => Math.round((Number(n) || 0) * 100);
        const eur = n => r2(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
        const moneyCents = c => eur((Number(c) || 0) / 100);
        const signedMoneyCents = c => {
          const n = Number(c) || 0;
          if (n > 0) return '+' + moneyCents(n);
          if (n < 0) return '-' + moneyCents(Math.abs(n));
          return moneyCents(0);
        };
        const csvNum = n => r2(n).toFixed(2).replace('.', ',');
        const monthsEs = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
        const monthsShort = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
        const pad2 = n => String(n).padStart(2, '0');
        const now = new Date();
        const curY = now.getFullYear();
        const curM = now.getMonth() + 1;
        const curQ = Math.ceil(curM / 3);
        const todayIso = \`\${curY}-\${pad2(curM)}-\${pad2(now.getDate())}\`;

        function normIso(d) {
          if (!d) return '';
          const s = String(d).trim();
          if (/^\\d{4}-\\d{2}-\\d{2}/.test(s)) return s.slice(0, 10);
          const m = s.match(/^(\\d{2})\\/(\\d{2})\\/(\\d{4})/);
          if (m) return \`\${m[3]}-\${m[2]}-\${m[1]}\`;
          const p = s.toLowerCase().split(/\\s+/);
          if (p.length >= 3) {
            const mi = monthsShort.findIndex(x => p[1].startsWith(x));
            if (mi >= 0) return \`\${p[2]}-\${pad2(mi + 1)}-\${pad2(Number(p[0]) || 1)}\`;
          }
          return '';
        }
        function fmtDateEs(d) {
          const iso = normIso(d);
          if (!iso) return d || '—';
          return \`\${iso.slice(8, 10)}/\${iso.slice(5, 7)}/\${iso.slice(0, 4)}\`;
        }
        const qOfMonth = m => Math.ceil((Number(m) || 1) / 3);

        const clinicCfg = state.clinic || SEED_DATA.clinic;
        const isCompany = /Sociedad mercantil|Impuesto sobre Sociedades/i.test(clinicCfg.legalForm || '');
        const isCB = /Comunidad de bienes|Sociedad civil/i.test(clinicCfg.legalForm || '');
        const allActivities = clinicCfg.economicActivities || SEED_DATA.clinic.economicActivities || [];
        const activeActivities = allActivities.filter(a => a.enabled !== false);
        const actById = new Map(allActivities.map(a => [a.id, a]));
        const configuredCommonGroups = Array.isArray(clinicCfg.commonExpenseGroups) ? clinicCfg.commonExpenseGroups : (SEED_DATA.clinic.commonExpenseGroups || []);
        const prorrataPct = Math.min(100, Math.max(0, Number(clinicCfg.provisionalProrrata ?? 100)));

        // Mostrar alcance fiscal en cabecera
        (function renderFiscalScope() {
          const shortForm = isCompany ? 'Sociedad mercantil (IS)' : (isCB ? 'Comunidad de bienes (IRPF)' : 'Autónomo (IRPF)');
          const sectorsTxt = clinicCfg.differentiatedSectors ? \`Sectores diferenciados · Prorrata comunes \${prorrataPct} %\` : 'Actividad unificada';
          const seriesTxt = clinicCfg.separateSeriesByActivity ? 'Series por actividad' : 'Serie única';
          $('reports-fiscal-scope').innerHTML = \`<span class="fiscal-pill"><span class="material-symbols-outlined text-[15px]">account_balance</span>\${esc(shortForm)} · \${esc(sectorsTxt)} · \${esc(seriesTxt)}</span><a href="../configuracion-clinica/ConfiguracionClinica.html?tab=facturacion" target="_blank" rel="noopener noreferrer" class="text-xs font-semibold text-light-primary hover:underline inline-flex items-center gap-0.5"><span>Configurar facturación</span><span aria-hidden="true" class="material-symbols-outlined text-[13px]">open_in_new</span></a>\`;
        })();

        // ================= NORMALIZACIÓN DE DATOS COMPARTIDOS =================
        function getIndexedInvoices() {
          const cliMap = new Map((state.clients || []).map(c => [c.id, c]));
          return (state.invoices || []).map(inv => {
            const br = calcInvoiceBreakdown(inv.items || [], inv);
            const actId = inv.activityId || (inv.saleId ? 'shop' : (inv.groomingId ? 'grooming' : 'vet'));
            const act = actById.get(actId);
            const payer = cliMap.get(inv.payerClientId || inv.ownerClientId) || null;
            const dateIso = normIso(inv.date);
            const y = dateIso ? Number(dateIso.slice(0, 4)) : curY;
            const m = dateIso ? Number(dateIso.slice(5, 7)) : curM;
            const paid = r2(inv.paidAmount || 0);
            const pending = inv.status === 'Anulada' ? 0 : Math.max(0, r2(br.payableTotal - paid));
            const isDraft = !!inv.isDraft || inv.status === 'Borrador';
            const isCancelled = inv.status === 'Anulada';
            const docTypeLabel = isDraft ? 'Borrador' : (inv.documentType || 'Ordinaria');
            const payLabel = isCancelled ? 'Anulada' : (pending <= 0.005 ? 'Cobrada' : (paid > 0.005 ? 'Parcial' : 'Pendiente'));
            return {
              inv, br, actId, activityLabel: act?.name || (actId === 'shop' ? 'Tienda de mascotas' : actId === 'grooming' ? 'Peluquería de mascotas' : 'Veterinaria'),
              payer, payerName: payer?.name || 'Cliente de mostrador', payerNif: payer?.dni || '',
              dateIso, opDateIso: normIso(inv.operationDate || inv.date), year: y, month: m, quarter: qOfMonth(m),
              isDraft, isCancelled, docTypeLabel, paid, pending, payLabel,
            };
          });
        }

        function getIndexedExpenses() {
          return (state.expenses || []).map(x => {
            const iso = normIso(x.date);
            const fy = Number(x.fy ?? (iso ? Number(iso.slice(0, 4)) : curY));
            const fq = Number(x.fq ?? qOfMonth(iso ? Number(iso.slice(5, 7)) : curM));
            return { ...x, dateIso: iso, fy, fq };
          });
        }

        function getExpenseDeductPct(x) {
          if (!clinicCfg.differentiatedSectors) return 100;
          const act = actById.get(x.activity);
          if (act) return act.ivaRegime === 'Recargo de equivalencia' ? 0 : 100;
          const cg = configuredCommonGroups.find(g => g.id === x.activity);
          if (cg) {
            const acts = (cg.activityIds || []).map(id => actById.get(id)).filter(Boolean);
            const allRE = acts.length > 0 && acts.every(a => a.ivaRegime === 'Recargo de equivalencia');
            const noneRE = acts.length > 0 && acts.every(a => a.ivaRegime !== 'Recargo de equivalencia');
            if (allRE) return 0;
            if (noneRE) return 100;
            return prorrataPct;
          }
          return prorrataPct;
        }

        function getAvailableYears() {
          const ys = new Set([curY, curY - 1]);
          for (const inv of getIndexedInvoices()) if (inv.year) ys.add(inv.year);
          for (const e of getIndexedExpenses()) if (e.fy) ys.add(e.fy);
          return [...ys].sort((a, b) => b - a);
        }

        function getAssetStatsAll() {
          const exps = getIndexedExpenses();
          const ivaRegs = state.ivaRegularizations || [];
          const assets = exps.filter(x => x.asset);
          return assets.map(x => {
            const id = x.asset.id || ('ast-' + String(x.date || '').replace(/\\D/g, '') + '-' + String(x.number || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase());
            const legacyKey = \`\${x.date}|\${x.number}|\${x.supplier}\`;
            const amorts = exps.filter(e => e.isAmortization && (e.amortAssetId === id || e.amortAssetKey === legacyKey));
            const accumulated = amorts.reduce((s, a) => s + (Number(a.base) || 0), 0);
            const base = Number(x.base) || 0;
            const annualPct = Number(x.asset.amort) || 0;
            const annualQuota = Math.round(base * annualPct / 100);
            const netValue = Math.max(0, base - accumulated);
            const acqYear = Number(String(x.dateIso || x.date || '').slice(0, 4)) || curY;
            const yearsRE = Number(x.asset.yearsRE) || 0;
            const regEndYear = yearsRE > 0 ? acqYear + yearsRE - 1 : 0;
            const regs = ivaRegs.filter(r => r.assetId === id || r.assetKey === legacyKey);
            const ivaRegTotal = regs.reduce((s, r) => s + (Number(r.adjustmentCents) || 0), 0);
            const initialProrrata = Number(x.asset.initialProrrata ?? getExpenseDeductPct(x));
            return {
              raw: x, id, legacyKey, date: x.dateIso || x.date, number: x.number, supplier: x.supplier,
              activityName: x.activityName || '—', assetDesc: x.asset.assetDesc || '—', assetType: x.asset.assetType || '—',
              notes: x.asset.notes || '', offDate: x.asset.offDate || '',
              base, vat: Number(x.vat) || 0, annualPct, annualQuota, accumulated, netValue,
              yearsRE, acqYear, regEndYear, initialProrrata,
              amorts, regs, ivaRegCount: regs.length, ivaRegTotal,
            };
          });
        }

        // ================= TARJETAS RESUMEN DE MODELOS FISCALES (EN AEAT) =================
        function initTaxModelsCard() {
          const ys = getAvailableYears();
          $('taxModelsYear').innerHTML = ys.map(y => \`<option value="\${y}">\${y}</option>\`).join('');
          $('taxModelsYear').value = String(curY);
          const syncPeriods = () => {
            const y = Number($('taxModelsYear').value) || curY;
            const cur = $('taxModelsPeriod').value || ('T' + curQ);
            $('taxModelsPeriod').innerHTML = [
              \`<option value="T1">1.º trimestre \${y}</option>\`,
              \`<option value="T2">2.º trimestre \${y}</option>\`,
              \`<option value="T3">3.º trimestre \${y}</option>\`,
              \`<option value="T4">4.º trimestre \${y}</option>\`,
              \`<option value="ALL">Ejercicio completo \${y}</option>\`,
            ].join('');
            $('taxModelsPeriod').value = cur;
          };
          const render = () => {
            const y = Number($('taxModelsYear').value) || curY;
            const mode = $('taxModelsPeriod').value || ('T' + curQ);
            const isFull = mode === 'ALL';
            const selQ = isFull ? 4 : Number(mode.slice(1));

            const exps = getIndexedExpenses();
            const invs = getIndexedInvoices().filter(i => !i.isDraft && !i.isCancelled);
            const ivaRegs = state.ivaRegularizations || [];

            const expPeriod = exps.filter(x => x.fy === y && (isFull || x.fq === selQ));
            const incPeriod = invs.filter(i => i.year === y && (isFull || i.quarter === selQ));
            const expYtd = exps.filter(x => x.fy === y && x.fq <= selQ);
            const incYtd = invs.filter(i => i.year === y && i.quarter <= selQ);

            const vatRep = incPeriod.reduce((s, i) => s + cents(i.br.total - i.br.base), 0);
            const vatSop = expPeriod.reduce((s, x) => s + (Number(x.vat) || 0), 0);
            const vatDed = expPeriod.reduce((s, x) => s + Math.round((Number(x.vat) || 0) * getExpenseDeductPct(x) / 100), 0);
            const includeIvaReg = isFull || selQ === 4;
            const ivaRegRows = includeIvaReg ? ivaRegs.filter(r => Number(r.year) === y) : [];
            const ivaRegTotal = ivaRegRows.reduce((s, r) => s + (Number(r.adjustmentCents) || 0), 0);
            const vatDiff = vatRep - (vatDed + ivaRegTotal);
            const reTot = expPeriod.reduce((s, x) => s + (Number(x.re) || 0), 0);
            const intraTot = expPeriod.filter(x => x.operationType === 'Intracomunitaria (ISP)').reduce((s, x) => s + (Number(x.base) || 0), 0);

            const expRates = [...new Set(expPeriod.flatMap(x => (x.lines || []).map(l => Number(l.rate ?? 0))))].sort((a, b) => b - a);
            const rateSums = expRates.map(r => {
              const b = expPeriod.reduce((s, x) => s + (x.lines || []).filter(l => Math.abs(Number(l.rate ?? 0) - r) < 1e-6).reduce((ls, l) => ls + (Number(l.base) || 0), 0), 0);
              return b ? \`\${fmtTaxRate(r)}%: \${moneyCents(b)}\` : '';
            }).filter(Boolean);

            const ytdIncome = incYtd.reduce((s, i) => s + cents(i.br.base), 0);
            const ytdIrpfRet = incYtd.reduce((s, i) => s + cents(i.br.irpfAmount || 0), 0);
            const ytdDedExpense = expYtd.reduce((s, x) => {
              if (/no deducible/i.test(x.concept || '')) return s;
              const dedVat = Math.round((Number(x.vat) || 0) * getExpenseDeductPct(x) / 100);
              const nonDedTaxes = (Number(x.vat) || 0) - dedVat + (Number(x.re) || 0);
              return s + (Number(x.base) || 0) + nonDedTaxes;
            }, 0);
            const ytdNet = ytdIncome - ytdDedExpense;
            const est130Bruto = ytdNet > 0 ? Math.round(ytdNet * 0.2) : 0;
            const est130 = Math.max(0, est130Bruto - ytdIrpfRet);

            const isRent = x => /arrendamientos/i.test(x.concept || '');
            const ret115Rows = expPeriod.filter(x => (Number(x.ret) || 0) > 0 && isRent(x));
            const ret111Rows = expPeriod.filter(x => (Number(x.ret) || 0) > 0 && !isRent(x));
            const ret115 = ret115Rows.reduce((s, x) => s + (Number(x.ret) || 0), 0);
            const ret111 = ret111Rows.reduce((s, x) => s + (Number(x.ret) || 0), 0);
            const ret115Parties = new Set(ret115Rows.map(x => x.supplier)).size;
            const ret111Parties = new Set(ret111Rows.map(x => x.supplier)).size;

            const periodLabel = isFull ? \`Ejercicio \${y}\` : \`\${selQ}.º trimestre \${y}\`;
            $('taxModelsSubtitle').textContent = \`\${periodLabel} · \${expPeriod.length} gastos y \${incPeriod.length} facturas emitidas\`;
            $('aeat-company-note').hidden = !isCompany;
            if (isCompany) {
              if ($('taxModelsFootnote')) $('taxModelsFootnote').textContent = 'Importes orientativos para revisión con asesoría fiscal. La casilla 43 (regularización bienes de inversión) se incorpora en el 4.º trimestre y en el ejercicio completo; el Impuesto sobre Sociedades se tramita desde la contabilidad mercantil (PGC) en asesoría.';
              if ($('aeat-quarterly-subtitle')) $('aeat-quarterly-subtitle').textContent = 'Autoliquidaciones periódicas de IVA, retenciones y operaciones intracomunitarias (modelos de IRPF del titular ocultos para Sociedad Mercantil).';
            }

            $('taxModelsGrid').innerHTML = \`
              <div class="tax-card">
                <div class="bar mb-1.5"><b class="text-light-primary text-sm">Modelo 303 · IVA</b><span class="pill pill-blue">\${esc(periodLabel)}</span></div>
                <div class="space-y-1 text-xs">
                  <div class="bar"><span>IVA repercutido (ventas)</span><b>\${moneyCents(vatRep)}</b></div>
                  <div class="bar"><span>IVA soportado (\${clinicCfg.differentiatedSectors ? 'deducible orient.' : 'gastos'})</span><b>\${moneyCents(vatDed)}\${vatDed !== vatSop ? \` <span class="text-light-outline font-normal">(de \${moneyCents(vatSop)})</span>\` : ''}</b></div>
                  \${ivaRegRows.length ? \`<div class="bar"><span>Regularización bienes inversión (Cas. 43)</span><b class="\${ivaRegTotal >= 0 ? 'text-emerald-700' : 'text-red-700'}">\${signedMoneyCents(ivaRegTotal)}</b></div>\` : ''}
                  <div class="bar pt-1 border-t border-light-outline-variant"><span>Diferencia orientativa</span><b class="\${vatDiff >= 0 ? 'text-light-primary' : 'text-emerald-700'}">\${moneyCents(vatDiff)}</b></div>
                  <p class="pt-1 text-[11px] text-light-outline">Bases gastos: \${rateSums.length ? rateSums.join(' · ') : '0,00 €'}\${reTot ? \` · RE \${moneyCents(reTot)}\` : ''}\${intraTot ? \` · ISP \${moneyCents(intraTot)}\` : ''}</p>
                </div>
              </div>
              <div class="tax-card">
                <div class="bar mb-1.5"><b class="text-light-primary text-sm">\${isCompany ? 'Resultado orientativo · Contabilidad asesoría' : 'Modelo 130 · IRPF'}</b><span class="pill pill-slate">Acum. T1–T\${selQ} \${y}</span></div>
                <div class="space-y-1 text-xs">
                  <div class="bar"><span>Ingresos acumulados (sin IVA)</span><b>\${moneyCents(ytdIncome)}</b></div>
                  <div class="bar"><span>Gastos deducibles acumulados</span><b>\${moneyCents(ytdDedExpense)}</b></div>
                  <div class="bar pt-1 border-t border-light-outline-variant"><span>Rendimiento neto orientativo</span><b class="\${ytdNet < 0 ? 'text-red-700' : 'text-emerald-700'}">\${moneyCents(ytdNet)}</b></div>
                  \${!isCompany && ytdIrpfRet > 0 ? \`<div class="bar text-amber-800"><span>Retenciones IRPF soportadas (Cas. 06)</span><b>\${moneyCents(-ytdIrpfRet)}</b></div>\` : ''}
                  <p class="pt-1 text-[11px] text-light-outline">\${isCompany ? 'El Impuesto sobre Sociedades se liquida desde la contabilidad mercantil de la asesoría.' : (ytdIrpfRet > 0 ? \`Pago fraccionado orientativo (20 % − retenciones): \${moneyCents(est130)}\` : \`Pago fraccionado orientativo (20 %): \${moneyCents(est130)}\`)}</p>
                </div>
              </div>
              <div class="tax-card">
                <div class="bar mb-1.5"><b class="text-light-primary text-sm">Modelos 111 y 115 · Retenciones</b><span class="pill pill-amber">\${esc(periodLabel)}</span></div>
                <div class="space-y-1 text-xs">
                  <div class="bar"><span>Mod. 111 (profesionales · \${ret111Parties} perc.)</span><b>\${moneyCents(ret111)}</b></div>
                  <div class="bar"><span>Mod. 115 (alquileres · \${ret115Parties} perc.)</span><b>\${moneyCents(ret115)}</b></div>
                  <div class="bar pt-1 border-t border-light-outline-variant"><span>Total retenciones a ingresar</span><b class="text-light-primary">\${moneyCents(ret111 + ret115)}</b></div>
                  <p class="pt-1 text-[11px] text-light-outline">\${(ret111 + ret115) > 0 ? 'Las facturas con retención se excluyen por defecto del Modelo 347.' : 'Sin retenciones practicadas en este periodo.'}</p>
                </div>
              </div>
            \`;
          };
          syncPeriods();
          render();
          $('taxModelsYear').onchange = () => { syncPeriods(); render(); };
          $('taxModelsPeriod').onchange = render;
        }

        // ================= CUADRO DE MANDO INTERACTIVO Y GRÁFICOS (FASE 2) =================
        const analyticsMod = buildAnalyticsModule();
        let lastAnalytics = null;
        function initAnalyticsDashboard() {
          const ys = getAvailableYears();
          $('an-year-filter').innerHTML = [
            ...ys.map(y => \`<option value="\${y}">Ejercicio \${y}</option>\`),
            '<option value="all">Todos los ejercicios</option>',
          ].join('');
          $('an-year-filter').value = String(curY);
          $('an-act-filter').innerHTML = [
            '<option value="all">Todas las actividades</option>',
            ...activeActivities.map(a => \`<option value="\${a.id}">\${esc(a.name)}</option>\`),
          ].join('');
          const renderDash = () => {
            lastAnalytics = analyticsMod.computeAnalytics(state, {
              yearFilter: $('an-year-filter').value,
              activityFilter: $('an-act-filter').value,
            });
            const { kpiHtml, chartsHtml } = analyticsMod.renderAnalyticsView(lastAnalytics, esc);
            $('analysis-kpi-strip').innerHTML = kpiHtml;
            $('analysis-charts-container').innerHTML = chartsHtml;
          };
          renderDash();
          $('an-year-filter').onchange = renderDash;
          $('an-act-filter').onchange = renderDash;
          async function runExecExport(format) {
            if (!lastAnalytics) return;
            const btn = $(format === 'pdf' ? 'an-pdf-btn' : 'an-csv-btn');
            const orig = btn.innerHTML;
            btn.disabled = true; btn.textContent = 'Preparando…';
            try {
              await analyticsMod.exportExecutiveSummary({ format, analytics: lastAnalytics, clinic: clinicCfg, exportGenericReport });
              if (window.showGlobalToast) window.showGlobalToast(\`Resumen ejecutivo descargado (\${format.toUpperCase()})\`);
            } catch (e) { console.error(e); alert('No se pudo generar el resumen ejecutivo.'); }
            finally { btn.innerHTML = orig; btn.disabled = false; }
          }
          $('an-pdf-btn').onclick = () => runExecExport('pdf');
          $('an-csv-btn').onclick = () => runExecExport('csv');
        }

        // ================= MODELO 347 UNIFICADO (CLAVE A + CLAVE B) =================
        let last347Report = null;
        function buildUnified347Records() {
          const out = [];
          // Clave A: compras/gastos
          const supByName = new Map();
          for (const s of (state.suppliers || [])) {
            if (s.name) supByName.set(s.name.trim().toLowerCase(), s);
            if (s.legalName) supByName.set(s.legalName.trim().toLowerCase(), s);
          }
          for (const x of getIndexedExpenses()) {
            const sup = supByName.get(String(x.supplier || '').trim().toLowerCase());
            out.push({
              operationKey: 'A',
              year: x.fy,
              quarter: x.fq,
              date: x.dateIso || x.date,
              number: x.number,
              docType: x.docType || 'Factura ordinaria',
              name: sup?.legalName || x.supplier,
              nif: sup?.cif || '',
              postalCode: sup?.postalCode || '',
              province: sup?.province || '',
              country: sup?.country || 'España',
              grossTotal: ((Number(x.base) || 0) + (Number(x.vat) || 0) + (Number(x.re) || 0)) / 100,
              withholding: (Number(x.ret) || 0) / 100,
              isIntracommunity: x.operationType === 'Intracomunitaria (ISP)',
              isInternal: !!x.isAmortization,
              hasRE: (Number(x.re) || 0) > 0,
            });
          }
          // Clave B: ventas/ingresos (usa el IRPF real congelado/calculado en cada factura)
          for (const r of getIndexedInvoices()) {
            out.push({
              operationKey: 'B',
              year: r.year,
              quarter: r.quarter,
              date: r.dateIso,
              number: r.inv.id,
              docType: r.docTypeLabel,
              name: r.payerName,
              nif: r.payerNif,
              postalCode: r.payer?.postalCode || '',
              province: r.payer?.province || '',
              country: r.payer?.country || 'España',
              grossTotal: r.br.total,
              cashPaid: r.inv.method === 'Efectivo' ? r.paid : 0,
              withholding: r2(r.br.irpfAmount || 0),
              isDraft: r.isDraft,
              isCancelled: r.isCancelled,
            });
          }
          return out;
        }

        function render347Dialog() {
          const mode = $('m347-mode').value;
          last347Report = buildModel347Data({
            mode,
            year: Number($('m347-year').value),
            records: buildUnified347Records(),
            excludeWithheld: $('m347-excl-ret').checked,
            excludeIntracommunity: $('m347-excl-intra').checked,
            includeBelowThreshold: $('m347-all').checked,
          });
          const rep = last347Report;
          $('m347-summary').innerHTML = mode === 'both'
            ? \`
              <div class="box p-3"><span class="text-xs text-light-outline block">Terceros declarables (&gt; 3.005,06 €)</span><strong class="text-xl text-light-primary">\${rep.totals.declarableCount}</strong> <span class="text-xs text-light-outline">(A: \${rep.totals.declarableCountA} · B: \${rep.totals.declarableCountB})</span></div>
              <div class="box p-3"><span class="text-xs text-light-outline block">Clave A · Compras declarables</span><strong class="text-xl text-light-primary">\${eur(rep.totals.declarableTotalA)}</strong></div>
              <div class="box p-3"><span class="text-xs text-light-outline block">Clave B · Ventas declarables</span><strong class="text-xl text-emerald-700">\${eur(rep.totals.declarableTotalB)}</strong></div>
            \`
            : \`
              <div class="box p-3"><span class="text-xs text-light-outline block">Terceros declarables (&gt; 3.005,06 €)</span><strong class="text-xl text-light-primary">\${rep.totals.declarableCount}</strong></div>
              <div class="box p-3"><span class="text-xs text-light-outline block">Importe anual declarable (Clave \${rep.keyCode})</span><strong class="text-xl text-light-primary">\${eur(rep.totals.declarableTotal)}</strong></div>
              <div class="box p-3"><span class="text-xs text-light-outline block">Facturas excluidas automáticamente</span><strong class="text-base text-light-on-surface">\${rep.excludedWithheldCount} retención · \${rep.excludedIntraCount} ISP</strong></div>
            \`;
          $('m347-rows').innerHTML = rep.rows.map(p => \`<tr>
            <td class="font-mono text-xs">\${esc(p.nif)}</td>
            <td><b>\${esc(p.name)}</b>\${p.hasRE ? ' <span class="pill pill-amber">RE</span>' : ''}\${p.declarable ? '' : ' <span class="pill pill-slate">&le; 3.005,06 €</span>'}</td>
            <td class="font-mono text-xs">\${esc(p.provinceCode)}</td>
            <td><span class="pill \${p.operationKey === 'A' ? 'pill-blue' : 'pill-teal'}">\${p.operationKey}</span></td>
            <td class="num">\${p.invoiceCount}</td>
            <td class="num">\${eur(p.q1)}</td>
            <td class="num">\${eur(p.q2)}</td>
            <td class="num">\${eur(p.q3)}</td>
            <td class="num">\${eur(p.q4)}</td>
            <td class="num font-bold">\${eur(p.total)}</td>
            <td class="num \${p.cashOver6000 ? 'font-bold text-amber-800' : 'text-light-outline'}">\${p.operationKey === 'B' && p.cashTotal > 0 ? eur(p.cashTotal) + (p.cashOver6000 ? ' (>6k)' : '') : (p.hasRE ? 'Recargo eq.' : '—')}</td>
          </tr>\`).join('') || \`<tr><td colspan="11" class="py-7 text-center text-light-outline">Ningún tercero supera los 3.005,06 € en \${rep.year} con los criterios marcados. Activa «Mostrar también &le; 3.005,06 €» para consultar todos los registros.</td></tr>\`;
        }

        function openModel347Dialog(defaultMode = 'both') {
          const ys = getAvailableYears();
          $('m347-year').innerHTML = ys.map(y => \`<option value="\${y}">\${y}</option>\`).join('');
          $('m347-year').value = String(curY);
          $('m347-mode').value = defaultMode;
          render347Dialog();
          $('m347-dialog').showModal();
        }
        $('m347-close').onclick = () => $('m347-dialog').close();
        ['m347-year', 'm347-mode', 'm347-excl-ret', 'm347-excl-intra', 'm347-all'].forEach(id => {
          $(id).onchange = render347Dialog;
        });
        async function run347Download(format) {
          if (!last347Report) return;
          const btn = $(format === 'pdf' ? 'm347-pdf' : 'm347-csv');
          const orig = btn.innerHTML;
          btn.disabled = true; btn.textContent = 'Preparando…';
          try {
            await exportModel347({ format, report: last347Report, clinic: clinicCfg });
            if (window.showGlobalToast) window.showGlobalToast(\`Informe Modelo 347 (\${last347Report.year}) descargado en \${format.toUpperCase()}\`);
          } catch (e) { console.error(e); alert('No se pudo generar el Modelo 347.'); }
          finally { btn.innerHTML = orig; btn.disabled = false; }
        }
        $('m347-pdf').onclick = () => run347Download('pdf');
        $('m347-csv').onclick = () => run347Download('csv');

        // ================= DEFINICIÓN DEL CATÁLOGO COMPLETO DE INFORMES =================
        const CATALOG = [
          // --- LIBROS OFICIALES: FISCALES (4) ---
          {
            id: 'book-income', tab: 'libros', group: 'books-fiscal-grid', status: 'active',
            icon: 'menu_book', tone: 'blue', category: 'Libros Oficiales · AEAT',
            title: 'Libro de Ingresos',
            desc: 'Libro registro anual de ventas, ingresos y facturas expedidas conforme a la configuración fiscal.',
            formats: ['PDF', 'CSV'],
            originHref: '../facturacion/Facturacion.html', originLabel: 'Facturación',
            tags: 'libro ingresos facturas expedidas ventas irpf iva aeat',
          },
          {
            id: 'book-expenses', tab: 'libros', group: 'books-fiscal-grid', status: 'active',
            icon: 'receipt_long', tone: 'blue', category: 'Libros Oficiales · AEAT',
            title: 'Libro de Gastos',
            desc: 'Libro registro anual de compras, gastos y facturas recibidas con sectores diferenciados y prorrata.',
            formats: ['PDF', 'CSV'],
            originHref: '../gastos/Gastos.html', originLabel: 'Gastos',
            tags: 'libro gastos compras facturas recibidas irpf iva aeat',
          },
          {
            id: 'book-assets', tab: 'libros', group: 'books-fiscal-grid', status: 'active',
            icon: 'precision_manufacturing', tone: 'blue', category: 'Libros Oficiales · AEAT',
            title: 'Libro de Bienes de Inversión',
            desc: 'Registro plurianual de inmovilizado, amortizaciones acumuladas y periodos de regularización de IVA.',
            formats: ['PDF', 'CSV'],
            originHref: '../gastos/Gastos.html', originLabel: 'Gastos',
            tags: 'libro bienes inversion inmovilizado amortizacion regularizacion iva liva',
          },
          {
            id: 'book-stock-valuation', tab: 'libros', group: 'books-fiscal-grid', status: 'active',
            icon: 'inventory', tone: 'blue', category: 'Libros Oficiales · AEAT',
            title: 'Relación Valorada de Existencias',
            desc: 'Inventario valorado a precio de coste de medicamentos y productos de tienda a cierre o fecha seleccionada.',
            formats: ['PDF', 'CSV'],
            originHref: '../stock/Stock.html', originLabel: 'Stock',
            tags: 'relacion valorada existencias inventario cierre stock coste',
          },

          // --- LIBROS OFICIALES: SANITARIOS (3) ---
          {
            id: 'book-rx', tab: 'libros', group: 'books-sanitary-grid', status: 'active',
            icon: 'prescriptions', tone: 'teal', category: 'Libros Oficiales · Sanidad',
            title: 'Registro de Recetas',
            desc: 'Libro registro de recetas veterinarias prescritas con posología, microchip, propietario y colegiado.',
            formats: ['PDF', 'CSV'],
            originHref: '../medicamentos/Medicamentos.html?tab=recetas', originLabel: 'Recetas',
            tags: 'registro recetas libro recetas prescripciones veterinarias cimavet',
          },
          {
            id: 'book-controlled-meds', tab: 'libros', group: 'books-sanitary-grid', status: 'active',
            icon: 'shield_lock', tone: 'red', category: 'Libros Oficiales · Sanidad',
            title: 'Registro de Medicamentos Controlados',
            desc: 'Control de estupefacientes (RD 1675/2012), psicótropos (RD 2829/1977) y sustancias de control especial.',
            formats: ['PDF', 'CSV'],
            originHref: '../medicamentos/Medicamentos.html', originLabel: 'Medicamentos',
            tags: 'medicamentos controlados estupefacientes psicotropos opioides libro contabilidad sanidad',
          },
          {
            id: 'book-med-transactions', tab: 'libros', group: 'books-sanitary-grid', status: 'active',
            icon: 'fact_check', tone: 'teal', category: 'Libros Oficiales · Sanidad',
            title: 'Registro de Transacciones de Medicamentos (RD 666/2023)',
            desc: 'Registro informatizado obligatorio (Art. 23 RD 666/2023) de entradas, salidas, administraciones y recetas · 5 años.',
            formats: ['PDF', 'CSV'],
            originHref: '../medicamentos/Medicamentos.html', originLabel: 'Medicamentos',
            tags: 'registro informatizado transacciones medicamentos veterinarios rd 666 2023 entradas salidas trazabilidad',
          },

          // --- AEAT: TRIMESTRALES / PERIÓDICOS (5) ---
          { id: 'aeat-303', tab: 'aeat', group: 'aeat-quarterly-grid', status: 'upcoming', icon: 'calculate', tone: 'slate', category: 'AEAT · Trimestral', title: 'Modelo 303 · Autoliquidación de IVA', desc: 'IVA repercutido, IVA soportado deducible por sectores/prorrata y regularización de bienes de inversión (4T).', formats: ['Próxima versión'], tags: 'aeat modelo 303 iva trimestral' },
          { id: 'aeat-130', tab: 'aeat', group: 'aeat-quarterly-grid', status: 'upcoming', hideForCompany: true, icon: 'payments', tone: 'slate', category: 'AEAT · Trimestral', title: 'Modelo 130 · Pago fraccionado IRPF', desc: 'Estimación directa acumulada desde el 1 de enero: ingresos, gastos deducibles, rendimiento neto y pago a cuenta.', formats: ['Próxima versión'], tags: 'aeat modelo 130 irpf autonomo trimestral' },
          { id: 'aeat-111', tab: 'aeat', group: 'aeat-quarterly-grid', status: 'upcoming', icon: 'badge', tone: 'slate', category: 'AEAT · Trimestral', title: 'Modelo 111 · Retenciones IRPF', desc: 'Retenciones e ingresos a cuenta practicados a trabajadores y a profesionales independientes.', formats: ['Próxima versión'], tags: 'aeat modelo 111 retenciones profesionales nominas trimestral' },
          { id: 'aeat-115', tab: 'aeat', group: 'aeat-quarterly-grid', status: 'upcoming', icon: 'storefront', tone: 'slate', category: 'AEAT · Trimestral', title: 'Modelo 115 · Retenciones de alquileres', desc: 'Retenciones de IRPF practicadas sobre el arrendamiento del local o inmuebles urbanos de la clínica.', formats: ['Próxima versión'], tags: 'aeat modelo 115 alquiler arrendamiento retenciones trimestral' },
          { id: 'aeat-349', tab: 'aeat', group: 'aeat-quarterly-grid', status: 'upcoming', icon: 'public', tone: 'slate', category: 'AEAT · Periódico', title: 'Modelo 349 · Operaciones intracomunitarias', desc: 'Declaración recapitulativa de adquisiciones y entregas intracomunitarias de bienes y servicios (UE / ROI).', formats: ['Próxima versión'], tags: 'aeat modelo 349 intracomunitarias isp ue europa' },

          // --- AEAT: ANUALES E INFORMATIVOS (5) ---
          {
            id: 'aeat-347', tab: 'aeat', group: 'aeat-annual-grid', status: 'active',
            icon: 'summarize', tone: 'blue', category: 'AEAT · Anual informativo',
            title: 'Modelo 347 · Operaciones con terceros (> 3.005,06 €)',
            desc: 'Informe unificado Clave A (Compras/Proveedores) y Clave B (Ventas/Clientes) con desglose trimestral y control de efectivo.',
            formats: ['PDF', 'CSV'],
            tags: 'aeat modelo 347 terceros clave a clave b proveedores clientes 3005 efectivo',
          },
          { id: 'aeat-390', tab: 'aeat', group: 'aeat-annual-grid', status: 'upcoming', icon: 'fact_check', tone: 'slate', category: 'AEAT · Anual', title: 'Modelo 390 · Resumen anual de IVA', desc: 'Consolidación anual de bases, tipos impositivos, prorrata definitiva y operaciones declaradas en los 303.', formats: ['Próxima versión'], tags: 'aeat modelo 390 resumen anual iva' },
          { id: 'aeat-190', tab: 'aeat', group: 'aeat-annual-grid', status: 'upcoming', icon: 'assignment_ind', tone: 'slate', category: 'AEAT · Anual', title: 'Modelo 190 · Resumen anual retenciones', desc: 'Relación anual nominativa de perceptores (trabajadores y profesionales) correspondiente al Modelo 111.', formats: ['Próxima versión'], tags: 'aeat modelo 190 resumen anual retenciones' },
          { id: 'aeat-180', tab: 'aeat', group: 'aeat-annual-grid', status: 'upcoming', icon: 'domain', tone: 'slate', category: 'AEAT · Anual', title: 'Modelo 180 · Resumen anual alquileres', desc: 'Resumen anual nominativo de arrendadores e inmuebles correspondiente a las retenciones del Modelo 115.', formats: ['Próxima versión'], tags: 'aeat modelo 180 resumen anual alquileres' },
          { id: 'aeat-100', tab: 'aeat', group: 'aeat-annual-grid', status: 'upcoming', hideForCompany: true, icon: 'description', tone: 'slate', category: 'AEAT · Anual', title: 'Modelo 100 · Declaración de la Renta (IRPF)', desc: 'Resumen de rendimientos de actividades económicas (ingresos, gastos por casilla IRPF y amortizaciones) para la Renta.', formats: ['Próxima versión'], tags: 'aeat modelo 100 renta irpf declaracion anual' },

          // --- GESTIÓN Y ECONOMÍA: RESÚMENES Y CUADROS (4) ---
          {
            id: 'mgmt-income-summary', tab: 'gestion', group: 'mgmt-summaries-grid', status: 'active',
            icon: 'summarize', tone: 'blue', category: 'Gestión · Apoyo fiscal',
            title: 'Resumen anual de ingresos',
            desc: 'Misma base que el Libro de ingresos, resumida por trimestre, actividad y tipo de IVA (0/10/21 %) para modelos fiscales.',
            formats: ['PDF', 'CSV'],
            tags: 'resumen anual ingresos modelos fiscales trimestres iva actividades',
          },
          {
            id: 'mgmt-expenses-summary', tab: 'gestion', group: 'mgmt-summaries-grid', status: 'active',
            icon: 'request_quote', tone: 'blue', category: 'Gestión · Apoyo fiscal',
            title: 'Resumen anual de gastos',
            desc: 'Resumen por trimestre, concepto fiscal (IRPF/IS), sector, IVA soportado/deducible, recargo y retenciones 111/115.',
            formats: ['PDF', 'CSV'],
            tags: 'resumen anual gastos modelos fiscales conceptos irpf iva prorrata retenciones',
          },
          {
            id: 'mgmt-amort-schedule', tab: 'gestion', group: 'mgmt-summaries-grid', status: 'active',
            icon: 'trending_down', tone: 'purple', category: 'Gestión · Apoyo fiscal',
            title: 'Listado del cuadro de amortizaciones',
            desc: 'Detalle de cada bien de inversión con amortización acumulada previa, cuotas T1–T4 del ejercicio y valor neto contable.',
            formats: ['PDF', 'CSV'],
            tags: 'cuadro amortizaciones bienes inversion cuotas valor neto inmovilizado',
          },
          {
            id: 'mgmt-ivareg-schedule', tab: 'gestion', group: 'mgmt-summaries-grid', status: 'active',
            icon: 'balance', tone: 'purple', category: 'Gestión · Apoyo fiscal',
            title: 'Listado del cuadro de regularizaciones IVA',
            desc: 'Seguimiento Art. 107 y 110 LIVA (5/10 años), prorrata inicial vs definitiva, umbral >10 puntos y ajustes Casilla 43.',
            formats: ['PDF', 'CSV'],
            tags: 'cuadro regularizaciones iva bienes inversion prorrata liva casilla 43',
          },

          // --- GESTIÓN ECONÓMICA: LISTADOS OPERATIVOS (3) ---
          {
            id: 'mgmt-invoices-list', tab: 'gestion', group: 'mgmt-lists-grid', status: 'active',
            icon: 'receipt', tone: 'teal', category: 'Gestión económica · Facturación',
            title: 'Listado de facturas de ingresos',
            desc: 'Listado personalizado de facturas emitidas filtrable por fechas, actividad económica, tipo de documento y estado de cobro.',
            formats: ['PDF', 'CSV'],
            tags: 'listado facturas ingresos emitidas filtros ventas cobro',
          },
          {
            id: 'mgmt-expenses-list', tab: 'gestion', group: 'mgmt-lists-grid', status: 'active',
            icon: 'shopping_cart_checkout', tone: 'teal', category: 'Gestión económica · Gastos',
            title: 'Listado de facturas de gastos',
            desc: 'Listado filtrable de facturas recibidas por fechas, actividad, proveedor, concepto fiscal y estado de pago.',
            formats: ['PDF', 'CSV'],
            tags: 'listado facturas gastos recibidas filtros proveedores compras',
          },
          {
            id: 'mgmt-stock-list', tab: 'gestion', group: 'mgmt-lists-grid', status: 'active',
            icon: 'inventory_2', tone: 'teal', category: 'Gestión económica · Almacén',
            title: 'Listado del stock disponible',
            desc: 'Existencias actuales de medicamentos y productos filtrables por tipo, stock bajo mínimo, agotados, caducidad y proveedor.',
            formats: ['PDF', 'CSV'],
            tags: 'listado stock disponible existencias almacen medicamentos productos caducidad minimo',
          },

          // --- GESTIÓN ECONÓMICA: LISTAS DE PRECIOS DINÁMICAS (2) ---
          {
            id: 'price-public', tab: 'gestion', group: 'dir-prices-grid', status: 'active',
            icon: 'sell', tone: 'blue', category: 'Gestión económica · Tarifas',
            title: 'Lista de precios al público (PVP)',
            desc: 'Tarifa dinámica actualizada en tiempo real (Servicios, Peluquería, Productos y Medicamentos) con PVP impuestos incluidos lista para imprimir.',
            formats: ['PDF', 'CSV'],
            tags: 'lista precios pvp tarifas imprimir catalogo servicios peluqueria productos medicamentos',
          },
          {
            id: 'price-shelter', tab: 'gestion', group: 'dir-prices-grid', status: 'active',
            icon: 'loyalty', tone: 'teal', category: 'Gestión económica · Tarifas',
            title: 'Lista de precios por Tarifa',
            desc: 'Lista independiente de precios para cualquiera de las tarifas configuradas en Configuración → Tarifas, con comparativa frente a PVP general y ahorro.',
            formats: ['PDF', 'CSV'],
            tags: 'tarifa tarifas protectora convenios precios especiales descuento protectoras lista precios',
          },

          // --- ANÁLISIS Y GRÁFICOS: 7 INFORMES OPERATIVOS Y DE SEGUIMIENTO (ACTIVOS) ---
          { id: 'ops-debt', tab: 'analisis', group: 'mgmt-ops-grid', status: 'active', icon: 'account_balance_wallet', tone: 'red', category: 'Análisis · Tesorería', title: 'Cartera de cobros y morosidad', desc: 'Clientes con saldo pendiente y facturas impagadas o parciales agrupadas por antigüedad (0–30, 31–60 y >60 días).', formats: ['PDF', 'CSV'], tags: 'morosidad deudas cobros pendientes impagos antiguedad saldo' },
          { id: 'ops-cash', tab: 'analisis', group: 'mgmt-ops-grid', status: 'active', icon: 'point_of_sale', tone: 'teal', category: 'Análisis · Caja', title: 'Resumen de cierres y arqueos de caja', desc: 'Histórico de cierres de caja entre fechas con desglose efectivo vs tarjeta/otros y descuadres acumulados.', formats: ['PDF', 'CSV'], tags: 'caja cierres arqueos efectivo tarjeta bizum descuadre' },
          { id: 'ops-productivity', tab: 'analisis', group: 'mgmt-ops-grid', status: 'active', icon: 'groups', tone: 'blue', category: 'Análisis · Equipo', title: 'Actividad clínica y productividad del equipo', desc: 'Consultas, hospitalizaciones, peluquerías, ventas, facturación atribuida y ticket medio por profesional.', formats: ['PDF', 'CSV'], tags: 'productividad veterinarios equipo consultas cirugias facturacion ticket medio' },
          { id: 'ops-quotes', tab: 'analisis', group: 'mgmt-ops-grid', status: 'active', icon: 'request_page', tone: 'purple', category: 'Análisis · Comercial', title: 'Presupuestos y tasa de conversión', desc: 'Presupuestos emitidos por estado (aceptados, enviados, borrador, caducados), importe y porcentaje de conversión.', formats: ['PDF', 'CSV'], tags: 'presupuestos conversion aceptacion tasa' },
          { id: 'ops-discounts', tab: 'analisis', group: 'mgmt-ops-grid', status: 'active', icon: 'percent', tone: 'amber', category: 'Análisis · Rentabilidad', title: 'Descuentos y tarifas aplicadas', desc: 'Control interno de descuentos aplicados por línea/globales (con motivo interno) y ahorro por tarifas especiales.', formats: ['PDF', 'CSV'], tags: 'descuentos promociones tarifa tarifas protectora ahorro motivo interno' },
          { id: 'ops-preventive', tab: 'analisis', group: 'mgmt-ops-grid', status: 'active', icon: 'vaccines', tone: 'teal', category: 'Análisis · Fidelización', title: 'Control preventivo y reactivación de clientes', desc: 'Mascotas con vacunación vencida o próxima y clientes inactivos sin visita reciente (con filtro de recordatorios).', formats: ['PDF', 'CSV'], tags: 'vacunas preventivo reactivacion clientes inactivos recordatorios fidelizacion' },
          { id: 'ops-margins', tab: 'analisis', group: 'mgmt-ops-grid', status: 'active', icon: 'trending_up', tone: 'blue', category: 'Análisis · Compras y catálogo', title: 'Compras por proveedor y márgenes de catálogo', desc: 'Ranking de compras a proveedores del ejercicio y comparativa de coste neto frente a PVP y margen en catálogo.', formats: ['PDF', 'CSV'], tags: 'compras proveedores margenes rentabilidad catalogo coste pvp' },

          // --- DIRECTORIOS MAESTROS (4) ---
          {
            id: 'dir-clients', tab: 'directorios', group: 'dir-masters-grid', status: 'active',
            icon: 'group', tone: 'blue', category: 'Directorios',
            title: 'Listado de clientes',
            desc: 'Directorio de clientes (particulares, empresas y protectoras) con datos de contacto, NIF, estado y preferencias.',
            formats: ['PDF', 'CSV'],
            tags: 'listado clientes directorio propietarios protectoras nif telefono',
          },
          {
            id: 'dir-pets', tab: 'directorios', group: 'dir-masters-grid', status: 'active',
            icon: 'pets', tone: 'teal', category: 'Directorios',
            title: 'Listado de mascotas y pacientes',
            desc: 'Censo de pacientes filtrable por especie, estado y vacunación, con microchip, raza, edad y propietario.',
            formats: ['PDF', 'CSV'],
            tags: 'listado mascotas pacientes censo perros gatos microchip vacunas',
          },
          {
            id: 'dir-suppliers', tab: 'directorios', group: 'dir-masters-grid', status: 'active',
            icon: 'local_shipping', tone: 'amber', category: 'Directorios',
            title: 'Listado de proveedores',
            desc: 'Directorio de proveedores con CIF/VAT, tipos de suministro, condiciones de pago, retención IRPF y contacto.',
            formats: ['PDF', 'CSV'],
            tags: 'listado proveedores directorio cif suministros laboratorios distribuidores',
          },
          {
            id: 'dir-users', tab: 'directorios', group: 'dir-masters-grid', status: 'active',
            icon: 'manage_accounts', tone: 'purple', category: 'Directorios',
            title: 'Listado de usuarios y personal',
            desc: 'Cuentas de acceso y seguridad (Configuración → Usuarios) y ficha del personal de clínica (colegiado, categoría y sala).',
            formats: ['PDF', 'CSV'],
            tags: 'listado usuarios personal equipo empleados colegiado accesos permisos',
          },
        ];

        function renderCard(item, showCategoryBadge = false) {
          const isUp = item.status === 'upcoming';
          const badgeHtml = isUp
            ? \`<span class="pill pill-amber">\${esc(item.formats[0] || 'Próxima versión')}</span>\`
            : item.formats.map(f => \`<span class="pill \${f === 'PDF' ? 'pill-blue' : 'pill-teal'}">\${esc(f)}</span>\`).join(' ');
          return \`<article class="report-card \${isUp ? 'upcoming' : 'clickable'}" data-report-card="\${esc(item.id)}">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-start gap-2.5 min-w-0">
                <span class="rc-icon \${esc(item.tone)}"><span class="material-symbols-outlined">\${esc(item.icon)}</span></span>
                <div class="min-w-0">
                  \${showCategoryBadge ? \`<span class="text-[11px] font-semibold text-light-outline block mb-0.5">\${esc(item.category)}</span>\` : ''}
                  <h3 class="font-headline text-[14.5px] leading-snug font-bold text-light-on-surface">\${esc(item.title)}</h3>
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0">\${badgeHtml}</div>
            </div>
            <p class="text-[12.5px] leading-relaxed text-light-on-surface-variant flex-1">\${esc(item.desc)}</p>
            <div class="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/60">
              \${item.originHref ? \`<a href="\${esc(item.originHref)}" target="_blank" rel="noopener noreferrer" class="text-xs text-light-outline hover:text-light-primary inline-flex items-center gap-1"><span>Ver en \${esc(item.originLabel)}</span><span class="material-symbols-outlined" style="font-size:14px">open_in_new</span></a>\` : \`<span class="text-[11.5px] text-light-outline">\${isUp ? 'Disponible próximamente' : 'Vista previa + PDF / CSV'}</span>\`}
              \${isUp ? '' : \`<button type="button" data-open-report="\${esc(item.aliasOf || item.id)}" class="btn" style="min-height:30px;padding:0 10px;font-size:12.5px"><span class="material-symbols-outlined" style="font-size:16px">open_in_full</span><span>Abrir informe</span></button>\`}
            </div>
          </article>\`;
        }

        function isReportVisible(item) {
          return !(item.hideForCompany && isCompany);
        }

        function renderAllCatalogGrids() {
          const byGroup = new Map();
          for (const item of CATALOG) {
            if (!isReportVisible(item)) continue;
            if (!byGroup.has(item.group)) byGroup.set(item.group, []);
            byGroup.get(item.group).push(item);
          }
          for (const [groupId, items] of byGroup.entries()) {
            const box = $(groupId);
            if (box) box.innerHTML = items.map(it => renderCard(it, false)).join('');
          }
        }

        // ================= EJECUTOR UNIVERSAL DE INFORMES (MODAL CON FILTROS + VISTA PREVIA + PDF/CSV) =================
        let activeRunnerId = null;
        let currentRunnerSpec = null;

        function buildRunnerSpec(id) {
          const yrs = getAvailableYears();
          const fval = (fid, def) => {
            const node = $('rr-f-' + fid);
            if (!node) return def;
            if (node.type === 'checkbox') return node.checked;
            return node.value;
          };

          // 1. LIBRO DE INGRESOS
          if (id === 'book-income') {
            const y = Number(fval('year', curY));
            const rows = getIndexedInvoices().filter(r => !r.isDraft && r.year === y);
            const activeRows = rows.filter(r => !r.isCancelled);
            const base = activeRows.reduce((s, r) => s + r.br.base, 0);
            const vat = activeRows.reduce((s, r) => s + r.br.iva, 0);
            const irpf = activeRows.reduce((s, r) => s + (r.br.irpfAmount || 0), 0);
            const tot = activeRows.reduce((s, r) => s + r.br.total, 0);
            const payable = activeRows.reduce((s, r) => s + r.br.payableTotal, 0);
            return {
              title: 'Libro de Ingresos', badge: 'Libro Oficial · AEAT',
              desc: 'Libro registro anual de ventas, ingresos y facturas expedidas adaptado a Configuración → Clínica.',
              filtersHtml: \`<label class="field">Ejercicio fiscal<select id="rr-f-year">\${yrs.map(n => \`<option value="\${n}" \${n === y ? 'selected' : ''}>\${n}</option>\`).join('')}</select></label>\`,
              summary: [
                { label: 'Facturas emitidas', value: String(rows.length) },
                { label: 'Base imponible', value: eur(base) },
                { label: 'IVA repercutido', value: eur(vat) },
                ...(irpf > 0.005 ? [{ label: 'Ret. IRPF soportadas', value: eur(-irpf) }, { label: 'Total a pagar', value: eur(payable) }] : [{ label: 'Total facturado', value: eur(tot) }]),
              ],
              previewHeaders: ['Fecha', 'N.º Factura', 'Tipo', 'Actividad', 'Cliente pagador', 'Base', 'IVA', ...(irpf > 0.005 ? ['Ret. IRPF', 'A pagar'] : ['Total'])],
              previewRows: rows.slice(0, 40).map(r => [fmtDateEs(r.dateIso), r.inv.id, r.docTypeLabel, r.activityLabel, r.payerName, eur(r.isCancelled ? 0 : r.br.base), eur(r.isCancelled ? 0 : r.br.iva), ...(irpf > 0.005 ? [eur(r.isCancelled ? 0 : -(r.br.irpfAmount || 0)), eur(r.isCancelled ? 0 : r.br.payableTotal)] : [eur(r.isCancelled ? 0 : r.br.total)])]),
              footNote: \`Mostrando \${Math.min(40, rows.length)} de \${rows.length} facturas del ejercicio \${y}. La descarga incluye el ejercicio completo.\`,
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                const payload = rows.map(r => ({
                  isDraft: false, isCancelled: r.isCancelled, date: r.dateIso, opDate: r.opDateIso,
                  number: r.inv.id, docTypeLabel: r.docTypeLabel, activityLabel: r.activityLabel,
                  payerName: r.payerName, payerNif: r.payerNif,
                  base0: r.br.base0, base4: r.br.base4, iva4: r.br.iva4, base10: r.br.base10, iva10: r.br.iva10, base21: r.br.base21, iva21: r.br.iva21,
                  vatBuckets: r.br.vatBuckets,
                  base: r.br.base, vat: r.br.iva, irpfRate: r.br.irpfRate || 0, irpfBase: r.br.irpfBase || 0, irpfAmount: r.br.irpfAmount || 0,
                  total: r.br.total, payableTotal: r.br.payableTotal,
                  paid: r.paid, pending: r.pending, method: r.inv.method || '', corrects: r.inv.corrects || '',
                }));
                await exportIncomeBook({ format, year: y, rows: payload, clinic: clinicCfg });
              },
            };
          }

          // 2. LIBRO DE GASTOS
          if (id === 'book-expenses') {
            const y = Number(fval('year', curY));
            const rows = getIndexedExpenses().filter(x => x.fy === y);
            const base = rows.reduce((s, x) => s + (Number(x.base) || 0), 0);
            const vat = rows.reduce((s, x) => s + (Number(x.vat) || 0), 0);
            const tot = rows.reduce((s, x) => s + (Number(x.total) || 0), 0);
            return {
              title: 'Libro de Gastos', badge: 'Libro Oficial · AEAT',
              desc: 'Libro registro anual de compras, gastos y facturas recibidas conforme a la configuración fiscal.',
              filtersHtml: \`<label class="field">Ejercicio fiscal<select id="rr-f-year">\${yrs.map(n => \`<option value="\${n}" \${n === y ? 'selected' : ''}>\${n}</option>\`).join('')}</select></label>\`,
              summary: [
                { label: 'Registros de gasto', value: String(rows.length) },
                { label: 'Base imponible', value: moneyCents(base) },
                { label: 'IVA soportado', value: moneyCents(vat) },
                { label: 'Total a pagar', value: moneyCents(tot) },
              ],
              previewHeaders: ['Fecha / Trim.', 'N.º Factura', 'Proveedor', 'Actividad', isCompany ? 'Concepto de gasto' : 'Concepto IRPF', 'Base', 'IVA', 'A pagar'],
              previewRows: rows.slice(0, 40).map(x => [\`\${fmtDateEs(x.dateIso)} · T\${x.fq}\`, x.number, x.supplier, x.activityName || '—', x.concept || '—', moneyCents(x.base), moneyCents(x.vat), moneyCents(x.total)]),
              footNote: \`Mostrando \${Math.min(40, rows.length)} de \${rows.length} registros del ejercicio \${y}.\`,
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportAnnualExpensesBook({
                  format, year: y, rows, clinic: clinicCfg,
                  suppliers: state.suppliers || [], allActivities, commonGroups: configuredCommonGroups,
                });
              },
            };
          }

          // 3. LIBRO DE BIENES DE INVERSIÓN
          if (id === 'book-assets') {
            const scope = fval('scope', 'all');
            const allAssets = getAssetStatsAll();
            const assetYears = [...new Set(allAssets.map(a => a.acqYear))].sort((a, b) => b - a);
            const rows = scope === 'active' ? allAssets.filter(a => !a.offDate) : (/^\\d{4}$/.test(scope) ? allAssets.filter(a => a.acqYear === Number(scope)) : allAssets);
            const totBase = rows.reduce((s, r) => s + r.base, 0);
            const totAcc = rows.reduce((s, r) => s + r.accumulated, 0);
            const totNet = rows.reduce((s, r) => s + r.netValue, 0);
            return {
              title: 'Libro de Bienes de Inversión', badge: 'Libro Oficial · AEAT',
              desc: 'Inventario plurianual de inmovilizado, amortizaciones acumuladas y regularizaciones de IVA (Art. 65 RIVA).',
              filtersHtml: \`<label class="field">Ámbito del libro<select id="rr-f-scope">
                <option value="all" \${scope === 'all' ? 'selected' : ''}>Todos los bienes (plurianual)</option>
                <option value="active" \${scope === 'active' ? 'selected' : ''}>Solo bienes activos (sin baja)</option>
                \${assetYears.map(n => \`<option value="\${n}" \${scope === String(n) ? 'selected' : ''}>Adquiridos en \${n}</option>\`).join('')}
              </select></label>\`,
              summary: [
                { label: 'Bienes incluidos', value: String(rows.length) },
                { label: 'Base adquisición', value: moneyCents(totBase) },
                { label: 'Amort. acumulada', value: moneyCents(totAcc) },
                { label: 'Valor neto contable', value: moneyCents(totNet) },
              ],
              previewHeaders: ['Adquisición', 'Bien de inversión', 'Tipo', 'Actividad', 'Base', '% Amort.', 'Acumulado', 'Valor neto'],
              previewRows: rows.map(r => [fmtDateEs(r.date), r.assetDesc, r.assetType, r.activityName, moneyCents(r.base), r.annualPct + ' %', moneyCents(r.accumulated), moneyCents(r.netValue)]),
              footNote: 'Incluye las regularizaciones anuales de IVA registradas para cada bien (Casilla 43 Mod. 303).',
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                const incIds = new Set(rows.map(r => r.id));
                const regRows = (state.ivaRegularizations || [])
                  .map(r => {
                    const st = rows.find(a => a.id === r.assetId || a.legacyKey === r.assetKey);
                    return st && incIds.has(st.id) ? { ...r, assetDesc: st.assetDesc } : null;
                  }).filter(Boolean);
                const scopeLabel = scope === 'active' ? 'Solo bienes activos' : (/^\\d{4}$/.test(scope) ? 'Adquiridos en ' + scope : 'Todos los bienes (plurianual)');
                await exportAssetsBook({ format, scopeLabel, rows, ivaRegularizations: regRows, clinic: clinicCfg, suppliers: state.suppliers || [] });
              },
            };
          }

          // 4. RELACIÓN VALORADA DE EXISTENCIAS
          if (id === 'book-stock-valuation') {
            const scope = fval('scope', 'all');
            const asOf = fval('asof', todayIso);
            const includePvp = !!fval('pvp', false);
            const supMap = new Map((state.suppliers || []).map(s => [s.id, s.name]));
            const shopAct = actById.get('shop');
            const includeShopRE = !isCompany && shopAct?.ivaRegime === 'Recargo de equivalencia';
            const surcharge = r => ({ 21: 5.2, 10: 1.4, 4: 0.5 }[r] || 0);
            const list = [];
            if (scope === 'all' || scope === 'med') {
              for (const m of (state.medications || [])) {
                const stock = Number(m.stock) || 0;
                const costNet = Number(m.cost) || 0;
                list.push({
                  kind: 'Medicamento', sectorLabel: 'Veterinaria', code: m.regNumber || m.id, name: m.name, sub: m.presentation || '',
                  group: m.type || 'Ordinario', batch: m.batch || '', expiry: m.expiry || '', location: m.location || '',
                  supplierName: supMap.get(m.supplierId) || m.lab || '', stock, minStock: Number(m.minStock) || 0,
                  iva: Number(m.iva) || 10, reApplied: false, reRate: 0, costNet, unitCost: costNet, totalCost: r2(stock * costNet),
                  pvp: Number(m.pvp) || 0, totalPvp: r2(stock * (Number(m.pvp) || 0)),
                });
              }
            }
            if (scope === 'all' || scope === 'prod') {
              for (const p of (state.products || [])) {
                const stock = Number(p.stock) || 0;
                const costNet = Number(p.cost) || 0;
                const iva = Number(p.iva) || 21;
                const isClinicalMat = /material clínico/i.test(p.category || '');
                const reApplied = includeShopRE && !isClinicalMat;
                const reRate = reApplied ? surcharge(iva) : 0;
                const unitCost = reApplied ? r2(costNet * (1 + (iva + reRate) / 100)) : costNet;
                list.push({
                  kind: 'Producto', sectorLabel: isClinicalMat ? 'Veterinaria' : 'Tienda de mascotas', code: p.sku || p.ean || p.id,
                  name: p.name, sub: p.format || '', group: p.category || '', batch: '', expiry: '', location: p.location || '',
                  supplierName: supMap.get(p.supplierId) || p.brand || '', stock, minStock: Number(p.minStock) || 0,
                  iva, reApplied, reRate, costNet, unitCost, totalCost: r2(stock * unitCost),
                  pvp: Number(p.pvp) || 0, totalPvp: r2(stock * (Number(p.pvp) || 0)),
                });
              }
            }
            const totalUnits = list.reduce((s, r) => s + r.stock, 0);
            const totalCost = r2(list.reduce((s, r) => s + r.totalCost, 0));
            const totalPvp = r2(list.reduce((s, r) => s + r.totalPvp, 0));
            return {
              title: 'Relación Valorada de Existencias', badge: 'Libro Oficial · AEAT',
              desc: 'Inventario valorado a coste de adquisición para cierre de ejercicio y contabilidad fiscal.',
              filtersHtml: \`
                <label class="field">Ámbito<select id="rr-f-scope">
                  <option value="all" \${scope === 'all' ? 'selected' : ''}>Todo el almacén (Meds + Productos)</option>
                  <option value="med" \${scope === 'med' ? 'selected' : ''}>Solo Medicamentos</option>
                  <option value="prod" \${scope === 'prod' ? 'selected' : ''}>Solo Productos de tienda</option>
                </select></label>
                <label class="field">Fecha valoración<input id="rr-f-asof" type="date" value="\${esc(asOf)}" /></label>
                <label class="flex items-center gap-2 text-xs font-medium self-end pb-2 cursor-pointer"><input id="rr-f-pvp" type="checkbox" \${includePvp ? 'checked' : ''} /><span>Incluir columna PVP</span></label>
              \`,
              summary: [
                { label: 'Referencias', value: String(list.length) },
                { label: 'Unidades en stock', value: String(totalUnits) },
                { label: 'Valoración a coste', value: eur(totalCost) },
                { label: 'Valoración a PVP', value: eur(totalPvp) },
              ],
              previewHeaders: ['Tipo', 'Artículo', 'Sector', 'Stock', 'Coste unit.', 'Valor total coste'],
              previewRows: list.slice(0, 40).map(r => [r.kind, r.name, r.sectorLabel, String(r.stock), eur(r.unitCost), eur(r.totalCost)]),
              footNote: includeShopRE ? 'Aplica coste con IVA + Recargo de equivalencia no deducible en mercaderías de Tienda.' : 'Valoración a coste neto sin IVA.',
              canDownload: list.length > 0,
              exportFn: async (format) => {
                const scopeLabel = scope === 'med' ? 'Solo medicamentos' : (scope === 'prod' ? 'Solo productos' : 'Todo el almacén');
                await exportStockValuation({
                  format, asOfDate: asOf, rows: list,
                  summary: { totalUnits, totalCost, totalPvp, medCount: list.filter(x => x.kind === 'Medicamento').length, prodCount: list.filter(x => x.kind === 'Producto').length },
                  clinic: clinicCfg,
                  options: { includePvp, includeShopRE, scopeLabel },
                });
              },
            };
          }

          // 5. REGISTRO DE RECETAS
          if (id === 'book-rx') {
            const typeF = fval('type', 'all');
            const fromD = fval('from', '');
            const toD = fval('to', '');
            const petMap = new Map((state.pets || []).map(p => [p.id, p]));
            const cliMap = new Map((state.clients || []).map(c => [c.id, c]));
            const rows = (state.prescriptions || []).filter(rx => {
              if (typeF !== 'all' && (rx.medType || 'Ordinario') !== typeF) return false;
              const iso = normIso(rx.dateIso || rx.date);
              if (fromD && iso && iso < fromD) return false;
              if (toD && iso && iso > toD) return false;
              return true;
            }).map(rx => {
              const pet = petMap.get(rx.petId);
              const cli = cliMap.get(rx.clientId || pet?.clientId);
              return {
                ...rx,
                petName: pet?.name || '—',
                petSpeciesBreed: pet ? [pet.species, pet.breed].filter(Boolean).join(' · ') : '—',
                petChip: pet?.chip || '',
                clientName: cli?.name || '—',
                clientDni: cli?.dni || '',
              };
            });
            return {
              title: 'Registro de Recetas', badge: 'Libro Oficial · Sanidad',
              desc: 'Libro registro de recetas veterinarias prescritas con identificación de paciente, propietario y colegiado.',
              filtersHtml: \`
                <label class="field">Clasificación<select id="rr-f-type">
                  <option value="all" \${typeF === 'all' ? 'selected' : ''}>Todas</option>
                  \${['Ordinario','Antibiótico','Estupefaciente','Psicótropo','Otros controles especiales'].map(t => \`<option value="\${t}" \${typeF === t ? 'selected' : ''}>\${t}</option>\`).join('')}
                </select></label>
                <label class="field">Desde<input id="rr-f-from" type="date" value="\${esc(fromD)}" /></label>
                <label class="field">Hasta<input id="rr-f-to" type="date" value="\${esc(toD)}" /></label>
              \`,
              summary: [
                { label: 'Recetas incluidas', value: String(rows.length) },
                { label: 'Antibióticos', value: String(rows.filter(r => r.medType === 'Antibiótico').length) },
                { label: 'Estupefacientes / Psicótropos', value: String(rows.filter(r => ['Estupefaciente','Psicótropo'].includes(r.medType)).length) },
                { label: 'Facultativos', value: String(new Set(rows.map(r => r.vet)).size) },
              ],
              previewHeaders: ['N.º Receta', 'Fecha', 'Medicamento', 'Clasificación', 'Paciente', 'Propietario', 'Facultativo'],
              previewRows: rows.slice(0, 40).map(r => [r.id, r.date, r.medName, r.medType || 'Ordinario', r.petName, r.clientName, r.vet]),
              footNote: 'Conservar recetas y registros durante un mínimo de 5 años (RD 666/2023).',
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                const summary = (typeF === 'all' ? 'Todos los tipos' : typeF) + ((fromD || toD) ? \` · \${fromD || 'inicio'} a \${toD || 'hoy'}\` : '');
                await exportRxBook({ format, rows, clinic: clinicCfg, filterSummary: summary });
              },
            };
          }

          // 6 & 7. REGISTRO MEDICAMENTOS CONTROLADOS / TRANSACCIONES RD 666/2023
          if (id === 'book-controlled-meds' || id === 'book-med-transactions') {
            const isCtrl = id === 'book-controlled-meds';
            const fromD = fval('from', '');
            const toD = fval('to', '');
            const incAbx = isCtrl ? !!fval('abx', false) : false;
            const typeF = !isCtrl ? fval('type', 'all') : 'all';
            const { inventoryRows, transactions } = buildMedTransactionsData(state, {
              controlledOnly: isCtrl, includeAntibiotics: incAbx, typeFilter: typeF, dateFrom: fromD, dateTo: toD,
            });
            return {
              title: isCtrl ? 'Registro de Medicamentos Controlados' : 'Registro Informatizado de Transacciones (RD 666/2023)',
              badge: isCtrl ? 'Sanidad · RD 1675/2012' : 'Sanidad · Art. 23 RD 666/2023',
              desc: isCtrl
                ? 'Libro de contabilidad de estupefacientes, psicótropos y sustancias sometidas a control especial.'
                : 'Registro informatizado obligatorio de entradas, salidas, administraciones clínicas y prescripciones veterinarias.',
              filtersHtml: \`
                \${!isCtrl ? \`<label class="field">Clasificación<select id="rr-f-type">
                  <option value="all" \${typeF === 'all' ? 'selected' : ''}>Todas</option>
                  \${['Ordinario','Antibiótico','Estupefaciente','Psicótropo','Otros controles especiales'].map(t => \`<option value="\${t}" \${typeF === t ? 'selected' : ''}>\${t}</option>\`).join('')}
                </select></label>\` : ''}
                <label class="field">Desde<input id="rr-f-from" type="date" value="\${esc(fromD)}" /></label>
                <label class="field">Hasta<input id="rr-f-to" type="date" value="\${esc(toD)}" /></label>
                \${isCtrl ? \`<label class="flex items-center gap-2 text-xs font-medium self-end pb-2 cursor-pointer sm:col-span-2"><input id="rr-f-abx" type="checkbox" \${incAbx ? 'checked' : ''} /><span>Incluir también antibióticos (trazabilidad PRESVET)</span></label>\` : ''}
              \`,
              summary: [
                { label: 'Transacciones / Movimientos', value: String(transactions.length) },
                { label: 'Referencias en botiquín', value: String(inventoryRows.length) },
                { label: 'Unidades en custodia', value: String(inventoryRows.reduce((s, m) => s + m.stock, 0)) },
                { label: 'Conservación legal', value: '5 años' },
              ],
              previewHeaders: ['Fecha', 'Tipo', 'Medicamento', 'Clasificación', 'Lote', 'Cant. / Pauta', 'Proveedor / Propietario', 'Facultativo'],
              previewRows: transactions.slice(0, 40).map(t => [fmtDateEs(t.dateIso), t.txType, t.medName, t.medType, t.batch, t.qtyLabel, t.party, t.vet]),
              footNote: 'El PDF incluye tanto el registro cronológico de transacciones como el saldo actual de existencias en botiquín.',
              canDownload: transactions.length > 0 || inventoryRows.length > 0,
              exportFn: async (format) => {
                const scope = isCtrl
                  ? ('Estupefacientes, Psicótropos y Otros controles especiales' + (incAbx ? ' + Antibióticos' : ''))
                  : (typeF === 'all' ? 'Todas las clasificaciones veterinarias' : typeF);
                const filterSummary = scope + ((fromD || toD) ? \` · \${fromD || 'inicio'} a \${toD || 'hoy'}\` : ' · Histórico completo');
                await exportMedRegisterBook({ kind: isCtrl ? 'controlled' : 'transactions', format, inventoryRows, transactions, clinic: clinicCfg, filterSummary });
              },
            };
          }

          // 8. RESUMEN ANUAL DE INGRESOS (PARA MODELOS FISCALES)
          if (id === 'mgmt-income-summary') {
            const y = Number(fval('year', curY));
            const invs = getIndexedInvoices().filter(r => !r.isDraft && !r.isCancelled && r.year === y);
            const presentRates = [...new Set(invs.flatMap(r => (r.br.vatBuckets || []).map(b => Number(b.rate))))].sort((a, b) => a - b);
            const qRows = [1, 2, 3, 4].map(qn => {
              const list = invs.filter(r => r.quarter === qn);
              const base = r2(list.reduce((s, r) => s + r.br.base, 0));
              const vat = r2(list.reduce((s, r) => s + r.br.iva, 0));
              const irpf = r2(list.reduce((s, r) => s + (r.br.irpfAmount || 0), 0));
              const tot = r2(list.reduce((s, r) => s + r.br.total, 0));
              const payable = r2(list.reduce((s, r) => s + r.br.payableTotal, 0));
              return { qn, count: list.length, base, vat, irpf, tot, payable };
            });
            const rateRows = presentRates.map(rt => {
              let cnt = 0, bSum = 0, vSum = 0;
              for (const r of invs) {
                const b = (r.br.vatBuckets || []).find(x => Math.abs(Number(x.rate) - rt) < 1e-6);
                if (b && (Math.abs(b.base) > 0.0005 || Math.abs(b.vat) > 0.0005)) { cnt++; bSum += b.base; vSum += b.vat; }
              }
              return { rate: rt, count: cnt, base: r2(bSum), vat: r2(vSum), tot: r2(bSum + vSum) };
            }).filter(x => x.count > 0);
            const actRows = activeActivities.map(a => {
              const list = invs.filter(r => r.actId === a.id);
              const base = r2(list.reduce((s, r) => s + r.br.base, 0));
              const vat = r2(list.reduce((s, r) => s + r.br.iva, 0));
              const irpf = r2(list.reduce((s, r) => s + (r.br.irpfAmount || 0), 0));
              const tot = r2(list.reduce((s, r) => s + r.br.total, 0));
              const payable = r2(list.reduce((s, r) => s + r.br.payableTotal, 0));
              return { name: a.name, regime: a.ivaRegime, count: list.length, base, vat, irpf, tot, payable };
            });
            const totBase = r2(invs.reduce((s, r) => s + r.br.base, 0));
            const totVat = r2(invs.reduce((s, r) => s + r.br.iva, 0));
            const totIrpf = r2(invs.reduce((s, r) => s + (r.br.irpfAmount || 0), 0));
            const totAll = r2(invs.reduce((s, r) => s + r.br.total, 0));
            const totPayable = r2(invs.reduce((s, r) => s + r.br.payableTotal, 0));
            const totPaid = r2(invs.reduce((s, r) => s + r.paid, 0));
            return {
              title: 'Resumen anual de ingresos', badge: 'Apoyo modelos fiscales',
              desc: 'Desglose trimestral, por actividad, por tipos de IVA configurados y retenciones IRPF soportadas listo para modelos 303, 390, 130 y 100.',
              filtersHtml: \`<label class="field">Ejercicio fiscal<select id="rr-f-year">\${yrs.map(n => \`<option value="\${n}" \${n === y ? 'selected' : ''}>\${n}</option>\`).join('')}</select></label>\`,
              summary: [
                { label: 'Facturas vigentes', value: String(invs.length) },
                { label: 'Base imponible total', value: eur(totBase) },
                { label: 'IVA repercutido total', value: eur(totVat) },
                ...(totIrpf > 0.005 ? [{ label: 'Ret. IRPF soportadas', value: eur(-totIrpf) }] : []),
                { label: (totIrpf > 0.005 ? 'Total a pagar' : 'Total facturado') + ' (cobrado ' + eur(totPaid) + ')', value: eur(totIrpf > 0.005 ? totPayable : totAll) },
              ],
              previewHeaders: ['Trimestre', 'Facturas', 'Base imponible', 'IVA repercutido', 'Total factura', 'Ret. IRPF', 'A pagar'],
              previewRows: [
                ...qRows.map(q => [\`\${q.qn}.º Trimestre \${y}\`, String(q.count), eur(q.base), eur(q.vat), eur(q.tot), eur(-q.irpf), eur(q.payable)]),
                [\`TOTAL \${y}\`, String(invs.length), eur(totBase), eur(totVat), eur(totAll), eur(-totIrpf), eur(totPayable)],
              ],
              footNote: 'Excluye borradores y facturas anuladas; incluye desglose dinámico por cada tipo de IVA vigente en el ejercicio.',
              canDownload: invs.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Resumen_Anual_Ingresos_\${y}\`,
                  title: \`RESUMEN ANUAL DE INGRESOS PARA MODELOS FISCALES · \${y}\`,
                  subtitle: \`\${clinicCfg.differentiatedSectors ? 'Sectores diferenciados de IVA' : 'Actividad unificada'} · \${invs.length} facturas vigentes\`,
                  clinic: clinicCfg,
                  summaryCards: [
                    { label: 'Facturas vigentes', value: String(invs.length) },
                    { label: 'Base imponible', value: eur(totBase) },
                    { label: 'IVA repercutido', value: eur(totVat) },
                    ...(totIrpf > 0.005 ? [{ label: 'Retenciones IRPF', value: eur(-totIrpf) }] : []),
                    { label: totIrpf > 0.005 ? 'Total a pagar' : 'Total facturado', value: eur(totIrpf > 0.005 ? totPayable : totAll) },
                  ],
                  sections: [
                    {
                      heading: '1. Resumen trimestral (Mod. 303 / 390 / 130)',
                      columns: [
                        { label: 'Trimestre', w: 45 }, { label: 'Fact.', w: 20, align: 'right' },
                        { label: 'Base imponible', w: 42, align: 'right' }, { label: 'IVA total', w: 38, align: 'right' },
                        { label: 'Total factura', w: 42, align: 'right' }, { label: 'Ret. IRPF', w: 40, align: 'right' }, { label: 'Total a pagar', w: 46, align: 'right' },
                      ],
                      rows: [
                        ...qRows.map(q => [\`T\${q.qn} · \${y}\`, String(q.count), eur(q.base), eur(q.vat), eur(q.tot), eur(-q.irpf), eur(q.payable)]),
                        { _total: true, cells: [\`TOTAL \${y}\`, String(invs.length), eur(totBase), eur(totVat), eur(totAll), eur(-totIrpf), eur(totPayable)] },
                      ],
                    },
                    {
                      heading: '2. Desglose anual por tipo de IVA aplicado',
                      columns: [
                        { label: 'Tipo de IVA', w: 85 }, { label: 'Facturas', w: 32, align: 'right' },
                        { label: 'Base imponible', w: 52, align: 'right' }, { label: 'Cuota IVA', w: 52, align: 'right' }, { label: 'Subtotal', w: 52, align: 'right' },
                      ],
                      rows: [
                        ...rateRows.map(r => [r.rate === 0 ? 'Exento / No sujeto (0 %)' : \`IVA \${fmtTaxRate(r.rate)} %\`, String(r.count), eur(r.base), eur(r.vat), eur(r.tot)]),
                        { _total: true, cells: ['TOTAL IVA', String(invs.length), eur(totBase), eur(totVat), eur(totAll)] },
                      ],
                    },
                    {
                      heading: '3. Desglose anual por actividad económica',
                      columns: [
                        { label: 'Actividad económica', w: 62 }, { label: 'Régimen IVA', w: 50 },
                        { label: 'Fact.', w: 18, align: 'right' }, { label: 'Base', w: 36, align: 'right' },
                        { label: 'IVA', w: 34, align: 'right' }, { label: 'Ret. IRPF', w: 34, align: 'right' }, { label: 'A pagar', w: 39, align: 'right' },
                      ],
                      rows: [
                        ...actRows.map(a => [a.name, a.regime || '—', String(a.count), eur(a.base), eur(a.vat), eur(-a.irpf), eur(a.payable)]),
                        { _total: true, cells: ['TOTAL ACTIVIDADES', '', String(invs.length), eur(totBase), eur(totVat), eur(-totIrpf), eur(totPayable)] },
                      ],
                    },
                  ],
                  csvHeaders: ['Bloque', 'Concepto', 'Facturas', 'Base imponible', 'IVA total', 'Total factura', 'Retención IRPF', 'Total a pagar'],
                  csvRows: [
                    ...qRows.map(q => ['Trimestre', \`T\${q.qn}/\${y}\`, q.count, csvNum(q.base), csvNum(q.vat), csvNum(q.tot), csvNum(q.irpf), csvNum(q.payable)]),
                    ...rateRows.map(r => ['Tipo IVA', r.rate === 0 ? '0 %' : \`\${fmtTaxRate(r.rate)} %\`, r.count, csvNum(r.base), csvNum(r.vat), csvNum(r.tot), '', '']),
                    ...actRows.map(a => ['Actividad', a.name, a.count, csvNum(a.base), csvNum(a.vat), csvNum(a.tot), csvNum(a.irpf), csvNum(a.payable)]),
                  ],
                });
              },
            };
          }

          // 9. RESUMEN ANUAL DE GASTOS (PARA MODELOS FISCALES)
          if (id === 'mgmt-expenses-summary') {
            const y = Number(fval('year', curY));
            const exps = getIndexedExpenses().filter(e => e.fy === y);
            const qRows = [1, 2, 3, 4].map(qn => {
              const list = exps.filter(x => x.fq === qn);
              const base = list.reduce((s, x) => s + (Number(x.base) || 0), 0);
              const vat = list.reduce((s, x) => s + (Number(x.vat) || 0), 0);
              const vatDed = list.reduce((s, x) => s + Math.round((Number(x.vat) || 0) * getExpenseDeductPct(x) / 100), 0);
              const re = list.reduce((s, x) => s + (Number(x.re) || 0), 0);
              const ret = list.reduce((s, x) => s + (Number(x.ret) || 0), 0);
              const tot = list.reduce((s, x) => s + (Number(x.total) || 0), 0);
              return { qn, count: list.length, base, vat, vatDed, re, ret, tot };
            });
            const byConcept = new Map();
            for (const x of exps) {
              const k = x.concept || 'Sin clasificar';
              const cur = byConcept.get(k) || { concept: k, count: 0, base: 0, vat: 0, vatDed: 0, re: 0, ret: 0, tot: 0 };
              cur.count++;
              cur.base += Number(x.base) || 0;
              cur.vat += Number(x.vat) || 0;
              cur.vatDed += Math.round((Number(x.vat) || 0) * getExpenseDeductPct(x) / 100);
              cur.re += Number(x.re) || 0;
              cur.ret += Number(x.ret) || 0;
              cur.tot += Number(x.total) || 0;
              byConcept.set(k, cur);
            }
            const conceptRows = [...byConcept.values()].sort((a, b) => b.base - a.base);
            const totBase = exps.reduce((s, x) => s + (Number(x.base) || 0), 0);
            const totVat = exps.reduce((s, x) => s + (Number(x.vat) || 0), 0);
            const totVatDed = exps.reduce((s, x) => s + Math.round((Number(x.vat) || 0) * getExpenseDeductPct(x) / 100), 0);
            const totRet = exps.reduce((s, x) => s + (Number(x.ret) || 0), 0);
            const totRe = exps.reduce((s, x) => s + (Number(x.re) || 0), 0);
            const totPay = exps.reduce((s, x) => s + (Number(x.total) || 0), 0);
            return {
              title: 'Resumen anual de gastos', badge: 'Apoyo modelos fiscales',
              desc: 'Agrupación por trimestre y concepto fiscal (IRPF/IS), IVA soportado vs deducible, recargo de equivalencia y retenciones.',
              filtersHtml: \`<label class="field">Ejercicio fiscal<select id="rr-f-year">\${yrs.map(n => \`<option value="\${n}" \${n === y ? 'selected' : ''}>\${n}</option>\`).join('')}</select></label>\`,
              summary: [
                { label: 'Facturas / asientos', value: String(exps.length) },
                { label: 'Base imponible gastos', value: moneyCents(totBase) },
                { label: 'IVA deducible orient.', value: \`\${moneyCents(totVatDed)} (de \${moneyCents(totVat)})\` },
                { label: 'Retenciones (111/115)', value: moneyCents(totRet) },
              ],
              previewHeaders: [isCompany ? 'Concepto de gasto' : 'Concepto IRPF', 'Reg.', 'Base', 'IVA sop.', 'IVA deduc.', 'Recargo', 'Retención', 'A pagar'],
              previewRows: conceptRows.map(c => [c.concept, String(c.count), moneyCents(c.base), moneyCents(c.vat), moneyCents(c.vatDed), moneyCents(c.re), moneyCents(c.ret), moneyCents(c.tot)]),
              footNote: 'El PDF incluye tanto el resumen por trimestres (1T–4T) como el desglose completo por concepto deducible.',
              canDownload: exps.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Resumen_Anual_Gastos_\${y}\`,
                  title: \`RESUMEN ANUAL DE GASTOS PARA MODELOS FISCALES · \${y}\`,
                  subtitle: \`\${clinicCfg.differentiatedSectors ? 'Sectores diferenciados · Prorrata ' + prorrataPct + ' %' : 'Actividad unificada'} · \${exps.length} registros\`,
                  clinic: clinicCfg, accentRgb: [0, 92, 85],
                  summaryCards: [
                    { label: 'Registros', value: String(exps.length) },
                    { label: 'Base gastos', value: moneyCents(totBase) },
                    { label: 'IVA deducible orient.', value: moneyCents(totVatDed) },
                    { label: 'Retenciones IRPF', value: moneyCents(totRet) },
                  ],
                  sections: [
                    {
                      heading: '1. Resumen trimestral de compras y gastos',
                      columns: [
                        { label: 'Trimestre', w: 36 }, { label: 'Reg.', w: 16, align: 'right' },
                        { label: 'Base imponible', w: 36, align: 'right' }, { label: 'IVA soportado', w: 36, align: 'right' },
                        { label: 'IVA deducible', w: 36, align: 'right' }, { label: 'Recargo eq.', w: 34, align: 'right' },
                        { label: 'Retención', w: 34, align: 'right' }, { label: 'Total a pagar', w: 45, align: 'right' },
                      ],
                      rows: [
                        ...qRows.map(q => [\`T\${q.qn} · \${y}\`, String(q.count), moneyCents(q.base), moneyCents(q.vat), moneyCents(q.vatDed), moneyCents(q.re), moneyCents(q.ret), moneyCents(q.tot)]),
                        { _total: true, cells: [\`TOTAL \${y}\`, String(exps.length), moneyCents(totBase), moneyCents(totVat), moneyCents(totVatDed), moneyCents(totRe), moneyCents(totRet), moneyCents(totPay)] },
                      ],
                    },
                    {
                      heading: \`2. Desglose por \${isCompany ? 'concepto de gasto' : 'concepto IRPF (casillas Renta / Mod. 130)'}\`,
                      columns: [
                        { label: isCompany ? 'Concepto de gasto' : 'Concepto IRPF', w: 92 }, { label: 'Reg.', w: 14, align: 'right' },
                        { label: 'Base', w: 30, align: 'right' }, { label: 'IVA sop.', w: 28, align: 'right' },
                        { label: 'IVA deduc.', w: 28, align: 'right' }, { label: 'Recargo', w: 24, align: 'right' },
                        { label: 'Retención', w: 25, align: 'right' }, { label: 'A pagar', w: 32, align: 'right' },
                      ],
                      rows: [
                        ...conceptRows.map(c => [c.concept, String(c.count), moneyCents(c.base), moneyCents(c.vat), moneyCents(c.vatDed), moneyCents(c.re), moneyCents(c.ret), moneyCents(c.tot)]),
                        { _total: true, cells: ['TOTAL CONCEPTOS', String(exps.length), moneyCents(totBase), moneyCents(totVat), moneyCents(totVatDed), moneyCents(totRe), moneyCents(totRet), moneyCents(totPay)] },
                      ],
                    },
                  ],
                  csvHeaders: ['Bloque', 'Concepto', 'Registros', 'Base', 'IVA soportado', 'IVA deducible orient.', 'Recargo eq.', 'Retención', 'A pagar'],
                  csvRows: [
                    ...qRows.map(q => ['Trimestre', \`T\${q.qn}/\${y}\`, q.count, csvNum(q.base / 100), csvNum(q.vat / 100), csvNum(q.vatDed / 100), csvNum(q.re / 100), csvNum(q.ret / 100), csvNum(q.tot / 100)]),
                    ...conceptRows.map(c => ['Concepto', c.concept, c.count, csvNum(c.base / 100), csvNum(c.vat / 100), csvNum(c.vatDed / 100), csvNum(c.re / 100), csvNum(c.ret / 100), csvNum(c.tot / 100)]),
                  ],
                });
              },
            };
          }

          // 10. CUADRO DE AMORTIZACIONES
          if (id === 'mgmt-amort-schedule') {
            const y = Number(fval('year', curY));
            const assets = getAssetStatsAll();
            const rows = assets.map(a => {
              const prevAcc = a.amorts.filter(e => e.fy < y).reduce((s, e) => s + (Number(e.base) || 0), 0);
              const qAmort = [1, 2, 3, 4].map(qn => a.amorts.filter(e => e.fy === y && e.fq === qn).reduce((s, e) => s + (Number(e.base) || 0), 0));
              const yearTot = qAmort.reduce((s, n) => s + n, 0);
              const accEnd = prevAcc + yearTot;
              const netEnd = Math.max(0, a.base - accEnd);
              return { ...a, prevAcc, qAmort, yearTot, accEnd, netEnd };
            });
            const totBase = rows.reduce((s, r) => s + r.base, 0);
            const totYear = rows.reduce((s, r) => s + r.yearTot, 0);
            const totAcc = rows.reduce((s, r) => s + r.accEnd, 0);
            const totNet = rows.reduce((s, r) => s + r.netEnd, 0);
            return {
              title: 'Listado del cuadro de amortizaciones', badge: 'Contabilidad · Inmovilizado',
              desc: 'Amortización acumulada previa, cuotas trimestrales del ejercicio seleccionado y valor neto contable pendiente.',
              filtersHtml: \`<label class="field">Ejercicio fiscal<select id="rr-f-year">\${yrs.map(n => \`<option value="\${n}" \${n === y ? 'selected' : ''}>\${n}</option>\`).join('')}</select></label>\`,
              summary: [
                { label: 'Bienes inventariados', value: String(rows.length) },
                { label: 'Base adquisición', value: moneyCents(totBase) },
                { label: \`Dotación ejercicio \${y}\`, value: moneyCents(totYear) },
                { label: 'Valor neto pendiente', value: moneyCents(totNet) },
              ],
              previewHeaders: ['Bien / Alta', 'Base', '%', 'Acum. prev.', '1T', '2T', '3T', '4T', \`Dot. \${y}\`, 'Valor neto'],
              previewRows: rows.map(r => [\`\${r.assetDesc} (\${fmtDateEs(r.date)})\`, moneyCents(r.base), r.annualPct + '%', moneyCents(r.prevAcc), moneyCents(r.qAmort[0]), moneyCents(r.qAmort[1]), moneyCents(r.qAmort[2]), moneyCents(r.qAmort[3]), moneyCents(r.yearTot), moneyCents(r.netEnd)]),
              footNote: 'Las cuotas trimestrales proceden de los asientos de amortización registrados en Almacén → Gastos → Bienes de inversión.',
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Cuadro_Amortizaciones_\${y}\`,
                  title: \`CUADRO DE AMORTIZACIONES DE INMOVILIZADO · EJERCICIO \${y}\`,
                  subtitle: \`\${rows.length} bienes de inversión · Dotación \${y}: \${moneyCents(totYear)}\`,
                  clinic: clinicCfg, accentRgb: [91, 51, 145],
                  summaryCards: [
                    { label: 'Bienes', value: String(rows.length) },
                    { label: 'Base adquisición', value: moneyCents(totBase) },
                    { label: \`Amortización \${y}\`, value: moneyCents(totYear) },
                    { label: 'Valor neto al cierre', value: moneyCents(totNet) },
                  ],
                  sections: [{
                    heading: \`Cuadro anual de amortizaciones (\${y})\`,
                    columns: [
                      { label: 'Bien de inversión', w: 56 }, { label: 'Alta', w: 20 }, { label: 'Tipo', w: 24 },
                      { label: 'Base', w: 24, align: 'right' }, { label: '%', w: 12, align: 'right' },
                      { label: 'Acum. prev.', w: 24, align: 'right' }, { label: '1T', w: 19, align: 'right' }, { label: '2T', w: 19, align: 'right' },
                      { label: '3T', w: 19, align: 'right' }, { label: '4T', w: 19, align: 'right' }, { label: \`Total \${y}\`, w: 22, align: 'right' }, { label: 'Valor neto', w: 25, align: 'right' },
                    ],
                    rows: [
                      ...rows.map(r => [r.assetDesc, fmtDateEs(r.date), r.assetType, moneyCents(r.base), r.annualPct + '%', moneyCents(r.prevAcc), moneyCents(r.qAmort[0]), moneyCents(r.qAmort[1]), moneyCents(r.qAmort[2]), moneyCents(r.qAmort[3]), moneyCents(r.yearTot), moneyCents(r.netEnd)]),
                      { _total: true, cells: ['TOTAL', '', '', moneyCents(totBase), '', moneyCents(totAcc - totYear), '', '', '', '', moneyCents(totYear), moneyCents(totNet)] },
                    ],
                  }],
                  csvHeaders: ['Bien', 'Fecha alta', 'Factura', 'Actividad', 'Tipo', 'Base', '% Amort.', 'Acumulada previa', '1T', '2T', '3T', '4T', \`Dotación \${y}\`, 'Acumulada cierre', 'Valor neto cierre', 'Baja'],
                  csvRows: rows.map(r => [r.assetDesc, fmtDateEs(r.date), r.number, r.activityName, r.assetType, csvNum(r.base / 100), r.annualPct, csvNum(r.prevAcc / 100), csvNum(r.qAmort[0] / 100), csvNum(r.qAmort[1] / 100), csvNum(r.qAmort[2] / 100), csvNum(r.qAmort[3] / 100), csvNum(r.yearTot / 100), csvNum(r.accEnd / 100), csvNum(r.netEnd / 100), r.offDate ? fmtDateEs(r.offDate) : '']),
                });
              },
            };
          }

          // 11. CUADRO DE REGULARIZACIONES DE IVA
          if (id === 'mgmt-ivareg-schedule') {
            const yearScope = fval('year', 'all');
            const assets = getAssetStatsAll();
            const regs = (state.ivaRegularizations || [])
              .filter(r => yearScope === 'all' || String(r.year) === yearScope)
              .map(r => {
                const a = assets.find(x => x.id === r.assetId || x.legacyKey === r.assetKey);
                return { ...r, assetDesc: a?.assetDesc || r.assetDesc || 'Bien de inversión', assetBase: a?.base || 0, assetVat: a?.vat || 0 };
              })
              .sort((a, b) => (Number(b.year) - Number(a.year)) || String(a.id || '').localeCompare(String(b.id || '')));
            const assetsInReg = assets.filter(a => a.yearsRE > 0);
            const totAdj = regs.reduce((s, r) => s + (Number(r.adjustmentCents) || 0), 0);
            return {
              title: 'Listado del cuadro de regularizaciones IVA', badge: 'LIVA Arts. 107 y 110',
              desc: 'Seguimiento de bienes en periodo de regularización (5/10 años) y ajustes anuales o por baja para Casilla 43 del Modelo 303.',
              filtersHtml: \`<label class="field">Ejercicio<select id="rr-f-year">
                <option value="all" \${yearScope === 'all' ? 'selected' : ''}>Todos los ejercicios</option>
                \${yrs.map(n => \`<option value="\${n}" \${yearScope === String(n) ? 'selected' : ''}>\${n}</option>\`).join('')}
              </select></label>\`,
              summary: [
                { label: 'Bienes con regularización', value: String(assetsInReg.length) },
                { label: 'Regularizaciones registradas', value: String(regs.length) },
                { label: 'Ajuste neto (Casilla 43)', value: signedMoneyCents(totAdj) },
                { label: 'Prorrata vigente clínica', value: prorrataPct + ' %' },
              ],
              previewHeaders: ['Ejercicio', 'Asiento', 'Bien de inversión', 'Tipo LIVA', 'Prorr. inic.', 'Prorr. def.', 'Ajuste IVA (Cas. 43)', 'Observaciones'],
              previewRows: regs.length
                ? regs.map(r => [String(r.year), r.id || 'REG', r.assetDesc, r.kind === 'disposal' ? 'Art. 110 (Baja/Transm.)' : 'Art. 107 (Anual)', (r.initialProrrata ?? 0) + '%', (r.yearProrrata ?? 0) + '%', signedMoneyCents(r.adjustmentCents), r.note || '—'])
                : assetsInReg.map(a => [\`\${a.acqYear}–\${a.regEndYear}\`, 'Seguimiento', a.assetDesc, \`\${a.yearsRE} años\`, a.initialProrrata + '%', prorrataPct + '%', '0,00 € (sin ajuste)', 'Solo regulariza si |Δ prorrata| > 10 puntos']),
              footNote: 'Si la diferencia entre prorrata inicial y definitiva no supera 10 puntos porcentuales, no procede ajuste anual (Art. 107 LIVA).',
              canDownload: assetsInReg.length > 0 || regs.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Cuadro_Regularizaciones_IVA_\${yearScope === 'all' ? 'Plurianual' : yearScope}\`,
                  title: 'CUADRO DE REGULARIZACIONES DE IVA · BIENES DE INVERSIÓN',
                  subtitle: \`Arts. 107 y 110 LIVA · Casilla 43 Modelo 303 · Ámbito: \${yearScope === 'all' ? 'Plurianual' : yearScope}\`,
                  clinic: clinicCfg, accentRgb: [91, 51, 145],
                  summaryCards: [
                    { label: 'Bienes sujetos a seguimiento', value: String(assetsInReg.length) },
                    { label: 'Regularizaciones registradas', value: String(regs.length) },
                    { label: 'Ajuste acumulado Cas. 43', value: signedMoneyCents(totAdj) },
                    { label: 'Prorrata clínica', value: prorrataPct + ' %' },
                  ],
                  sections: [
                    {
                      heading: '1. Bienes en seguimiento de regularización (5 años muebles / 10 años inmuebles)',
                      columns: [
                        { label: 'Bien de inversión', w: 68 }, { label: 'Adquisición', w: 22 }, { label: 'Base adq.', w: 28, align: 'right' },
                        { label: 'IVA soportado', w: 28, align: 'right' }, { label: 'Prorr. inic.', w: 22, align: 'right' },
                        { label: 'Periodo reg.', w: 30 }, { label: 'Ajustes reg.', w: 30, align: 'right' }, { label: 'Estado', w: 45 },
                      ],
                      rows: assetsInReg.map(a => [a.assetDesc, fmtDateEs(a.date), moneyCents(a.base), moneyCents(a.vat), a.initialProrrata + ' %', \`\${a.acqYear}–\${a.regEndYear} (\${a.yearsRE} a)\`, signedMoneyCents(a.ivaRegTotal), a.offDate ? 'Baja ' + fmtDateEs(a.offDate) : 'Activo']),
                    },
                    {
                      heading: '2. Regularizaciones registradas (Casilla 43 · Mod. 303)',
                      emptyText: 'Sin regularizaciones de IVA registradas en el periodo seleccionado.',
                      columns: [
                        { label: 'Ejercicio', w: 18 }, { label: 'Asiento', w: 32 }, { label: 'Bien de inversión', w: 62 },
                        { label: 'Supuesto LIVA', w: 38 }, { label: 'Prorr. inic.', w: 20, align: 'right' },
                        { label: 'Prorr. año', w: 20, align: 'right' }, { label: 'Ajuste IVA', w: 28, align: 'right' }, { label: 'Nota', w: 55 },
                      ],
                      rows: regs.map(r => [String(r.year), r.id || 'REG', r.assetDesc, r.kind === 'disposal' ? 'Art. 110 (Transmisión/baja)' : 'Art. 107 (Regularización anual)', (r.initialProrrata ?? 0) + ' %', (r.yearProrrata ?? 0) + ' %', signedMoneyCents(r.adjustmentCents), r.note || '—']),
                    },
                  ],
                  csvHeaders: ['Sección', 'Ejercicio / Periodo', 'Asiento', 'Bien', 'Supuesto LIVA', 'Prorrata inicial (%)', 'Prorrata año (%)', 'Ajuste IVA Cas. 43 (€)', 'Nota'],
                  csvRows: [
                    ...assetsInReg.map(a => ['Bien seguimiento', \`\${a.acqYear}-\${a.regEndYear}\`, a.number, a.assetDesc, \`\${a.yearsRE} años\`, a.initialProrrata, prorrataPct, csvNum(a.ivaRegTotal / 100), a.offDate ? 'Baja ' + fmtDateEs(a.offDate) : 'Activo']),
                    ...regs.map(r => ['Regularización', r.year, r.id || '', r.assetDesc, r.kind === 'disposal' ? 'Art. 110' : 'Art. 107', r.initialProrrata ?? 0, r.yearProrrata ?? 0, csvNum((Number(r.adjustmentCents) || 0) / 100), r.note || '']),
                  ],
                });
              },
            };
          }

          // 12. LISTADO DE FACTURAS DE INGRESOS (FILTRABLE)
          if (id === 'mgmt-invoices-list') {
            const y = fval('year', String(curY));
            const actF = fval('act', 'all');
            const docF = fval('doc', 'issued');
            const payF = fval('pay', 'all');
            const rows = getIndexedInvoices().filter(r => {
              if (y !== 'all' && String(r.year) !== y) return false;
              if (actF !== 'all' && r.actId !== actF) return false;
              if (docF === 'issued' && r.isDraft) return false;
              else if (docF === 'drafts' && !r.isDraft) return false;
              else if (!['all','issued','drafts'].includes(docF) && r.docTypeLabel !== docF) return false;
              if (payF !== 'all' && r.payLabel !== payF) return false;
              return true;
            }).sort((a, b) => String(b.dateIso).localeCompare(String(a.dateIso)));
            const base = r2(rows.filter(r => !r.isCancelled).reduce((s, r) => s + r.br.base, 0));
            const tot = r2(rows.filter(r => !r.isCancelled).reduce((s, r) => s + r.br.total, 0));
            const pending = r2(rows.reduce((s, r) => s + r.pending, 0));
            return {
              title: 'Listado de facturas de ingresos', badge: 'Listado filtrable',
              desc: 'Facturas emitidas o borradores filtrables por ejercicio, actividad económica, tipo de documento y estado de cobro.',
              filtersHtml: \`
                <label class="field">Ejercicio<select id="rr-f-year"><option value="all" \${y === 'all' ? 'selected' : ''}>Todos</option>\${yrs.map(n => \`<option value="\${n}" \${y === String(n) ? 'selected' : ''}>\${n}</option>\`).join('')}</select></label>
                <label class="field">Actividad<select id="rr-f-act"><option value="all" \${actF === 'all' ? 'selected' : ''}>Todas</option>\${activeActivities.map(a => \`<option value="\${a.id}" \${actF === a.id ? 'selected' : ''}>\${esc(a.name)}</option>\`).join('')}</select></label>
                <label class="field">Tipo documento<select id="rr-f-doc">
                  <option value="issued" \${docF === 'issued' ? 'selected' : ''}>Emitidas (todas)</option>
                  <option value="all" \${docF === 'all' ? 'selected' : ''}>Emitidas + Borradores</option>
                  <option value="Ordinaria" \${docF === 'Ordinaria' ? 'selected' : ''}>Ordinarias</option>
                  <option value="Simplificada" \${docF === 'Simplificada' ? 'selected' : ''}>Simplificadas</option>
                  <option value="Recapitulativa" \${docF === 'Recapitulativa' ? 'selected' : ''}>Recapitulativas</option>
                  <option value="Rectificativa" \${docF === 'Rectificativa' ? 'selected' : ''}>Rectificativas</option>
                  <option value="drafts" \${docF === 'drafts' ? 'selected' : ''}>Solo Borradores</option>
                </select></label>
                <label class="field">Estado cobro<select id="rr-f-pay">
                  <option value="all" \${payF === 'all' ? 'selected' : ''}>Todos</option>
                  <option value="Cobrada" \${payF === 'Cobrada' ? 'selected' : ''}>Cobrada</option>
                  <option value="Parcial" \${payF === 'Parcial' ? 'selected' : ''}>Parcial</option>
                  <option value="Pendiente" \${payF === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                  <option value="Anulada" \${payF === 'Anulada' ? 'selected' : ''}>Anulada</option>
                </select></label>
              \`,
              summary: [
                { label: 'Documentos', value: String(rows.length) },
                { label: 'Base imponible', value: eur(base) },
                { label: 'Total documentos', value: eur(tot) },
                { label: 'Pendiente de cobro', value: eur(pending) },
              ],
              previewHeaders: ['Fecha', 'Documento', 'Tipo', 'Actividad', 'Cliente pagador', 'Estado', 'Base', 'Total', 'Pendiente'],
              previewRows: rows.slice(0, 40).map(r => [fmtDateEs(r.dateIso), r.inv.id, r.docTypeLabel, r.activityLabel, r.payerName, r.payLabel, eur(r.br.base), eur(r.br.total), eur(r.pending)]),
              footNote: \`Mostrando \${Math.min(40, rows.length)} de \${rows.length} documentos coincidentes.\`,
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Listado_Facturas_Ingresos_\${y}\`,
                  title: \`LISTADO DE FACTURAS DE INGRESOS · \${y === 'all' ? 'HISTÓRICO' : y}\`,
                  subtitle: \`\${rows.length} documentos · Total \${eur(tot)} · Pendiente \${eur(pending)}\`,
                  clinic: clinicCfg,
                  summaryCards: [
                    { label: 'Documentos', value: String(rows.length) },
                    { label: 'Base imponible', value: eur(base) },
                    { label: 'Total facturado', value: eur(tot) },
                    { label: 'Pendiente cobro', value: eur(pending) },
                  ],
                  sections: [{
                    heading: 'Relación de facturas filtradas',
                    columns: [
                      { label: 'Fecha', w: 20 }, { label: 'Documento', w: 30 }, { label: 'Tipo', w: 24 },
                      { label: 'Actividad', w: 32 }, { label: 'Cliente pagador / NIF', w: 56 }, { label: 'Estado', w: 21 },
                      { label: 'Base', w: 23, align: 'right' }, { label: 'IVA', w: 20, align: 'right' }, { label: 'Total', w: 24, align: 'right' }, { label: 'Pendiente', w: 23, align: 'right' },
                    ],
                    rows: [
                      ...rows.map(r => [fmtDateEs(r.dateIso), r.inv.id, r.docTypeLabel, r.activityLabel, \`\${r.payerName}\${r.payerNif ? ' (' + r.payerNif + ')' : ''}\`, r.payLabel, eur(r.br.base), eur(r.br.total - r.br.base), eur(r.br.total), eur(r.pending)]),
                      { _total: true, cells: ['TOTAL', \`\${rows.length} doc.\`, '', '', '', '', eur(base), eur(tot - base), eur(tot), eur(pending)] },
                    ],
                  }],
                  csvHeaders: ['Fecha', 'Documento', 'Tipo', 'Actividad', 'Cliente pagador', 'NIF / CIF', 'Estado cobro', 'Medio pago', 'Base', 'IVA', 'Total', 'Cobrado', 'Pendiente'],
                  csvRows: rows.map(r => [fmtDateEs(r.dateIso), r.inv.id, r.docTypeLabel, r.activityLabel, r.payerName, r.payerNif, r.payLabel, r.inv.method || '', csvNum(r.br.base), csvNum(r.br.total - r.br.base), csvNum(r.br.total), csvNum(r.paid), csvNum(r.pending)]),
                });
              },
            };
          }

          // 13. LISTADO DE FACTURAS DE GASTOS (FILTRABLE)
          if (id === 'mgmt-expenses-list') {
            const y = fval('year', String(curY));
            const qF = fval('q', 'all');
            const supF = fval('sup', 'all');
            const payF = fval('pay', 'all');
            const allExps = getIndexedExpenses();
            const supNames = [...new Set(allExps.map(x => x.supplier).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
            const rows = allExps.filter(x => {
              if (y !== 'all' && String(x.fy) !== y) return false;
              if (qF !== 'all' && String(x.fq) !== qF) return false;
              if (supF !== 'all' && x.supplier !== supF) return false;
              if (payF !== 'all' && (x.paymentStatus || 'Pagada') !== payF) return false;
              return true;
            }).sort((a, b) => String(b.dateIso).localeCompare(String(a.dateIso)));
            const base = rows.reduce((s, x) => s + (Number(x.base) || 0), 0);
            const vat = rows.reduce((s, x) => s + (Number(x.vat) || 0), 0);
            const ret = rows.reduce((s, x) => s + (Number(x.ret) || 0), 0);
            const tot = rows.reduce((s, x) => s + (Number(x.total) || 0), 0);
            return {
              title: 'Listado de facturas de gastos', badge: 'Listado filtrable',
              desc: 'Relación de facturas recibidas y asientos filtrables por ejercicio, trimestre, proveedor y estado de pago.',
              filtersHtml: \`
                <label class="field">Ejercicio<select id="rr-f-year"><option value="all" \${y === 'all' ? 'selected' : ''}>Todos</option>\${yrs.map(n => \`<option value="\${n}" \${y === String(n) ? 'selected' : ''}>\${n}</option>\`).join('')}</select></label>
                <label class="field">Trimestre<select id="rr-f-q"><option value="all" \${qF === 'all' ? 'selected' : ''}>Todos</option>\${[1,2,3,4].map(n => \`<option value="\${n}" \${qF === String(n) ? 'selected' : ''}>\${n}.º trimestre</option>\`).join('')}</select></label>
                <label class="field">Proveedor<select id="rr-f-sup"><option value="all" \${supF === 'all' ? 'selected' : ''}>Todos</option>\${supNames.map(s => \`<option value="\${esc(s)}" \${supF === s ? 'selected' : ''}>\${esc(s)}</option>\`).join('')}</select></label>
                <label class="field">Estado pago<select id="rr-f-pay">
                  <option value="all" \${payF === 'all' ? 'selected' : ''}>Todos</option>
                  <option value="Pagada" \${payF === 'Pagada' ? 'selected' : ''}>Pagada</option>
                  <option value="Pendiente" \${payF === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                  <option value="No aplica" \${payF === 'No aplica' ? 'selected' : ''}>No aplica (Amort.)</option>
                </select></label>
              \`,
              summary: [
                { label: 'Registros', value: String(rows.length) },
                { label: 'Base imponible', value: moneyCents(base) },
                { label: 'IVA soportado', value: moneyCents(vat) },
                { label: 'Total a pagar', value: moneyCents(tot) },
              ],
              previewHeaders: ['Fecha', 'N.º Factura', 'Proveedor', 'Actividad', 'Pago', 'Base', 'IVA', 'Ret.', 'A pagar'],
              previewRows: rows.slice(0, 40).map(x => [fmtDateEs(x.dateIso), x.number, x.supplier, x.activityName || '—', x.paymentStatus || 'Pagada', moneyCents(x.base), moneyCents(x.vat), moneyCents(x.ret), moneyCents(x.total)]),
              footNote: \`Mostrando \${Math.min(40, rows.length)} de \${rows.length} facturas de gasto.\`,
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Listado_Facturas_Gastos_\${y}\`,
                  title: \`LISTADO DE FACTURAS DE GASTOS · \${y === 'all' ? 'HISTÓRICO' : y}\`,
                  subtitle: \`\${rows.length} registros · Base \${moneyCents(base)} · A pagar \${moneyCents(tot)}\`,
                  clinic: clinicCfg, accentRgb: [0, 92, 85],
                  summaryCards: [
                    { label: 'Facturas / asientos', value: String(rows.length) },
                    { label: 'Base imponible', value: moneyCents(base) },
                    { label: 'IVA soportado', value: moneyCents(vat) },
                    { label: 'Total a pagar', value: moneyCents(tot) },
                  ],
                  sections: [{
                    heading: 'Relación de gastos filtrados',
                    columns: [
                      { label: 'Fecha / T', w: 24 }, { label: 'Factura', w: 28 }, { label: 'Proveedor', w: 46 },
                      { label: 'Actividad', w: 30 }, { label: isCompany ? 'Concepto' : 'Concepto IRPF', w: 45 }, { label: 'Pago', w: 20 },
                      { label: 'Base', w: 21, align: 'right' }, { label: 'IVA', w: 18, align: 'right' }, { label: 'Ret.', w: 18, align: 'right' }, { label: 'A pagar', w: 23, align: 'right' },
                    ],
                    rows: [
                      ...rows.map(x => [\`\${fmtDateEs(x.dateIso)} T\${x.fq}\`, x.number, x.supplier, x.activityName || '—', x.concept || '—', x.paymentStatus || 'Pagada', moneyCents(x.base), moneyCents(x.vat), moneyCents(x.ret), moneyCents(x.total)]),
                      { _total: true, cells: ['TOTAL', \`\${rows.length} reg.\`, '', '', '', '', moneyCents(base), moneyCents(vat), moneyCents(ret), moneyCents(tot)] },
                    ],
                  }],
                  csvHeaders: ['Fecha', 'Ejercicio', 'Trimestre', 'Factura', 'Proveedor', 'Actividad', isCompany ? 'Concepto' : 'Concepto IRPF', 'Tipo doc.', 'Operación', 'Pago', 'Medio', 'Base', 'IVA', 'Recargo', 'Retención', 'A pagar'],
                  csvRows: rows.map(x => [fmtDateEs(x.dateIso), x.fy, 'T' + x.fq, x.number, x.supplier, x.activityName || '', x.concept || '', x.docType || '', x.operationType || '', x.paymentStatus || '', x.paymentMethod || '', csvNum((Number(x.base) || 0) / 100), csvNum((Number(x.vat) || 0) / 100), csvNum((Number(x.re) || 0) / 100), csvNum((Number(x.ret) || 0) / 100), csvNum((Number(x.total) || 0) / 100)]),
                });
              },
            };
          }

          // 14. LISTADO DEL STOCK DISPONIBLE
          if (id === 'mgmt-stock-list') {
            const kindF = fval('kind', 'all');
            const statusF = fval('status', 'all');
            const supF = fval('sup', 'all');
            const supMap = new Map((state.suppliers || []).map(s => [s.id, s.name]));
            const allItems = [
              ...(state.medications || []).map(m => ({
                kind: 'Medicamento', code: m.regNumber || m.id, name: m.name, group: m.type || 'Ordinario',
                batch: m.batch || '—', expiry: m.expiry || '—', location: m.location || '—',
                supplier: supMap.get(m.supplierId) || m.lab || '—',
                stock: Number(m.stock) || 0, minStock: Number(m.minStock) || 0,
                cost: Number(m.cost) || 0, pvp: Number(m.pvp) || 0, status: m.status || 'Vigente',
              })),
              ...(state.products || []).map(p => ({
                kind: 'Producto', code: p.sku || p.id, name: p.name, group: p.category || 'Tienda',
                batch: '—', expiry: '—', location: p.location || '—',
                supplier: supMap.get(p.supplierId) || p.brand || '—',
                stock: Number(p.stock) || 0, minStock: Number(p.minStock) || 0,
                cost: Number(p.cost) || 0, pvp: Number(p.pvp) || 0,
                status: (Number(p.stock) || 0) <= 0 ? 'Agotado' : ((Number(p.stock) || 0) <= (Number(p.minStock) || 0) ? 'Stock bajo' : 'Disponible'),
              })),
            ];
            const supNames = [...new Set(allItems.map(i => i.supplier))].sort((a, b) => a.localeCompare(b, 'es'));
            const rows = allItems.filter(it => {
              if (kindF !== 'all' && it.kind !== kindF) return false;
              if (supF !== 'all' && it.supplier !== supF) return false;
              if (statusF === 'low' && !(it.stock > 0 && it.stock <= it.minStock)) return false;
              if (statusF === 'out' && it.stock > 0) return false;
              if (statusF === 'exp' && !/caduc/i.test(it.status)) return false;
              if (statusF === 'avail' && it.stock <= 0) return false;
              return true;
            });
            const totUnits = rows.reduce((s, r) => s + r.stock, 0);
            const totCost = r2(rows.reduce((s, r) => s + r.stock * r.cost, 0));
            const lowCount = rows.filter(r => r.stock <= r.minStock).length;
            return {
              title: 'Listado del stock disponible', badge: 'Almacén · Operativo',
              desc: 'Existencias actuales de medicamentos y productos con ubicación, lote, caducidad, stock mínimo y valoración.',
              filtersHtml: \`
                <label class="field">Tipo<select id="rr-f-kind">
                  <option value="all" \${kindF === 'all' ? 'selected' : ''}>Todos (Meds + Productos)</option>
                  <option value="Medicamento" \${kindF === 'Medicamento' ? 'selected' : ''}>Solo Medicamentos</option>
                  <option value="Producto" \${kindF === 'Producto' ? 'selected' : ''}>Solo Productos</option>
                </select></label>
                <label class="field">Estado existencias<select id="rr-f-status">
                  <option value="all" \${statusF === 'all' ? 'selected' : ''}>Todos</option>
                  <option value="avail" \${statusF === 'avail' ? 'selected' : ''}>Con stock disponible (&gt; 0)</option>
                  <option value="low" \${statusF === 'low' ? 'selected' : ''}>Bajo stock mínimo</option>
                  <option value="out" \${statusF === 'out' ? 'selected' : ''}>Agotados (0 ud.)</option>
                  <option value="exp" \${statusF === 'exp' ? 'selected' : ''}>Próxima caducidad</option>
                </select></label>
                <label class="field">Proveedor / Lab.<select id="rr-f-sup"><option value="all" \${supF === 'all' ? 'selected' : ''}>Todos</option>\${supNames.map(s => \`<option value="\${esc(s)}" \${supF === s ? 'selected' : ''}>\${esc(s)}</option>\`).join('')}</select></label>
              \`,
              summary: [
                { label: 'Referencias', value: String(rows.length) },
                { label: 'Unidades totales', value: String(totUnits) },
                { label: 'Bajo mínimo / Agotado', value: String(lowCount) },
                { label: 'Valor a coste neto', value: eur(totCost) },
              ],
              previewHeaders: ['Tipo', 'Artículo', 'Categoría', 'Lote / Cad.', 'Ubicación', 'Stock', 'Mín.', 'PVP'],
              previewRows: rows.slice(0, 40).map(r => [r.kind, r.name, r.group, r.batch !== '—' ? \`\${r.batch} · \${r.expiry}\` : '—', r.location, String(r.stock), String(r.minStock), eur(r.pvp)]),
              footNote: 'Actualizado en tiempo real con Almacén → Stock, Medicamentos y Productos.',
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Listado_Stock_Disponible_\${todayIso}\`,
                  title: 'LISTADO DEL STOCK DISPONIBLE',
                  subtitle: \`\${rows.length} referencias · \${totUnits} unidades · Valor coste \${eur(totCost)}\`,
                  clinic: clinicCfg, accentRgb: [0, 92, 85],
                  summaryCards: [
                    { label: 'Referencias', value: String(rows.length) },
                    { label: 'Unidades', value: String(totUnits) },
                    { label: 'Bajo mínimo / Agotado', value: String(lowCount) },
                    { label: 'Valor coste', value: eur(totCost) },
                  ],
                  sections: [{
                    heading: 'Detalle de existencias',
                    columns: [
                      { label: 'Tipo', w: 22 }, { label: 'Artículo', w: 62 }, { label: 'Categoría', w: 32 },
                      { label: 'Lote / Cad.', w: 30 }, { label: 'Ubicación', w: 30 }, { label: 'Proveedor', w: 36 },
                      { label: 'Stock', w: 14, align: 'right' }, { label: 'Mín.', w: 13, align: 'right' },
                      { label: 'Coste', w: 17, align: 'right' }, { label: 'PVP', w: 17, align: 'right' },
                    ],
                    rows: rows.map(r => [r.kind, r.name, r.group, r.batch !== '—' ? \`\${r.batch} · \${r.expiry}\` : '—', r.location, r.supplier, String(r.stock), String(r.minStock), eur(r.cost), eur(r.pvp)]),
                  }],
                  csvHeaders: ['Tipo', 'Referencia', 'Artículo', 'Categoría', 'Lote', 'Caducidad', 'Ubicación', 'Proveedor', 'Stock', 'Stock mínimo', 'Coste unit.', 'PVP unit.', 'Valor coste'],
                  csvRows: rows.map(r => [r.kind, r.code, r.name, r.group, r.batch, r.expiry, r.location, r.supplier, r.stock, r.minStock, csvNum(r.cost), csvNum(r.pvp), csvNum(r.stock * r.cost)]),
                });
              },
            };
          }

          // 15. LISTA DE PRECIOS AL PÚBLICO (PVP IMPUESTOS INCLUIDOS)
          if (id === 'price-public') {
            const incVet = !!fval('vet', true);
            const incGroom = !!fval('groom', true);
            const incProd = !!fval('prod', true);
            const incMed = !!fval('med', false);
            const onlyActive = !!fval('active', true);
            const typeByName = new Map((state.serviceTypes || []).map(t => [t.name, t]));
            const groups = [];

            if (incVet || incGroom) {
              const byCat = new Map();
              for (const s of (state.services || [])) {
                if (onlyActive && s.active === false) continue;
                const st = typeByName.get(s.type);
                const isGrooming = st?.activityId === 'grooming' || /peluquer/i.test(s.type || '');
                if (isGrooming && !incGroom) continue;
                if (!isGrooming && !incVet) continue;
                const key = (isGrooming ? 'Peluquería|' : 'Servicios veterinarios|') + (s.type || 'General');
                if (!byCat.has(key)) byCat.set(key, { block: isGrooming ? 'Peluquería' : 'Servicios veterinarios', category: s.type || 'General', items: [] });
                byCat.get(key).items.push({ code: s.code || '', name: s.name, detail: s.duration ? s.duration + ' min' : '', iva: Number(s.iva) || 21, pvp: Number(s.pvp) || 0 });
              }
              groups.push(...byCat.values());
            }
            if (incProd) {
              const byCat = new Map();
              for (const p of (state.products || [])) {
                const cat = p.category || 'Tienda';
                if (!byCat.has(cat)) byCat.set(cat, { block: 'Tienda de mascotas', category: cat, items: [] });
                byCat.get(cat).items.push({ code: p.sku || '', name: p.name, detail: p.format || p.brand || '', iva: Number(p.iva) || 21, pvp: Number(p.pvp) || 0 });
              }
              groups.push(...byCat.values());
            }
            if (incMed) {
              const byCat = new Map();
              for (const m of (state.medications || [])) {
                const cat = m.subtype || m.type || 'Medicamentos';
                if (!byCat.has(cat)) byCat.set(cat, { block: 'Medicamentos / Vacunas', category: cat, items: [] });
                byCat.get(cat).items.push({ code: m.regNumber || '', name: m.name, detail: m.presentation || '', iva: Number(m.iva) || 10, pvp: Number(m.pvp) || 0 });
              }
              groups.push(...byCat.values());
            }
            const flat = groups.flatMap(g => g.items.map(it => ({ block: g.block, category: g.category, ...it })));
            return {
              title: 'Lista de precios al público (PVP)', badge: 'Imprimible · PVP impuestos incluidos',
              desc: 'Tarifa pública actualizada dinámicamente desde los catálogos activos. PDF vertical diseñado para mostrador y recepción.',
              filtersHtml: \`
                <label class="flex items-center gap-1.5 text-xs font-medium cursor-pointer"><input id="rr-f-vet" type="checkbox" \${incVet ? 'checked' : ''} /><span>Servicios veterinarios</span></label>
                <label class="flex items-center gap-1.5 text-xs font-medium cursor-pointer"><input id="rr-f-groom" type="checkbox" \${incGroom ? 'checked' : ''} /><span>Peluquería</span></label>
                <label class="flex items-center gap-1.5 text-xs font-medium cursor-pointer"><input id="rr-f-prod" type="checkbox" \${incProd ? 'checked' : ''} /><span>Productos de tienda</span></label>
                <label class="flex items-center gap-1.5 text-xs font-medium cursor-pointer"><input id="rr-f-med" type="checkbox" \${incMed ? 'checked' : ''} /><span>Medicamentos / Vacunas</span></label>
                <label class="flex items-center gap-1.5 text-xs font-medium cursor-pointer sm:col-span-2"><input id="rr-f-active" type="checkbox" \${onlyActive ? 'checked' : ''} /><span>Mostrar solo servicios activos</span></label>
              \`,
              summary: [
                { label: 'Conceptos en tarifa', value: String(flat.length) },
                { label: 'Categorías', value: String(groups.length) },
                { label: 'Impuestos', value: 'PVP IVA incluido' },
                { label: 'Fecha vigencia', value: fmtDateEs(todayIso) },
              ],
              previewHeaders: ['Bloque', 'Categoría', 'Concepto', 'Detalle', 'IVA', 'PVP (IVA incl.)'],
              previewRows: flat.slice(0, 45).map(r => [r.block, r.category, r.name, r.detail || '—', r.iva + ' %', eur(r.pvp)]),
              footNote: 'Se genera en formato A4 vertical limpio con datos de cabecera de la clínica y fecha de actualización automática.',
              canDownload: flat.length > 0,
              exportFn: async (format) => {
                await exportPriceListDocument({ format, kind: 'public', clinic: clinicCfg, groups });
              },
            };
          }

          // 16. LISTA DE PRECIOS POR TARIFA CONFIGURADA
          if (id === 'price-shelter') {
            const customTariffs = getTariffs().filter(t => !t.isDefault);
            const selectedId = fval('tariff', customTariffs[0]?.id || '');
            const selectedTariff = customTariffs.find(t => t.id === selectedId) || customTariffs[0] || null;
            const incSrv = fval('srv', true) !== false;
            const incGroom = fval('groom', true) !== false;
            const incProd = fval('prod', true) !== false;
            const incMed = fval('med', true) !== false;
            const onlyDiff = !!fval('diff', false);
            const evalTariff = selectedTariff ? { ...selectedTariff, active: true } : null;
            const byCat = new Map();
            const pushGroupItem = (block, cat, item) => {
              const key = block + '||' + cat;
              if (!byCat.has(key)) byCat.set(key, { block, category: cat, items: [] });
              byCat.get(key).items.push(item);
            };
            if (evalTariff) {
              for (const s of (state.services || [])) {
                if (s.active === false) continue;
                const area = resolveServiceArea(s);
                if (area === 'grooming' && !incGroom) continue;
                if (area !== 'grooming' && !incSrv) continue;
                const pvp = Number(s.pvp) || 0;
                const tp = resolveTariffPrice({ tariff: evalTariff, kind: 'service', itemId: s.id, area, catalogPvp: pvp });
                if (onlyDiff && Math.abs(tp.price - pvp) < 0.005) continue;
                pushGroupItem(area === 'grooming' ? 'Peluquería' : 'Servicios veterinarios', s.type || 'General', {
                  code: s.code || '', name: s.name, iva: Number(s.iva ?? 21), pvp, tariffPrice: tp.price, note: s.notes || '',
                });
              }
              if (incProd) {
                for (const p of (state.products || [])) {
                  const pvp = Number(p.pvp) || 0;
                  const tp = resolveTariffPrice({ tariff: evalTariff, kind: 'prod', itemId: p.id, area: 'prod', catalogPvp: pvp });
                  if (onlyDiff && Math.abs(tp.price - pvp) < 0.005) continue;
                  pushGroupItem('Productos de tienda', p.category || 'Tienda', {
                    code: p.sku || '', name: p.name, iva: Number(p.iva ?? 21), pvp, tariffPrice: tp.price, note: '',
                  });
                }
              }
              if (incMed) {
                for (const m of (state.medications || [])) {
                  const pvp = Number(m.pvp) || 0;
                  const tp = resolveTariffPrice({ tariff: evalTariff, kind: 'med', itemId: m.id, area: 'med', catalogPvp: pvp });
                  if (onlyDiff && Math.abs(tp.price - pvp) < 0.005) continue;
                  pushGroupItem('Medicamentos', m.subtype || 'Medicamentos', {
                    code: m.cn || '', name: m.name, iva: Number(m.iva ?? 10), pvp, tariffPrice: tp.price, note: '',
                  });
                }
              }
            }
            const groups = [...byCat.values()];
            const flat = groups.flatMap(g => g.items.map(it => ({ block: g.block, category: g.category, ...it })));
            const avgDisc = flat.length ? Math.round(flat.reduce((s, x) => s + (x.pvp > 0 ? Math.max(0, (1 - x.tariffPrice / x.pvp) * 100) : 0), 0) / flat.length) : 0;
            return {
              title: 'Lista de precios por Tarifa', badge: 'Tarifa independiente',
              desc: 'Lista imprimible de precios calculada dinámicamente para cualquier tarifa especial configurada en Configuración → Tarifas.',
              filtersHtml: customTariffs.length ? \`
                <label class="field sm:col-span-2">Tarifa configurada<select id="rr-f-tariff">
                  \${customTariffs.map(t => \`<option value="\${esc(t.id)}" \${selectedTariff && t.id === selectedTariff.id ? 'selected' : ''}>\${esc(t.name)}\${t.active ? '' : ' (Desactivada)'}</option>\`).join('')}
                </select></label>
                <div class="sm:col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs font-medium">
                  <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="rr-f-srv" type="checkbox" \${incSrv ? 'checked' : ''} /><span>Servicios vet.</span></label>
                  <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="rr-f-groom" type="checkbox" \${incGroom ? 'checked' : ''} /><span>Peluquería</span></label>
                  <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="rr-f-prod" type="checkbox" \${incProd ? 'checked' : ''} /><span>Productos</span></label>
                  <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="rr-f-med" type="checkbox" \${incMed ? 'checked' : ''} /><span>Medicamentos</span></label>
                </div>
                <label class="flex items-center gap-2 text-xs font-medium cursor-pointer sm:col-span-4"><input id="rr-f-diff" type="checkbox" \${onlyDiff ? 'checked' : ''} /><span>Solo conceptos con precio distinto a PVP general</span></label>
              \` : '<p class="sm:col-span-4 text-xs text-light-outline">No hay tarifas especiales configuradas. Crea una en Configuración → Tarifas.</p>',
              summary: [
                { label: 'Conceptos incluidos', value: String(flat.length) },
                { label: 'Ahorro medio', value: avgDisc + ' %' },
                { label: 'Tarifa seleccionada', value: selectedTariff ? (selectedTariff.name.length > 26 ? selectedTariff.name.slice(0, 25) + '…' : selectedTariff.name) : '—' },
                { label: 'Estado', value: selectedTariff ? (selectedTariff.active ? 'Activada' : 'Desactivada') : '—' },
              ],
              previewHeaders: ['Bloque', 'Categoría', 'Concepto', 'PVP General', 'Precio Tarifa', 'Ahorro'],
              previewRows: flat.slice(0, 45).map(r => {
                const pct = r.pvp > 0 ? Math.max(0, Math.round((1 - r.tariffPrice / r.pvp) * 100)) : 0;
                return [r.block, r.category, r.name, eur(r.pvp), eur(r.tariffPrice), pct ? '-' + pct + ' %' : '—'];
              }),
              footNote: selectedTariff && selectedTariff.notes ? 'Notas internas de la tarifa: ' + selectedTariff.notes : 'Documento independiente de la lista de precios al público. Incluye comparativa PVP y precio de tarifa con IVA incluido.',
              canDownload: Boolean(selectedTariff && flat.length > 0),
              exportFn: async (format) => {
                await exportPriceListDocument({ format, kind: 'tariff', clinic: clinicCfg, agreementLabel: selectedTariff.name, groups });
              },
            };
          }

          // 17. LISTADO DE CLIENTES
          if (id === 'dir-clients') {
            const typeF = fval('type', 'all');
            const tariffF = fval('tariff', 'all');
            const statusF = fval('status', 'all');
            const remF = fval('rem', 'all');
            const petCountByCli = new Map();
            for (const p of (state.pets || [])) {
              petCountByCli.set(p.clientId, (petCountByCli.get(p.clientId) || 0) + 1);
            }
            const clientTariffLabel = (c) => {
              const ct = getClientTariff(c);
              if (ct.isInactiveAssigned) return ct.assignedTariff.name + ' (inactiva)';
              return ct.tariff.name;
            };
            const rows = (state.clients || []).filter(c => {
              if (typeF !== 'all') {
                const ct = c.type || 'Particular';
                if (typeF === 'Refugio / Protectora' ? !(ct === 'Refugio / Protectora' || ct === 'Protectora') : ct !== typeF) return false;
              }
              if (tariffF !== 'all' && (c.tariffId || TARIFF_GENERAL_ID) !== tariffF) return false;
              if (statusF !== 'all' && (c.status || 'Activo') !== statusF) return false;
              if (remF === 'yes' && !c.acceptsReminders) return false;
              if (remF === 'no' && c.acceptsReminders) return false;
              return true;
            }).sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'es'));
            const specialTariffCount = rows.filter(c => getClientTariff(c).isSpecial).length;
            return {
              title: 'Listado de clientes', badge: 'Directorio maestro',
              desc: 'Relación de propietarios, empresas y protectoras con datos fiscales, tarifa asignada, contacto y número de mascotas.',
              filtersHtml: \`
                <label class="field">Tipo cliente<select id="rr-f-type">
                  <option value="all" \${typeF === 'all' ? 'selected' : ''}>Todos</option>
                  <option value="Particular" \${typeF === 'Particular' ? 'selected' : ''}>Particular</option>
                  <option value="Empresa" \${typeF === 'Empresa' ? 'selected' : ''}>Empresa</option>
                  <option value="Núcleo zoológico" \${typeF === 'Núcleo zoológico' ? 'selected' : ''}>Núcleo zoológico</option>
                  <option value="Refugio / Protectora" \${typeF === 'Refugio / Protectora' ? 'selected' : ''}>Refugio / Protectora</option>
                </select></label>
                <label class="field">Tarifa asignada<select id="rr-f-tariff">
                  <option value="all" \${tariffF === 'all' ? 'selected' : ''}>Todas las tarifas</option>
                  \${getTariffs().map(t => \`<option value="\${esc(t.id)}" \${tariffF === t.id ? 'selected' : ''}>\${esc(t.name)}\${!t.isDefault && !t.active ? ' (Desactivada)' : ''}</option>\`).join('')}
                </select></label>
                <label class="field">Estado<select id="rr-f-status">
                  <option value="all" \${statusF === 'all' ? 'selected' : ''}>Todos</option>
                  <option value="Activo" \${statusF === 'Activo' ? 'selected' : ''}>Activo</option>
                  <option value="Inactivo" \${statusF === 'Inactivo' ? 'selected' : ''}>Inactivo</option>
                </select></label>
                <label class="field">Recordatorios<select id="rr-f-rem">
                  <option value="all" \${remF === 'all' ? 'selected' : ''}>Todos</option>
                  <option value="yes" \${remF === 'yes' ? 'selected' : ''}>Acepta recordatorios</option>
                  <option value="no" \${remF === 'no' ? 'selected' : ''}>No acepta recordatorios</option>
                </select></label>
              \`,
              summary: [
                { label: 'Clientes filtrados', value: String(rows.length) },
                { label: 'Con tarifa especial', value: String(specialTariffCount) },
                { label: 'Empresas / Protectoras', value: String(rows.filter(c => (c.type || 'Particular') !== 'Particular').length) },
                { label: 'Con recordatorios', value: String(rows.filter(c => c.acceptsReminders).length) },
              ],
              previewHeaders: ['Cliente', 'Tipo', 'Tarifa', 'NIF / CIF', 'Teléfono', 'Localidad', 'Mascotas', 'Estado'],
              previewRows: rows.slice(0, 40).map(c => [c.name, c.type || 'Particular', clientTariffLabel(c), c.dni || '—', c.phone || '—', c.city || '—', String(petCountByCli.get(c.id) || 0), c.status || 'Activo']),
              footNote: 'Incluye tarifa asignada, consentimiento RGPD y preferencia de recordatorios en la exportación CSV.',
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Listado_Clientes_\${todayIso}\`,
                  title: 'LISTADO DE CLIENTES', subtitle: \`\${rows.length} clientes · Generado \${fmtDateEs(todayIso)}\`,
                  clinic: clinicCfg,
                  summaryCards: [
                    { label: 'Total clientes', value: String(rows.length) },
                    { label: 'Con tarifa especial', value: String(specialTariffCount) },
                    { label: 'Empresas / Protectoras', value: String(rows.filter(c => (c.type || 'Particular') !== 'Particular').length) },
                    { label: 'Aceptan recordatorios', value: String(rows.filter(c => c.acceptsReminders).length) },
                  ],
                  sections: [{
                    heading: 'Directorio de clientes',
                    columns: [
                      { label: 'Nombre / Razón social', w: 46 }, { label: 'Tipo', w: 22 }, { label: 'Tarifa', w: 34 },
                      { label: 'NIF / CIF', w: 24 }, { label: 'Teléfono', w: 26 }, { label: 'Email', w: 46 },
                      { label: 'Localidad', w: 30 }, { label: 'Masc.', w: 13, align: 'right' }, { label: 'Rec.', w: 12 }, { label: 'Estado', w: 20 },
                    ],
                    rows: rows.map(c => [c.name, c.type || 'Particular', clientTariffLabel(c), c.dni || '—', c.phone || '—', c.email || '—', [c.postalCode, c.city].filter(Boolean).join(' ') || '—', String(petCountByCli.get(c.id) || 0), c.acceptsReminders ? 'Sí' : 'No', c.status || 'Activo']),
                  }],
                  csvHeaders: ['ID', 'Nombre', 'Tipo', 'Tarifa', 'NIF / CIF', 'Teléfono', 'Teléfono 2', 'Email', 'Dirección', 'CP', 'Localidad', 'Provincia', 'Mascotas', 'RGPD', 'Recordatorios', 'Canal avisos', 'Docs. PDF', 'Comercial', 'Telegram', 'Estado'],
                  csvRows: rows.map(c => [c.id, c.name, c.type || 'Particular', clientTariffLabel(c), c.dni || '', c.phone || '', c.phone2 || '', c.email || '', c.address || '', c.postalCode || '', c.city || '', c.province || '', petCountByCli.get(c.id) || 0, c.rgpdInformed ? 'Sí' : 'No', c.acceptsReminders ? 'Sí' : 'No', notifChannelLabel(c.preferredChannel || 'default'), c.acceptsDocs ? 'Sí' : 'No', c.acceptsMarketing ? 'Sí' : 'No', c.telegramLinked ? (c.telegramHandle || 'Vinculado') : 'No', c.status || 'Activo']),
                });
              },
            };
          }

          // 18. LISTADO DE MASCOTAS / PACIENTES
          if (id === 'dir-pets') {
            const spF = fval('sp', 'all');
            const stF = fval('status', 'Activo');
            const cliMap = new Map((state.clients || []).map(c => [c.id, c]));
            const species = [...new Set((state.pets || []).map(p => p.species).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
            const rows = (state.pets || []).filter(p => {
              if (spF !== 'all' && p.species !== spF) return false;
              if (stF === 'Activo' && p.status === 'Baja') return false;
              if (stF === 'Baja' && p.status !== 'Baja') return false;
              return true;
            });
            return {
              title: 'Listado de mascotas y pacientes', badge: 'Directorio clínico',
              desc: 'Censo de pacientes filtrable por especie y estado con microchip, raza, edad, estado vacunal y propietario.',
              filtersHtml: \`
                <label class="field">Especie<select id="rr-f-sp"><option value="all" \${spF === 'all' ? 'selected' : ''}>Todas</option>\${species.map(s => \`<option value="\${esc(s)}" \${spF === s ? 'selected' : ''}>\${esc(s)}</option>\`).join('')}</select></label>
                <label class="field">Estado<select id="rr-f-status">
                  <option value="Activo" \${stF === 'Activo' ? 'selected' : ''}>Solo activos</option>
                  <option value="all" \${stF === 'all' ? 'selected' : ''}>Todos (incl. bajas)</option>
                  <option value="Baja" \${stF === 'Baja' ? 'selected' : ''}>Solo bajas</option>
                </select></label>
              \`,
              summary: [
                { label: 'Pacientes', value: String(rows.length) },
                { label: 'Con microchip', value: String(rows.filter(p => p.chip).length) },
                { label: 'Esterilizados', value: String(rows.filter(p => p.neutered).length) },
                { label: 'PPP', value: String(rows.filter(p => p.isPpp).length) },
              ],
              previewHeaders: ['Paciente', 'Especie / Raza', 'Sexo / Edad', 'Microchip', 'Propietario', 'Vacunas', 'Estado'],
              previewRows: rows.slice(0, 40).map(p => [p.name, \`\${p.species || '—'} · \${p.breed || '—'}\`, \`\${p.sex || '—'} · \${p.age || '—'}\`, p.chip || '—', cliMap.get(p.clientId)?.name || '—', p.vaccineStatus || '—', p.status || 'Activo']),
              footNote: \`Mostrando \${Math.min(40, rows.length)} de \${rows.length} pacientes.\`,
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Listado_Mascotas_\${todayIso}\`,
                  title: 'LISTADO DE MASCOTAS Y PACIENTES', subtitle: \`\${rows.length} pacientes · Generado \${fmtDateEs(todayIso)}\`,
                  clinic: clinicCfg, accentRgb: [0, 92, 85],
                  summaryCards: [
                    { label: 'Pacientes', value: String(rows.length) },
                    { label: 'Con microchip', value: String(rows.filter(p => p.chip).length) },
                    { label: 'Esterilizados', value: String(rows.filter(p => p.neutered).length) },
                    { label: 'PPP', value: String(rows.filter(p => p.isPpp).length) },
                  ],
                  sections: [{
                    heading: 'Censo de pacientes',
                    columns: [
                      { label: 'Paciente', w: 34 }, { label: 'Especie / Raza', w: 46 }, { label: 'Sexo / Edad', w: 28 },
                      { label: 'Microchip', w: 38 }, { label: 'Propietario', w: 54 }, { label: 'Vacunación', w: 32 }, { label: 'Estado', w: 41 },
                    ],
                    rows: rows.map(p => [p.name, \`\${p.species || ''} · \${p.breed || ''}\`, \`\${p.sex || '—'} · \${p.age || '—'}\`, p.chip || '—', cliMap.get(p.clientId)?.name || '—', p.vaccineStatus || '—', p.status === 'Baja' ? \`Baja (\${p.exitReason || '—'})\` : (p.status || 'Activo')]),
                  }],
                  csvHeaders: ['ID', 'Nombre', 'Especie', 'Raza', 'Sexo', 'Esterilizado', 'Edad', 'Peso', 'Microchip', 'Pasaporte', 'PPP', 'Propietario', 'Estado vacunal', 'Estado'],
                  csvRows: rows.map(p => [p.id, p.name, p.species || '', p.breed || '', p.sex || '', p.neutered ? 'Sí' : 'No', p.age || '', p.weight || '', p.chip || '', p.passport || '', p.isPpp ? 'Sí' : 'No', cliMap.get(p.clientId)?.name || '', p.vaccineStatus || '', p.status || 'Activo']),
                });
              },
            };
          }

          // 19. LISTADO DE PROVEEDORES
          if (id === 'dir-suppliers') {
            const typeF = fval('type', 'all');
            const stF = fval('status', 'active');
            const types = (state.supplierTypes || []).map(t => t.name);
            const rows = (state.suppliers || []).filter(s => {
              if (typeF !== 'all' && !(s.types || []).includes(typeF)) return false;
              if (stF === 'active' && s.active === false) return false;
              if (stF === 'inactive' && s.active !== false) return false;
              return true;
            }).sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'es'));
            return {
              title: 'Listado de proveedores', badge: 'Directorio maestro',
              desc: 'Proveedores de medicamentos, tienda y servicios con CIF/VAT, tipos de suministro, condiciones de pago e IRPF.',
              filtersHtml: \`
                <label class="field">Tipo proveedor<select id="rr-f-type"><option value="all" \${typeF === 'all' ? 'selected' : ''}>Todos</option>\${types.map(t => \`<option value="\${esc(t)}" \${typeF === t ? 'selected' : ''}>\${esc(t)}</option>\`).join('')}</select></label>
                <label class="field">Estado<select id="rr-f-status">
                  <option value="active" \${stF === 'active' ? 'selected' : ''}>Solo activos</option>
                  <option value="all" \${stF === 'all' ? 'selected' : ''}>Todos</option>
                  <option value="inactive" \${stF === 'inactive' ? 'selected' : ''}>Inactivos</option>
                </select></label>
              \`,
              summary: [
                { label: 'Proveedores', value: String(rows.length) },
                { label: 'Con retención IRPF', value: String(rows.filter(s => s.applyIrpf).length) },
                { label: 'Con email pedidos', value: String(rows.filter(s => s.ordersEmail || s.email).length) },
                { label: 'Activos', value: String(rows.filter(s => s.active !== false).length) },
              ],
              previewHeaders: ['Proveedor', 'CIF / VAT', 'Tipos', 'Teléfono / Email', 'Forma de pago', 'IRPF'],
              previewRows: rows.map(s => [s.name, s.cif || '—', (s.types || []).join(', ') || '—', [s.phone, s.ordersEmail || s.email].filter(Boolean).join(' · ') || '—', [s.paymentMethod, s.paymentTerms].filter(Boolean).join(' · ') || '—', s.applyIrpf ? (s.irpfRate || 15) + ' %' : 'No']),
              footNote: 'Sincronizado con Almacén → Proveedores.',
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Listado_Proveedores_\${todayIso}\`,
                  title: 'LISTADO DE PROVEEDORES', subtitle: \`\${rows.length} proveedores · Generado \${fmtDateEs(todayIso)}\`,
                  clinic: clinicCfg, accentRgb: [154, 84, 0],
                  summaryCards: [
                    { label: 'Proveedores', value: String(rows.length) },
                    { label: 'Con retención IRPF', value: String(rows.filter(s => s.applyIrpf).length) },
                    { label: 'Activos', value: String(rows.filter(s => s.active !== false).length) },
                  ],
                  sections: [{
                    heading: 'Directorio de proveedores',
                    columns: [
                      { label: 'Nombre / Razón social', w: 54 }, { label: 'CIF / VAT', w: 26 }, { label: 'Tipos', w: 48 },
                      { label: 'Contacto / Teléfono', w: 42 }, { label: 'Email', w: 44 }, { label: 'Pago / Plazo', w: 38 }, { label: 'IRPF', w: 21 },
                    ],
                    rows: rows.map(s => [\`\${s.name}\${s.legalName && s.legalName !== s.name ? ' (' + s.legalName + ')' : ''}\`, s.cif || '—', (s.types || []).join(', ') || '—', [s.contactName, s.phone].filter(Boolean).join(' · ') || '—', s.ordersEmail || s.email || '—', [s.paymentMethod, s.paymentTerms].filter(Boolean).join(' · ') || '—', s.applyIrpf ? (s.irpfRate || 15) + ' %' : 'No']),
                  }],
                  csvHeaders: ['ID', 'Nombre comercial', 'Razón social', 'CIF / VAT', 'Tipos', 'Contacto', 'Teléfono', 'Email', 'Email pedidos', 'Dirección', 'CP', 'Localidad', 'Provincia', 'Forma pago', 'Plazo', 'IBAN', 'Retención IRPF', 'Activo'],
                  csvRows: rows.map(s => [s.id, s.name, s.legalName || '', s.cif || '', (s.types || []).join(', '), s.contactName || '', s.phone || '', s.email || '', s.ordersEmail || '', s.address || '', s.postalCode || '', s.city || '', s.province || '', s.paymentMethod || '', s.paymentTerms || '', s.iban || '', s.applyIrpf ? (s.irpfRate || 15) + '%' : 'No', s.active !== false ? 'Sí' : 'No']),
                });
              },
            };
          }

          // 20. LISTADO DE USUARIOS Y PERSONAL
          if (id === 'dir-users') {
            const scope = fval('scope', 'all');
            const principal = state.principalAccount || { name: 'administrador', security: { passwordConfigured: true } };
            const accessMap = state.userAccess || {
              vet1: { level: 'Administrador', enabled: true, lastLogin: '17/12/2026 08:15', security: { passwordConfigured: true } },
              vet2: { level: 'Veterinario', enabled: true, lastLogin: '16/12/2026 17:20', security: { passwordConfigured: true, twoFactorEnabled: true } },
            };
            const userRows = [
              {
                name: principal.name || 'administrador', origin: 'Administrador principal', level: 'Administrador principal',
                enabled: 'Autorizado (permanente)', twoFa: principal.security?.twoFactorEnabled ? 'Activado' : 'Desactivado',
                lastLogin: principal.lastLogin || '—', category: 'Titular / Administración', collegiate: '—', room: 'Global',
              },
              ...(state.staff || []).map(st => {
                const a = accessMap[st.id] || {};
                const ok = !!a.enabled;
                const sec = a.security || {};
                const twoFa = !ok ? '—' : (sec.twoFactorEnabled ? 'Activado' : (a.requireFactor || sec.factorReset ? 'Pendiente' : 'Desactivado'));
                return {
                  name: st.name, origin: 'Personal de clínica', level: ok ? (a.level || st.category || 'Estándar') : 'Sin acceso',
                  enabled: ok ? 'Autorizado' : 'Sin autorización', twoFa,
                  lastLogin: a.lastLogin || '—', category: st.category || '—', collegiate: st.collegiateNumber || '—', room: st.room || '—',
                  activeStaff: st.active !== false, dni: st.dni || '—', email: st.email || '—', phone: st.phone || '—', contract: st.contractType || '—',
                };
              }),
            ];
            const filteredUsers = scope === 'users'
              ? userRows.filter(u => u.enabled.startsWith('Autorizado'))
              : (scope === 'staff' ? userRows.filter(u => u.origin === 'Personal de clínica') : userRows);
            return {
              title: 'Listado de usuarios y personal', badge: 'Equipo y accesos',
              desc: 'Cuentas de acceso configuradas (Configuración → Usuarios) y directorio de personal clínico (Equipo → Personal).',
              filtersHtml: \`
                <label class="field sm:col-span-2">Alcance<select id="rr-f-scope">
                  <option value="all" \${scope === 'all' ? 'selected' : ''}>Completo · Usuarios y todo el personal</option>
                  <option value="users" \${scope === 'users' ? 'selected' : ''}>Solo cuentas con acceso autorizado</option>
                  <option value="staff" \${scope === 'staff' ? 'selected' : ''}>Solo directorio de personal de clínica</option>
                </select></label>
              \`,
              summary: [
                { label: 'Registros', value: String(filteredUsers.length) },
                { label: 'Accesos autorizados', value: String(userRows.filter(u => u.enabled.startsWith('Autorizado')).length) },
                { label: 'Con 2FA activado', value: String(userRows.filter(u => u.twoFa === 'Activado').length) },
                { label: 'Personal activo', value: String((state.staff || []).filter(s => s.active !== false).length) },
              ],
              previewHeaders: ['Nombre', 'Tipo', 'Perfil acceso', 'Estado acceso', '2FA', 'Categoría', 'Colegiado', 'Sala'],
              previewRows: filteredUsers.map(u => [u.name, u.origin, u.level, u.enabled, u.twoFa, u.category, u.collegiate, u.room]),
              footNote: 'Solo muestra indicadores de estado de acceso y seguridad (nunca credenciales ni contraseñas).',
              canDownload: filteredUsers.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Listado_Usuarios_Personal_\${todayIso}\`,
                  title: 'LISTADO DE USUARIOS Y PERSONAL DE CLÍNICA',
                  subtitle: \`\${filteredUsers.length} registros · Generado \${fmtDateEs(todayIso)}\`,
                  clinic: clinicCfg, accentRgb: [91, 51, 145],
                  summaryCards: [
                    { label: 'Registros', value: String(filteredUsers.length) },
                    { label: 'Accesos autorizados', value: String(userRows.filter(u => u.enabled.startsWith('Autorizado')).length) },
                    { label: 'Con 2FA activado', value: String(userRows.filter(u => u.twoFa === 'Activado').length) },
                    { label: 'Personal activo', value: String((state.staff || []).filter(s => s.active !== false).length) },
                  ],
                  sections: [{
                    heading: 'Usuarios de aplicación y personal de clínica',
                    columns: [
                      { label: 'Nombre', w: 46 }, { label: 'Origen', w: 32 }, { label: 'Perfil acceso', w: 34 },
                      { label: 'Estado acceso', w: 32 }, { label: '2FA', w: 22 }, { label: 'Categoría', w: 38 },
                      { label: 'Colegiado', w: 28 }, { label: 'Sala / Último acceso', w: 41 },
                    ],
                    rows: filteredUsers.map(u => [u.name, u.origin, u.level, u.enabled, u.twoFa, u.category, u.collegiate, \`\${u.room}\${u.lastLogin && u.lastLogin !== '—' ? ' · ' + u.lastLogin : ''}\`]),
                  }],
                  csvHeaders: ['Nombre', 'Origen', 'Perfil acceso', 'Estado acceso', 'Doble factor', 'Último acceso', 'Categoría', 'N.º Colegiado', 'Sala', 'Email', 'Teléfono'],
                  csvRows: filteredUsers.map(u => [u.name, u.origin, u.level, u.enabled, u.twoFa, u.lastLogin, u.category, u.collegiate, u.room, u.email || '', u.phone || '']),
                });
              },
            };
          }

          // 21. CARTERA DE COBROS Y MOROSIDAD
          if (id === 'ops-debt') {
            const agingF = fval('aging', 'all');
            const ctypeF = fval('ctype', 'all');
            const incDrafts = !!fval('drafts', true);
            const todayMs = new Date(todayIso + 'T12:00:00').getTime();
            const rows = getIndexedInvoices()
              .filter(r => !r.isCancelled && r.pending > 0.005 && (incDrafts || !r.isDraft))
              .map(r => {
                const dtMs = r.dateIso ? new Date(r.dateIso + 'T12:00:00').getTime() : todayMs;
                const days = Math.max(0, Math.round((todayMs - dtMs) / 86400000));
                const bucket = days <= 30 ? '0-30' : (days <= 60 ? '31-60' : '60+');
                const bucketLabel = bucket === '0-30' ? '0–30 días' : (bucket === '31-60' ? '31–60 días' : '> 60 días');
                return { ...r, days, bucket, bucketLabel, clientType: r.payer?.type || 'Particular', phone: r.payer?.phone || '—' };
              })
              .filter(r => (agingF === 'all' || r.bucket === agingF) && (ctypeF === 'all' || r.clientType === ctypeF))
              .sort((a, b) => b.days - a.days || b.pending - a.pending);
            const totPend = r2(rows.reduce((s, r) => s + r.pending, 0));
            const b0 = r2(rows.filter(r => r.bucket === '0-30').reduce((s, r) => s + r.pending, 0));
            const b1 = r2(rows.filter(r => r.bucket === '31-60').reduce((s, r) => s + r.pending, 0));
            const b2 = r2(rows.filter(r => r.bucket === '60+').reduce((s, r) => s + r.pending, 0));
            return {
              title: 'Cartera de cobros y morosidad', badge: 'Análisis · Tesorería',
              desc: 'Clientes y documentos con importe pendiente de cobro clasificados por tramos de antigüedad.',
              filtersHtml: \`
                <label class="field">Antigüedad<select id="rr-f-aging">
                  <option value="all" \${agingF === 'all' ? 'selected' : ''}>Todos los tramos</option>
                  <option value="0-30" \${agingF === '0-30' ? 'selected' : ''}>0–30 días</option>
                  <option value="31-60" \${agingF === '31-60' ? 'selected' : ''}>31–60 días</option>
                  <option value="60+" \${agingF === '60+' ? 'selected' : ''}>Más de 60 días</option>
                </select></label>
                <label class="field">Tipo cliente<select id="rr-f-ctype">
                  <option value="all" \${ctypeF === 'all' ? 'selected' : ''}>Todos</option>
                  <option value="Particular" \${ctypeF === 'Particular' ? 'selected' : ''}>Particular</option>
                  <option value="Empresa" \${ctypeF === 'Empresa' ? 'selected' : ''}>Empresa</option>
                  <option value="Protectora" \${ctypeF === 'Protectora' ? 'selected' : ''}>Protectora</option>
                </select></label>
                <label class="flex items-center gap-2 text-xs font-medium self-end pb-2 cursor-pointer sm:col-span-2"><input id="rr-f-drafts" type="checkbox" \${incDrafts ? 'checked' : ''} /><span>Incluir también borradores con saldo pendiente</span></label>
              \`,
              summary: [
                { label: 'Saldo pendiente total', value: eur(totPend) },
                { label: 'Tramo 0–30 días', value: eur(b0) },
                { label: 'Tramo 31–60 días', value: eur(b1) },
                { label: 'Más de 60 días', value: eur(b2) },
              ],
              previewHeaders: ['Cliente pagador', 'Teléfono', 'Documento', 'Fecha', 'Días', 'Tramo', 'Total', 'Cobrado', 'Pendiente'],
              previewRows: rows.slice(0, 45).map(r => [r.payerName, r.phone, r.isDraft ? 'Borrador (' + r.inv.id + ')' : r.inv.id, fmtDateEs(r.dateIso), String(r.days), r.bucketLabel, eur(r.br.total), eur(r.paid), eur(r.pending)]),
              footNote: \`\${new Set(rows.map(r => r.payerName)).size} clientes con saldo pendiente (\${rows.length} documentos).\`,
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Cartera_Cobros_Morosidad_\${todayIso}\`,
                  title: 'INFORME DE CARTERA DE COBROS Y MOROSIDAD',
                  subtitle: \`Corte a \${fmtDateEs(todayIso)} · \${rows.length} documentos · Saldo pendiente \${eur(totPend)}\`,
                  clinic: clinicCfg, accentRgb: [153, 27, 27],
                  summaryCards: [
                    { label: 'Saldo pendiente', value: eur(totPend) },
                    { label: '0–30 días', value: eur(b0) },
                    { label: '31–60 días', value: eur(b1) },
                    { label: '> 60 días', value: eur(b2) },
                  ],
                  sections: [{
                    heading: 'Detalle de documentos pendientes de cobro',
                    columns: [
                      { label: 'Cliente pagador', w: 54 }, { label: 'Tipo', w: 22 }, { label: 'Teléfono', w: 26 },
                      { label: 'Documento', w: 32 }, { label: 'Fecha', w: 21 }, { label: 'Antigüedad', w: 22 },
                      { label: 'Total', w: 24, align: 'right' }, { label: 'Cobrado', w: 24, align: 'right' }, { label: 'Pendiente', w: 26, align: 'right' }, { label: 'Actividad', w: 22 },
                    ],
                    rows: [
                      ...rows.map(r => [r.payerName, r.clientType, r.phone, r.isDraft ? 'Borrador' : r.inv.id, fmtDateEs(r.dateIso), \`\${r.days} d (\${r.bucketLabel})\`, eur(r.br.total), eur(r.paid), eur(r.pending), r.activityLabel]),
                      { _total: true, cells: ['TOTAL PENDIENTE', '', '', \`\${rows.length} doc.\`, '', '', eur(rows.reduce((s, r) => s + r.br.total, 0)), eur(rows.reduce((s, r) => s + r.paid, 0)), eur(totPend), ''] },
                    ],
                  }],
                  csvHeaders: ['Cliente', 'Tipo', 'NIF', 'Teléfono', 'Documento', 'Es borrador', 'Fecha', 'Días antigüedad', 'Tramo', 'Actividad', 'Total', 'Cobrado', 'Pendiente'],
                  csvRows: rows.map(r => [r.payerName, r.clientType, r.payerNif, r.phone, r.inv.id, r.isDraft ? 'Sí' : 'No', fmtDateEs(r.dateIso), r.days, r.bucketLabel, r.activityLabel, csvNum(r.br.total), csvNum(r.paid), csvNum(r.pending)]),
                });
              },
            };
          }

          // 22. RESUMEN DE CIERRES Y ARQUEOS DE CAJA
          if (id === 'ops-cash') {
            const fromD = fval('from', '');
            const toD = fval('to', '');
            const onlyDiff = !!fval('diff', false);
            const closings = (state.cashClosings || []).map(c => ({ ...c, dateIso: normIso(c.date) })).filter(c => {
              if (fromD && c.dateIso && c.dateIso < fromD) return false;
              if (toD && c.dateIso && c.dateIso > toD) return false;
              if (onlyDiff && Math.abs(Number(c.diff) || 0) < 0.005) return false;
              return true;
            }).sort((a, b) => String(b.dateIso).localeCompare(String(a.dateIso)));
            const totCollected = r2(closings.reduce((s, c) => s + (Number(c.totalCollected) || 0), 0));
            const totCashIn = r2(closings.reduce((s, c) => s + (Number(c.cashIn) || 0), 0));
            const totCard = r2(closings.reduce((s, c) => s + (Number(c.cardTotal) || 0), 0));
            const totDiff = r2(closings.reduce((s, c) => s + (Number(c.diff) || 0), 0));
            const openMovs = state.cashSession?.movements || [];
            const cashInfo = typeof getCashStatusInfo === 'function' ? getCashStatusInfo() : null;
            const dayShiftCounts = new Map();
            closings.forEach(c => { dayShiftCounts.set(c.dateIso, (dayShiftCounts.get(c.dateIso) || 0) + 1); });
            const fmtClosingPeriod = c => {
              const baseDate = (c.periodEndDateIso && c.dateIso && c.periodEndDateIso > c.dateIso)
                ? \`\${fmtDateEs(c.dateIso)} – \${fmtDateEs(c.periodEndDateIso)}\`
                : fmtDateEs(c.dateIso);
              const sn = Math.max(1, Number(c.shiftNumber) || 1);
              return (sn > 1 || (dayShiftCounts.get(c.dateIso) || 0) > 1) ? \`\${baseDate} · T\${sn}\` : baseDate;
            };
            const footParts = [];
            if (cashInfo?.isOverdue) {
              footParts.push(\`Atención: caja abierta desde \${cashInfo.sessionDateLabel} pendiente de cierre (\${openMovs.length} movimientos).\`);
            } else if (state.cashSession?.isOpen) {
              footParts.push(\`Sesión actual abierta: \${openMovs.length} movimientos registrados (fondo inicial \${eur(state.cashSession?.openingFloat || 0)}).\`);
            } else {
              footParts.push('Caja actualmente cerrada.');
            }
            if (cashInfo?.pendingQueueCount) {
              footParts.push(\`\${cashInfo.pendingQueueCount} movimiento(s) pendiente(s) de incorporar (\${eur(cashInfo.pendingQueueTotal)}).\`);
            }
            return {
              title: 'Resumen de cierres y arqueos de caja', badge: 'Análisis · Caja',
              desc: 'Histórico de cierres diarios con efectivo previsto vs contado, tarjeta, otros medios y descuadres acumulados.',
              filtersHtml: \`
                <label class="field">Desde<input id="rr-f-from" type="date" value="\${esc(fromD)}" /></label>
                <label class="field">Hasta<input id="rr-f-to" type="date" value="\${esc(toD)}" /></label>
                <label class="flex items-center gap-2 text-xs font-medium self-end pb-2 cursor-pointer sm:col-span-2"><input id="rr-f-diff" type="checkbox" \${onlyDiff ? 'checked' : ''} /><span>Mostrar solo cierres con descuadre</span></label>
              \`,
              summary: [
                { label: 'Cierres incluidos', value: String(closings.length) },
                { label: 'Total cobrado cierres', value: eur(totCollected) },
                { label: 'Efectivo / Tarjeta', value: \`\${eur(totCashIn)} / \${eur(totCard)}\` },
                { label: 'Descuadre acumulado', value: eur(totDiff) },
              ],
              previewHeaders: ['Fecha', 'Cierre', 'Responsable', 'Previsto ef.', 'Contado ef.', 'Descuadre', 'Tarjeta', 'Otros', 'Total cobrado'],
              previewRows: closings.map(c => [fmtClosingPeriod(c), c.id, c.closedBy || '—', eur(c.expectedCash), eur(c.countedCash), eur(c.diff), eur(c.cardTotal), eur(c.otherTotal), eur(c.totalCollected)]),
              footNote: footParts.join(' '),
              canDownload: closings.length > 0 || openMovs.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Resumen_Cierres_Caja_\${todayIso}\`,
                  title: 'RESUMEN DE CIERRES Y ARQUEOS DE CAJA',
                  subtitle: \`\${closings.length} cierres registrados · Total cobrado \${eur(totCollected)} · Descuadre neto \${eur(totDiff)}\`,
                  clinic: clinicCfg, accentRgb: [0, 92, 85],
                  summaryCards: [
                    { label: 'Cierres', value: String(closings.length) },
                    { label: 'Total cobrado', value: eur(totCollected) },
                    { label: 'Tarjeta', value: eur(totCard) },
                    { label: 'Descuadre neto', value: eur(totDiff) },
                  ],
                  sections: [{
                    heading: 'Histórico de cierres de caja',
                    columns: [
                      { label: 'Fecha', w: 22 }, { label: 'Ref. Cierre', w: 34 }, { label: 'Cerrado por', w: 42 },
                      { label: 'Fondo', w: 22, align: 'right' }, { label: 'Previsto ef.', w: 25, align: 'right' }, { label: 'Contado ef.', w: 25, align: 'right' },
                      { label: 'Descuadre', w: 22, align: 'right' }, { label: 'Tarjeta', w: 25, align: 'right' }, { label: 'Otros', w: 22, align: 'right' }, { label: 'Total cobrado', w: 34, align: 'right' },
                    ],
                    rows: [
                      ...closings.map(c => [fmtClosingPeriod(c), c.id, c.closedBy || '—', eur(c.openingFloat), eur(c.expectedCash), eur(c.countedCash), eur(c.diff), eur(c.cardTotal), eur(c.otherTotal), eur(c.totalCollected)]),
                      { _total: true, cells: ['TOTAL', \`\${closings.length} cierres\`, '', '', '', '', eur(totDiff), eur(totCard), eur(closings.reduce((s, c) => s + (Number(c.otherTotal) || 0), 0)), eur(totCollected)] },
                    ],
                  }],
                  csvHeaders: ['Fecha', 'Turno', 'ID Cierre', 'Responsable', 'Fondo inicial', 'Entradas ef.', 'Salidas ef.', 'Previsto ef.', 'Contado ef.', 'Descuadre', 'Tarjeta', 'Otros medios', 'Total cobrado', 'Retirado', 'Queda cajón', 'Notas'],
                  csvRows: closings.map(c => [fmtClosingPeriod(c), 'T' + Math.max(1, Number(c.shiftNumber) || 1), c.id, c.closedBy || '', csvNum(c.openingFloat), csvNum(c.cashIn), csvNum(c.cashOut), csvNum(c.expectedCash), csvNum(c.countedCash), csvNum(c.diff), csvNum(c.cardTotal), csvNum(c.otherTotal), csvNum(c.totalCollected), csvNum(c.withdrawn), csvNum(c.leftForNextDay), c.note || '']),
                });
              },
            };
          }

          // 23. ACTIVIDAD CLÍNICA Y PRODUCTIVIDAD DEL EQUIPO
          if (id === 'ops-productivity') {
            const yF = fval('year', String(curY));
            const catF = fval('cat', 'all');
            const invById = new Map(getIndexedInvoices().map(r => [r.inv.id, r]));
            const categories = [...new Set((state.staff || []).map(s => s.category).filter(Boolean))];
            const calcWeeklyHrs = (idSt) => {
              const wk = (state.staffSchedules || {})[idSt] || [];
              let mins = 0;
              for (const day of wk) {
                for (const sl of (day || [])) {
                  const [sh, sm] = String(sl.start || '0:0').split(':').map(Number);
                  const [eh, em] = String(sl.end || '0:0').split(':').map(Number);
                  mins += Math.max(0, (eh * 60 + em) - (sh * 60 + sm));
                }
              }
              return Math.round((mins / 60) * 10) / 10;
            };
            const rows = (state.staff || []).filter(st => catF === 'all' || st.category === catF).map(st => {
              const visits = (state.visits || []).filter(v => v.vet === st.name && (yF === 'all' || normIso(v.date).startsWith(yF)));
              const groomings = (state.groomings || []).filter(g => g.staff === st.name && (yF === 'all' || normIso(g.date).startsWith(yF)));
              const sales = (state.sales || []).filter(sl => sl.staff === st.name && (yF === 'all' || normIso(sl.date).startsWith(yF)));
              const stays = (state.hospitalStays || []).filter(h => h.vet === st.name);
              const batches = (state.batchHistory || []).filter(b => b.vet === st.name && (yF === 'all' || normIso(b.dateIso || b.date).startsWith(yF)));
              const revVis = visits.reduce((s, v) => s + (v.invoiceId && invById.has(v.invoiceId) ? invById.get(v.invoiceId).br.total : (Number(v.total) || 0)), 0);
              const revGr = groomings.reduce((s, g) => s + calcInvoiceBreakdown(g.items || []).total, 0);
              const revSl = sales.reduce((s, sl) => s + calcInvoiceBreakdown(sl.items || []).total, 0);
              const totalActs = visits.length + groomings.length + sales.length + stays.length;
              const revenue = r2(revVis + revGr + revSl);
              const avgTicket = totalActs ? r2(revenue / totalActs) : 0;
              return { name: st.name, category: st.category || '—', weeklyHrs: calcWeeklyHrs(st.id), visits: visits.length, batches: batches.length, stays: stays.length, groomings: groomings.length, sales: sales.length, totalActs, revenue, avgTicket };
            }).sort((a, b) => b.revenue - a.revenue || b.totalActs - a.totalActs);
            const totActs = rows.reduce((s, r) => s + r.totalActs, 0);
            const totRev = r2(rows.reduce((s, r) => s + r.revenue, 0));
            return {
              title: 'Actividad clínica y productividad del equipo', badge: 'Análisis · Equipo',
              desc: 'Volumen de actos atendidos (consultas, lotes, hospitalizaciones, peluquerías y ventas), facturación atribuida y ticket medio.',
              filtersHtml: \`
                <label class="field">Ejercicio<select id="rr-f-year"><option value="all" \${yF === 'all' ? 'selected' : ''}>Todos</option>\${yrs.map(n => \`<option value="\${n}" \${yF === String(n) ? 'selected' : ''}>\${n}</option>\`).join('')}</select></label>
                <label class="field">Categoría<select id="rr-f-cat"><option value="all" \${catF === 'all' ? 'selected' : ''}>Todas</option>\${categories.map(c => \`<option value="\${esc(c)}" \${catF === c ? 'selected' : ''}>\${esc(c)}</option>\`).join('')}</select></label>
              \`,
              summary: [
                { label: 'Profesionales', value: String(rows.length) },
                { label: 'Actos totales', value: String(totActs) },
                { label: 'Facturación atribuida', value: eur(totRev) },
                { label: 'Ticket medio global', value: eur(totActs ? totRev / totActs : 0) },
              ],
              previewHeaders: ['Profesional', 'Categoría', 'H/sem', 'Consultas', 'Hosp.', 'Peluq.', 'Ventas', 'Facturación', 'Ticket medio'],
              previewRows: rows.map(r => [r.name, r.category, r.weeklyHrs + ' h', String(r.visits), String(r.stays), String(r.groomings), String(r.sales), eur(r.revenue), eur(r.avgTicket)]),
              footNote: 'Horas semanales calculadas desde Equipo → Horario.',
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Productividad_Equipo_\${yF}\`,
                  title: \`ACTIVIDAD CLÍNICA Y PRODUCTIVIDAD DEL EQUIPO · \${yF === 'all' ? 'HISTÓRICO' : yF}\`,
                  subtitle: \`\${rows.length} profesionales · \${totActs} actos · Facturación atribuida \${eur(totRev)}\`,
                  clinic: clinicCfg,
                  summaryCards: [
                    { label: 'Profesionales', value: String(rows.length) },
                    { label: 'Actos totales', value: String(totActs) },
                    { label: 'Facturación atribuida', value: eur(totRev) },
                    { label: 'Ticket medio', value: eur(totActs ? totRev / totActs : 0) },
                  ],
                  sections: [{
                    heading: 'Rendimiento por profesional',
                    columns: [
                      { label: 'Profesional', w: 54 }, { label: 'Categoría', w: 40 }, { label: 'H/sem', w: 18, align: 'right' },
                      { label: 'Cons.', w: 16, align: 'right' }, { label: 'Lotes', w: 16, align: 'right' }, { label: 'Hosp.', w: 16, align: 'right' },
                      { label: 'Peluq.', w: 16, align: 'right' }, { label: 'Ventas', w: 17, align: 'right' }, { label: 'Facturación', w: 40, align: 'right' }, { label: 'Ticket medio', w: 40, align: 'right' },
                    ],
                    rows: [
                      ...rows.map(r => [r.name, r.category, r.weeklyHrs + ' h', String(r.visits), String(r.batches), String(r.stays), String(r.groomings), String(r.sales), eur(r.revenue), eur(r.avgTicket)]),
                      { _total: true, cells: ['TOTAL EQUIPO', '', '', String(rows.reduce((s, r) => s + r.visits, 0)), String(rows.reduce((s, r) => s + r.batches, 0)), String(rows.reduce((s, r) => s + r.stays, 0)), String(rows.reduce((s, r) => s + r.groomings, 0)), String(rows.reduce((s, r) => s + r.sales, 0)), eur(totRev), eur(totActs ? totRev / totActs : 0)] },
                    ],
                  }],
                  csvHeaders: ['Profesional', 'Categoría', 'Horas semanales', 'Consultas', 'Lotes', 'Hospitalizaciones', 'Peluquerías', 'Ventas', 'Actos totales', 'Facturación atribuida', 'Ticket medio'],
                  csvRows: rows.map(r => [r.name, r.category, r.weeklyHrs, r.visits, r.batches, r.stays, r.groomings, r.sales, r.totalActs, csvNum(r.revenue), csvNum(r.avgTicket)]),
                });
              },
            };
          }

          // 24. PRESUPUESTOS Y TASA DE CONVERSIÓN
          if (id === 'ops-quotes') {
            const yF = fval('year', String(curY));
            const stF = fval('status', 'all');
            const cliMap = new Map((state.clients || []).map(c => [c.id, c]));
            const rows = (state.quotes || []).map(q => {
              const br = calcInvoiceBreakdown(q.items || []);
              const dateIso = normIso(q.date);
              return { ...q, br, dateIso, clientName: cliMap.get(q.payerClientId || q.ownerClientId)?.name || '—' };
            }).filter(q => {
              if (yF !== 'all' && q.dateIso && !q.dateIso.startsWith(yF)) return false;
              if (stF !== 'all' && q.status !== stF) return false;
              return true;
            }).sort((a, b) => String(b.dateIso).localeCompare(String(a.dateIso)));
            const accepted = rows.filter(q => /acept|convert/i.test(q.status || ''));
            const decided = rows.filter(q => !/borrador/i.test(q.status || ''));
            const convPct = decided.length ? Math.round((accepted.length / decided.length) * 1000) / 10 : 0;
            const totAmt = r2(rows.reduce((s, q) => s + q.br.total, 0));
            const accAmt = r2(accepted.reduce((s, q) => s + q.br.total, 0));
            return {
              title: 'Presupuestos y tasa de conversión', badge: 'Análisis · Comercial',
              desc: 'Seguimiento de presupuestos emitidos, aceptados, enviados, en borrador o caducados con volumen económico y tasa de aceptación.',
              filtersHtml: \`
                <label class="field">Ejercicio<select id="rr-f-year"><option value="all" \${yF === 'all' ? 'selected' : ''}>Todos</option>\${yrs.map(n => \`<option value="\${n}" \${yF === String(n) ? 'selected' : ''}>\${n}</option>\`).join('')}</select></label>
                <label class="field">Estado<select id="rr-f-status">
                  <option value="all" \${stF === 'all' ? 'selected' : ''}>Todos</option>
                  \${['Aceptado','Enviado','Borrador','Caducado','Rechazado'].map(s => \`<option value="\${s}" \${stF === s ? 'selected' : ''}>\${s}</option>\`).join('')}
                </select></label>
              \`,
              summary: [
                { label: 'Presupuestos', value: String(rows.length) },
                { label: 'Tasa de conversión', value: convPct + ' %' },
                { label: 'Importe presupuestado', value: eur(totAmt) },
                { label: 'Importe aceptado', value: eur(accAmt) },
              ],
              previewHeaders: ['Presupuesto', 'Fecha', 'Validez', 'Cliente', 'Paciente', 'Estado', 'Base', 'Total'],
              previewRows: rows.map(q => [q.id, fmtDateEs(q.dateIso), q.validUntil || '—', q.clientName, q.petLabel || '—', q.status || '—', eur(q.br.base), eur(q.br.total)]),
              footNote: 'La tasa de conversión se calcula sobre presupuestos entregados/decididos (excluyendo borradores).',
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Presupuestos_Conversion_\${yF}\`,
                  title: \`PRESUPUESTOS Y TASA DE CONVERSIÓN · \${yF === 'all' ? 'HISTÓRICO' : yF}\`,
                  subtitle: \`\${rows.length} presupuestos · Conversión \${convPct}% · Aceptado \${eur(accAmt)} de \${eur(totAmt)}\`,
                  clinic: clinicCfg, accentRgb: [91, 51, 145],
                  summaryCards: [
                    { label: 'Presupuestos', value: String(rows.length) },
                    { label: 'Tasa conversión', value: convPct + ' %' },
                    { label: 'Volumen total', value: eur(totAmt) },
                    { label: 'Volumen aceptado', value: eur(accAmt) },
                  ],
                  sections: [{
                    heading: 'Relación de presupuestos',
                    columns: [
                      { label: 'N.º Presup.', w: 30 }, { label: 'Fecha', w: 22 }, { label: 'Validez', w: 24 },
                      { label: 'Cliente', w: 54 }, { label: 'Paciente', w: 42 }, { label: 'Estado', w: 26 },
                      { label: 'Base', w: 36, align: 'right' }, { label: 'Total (IVA incl.)', w: 39, align: 'right' },
                    ],
                    rows: [
                      ...rows.map(q => [q.id, fmtDateEs(q.dateIso), q.validUntil || '—', q.clientName, q.petLabel || '—', q.status || '—', eur(q.br.base), eur(q.br.total)]),
                      { _total: true, cells: ['TOTAL', \`\${rows.length} presup.\`, '', '', '', \`Conv. \${convPct}%\`, eur(rows.reduce((s, q) => s + q.br.base, 0)), eur(totAmt)] },
                    ],
                  }],
                  csvHeaders: ['Presupuesto', 'Fecha', 'Válido hasta', 'Cliente', 'Paciente', 'Estado', 'Líneas', 'Base', 'Total', 'Notas'],
                  csvRows: rows.map(q => [q.id, fmtDateEs(q.dateIso), q.validUntil || '', q.clientName, q.petLabel || '', q.status || '', (q.items || []).length, csvNum(q.br.base), csvNum(q.br.total), q.notes || '']),
                });
              },
            };
          }

          // 25. DESCUENTOS Y TARIFAS APLICADAS
          if (id === 'ops-discounts') {
            const yF = fval('year', String(curY));
            const kindF = fval('kind', 'all');
            const svcsList = (state.services || []).map(s => ({ ...s, norm: String(s.name || '').toLowerCase() }));
            const findMatchingService = (desc) => {
              const clean = String(desc || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
              if (!clean) return null;
              return svcsList.find(s => s.norm === clean)
                || svcsList.find(s => clean.includes(s.norm) || s.norm.includes(clean))
                || null;
            };
            const events = [];
            for (const r of getIndexedInvoices()) {
              if (r.isCancelled) continue;
              if (yF !== 'all' && String(r.year) !== yF) continue;
              const isShelter = /protectora/i.test(r.payer?.type || '') || /protectora/i.test(r.payerName || '');
              for (const it of (r.inv.items || [])) {
                const qty = Number(it.qty) || 1;
                const up = Number(it.unitPrice ?? it.pvp) || 0;
                const pctD = Number(it.discountPct) || 0;
                if (it.tariffName && it.tariffName !== 'Tarifa general (PVP)' && Number(it.catalogPvp) > up + 0.005) {
                  const diff = r2((Number(it.catalogPvp) - up) * qty);
                  const pctT = Math.round((1 - up / Number(it.catalogPvp)) * 100);
                  events.push({
                    kind: 'Tarifa especial', dateIso: r.dateIso, doc: r.isDraft ? 'Borrador (' + r.inv.id + ')' : r.inv.id,
                    client: r.payerName, activity: r.activityLabel, concept: it.desc || it.name || 'Concepto',
                    pct: pctT, saved: diff, reason: 'Tarifa: ' + it.tariffName,
                  });
                } else if (!it.tariffName && isShelter) {
                  const matchSvc = findMatchingService(it.desc || it.name);
                  if (matchSvc && Number(matchSvc.pvp) > up + 0.01) {
                    const diff = r2((Number(matchSvc.pvp) - up) * qty);
                    const pctS = Math.round((1 - up / Number(matchSvc.pvp)) * 100);
                    events.push({
                      kind: 'Tarifa especial', dateIso: r.dateIso, doc: r.isDraft ? 'Borrador (' + r.inv.id + ')' : r.inv.id,
                      client: r.payerName, activity: r.activityLabel, concept: it.desc || it.name || 'Servicio',
                      pct: pctS, saved: diff, reason: 'Tarifa: Protectoras y refugios',
                    });
                  }
                }
                if (pctD > 0) {
                  const pr = calcLinePricing(it);
                  events.push({
                    kind: 'Descuento (%↓)', dateIso: r.dateIso, doc: r.isDraft ? 'Borrador (' + r.inv.id + ')' : r.inv.id,
                    client: r.payerName, activity: r.activityLabel, concept: it.desc || it.name || 'Concepto',
                    pct: r2(pctD), saved: r2(pr.grossTotal - pr.netTotal), reason: it.discountReason || 'Sin motivo registrado',
                  });
                }
              }
            }
            const rows = events.filter(ev => {
              if (kindF === 'disc' && ev.kind !== 'Descuento (%↓)') return false;
              if ((kindF === 'tariff' || kindF === 'shelter') && ev.kind !== 'Tarifa especial') return false;
              return true;
            }).sort((a, b) => String(b.dateIso).localeCompare(String(a.dateIso)));
            const totSaved = r2(rows.reduce((s, e) => s + e.saved, 0));
            const discSaved = r2(rows.filter(e => e.kind === 'Descuento (%↓)').reduce((s, e) => s + e.saved, 0));
            const tarSaved = r2(rows.filter(e => e.kind === 'Tarifa especial').reduce((s, e) => s + e.saved, 0));
            return {
              title: 'Descuentos y tarifas aplicadas', badge: 'Control interno',
              desc: 'Auditoría interna de descuentos aplicados por línea/globales (incluye motivo interno) y ahorro por tarifas especiales.',
              filtersHtml: \`
                <label class="field">Ejercicio<select id="rr-f-year"><option value="all" \${yF === 'all' ? 'selected' : ''}>Todos</option>\${yrs.map(n => \`<option value="\${n}" \${yF === String(n) ? 'selected' : ''}>\${n}</option>\`).join('')}</select></label>
                <label class="field">Tipo bonificación<select id="rr-f-kind">
                  <option value="all" \${kindF === 'all' ? 'selected' : ''}>Todas</option>
                  <option value="disc" \${kindF === 'disc' ? 'selected' : ''}>Solo descuentos (%↓)</option>
                  <option value="tariff" \${kindF === 'tariff' || kindF === 'shelter' ? 'selected' : ''}>Solo tarifas especiales</option>
                </select></label>
              \`,
              summary: [
                { label: 'Líneas bonificadas', value: String(rows.length) },
                { label: 'Impacto total', value: eur(totSaved) },
                { label: 'Descuentos (%↓)', value: eur(discSaved) },
                { label: 'Tarifas especiales', value: eur(tarSaved) },
              ],
              previewHeaders: ['Fecha', 'Tipo', 'Documento', 'Cliente', 'Concepto', '%', 'Ahorro / Dto.', 'Tarifa / Motivo interno'],
              previewRows: rows.slice(0, 45).map(e => [fmtDateEs(e.dateIso), e.kind, e.doc, e.client, e.concept, e.pct + ' %', eur(e.saved), e.reason]),
              footNote: 'El motivo interno de cada descuento nunca aparece en los PDF entregados al cliente, solo en este control interno.',
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Descuentos_y_Tarifas_\${yF}\`,
                  title: \`DESCUENTOS Y TARIFAS APLICADAS · \${yF === 'all' ? 'HISTÓRICO' : yF}\`,
                  subtitle: \`\${rows.length} líneas bonificadas · Impacto económico total \${eur(totSaved)}\`,
                  clinic: clinicCfg, accentRgb: [154, 84, 0],
                  summaryCards: [
                    { label: 'Líneas bonificadas', value: String(rows.length) },
                    { label: 'Impacto total', value: eur(totSaved) },
                    { label: 'Descuentos (%↓)', value: eur(discSaved) },
                    { label: 'Tarifas especiales', value: eur(tarSaved) },
                  ],
                  sections: [{
                    heading: 'Detalle de descuentos y tarifas especiales',
                    columns: [
                      { label: 'Fecha', w: 20 }, { label: 'Tipo', w: 28 }, { label: 'Documento', w: 30 },
                      { label: 'Cliente', w: 46 }, { label: 'Concepto', w: 54 }, { label: '%', w: 14, align: 'right' },
                      { label: 'Importe dto.', w: 24, align: 'right' }, { label: 'Tarifa / Motivo interno', w: 57 },
                    ],
                    rows: [
                      ...rows.map(e => [fmtDateEs(e.dateIso), e.kind, e.doc, e.client, e.concept, e.pct + ' %', eur(e.saved), e.reason]),
                      { _total: true, cells: ['TOTAL', \`\${rows.length} lín.\`, '', '', '', '', eur(totSaved), ''] },
                    ],
                  }],
                  csvHeaders: ['Fecha', 'Tipo', 'Documento', 'Actividad', 'Cliente', 'Concepto', 'Descuento (%)', 'Importe bonificado (€)', 'Motivo interno'],
                  csvRows: rows.map(e => [fmtDateEs(e.dateIso), e.kind, e.doc, e.activity, e.client, e.concept, e.pct, csvNum(e.saved), e.reason]),
                });
              },
            };
          }

          // 26. CONTROL PREVENTIVO Y REACTIVACIÓN DE CLIENTES
          if (id === 'ops-preventive') {
            const viewF = fval('view', 'both');
            const monthsInact = Number(fval('months', 6));
            const onlyRem = !!fval('rem', true);
            const cliMap = new Map((state.clients || []).map(c => [c.id, c]));
            const todayMs = new Date(todayIso + 'T12:00:00').getTime();

            const vacAlerts = [];
            for (const p of (state.pets || [])) {
              if (p.status === 'Baja') continue;
              const cli = cliMap.get(p.clientId);
              if (onlyRem && cli && !cli.acceptsReminders) continue;
              const st = String(p.vaccineStatus || '');
              const petVacs = (state.vaccines || []).filter(v => v.petId === p.id && /próxim|vencid|pendiente/i.test(v.status || ''));
              if (/vencid|caduc|próxim|pendiente/i.test(st) || petVacs.length) {
                vacAlerts.push({
                  block: 'Vacunación', subject: \`\${p.name} (\${p.species || 'Mascota'})\`,
                  client: cli?.name || '—', phone: cli?.phone || '—', email: cli?.email || '—',
                  status: petVacs.length ? petVacs.map(v => \`\${v.name} (\${v.next})\`).join('; ') : st,
                  reminders: cli?.acceptsReminders ? 'Sí' : 'No',
                });
              }
            }
            const inactAlerts = [];
            for (const c of (state.clients || [])) {
              if (c.status === 'Inactivo') continue;
              if (onlyRem && !c.acceptsReminders) continue;
              const lastIso = normIso(c.lastVisit);
              const diffDays = lastIso ? Math.round((todayMs - new Date(lastIso + 'T12:00:00').getTime()) / 86400000) : 999;
              if (diffDays >= monthsInact * 30) {
                inactAlerts.push({
                  block: 'Cliente inactivo', subject: c.type || 'Particular',
                  client: c.name, phone: c.phone || '—', email: c.email || '—',
                  status: lastIso ? \`Última visita: \${fmtDateEs(lastIso)} (\${Math.round(diffDays / 30)} meses)\` : 'Sin visita registrada',
                  reminders: c.acceptsReminders ? 'Sí' : 'No',
                });
              }
            }
            const rows = viewF === 'vac' ? vacAlerts : (viewF === 'inact' ? inactAlerts : [...vacAlerts, ...inactAlerts]);
            return {
              title: 'Control preventivo y reactivación de clientes', badge: 'Fidelización y avisos',
              desc: 'Mascotas con vacunas vencidas o próximas y clientes sin visita reciente respetando su consentimiento de recordatorios.',
              filtersHtml: \`
                <label class="field">Alcance<select id="rr-f-view">
                  <option value="both" \${viewF === 'both' ? 'selected' : ''}>Completo (Vacunas + Inactivos)</option>
                  <option value="vac" \${viewF === 'vac' ? 'selected' : ''}>Solo vacunación vencida / próxima</option>
                  <option value="inact" \${viewF === 'inact' ? 'selected' : ''}>Solo clientes inactivos</option>
                </select></label>
                <label class="field">Inactividad desde<select id="rr-f-months">
                  <option value="3" \${monthsInact === 3 ? 'selected' : ''}>3 meses sin visita</option>
                  <option value="6" \${monthsInact === 6 ? 'selected' : ''}>6 meses sin visita</option>
                  <option value="12" \${monthsInact === 12 ? 'selected' : ''}>12 meses sin visita</option>
                </select></label>
                <label class="flex items-center gap-2 text-xs font-medium self-end pb-2 cursor-pointer sm:col-span-2"><input id="rr-f-rem" type="checkbox" \${onlyRem ? 'checked' : ''} /><span>Solo clientes que aceptan recordatorios (RGPD)</span></label>
              \`,
              summary: [
                { label: 'Avisos totales', value: String(rows.length) },
                { label: 'Alertas vacunación', value: String(vacAlerts.length) },
                { label: 'Clientes a reactivar', value: String(inactAlerts.length) },
                { label: 'Filtro RGPD', value: onlyRem ? 'Solo con permiso' : 'Todos' },
              ],
              previewHeaders: ['Tipo aviso', 'Paciente / Perfil', 'Cliente', 'Teléfono', 'Detalle / Vencimiento', 'Recordatorios'],
              previewRows: rows.slice(0, 45).map(r => [r.block, r.subject, r.client, r.phone, r.status, r.reminders]),
              footNote: 'Listo para exportar en CSV para campañas de aviso telefónico, WhatsApp o correo electrónico.',
              canDownload: rows.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Control_Preventivo_Reactivacion_\${todayIso}\`,
                  title: 'CONTROL PREVENTIVO Y REACTIVACIÓN DE CLIENTES',
                  subtitle: \`\${rows.length} avisos · Vacunación (\${vacAlerts.length}) y Clientes inactivos >= \${monthsInact} meses (\${inactAlerts.length})\`,
                  clinic: clinicCfg, accentRgb: [0, 92, 85],
                  summaryCards: [
                    { label: 'Avisos totales', value: String(rows.length) },
                    { label: 'Alertas vacunación', value: String(vacAlerts.length) },
                    { label: 'Clientes inactivos', value: String(inactAlerts.length) },
                    { label: 'Consentimiento RGPD', value: onlyRem ? 'Verificado' : 'Sin filtrar' },
                  ],
                  sections: [{
                    heading: 'Listado de seguimiento preventivo y reactivación',
                    columns: [
                      { label: 'Tipo aviso', w: 30 }, { label: 'Paciente / Perfil', w: 42 }, { label: 'Cliente', w: 50 },
                      { label: 'Teléfono', w: 28 }, { label: 'Email', w: 44 }, { label: 'Detalle / Estado', w: 61 }, { label: 'Rec.', w: 18 },
                    ],
                    rows: rows.map(r => [r.block, r.subject, r.client, r.phone, r.email, r.status, r.reminders]),
                  }],
                  csvHeaders: ['Tipo aviso', 'Paciente / Perfil', 'Cliente', 'Teléfono', 'Email', 'Detalle / Estado', 'Acepta recordatorios'],
                  csvRows: rows.map(r => [r.block, r.subject, r.client, r.phone, r.email, r.status, r.reminders]),
                });
              },
            };
          }

          // 27. COMPRAS POR PROVEEDOR Y MÁRGENES DE CATÁLOGO
          if (id === 'ops-margins') {
            const yF = fval('year', String(curY));
            const catScope = fval('scope', 'all');
            const exps = getIndexedExpenses().filter(x => !x.isAmortization && (yF === 'all' || String(x.fy) === yF));
            const supTotals = new Map();
            for (const x of exps) {
              const k = x.supplier || 'Sin proveedor';
              const cur = supTotals.get(k) || { supplier: k, count: 0, base: 0, total: 0 };
              cur.count++;
              cur.base += (Number(x.base) || 0) / 100;
              cur.total += (Number(x.total) || 0) / 100;
              supTotals.set(k, cur);
            }
            const totBuyBase = r2([...supTotals.values()].reduce((s, r) => s + r.base, 0));
            const supRows = [...supTotals.values()]
              .map(s => ({ ...s, base: r2(s.base), total: r2(s.total), share: totBuyBase > 0 ? Math.round((s.base / totBuyBase) * 1000) / 10 : 0 }))
              .sort((a, b) => b.base - a.base);

            const catalogItems = [];
            if (catScope === 'all' || catScope === 'med') {
              for (const m of (state.medications || [])) {
                const cost = Number(m.cost) || 0, pvp = Number(m.pvp) || 0, iva = Number(m.iva) || 10;
                const pvpNet = r2(pvp / (1 + iva / 100));
                const marginEur = r2(pvpNet - cost);
                const marginPct = pvpNet > 0 ? Math.round((marginEur / pvpNet) * 1000) / 10 : 0;
                catalogItems.push({ kind: 'Medicamento', name: m.name, cost, pvpNet, pvp, iva, marginEur, marginPct, stock: Number(m.stock) || 0 });
              }
            }
            if (catScope === 'all' || catScope === 'prod') {
              for (const p of (state.products || [])) {
                const cost = Number(p.cost) || 0, pvp = Number(p.pvp) || 0, iva = Number(p.iva) || 21;
                const pvpNet = r2(pvp / (1 + iva / 100));
                const marginEur = r2(pvpNet - cost);
                const marginPct = pvpNet > 0 ? Math.round((marginEur / pvpNet) * 1000) / 10 : 0;
                catalogItems.push({ kind: 'Producto', name: p.name, cost, pvpNet, pvp, iva, marginEur, marginPct, stock: Number(p.stock) || 0 });
              }
            }
            catalogItems.sort((a, b) => b.marginPct - a.marginPct);
            const avgMargin = catalogItems.length ? Math.round((catalogItems.reduce((s, c) => s + c.marginPct, 0) / catalogItems.length) * 10) / 10 : 0;
            return {
              title: 'Compras por proveedor y márgenes de catálogo', badge: 'Compras y rentabilidad',
              desc: 'Ranking de compras acumuladas por proveedor y margen unitario (PVP sin IVA frente a coste neto) en medicamentos y productos.',
              filtersHtml: \`
                <label class="field">Ejercicio compras<select id="rr-f-year"><option value="all" \${yF === 'all' ? 'selected' : ''}>Todos</option>\${yrs.map(n => \`<option value="\${n}" \${yF === String(n) ? 'selected' : ''}>\${n}</option>\`).join('')}</select></label>
                <label class="field">Catálogo márgenes<select id="rr-f-scope">
                  <option value="all" \${catScope === 'all' ? 'selected' : ''}>Medicamentos + Productos</option>
                  <option value="med" \${catScope === 'med' ? 'selected' : ''}>Solo Medicamentos</option>
                  <option value="prod" \${catScope === 'prod' ? 'selected' : ''}>Solo Productos de tienda</option>
                </select></label>
              \`,
              summary: [
                { label: 'Proveedores con compras', value: String(supRows.length) },
                { label: 'Compras base imponible', value: eur(totBuyBase) },
                { label: 'Referencias analizadas', value: String(catalogItems.length) },
                { label: 'Margen medio sobre venta', value: avgMargin + ' %' },
              ],
              previewHeaders: ['Tipo', 'Artículo', 'Coste neto', 'PVP sin IVA', 'PVP c/IVA', 'Margen (€)', 'Margen (%)', 'Stock'],
              previewRows: catalogItems.slice(0, 45).map(c => [c.kind, c.name, eur(c.cost), eur(c.pvpNet), eur(c.pvp), eur(c.marginEur), c.marginPct + ' %', String(c.stock)]),
              footNote: 'El PDF y el CSV incluyen tanto el ranking completo de compras por proveedor como la tabla de márgenes del catálogo.',
              canDownload: supRows.length > 0 || catalogItems.length > 0,
              exportFn: async (format) => {
                await exportGenericReport({
                  format, filenameBase: \`Compras_Proveedores_Margenes_\${yF}\`,
                  title: \`COMPRAS POR PROVEEDOR Y MÁRGENES DE CATÁLOGO · \${yF === 'all' ? 'HISTÓRICO' : yF}\`,
                  subtitle: \`\${supRows.length} proveedores (\${eur(totBuyBase)} base) · Margen medio catálogo \${avgMargin}%\`,
                  clinic: clinicCfg,
                  summaryCards: [
                    { label: 'Proveedores', value: String(supRows.length) },
                    { label: 'Base compras', value: eur(totBuyBase) },
                    { label: 'Referencias catálogo', value: String(catalogItems.length) },
                    { label: 'Margen medio', value: avgMargin + ' %' },
                  ],
                  sections: [
                    {
                      heading: '1. Ranking de compras y gastos por proveedor',
                      columns: [
                        { label: 'Proveedor', w: 112 }, { label: 'Facturas', w: 28, align: 'right' },
                        { label: 'Base imponible', w: 46, align: 'right' }, { label: 'Total a pagar', w: 46, align: 'right' }, { label: 'Peso %', w: 41, align: 'right' },
                      ],
                      rows: [
                        ...supRows.map(s => [s.supplier, String(s.count), eur(s.base), eur(s.total), s.share + ' %']),
                        { _total: true, cells: ['TOTAL PROVEEDORES', String(exps.length), eur(totBuyBase), eur(supRows.reduce((s, x) => s + x.total, 0)), '100 %'] },
                      ],
                    },
                    {
                      heading: '2. Márgenes unitarios de catálogo (PVP sin IVA vs coste neto)',
                      columns: [
                        { label: 'Tipo', w: 26 }, { label: 'Artículo', w: 86 }, { label: 'Coste neto', w: 28, align: 'right' },
                        { label: 'PVP s/IVA', w: 28, align: 'right' }, { label: 'IVA', w: 15, align: 'right' }, { label: 'PVP c/IVA', w: 28, align: 'right' },
                        { label: 'Margen €', w: 26, align: 'right' }, { label: 'Margen %', w: 20, align: 'right' }, { label: 'Stock', w: 16, align: 'right' },
                      ],
                      rows: catalogItems.map(c => [c.kind, c.name, eur(c.cost), eur(c.pvpNet), c.iva + '%', eur(c.pvp), eur(c.marginEur), c.marginPct + ' %', String(c.stock)]),
                    },
                  ],
                  csvHeaders: ['Bloque', 'Tipo / Proveedor', 'Artículo / Facturas', 'Coste / Base (€)', 'PVP s/IVA / Total (€)', 'PVP c/IVA (€)', 'Margen (€)', 'Margen / Peso (%)', 'Stock'],
                  csvRows: [
                    ...supRows.map(s => ['Compras proveedor', s.supplier, s.count + ' fact.', csvNum(s.base), csvNum(s.total), '', '', s.share + '%', '']),
                    ...catalogItems.map(c => ['Margen catálogo', c.kind, c.name, csvNum(c.cost), csvNum(c.pvpNet), csvNum(c.pvp), csvNum(c.marginEur), c.marginPct + '%', c.stock]),
                  ],
                });
              },
            };
          }

          return null;
        }

        function refreshRunner(preserveFilters = true) {
          if (!activeRunnerId) return;
          const spec = buildRunnerSpec(activeRunnerId);
          if (!spec) return;
          currentRunnerSpec = spec;
          $('rr-title').textContent = spec.title;
          $('rr-badge').textContent = spec.badge || '';
          $('rr-desc').textContent = spec.desc || '';
          if (!preserveFilters) {
            $('rr-filters').innerHTML = spec.filtersHtml || '';
            $('rr-filters').hidden = !spec.filtersHtml;
            $('rr-filters').querySelectorAll('select, input').forEach(ctrl => {
              ctrl.onchange = () => refreshRunner(true);
            });
          }
          $('rr-summary').innerHTML = (spec.summary || []).map(c =>
            \`<div class="box p-2.5"><span class="text-[11px] text-light-outline block">\${esc(c.label)}</span><strong class="text-[15px] text-light-primary">\${esc(c.value)}</strong></div>\`
          ).join('');
          $('rr-thead').innerHTML = \`<tr>\${(spec.previewHeaders || []).map(h => \`<th>\${esc(h)}</th>\`).join('')}</tr>\`;
          $('rr-tbody').innerHTML = (spec.previewRows || []).length
            ? spec.previewRows.map(row => \`<tr>\${row.map(cell => \`<td>\${esc(cell)}</td>\`).join('')}</tr>\`).join('')
            : \`<tr><td colspan="\${Math.max(1, (spec.previewHeaders || []).length)}" class="py-6 text-center text-light-outline">Sin registros para los filtros seleccionados.</td></tr>\`;
          $('rr-foot-note').textContent = spec.footNote || '';
          $('rr-pdf').disabled = $('rr-csv').disabled = !spec.canDownload;
        }

        function openReport(id) {
          if (id === 'aeat-347') {
            openModel347Dialog('both');
            return;
          }
          activeRunnerId = id;
          refreshRunner(false);
          $('report-runner-dialog').showModal();
        }

        $('rr-close').onclick = $('rr-cancel').onclick = () => $('report-runner-dialog').close();
        async function runActiveExport(format) {
          if (!currentRunnerSpec?.exportFn) return;
          const btn = $(format === 'pdf' ? 'rr-pdf' : 'rr-csv');
          const orig = btn.innerHTML;
          btn.disabled = true; btn.textContent = 'Preparando…';
          try {
            await currentRunnerSpec.exportFn(format);
            if (window.showGlobalToast) window.showGlobalToast(\`\${currentRunnerSpec.title} descargado (\${format.toUpperCase()})\`);
          } catch (e) {
            console.error(e);
            alert('No se pudo generar el documento. Comprueba la conexión e inténtalo de nuevo.');
          } finally {
            btn.innerHTML = orig;
            btn.disabled = !currentRunnerSpec.canDownload;
          }
        }
        $('rr-pdf').onclick = () => runActiveExport('pdf');
        $('rr-csv').onclick = () => runActiveExport('csv');

        // Delegación global para abrir cualquier informe desde las tarjetas o desde búsqueda
        $('informes-app').addEventListener('click', (e) => {
          const btn = e.target.closest('[data-open-report]');
          if (btn) openReport(btn.dataset.openReport);
        });

        // ================= NAVEGACIÓN DE PESTAÑAS + TECLADO + URL =================
        const tabButtons = [...document.querySelectorAll('.rtab-btn')];
        let activeTab = 'aeat';

        function selectTab(tabKey, focusTab = false) {
          const exists = tabButtons.some(b => b.dataset.rtab === tabKey);
          activeTab = exists ? tabKey : 'aeat';
          const isSearching = !!$('reports-search-input').value.trim();
          for (const btn of tabButtons) {
            const on = btn.dataset.rtab === activeTab;
            btn.setAttribute('aria-selected', String(on));
            btn.tabIndex = on ? 0 : -1;
            const panel = $('rpanel-' + btn.dataset.rtab);
            if (panel) panel.hidden = isSearching || !on;
          }
          if (focusTab) tabButtons.find(b => b.dataset.rtab === activeTab)?.focus();
        }

        tabButtons.forEach((btn, idx) => {
          btn.onclick = () => {
            if ($('reports-search-input').value.trim()) {
              $('reports-search-input').value = '';
              applyGlobalSearch();
            }
            selectTab(btn.dataset.rtab);
          };
          btn.onkeydown = (e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault();
              const next = (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabButtons.length) % tabButtons.length;
              selectTab(tabButtons[next].dataset.rtab, true);
            } else if (e.key === 'Home') {
              e.preventDefault();
              selectTab(tabButtons[0].dataset.rtab, true);
            } else if (e.key === 'End') {
              e.preventDefault();
              selectTab(tabButtons[tabButtons.length - 1].dataset.rtab, true);
            }
          };
        });

        // ================= BUSCADOR UNIVERSAL DE INFORMES =================
        const normTxt = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
        function applyGlobalSearch() {
          const q = normTxt($('reports-search-input').value.trim());
          const searchView = $('reports-search-view');
          if (!q) {
            searchView.hidden = true;
            $('reports-search-grid').innerHTML = '';
            selectTab(activeTab);
            return;
          }
          const terms = q.split(/\\s+/).filter(Boolean);
          const seen = new Set();
          const matches = CATALOG.filter(it => {
            if (!isReportVisible(it)) return false;
            const canonical = it.aliasOf || it.id;
            if (seen.has(canonical)) return false;
            const hay = normTxt([it.title, it.desc, it.category, it.tags, ...(it.formats || [])].join(' '));
            const ok = terms.every(t => hay.includes(t));
            if (ok) seen.add(canonical);
            return ok;
          });
          for (const btn of tabButtons) {
            const panel = $('rpanel-' + btn.dataset.rtab);
            if (panel) panel.hidden = true;
          }
          searchView.hidden = false;
          $('reports-search-meta').textContent = matches.length
            ? \`\${matches.length} resultado\${matches.length === 1 ? '' : 's'} para «\${$('reports-search-input').value.trim()}» en todas las categorías\`
            : \`Sin informes coincidentes con «\${$('reports-search-input').value.trim()}».\`;
          $('reports-search-grid').innerHTML = matches.length
            ? matches.map(it => renderCard(it, true)).join('')
            : \`<div class="box p-6 text-center text-body-sm text-light-outline col-span-full">Prueba con términos como «347», «ingresos», «recetas», «RD 666», «precios», «protectora», «amortizaciones» o «clientes».</div>\`;
        }
        $('reports-search-input').oninput = applyGlobalSearch;
        $('reports-search-clear').onclick = () => { $('reports-search-input').value = ''; applyGlobalSearch(); };

        // Inicialización con filtrado por permisos
        renderAllCatalogGrids();
        initAnalyticsDashboard();
        initTaxModelsCard();
        const canFiscal = canAction('viewFiscalReports');
        if (!canFiscal) {
          ['rtab-aeat', 'rtab-gestion', 'rtab-directorios', 'rtab-analisis'].forEach(id => {
            const el = $(id);
            if (el) el.hidden = true;
          });
          const fiscalBookSec = $('books-fiscal-grid')?.closest('section');
          if (fiscalBookSec) fiscalBookSec.hidden = true;
        }
        const reqTab = new URLSearchParams(location.search).get('tab');
        selectTab(!canFiscal ? 'libros' : (reqTab || 'aeat'));
      })();
    </script>
  </body>
</html>`;

writeScreen("screens/informes/Informes.html", informesHtml);
