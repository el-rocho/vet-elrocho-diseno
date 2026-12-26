import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';
import { exportStockValuation, exportCountSheetPdf, exportReplenishment } from './stock_export.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../prototype');
const html = `${renderHead('Almacén · Stock')}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <style>
      dialog.stock-dialog { margin: auto; padding: 0; border: 1px solid #d7e2e4; border-radius: 10px; background: #ffffff; color: inherit; max-height: 92dvh; overflow: hidden; box-shadow: 0 20px 50px rgba(15, 23, 42, 0.22); }
      dialog.stock-dialog::backdrop { background: rgba(21, 44, 57, 0.42); }
      dialog.stock-dialog[open] { display: flex; flex-direction: column; }
    </style>
    <div class="min-h-screen flex">
${renderSidebar('stock')}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-start justify-between gap-gutter-md">
                <div class="min-w-0">
                  <h1 class="font-headline text-headline-lg text-light-on-surface">Almacén · Stock</h1>
                  <p id="stock-subtitle" class="text-body-sm text-light-outline mt-0.5">Existencias de medicamentos y productos, de un vistazo.</p>
                </div>
                <div class="flex flex-wrap items-center gap-gutter-sm shrink-0">
                  <button type="button" id="stock-replenish-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:border-light-primary hover:text-light-primary inline-flex items-center gap-1.5 transition-colors">
                    <span class="material-symbols-outlined text-[18px]">shopping_cart_checkout</span>
                    <span>Reposición</span>
                    <span id="stock-replenish-count" class="px-1.5 py-0.5 rounded-sm font-mono text-[11px] bg-status-waiting-bg text-status-waiting-fg font-semibold">0</span>
                  </button>
                  <button type="button" id="stock-count-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface hover:border-light-primary hover:text-light-primary inline-flex items-center gap-1.5 transition-colors">
                    <span class="material-symbols-outlined text-[18px]">fact_check</span>
                    <span>Recuento físico</span>
                  </button>
                  <button type="button" id="stock-valuation-btn" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 transition-colors">
                    <span class="material-symbols-outlined text-[18px]">menu_book</span>
                    <span>Relación valorada</span>
                  </button>
                </div>
              </div>

              <div id="stock-summary" class="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm"></div>

              <div class="flex flex-wrap items-center gap-gutter-sm">
                <div id="stock-type-filter" class="flex flex-wrap gap-gutter-sm"></div>
                <select id="stock-subfilter" hidden aria-label="Filtrar por tipo o categoría" class="h-9 min-w-0 max-w-48 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"></select>
                <button type="button" id="stock-expiry-filter" aria-pressed="false" class="h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface-variant hover:border-light-primary inline-flex items-center gap-1.5 transition-colors">
                  <span class="material-symbols-outlined text-[16px]">event_busy</span>
                  <span>Próx. caducidad</span>
                  <span id="stock-expiry-count" class="px-1.5 py-0.5 rounded-sm font-mono text-[11px] bg-light-surface-container text-light-on-surface-variant">0</span>
                </button>
                <input id="stock-search" type="search" aria-label="Buscar artículos" placeholder="Buscar por nombre, ref., lote o ubicación..." class="h-9 min-w-0 w-64 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm ml-auto" />
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div id="stock-list-header" class="hidden xl:grid xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_120px_130px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline"></div>
                <div id="stock-list" class="divide-y divide-light-outline-variant"></div>
                <div id="stock-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
              </div>
            </section>

            <aside id="stock-detail" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Relación valorada de existencias (PDF / CSV) -->
    <dialog id="stock-valuation-dialog" class="stock-dialog w-[min(95vw,760px)]" aria-labelledby="val-dialog-title">
      <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-2 shrink-0">
        <div>
          <h2 id="val-dialog-title" class="font-headline text-headline-md text-light-on-surface">Relación valorada de existencias</h2>
          <p class="text-label-md text-light-outline">Inventario valorado para control económico y cierre de ejercicio (PDF o CSV).</p>
        </div>
        <button type="button" id="val-close-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low">
          <span class="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
      <div class="p-gutter-xl space-y-gutter-md overflow-y-auto">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <div>
            <div class="flex items-center justify-between gap-2 mb-1">
              <label for="val-date" class="text-label-md text-light-on-surface">Fecha de valoración</label>
              <button type="button" id="val-year-end-btn" class="text-label-sm text-light-primary hover:underline font-medium">Cierre 31/12</button>
            </div>
            <input id="val-date" type="date" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-body-sm" />
          </div>
          <div>
            <label for="val-scope" class="block text-label-md text-light-on-surface mb-1">Ámbito del listado</label>
            <select id="val-scope" class="w-full h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">
              <option value="all">Todo el almacén (medicamentos y productos)</option>
              <option value="meds">Solo medicamentos</option>
              <option value="prods">Solo productos</option>
              <option value="filtered">Artículos del filtro actual en pantalla</option>
            </select>
          </div>
        </div>

        <div class="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/60 space-y-2 text-body-sm">
          <p id="val-fiscal-banner" class="text-label-md text-light-on-surface"></p>
          <label class="flex items-start gap-2 cursor-pointer">
            <input id="val-exclude-zero" type="checkbox" checked class="mt-0.5 rounded" />
            <span>Excluir artículos agotados (<span class="font-mono">stock = 0</span>), formato habitual para cierre fiscal</span>
          </label>
          <label id="val-re-wrap" class="flex items-start gap-2 cursor-pointer">
            <input id="val-include-re" type="checkbox" checked class="mt-0.5 rounded" />
            <span>Incluir IVA + Recargo de equivalencia no deducible en mercaderías de Tienda (<span class="font-mono">10 % + 1,4 %</span> / <span class="font-mono">21 % + 5,2 %</span>)</span>
          </label>
          <label class="flex items-start gap-2 cursor-pointer">
            <input id="val-include-pvp" type="checkbox" class="mt-0.5 rounded" />
            <span>Añadir columna informativa de valoración a PVP (no altera el total fiscal a coste)</span>
          </label>
        </div>

        <div id="val-preview" class="rounded border border-light-outline-variant overflow-hidden"></div>
      </div>
      <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span id="val-footer-note" class="text-label-sm text-light-outline">CSV estándar UTF-8 (separador «;») y PDF A4 horizontal con firma.</span>
        <div class="flex items-center gap-gutter-sm">
          <button type="button" id="val-cancel-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg hover:bg-light-surface-container-low">Cancelar</button>
          <button type="button" id="val-csv-btn" class="h-9 px-gutter-md rounded border border-light-primary text-light-primary bg-light-surface-container-lowest text-label-lg hover:bg-light-secondary-container/40 inline-flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[18px]">table_view</span>
            <span>Descargar CSV</span>
          </button>
          <button type="button" id="val-pdf-btn" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
            <span>Descargar PDF</span>
          </button>
        </div>
      </div>
    </dialog>

    <!-- Modal: Recuento físico de inventario -->
    <dialog id="stock-count-dialog" class="stock-dialog w-[min(96vw,960px)]" aria-labelledby="count-dialog-title">
      <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div>
          <h2 id="count-dialog-title" class="font-headline text-headline-md text-light-on-surface">Recuento físico de inventario</h2>
          <p class="text-label-md text-light-outline">Comprueba estanterías, introduce las unidades contadas y aplica las diferencias en bloque.</p>
        </div>
        <div class="flex items-center gap-gutter-sm">
          <label class="inline-flex items-center gap-1.5 text-label-sm text-light-on-surface-variant cursor-pointer">
            <input id="count-sheet-theoretical" type="checkbox" checked class="rounded" />
            <span>Incluir teórico</span>
          </label>
          <button type="button" id="count-sheet-pdf-btn" class="h-8 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-primary hover:border-light-primary inline-flex items-center gap-1">
            <span class="material-symbols-outlined text-[16px]">print</span>
            <span>Hoja de conteo (PDF)</span>
          </button>
          <button type="button" id="count-close-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low">
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </div>
      <div class="px-gutter-xl py-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center gap-gutter-sm shrink-0">
        <select id="count-type-filter" aria-label="Tipo de artículo en recuento" class="h-8 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm">
          <option value="all">Todos los artículos</option>
          <option value="medicamento">Solo medicamentos</option>
          <option value="producto">Solo productos</option>
        </select>
        <input id="count-search" type="search" placeholder="Filtrar por nombre o ubicación..." class="h-8 w-56 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm" />
        <input id="count-note" type="text" value="Recuento físico de inventario" aria-label="Nota del recuento" placeholder="Nota del recuento..." class="h-8 flex-1 min-w-[180px] px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm" />
        <span id="count-stats" class="font-mono text-label-sm text-light-on-surface-variant ml-auto">0 cambios</span>
      </div>
      <div class="overflow-y-auto flex-1">
        <div class="hidden sm:grid sm:grid-cols-[minmax(0,1.6fr)_84px_104px_82px_104px] gap-gutter-sm px-gutter-xl py-2 bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline sticky top-0">
          <span>Artículo / Ubicación</span>
          <span class="text-right">Teórico</span>
          <span class="text-center">Contado</span>
          <span class="text-right">Dif.</span>
          <span class="text-right">Impacto (€)</span>
        </div>
        <div id="count-rows" class="divide-y divide-light-outline-variant"></div>
      </div>
      <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span class="text-label-sm text-light-outline">Solo se registrarán movimientos para los artículos con diferencia.</span>
        <div class="flex items-center gap-gutter-sm">
          <button type="button" id="count-cancel-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg hover:bg-light-surface-container-low">Cancelar</button>
          <button type="button" id="count-apply-btn" disabled class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container disabled:opacity-45">Aplicar ajustes (0)</button>
        </div>
      </div>
    </dialog>

    <!-- Modal: Historial de movimientos de stock -->
    <dialog id="stock-movements-dialog" class="stock-dialog w-[min(95vw,860px)]" aria-labelledby="mov-dialog-title">
      <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-2 shrink-0">
        <div>
          <h2 id="mov-dialog-title" class="font-headline text-headline-md text-light-on-surface">Historial de movimientos de stock</h2>
          <p class="text-label-md text-light-outline">Registro de ajustes manuales, entradas, mermas y recuentos físicos.</p>
        </div>
        <button type="button" id="mov-close-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low">
          <span class="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
      <div class="px-gutter-xl py-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center gap-gutter-sm shrink-0">
        <select id="mov-scope" aria-label="Ámbito de movimientos" class="h-8 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm">
          <option value="selected">Artículo seleccionado</option>
          <option value="all">Todo el almacén</option>
        </select>
        <select id="mov-reason" aria-label="Filtrar por motivo" class="h-8 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm">
          <option value="all">Todos los motivos</option>
          <option value="Recuento físico">Recuento físico</option>
          <option value="Entrada de compra">Entrada de compra</option>
          <option value="Merma / Rotura">Merma / Rotura</option>
          <option value="Caducidad">Caducidad</option>
          <option value="Consumo interno">Consumo interno</option>
          <option value="Corrección">Corrección</option>
        </select>
        <input id="mov-search" type="search" placeholder="Buscar artículo, nota o usuario..." class="h-8 flex-1 min-w-[180px] px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm" />
      </div>
      <div class="overflow-y-auto flex-1">
        <div class="hidden sm:grid sm:grid-cols-[96px_minmax(0,1.25fr)_minmax(0,1.2fr)_80px_84px_124px] gap-gutter-sm px-gutter-xl py-2 bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline sticky top-0">
          <span>Fecha</span>
          <span>Artículo</span>
          <span>Motivo / Nota</span>
          <span class="text-right">Variación</span>
          <span class="text-right">Resultante</span>
          <span>Usuario</span>
        </div>
        <div id="mov-rows" class="divide-y divide-light-outline-variant"></div>
      </div>
      <div class="px-gutter-xl py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between shrink-0">
        <span id="mov-count" class="text-label-sm text-light-outline">0 movimientos</span>
        <button type="button" id="mov-done-btn" class="h-8 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md hover:bg-light-surface-container-low">Cerrar</button>
      </div>
    </dialog>

    <!-- Modal: Propuesta de reposición por proveedor habitual -->
    <dialog id="stock-replenish-dialog" class="stock-dialog w-[min(96vw,960px)]" aria-labelledby="rep-dialog-title">
      <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-2 shrink-0">
        <div>
          <h2 id="rep-dialog-title" class="font-headline text-headline-md text-light-on-surface">Propuesta de reposición por proveedor</h2>
          <p class="text-label-md text-light-outline">Artículos agotados o en stock bajo agrupados por su proveedor habitual, listos para copiar o descargar.</p>
        </div>
        <button type="button" id="rep-close-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low">
          <span class="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
      <div class="px-gutter-xl py-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center gap-gutter-sm shrink-0">
        <select id="rep-supplier-filter" aria-label="Filtrar por proveedor" class="h-8 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm max-w-60"></select>
        <select id="rep-target-mode" aria-label="Criterio de cantidad sugerida" class="h-8 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm">
          <option value="double">Sugerir hasta 2× mínimo (con margen)</option>
          <option value="min">Completar hasta stock mínimo</option>
        </select>
        <label class="inline-flex items-center gap-1.5 text-label-sm text-light-on-surface-variant cursor-pointer">
          <input id="rep-include-soon" type="checkbox" class="rounded" />
          <span>Incluir próx. caducidad</span>
        </label>
        <span id="rep-summary-pill" class="font-mono text-label-sm text-light-primary font-semibold ml-auto">0 artículos · 0,00 €</span>
      </div>
      <div id="rep-groups" class="p-gutter-xl space-y-gutter-md overflow-y-auto flex-1"></div>
      <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span class="text-label-sm text-light-outline">Cantidades editables; coste orientativo a precio de adquisición sin IVA.</span>
        <div class="flex items-center gap-gutter-sm">
          <button type="button" id="rep-cancel-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg hover:bg-light-surface-container-low">Cerrar</button>
          <button type="button" id="rep-csv-all-btn" class="h-9 px-gutter-md rounded border border-light-primary text-light-primary bg-light-surface-container-lowest text-label-lg hover:bg-light-secondary-container/40 inline-flex items-center gap-1.5 disabled:opacity-45">
            <span class="material-symbols-outlined text-[18px]">table_view</span>
            <span>CSV global</span>
          </button>
          <button type="button" id="rep-pdf-all-btn" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 disabled:opacity-45">
            <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
            <span>PDF global</span>
          </button>
        </div>
      </div>
    </dialog>

    <script>
${renderCoreRuntimeJs()}
${exportStockValuation.toString()}
${exportCountSheetPdf.toString()}
${exportReplenishment.toString()}
      initShell();
      const PAGE_SIZE = 12;
      const ADJUST_REASONS = ['Recuento físico', 'Entrada de compra', 'Merma / Rotura', 'Caducidad', 'Consumo interno', 'Corrección'];
      const ES_MONTHS = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, oct: 9, nov: 10, dic: 11 };

      let stockFilter = 'all';
      let stockType = 'all';
      let stockSelectedId = null;
      let stockPage = 1;
      let stockAdjust = 0;
      let stockSubtype = '';
      let stockExpiryOnly = false;
      let countDrafts = new Map();
      let repQtyDrafts = new Map();
      let repExcluded = new Set();

      function parseExpiryDate(raw) {
        const s = String(raw || '').trim().toLowerCase();
        if (!s) return null;
        const iso = s.match(/^(\\d{4})-(\\d{2})-(\\d{2})/);
        if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
        const es = s.match(/^(\\d{1,2})\\s+([a-záéíóú]{3})\\.?\\s+(\\d{4})$/i);
        if (es && ES_MONTHS[es[2].slice(0, 3)] !== undefined) {
          return new Date(Number(es[3]), ES_MONTHS[es[2].slice(0, 3)], Number(es[1]));
        }
        const slash = s.match(/^(\\d{1,2})\\/(\\d{1,2})\\/(\\d{4})$/);
        if (slash) return new Date(Number(slash[3]), Number(slash[2]) - 1, Number(slash[1]));
        return null;
      }

      function getExpiryAlert(med) {
        if (!med) return null;
        const parsed = parseExpiryDate(med.expiry);
        if (parsed) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const diffDays = Math.round((parsed.getTime() - today.getTime()) / 86400000);
          if (diffDays < 0) return { level: 'expired', label: 'Caducado', days: diffDays };
          if (diffDays <= 60) return { level: 'soon', label: 'Próx. caducidad', days: diffDays };
        }
        if (med.status === 'Próx. caducidad') return { level: 'soon', label: 'Próx. caducidad', days: null };
        return null;
      }

      function isShopInRecargoEquivalencia() {
        const cfg = state.clinic || {};
        const isCompany = /Sociedad mercantil|Impuesto sobre Sociedades/i.test(cfg.legalForm || '');
        if (isCompany) return false;
        const shopAct = (cfg.economicActivities || []).find(a => a.id === 'shop' && a.enabled !== false);
        return !!(shopAct && shopAct.ivaRegime === 'Recargo de equivalencia');
      }

      function reRateForIva(iva) {
        return typeof getReForIvaRate === 'function' ? getReForIvaRate(iva, state) : 0;
      }

      function inventory() {
        return [
          ...(state.medications || []).map(m => {
            const sup = typeof getSupplierById === 'function' ? getSupplierById(m.supplierId) : null;
            return {
              id: m.id,
              kind: 'Medicamento',
              code: m.regNumber || '',
              name: m.name,
              sub: m.presentation || '',
              type: m.type || '',
              group: m.type || 'Medicamento',
              sectorKey: 'vet_meds',
              sectorLabel: 'Veterinaria · Medicamentos',
              location: m.location || '',
              batch: m.batch || '',
              expiry: m.expiry || '',
              expiryAlert: getExpiryAlert(m),
              cost: Number(m.cost) || 0,
              pvp: Number(m.pvp) || 0,
              iva: Number(m.iva) || 10,
              stock: Number(m.stock) || 0,
              minStock: Number(m.minStock) || 0,
              supplierId: m.supplierId || '',
              supplierName: sup ? sup.name : '',
              ref: m,
              href: '../medicamentos/Medicamentos.html?medId=' + encodeURIComponent(m.id),
            };
          }),
          ...(state.products || []).map(p => {
            const sup = typeof getSupplierById === 'function' ? getSupplierById(p.supplierId) : null;
            const isClinicalMat = p.category === 'Material clínico';
            return {
              id: p.id,
              kind: 'Producto',
              code: p.sku || '',
              name: p.name,
              sub: p.format || '',
              category: p.category || '',
              group: p.category || 'Producto',
              sectorKey: isClinicalMat ? 'vet_material' : 'shop',
              sectorLabel: isClinicalMat ? 'Veterinaria · Material clínico' : 'Tienda de mascotas',
              location: p.location || '',
              batch: '',
              expiry: '',
              expiryAlert: null,
              cost: Number(p.cost) || 0,
              pvp: Number(p.pvp) || 0,
              iva: Number(p.iva) || 21,
              stock: Number(p.stock) || 0,
              minStock: Number(p.minStock) || 0,
              supplierId: p.supplierId || '',
              supplierName: sup ? sup.name : '',
              ref: p,
              href: '../productos/Productos.html?prodId=' + encodeURIComponent(p.id),
            };
          }),
        ];
      }

      function itemStatus(item) {
        if (item.stock <= 0) return 'Agotado';
        if (item.stock <= item.minStock) return 'Stock bajo';
        return 'Disponible';
      }

      const statusRank = { 'Agotado': 0, 'Stock bajo': 1, 'Disponible': 2 };

      function toneFor(status) {
        if (status === 'Agotado') return { dot: 'bg-status-cancelled-fg', badge: 'bg-status-cancelled-bg text-status-cancelled-fg', num: 'text-status-cancelled-fg' };
        if (status === 'Stock bajo') return { dot: 'bg-status-waiting-fg', badge: 'bg-status-waiting-bg text-status-waiting-fg', num: 'text-status-waiting-fg' };
        return { dot: 'bg-status-confirmed-fg', badge: 'bg-status-confirmed-bg text-status-confirmed-fg', num: 'text-light-on-surface' };
      }

      function fmtShortDate(iso) {
        const m = String(iso || '').match(/^(\\d{4})-(\\d{2})-(\\d{2})/);
        if (!m) return String(iso || '—');
        const names = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
        return Number(m[3]) + ' ' + (names[Number(m[2]) - 1] || m[2]) + ' ' + m[1];
      }

      function recordMovement(item, prevStock, newStock, reason, note) {
        const delta = newStock - prevStock;
        if (delta === 0) return;
        if (!Array.isArray(state.stockMovements)) state.stockMovements = [];
        const now = new Date();
        const dateIso = now.toLocaleDateString('sv-SE');
        const time = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
        const user = state.clinic?.activeUser?.name || 'Equipo clínico';
        state.stockMovements.unshift({
          id: 'mov-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          dateIso,
          time,
          itemId: item.id,
          kind: item.kind,
          itemName: item.name,
          prevStock,
          newStock,
          delta,
          reason: reason || 'Corrección',
          note: String(note || '').trim(),
          user,
        });
      }

      function counts() {
        const items = inventory();
        return {
          agotado: items.filter(i => itemStatus(i) === 'Agotado').length,
          bajo: items.filter(i => itemStatus(i) === 'Stock bajo').length,
          disponible: items.filter(i => itemStatus(i) === 'Disponible').length,
          expiring: items.filter(i => !!i.expiryAlert).length,
          totalUnits: items.reduce((s, i) => s + i.stock, 0),
          totalCost: items.reduce((s, i) => s + i.stock * i.cost, 0),
        };
      }

      function visibleItems() {
        const query = document.getElementById('stock-search').value.trim().toLocaleLowerCase('es');
        return inventory().filter(item => {
          if (stockType !== 'all' && item.kind.toLocaleLowerCase('es') !== stockType) return false;
          if (stockType === 'medicamento' && stockSubtype && item.type !== stockSubtype) return false;
          if (stockType === 'producto' && stockSubtype && item.category !== stockSubtype) return false;
          if (stockFilter === 'agotado' && itemStatus(item) !== 'Agotado') return false;
          if (stockFilter === 'bajo' && itemStatus(item) !== 'Stock bajo') return false;
          if (stockFilter === 'disponible' && itemStatus(item) !== 'Disponible') return false;
          if (stockExpiryOnly && !item.expiryAlert) return false;
          if (query) {
            const hay = (item.name + ' ' + item.sub + ' ' + item.code + ' ' + item.batch + ' ' + item.location + ' ' + item.supplierName).toLocaleLowerCase('es');
            if (!hay.includes(query)) return false;
          }
          return true;
        }).sort((a, b) => (statusRank[itemStatus(a)] - statusRank[itemStatus(b)]) || a.name.localeCompare(b.name, 'es'));
      }

      function renderSubtitle() {
        const c = counts();
        const sub = document.getElementById('stock-subtitle');
        if (!sub) return;
        sub.innerHTML = \`Existencias de medicamentos y productos · Valor a coste: <strong class="font-mono text-light-on-surface">\${fmtEuro(c.totalCost)}</strong> · <span class="font-mono">\${c.totalUnits}</span> ud.\`;
      }

      function renderSummary() {
        const c = counts();
        const cards = [
          { key: 'agotado', label: 'Agotados', value: c.agotado, num: 'text-status-cancelled-fg' },
          { key: 'bajo', label: 'Stock bajo', value: c.bajo, num: 'text-status-waiting-fg' },
          { key: 'disponible', label: 'Disponibles', value: c.disponible, num: 'text-status-confirmed-fg' },
          { key: 'all', label: 'Todos', value: c.agotado + c.bajo + c.disponible, num: 'text-light-on-surface' },
        ];
        document.getElementById('stock-summary').innerHTML = cards.map(card => {
          const active = stockFilter === card.key;
          return \`<button type="button" data-stock-filter="\${card.key}" aria-pressed="\${active}" class="rounded border \${active ? 'border-light-primary' : 'border-light-outline-variant'} bg-light-surface-container-lowest p-gutter-md text-left hover:border-light-primary transition-colors duration-state-change"><span class="block font-headline text-headline-md \${card.num}">\${card.value}</span><span class="block text-label-md text-light-outline mt-0.5">\${card.label}</span></button>\`;
        }).join('');

        const expBtn = document.getElementById('stock-expiry-filter');
        const expCnt = document.getElementById('stock-expiry-count');
        if (expBtn && expCnt) {
          expCnt.textContent = String(c.expiring);
          expBtn.setAttribute('aria-pressed', String(stockExpiryOnly));
          expBtn.className = stockExpiryOnly
            ? 'h-9 px-gutter-sm rounded border border-status-waiting-fg bg-status-waiting-bg text-label-md text-status-waiting-fg inline-flex items-center gap-1.5 transition-colors font-semibold'
            : 'h-9 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface-variant hover:border-light-primary inline-flex items-center gap-1.5 transition-colors';
          expCnt.className = c.expiring > 0
            ? 'px-1.5 py-0.5 rounded-sm font-mono text-[11px] bg-status-waiting-bg text-status-waiting-fg font-semibold'
            : 'px-1.5 py-0.5 rounded-sm font-mono text-[11px] bg-light-surface-container text-light-on-surface-variant';
        }

        const repCnt = document.getElementById('stock-replenish-count');
        if (repCnt) {
          const needCount = c.agotado + c.bajo;
          repCnt.textContent = String(needCount);
          repCnt.className = needCount > 0
            ? (c.agotado > 0
              ? 'px-1.5 py-0.5 rounded-sm font-mono text-[11px] bg-status-cancelled-bg text-status-cancelled-fg font-semibold'
              : 'px-1.5 py-0.5 rounded-sm font-mono text-[11px] bg-status-waiting-bg text-status-waiting-fg font-semibold')
            : 'px-1.5 py-0.5 rounded-sm font-mono text-[11px] bg-light-surface-container text-light-on-surface-variant';
        }
      }

      function renderTypeFilter() {
        const opts = [
          { key: 'all', label: 'Todos' },
          { key: 'medicamento', label: 'Medicamentos' },
          { key: 'producto', label: 'Productos' },
        ];
        document.getElementById('stock-type-filter').innerHTML = opts.map(o => \`<button type="button" data-stock-type="\${o.key}" aria-pressed="\${stockType === o.key}" class="h-9 px-gutter-md rounded border \${stockType === o.key ? 'border-light-primary text-light-primary' : 'border-light-outline-variant text-light-on-surface-variant'} bg-light-surface-container-lowest text-label-md hover:border-light-primary transition-colors duration-state-change">\${o.label}</button>\`).join('');
      }

      function renderSubfilter() {
        const sel = document.getElementById('stock-subfilter');
        sel.hidden = stockType === 'all';
        if (stockType === 'medicamento') {
          const types = [...new Set((state.medications || []).map(m => m.type).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
          sel.innerHTML = '<option value="">Todos los tipos</option>' + types.map(t => '<option value="' + escHtml(t) + '">' + escHtml(t) + '</option>').join('');
        } else if (stockType === 'producto') {
          const cats = (state.productCategories || []).slice();
          sel.innerHTML = '<option value="">Todas las categorías</option>' + cats.map(c => '<option value="' + escHtml(c) + '">' + escHtml(c) + '</option>').join('');
        } else {
          sel.innerHTML = '';
        }
        if (![...sel.options].some(o => o.value === stockSubtype)) stockSubtype = '';
        sel.value = stockSubtype;
      }

      function renderList() {
        const rows = visibleItems();
        const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        if (stockPage > totalPages) stockPage = totalPages;
        const pageRows = rows.slice((stockPage - 1) * PAGE_SIZE, stockPage * PAGE_SIZE);
        if (!pageRows.some(r => r.id === stockSelectedId)) stockSelectedId = pageRows[0]?.id || null;
        document.getElementById('stock-list-header').innerHTML = '<span>Artículo</span><span>Ubicación</span><span>Estado</span><span class="text-right">Stock</span>';
        document.getElementById('stock-list').innerHTML = pageRows.length ? pageRows.map(item => {
          const status = itemStatus(item);
          const tone = toneFor(status);
          const selected = item.id === stockSelectedId;
          const expTag = item.expiryAlert
            ? \`<span class="inline-flex items-center gap-0.5 ml-1.5 px-1.5 py-0 rounded-sm text-[10px] font-semibold \${item.expiryAlert.level === 'expired' ? 'bg-status-cancelled-bg text-status-cancelled-fg' : 'bg-status-waiting-bg text-status-waiting-fg'}">\${item.expiryAlert.level === 'expired' ? 'Caducado' : 'Cad. ' + escHtml(item.expiry)}</span>\`
            : '';
          const valEuro = fmtEuro(item.stock * item.cost);
          return \`<button type="button" data-stock-id="\${escHtml(item.id)}" class="w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_120px_130px] gap-gutter-sm px-gutter-md py-gutter-sm items-center \${selected ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low'}"><span class="min-w-0"><span class="flex items-center gap-2 min-w-0"><span class="w-2.5 h-2.5 rounded-full \${tone.dot} shrink-0"></span><span class="block text-body-sm font-medium truncate">\${escHtml(item.name)}</span></span><span class="block text-label-sm text-light-outline truncate pl-[18px]">\${escHtml(item.kind)}\${item.sub ? ' · ' + escHtml(item.sub) : ''}\${expTag}</span></span><span class="text-label-sm text-light-outline truncate">\${escHtml(item.location || '—')}</span><span class="min-w-0"><span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${tone.badge}">\${status}</span></span><span class="text-right"><span class="font-mono text-headline-md \${tone.num}">\${item.stock}</span> <span class="text-label-sm text-light-outline">ud.</span><span class="block text-label-sm text-light-outline">mín. \${item.minStock} · \${valEuro}</span></span></button>\`;
        }).join('') : '<p class="p-gutter-lg text-body-sm text-light-outline">No hay artículos que coincidan.</p>';
      }

      function renderPagination() {
        const rows = visibleItems();
        const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        const start = rows.length ? (stockPage - 1) * PAGE_SIZE + 1 : 0;
        const end = Math.min(rows.length, stockPage * PAGE_SIZE);
        const pag = document.getElementById('stock-pagination');
        pag.innerHTML = \`<span>Mostrando \${start}–\${end} de \${rows.length}</span><div class="flex items-center gap-2"><button type="button" id="stock-prev" \${stockPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Anterior</button><span class="font-mono text-label-md text-light-on-surface-variant">\${stockPage}/\${totalPages}</span><button type="button" id="stock-next" \${stockPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Siguiente</button></div>\`;
        document.getElementById('stock-prev')?.addEventListener('click', () => { if (stockPage > 1) { stockPage--; renderList(); renderPagination(); renderDetail(); } });
        document.getElementById('stock-next')?.addEventListener('click', () => { if (stockPage < totalPages) { stockPage++; renderList(); renderPagination(); renderDetail(); } });
      }

      function renderDetail() {
        const panel = document.getElementById('stock-detail');
        const item = inventory().find(i => i.id === stockSelectedId);
        if (!item) {
          panel.innerHTML = '<p class="text-label-sm uppercase text-light-outline">Detalle</p><p class="text-body-sm text-light-outline">Selecciona un artículo para ver y ajustar sus existencias.</p>';
          return;
        }
        const status = itemStatus(item);
        const tone = toneFor(status);
        stockAdjust = item.stock;
        const expBadge = item.expiryAlert
          ? \`<span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${item.expiryAlert.level === 'expired' ? 'bg-status-cancelled-bg text-status-cancelled-fg' : 'bg-status-waiting-bg text-status-waiting-fg'}">\${item.expiryAlert.label}</span>\`
          : '';
        const supHtml = item.supplierId && item.supplierName
          ? \`<a href="../proveedores/Proveedores.html?supplierId=\${encodeURIComponent(item.supplierId)}" target="_blank" rel="noopener noreferrer" class="text-light-primary hover:underline font-medium text-right truncate">\${escHtml(item.supplierName)}</a>\`
          : '<span class="text-light-outline">Sin asignar</span>';
        const recentMovs = (state.stockMovements || []).filter(m => m.itemId === item.id).slice(0, 4);

        panel.innerHTML = \`
          <div>
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${tone.badge}">\${status}</span>
              \${expBadge}
            </div>
            <h2 class="font-headline text-title-md text-light-on-surface mt-2">\${escHtml(item.name)}</h2>
            <p class="text-body-sm text-light-outline mt-0.5">\${escHtml(item.kind)}\${item.sub ? ' · ' + escHtml(item.sub) : ''}</p>
            \${item.code ? \`<p class="text-label-sm font-mono text-light-outline mt-0.5">Ref. \${escHtml(item.code)}</p>\` : ''}
          </div>

          <div class="grid grid-cols-2 gap-gutter-sm">
            <div class="p-gutter-sm rounded bg-light-surface-container-low">
              <p class="text-label-sm text-light-outline">Coste unit.</p>
              <p class="font-mono text-title-md text-light-on-surface">\${fmtEuro(item.cost)}</p>
            </div>
            <div class="p-gutter-sm rounded bg-light-surface-container-low">
              <p class="text-label-sm text-light-outline">Valor en stock</p>
              <p class="font-mono text-title-md text-light-primary">\${fmtEuro(item.stock * item.cost)}</p>
            </div>
          </div>

          <div class="border-t border-light-outline-variant pt-gutter-md space-y-1.5 text-body-sm">
            <p class="flex justify-between gap-2"><span class="text-light-outline shrink-0">Ubicación</span><span class="text-right text-light-on-surface truncate">\${escHtml(item.location || '—')}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline shrink-0">Stock actual</span><span class="font-mono text-headline-md \${tone.num}">\${item.stock} ud.</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline shrink-0">Mínimo</span><span class="font-mono text-light-on-surface">\${item.minStock} ud.</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline shrink-0">Proveedor</span>\${supHtml}</p>
            \${item.kind === 'Medicamento' ? \`
              <p class="flex justify-between gap-2"><span class="text-light-outline shrink-0">Lote</span><span class="font-mono text-light-on-surface">\${escHtml(item.batch || '—')}</span></p>
              <p class="flex justify-between gap-2"><span class="text-light-outline shrink-0">Caducidad</span><span class="font-mono \${item.expiryAlert ? (item.expiryAlert.level === 'expired' ? 'text-status-cancelled-fg font-semibold' : 'text-status-waiting-fg font-semibold') : 'text-light-on-surface'}">\${escHtml(item.expiry || '—')}</span></p>
            \` : ''}
          </div>

          <div class="border-t border-light-outline-variant pt-gutter-md space-y-gutter-sm">
            <div class="flex items-center justify-between gap-2">
              <p class="text-label-md text-light-on-surface font-medium">Ajustar existencias</p>
              <span id="stock-adjust-delta" class="font-mono text-label-sm text-light-outline">Sin cambios</span>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" id="stock-dec" aria-label="Restar una unidad" class="w-10 h-10 rounded border border-light-outline-variant text-headline-md text-light-on-surface hover:bg-light-surface-container-low shrink-0">−</button>
              <input id="stock-adjust-input" type="number" min="0" step="1" aria-label="Unidades en stock" value="\${stockAdjust}" class="flex-1 min-w-0 h-10 text-center font-mono text-headline-md text-light-on-surface rounded border border-light-outline-variant bg-light-surface-container-low focus:border-light-primary" />
              <button type="button" id="stock-inc" aria-label="Sumar una unidad" class="w-10 h-10 rounded border border-light-outline-variant text-headline-md text-light-on-surface hover:bg-light-surface-container-low shrink-0">+</button>
            </div>
            <div class="grid grid-cols-1 gap-1.5">
              <select id="stock-adjust-reason" aria-label="Motivo del ajuste" class="w-full h-8 px-2 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm">
                \${ADJUST_REASONS.map(r => \`<option value="\${escHtml(r)}">\${escHtml(r)}</option>\`).join('')}
              </select>
              <input id="stock-adjust-note" type="text" placeholder="Nota breve opcional (ej. albarán, merma)..." class="w-full h-8 px-2 rounded border border-light-outline-variant bg-light-surface-container-low text-body-sm" />
            </div>
            <button type="button" id="stock-save" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar cambios</button>
          </div>

          <div class="border-t border-light-outline-variant pt-gutter-md space-y-2">
            <div class="flex items-center justify-between gap-2">
              <p class="text-label-md text-light-on-surface font-medium">Últimos movimientos</p>
              <button type="button" id="stock-open-movements" class="text-label-sm text-light-primary hover:underline font-medium">Ver historial</button>
            </div>
            \${recentMovs.length ? \`<ul class="space-y-1.5 text-label-sm">\${recentMovs.map(mv => \`
              <li class="p-2 rounded bg-light-surface-container-low/80 flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <p class="text-light-on-surface font-medium truncate">\${escHtml(mv.reason)}</p>
                  <p class="text-light-outline truncate">\${fmtShortDate(mv.dateIso)}\${mv.note ? ' · ' + escHtml(mv.note) : ''}</p>
                </div>
                <span class="font-mono font-semibold shrink-0 \${mv.delta > 0 ? 'text-status-confirmed-fg' : 'text-status-cancelled-fg'}">\${mv.delta > 0 ? '+' + mv.delta : mv.delta} ud.</span>
              </li>
            \`).join('')}</ul>\` : '<p class="text-label-sm text-light-outline">Sin movimientos registrados para este artículo.</p>'}
          </div>

          <a href="\${escHtml(item.href)}" target="_blank" rel="noopener noreferrer" class="block pt-gutter-xs border-t border-light-outline-variant text-label-md text-light-primary hover:underline">Ver ficha completa →</a>
        \`;

        const inputEl = document.getElementById('stock-adjust-input');
        const deltaEl = document.getElementById('stock-adjust-delta');
        const syncDelta = () => {
          const diff = stockAdjust - item.stock;
          if (diff === 0) {
            deltaEl.textContent = 'Sin cambios';
            deltaEl.className = 'font-mono text-label-sm text-light-outline';
          } else {
            deltaEl.textContent = (diff > 0 ? '+' + diff : String(diff)) + ' ud.';
            deltaEl.className = 'font-mono text-label-sm font-semibold ' + (diff > 0 ? 'text-status-confirmed-fg' : 'text-status-cancelled-fg');
          }
        };
        document.getElementById('stock-dec').addEventListener('click', () => {
          stockAdjust = Math.max(0, stockAdjust - 1);
          inputEl.value = String(stockAdjust);
          syncDelta();
        });
        document.getElementById('stock-inc').addEventListener('click', () => {
          stockAdjust += 1;
          inputEl.value = String(stockAdjust);
          syncDelta();
        });
        inputEl.addEventListener('input', () => {
          const parsed = parseInt(inputEl.value, 10);
          stockAdjust = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
          syncDelta();
        });
        document.getElementById('stock-save').addEventListener('click', () => {
          const current = inventory().find(i => i.id === stockSelectedId);
          if (!current) return;
          const prev = current.stock;
          const next = Math.max(0, Math.round(Number(stockAdjust) || 0));
          const reason = document.getElementById('stock-adjust-reason').value || 'Corrección';
          const note = document.getElementById('stock-adjust-note').value.trim();
          current.ref.stock = next;
          if (current.kind === 'Medicamento' && typeof computeMedStatus === 'function') {
            current.ref.status = computeMedStatus(current.ref);
          }
          recordMovement(current, prev, next, reason, note);
          saveState(state);
          renderStock();
          if (window.showGlobalToast) window.showGlobalToast('Existencias de ' + current.name + ' actualizadas (' + next + ' ud.).');
        });
        document.getElementById('stock-open-movements').addEventListener('click', () => openMovementsDialog('selected'));
      }

      function renderStock() {
        renderSubtitle();
        renderSummary();
        renderTypeFilter();
        renderSubfilter();
        renderList();
        renderPagination();
        renderDetail();
      }

      // ================= RELACIÓN VALORADA DE EXISTENCIAS =================
      const valDialog = document.getElementById('stock-valuation-dialog');

      function computeValuationPayload() {
        const asOfDate = document.getElementById('val-date').value || new Date().toLocaleDateString('sv-SE');
        const scope = document.getElementById('val-scope').value;
        const excludeZero = document.getElementById('val-exclude-zero').checked;
        const shopREAvailable = isShopInRecargoEquivalencia();
        const includeShopRE = shopREAvailable && document.getElementById('val-include-re').checked;
        const includePvp = document.getElementById('val-include-pvp').checked;

        let source = scope === 'filtered' ? visibleItems() : inventory();
        if (scope === 'meds') source = source.filter(i => i.kind === 'Medicamento');
        if (scope === 'prods') source = source.filter(i => i.kind === 'Producto');
        if (excludeZero) source = source.filter(i => i.stock > 0);

        const scopeLabels = {
          all: 'Todo el almacén',
          meds: 'Solo medicamentos',
          prods: 'Solo productos',
          filtered: 'Filtro actual en pantalla',
        };

        const rows = source
          .slice()
          .sort((a, b) => a.sectorLabel.localeCompare(b.sectorLabel, 'es') || a.name.localeCompare(b.name, 'es'))
          .map(item => {
            const reApplied = includeShopRE && item.sectorKey === 'shop';
            const reRate = reApplied ? reRateForIva(item.iva) : 0;
            const unitCost = reApplied
              ? Math.round(item.cost * (1 + (item.iva + reRate) / 100) * 100) / 100
              : item.cost;
            const totalCost = Math.round(item.stock * unitCost * 100) / 100;
            const totalPvp = Math.round(item.stock * item.pvp * 100) / 100;
            return {
              ...item,
              costNet: item.cost,
              reApplied,
              reRate,
              unitCost,
              totalCost,
              totalPvp,
            };
          });

        const groupDefs = [
          { key: 'vet_meds', label: 'Medicamentos (Veterinaria)', taxNote: 'Régimen general · Coste sin IVA' },
          { key: 'vet_material', label: 'Material clínico (Veterinaria)', taxNote: 'Régimen general · Coste sin IVA' },
          { key: 'shop', label: 'Tienda de mascotas', taxNote: includeShopRE ? 'Recargo de equivalencia · Coste + IVA + RE' : 'Coste de adquisición sin IVA' },
        ];
        const groups = groupDefs.map(g => {
          const list = rows.filter(r => r.sectorKey === g.key);
          return {
            ...g,
            refs: list.length,
            units: list.reduce((s, r) => s + r.stock, 0),
            totalCost: Math.round(list.reduce((s, r) => s + r.totalCost, 0) * 100) / 100,
            totalPvp: Math.round(list.reduce((s, r) => s + r.totalPvp, 0) * 100) / 100,
          };
        }).filter(g => g.refs > 0);

        const summary = {
          groups,
          totalRefs: rows.length,
          totalUnits: rows.reduce((s, r) => s + r.stock, 0),
          totalCost: Math.round(rows.reduce((s, r) => s + r.totalCost, 0) * 100) / 100,
          totalPvp: Math.round(rows.reduce((s, r) => s + r.totalPvp, 0) * 100) / 100,
        };

        return {
          asOfDate,
          rows,
          summary,
          clinic: state.clinic,
          options: {
            scope,
            scopeLabel: scopeLabels[scope] || 'Todo el almacén',
            excludeZero,
            includeShopRE,
            includePvp,
          },
        };
      }

      function renderValuationPreview() {
        const cfg = state.clinic || {};
        const shopRE = isShopInRecargoEquivalencia();
        document.getElementById('val-re-wrap').hidden = !shopRE;
        document.getElementById('val-fiscal-banner').innerHTML = shopRE
          ? \`<strong>Configuración fiscal detectada:</strong> \${escHtml(cfg.legalForm || 'IRPF')} · Tienda en <strong>Recargo de equivalencia</strong> (IVA + RE no deducible).\`
          : \`<strong>Configuración fiscal detectada:</strong> \${escHtml(cfg.legalForm || 'Régimen general')} · Existencias valoradas a precio de adquisición sin IVA.\`;

        const payload = computeValuationPayload();
        const { summary, options } = payload;
        const preview = document.getElementById('val-preview');
        const pvpColHead = options.includePvp ? '<th class="text-right px-3 py-2">Valor PVP</th>' : '';
        const rowsHtml = summary.groups.length ? summary.groups.map(g => \`
          <tr class="border-t border-light-outline-variant">
            <td class="px-3 py-2"><span class="font-medium text-light-on-surface">\${escHtml(g.label)}</span><span class="block text-label-sm text-light-outline">\${escHtml(g.taxNote)}</span></td>
            <td class="px-3 py-2 text-right font-mono">\${g.refs}</td>
            <td class="px-3 py-2 text-right font-mono">\${g.units}</td>
            <td class="px-3 py-2 text-right font-mono font-medium">\${fmtEuro(g.totalCost)}</td>
            \${options.includePvp ? \`<td class="px-3 py-2 text-right font-mono text-light-outline">\${fmtEuro(g.totalPvp)}</td>\` : ''}
          </tr>
        \`).join('') : \`<tr><td colspan="\${options.includePvp ? 5 : 4}" class="px-3 py-4 text-center text-body-sm text-light-outline">No hay artículos con los criterios seleccionados.</td></tr>\`;

        preview.innerHTML = \`
          <table class="w-full text-body-sm border-collapse">
            <thead>
              <tr class="bg-light-surface-container-low text-label-sm uppercase text-light-outline">
                <th class="text-left px-3 py-2">Bloque de existencias</th>
                <th class="text-right px-3 py-2">Ref.</th>
                <th class="text-right px-3 py-2">Ud.</th>
                <th class="text-right px-3 py-2">Valor coste</th>
                \${pvpColHead}
              </tr>
            </thead>
            <tbody>
              \${rowsHtml}
              <tr class="border-t-2 border-light-outline-variant bg-light-secondary-container/35 font-semibold">
                <td class="px-3 py-2 text-light-on-surface">TOTAL EXISTENCIAS VALORADAS</td>
                <td class="px-3 py-2 text-right font-mono">\${summary.totalRefs}</td>
                <td class="px-3 py-2 text-right font-mono">\${summary.totalUnits}</td>
                <td class="px-3 py-2 text-right font-mono text-light-primary">\${fmtEuro(summary.totalCost)}</td>
                \${options.includePvp ? \`<td class="px-3 py-2 text-right font-mono">\${fmtEuro(summary.totalPvp)}</td>\` : ''}
              </tr>
            </tbody>
          </table>
        \`;
        const disabled = payload.rows.length === 0;
        document.getElementById('val-csv-btn').disabled = disabled;
        document.getElementById('val-pdf-btn').disabled = disabled;
      }

      document.getElementById('stock-valuation-btn').addEventListener('click', () => {
        const todayIso = new Date().toLocaleDateString('sv-SE');
        const dateInput = document.getElementById('val-date');
        if (!dateInput.value) dateInput.value = todayIso;
        document.getElementById('val-year-end-btn').textContent = 'Cierre 31/12/' + todayIso.slice(0, 4);
        renderValuationPreview();
        valDialog.showModal();
      });
      document.getElementById('val-year-end-btn').addEventListener('click', () => {
        const yr = (document.getElementById('val-date').value || new Date().toLocaleDateString('sv-SE')).slice(0, 4);
        document.getElementById('val-date').value = yr + '-12-31';
        renderValuationPreview();
      });
      ['val-date', 'val-scope', 'val-exclude-zero', 'val-include-re', 'val-include-pvp'].forEach(id => {
        document.getElementById(id).addEventListener('change', renderValuationPreview);
      });
      document.getElementById('val-close-btn').addEventListener('click', () => valDialog.close());
      document.getElementById('val-cancel-btn').addEventListener('click', () => valDialog.close());

      async function runValuationExport(format) {
        const payload = computeValuationPayload();
        if (!payload.rows.length) return;
        const btn = document.getElementById(format === 'pdf' ? 'val-pdf-btn' : 'val-csv-btn');
        const orig = btn.innerHTML;
        btn.disabled = true;
        btn.textContent = 'Preparando…';
        try {
          await exportStockValuation({ format, ...payload });
          if (window.showGlobalToast) window.showGlobalToast('Relación valorada descargada (' + format.toUpperCase() + ').');
          valDialog.close();
        } catch (err) {
          console.error(err);
          alert('No se pudo generar la relación valorada de existencias.');
        } finally {
          btn.innerHTML = orig;
          btn.disabled = false;
        }
      }
      document.getElementById('val-csv-btn').addEventListener('click', () => runValuationExport('csv'));
      document.getElementById('val-pdf-btn').addEventListener('click', () => runValuationExport('pdf'));

      // ================= RECUENTO FÍSICO DE INVENTARIO =================
      const countDialog = document.getElementById('stock-count-dialog');

      function getCountItems() {
        const typeF = document.getElementById('count-type-filter').value;
        const q = document.getElementById('count-search').value.trim().toLocaleLowerCase('es');
        return inventory()
          .filter(item => {
            if (typeF !== 'all' && item.kind.toLocaleLowerCase('es') !== typeF) return false;
            if (q && !(item.name + ' ' + item.location + ' ' + item.code).toLocaleLowerCase('es').includes(q)) return false;
            return true;
          })
          .sort((a, b) => (a.location || 'zzz').localeCompare(b.location || 'zzz', 'es') || a.name.localeCompare(b.name, 'es'));
      }

      function updateCountStats() {
        const all = inventory();
        let changed = 0, diffUnits = 0, diffEuro = 0;
        all.forEach(item => {
          if (!countDrafts.has(item.id)) return;
          const counted = countDrafts.get(item.id);
          const diff = counted - item.stock;
          if (diff !== 0) {
            changed++;
            diffUnits += diff;
            diffEuro += diff * item.cost;
          }
        });
        const signU = diffUnits > 0 ? '+' : '';
        const signE = diffEuro > 0 ? '+' : '';
        document.getElementById('count-stats').textContent = changed
          ? \`\${changed} modificado\${changed === 1 ? '' : 's'} · Dif.: \${signU}\${diffUnits} ud. (\${signE}\${fmtEuro(diffEuro)})\`
          : '0 cambios';
        const applyBtn = document.getElementById('count-apply-btn');
        applyBtn.disabled = changed === 0;
        applyBtn.textContent = \`Aplicar ajustes (\${changed})\`;
      }

      function renderCountRows() {
        const items = getCountItems();
        const box = document.getElementById('count-rows');
        box.innerHTML = items.length ? items.map(item => {
          const val = countDrafts.has(item.id) ? countDrafts.get(item.id) : item.stock;
          const diff = val - item.stock;
          const impact = diff * item.cost;
          const diffClass = diff === 0 ? 'text-light-outline' : (diff > 0 ? 'text-status-confirmed-fg font-semibold' : 'text-status-cancelled-fg font-semibold');
          return \`
            <div data-count-row="\${escHtml(item.id)}" class="grid grid-cols-1 sm:grid-cols-[minmax(0,1.6fr)_84px_104px_82px_104px] gap-gutter-sm px-gutter-xl py-2 items-center \${diff !== 0 ? 'bg-light-secondary-container/25' : ''}">
              <div class="min-w-0">
                <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(item.name)}</p>
                <p class="text-label-sm text-light-outline truncate">\${escHtml(item.location || 'Sin ubicación')} · \${escHtml(item.kind)}\${item.code ? ' · ' + escHtml(item.code) : ''}</p>
              </div>
              <span class="font-mono text-body-sm text-right text-light-on-surface-variant">\${item.stock} ud.</span>
              <div class="flex justify-center">
                <input type="number" min="0" step="1" data-count-input="\${escHtml(item.id)}" value="\${val}" aria-label="Unidades contadas de \${escHtml(item.name)}" class="w-20 h-8 px-2 text-center font-mono text-body-sm rounded border \${diff !== 0 ? 'border-light-primary bg-light-surface-container-lowest font-semibold' : 'border-light-outline-variant bg-light-surface-container-low'}" />
              </div>
              <span data-count-diff="\${escHtml(item.id)}" class="font-mono text-body-sm text-right \${diffClass}">\${diff === 0 ? '—' : (diff > 0 ? '+' + diff : diff)}</span>
              <span data-count-impact="\${escHtml(item.id)}" class="font-mono text-body-sm text-right \${diffClass}">\${diff === 0 ? '—' : (impact > 0 ? '+' : '') + fmtEuro(impact)}</span>
            </div>
          \`;
        }).join('') : '<p class="p-gutter-xl text-center text-body-sm text-light-outline">No hay artículos que coincidan con el filtro.</p>';
        updateCountStats();
      }

      document.getElementById('stock-count-btn').addEventListener('click', () => {
        countDrafts = new Map();
        document.getElementById('count-type-filter').value = 'all';
        document.getElementById('count-search').value = '';
        renderCountRows();
        countDialog.showModal();
      });
      document.getElementById('count-type-filter').addEventListener('change', renderCountRows);
      document.getElementById('count-search').addEventListener('input', renderCountRows);
      document.getElementById('count-rows').addEventListener('input', event => {
        const inp = event.target.closest('[data-count-input]');
        if (!inp) return;
        const id = inp.dataset.countInput;
        const item = inventory().find(i => i.id === id);
        if (!item) return;
        const parsed = parseInt(inp.value, 10);
        const val = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
        if (val === item.stock) countDrafts.delete(id);
        else countDrafts.set(id, val);
        const diff = val - item.stock;
        const impact = diff * item.cost;
        const row = inp.closest('[data-count-row]');
        const diffEl = row.querySelector('[data-count-diff]');
        const impEl = row.querySelector('[data-count-impact]');
        const diffClass = diff === 0 ? 'text-light-outline' : (diff > 0 ? 'text-status-confirmed-fg font-semibold' : 'text-status-cancelled-fg font-semibold');
        row.classList.toggle('bg-light-secondary-container/25', diff !== 0);
        inp.className = 'w-20 h-8 px-2 text-center font-mono text-body-sm rounded border ' + (diff !== 0 ? 'border-light-primary bg-light-surface-container-lowest font-semibold' : 'border-light-outline-variant bg-light-surface-container-low');
        diffEl.className = 'font-mono text-body-sm text-right ' + diffClass;
        diffEl.textContent = diff === 0 ? '—' : (diff > 0 ? '+' + diff : String(diff));
        impEl.className = 'font-mono text-body-sm text-right ' + diffClass;
        impEl.textContent = diff === 0 ? '—' : (impact > 0 ? '+' : '') + fmtEuro(impact);
        updateCountStats();
      });
      document.getElementById('count-close-btn').addEventListener('click', () => countDialog.close());
      document.getElementById('count-cancel-btn').addEventListener('click', () => countDialog.close());

      document.getElementById('count-sheet-pdf-btn').addEventListener('click', async () => {
        const items = getCountItems();
        const btn = document.getElementById('count-sheet-pdf-btn');
        const orig = btn.innerHTML;
        btn.disabled = true;
        btn.textContent = 'Preparando…';
        try {
          const typeSel = document.getElementById('count-type-filter');
          await exportCountSheetPdf({
            rows: items,
            clinic: state.clinic,
            filterLabel: typeSel.options[typeSel.selectedIndex]?.text || 'Todo el almacén',
            includeTheoretical: document.getElementById('count-sheet-theoretical').checked,
          });
          if (window.showGlobalToast) window.showGlobalToast('Hoja de recuento físico descargada (PDF).');
        } catch (err) {
          console.error(err);
          alert('No se pudo generar la hoja de recuento.');
        } finally {
          btn.innerHTML = orig;
          btn.disabled = false;
        }
      });

      document.getElementById('count-apply-btn').addEventListener('click', () => {
        const note = document.getElementById('count-note').value.trim() || 'Recuento físico de inventario';
        const all = inventory();
        let applied = 0;
        all.forEach(item => {
          if (!countDrafts.has(item.id)) return;
          const next = Math.max(0, Math.round(Number(countDrafts.get(item.id)) || 0));
          if (next === item.stock) return;
          const prev = item.stock;
          item.ref.stock = next;
          if (item.kind === 'Medicamento' && typeof computeMedStatus === 'function') {
            item.ref.status = computeMedStatus(item.ref);
          }
          recordMovement(item, prev, next, 'Recuento físico', note);
          applied++;
        });
        if (!applied) return;
        saveState(state);
        countDialog.close();
        renderStock();
        if (window.showGlobalToast) window.showGlobalToast(\`Recuento aplicado: \${applied} artículo\${applied === 1 ? '' : 's'} actualizado\${applied === 1 ? '' : 's'}.\`);
      });

      // ================= HISTORIAL DE MOVIMIENTOS =================
      const movDialog = document.getElementById('stock-movements-dialog');

      function renderMovementsTable() {
        const scope = document.getElementById('mov-scope').value;
        const reason = document.getElementById('mov-reason').value;
        const q = document.getElementById('mov-search').value.trim().toLocaleLowerCase('es');
        const list = (state.stockMovements || []).filter(mv => {
          if (scope === 'selected' && stockSelectedId && mv.itemId !== stockSelectedId) return false;
          if (reason !== 'all' && mv.reason !== reason) return false;
          if (q && !(mv.itemName + ' ' + mv.reason + ' ' + (mv.note || '') + ' ' + (mv.user || '')).toLocaleLowerCase('es').includes(q)) return false;
          return true;
        });
        document.getElementById('mov-count').textContent = list.length + (list.length === 1 ? ' movimiento' : ' movimientos');
        document.getElementById('mov-rows').innerHTML = list.length ? list.map(mv => \`
          <div class="grid grid-cols-1 sm:grid-cols-[96px_minmax(0,1.25fr)_minmax(0,1.2fr)_80px_84px_124px] gap-gutter-sm px-gutter-xl py-2.5 items-center text-body-sm">
            <span class="font-mono text-label-sm text-light-outline">\${fmtShortDate(mv.dateIso)}\${mv.time ? '<br>' + escHtml(mv.time) : ''}</span>
            <div class="min-w-0">
              <p class="font-medium text-light-on-surface truncate">\${escHtml(mv.itemName)}</p>
              <p class="text-label-sm text-light-outline">\${escHtml(mv.kind || '')}</p>
            </div>
            <div class="min-w-0">
              <p class="text-light-on-surface font-medium truncate">\${escHtml(mv.reason)}</p>
              \${mv.note ? \`<p class="text-label-sm text-light-outline truncate">\${escHtml(mv.note)}</p>\` : ''}
            </div>
            <span class="font-mono font-semibold text-right \${mv.delta > 0 ? 'text-status-confirmed-fg' : 'text-status-cancelled-fg'}">\${mv.delta > 0 ? '+' + mv.delta : mv.delta} ud.</span>
            <span class="font-mono text-right text-light-on-surface">\${mv.newStock} ud.</span>
            <span class="text-label-sm text-light-outline truncate">\${escHtml(mv.user || '—')}</span>
          </div>
        \`).join('') : '<p class="p-gutter-xl text-center text-body-sm text-light-outline">No hay movimientos registrados con estos filtros.</p>';
      }

      function openMovementsDialog(defaultScope) {
        document.getElementById('mov-scope').value = defaultScope === 'selected' && stockSelectedId ? 'selected' : 'all';
        document.getElementById('mov-reason').value = 'all';
        document.getElementById('mov-search').value = '';
        renderMovementsTable();
        movDialog.showModal();
      }
      ['mov-scope', 'mov-reason'].forEach(id => document.getElementById(id).addEventListener('change', renderMovementsTable));
      document.getElementById('mov-search').addEventListener('input', renderMovementsTable);
      document.getElementById('mov-close-btn').addEventListener('click', () => movDialog.close());
      document.getElementById('mov-done-btn').addEventListener('click', () => movDialog.close());

      // ================= PROPUESTA DE REPOSICIÓN POR PROVEEDOR =================
      const repDialog = document.getElementById('stock-replenish-dialog');

      function suggestedOrderQty(item, mode) {
        const min = Math.max(1, Number(item.minStock) || 1);
        const target = mode === 'min' ? min : min * 2;
        return Math.max(1, target - item.stock);
      }

      function buildReplenishmentCandidates() {
        const includeSoon = document.getElementById('rep-include-soon').checked;
        const mode = document.getElementById('rep-target-mode').value;
        return inventory()
          .filter(item => {
            const st = itemStatus(item);
            if (st === 'Agotado' || st === 'Stock bajo') return true;
            if (includeSoon && item.expiryAlert) return true;
            return false;
          })
          .map(item => {
            const st = itemStatus(item);
            const alertLabel = st !== 'Disponible' ? st : (item.expiryAlert?.label || 'Próx. caducidad');
            const orderQty = repQtyDrafts.has(item.id) ? repQtyDrafts.get(item.id) : suggestedOrderQty(item, mode);
            const included = !repExcluded.has(item.id) && orderQty > 0;
            return {
              ...item,
              alertLabel,
              orderQty,
              included,
              estCost: Math.round(orderQty * item.cost * 100) / 100,
            };
          })
          .sort((a, b) => (statusRank[itemStatus(a)] - statusRank[itemStatus(b)]) || a.name.localeCompare(b.name, 'es'));
      }

      function groupReplenishment(items, onlyIncluded) {
        const bySup = new Map();
        items.forEach(it => {
          if (onlyIncluded && !it.included) return;
          const key = it.supplierId || '__none__';
          if (!bySup.has(key)) {
            const sup = it.supplierId && typeof getSupplierById === 'function' ? getSupplierById(it.supplierId) : null;
            bySup.set(key, {
              supplierId: it.supplierId || '',
              key,
              supplierName: sup ? sup.name : (it.supplierName || 'Sin proveedor habitual asignado'),
              phone: sup?.phone || '',
              email: sup?.email || sup?.ordersEmail || '',
              deliveryDays: sup?.deliveryDays || '',
              minOrder: Number(sup?.minOrder) || 0,
              items: [],
            });
          }
          bySup.get(key).items.push(it);
        });
        return [...bySup.values()]
          .map(g => {
            const activeItems = g.items.filter(i => i.included);
            return {
              ...g,
              activeCount: activeItems.length,
              totalUnits: activeItems.reduce((s, i) => s + i.orderQty, 0),
              totalEst: Math.round(activeItems.reduce((s, i) => s + i.estCost, 0) * 100) / 100,
            };
          })
          .sort((a, b) => {
            if (a.key === '__none__') return 1;
            if (b.key === '__none__') return -1;
            return a.supplierName.localeCompare(b.supplierName, 'es');
          });
      }

      function formatSupplierCopyText(group) {
        const todayEs = new Date().toLocaleDateString('es-ES');
        const activeItems = group.items.filter(i => i.included);
        const lines = [
          \`Pedido de reposición · \${state.clinic?.name || 'Clínica veterinaria'} (\${todayEs})\`,
          \`Proveedor: \${group.supplierName}\`,
          '',
          ...activeItems.map(it => \`- \${it.orderQty} ud. × \${it.name}\${it.sub ? ' (' + it.sub + ')' : ''}\${it.code ? ' [Ref. ' + it.code + ']' : ''}\`),
          '',
          \`Total: \${activeItems.length} referencia\${activeItems.length === 1 ? '' : 's'} · \${group.totalUnits} ud.\`,
        ];
        return lines.join('\\n');
      }

      function renderReplenishmentModal() {
        const allCandidates = buildReplenishmentCandidates();
        const allGroups = groupReplenishment(allCandidates, false);
        const supSelect = document.getElementById('rep-supplier-filter');
        const prevSup = supSelect.value || 'all';
        supSelect.innerHTML = '<option value="all">Todos los proveedores (' + allGroups.length + ')</option>'
          + allGroups.map(g => \`<option value="\${escHtml(g.key)}">\${escHtml(g.supplierName)} (\${g.items.length})</option>\`).join('');
        supSelect.value = [...supSelect.options].some(o => o.value === prevSup) ? prevSup : 'all';

        const visibleGroups = supSelect.value === 'all' ? allGroups : allGroups.filter(g => g.key === supSelect.value);
        const totalActiveRefs = visibleGroups.reduce((s, g) => s + g.activeCount, 0);
        const totalActiveUnits = visibleGroups.reduce((s, g) => s + g.totalUnits, 0);
        const totalActiveEst = Math.round(visibleGroups.reduce((s, g) => s + g.totalEst, 0) * 100) / 100;

        document.getElementById('rep-summary-pill').textContent = \`\${totalActiveRefs} art. · \${totalActiveUnits} ud. · Est.: \${fmtEuro(totalActiveEst)}\`;
        document.getElementById('rep-csv-all-btn').disabled = totalActiveRefs === 0;
        document.getElementById('rep-pdf-all-btn').disabled = totalActiveRefs === 0;

        const container = document.getElementById('rep-groups');
        if (!visibleGroups.length) {
          container.innerHTML = '<div class="p-gutter-xl text-center rounded border border-light-outline-variant bg-light-surface-container-low/40 space-y-1"><p class="text-title-md text-light-on-surface">Todo el almacén está por encima del mínimo</p><p class="text-body-sm text-light-outline">No hay artículos agotados ni en stock bajo en este momento.</p></div>';
          return;
        }

        container.innerHTML = visibleGroups.map(g => {
          const contactParts = [
            g.phone ? \`Tel. \${escHtml(g.phone)}\` : '',
            g.email ? escHtml(g.email) : '',
            g.deliveryDays ? \`Entrega: \${escHtml(g.deliveryDays)}\` : '',
          ].filter(Boolean).join(' · ');
          const belowMinOrder = g.minOrder > 0 && g.totalEst > 0 && g.totalEst < g.minOrder;
          const supTitleHtml = g.supplierId
            ? \`<a href="../proveedores/Proveedores.html?supplierId=\${encodeURIComponent(g.supplierId)}" target="_blank" rel="noopener noreferrer" class="font-headline text-title-md text-light-primary hover:underline">\${escHtml(g.supplierName)}</a>\`
            : \`<span class="font-headline text-title-md text-light-on-surface">\${escHtml(g.supplierName)}</span>\`;

          return \`
            <section class="rounded-md border border-light-outline-variant overflow-hidden bg-light-surface-container-lowest">
              <div class="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    \${supTitleHtml}
                    <span class="font-mono text-label-sm text-light-on-surface-variant">\${g.activeCount} art. · \${g.totalUnits} ud. · <strong>\${fmtEuro(g.totalEst)}</strong></span>
                    \${belowMinOrder ? \`<span class="px-1.5 py-0.5 rounded-sm text-[11px] bg-status-waiting-bg text-status-waiting-fg font-medium">Pedido mín. \${fmtEuro(g.minOrder)}</span>\` : ''}
                  </div>
                  \${contactParts ? \`<p class="text-label-sm text-light-outline truncate mt-0.5">\${contactParts}</p>\` : ''}
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button type="button" data-rep-copy="\${escHtml(g.key)}" \${g.activeCount === 0 ? 'disabled' : ''} class="h-8 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-on-surface hover:border-light-primary hover:text-light-primary inline-flex items-center gap-1 disabled:opacity-45">
                    <span class="material-symbols-outlined text-[15px]">content_copy</span><span>Copiar pedido</span>
                  </button>
                  <button type="button" data-rep-csv="\${escHtml(g.key)}" \${g.activeCount === 0 ? 'disabled' : ''} class="h-8 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-primary hover:border-light-primary inline-flex items-center gap-1 disabled:opacity-45">
                    <span class="material-symbols-outlined text-[15px]">table_view</span><span>CSV</span>
                  </button>
                  <button type="button" data-rep-pdf="\${escHtml(g.key)}" \${g.activeCount === 0 ? 'disabled' : ''} class="h-8 px-2 rounded border border-light-primary bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container inline-flex items-center gap-1 disabled:opacity-45">
                    <span class="material-symbols-outlined text-[15px]">picture_as_pdf</span><span>PDF</span>
                  </button>
                </div>
              </div>
              <div class="divide-y divide-light-outline-variant">
                \${g.items.map(it => {
                  const st = itemStatus(it);
                  const badgeCls = st === 'Agotado' ? 'bg-status-cancelled-bg text-status-cancelled-fg' : 'bg-status-waiting-bg text-status-waiting-fg';
                  return \`
                    <div class="grid grid-cols-1 sm:grid-cols-[24px_minmax(0,1.6fr)_98px_92px_92px_94px] gap-gutter-sm px-gutter-md py-2 items-center text-body-sm \${it.included ? '' : 'opacity-50'}">
                      <input type="checkbox" data-rep-check="\${escHtml(it.id)}" \${!repExcluded.has(it.id) ? 'checked' : ''} aria-label="Incluir \${escHtml(it.name)}" class="rounded" />
                      <div class="min-w-0">
                        <p class="font-medium text-light-on-surface truncate">\${escHtml(it.name)}</p>
                        <p class="text-label-sm text-light-outline truncate">\${it.code ? escHtml(it.code) + ' · ' : ''}\${escHtml(it.sub || it.kind)}</p>
                      </div>
                      <div><span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${badgeCls}">\${escHtml(it.alertLabel)}</span></div>
                      <span class="font-mono text-label-sm text-right text-light-outline">\${it.stock} / mín. \${it.minStock}</span>
                      <div class="flex items-center justify-end gap-1">
                        <input type="number" min="0" step="1" data-rep-qty="\${escHtml(it.id)}" value="\${it.orderQty}" aria-label="Unidades a pedir de \${escHtml(it.name)}" class="w-16 h-8 px-1.5 text-center font-mono text-body-sm rounded border border-light-outline-variant bg-light-surface-container-low focus:border-light-primary" />
                        <span class="text-label-sm text-light-outline">ud.</span>
                      </div>
                      <span class="font-mono text-body-sm text-right font-medium text-light-on-surface">\${fmtEuro(it.included ? it.estCost : 0)}</span>
                    </div>
                  \`;
                }).join('')}
              </div>
            </section>
          \`;
        }).join('');
      }

      document.getElementById('stock-replenish-btn').addEventListener('click', () => {
        repQtyDrafts = new Map();
        repExcluded = new Set();
        document.getElementById('rep-supplier-filter').value = 'all';
        document.getElementById('rep-target-mode').value = 'double';
        document.getElementById('rep-include-soon').checked = false;
        renderReplenishmentModal();
        repDialog.showModal();
      });
      document.getElementById('rep-supplier-filter').addEventListener('change', renderReplenishmentModal);
      document.getElementById('rep-include-soon').addEventListener('change', renderReplenishmentModal);
      document.getElementById('rep-target-mode').addEventListener('change', () => {
        repQtyDrafts = new Map();
        renderReplenishmentModal();
      });
      document.getElementById('rep-close-btn').addEventListener('click', () => repDialog.close());
      document.getElementById('rep-cancel-btn').addEventListener('click', () => repDialog.close());

      document.getElementById('rep-groups').addEventListener('change', event => {
        const chk = event.target.closest('[data-rep-check]');
        if (chk) {
          const id = chk.dataset.repCheck;
          if (chk.checked) repExcluded.delete(id);
          else repExcluded.add(id);
          renderReplenishmentModal();
          return;
        }
        const qtyInp = event.target.closest('[data-rep-qty]');
        if (qtyInp) {
          const id = qtyInp.dataset.repQty;
          const parsed = parseInt(qtyInp.value, 10);
          repQtyDrafts.set(id, Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
          renderReplenishmentModal();
        }
      });

      document.getElementById('rep-groups').addEventListener('click', async event => {
        const copyBtn = event.target.closest('[data-rep-copy]');
        if (copyBtn) {
          const key = copyBtn.dataset.repCopy;
          const g = groupReplenishment(buildReplenishmentCandidates(), false).find(x => x.key === key);
          if (!g) return;
          const text = formatSupplierCopyText(g);
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
          } catch (_) {}
          if (window.showGlobalToast) window.showGlobalToast('Pedido para ' + g.supplierName + ' copiado al portapapeles.');
          return;
        }
        const dlBtn = event.target.closest('[data-rep-csv], [data-rep-pdf]');
        if (!dlBtn) return;
        const isPdf = dlBtn.hasAttribute('data-rep-pdf');
        const key = isPdf ? dlBtn.dataset.repPdf : dlBtn.dataset.repCsv;
        const g = groupReplenishment(buildReplenishmentCandidates(), true).find(x => x.key === key);
        if (!g || !g.items.length) return;
        const orig = dlBtn.innerHTML;
        dlBtn.disabled = true;
        try {
          await exportReplenishment({
            format: isPdf ? 'pdf' : 'csv',
            groups: [g],
            clinic: state.clinic,
            filenameSuffix: g.supplierName,
          });
          if (window.showGlobalToast) window.showGlobalToast('Reposición de ' + g.supplierName + ' descargada (' + (isPdf ? 'PDF' : 'CSV') + ').');
        } catch (err) {
          console.error(err);
          alert('No se pudo generar el documento de reposición.');
        } finally {
          dlBtn.innerHTML = orig;
          dlBtn.disabled = false;
        }
      });

      async function runGlobalReplenishmentExport(format) {
        const supFilter = document.getElementById('rep-supplier-filter').value;
        const allGroups = groupReplenishment(buildReplenishmentCandidates(), true);
        const groups = supFilter === 'all' ? allGroups : allGroups.filter(g => g.key === supFilter);
        if (!groups.length) return;
        const btn = document.getElementById(format === 'pdf' ? 'rep-pdf-all-btn' : 'rep-csv-all-btn');
        const orig = btn.innerHTML;
        btn.disabled = true;
        btn.textContent = 'Preparando…';
        try {
          await exportReplenishment({
            format,
            groups,
            clinic: state.clinic,
            filenameSuffix: groups.length === 1 ? groups[0].supplierName : 'Global',
          });
          if (window.showGlobalToast) window.showGlobalToast('Propuesta de reposición descargada (' + format.toUpperCase() + ').');
        } catch (err) {
          console.error(err);
          alert('No se pudo generar la propuesta de reposición.');
        } finally {
          btn.innerHTML = orig;
          btn.disabled = false;
        }
      }
      document.getElementById('rep-csv-all-btn').addEventListener('click', () => runGlobalReplenishmentExport('csv'));
      document.getElementById('rep-pdf-all-btn').addEventListener('click', () => runGlobalReplenishmentExport('pdf'));

      // ================= EVENTOS PRINCIPALES =================
      document.getElementById('stock-search').addEventListener('input', () => { stockPage = 1; renderList(); renderPagination(); renderDetail(); });
      document.getElementById('stock-summary').addEventListener('click', event => {
        const btn = event.target.closest('[data-stock-filter]');
        if (!btn) return;
        stockFilter = stockFilter === btn.dataset.stockFilter ? 'all' : btn.dataset.stockFilter;
        stockPage = 1;
        renderStock();
      });
      document.getElementById('stock-type-filter').addEventListener('click', event => {
        const btn = event.target.closest('[data-stock-type]');
        if (!btn) return;
        stockType = btn.dataset.stockType;
        stockSubtype = '';
        stockPage = 1;
        renderStock();
      });
      document.getElementById('stock-subfilter').addEventListener('change', event => {
        stockSubtype = event.target.value;
        stockPage = 1;
        renderList(); renderPagination(); renderDetail();
      });
      document.getElementById('stock-expiry-filter').addEventListener('click', () => {
        stockExpiryOnly = !stockExpiryOnly;
        stockPage = 1;
        renderStock();
      });
      document.getElementById('stock-list').addEventListener('click', event => {
        const btn = event.target.closest('[data-stock-id]');
        if (!btn) return;
        stockSelectedId = btn.dataset.stockId;
        renderList(); renderDetail();
      });

      renderStock();
    </script>
  </body>
</html>`;
const target = path.join(root, 'screens/stock/Stock.html');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, html, 'utf8');
console.log('Generated: screens/stock/Stock.html', Buffer.byteLength(html), 'bytes');
