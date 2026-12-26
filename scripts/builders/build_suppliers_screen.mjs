import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderHead,
  renderSidebar,
  renderHeader,
  renderCoreRuntimeJs,
} from "./common_v2.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(__dirname, "../../prototype");

function writeScreen(relPath, html) {
  const full = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
  console.log("Generated:", relPath, Buffer.byteLength(html, "utf8"), "bytes");
}

// ============================================================================
// 17. ALMACÉN · PROVEEDORES (380px detail panel · xl:grid compact · multi-etiquetas · gestión de tipos)
// ============================================================================
const proveedoresHtml = `${renderHead("Proveedores")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("proveedores")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div class="space-y-0.5">
                  <div class="flex items-center gap-gutter-sm flex-wrap">
                    <h1 class="font-headline text-headline-lg text-light-on-surface">Proveedores</h1>
                    <span id="sup-summary-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-md font-mono">0 tipos · 0 activos</span>
                  </div>
                  <p class="text-body-sm text-light-outline">Distribuidores, laboratorios y acreedores de la clínica. Alimenta Medicamentos, Productos y la facturación de gastos.</p>
                </div>
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <input id="sup-search-input" type="search" placeholder="Buscar nombre, CIF, contacto o tel..." class="h-9 w-56 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                  <select id="sup-status-filter" aria-label="Filtrar por estado" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface">
                    <option value="active">Solo activos</option>
                    <option value="all">Todos</option>
                    <option value="inactive">Inactivos</option>
                  </select>
                  <button type="button" id="new-supplier-type-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nuevo tipo</span>
                  </button>
                  <button type="button" id="new-supplier-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nuevo proveedor</span>
                  </button>
                </div>
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <!-- Filtros por tipo de proveedor -->
                <div id="sup-type-chips" class="flex flex-wrap items-center gap-1.5 px-gutter-md py-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/40"></div>

                <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.35fr)_172px_134px_124px_74px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                  <span>Proveedor / CIF</span>
                  <span>Categorías</span>
                  <span>Contacto</span>
                  <span>Pago / Fiscal</span>
                  <span class="text-right">Estado</span>
                </div>
                <div id="sup-list" class="divide-y divide-light-outline-variant"></div>
                <div id="sup-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
              </div>
            </section>

            <!-- Panel derecho (380px): Ficha del proveedor + gestión de tipos de proveedor -->
            <aside class="space-y-gutter-lg">
              <div id="supplier-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="font-headline text-title-md text-light-on-surface">Tipos de proveedor</h2>
                  <span id="sup-types-count-badge" class="text-label-sm font-mono text-light-outline">0 tipos</span>
                </div>
                <div id="supplier-types-manage-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden"></div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Nuevo / Editar proveedor (3 pestañas) -->
    <div id="supplier-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="supplier-modal-title" class="w-full max-w-2xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between shrink-0">
          <h2 id="supplier-modal-title" class="font-headline text-headline-md text-light-on-surface truncate">Nuevo proveedor</h2>
          <button type="button" id="close-supplier-modal-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low shrink-0"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>

        <div role="tablist" aria-label="Secciones de la ficha del proveedor" class="px-gutter-xl border-b border-light-outline-variant bg-light-surface-container-low/50 flex items-center gap-gutter-lg overflow-x-auto shrink-0">
          <button type="button" role="tab" id="sp-tab-btn-general" data-sp-tab="general" aria-selected="true" class="sp-tab-btn py-2.5 border-b-2 border-light-primary text-label-lg text-light-primary inline-flex items-center gap-1.5 whitespace-nowrap">
            <span class="material-symbols-outlined text-[17px]">local_shipping</span>
            <span>Identificación y contacto</span>
          </button>
          <button type="button" role="tab" id="sp-tab-btn-address" data-sp-tab="address" aria-selected="false" class="sp-tab-btn py-2.5 border-b-2 border-transparent text-label-lg text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5 whitespace-nowrap">
            <span class="material-symbols-outlined text-[17px]">location_on</span>
            <span>Dirección y notas</span>
          </button>
          <button type="button" role="tab" id="sp-tab-btn-billing" data-sp-tab="billing" aria-selected="false" class="sp-tab-btn py-2.5 border-b-2 border-transparent text-label-lg text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5 whitespace-nowrap">
            <span class="material-symbols-outlined text-[17px]">receipt_long</span>
            <span>Compras y gastos</span>
          </button>
        </div>

        <form id="supplier-form" novalidate class="flex-1 min-h-0 flex flex-col">
          <input type="hidden" id="sp-id" />
          <div class="p-gutter-xl overflow-y-auto flex-1 space-y-gutter-md">
            <!-- Pestaña 1: Identificación y contacto -->
            <div id="sp-panel-general" role="tabpanel" aria-labelledby="sp-tab-btn-general" class="space-y-gutter-md">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label for="sp-name" class="block text-label-md text-light-on-surface mb-1">Nombre comercial <span class="text-status-urgent-fg">*</span></label>
                  <input id="sp-name" type="text" required placeholder="Ej. Distrivet · Covetrus" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
                </div>
                <div>
                  <label for="sp-legal-name" class="block text-label-md text-light-on-surface mb-1">Razón social</label>
                  <input id="sp-legal-name" type="text" placeholder="Ej. Distrivet S.A." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                </div>
                <div class="sm:col-span-2">
                  <label for="sp-cif" class="block text-label-md text-light-on-surface mb-1">CIF / NIF / NIE / VAT <span class="text-status-urgent-fg">*</span></label>
                  <input id="sp-cif" type="text" required placeholder="Ej. A08123457" class="w-full sm:w-1/2 h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                  <p id="sp-cif-error" hidden class="text-label-sm text-status-urgent-fg mt-1"></p>
                  <label for="sp-foreign-id" class="mt-1.5 flex items-start gap-1.5 cursor-pointer">
                    <input id="sp-foreign-id" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                    <span class="text-[11px] leading-[15px] font-normal text-light-outline">Identificación extranjera / VAT intracomunitario (desactivar validación)</span>
                  </label>
                </div>
                <div class="sm:col-span-2">
                  <div class="flex items-center justify-between gap-2 mb-1.5">
                    <span class="text-label-md text-light-on-surface">Categorías / Tipos de proveedor <span class="text-status-urgent-fg">*</span></span>
                    <span class="text-[11px] font-normal text-light-outline">Puedes marcar una o varias etiquetas</span>
                  </div>
                  <div id="sp-types-picker" class="flex flex-wrap gap-1.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50"></div>
                  <p id="sp-types-error" hidden class="text-label-sm text-status-urgent-fg mt-1">Selecciona al menos una categoría para el proveedor.</p>
                </div>
                <div>
                  <label for="sp-contact" class="block text-label-md text-light-on-surface mb-1">Persona de contacto / Comercial</label>
                  <input id="sp-contact" type="text" placeholder="Ej. Marcos Delgado" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                </div>
                <div>
                  <label for="sp-phone" class="block text-label-md text-light-on-surface mb-1">Teléfono principal</label>
                  <input id="sp-phone" type="tel" placeholder="Ej. 935 860 120" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                </div>
                <div>
                  <label for="sp-phone2" class="block text-label-md text-light-on-surface mb-1">Otro teléfono / Comercial</label>
                  <input id="sp-phone2" type="tel" placeholder="Opcional" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                </div>
                <div>
                  <label for="sp-email" class="block text-label-md text-light-on-surface mb-1">Correo general / comercial</label>
                  <input id="sp-email" type="email" placeholder="comercial@proveedor.es" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                </div>
                <div>
                  <label for="sp-orders-email" class="block text-label-md text-light-on-surface mb-1">Correo pedidos / facturación</label>
                  <input id="sp-orders-email" type="email" placeholder="pedidos@proveedor.es" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                </div>
                <div>
                  <label for="sp-website" class="block text-label-md text-light-on-surface mb-1">Web / Portal de pedidos</label>
                  <input id="sp-website" type="url" placeholder="https://..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                </div>
              </div>
            </div>

            <!-- Pestaña 2: Dirección y notas -->
            <div id="sp-panel-address" role="tabpanel" aria-labelledby="sp-tab-btn-address" hidden class="space-y-gutter-md">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div class="sm:col-span-2">
                  <label for="sp-address" class="block text-label-md text-light-on-surface mb-1">Dirección fiscal / almacén</label>
                  <input id="sp-address" type="text" placeholder="Calle, polígono, número, nave..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                </div>
                <div>
                  <label for="sp-cp" class="block text-label-md text-light-on-surface mb-1">Código postal</label>
                  <input id="sp-cp" type="text" placeholder="28009" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                </div>
                <div>
                  <label for="sp-city" class="block text-label-md text-light-on-surface mb-1">Localidad</label>
                  <input id="sp-city" type="text" placeholder="Madrid" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                </div>
                <div>
                  <label for="sp-province" class="block text-label-md text-light-on-surface mb-1">Provincia</label>
                  <input id="sp-province" type="text" placeholder="Madrid" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                </div>
                <div>
                  <label for="sp-country" class="block text-label-md text-light-on-surface mb-1">País</label>
                  <input id="sp-country" type="text" value="España" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                </div>
                <div class="sm:col-span-2">
                  <label for="sp-notes" class="block text-label-md text-light-on-surface mb-1">Notas comerciales y condiciones de entrega</label>
                  <textarea id="sp-notes" rows="3" placeholder="Horarios de corte de pedidos, condiciones de frío, incidencias o acuerdos..." class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>
                </div>
              </div>
            </div>

            <!-- Pestaña 3: Compras y facturación de gastos -->
            <div id="sp-panel-billing" role="tabpanel" aria-labelledby="sp-tab-btn-billing" hidden class="space-y-gutter-md">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label for="sp-pay-method" class="block text-label-md text-light-on-surface mb-1">Forma de pago habitual</label>
                  <select id="sp-pay-method" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                    <option value="Recibo domiciliado (SEPA)">Recibo domiciliado (SEPA)</option>
                    <option value="Transferencia bancaria">Transferencia bancaria</option>
                    <option value="Tarjeta empresa">Tarjeta empresa</option>
                    <option value="Contado / Efectivo">Contado / Efectivo</option>
                  </select>
                </div>
                <div>
                  <label for="sp-pay-terms" class="block text-label-md text-light-on-surface mb-1">Vencimiento / Plazo</label>
                  <select id="sp-pay-terms" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                    <option value="Al contado">Al contado</option>
                    <option value="30 días fecha factura">30 días fecha factura</option>
                    <option value="60 días fecha factura">60 días fecha factura</option>
                    <option value="Fin de mes">Fin de mes</option>
                  </select>
                </div>
                <div class="sm:col-span-2">
                  <label for="sp-iban" class="block text-label-md text-light-on-surface mb-1">IBAN de pago / domiciliación</label>
                  <input id="sp-iban" type="text" placeholder="ES00 0000 0000 0000 0000 0000" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                </div>
                <div>
                  <label for="sp-min-order" class="block text-label-md text-light-on-surface mb-1">Pedido mínimo sin portes (€)</label>
                  <input id="sp-min-order" type="number" step="0.01" min="0" placeholder="0.00" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                </div>
                <div>
                  <label for="sp-delivery" class="block text-label-md text-light-on-surface mb-1">Plazo de entrega / frecuencia</label>
                  <input id="sp-delivery" type="text" placeholder="Ej. 24 h (corte 17:30), cuota mensual..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                </div>
              </div>

              <div class="space-y-gutter-xs pt-gutter-xs border-t border-light-outline-variant">
                <div class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center justify-between gap-gutter-sm">
                  <label for="sp-apply-irpf" class="flex items-start gap-2.5 cursor-pointer flex-1 min-w-[220px]">
                    <input id="sp-apply-irpf" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                    <span>
                      <span class="block text-body-sm font-medium text-light-on-surface">Aplicar retención IRPF en facturas de gasto</span>
                      <span class="block text-[11px] leading-[15px] font-normal text-light-outline">Habitual en asesorías, alquileres de local o especialistas colaboradores.</span>
                    </span>
                  </label>
                  <div id="sp-irpf-rate-wrap" hidden class="w-28 shrink-0">
                    <select id="sp-irpf-rate" aria-label="Porcentaje IRPF" class="w-full h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm">
                      <option value="15">15 %</option>
                      <option value="19">19 %</option>
                      <option value="7">7 %</option>
                    </select>
                  </div>
                </div>
                <label for="sp-active" class="flex items-start gap-2.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
                  <input id="sp-active" type="checkbox" checked class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                  <span>
                    <span class="block text-body-sm font-medium text-light-on-surface">Proveedor activo</span>
                    <span class="block text-[11px] leading-[15px] font-normal text-light-outline">Si se desactiva, deja de ofrecerse en nuevos registros de medicamentos, productos o gastos conservando su histórico.</span>
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/40 flex flex-wrap items-center justify-between gap-gutter-sm shrink-0">
            <span id="sp-form-feedback" class="text-label-sm text-status-urgent-fg truncate"></span>
            <div class="flex items-center gap-gutter-sm ml-auto shrink-0">
              <button type="button" id="cancel-supplier-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
              <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar proveedor</button>
            </div>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Nuevo / Editar tipo de proveedor -->
    <div id="supplier-type-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="supplier-type-modal-title" class="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="supplier-type-modal-title" class="font-headline text-headline-md text-light-on-surface">Nuevo tipo de proveedor</h2>
          <button type="button" id="close-supplier-type-modal-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="supplier-type-form" class="p-gutter-xl space-y-gutter-md">
          <input type="hidden" id="suptm-id" />
          <div>
            <label for="suptm-name" class="block text-label-md text-light-on-surface mb-1">Nombre del tipo / categoría <span class="text-status-urgent-fg">*</span></label>
            <input id="suptm-name" type="text" required placeholder="Ej. Equipamiento y aparataje, Residuos biosanitarios..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
          </div>
          <p id="suptm-error" hidden class="text-label-sm text-status-urgent-fg"></p>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-supplier-type-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar tipo</button>
          </div>
        </form>
      </div>
    </div>

    <script>
${renderCoreRuntimeJs()}
      initShell();

      const PAGE_SIZE = 8;
      let activeTypeFilter = 'all';
      let currentPage = 1;
      const paramSupId = urlParams.get('supplierId');
      let selectedSupId = (paramSupId && (state.suppliers || []).some(s => s.id === paramSupId))
        ? paramSupId
        : (state.suppliers && state.suppliers[0] ? state.suppliers[0].id : null);

      function supplierTypeShort(type) {
        const map = {
          'Medicamentos / Distribuidor': 'Medicamentos',
          'Alimentación y tienda': 'Alimentación',
          'Material clínico y fungibles': 'Material clínico',
          'Laboratorio externo': 'Laboratorio',
          'Servicios y mensajería': 'Servicios',
          'Gastos generales y suministros': 'Gastos / Sumin.',
        };
        return map[type] || type;
      }

      function supplierTypeBadgeClass(type) {
        switch (type) {
          case 'Medicamentos / Distribuidor': return 'bg-light-secondary-container text-light-on-secondary-container';
          case 'Alimentación y tienda': return 'bg-status-confirmed-bg text-status-confirmed-fg';
          case 'Material clínico y fungibles': return 'bg-status-consulting-bg text-status-consulting-fg';
          case 'Laboratorio externo': return 'bg-status-consulting-bg text-status-consulting-fg';
          case 'Servicios y mensajería': return 'bg-status-waiting-bg text-status-waiting-fg';
          default: return 'bg-light-surface-container text-light-on-surface-variant';
        }
      }

      function shortPaymentMethod(m) {
        if (!m) return '—';
        if (m.includes('SEPA')) return 'SEPA';
        if (m.includes('Transferencia')) return 'Transferencia';
        if (m.includes('Tarjeta')) return 'Tarjeta';
        if (m.includes('Efectivo')) return 'Efectivo';
        return m;
      }

      function countSuppliersForType(typeName) {
        return (state.suppliers || []).filter(s => getSupplierTags(s).includes(typeName)).length;
      }

      function getSupplierLinks(supId) {
        const meds = (state.medications || []).filter(m => m.supplierId === supId);
        const prods = (state.products || []).filter(p => p.supplierId === supId);
        const lowAlerts = meds.filter(m => (Number(m.stock) || 0) <= (Number(m.minStock) || 0)).length
          + prods.filter(p => (Number(p.stock) || 0) <= (Number(p.minStock) || 0)).length;
        return { meds, prods, lowAlerts, totalRefs: meds.length + prods.length };
      }

      function renderTypeChips() {
        const stFilter = document.getElementById('sup-status-filter').value;
        const base = (state.suppliers || []).filter(s => stFilter === 'all' ? true : (stFilter === 'active' ? s.active !== false : s.active === false));
        const catalog = getSupplierTypesCatalog();
        const chips = [{ key: 'all', label: 'Todos' }, ...catalog.map(t => ({ key: t.name, label: supplierTypeShort(t.name), full: t.name }))];
        const bar = document.getElementById('sup-type-chips');
        bar.innerHTML = chips.map(ch => {
          const cnt = ch.key === 'all' ? base.length : base.filter(s => getSupplierTags(s).includes(ch.key)).length;
          const on = activeTypeFilter === ch.key;
          return \`<button type="button" data-suptype="\${escHtml(ch.key)}" title="\${escHtml(ch.full || ch.label)}" class="sup-type-btn h-7 px-2.5 rounded-sm border text-label-sm inline-flex items-center gap-1 transition-colors \${on ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container' : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary/50'}">
            <span>\${escHtml(ch.label)}</span>
            <span class="font-mono text-[11px] opacity-80">\${cnt}</span>
          </button>\`;
        }).join('');
        bar.querySelectorAll('.sup-type-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            activeTypeFilter = btn.dataset.suptype;
            currentPage = 1;
            renderAll();
          });
        });
      }

      function getFilteredSuppliers() {
        const q = document.getElementById('sup-search-input').value.trim().toLowerCase();
        const stFilter = document.getElementById('sup-status-filter').value;
        return (state.suppliers || []).filter(s => {
          if (stFilter === 'active' && s.active === false) return false;
          if (stFilter === 'inactive' && s.active !== false) return false;
          const tags = getSupplierTags(s);
          if (activeTypeFilter !== 'all' && !tags.includes(activeTypeFilter)) return false;
          if (!q) return true;
          return [s.name, s.legalName, s.cif, tags.join(' '), s.contactName, s.phone, s.email, s.city]
            .some(v => String(v || '').toLowerCase().includes(q));
        });
      }

      function renderSupplierList() {
        const all = state.suppliers || [];
        const typesCount = getSupplierTypesCatalog().length;
        const actCount = all.filter(s => s.active !== false).length;
        const inactCount = all.length - actCount;
        document.getElementById('sup-summary-count').textContent = typesCount + (typesCount === 1 ? ' tipo' : ' tipos') + ' · ' + actCount + (actCount === 1 ? ' activo' : ' activos') + (inactCount ? ' · ' + inactCount + (inactCount === 1 ? ' inactivo' : ' inactivos') : '');

        const filtered = getFilteredSuppliers();
        const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;
        const slice = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

        if (filtered.length && !filtered.some(s => s.id === selectedSupId)) {
          selectedSupId = slice[0]?.id || filtered[0].id;
        }

        const listEl = document.getElementById('sup-list');
        if (!slice.length) {
          listEl.innerHTML = '<div class="p-gutter-xl text-center text-body-sm text-light-outline">No hay proveedores que coincidan con este filtro.</div>';
        } else {
          listEl.innerHTML = slice.map(s => {
            const sel = s.id === selectedSupId;
            const isActive = s.active !== false;
            const links = getSupplierLinks(s.id);
            const tags = getSupplierTags(s);
            const visibleTags = tags.slice(0, 2);
            const extraCount = tags.length - visibleTags.length;
            return \`<button type="button" data-sup-id="\${escHtml(s.id)}" class="sup-row-btn w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.35fr)_172px_134px_124px_74px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low/60'} \${isActive ? '' : 'opacity-65'}">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 min-w-0">
                  <p class="text-body-md font-medium text-light-on-surface truncate">\${escHtml(s.name)}</p>
                  \${links.lowAlerts > 0 ? '<span class="px-1.5 py-0.5 rounded-sm bg-status-waiting-bg text-status-waiting-fg text-[10px] font-semibold shrink-0" title="Artículos de este proveedor en stock bajo o agotado">' + links.lowAlerts + ' alerta' + (links.lowAlerts > 1 ? 's' : '') + '</span>' : ''}
                </div>
                <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(s.cif || '—')}\${s.legalName ? ' · ' + escHtml(s.legalName) : ''}</p>
              </div>
              <div class="flex flex-wrap items-center gap-1 min-w-0">
                \${visibleTags.map(t => \`<span title="\${escHtml(t)}" class="inline-flex px-1.5 py-0.5 rounded-sm text-[11px] font-medium truncate max-w-full \${supplierTypeBadgeClass(t)}">\${escHtml(supplierTypeShort(t))}</span>\`).join('')}
                \${extraCount > 0 ? \`<span title="\${escHtml(tags.slice(2).join(', '))}" class="inline-flex px-1.5 py-0.5 rounded-sm text-[10px] font-mono bg-light-surface-container text-light-outline">+\${extraCount}</span>\` : ''}
              </div>
              <div class="min-w-0">
                <p class="text-body-sm text-light-on-surface truncate">\${escHtml(s.contactName || '—')}</p>
                <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(s.phone || '—')}</p>
              </div>
              <div class="min-w-0">
                <p class="text-label-md text-light-on-surface-variant truncate">\${escHtml(s.paymentTerms || 'Al contado')}</p>
                <p class="text-[11px] font-mono text-light-outline truncate">\${escHtml(shortPaymentMethod(s.paymentMethod))}\${s.applyIrpf ? ' · IRPF ' + Number(s.irpfRate || 15) + '%' : ''}</p>
              </div>
              <div class="xl:text-right">
                <span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-semibold \${isActive ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${isActive ? 'Activo' : 'Inactivo'}</span>
              </div>
            </button>\`;
          }).join('');

          listEl.querySelectorAll('.sup-row-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              selectedSupId = btn.dataset.supId;
              renderAll();
            });
          });
        }

        const pagEl = document.getElementById('sup-pagination');
        const start = filtered.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
        const end = Math.min(filtered.length, currentPage * PAGE_SIZE);
        pagEl.innerHTML = \`
          <span>Mostrando \${start}–\${end} de \${filtered.length} proveedores</span>
          <div class="flex items-center gap-1.5">
            <button type="button" id="sup-prev-page" \${currentPage <= 1 ? 'disabled' : ''} class="h-7 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm disabled:opacity-40 hover:bg-light-surface-container-low">Anterior</button>
            <span class="font-mono text-label-sm px-1">\${currentPage} / \${totalPages}</span>
            <button type="button" id="sup-next-page" \${currentPage >= totalPages ? 'disabled' : ''} class="h-7 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-sm disabled:opacity-40 hover:bg-light-surface-container-low">Siguiente</button>
          </div>
        \`;
        document.getElementById('sup-prev-page')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderSupplierList(); } });
        document.getElementById('sup-next-page')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; renderSupplierList(); } });
      }

      function renderDetailPanel() {
        const panel = document.getElementById('supplier-detail-panel');
        const sup = (state.suppliers || []).find(s => s.id === selectedSupId) || (state.suppliers || [])[0];
        if (!sup) {
          panel.innerHTML = '<p class="text-body-sm text-light-outline">Añade el primer proveedor para comenzar.</p>';
          return;
        }
        const isActive = sup.active !== false;
        const links = getSupplierLinks(sup.id);
        const tags = getSupplierTags(sup);
        const fullAddr = formatClientAddress(sup);
        const sampleRefs = [
          ...links.meds.slice(0, 2).map(m => ({ label: m.name, kind: 'Medicamento', href: '../medicamentos/Medicamentos.html', low: (Number(m.stock) || 0) <= (Number(m.minStock) || 0) })),
          ...links.prods.slice(0, 2).map(p => ({ label: p.name, kind: 'Producto', href: '../productos/Productos.html', low: (Number(p.stock) || 0) <= (Number(p.minStock) || 0) })),
        ].slice(0, 3);

        panel.innerHTML = \`
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-1">
              \${tags.map(t => \`<span class="px-2 py-0.5 rounded-sm text-[11px] font-medium \${supplierTypeBadgeClass(t)}">\${escHtml(t)}</span>\`).join('')}
              <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${isActive ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${isActive ? 'Activo' : 'Inactivo'}</span>
              \${sup.applyIrpf ? '<span class="px-2 py-0.5 rounded-sm text-[11px] font-medium bg-status-waiting-bg text-status-waiting-fg">IRPF ' + Number(sup.irpfRate || 15) + '%</span>' : ''}
            </div>
            <h2 class="font-headline text-headline-md text-light-on-surface">\${escHtml(sup.name)}</h2>
            <p class="text-label-md font-mono text-light-outline">\${escHtml(sup.cif || '—')}\${sup.legalName ? ' · ' + escHtml(sup.legalName) : ''}</p>
          </div>

          <div class="grid grid-cols-3 gap-gutter-xs border-y border-light-outline-variant py-gutter-sm text-center">
            <div class="p-gutter-xs rounded bg-light-surface-container-low">
              <p class="font-mono text-title-md text-light-on-surface">\${links.meds.length}</p>
              <p class="text-[11px] font-normal text-light-outline">Medicam.</p>
            </div>
            <div class="p-gutter-xs rounded bg-light-surface-container-low">
              <p class="font-mono text-title-md text-light-on-surface">\${links.prods.length}</p>
              <p class="text-[11px] font-normal text-light-outline">Productos</p>
            </div>
            <div class="p-gutter-xs rounded \${links.lowAlerts > 0 ? 'bg-status-waiting-bg/70' : 'bg-light-surface-container-low'}">
              <p class="font-mono text-title-md \${links.lowAlerts > 0 ? 'text-status-waiting-fg' : 'text-light-on-surface'}">\${links.lowAlerts}</p>
              <p class="text-[11px] font-normal \${links.lowAlerts > 0 ? 'text-status-waiting-fg' : 'text-light-outline'}">Alertas stock</p>
            </div>
          </div>

          <div class="space-y-1 text-body-sm">
            <p class="text-label-sm uppercase tracking-wide text-light-outline">Contacto y pedidos</p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Comercial:</span><span class="text-light-on-surface text-right">\${escHtml(sup.contactName || '—')}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Teléfono:</span><span class="font-mono text-light-on-surface">\${escHtml([sup.phone, sup.phone2].filter(Boolean).join(' · ') || '—')}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Pedidos / Fact.:</span><span class="text-light-on-surface truncate">\${escHtml(sup.ordersEmail || sup.email || '—')}</span></p>
            \${fullAddr ? '<p class="text-label-sm text-light-on-surface-variant pt-0.5">' + escHtml(fullAddr) + '</p>' : ''}
          </div>

          <div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm">
            <p class="text-label-sm uppercase tracking-wide text-light-outline">Condiciones y facturación de gastos</p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Pago:</span><span class="text-light-on-surface">\${escHtml(sup.paymentMethod || '—')}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Vencimiento:</span><span class="text-light-on-surface">\${escHtml(sup.paymentTerms || 'Al contado')}</span></p>
            \${sup.applyIrpf ? '<p class="flex justify-between gap-2"><span class="text-light-outline">Retención IRPF:</span><span class="font-mono text-status-waiting-fg font-semibold">' + Number(sup.irpfRate || 15) + '%</span></p>' : ''}
            \${sup.minOrder > 0 ? '<p class="flex justify-between gap-2"><span class="text-light-outline">Pedido mínimo:</span><span class="font-mono text-light-on-surface">' + fmtEuro(sup.minOrder) + '</span></p>' : ''}
            \${sup.deliveryDays ? '<p class="flex justify-between gap-2"><span class="text-light-outline">Entrega / Freq.:</span><span class="text-light-on-surface">' + escHtml(sup.deliveryDays) + '</span></p>' : ''}
            \${sup.iban ? '<p class="text-[11px] font-mono text-light-outline pt-0.5 truncate" title="' + escHtml(sup.iban) + '">IBAN: ' + escHtml(sup.iban) + '</p>' : ''}
          </div>

          \${sampleRefs.length ? \`<div class="space-y-1">
            <p class="text-label-sm uppercase tracking-wide text-light-outline">Referencias vinculadas (\${links.totalRefs})</p>
            <div class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden">
              \${sampleRefs.map(r => \`<a href="\${r.href}" target="_blank" rel="noopener noreferrer" class="px-gutter-sm py-1.5 flex items-center justify-between gap-2 text-label-md hover:bg-light-surface-container-low">
                <span class="truncate text-light-on-surface">\${escHtml(r.label)}</span>
                <span class="text-[11px] shrink-0 \${r.low ? 'text-status-waiting-fg font-semibold' : 'text-light-outline'}">\${escHtml(r.kind)}\${r.low ? ' · bajo' : ''}</span>
              </a>\`).join('')}
            </div>
          </div>\` : ''}

          \${sup.notes ? \`<div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface-variant">
            <p class="text-label-sm text-light-outline mb-0.5">Notas</p>
            <p>\${escHtml(sup.notes)}</p>
          </div>\` : ''}

          <div class="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-xs">
            <button type="button" id="rp-edit-sup-btn" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">edit</span>
              <span>Editar proveedor</span>
            </button>
            <div class="grid grid-cols-2 gap-gutter-xs">
              <button type="button" id="rp-toggle-sup-btn" class="h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">\${isActive ? 'visibility_off' : 'visibility'}</span>
                <span>\${isActive ? 'Desactivar' : 'Activar'}</span>
              </button>
              <button type="button" id="rp-del-sup-btn" \${links.totalRefs > 0 ? 'disabled title="Tiene medicamentos o productos vinculados; usa Desactivar para conservar el histórico"' : ''} class="h-8 rounded border border-light-outline-variant text-label-md \${links.totalRefs > 0 ? 'text-light-outline opacity-45 cursor-not-allowed' : 'text-status-cancelled-fg hover:bg-status-cancelled-bg/50'} inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">delete</span>
                <span>Eliminar</span>
              </button>
            </div>
          </div>
        \`;

        document.getElementById('rp-edit-sup-btn')?.addEventListener('click', () => openSupplierModal(sup));
        document.getElementById('rp-toggle-sup-btn')?.addEventListener('click', () => {
          sup.active = sup.active === false;
          saveState(state);
          renderAll();
          if (window.showGlobalToast) window.showGlobalToast(sup.active ? ('Proveedor «' + sup.name + '» activado.') : ('Proveedor «' + sup.name + '» desactivado.'));
        });
        document.getElementById('rp-del-sup-btn')?.addEventListener('click', () => {
          if (links.totalRefs > 0) return;
          if (!confirm('¿Eliminar definitivamente al proveedor «' + sup.name + '»?')) return;
          state.suppliers = (state.suppliers || []).filter(x => x.id !== sup.id);
          selectedSupId = state.suppliers[0]?.id || null;
          saveState(state);
          renderAll();
          if (window.showGlobalToast) window.showGlobalToast('Proveedor eliminado.');
        });
      }

      function renderSupplierTypesManageList() {
        const catalog = getSupplierTypesCatalog();
        document.getElementById('sup-types-count-badge').textContent = catalog.length + (catalog.length === 1 ? ' tipo' : ' tipos');
        const el = document.getElementById('supplier-types-manage-list');
        el.innerHTML = catalog.map(t => {
          const cnt = countSuppliersForType(t.name);
          return \`<div class="px-gutter-md py-2 flex items-center justify-between gap-2 text-body-sm bg-light-surface-container-lowest">
            <div class="min-w-0">
              <p class="font-medium text-light-on-surface truncate">\${escHtml(t.name)}</p>
              <p class="text-label-sm text-light-outline">\${cnt} \${cnt === 1 ? 'proveedor' : 'proveedores'}</p>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-edit-supt="\${escHtml(t.id)}" aria-label="Editar tipo de proveedor" title="Editar tipo" class="supt-edit-btn w-7 h-7 rounded border border-light-outline-variant hover:bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
                <span class="material-symbols-outlined text-[15px]">edit</span>
              </button>
              <button type="button" data-del-supt="\${escHtml(t.id)}" \${cnt > 0 ? 'disabled title="Tiene proveedores asociados"' : 'title="Eliminar tipo"'} aria-label="Eliminar tipo de proveedor" class="supt-del-btn w-7 h-7 rounded border border-light-outline-variant hover:bg-status-cancelled-bg text-status-cancelled-fg disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center">
                <span class="material-symbols-outlined text-[15px]">delete</span>
              </button>
            </div>
          </div>\`;
        }).join('');

        el.querySelectorAll('.supt-edit-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const t = getSupplierTypesCatalog().find(x => x.id === btn.dataset.editSupt);
            if (t) openSupplierTypeModal(t);
          });
        });
        el.querySelectorAll('.supt-del-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const t = getSupplierTypesCatalog().find(x => x.id === btn.dataset.delSupt);
            if (!t || countSuppliersForType(t.name) > 0) return;
            state.supplierTypes = getSupplierTypesCatalog().filter(x => x.id !== t.id);
            if (activeTypeFilter === t.name) activeTypeFilter = 'all';
            saveState(state);
            renderAll();
            if (window.showGlobalToast) window.showGlobalToast('Tipo de proveedor eliminado: ' + t.name + '.');
          });
        });
      }

      // Modal 3 pestañas: Nuevo / Editar proveedor
      const supModal = document.getElementById('supplier-modal');
      const spTypesPicker = document.getElementById('sp-types-picker');
      const spTypesErr = document.getElementById('sp-types-error');
      const spCifInp = document.getElementById('sp-cif');
      const spCifErr = document.getElementById('sp-cif-error');
      const spForeignCb = document.getElementById('sp-foreign-id');
      const spApplyIrpfCb = document.getElementById('sp-apply-irpf');
      const spIrpfWrap = document.getElementById('sp-irpf-rate-wrap');
      const spFeedback = document.getElementById('sp-form-feedback');

      function renderTypesPicker(selectedList) {
        const selectedSet = new Set(selectedList || []);
        const catalog = getSupplierTypesCatalog();
        const names = catalog.map(t => t.name);
        selectedSet.forEach(n => { if (n && !names.includes(n)) names.push(n); });
        spTypesPicker.innerHTML = names.map((name, idx) => {
          const checked = selectedSet.has(name);
          const id = 'sp-tag-' + idx;
          return \`<label for="\${id}" class="sp-tag-label inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-label-md cursor-pointer transition-colors \${checked ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container' : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary/50'}">
            <input id="\${id}" type="checkbox" value="\${escHtml(name)}" \${checked ? 'checked' : ''} class="sp-tag-cb rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
            <span>\${escHtml(name)}</span>
          </label>\`;
        }).join('');
        spTypesPicker.querySelectorAll('.sp-tag-cb').forEach(cb => {
          cb.addEventListener('change', () => {
            const lbl = cb.closest('.sp-tag-label');
            if (lbl) {
              lbl.className = 'sp-tag-label inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-label-md cursor-pointer transition-colors '
                + (cb.checked ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container' : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary/50');
            }
            if (getSelectedPickerTypes().length > 0) spTypesErr.hidden = true;
          });
        });
      }

      function getSelectedPickerTypes() {
        return [...spTypesPicker.querySelectorAll('.sp-tag-cb:checked')].map(cb => cb.value);
      }

      const SP_TABS = ['general', 'address', 'billing'];
      function setSupplierModalTab(tabKey) {
        const key = SP_TABS.includes(tabKey) ? tabKey : 'general';
        SP_TABS.forEach(k => {
          const btn = document.getElementById('sp-tab-btn-' + k);
          const panel = document.getElementById('sp-panel-' + k);
          const on = k === key;
          if (btn) {
            btn.setAttribute('aria-selected', on ? 'true' : 'false');
            btn.className = 'sp-tab-btn py-2.5 border-b-2 text-label-lg inline-flex items-center gap-1.5 whitespace-nowrap '
              + (on ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface');
          }
          if (panel) panel.hidden = !on;
        });
      }
      supModal.querySelectorAll('.sp-tab-btn').forEach(b => b.addEventListener('click', () => setSupplierModalTab(b.dataset.spTab)));

      function syncIrpfUi() {
        spIrpfWrap.hidden = !spApplyIrpfCb.checked;
      }
      spApplyIrpfCb.addEventListener('change', syncIrpfUi);

      function checkSupplierCif() {
        const val = spCifInp.value.trim();
        if (!val) {
          spCifInp.setAttribute('aria-invalid', 'true');
          spCifErr.textContent = 'Introduce el CIF, NIF, NIE o VAT del proveedor.';
          spCifErr.hidden = false;
          return false;
        }
        if (spForeignCb.checked) {
          spCifInp.setAttribute('aria-invalid', 'false');
          spCifErr.hidden = true;
          return true;
        }
        const res = validateSpanishTaxId(val);
        if (!res.valid) {
          spCifInp.setAttribute('aria-invalid', 'true');
          spCifErr.textContent = res.message;
          spCifErr.hidden = false;
          return false;
        }
        spCifInp.setAttribute('aria-invalid', 'false');
        spCifErr.hidden = true;
        return true;
      }
      spCifInp.addEventListener('input', () => { if (spCifInp.getAttribute('aria-invalid') === 'true') checkSupplierCif(); });
      spForeignCb.addEventListener('change', () => { if (spCifInp.value.trim()) checkSupplierCif(); });

      function openSupplierModal(existing) {
        const s = existing || null;
        spFeedback.textContent = '';
        spCifErr.hidden = true;
        spTypesErr.hidden = true;
        document.getElementById('supplier-form').querySelectorAll('[aria-invalid="true"]').forEach(el => el.setAttribute('aria-invalid', 'false'));
        document.getElementById('supplier-modal-title').textContent = s ? ('Editar proveedor · ' + s.name) : 'Nuevo proveedor';
        document.getElementById('sp-id').value = s ? s.id : '';
        document.getElementById('sp-name').value = s ? (s.name || '') : '';
        document.getElementById('sp-legal-name').value = s ? (s.legalName || '') : '';
        spCifInp.value = s ? (s.cif || '') : '';
        spForeignCb.checked = s ? !!s.foreignId : false;
        const catalog = getSupplierTypesCatalog();
        const initTags = s
          ? getSupplierTags(s)
          : (activeTypeFilter !== 'all' ? [activeTypeFilter] : [catalog[0]?.name || 'Medicamentos / Distribuidor']);
        renderTypesPicker(initTags);
        document.getElementById('sp-contact').value = s ? (s.contactName || '') : '';
        document.getElementById('sp-phone').value = s ? (s.phone || '') : '';
        document.getElementById('sp-phone2').value = s ? (s.phone2 || '') : '';
        document.getElementById('sp-email').value = s ? (s.email || '') : '';
        document.getElementById('sp-orders-email').value = s ? (s.ordersEmail || '') : '';
        document.getElementById('sp-website').value = s ? (s.website || '') : '';
        document.getElementById('sp-address').value = s ? (s.address || '') : '';
        document.getElementById('sp-cp').value = s ? (s.postalCode || '') : '';
        document.getElementById('sp-city').value = s ? (s.city || '') : '';
        document.getElementById('sp-province').value = s ? (s.province || '') : '';
        document.getElementById('sp-country').value = s ? (s.country || 'España') : 'España';
        document.getElementById('sp-notes').value = s ? (s.notes || '') : '';
        document.getElementById('sp-pay-method').value = s ? (s.paymentMethod || 'Recibo domiciliado (SEPA)') : 'Recibo domiciliado (SEPA)';
        document.getElementById('sp-pay-terms').value = s ? (s.paymentTerms || '30 días fecha factura') : '30 días fecha factura';
        document.getElementById('sp-iban').value = s ? (s.iban || '') : '';
        document.getElementById('sp-min-order').value = (s && s.minOrder > 0) ? Number(s.minOrder).toFixed(2) : '';
        document.getElementById('sp-delivery').value = s ? (s.deliveryDays || '') : '';
        spApplyIrpfCb.checked = s ? !!s.applyIrpf : false;
        const supIrpfSel = document.getElementById('sp-irpf-rate');
        const supIrpfVal = s && s.irpfRate ? Number(s.irpfRate) : 15;
        supIrpfSel.innerHTML = renderIrpfOptionsHtml(supIrpfVal, { scope: 'purchases', includeZero: false, short: false });
        supIrpfSel.value = String(supIrpfVal);
        document.getElementById('sp-active').checked = s ? (s.active !== false) : true;
        syncIrpfUi();
        setSupplierModalTab('general');
        supModal.hidden = false;
        setTimeout(() => document.getElementById('sp-name').focus(), 20);
      }

      const closeSupModal = () => { supModal.hidden = true; };
      document.getElementById('new-supplier-btn').addEventListener('click', () => openSupplierModal(null));
      document.getElementById('close-supplier-modal-btn').addEventListener('click', closeSupModal);
      document.getElementById('cancel-supplier-modal-btn').addEventListener('click', closeSupModal);

      document.getElementById('supplier-form').addEventListener('submit', (e) => {
        e.preventDefault();
        spFeedback.textContent = '';
        const nameInp = document.getElementById('sp-name');
        const name = nameInp.value.trim();
        if (!name) {
          setSupplierModalTab('general');
          nameInp.setAttribute('aria-invalid', 'true');
          spFeedback.textContent = 'Indica el nombre comercial del proveedor.';
          nameInp.focus();
          return;
        }
        nameInp.setAttribute('aria-invalid', 'false');
        if (!checkSupplierCif()) {
          setSupplierModalTab('general');
          spFeedback.textContent = 'Revisa la identificación fiscal del proveedor.';
          spCifInp.focus();
          return;
        }
        const selectedTypes = getSelectedPickerTypes();
        if (!selectedTypes.length) {
          setSupplierModalTab('general');
          spTypesErr.hidden = false;
          spFeedback.textContent = 'Selecciona al menos una categoría para el proveedor.';
          return;
        }
        spTypesErr.hidden = true;

        const id = document.getElementById('sp-id').value;
        const cifClean = spCifInp.value.trim().toUpperCase();
        const payload = {
          name,
          legalName: document.getElementById('sp-legal-name').value.trim(),
          cif: cifClean,
          foreignId: spForeignCb.checked,
          types: selectedTypes,
          contactName: document.getElementById('sp-contact').value.trim(),
          phone: document.getElementById('sp-phone').value.trim(),
          phone2: document.getElementById('sp-phone2').value.trim(),
          email: document.getElementById('sp-email').value.trim(),
          ordersEmail: document.getElementById('sp-orders-email').value.trim(),
          website: document.getElementById('sp-website').value.trim(),
          address: document.getElementById('sp-address').value.trim(),
          postalCode: document.getElementById('sp-cp').value.trim(),
          city: document.getElementById('sp-city').value.trim(),
          province: document.getElementById('sp-province').value.trim(),
          country: document.getElementById('sp-country').value.trim() || 'España',
          notes: document.getElementById('sp-notes').value.trim(),
          paymentMethod: document.getElementById('sp-pay-method').value,
          paymentTerms: document.getElementById('sp-pay-terms').value,
          iban: document.getElementById('sp-iban').value.trim().toUpperCase(),
          minOrder: Math.max(0, parseFloat(document.getElementById('sp-min-order').value) || 0),
          deliveryDays: document.getElementById('sp-delivery').value.trim(),
          applyIrpf: spApplyIrpfCb.checked,
          irpfRate: spApplyIrpfCb.checked ? (Number(document.getElementById('sp-irpf-rate').value) || 15) : 0,
          active: document.getElementById('sp-active').checked,
        };

        state.suppliers = state.suppliers || [];
        if (id) {
          const ex = state.suppliers.find(x => x.id === id);
          if (ex) {
            delete ex.type;
            delete ex.defaultIva;
            Object.assign(ex, payload);
            selectedSupId = ex.id;
          }
        } else {
          const created = { id: 'sup-' + Date.now(), ...payload };
          state.suppliers.unshift(created);
          selectedSupId = created.id;
          currentPage = 1;
        }
        saveState(state);
        closeSupModal();
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast(id ? ('Proveedor «' + name + '» actualizado.') : ('Proveedor «' + name + '» añadido.'));
      });

      // Modal Nuevo / Editar tipo de proveedor
      const stModal = document.getElementById('supplier-type-modal');
      const suptmNameInp = document.getElementById('suptm-name');
      const suptmErr = document.getElementById('suptm-error');

      function openSupplierTypeModal(existingType) {
        const t = existingType || null;
        suptmErr.hidden = true;
        suptmErr.textContent = '';
        document.getElementById('supplier-type-modal-title').textContent = t ? ('Editar tipo · ' + t.name) : 'Nuevo tipo de proveedor';
        document.getElementById('suptm-id').value = t ? t.id : '';
        suptmNameInp.value = t ? t.name : '';
        stModal.hidden = false;
        setTimeout(() => suptmNameInp.focus(), 20);
      }

      const closeStModal = () => { stModal.hidden = true; };
      document.getElementById('new-supplier-type-btn').addEventListener('click', () => openSupplierTypeModal(null));
      document.getElementById('close-supplier-type-modal-btn').addEventListener('click', closeStModal);
      document.getElementById('cancel-supplier-type-modal-btn').addEventListener('click', closeStModal);

      document.getElementById('supplier-type-form').addEventListener('submit', (e) => {
        e.preventDefault();
        suptmErr.hidden = true;
        const id = document.getElementById('suptm-id').value;
        const name = suptmNameInp.value.trim();
        if (!name) {
          suptmErr.textContent = 'Indica un nombre para el tipo de proveedor.';
          suptmErr.hidden = false;
          return;
        }
        state.supplierTypes = getSupplierTypesCatalog();
        const dup = state.supplierTypes.some(x => x.id !== id && x.name.trim().toLowerCase() === name.toLowerCase());
        if (dup) {
          suptmErr.textContent = 'Ya existe un tipo de proveedor con ese nombre.';
          suptmErr.hidden = false;
          return;
        }
        if (id) {
          const ex = state.supplierTypes.find(x => x.id === id);
          if (ex) {
            const oldName = ex.name;
            ex.name = name;
            (state.suppliers || []).forEach(s => {
              const tags = getSupplierTags(s);
              if (tags.includes(oldName)) {
                s.types = [...new Set(tags.map(tg => tg === oldName ? name : tg))];
              }
            });
            if (activeTypeFilter === oldName) activeTypeFilter = name;
          }
        } else {
          state.supplierTypes.push({ id: 'supt-' + Date.now(), name });
          activeTypeFilter = name;
          currentPage = 1;
        }
        saveState(state);
        closeStModal();
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast(id ? ('Tipo de proveedor actualizado: ' + name + '.') : ('Tipo de proveedor añadido: ' + name + '.'));
      });

      document.getElementById('sup-search-input').addEventListener('input', () => { currentPage = 1; renderSupplierList(); });
      document.getElementById('sup-status-filter').addEventListener('change', () => { currentPage = 1; renderAll(); });

      function renderAll() {
        renderTypeChips();
        renderSupplierList();
        renderDetailPanel();
        renderSupplierTypesManageList();
      }

      renderAll();
    </script>
  </body>
</html>`;

writeScreen("screens/proveedores/Proveedores.html", proveedoresHtml);
