import { typeRuntime } from './visit_types.mjs';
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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(__dirname, "../../prototype");

function writeScreen(relPath, html) {
  const full = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
  console.log("Generated:", relPath, Buffer.byteLength(html, "utf8"), "bytes");
}

// ============================================================================
// 18. CONFIGURACIÓN · CLÍNICA (4 pestañas: Datos fiscales y centro | Actividades económicas | Facturación | Salas y zonas · 380px panel derecho)
// ============================================================================
const configClinicaHtml = `${renderHead("Configuración · Clínica")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("clinica")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <!-- Pestañas superiores unificadas -->
              <div class="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-0">
                <div role="tablist" aria-label="Configuración de la clínica" class="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <button type="button" role="tab" id="clinic-tab-fiscal" data-cltab="fiscal" aria-selected="true" class="cl-tab-btn pb-2.5 border-b-2 border-light-primary font-headline text-title-md text-light-primary inline-flex items-center gap-1.5">
                    <span>Datos fiscales y centro</span>
                  </button>
                  <button type="button" role="tab" id="clinic-tab-activities" data-cltab="activities" aria-selected="false" class="cl-tab-btn pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5">
                    <span>Actividades económicas</span>
                    <span id="activities-count-pill" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                  </button>
                  <button type="button" role="tab" id="clinic-tab-types" data-cltab="types" aria-selected="false" class="cl-tab-btn pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5">
                    <span>Tipos de cita / visita</span>
                    <span id="types-count-pill" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                  </button>
                  <button type="button" role="tab" id="clinic-tab-billing" data-cltab="billing" aria-selected="false" class="cl-tab-btn pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5">
                    <span>Facturación</span>
                  </button>
                  <button type="button" role="tab" id="clinic-tab-rooms" data-cltab="rooms" aria-selected="false" class="cl-tab-btn pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5">
                    <span>Salas y zonas</span>
                    <span id="rooms-count-pill" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                  </button>
                </div>
                <div id="rooms-top-actions" hidden class="flex items-center gap-gutter-sm pb-2">
                  <button type="button" id="new-room-type-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nuevo tipo</span>
                  </button>
                  <button type="button" id="new-room-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nueva sala / zona</span>
                  </button>
                </div>
              </div>

              <!-- Formulario unificado de Datos fiscales + Actividades económicas + Facturación -->
              <form id="clinic-fiscal-form" novalidate class="space-y-gutter-lg">
                <!-- PESTAÑA 1: Datos fiscales, identidad y logotipo -->
                <div id="clinic-panel-fiscal" role="tabpanel" aria-labelledby="clinic-tab-fiscal" class="space-y-gutter-lg">
                  <!-- Bloque 1: Logotipo e identidad del centro -->
                  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                    <div class="flex items-center justify-between gap-2">
                      <h2 class="font-headline text-title-md text-light-on-surface">Identidad y logotipo</h2>
                      <span class="text-label-sm text-light-outline">Visible en cabecera, facturas, presupuestos y recetas</span>
                    </div>

                    <div class="flex flex-wrap items-center gap-gutter-lg p-gutter-md rounded bg-light-surface-container-low/60 border border-light-outline-variant">
                      <div id="cl-logo-preview-box" class="w-24 h-16 rounded bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center overflow-hidden shrink-0">
                        <img id="cl-logo-preview-img" hidden alt="Logotipo del centro" class="max-w-full max-h-full object-contain p-1" />
                        <span id="cl-logo-placeholder" class="material-symbols-outlined text-[28px] text-light-outline">storefront</span>
                      </div>
                      <div class="flex-1 min-w-[200px] space-y-1.5">
                        <p class="text-label-md text-light-on-surface">Logotipo de la clínica</p>
                        <p id="cl-logo-help" class="text-[12px] leading-4 text-light-on-surface-variant">PNG, JPG, SVG o WebP · Máximo 1,5 MB · Fondo transparente o blanco</p>
                        <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <label for="cl-logo-file" class="h-8 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center gap-1 cursor-pointer">
                            <span class="material-symbols-outlined text-[16px]">upload</span>
                            <span>Subir logotipo</span>
                          </label>
                          <input id="cl-logo-file" aria-describedby="cl-logo-help" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" class="visually-hidden" />
                          <label class="inline-flex items-center gap-2 ml-2 cursor-pointer text-label-md text-light-on-surface">
                            <input type="checkbox" id="cl-hide-brand-name" class="rounded text-light-primary" />
                            Ocultar el nombre comercial en el menú lateral
                          </label>
                        </div>
                      </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                      <div>
                        <label for="cl-name" class="block text-label-md text-light-on-surface mb-1">Nombre comercial de la clínica <span class="text-status-urgent-fg">*</span></label>
                        <input id="cl-name" type="text" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
                      </div>
                      <div>
                        <label for="cl-legal-name" class="block text-label-md text-light-on-surface mb-1">Razón social / Titular fiscal <span class="text-status-urgent-fg">*</span></label>
                        <input id="cl-legal-name" type="text" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                      </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                      <div>
                        <label for="cl-cif" class="block text-label-md text-light-on-surface mb-1">CIF / NIF <span class="text-status-urgent-fg">*</span></label>
                        <input id="cl-cif" type="text" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                        <p id="cl-cif-error" hidden class="text-label-sm text-status-urgent-fg mt-1"></p>
                      </div>
                      <div>
                        <label for="cl-sanitary-reg" class="block text-label-md text-light-on-surface mb-1">Nº Registro sanitario (Colegial o autonómico)</label>
                        <input id="cl-sanitary-reg" type="text" placeholder="Ej. CAM-28/0419" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                      </div>
                      <div>
                        <label for="cl-nima" class="block text-label-md text-light-on-surface mb-1">NIMA</label>
                        <input id="cl-nima" type="text" placeholder="Ej. 2800914201" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                      </div>
                    </div>
                  </div>

                  <!-- Bloque 2: Contacto, web y dirección fiscal -->
                  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                    <h2 class="font-headline text-title-md text-light-on-surface">Contacto, sitio web y dirección fiscal</h2>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                      <div>
                        <label for="cl-phone" class="block text-label-md text-light-on-surface mb-1">Teléfono principal</label>
                        <input id="cl-phone" type="tel" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                      </div>
                      <div>
                        <label for="cl-emergency-phone" class="block text-label-md text-light-on-surface mb-1">Teléfono urgencias / WhatsApp</label>
                        <input id="cl-emergency-phone" type="tel" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                      </div>
                      <div>
                        <label for="cl-email" class="block text-label-md text-light-on-surface mb-1">Correo electrónico recepción</label>
                        <input id="cl-email" type="email" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                      </div>
                      <div>
                        <label for="cl-billing-email" class="block text-label-md text-light-on-surface mb-1">Correo facturación / administración</label>
                        <input id="cl-billing-email" type="email" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                      </div>
                      <div class="sm:col-span-2">
                        <label for="cl-website" class="block text-label-md text-light-on-surface mb-1">Sitio web</label>
                        <input id="cl-website" type="url" placeholder="https://www.tuclinica.es" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                      </div>
                      <div class="sm:col-span-2">
                        <label for="cl-street" class="block text-label-md text-light-on-surface mb-1">Dirección fiscal</label>
                        <input id="cl-street" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                      </div>
                      <div>
                        <label for="cl-cp" class="block text-label-md text-light-on-surface mb-1">Código postal</label>
                        <input id="cl-cp" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                      </div>
                      <div>
                        <label for="cl-city" class="block text-label-md text-light-on-surface mb-1">Localidad</label>
                        <input id="cl-city" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                      </div>
                      <div>
                        <label for="cl-province" class="block text-label-md text-light-on-surface mb-1">Provincia</label>
                        <input id="cl-province" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                      </div>
                      <div>
                        <label for="cl-country" class="block text-label-md text-light-on-surface mb-1">País</label>
                        <input id="cl-country" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface" />
                      </div>
                    </div>
                    <div class="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                      <span class="cl-form-feedback text-label-sm text-status-urgent-fg"></span>
                      <button type="submit" class="h-9 px-gutter-xl rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 ml-auto">
                        <span class="material-symbols-outlined text-[18px]">save</span>
                        <span>Guardar datos de la clínica</span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- PESTAÑA 2: Forma jurídica y actividades económicas -->
                <div id="clinic-panel-activities" role="tabpanel" aria-labelledby="clinic-tab-activities" hidden class="space-y-gutter-lg">
                  <!-- Bloque 1: Forma jurídica (condiciona regímenes fiscales y opciones disponibles) -->
                  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                    <h2 class="font-headline text-title-md text-light-on-surface">Forma jurídica y titularidad fiscal</h2>
                    <div class="space-y-gutter-sm">
                      <div>
                        <label for="cl-legal-form" class="block text-label-md text-light-on-surface mb-1">Forma jurídica de la clínica</label>
                        <select id="cl-legal-form" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                          <option value="Autónomo / Persona física (IRPF)">Autónomo / Persona física (IRPF)</option>
                          <option value="Sociedad mercantil / S.L. / S.L.P. (Impuesto sobre Sociedades)">Sociedad mercantil / S.L. / S.L.P. (Impuesto sobre Sociedades)</option>
                        </select>
                      </div>
                      <div id="cl-legal-form-hint" class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 text-[12px] leading-[17px] font-normal text-light-on-surface-variant flex items-start gap-2"></div>
                    </div>
                  </div>

                  <!-- Bloque 2: Actividades económicas activables (Veterinaria, Tienda de mascotas, Peluquería de mascotas) -->
                  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <h2 class="font-headline text-title-md text-light-on-surface">Actividades económicas del centro</h2>
                      <div class="flex flex-wrap items-center gap-gutter-sm shrink-0">
                        <span id="cl-activities-active-pill" class="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">3 de 3 activas</span>
                        <button type="button" id="cl-reset-activities-btn" class="h-8 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1">
                          <span class="material-symbols-outlined text-[16px]">restart_alt</span>
                          <span>Restaurar valores por defecto</span>
                        </button>
                      </div>
                    </div>

                    <div id="cl-activities-list" class="space-y-gutter-md"></div>

                    <div class="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                      <span class="cl-form-feedback text-label-sm text-status-urgent-fg"></span>
                      <button type="submit" class="h-9 px-gutter-xl rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 ml-auto">
                        <span class="material-symbols-outlined text-[18px]">save</span>
                        <span>Guardar actividades económicas</span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- PESTAÑA 3: Facturación (Sectores diferenciados de IVA + Series + Textos legales) -->
                <div id="clinic-panel-billing" role="tabpanel" aria-labelledby="clinic-tab-billing" hidden class="space-y-gutter-lg">
                  <!-- Bloque 1: Sectores diferenciados de IVA -->
                  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                    <h2 class="font-headline text-title-md text-light-on-surface">Sectores diferenciados de IVA</h2>

                    <div class="grid grid-cols-1 gap-gutter-md">
                      <label for="cl-diff-sectors" class="flex items-start gap-2.5 p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
                        <input id="cl-diff-sectors" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                        <span>
                          <span class="block text-body-sm font-medium text-light-on-surface">Las actividades pertenecen a sectores diferenciados de IVA (Art. 9.1º.c LIVA)</span>
                          <span class="block text-[11px] leading-[16px] font-normal text-light-outline mt-0.5">Aplicable cuando coexisten actividades con distinto grupo CNAE (3 dígitos) y más de 50 puntos de diferencia en deducción, o distintos regímenes de IVA (por ejemplo, Régimen general en Veterinaria y Recargo de equivalencia en Tienda de mascotas).</span>
                        </span>
                      </label>

                      <div id="cl-sectors-hint" class="p-gutter-sm rounded border text-[12px] leading-[17px] font-normal flex items-start gap-2"></div>

                      <div id="cl-diff-sectors-panel" hidden class="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40 space-y-gutter-md">
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                          <div class="sm:col-span-2">
                            <label for="cl-common-expenses" class="block text-label-md text-light-on-surface mb-1">Criterio de deducción en gastos comunes</label>
                            <select id="cl-common-expenses" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface">
                              <option value="Imputación directa por sector + prorrata general en comunes">Imputación directa por sector + prorrata general en comunes</option>
                              <option value="Prorrata general única">Prorrata general única</option>
                              <option value="Prorrata especial">Prorrata especial</option>
                            </select>
                            <p class="text-[11px] leading-[16px] text-light-outline mt-1">Regla general: deducción por sector y prorrata general para bienes y servicios comunes. La AEAT puede autorizar un régimen común para determinados sectores.</p>
                          </div>
                          <div>
                            <label for="cl-prorrata" class="block text-label-md text-light-on-surface mb-1">Prorrata provisional (%)</label>
                            <input id="cl-prorrata" type="number" min="0" max="100" step="1" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                          </div>
                        </div>

                        <div>
                          <label for="cl-fiscal-notes" class="block text-label-md text-light-on-surface mb-1">Notas fiscales / criterios de asesoría</label>
                          <textarea id="cl-fiscal-notes" rows="2" placeholder="Ej. Compras de tienda en recargo de equivalencia no deducibles; alquiler y suministros prorrateados..." class="w-full p-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Bloque 1B: Opciones de gastos comunes -->
                  <div id="cl-common-groups-card" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 class="font-headline text-title-md text-light-on-surface">Opciones de gastos comunes</h2>
                        <p class="text-[12px] leading-[16px] font-normal text-light-outline mt-0.5">Configura las combinaciones de actividades económicas que comparten gastos. Estarán disponibles automáticamente al registrar facturas en Almacén → Gastos.</p>
                      </div>
                      <span id="cl-common-groups-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0 opciones</span>
                    </div>

                    <div id="cl-common-groups-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden"></div>

                    <div class="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40 space-y-gutter-sm">
                      <p class="text-label-md text-light-on-surface">Añadir combinación de gastos comunes</p>
                      <div id="cl-cg-activities" class="flex flex-wrap gap-gutter-sm"></div>
                      <div class="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-gutter-sm items-end">
                        <div>
                          <label for="cl-cg-name" class="block text-label-sm text-light-outline mb-1">Nombre de la opción (opcional)</label>
                          <input id="cl-cg-name" type="text" placeholder="Se genera automáticamente según las actividades marcadas..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface" />
                        </div>
                        <button type="button" id="cl-cg-add-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5 shrink-0">
                          <span class="material-symbols-outlined text-[18px]">add</span>
                          <span>Añadir combinación</span>
                        </button>
                      </div>
                      <p id="cl-cg-error" hidden class="text-label-sm text-status-urgent-fg"></p>
                    </div>
                  </div>

                  <!-- Bloque 2: Series de facturación -->
                  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <h2 class="font-headline text-title-md text-light-on-surface">Series de facturación</h2>
                      <span id="cl-series-example-badge" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm"></span>
                    </div>

                    <div class="space-y-gutter-md">
                      <!-- Tipo de series: Serie única vs Series diferenciadas -->
                      <fieldset class="space-y-gutter-xs">
                        <legend class="block text-label-md text-light-on-surface mb-1">Organización de series de facturas</legend>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                          <label for="cl-series-mode-single" id="cl-series-mode-single-card" class="flex items-start gap-2.5 p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40 cursor-pointer transition-colors">
                            <input id="cl-series-mode-single" name="cl-series-mode" type="radio" value="single" class="mt-0.5 text-light-primary border-light-outline-variant focus:ring-light-primary/30" />
                            <span>
                              <span class="block text-body-sm font-medium text-light-on-surface">Utilizar serie única</span>
                              <span class="block text-[11px] leading-[15px] font-normal text-light-outline mt-0.5">Una serie general por tipo de documento para toda la clínica.</span>
                            </span>
                          </label>
                          <label for="cl-series-mode-activity" id="cl-series-mode-activity-card" class="flex items-start gap-2.5 p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40 cursor-pointer transition-colors">
                            <input id="cl-series-mode-activity" name="cl-series-mode" type="radio" value="by-activity" class="mt-0.5 text-light-primary border-light-outline-variant focus:ring-light-primary/30" />
                            <span>
                              <span class="block text-body-sm font-medium text-light-on-surface">Utilizar series diferenciadas</span>
                              <span class="block text-[11px] leading-[15px] font-normal text-light-outline mt-0.5">Cada actividad económica activa utiliza su propia serie de facturación.</span>
                            </span>
                          </label>
                        </div>
                      </fieldset>
                      <div id="cl-series-flow-hint" class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 text-[12px] leading-[17px] font-normal text-light-on-surface-variant flex items-start gap-2"></div>

                      <!-- Periodicidad: Anuales vs Mensuales -->
                      <fieldset class="space-y-gutter-xs">
                        <legend class="block text-label-md text-light-on-surface mb-1">Periodicidad de las series</legend>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                          <label for="cl-series-period-annual" id="cl-series-period-annual-card" class="flex items-start gap-2.5 p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40 cursor-pointer transition-colors">
                            <input id="cl-series-period-annual" name="cl-series-periodicity" type="radio" value="annual" class="mt-0.5 text-light-primary border-light-outline-variant focus:ring-light-primary/30" />
                            <span>
                              <span class="block text-body-sm font-medium text-light-on-surface">Series anuales</span>
                              <span class="block text-[11px] leading-[15px] font-normal text-light-outline mt-0.5">Numeración anual continua por ejercicio (ej. <span class="font-mono">F20260001</span>).</span>
                            </span>
                          </label>
                          <label for="cl-series-period-monthly" id="cl-series-period-monthly-card" class="flex items-start gap-2.5 p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40 cursor-pointer transition-colors">
                            <input id="cl-series-period-monthly" name="cl-series-periodicity" type="radio" value="monthly" class="mt-0.5 text-light-primary border-light-outline-variant focus:ring-light-primary/30" />
                            <span>
                              <span class="block text-body-sm font-medium text-light-on-surface">Series mensuales</span>
                              <span class="block text-[11px] leading-[15px] font-normal text-light-outline mt-0.5">Numeración por año y mes con reinicio mensual (ej. <span class="font-mono">F2026120001</span>).</span>
                            </span>
                          </label>
                        </div>
                      </fieldset>

                      <!-- Prefijos según el modo elegido -->
                      <div class="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40 space-y-gutter-sm">
                        <div id="cl-single-series-panel" class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                          <div>
                            <label for="cl-inv-prefix" class="block text-label-md text-light-on-surface mb-1">Serie general de facturas</label>
                            <input id="cl-inv-prefix" type="text" placeholder="F2026" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                          </div>
                        </div>

                        <div id="cl-activity-series-panel" hidden class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                          <div>
                            <label for="cl-series-vet" class="block text-label-sm text-light-on-surface mb-1">Serie Veterinaria</label>
                            <input id="cl-series-vet" type="text" placeholder="FV2026" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                          </div>
                          <div>
                            <label for="cl-series-shop" class="block text-label-sm text-light-on-surface mb-1">Serie Tienda de mascotas</label>
                            <input id="cl-series-shop" type="text" placeholder="FT2026" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                          </div>
                          <div>
                            <label for="cl-series-grooming" class="block text-label-sm text-light-on-surface mb-1">Serie Peluquería</label>
                            <input id="cl-series-grooming" type="text" placeholder="FP2026" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                          </div>
                        </div>

                        <div id="cl-special-single-panel" class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                          <div>
                            <label for="cl-rect-prefix" class="block text-label-sm text-light-on-surface mb-1">Serie de facturas rectificativas</label>
                            <input id="cl-rect-prefix" type="text" placeholder="R2026" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                          </div>
                          <div>
                            <label for="cl-recap-prefix" class="block text-label-sm text-light-on-surface mb-1">Serie de facturas recapitulativas</label>
                            <input id="cl-recap-prefix" type="text" placeholder="REC2026" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                          </div>
                        </div>
                        <div id="cl-special-activity-panel" hidden class="space-y-gutter-sm pt-gutter-sm border-t border-light-outline-variant"></div>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                          <div>
                            <label for="cl-quote-prefix" class="block text-label-sm text-light-on-surface mb-1">Serie de presupuestos</label>
                            <input id="cl-quote-prefix" type="text" placeholder="P2026" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Bloque 3: Datos bancarios y textos legales -->
                  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                    <div>
                      <h2 class="font-headline text-title-md text-light-on-surface">Datos bancarios y textos legales</h2>
                      <p class="text-[12px] leading-[16px] font-normal text-light-outline mt-0.5">Cuenta bancaria y cláusulas legales visibles en facturas, presupuestos y recetas.</p>
                    </div>
                    <div class="grid grid-cols-1 gap-gutter-md">
                      <div>
                        <label for="cl-iban" class="block text-label-md text-light-on-surface mb-1">IBAN para transferencias (mostrado en facturas y presupuestos)</label>
                        <input id="cl-iban" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                      </div>
                      <div>
                        <label for="cl-footer" class="block text-label-md text-light-on-surface mb-1">Pie legal y cláusula RGPD (facturas, presupuestos y recetas)</label>
                        <textarea id="cl-footer" rows="3" class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>
                      </div>
                    </div>

                    <div class="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                      <span class="cl-form-feedback text-label-sm text-status-urgent-fg"></span>
                      <button type="submit" class="h-9 px-gutter-xl rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 ml-auto">
                        <span class="material-symbols-outlined text-[18px]">save</span>
                        <span>Guardar facturación</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              <div id="clinic-panel-types" role="tabpanel" aria-labelledby="clinic-tab-types" hidden></div>
              <!-- PESTAÑA 4: Salas y zonas del centro -->
              <div id="clinic-panel-rooms" role="tabpanel" aria-labelledby="clinic-tab-rooms" hidden class="space-y-gutter-md">
                <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <p class="text-body-sm text-light-outline">Alimenta automáticamente los selectores de <strong>Citas</strong> y <strong>Equipo → Personal</strong>.</p>
                    <span id="rooms-summary-badge" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono">0 tipos · 0 activas</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <input id="room-search-input" type="search" placeholder="Buscar sala o zona..." class="h-9 w-52 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                    <select id="room-status-filter" aria-label="Filtrar salas por estado" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface">
                      <option value="active">Solo activas</option>
                      <option value="all">Todas</option>
                      <option value="inactive">Inactivas</option>
                    </select>
                  </div>
                </div>

                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <!-- Chips de filtro por tipo de espacio -->
                  <div id="room-type-chips" class="flex flex-wrap items-center gap-1.5 px-gutter-md py-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/40"></div>

                  <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.4fr)_156px_118px_84px_74px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span>Sala / Zona</span>
                    <span>Tipo de espacio</span>
                    <span>Agenda citas</span>
                    <span class="text-right">Uso</span>
                    <span class="text-right">Estado</span>
                  </div>
                  <div id="rooms-list" class="divide-y divide-light-outline-variant"></div>
                </div>
              </div>
            </section>

            <!-- Panel derecho (380px): Vista previa documental (Pestañas 1-3) + Resumen fiscal (Pestañas 2-3) / Detalle de sala + Tipos de espacio (Pestaña 4) -->
            <aside class="space-y-gutter-lg">
              <div id="clinic-right-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></div>

              <div id="activities-summary-card" hidden class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></div>

              <div id="room-types-card" hidden class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="font-headline text-title-md text-light-on-surface">Tipos de espacio</h2>
                  <span id="room-types-count-badge" class="text-label-sm font-mono text-light-outline">0 tipos</span>
                </div>
                <div id="room-types-manage-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden"></div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Nueva / Editar sala o zona -->
    <div id="room-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="room-modal-title" class="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="room-modal-title" class="font-headline text-headline-md text-light-on-surface">Nueva sala / zona</h2>
          <button type="button" id="close-room-modal-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="room-form" class="p-gutter-xl space-y-gutter-md">
          <input type="hidden" id="rm-id" />
          <div>
            <label for="rm-name" class="block text-label-md text-light-on-surface mb-1">Nombre de la sala o zona <span class="text-status-urgent-fg">*</span></label>
            <input id="rm-name" type="text" required placeholder="Ej. Consulta Exóticos, Ecografía..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
          </div>
          <div>
            <label for="rm-type" class="block text-label-md text-light-on-surface mb-1">Tipo de espacio <span class="text-status-urgent-fg">*</span></label>
            <select id="rm-type" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
          </div>
          <div class="space-y-gutter-xs">
            <label for="rm-bookable" class="flex items-start gap-2.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
              <input id="rm-bookable" type="checkbox" checked class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
              <span>
                <span class="block text-body-sm font-medium text-light-on-surface">Disponible para reservar citas en Agenda</span>
                <span class="block text-[11px] leading-[15px] font-normal text-light-outline">Aparece en el selector «Consulta / Sala» al crear o editar citas.</span>
              </span>
            </label>
            <label for="rm-active" class="flex items-start gap-2.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer">
              <input id="rm-active" type="checkbox" checked class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
              <span>
                <span class="block text-body-sm font-medium text-light-on-surface">Sala / zona activa</span>
                <span class="block text-[11px] leading-[15px] font-normal text-light-outline">Si se desactiva, deja de ofrecerse en nuevos registros manteniendo el histórico.</span>
              </span>
            </label>
          </div>
          <div>
            <label for="rm-notes" class="block text-label-md text-light-on-surface mb-1">Notas / Equipamiento</label>
            <textarea id="rm-notes" rows="2" placeholder="Equipamiento disponible, uso preferente..." class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>
          </div>
          <p id="rm-error" hidden class="text-label-sm text-status-urgent-fg"></p>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-room-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar sala</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Nuevo / Editar tipo de espacio -->
    <div id="room-type-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="room-type-modal-title" class="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="room-type-modal-title" class="font-headline text-headline-md text-light-on-surface">Nuevo tipo de espacio</h2>
          <button type="button" id="close-room-type-modal-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="room-type-form" class="p-gutter-xl space-y-gutter-md">
          <input type="hidden" id="rtm-id" />
          <div>
            <label for="rtm-name" class="block text-label-md text-light-on-surface mb-1">Nombre del tipo de espacio <span class="text-status-urgent-fg">*</span></label>
            <input id="rtm-name" type="text" required placeholder="Ej. Aislamiento infecciosos, Exóticos, Almacén..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
          </div>
          <p id="rtm-error" hidden class="text-label-sm text-status-urgent-fg"></p>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-room-type-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar tipo</button>
          </div>
        </form>
      </div>
    </div>

${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
${typeRuntime(true)}
      function updateTypeCount() {
        document.getElementById('types-count-pill').textContent = String(catalog.types.length);
      }
      updateTypeCount();
      initShell();
      initPreviewModal();

      const tabParam = urlParams.get('tab');
      let activeTab = tabParam === 'tipos' ? 'types' : tabParam === 'salas' ? 'rooms' : (tabParam === 'facturacion' ? 'billing' : (tabParam === 'actividades' ? 'activities' : 'fiscal'));
      let activeRoomTypeFilter = 'all';
      let selectedRoomId = (state.rooms && state.rooms[0] ? state.rooms[0].id : null);
      let draftLogoDataUrl = (state.clinic && state.clinic.logoDataUrl) || '';

      const LEGAL_FORM_FREELANCER = 'Autónomo / Persona física (IRPF)';
      const LEGAL_FORM_COMPANY = 'Sociedad mercantil / S.L. / S.L.P. (Impuesto sobre Sociedades)';
      const normalizeLegalForm = (lf) => (/Sociedad mercantil|Impuesto sobre Sociedades/i.test(String(lf || '')) ? LEGAL_FORM_COMPANY : LEGAL_FORM_FREELANCER);

      const ACTIVITY_META = {
        vet: { name: 'Veterinaria', icon: 'stethoscope', subtitle: 'Consultas, cirugía, diagnóstico por imagen, hospitalización y medicina preventiva' },
        shop: { name: 'Tienda de mascotas', icon: 'shopping_bag', subtitle: 'Comercio al por menor de alimentación, dietas, accesorios y productos para mascotas' },
        grooming: { name: 'Peluquería de mascotas', icon: 'content_cut', subtitle: 'Baños, corte de pelo, higiene estética y cuidados cosméticos' },
      };

      const IAE_SECTIONS = [
        'Sección 1ª (Empresarial)',
        'Sección 2ª (Profesional)',
      ];
      const IVA_REGIMES_ALL = [
        'Régimen general',
        'Recargo de equivalencia',
        'Régimen simplificado',
        'Exento / No sujeto',
      ];
      const IVA_REGIMES_COMPANY = [
        'Régimen general',
        'Exento / No sujeto',
      ];
      function getClinicIvaDefaultOptions(currentVal) {
        const rates = getIvaRates({ scope: 'sales', activeOnly: true, st: state });
        const opts = rates.map(r => fmtTaxRate(r.rate) + ' % (' + r.name + ')');
        if (rates.length >= 2) {
          const top2 = rates.filter(r => Number(r.rate) > 0).slice(0, 2).reverse().map(r => fmtTaxRate(r.rate) + ' %').join(' / ');
          if (top2) opts.push('Mixto (' + top2 + ')');
        }
        if (currentVal && !opts.includes(currentVal)) opts.push(currentVal);
        return opts;
      }

      function getClinicIrpfOptions(act, companyMode) {
        if (companyMode) {
          return [{ id: 'irpf-0', rate: 0, label: 'No aplica (0 %)' }];
        }
        const curRate = act?.irpfRate !== undefined ? Number(act.irpfRate) : parseIrpfPctFromText(act?.irpfWithholding);
        const list = getIrpfRates({ scope: 'sales', activeOnly: true, includeRate: curRate, includeId: act?.irpfTaxId || null, includeZero: true, st: state });
        return list.map(r => ({
          id: r.id,
          rate: Number(r.rate) || 0,
          label: Number(r.rate) === 0
            ? 'No aplica (0 %)'
            : (fmtTaxRate(r.rate) + ' % (' + r.name + ')' + ((r.active === false || r._historical) ? ' [Inactivo]' : '')),
        }));
      }

      const DIRECT_TAX_COMPANY = [
        'Impuesto sobre Sociedades (IS)',
      ];
      const DIRECT_TAX_IRPF = [
        'IRPF · Estimación directa simplificada',
        'IRPF · Estimación directa normal',
        'IRPF · Estimación objetiva (Módulos)',
      ];


      function isCompanyLegalForm(legalForm) {
        return legalForm === LEGAL_FORM_COMPANY;
      }

      function getDefaultsForLegalForm(legalForm) {
        if (legalForm === LEGAL_FORM_COMPANY) {
          return {
            differentiatedSectors: false,
            commonExpensesRule: 'Imputación directa por sector + prorrata general en comunes',
            provisionalProrrata: 100,
            separateSeriesByActivity: false,
            activities: [
              { id: 'vet', name: 'Veterinaria', icon: 'stethoscope', enabled: true, isPrimary: true, cnae: '7500', cnaeLabel: 'Actividades veterinarias', iae: '945', iaeSection: 'Sección 1ª (Empresarial)', ivaRegime: 'Régimen general', defaultIva: '21 % (IVA General)', directTaxRegime: 'Impuesto sobre Sociedades (IS)', irpfTaxId: 'irpf-0', irpfRate: 0, irpfWithholding: 'No aplica (0 %)', invoicePrefix: 'FV2026', startDate: '2020-03-01' },
              { id: 'shop', name: 'Tienda de mascotas', icon: 'shopping_bag', enabled: true, isPrimary: false, cnae: '4776', cnaeLabel: 'Comercio al por menor de animales de compañía y artículos', iae: '659.7', iaeSection: 'Sección 1ª (Empresarial)', ivaRegime: 'Régimen general', defaultIva: 'Mixto (10 % / 21 %)', directTaxRegime: 'Impuesto sobre Sociedades (IS)', irpfTaxId: 'irpf-0', irpfRate: 0, irpfWithholding: 'No aplica (0 %)', invoicePrefix: 'FT2026', startDate: '2020-03-01' },
              { id: 'grooming', name: 'Peluquería de mascotas', icon: 'content_cut', enabled: true, isPrimary: false, cnae: '9699', cnaeLabel: 'Otros servicios personales n.c.o.p.', iae: '979.4', iaeSection: 'Sección 1ª (Empresarial)', ivaRegime: 'Régimen general', defaultIva: '21 % (IVA General)', directTaxRegime: 'Impuesto sobre Sociedades (IS)', irpfTaxId: 'irpf-0', irpfRate: 0, irpfWithholding: 'No aplica (0 %)', invoicePrefix: 'FP2026', startDate: '2021-06-01' },
            ],
          };
        }
        return {
          differentiatedSectors: true,
          commonExpensesRule: 'Imputación directa por sector + prorrata general en comunes',
          provisionalProrrata: 100,
          separateSeriesByActivity: true,
          activities: clone(SEED_DATA.clinic.economicActivities),
        };
      }

      function getClinicActivitiesSeed() {
        const current = (state.clinic && Array.isArray(state.clinic.economicActivities) && state.clinic.economicActivities.length)
          ? state.clinic.economicActivities
          : SEED_DATA.clinic.economicActivities;
        return ['vet', 'shop', 'grooming'].map(id => {
          const found = current.find(a => a.id === id) || SEED_DATA.clinic.economicActivities.find(a => a.id === id);
          return clone(found);
        });
      }

      function renderOptions(list, selected) {
        const val = list.includes(selected) ? selected : list[0];
        return list.map(opt => \`<option value="\${escHtml(opt)}"\${opt === val ? ' selected' : ''}>\${escHtml(opt)}</option>\`).join('');
      }

      function updateLegalFormHint(legalForm) {
        const el = document.getElementById('cl-legal-form-hint');
        if (!el) return;
        if (legalForm === LEGAL_FORM_COMPANY) {
          el.innerHTML = '<span class="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5">business</span><span><strong>Sociedad mercantil (S.L. / S.L.P.):</strong> tributa por <strong>Impuesto sobre Sociedades (IS)</strong>, no aplica retención de IRPF en facturas emitidas y queda <strong>excluida del recargo de equivalencia</strong> (Art. 148 LIVA), por lo que <em>Tienda de mascotas</em> tributa en Régimen general. VetElRocho genera los libros de facturas expedidas, recibidas y bienes listos para entregar a tu asesoría (la contabilidad PGC y el Modelo 200 se tramitan con ella).</span>';
        } else {
          el.innerHTML = '<span class="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5">person</span><span><strong>Autónomo / Persona física (IRPF):</strong> <em>Tienda de mascotas</em> entra por defecto en <strong>Recargo de equivalencia</strong> (obligatorio Art. 148 LIVA), activando sectores diferenciados si convive con Veterinaria o Peluquería. La retención IRPF profesional (15 % / 7 %) aplica únicamente en facturas a empresas, profesionales o entidades, nunca a particulares.</span>';
        }
      }

      function populateBillingSeriesInputs(list) {
        const specialPanel = document.getElementById('cl-special-activity-panel');
        if (!specialPanel.children.length) {
          specialPanel.innerHTML = ['rectifying', 'recap'].map(kind =>
            '<div><p class="text-label-md text-light-on-surface mb-1">Series de facturas ' + (kind === 'rectifying' ? 'rectificativas' : 'recapitulativas') + ' por actividad</p><div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">' +
            [['vet', 'Veterinaria'], ['shop', 'Tienda de mascotas'], ['grooming', 'Peluquería']].map(([id, name]) =>
              '<div><label for="cl-' + kind + '-' + id + '" class="block text-label-sm text-light-on-surface mb-1">' + name + '</label><input id="cl-' + kind + '-' + id + '" type="text" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" /></div>'
            ).join('') + '</div></div>'
          ).join('');
        }
        ['vet', 'shop', 'grooming'].forEach(id => {
          const inp = document.getElementById('cl-series-' + id);
          const act = (list || []).find(a => a.id === id);
          if (inp && act) inp.value = act.invoicePrefix || '';
          ['rectifying', 'recap'].forEach(kind => {
            const special = document.getElementById('cl-' + kind + '-' + id);
            if (special && act) special.value = act[kind + 'Prefix'] || defaultActivityPrefix(kind, id);
          });
        });
      }

      function defaultActivityPrefix(kind, id) {
        return (kind === 'rectifying' ? 'R' : 'REC') + ({ vet: 'V', shop: 'T', grooming: 'P' }[id] || id.toUpperCase()) + '2026';
      }

      function renderActivitiesEditor(customList) {
        const legalForm = document.getElementById('cl-legal-form')?.value || (state.clinic && state.clinic.legalForm) || LEGAL_FORM_FREELANCER;
        const companyMode = isCompanyLegalForm(legalForm);
        const ivaOptions = companyMode ? IVA_REGIMES_COMPANY : IVA_REGIMES_ALL;
        const directTaxOptions = companyMode ? DIRECT_TAX_COMPANY : DIRECT_TAX_IRPF;
        const list = customList || getClinicActivitiesSeed();
        const container = document.getElementById('cl-activities-list');

        container.innerHTML = list.map(act => {
          const meta = ACTIVITY_META[act.id] || { name: act.name, icon: 'work', subtitle: '' };
          const on = act.enabled !== false;
          const irpfDisabled = companyMode;
          const ivaDefaultList = getClinicIvaDefaultOptions(act.defaultIva);
          const irpfOpts = getClinicIrpfOptions(act, companyMode);
          const curIrpfRate = companyMode ? 0 : (act.irpfRate !== undefined ? Number(act.irpfRate) : parseIrpfPctFromText(act.irpfWithholding));
          const selectedIrpfOpt = irpfOpts.find(o => act.irpfTaxId && o.id === act.irpfTaxId)
            || irpfOpts.find(o => Math.abs(o.rate - curIrpfRate) < 1e-6)
            || irpfOpts[0];
          const irpfOptionsHtml = irpfOpts.map(o => \`<option value="\${escHtml(o.id)}" data-rate="\${o.rate}"\${o.id === selectedIrpfOpt?.id ? ' selected' : ''}>\${escHtml(o.label)}</option>\`).join('');
          return \`
            <div data-act-card="\${act.id}" class="rounded-md border transition-colors \${on ? 'border-light-outline-variant bg-light-surface-container-lowest' : 'border-light-outline-variant/70 bg-light-surface-container-low/50'}">
              <div class="px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm \${on ? 'border-b border-light-outline-variant bg-light-surface-container-low/40' : ''}">
                <label for="act-\${act.id}-enabled" class="flex items-center gap-2.5 cursor-pointer min-w-0">
                  <input id="act-\${act.id}-enabled" data-act-toggle="\${act.id}" type="checkbox"\${on ? ' checked' : ''} class="rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                  <span class="w-8 h-8 rounded flex items-center justify-center shrink-0 \${on ? 'bg-light-secondary-container text-light-on-secondary-container' : 'bg-light-surface-container text-light-outline'}">
                    <span class="material-symbols-outlined text-[18px]">\${meta.icon}</span>
                  </span>
                  <span class="min-w-0">
                    <span class="flex flex-wrap items-center gap-1.5">
                      <span class="font-headline text-title-sm text-light-on-surface">\${escHtml(meta.name)}</span>
                      <span id="act-\${act.id}-status-badge" class="px-1.5 py-0.5 rounded-sm text-[10px] font-semibold \${on ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${on ? 'Activa' : 'Inactiva'}</span>
                    </span>
                    <span class="block text-[11px] leading-[15px] font-normal text-light-outline truncate">\${escHtml(meta.subtitle)}</span>
                  </span>
                </label>

                <label for="act-\${act.id}-primary" class="inline-flex items-center gap-1.5 text-label-sm \${on ? 'text-light-on-surface-variant cursor-pointer' : 'text-light-outline opacity-50 cursor-not-allowed'} shrink-0">
                  <input id="act-\${act.id}-primary" name="cl-primary-activity" type="radio" value="\${act.id}"\${act.isPrimary && on ? ' checked' : ''}\${on ? '' : ' disabled'} class="text-light-primary border-light-outline-variant focus:ring-light-primary/30" />
                  <span>Actividad principal</span>
                </label>
              </div>

              <div id="act-\${act.id}-body"\${on ? '' : ' hidden'} class="p-gutter-md grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-gutter-sm">
                <div>
                  <label for="act-\${act.id}-cnae" class="block text-label-sm text-light-on-surface mb-1">Código CNAE (2025)</label>
                  <input id="act-\${act.id}-cnae" type="text" value="\${escHtml(act.cnae || '')}" placeholder="Ej. 7500" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                </div>
                <div>
                  <label for="act-\${act.id}-iae" class="block text-label-sm text-light-on-surface mb-1">Epígrafe IAE</label>
                  <input id="act-\${act.id}-iae" type="text" value="\${escHtml(act.iae || '')}" placeholder="Ej. 013" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                </div>
                <div>
                  <label for="act-\${act.id}-iae-section" class="block text-label-sm text-light-on-surface mb-1">Sección IAE</label>
                  <select id="act-\${act.id}-iae-section" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                    \${renderOptions(IAE_SECTIONS, act.iaeSection || IAE_SECTIONS[0])}
                  </select>
                </div>
                <div>
                  <label for="act-\${act.id}-iva-regime" class="block text-label-sm text-light-on-surface mb-1">Régimen fiscal de IVA</label>
                  <select id="act-\${act.id}-iva-regime" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                    \${renderOptions(ivaOptions, act.ivaRegime || ivaOptions[0])}
                  </select>
                </div>
                <div>
                  <label for="act-\${act.id}-default-iva" class="block text-label-sm text-light-on-surface mb-1">IVA habitual aplicable</label>
                  <select id="act-\${act.id}-default-iva" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface">
                    \${renderOptions(ivaDefaultList, act.defaultIva || ivaDefaultList[0])}
                  </select>
                </div>
                <div>
                  <label for="act-\${act.id}-direct-tax" class="block text-label-sm text-light-on-surface mb-1">Régimen IRPF / Sociedades</label>
                  <select id="act-\${act.id}-direct-tax" \${companyMode ? 'disabled title="Las sociedades mercantiles tributan obligatoriamente por Impuesto sobre Sociedades"' : ''} class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface disabled:opacity-70 disabled:cursor-not-allowed">
                    \${renderOptions(directTaxOptions, act.directTaxRegime || directTaxOptions[0])}
                  </select>
                </div>
                <div>
                  <div class="flex items-center justify-between gap-1 mb-1">
                    <label for="act-\${act.id}-irpf" class="block text-label-sm text-light-on-surface" title="Solo aplica en facturas de actividades profesionales emitidas a empresas, profesionales o entidades (nunca a particulares).">Retención IRPF (solo empresas / ent.)</label>
                    <a href="../configuracion-impuestos/ConfiguracionImpuestos.html?tab=irpf" target="_blank" rel="noopener noreferrer" class="text-[11px] text-light-primary hover:underline shrink-0 inline-flex items-center gap-0.5"><span>Impuestos</span><span aria-hidden="true" class="material-symbols-outlined text-[12px]">open_in_new</span></a>
                  </div>
                  <select id="act-\${act.id}-irpf" \${irpfDisabled ? 'disabled title="Las sociedades mercantiles no aplican retención de IRPF en sus facturas emitidas"' : ''} class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface disabled:opacity-70 disabled:cursor-not-allowed">
                    \${irpfOptionsHtml}
                  </select>
                </div>
                <div>
                  <label for="act-\${act.id}-start-date" class="block text-label-sm text-light-on-surface mb-1">Alta censal (Mod. 036/037)</label>
                  <input id="act-\${act.id}-start-date" type="date" value="\${escHtml(act.startDate || '')}" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
                </div>
              </div>
            </div>
          \`;
        }).join('');

        populateBillingSeriesInputs(list);

        container.querySelectorAll('[data-act-toggle]').forEach(cb => {
          cb.addEventListener('change', () => {
            syncActivitiesUiState();
            if (activeTab !== 'rooms') renderRightPanel();
          });
        });
      }

      function applyLegalFormDefaults({ preserveEnabled = true, showToastMsg = '' } = {}) {
        const legalForm = document.getElementById('cl-legal-form').value;
        const preset = getDefaultsForLegalForm(legalForm);
        const current = preserveEnabled ? readActivitiesFromForm() : null;
        const mergedActs = preset.activities.map(defAct => {
          if (!current) return clone(defAct);
          const cur = current.find(x => x.id === defAct.id);
          return {
            ...clone(defAct),
            enabled: cur ? cur.enabled : defAct.enabled,
            isPrimary: cur ? cur.isPrimary : defAct.isPrimary,
            startDate: (cur && cur.startDate) ? cur.startDate : defAct.startDate,
            invoicePrefix: (cur && cur.invoicePrefix) ? cur.invoicePrefix : defAct.invoicePrefix,
            rectifyingPrefix: cur?.rectifyingPrefix || defAct.rectifyingPrefix,
            recapPrefix: cur?.recapPrefix || defAct.recapPrefix,
          };
        });

        renderActivitiesEditor(mergedActs);
        const activeActs = mergedActs.filter(a => a.enabled);
        const hasMixedIva = new Set(activeActs.map(a => a.ivaRegime)).size > 1;
        document.getElementById('cl-diff-sectors').checked = preserveEnabled ? (preset.differentiatedSectors && hasMixedIva) : preset.differentiatedSectors;
        document.getElementById('cl-common-expenses').value = preset.commonExpensesRule;
        document.getElementById('cl-prorrata').value = String(preset.provisionalProrrata);
        const useByActivity = preserveEnabled ? (preset.separateSeriesByActivity && hasMixedIva) : preset.separateSeriesByActivity;
        const modeSingle = document.getElementById('cl-series-mode-single');
        const modeActivity = document.getElementById('cl-series-mode-activity');
        if (modeSingle && modeActivity) {
          modeActivity.checked = !!useByActivity;
          modeSingle.checked = !useByActivity;
        }
        if (!preserveEnabled) {
          document.getElementById('cl-fiscal-notes').value = '';
          const perAnnual = document.getElementById('cl-series-period-annual');
          if (perAnnual) perAnnual.checked = true;
          syncAllPrefixInputsToPeriodicity('annual');
        }

        updateLegalFormHint(legalForm);
        syncActivitiesUiState();
        renderCommonExpenseGroups();
        if (activeTab !== 'rooms') renderRightPanel();
        if (showToastMsg && window.showGlobalToast) window.showGlobalToast(showToastMsg);
      }

      function readActivitiesFromForm() {
        const legalForm = document.getElementById('cl-legal-form')?.value || LEGAL_FORM_FREELANCER;
        const companyMode = isCompanyLegalForm(legalForm);
        const primaryRadio = document.querySelector('input[name="cl-primary-activity"]:checked');
        const primaryId = primaryRadio ? primaryRadio.value : '';
        return ['vet', 'shop', 'grooming'].map(id => {
          const meta = ACTIVITY_META[id];
          const enabled = !!document.getElementById('act-' + id + '-enabled')?.checked;
          const seedAct = SEED_DATA.clinic.economicActivities.find(x => x.id === id) || {};
          const irpfSel = document.getElementById('act-' + id + '-irpf');
          const irpfOpt = irpfSel?.selectedOptions?.[0];
          const irpfTaxId = companyMode ? 'irpf-0' : (irpfSel?.value || 'irpf-0');
          const irpfRate = companyMode ? 0 : (Number(irpfOpt?.dataset?.rate) || 0);
          const irpfWithholding = companyMode ? 'No aplica (0 %)' : (irpfOpt?.textContent || 'No aplica (0 %)');
          return {
            id,
            name: meta.name,
            icon: meta.icon,
            enabled,
            isPrimary: enabled && primaryId === id,
            cnae: (document.getElementById('act-' + id + '-cnae')?.value || '').trim().toUpperCase(),
            cnaeLabel: seedAct.cnaeLabel || '',
            iae: (document.getElementById('act-' + id + '-iae')?.value || '').trim().toUpperCase(),
            iaeSection: document.getElementById('act-' + id + '-iae-section')?.value || IAE_SECTIONS[0],
            ivaRegime: document.getElementById('act-' + id + '-iva-regime')?.value || IVA_REGIMES_ALL[0],
            defaultIva: document.getElementById('act-' + id + '-default-iva')?.value || '21 % (IVA General)',
            directTaxRegime: document.getElementById('act-' + id + '-direct-tax')?.value || (companyMode ? DIRECT_TAX_COMPANY[0] : DIRECT_TAX_IRPF[0]),
            irpfTaxId,
            irpfRate,
            irpfWithholding,
            invoicePrefix: (document.getElementById('cl-series-' + id)?.value || seedAct.invoicePrefix || '').trim().toUpperCase(),
            rectifyingPrefix: (document.getElementById('cl-rectifying-' + id)?.value || defaultActivityPrefix('rectifying', id)).trim().toUpperCase(),
            recapPrefix: (document.getElementById('cl-recap-' + id)?.value || defaultActivityPrefix('recap', id)).trim().toUpperCase(),
            startDate: document.getElementById('act-' + id + '-start-date')?.value || '',
          };
        });
      }

      function syncActivitiesUiState() {
        const ids = ['vet', 'shop', 'grooming'];
        let activeIds = [];
        ids.forEach(id => {
          const cb = document.getElementById('act-' + id + '-enabled');
          const body = document.getElementById('act-' + id + '-body');
          const badge = document.getElementById('act-' + id + '-status-badge');
          const radio = document.getElementById('act-' + id + '-primary');
          const card = document.querySelector('[data-act-card="' + id + '"]');
          const seriesInp = document.getElementById('cl-series-' + id);
          if (!cb || !body) return;
          const on = cb.checked;
          if (on) activeIds.push(id);
          body.hidden = !on;
          if (seriesInp) {
            seriesInp.disabled = !on;
            seriesInp.classList.toggle('opacity-50', !on);
          }
          ['rectifying', 'recap'].forEach(kind => {
            const inp = document.getElementById('cl-' + kind + '-' + id);
            if (inp) { inp.disabled = !on; inp.classList.toggle('opacity-50', !on); }
          });
          if (badge) {
            badge.textContent = on ? 'Activa' : 'Inactiva';
            badge.className = 'px-1.5 py-0.5 rounded-sm text-[10px] font-semibold ' + (on ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline');
          }
          if (radio) {
            radio.disabled = !on;
            if (!on) radio.checked = false;
            const lbl = radio.closest('label');
            if (lbl) lbl.className = 'inline-flex items-center gap-1.5 text-label-sm shrink-0 ' + (on ? 'text-light-on-surface-variant cursor-pointer' : 'text-light-outline opacity-50 cursor-not-allowed');
          }
          if (card) {
            card.className = 'rounded-md border transition-colors ' + (on ? 'border-light-outline-variant bg-light-surface-container-lowest' : 'border-light-outline-variant/70 bg-light-surface-container-low/50');
          }
        });

        if (activeIds.length && !document.querySelector('input[name="cl-primary-activity"]:checked')) {
          const firstRadio = document.getElementById('act-' + activeIds[0] + '-primary');
          if (firstRadio) firstRadio.checked = true;
        }

        const pillText = activeIds.length + ' de 3 activas';
        const pill = document.getElementById('cl-activities-active-pill');
        if (pill) pill.textContent = pillText;
        const tabPill = document.getElementById('activities-count-pill');
        if (tabPill) tabPill.textContent = String(activeIds.length);

        const diffCb = document.getElementById('cl-diff-sectors');
        const diffPanel = document.getElementById('cl-diff-sectors-panel');
        if (diffCb && diffPanel) diffPanel.hidden = !diffCb.checked;
        const expensesRule = document.getElementById('cl-common-expenses');
        if (expensesRule) {
          if (diffCb?.checked) expensesRule.value = 'Imputación directa por sector + prorrata general en comunes';
          expensesRule.disabled = !!diffCb?.checked;
        }

        const sepSeriesOn = !!document.getElementById('cl-series-mode-activity')?.checked;
        const isMonthly = !!document.getElementById('cl-series-period-monthly')?.checked;
        const singlePanel = document.getElementById('cl-single-series-panel');
        const activityPanel = document.getElementById('cl-activity-series-panel');
        if (singlePanel) singlePanel.hidden = sepSeriesOn;
        if (activityPanel) activityPanel.hidden = !sepSeriesOn;
        document.getElementById('cl-special-single-panel').hidden = sepSeriesOn;
        document.getElementById('cl-special-activity-panel').hidden = !sepSeriesOn;

        const styleRadioCard = (id, active) => {
          const el = document.getElementById(id);
          if (!el) return;
          el.className = 'flex items-start gap-2.5 p-gutter-md rounded border cursor-pointer transition-colors '
            + (active ? 'border-light-primary bg-light-secondary-container/25' : 'border-light-outline-variant bg-light-surface-container-low/40 hover:border-light-primary/40');
        };
        styleRadioCard('cl-series-mode-single-card', !sepSeriesOn);
        styleRadioCard('cl-series-mode-activity-card', sepSeriesOn);
        styleRadioCard('cl-series-period-annual-card', !isMonthly);
        styleRadioCard('cl-series-period-monthly-card', isMonthly);

        const flowHint = document.getElementById('cl-series-flow-hint');
        if (flowHint) {
          if (sepSeriesOn) {
            flowHint.className = 'p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 text-[12px] leading-[17px] font-normal text-light-on-surface-variant flex items-start gap-2';
            flowHint.innerHTML = '<span class="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5">call_split</span><span><strong>En Consulta / Visita:</strong> al añadir conceptos de Veterinaria, Tienda o Peluquería en una misma consulta, se generan borradores y facturas separados automáticamente por actividad, sincronizados con Ventas y Peluquería y cobrables juntos en un solo paso.</span>';
          } else if (diffCb?.checked) {
            flowHint.className = 'p-gutter-sm rounded border border-status-waiting-fg/35 bg-status-waiting-bg/55 text-[12px] leading-[17px] font-normal text-status-waiting-fg flex items-start gap-2';
            flowHint.innerHTML = '<span class="material-symbols-outlined text-[18px] shrink-0 mt-0.5">info</span><span><strong>En Consulta / Visita:</strong> con serie única todos los conceptos de una consulta se agrupan en una única factura. Como tienes marcados <strong>Sectores diferenciados de IVA</strong>, recuerda que usar <em>Series diferenciadas</em> separa automáticamente cada actividad.</span>';
          } else {
            flowHint.className = 'p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 text-[12px] leading-[17px] font-normal text-light-on-surface-variant flex items-start gap-2';
            flowHint.innerHTML = '<span class="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5">receipt_long</span><span><strong>En Consulta / Visita:</strong> con serie única todos los conceptos añadidos en una consulta (clínicos, productos y peluquería) se agrupan en un único borrador y factura.</span>';
          }
        }

        const exBadge = document.getElementById('cl-series-example-badge');
        if (exBadge) {
          const periodicity = isMonthly ? 'monthly' : 'annual';
          const actsNow = readActivitiesFromForm().filter(a => a.enabled);
          const baseInv = (document.getElementById('cl-inv-prefix')?.value || 'F2026').trim().toUpperCase();
          const samplePrefix = sepSeriesOn && actsNow.length ? (actsNow[0].invoicePrefix || baseInv) : baseInv;
          exBadge.textContent = 'Ej. ' + formatSeriesPrefix(samplePrefix, periodicity) + '0001';
        }

        const hintEl = document.getElementById('cl-sectors-hint');
        if (hintEl) {
          const acts = readActivitiesFromForm().filter(a => a.enabled);
          const uniqueRegimes = [...new Set(acts.map(a => a.ivaRegime).filter(Boolean))];
          const uniqueCnaeGroups = [...new Set(acts.map(a => String(a.cnae || '').replace(/[^0-9]/g, '').slice(0, 3)).filter(Boolean))];
          const hasSpecialMix = uniqueRegimes.length > 1 && uniqueRegimes.some(r => r === 'Recargo de equivalencia' || r === 'Régimen simplificado');

          if (acts.length <= 1) {
            hintEl.className = 'p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 text-[12px] leading-[17px] font-normal text-light-outline flex items-start gap-2';
            hintEl.innerHTML = '<span class="material-symbols-outlined text-[18px] text-light-outline shrink-0 mt-0.5">info</span><span>Con una única actividad activa no aplican sectores diferenciados de IVA.</span>';
          } else if (hasSpecialMix) {
            hintEl.className = 'p-gutter-sm rounded border border-status-waiting-fg/35 bg-status-waiting-bg/55 text-[12px] leading-[17px] font-normal text-status-waiting-fg flex items-start gap-2';
            hintEl.innerHTML = '<span class="material-symbols-outlined text-[18px] shrink-0 mt-0.5">warning</span><span><strong>Aviso orientativo:</strong> has combinado distintos regímenes de IVA (' + escHtml(uniqueRegimes.join(' + ')) + '). Conforme al Art. 9.1º.c LIVA, estas actividades constituyen sectores diferenciados obligatorios.</span>';
          } else if (uniqueCnaeGroups.length > 1) {
            hintEl.className = 'p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 text-[12px] leading-[17px] font-normal text-light-on-surface-variant flex items-start gap-2';
            hintEl.innerHTML = '<span class="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5">info</span><span>Las actividades activas tienen distinto grupo CNAE (' + escHtml(uniqueCnaeGroups.join(', ')) + '). Si todas están en <strong>' + escHtml(uniqueRegimes[0] || 'Régimen general') + '</strong> con derecho a deducción del 100 %, no constituyen sectores diferenciados; marca la casilla solo si difiere el régimen o la deducción en más de 50 puntos.</span>';
          } else {
            hintEl.className = 'p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 text-[12px] leading-[17px] font-normal text-light-outline flex items-start gap-2';
            hintEl.innerHTML = '<span class="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5">info</span><span>Todas las actividades activas comparten régimen de IVA (' + escHtml(uniqueRegimes[0] || 'Régimen general') + ').</span>';
          }
        }
      }

      function setFormFeedback(msg) {
        document.querySelectorAll('.cl-form-feedback').forEach(el => { el.textContent = msg || ''; });
      }

      function composeClinicAddress(street, cp, city, province, country) {
        const cpCity = [cp, city].filter(Boolean).join(' ');
        const prov = (province && province.trim().toLowerCase() !== (city || '').trim().toLowerCase()) ? province.trim() : '';
        const extra = [cpCity, prov, (country && country.trim().toLowerCase() !== 'españa') ? country.trim() : ''].filter(Boolean).join(', ');
        return [street, extra].filter(Boolean).join(' · ');
      }

      function formatRegistryLine(sanitaryRegistry, nimaCode) {
        const parts = [];
        if (sanitaryRegistry) parts.push('Reg. sanitario: ' + sanitaryRegistry);
        if (nimaCode) parts.push('NIMA: ' + nimaCode);
        return parts.join(' · ');
      }

      function formatSeriesPrefix(prefix, periodicity) {
        const clean = String(prefix || 'F2026').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (periodicity === 'monthly') {
          if (/20[0-9]{2}[0-9]{2}$/.test(clean)) return clean;
          if (/20[0-9]{2}$/.test(clean)) return clean + '12';
          return clean + '202612';
        }
        if (/20[0-9]{2}[0-9]{2}$/.test(clean)) return clean.replace(/(20[0-9]{2})[0-9]{2}$/, '$1');
        return clean;
      }

      const SERIES_INPUT_DEFAULTS = [
        { id: 'cl-inv-prefix', base: 'F2026' },
        { id: 'cl-series-vet', base: 'FV2026' },
        { id: 'cl-series-shop', base: 'FT2026' },
        { id: 'cl-series-grooming', base: 'FP2026' },
        { id: 'cl-rect-prefix', base: 'R2026' },
        { id: 'cl-recap-prefix', base: 'REC2026' },
        { id: 'cl-quote-prefix', base: 'P2026' },
        ...['vet', 'shop', 'grooming'].flatMap(id => ['rectifying', 'recap'].map(kind => ({ id: 'cl-' + kind + '-' + id, base: defaultActivityPrefix(kind, id) }))),
      ];

      function syncAllPrefixInputsToPeriodicity(periodicity) {
        SERIES_INPUT_DEFAULTS.forEach(({ id, base }) => {
          const inp = document.getElementById(id);
          if (!inp) return;
          inp.placeholder = formatSeriesPrefix(base, periodicity);
          const curVal = inp.value.trim();
          if (curVal) {
            inp.value = formatSeriesPrefix(curVal, periodicity);
          }
        });
      }

      let draftCommonGroups = [];

      function populateFiscalForm() {
        const c = state.clinic || {};
        draftLogoDataUrl = c.logoDataUrl || '';
        document.getElementById('cl-hide-brand-name').checked = c.hideBrandName === true;
        document.getElementById('cl-name').value = c.name || '';
        document.getElementById('cl-legal-name').value = c.legalName || '';
        document.getElementById('cl-cif').value = c.cif || '';
        document.getElementById('cl-sanitary-reg').value = c.sanitaryRegistry || '';
        document.getElementById('cl-nima').value = c.nimaCode || '';
        document.getElementById('cl-phone').value = c.phone || '';
        document.getElementById('cl-emergency-phone').value = c.emergencyPhone || '';
        document.getElementById('cl-email').value = c.email || '';
        document.getElementById('cl-billing-email').value = c.billingEmail || '';
        document.getElementById('cl-website').value = c.website || '';
        document.getElementById('cl-street').value = c.streetAddress || '';
        document.getElementById('cl-cp').value = c.postalCode || '';
        document.getElementById('cl-city').value = c.city || '';
        document.getElementById('cl-province').value = c.province || '';
        document.getElementById('cl-country').value = c.country || 'España';
        document.getElementById('cl-iban').value = c.iban || '';
        document.getElementById('cl-inv-prefix').value = c.invoicePrefix || 'F2026';
        document.getElementById('cl-rect-prefix').value = c.rectifyingPrefix || 'R2026';
        document.getElementById('cl-recap-prefix').value = c.recapPrefix || 'REC2026';
        document.getElementById('cl-quote-prefix').value = c.quotePrefix || 'P2026';
        document.getElementById('cl-footer').value = c.invoiceFooter || '';
        const legalForm = normalizeLegalForm(c.legalForm);
        document.getElementById('cl-legal-form').value = legalForm;
        document.getElementById('cl-diff-sectors').checked = c.differentiatedSectors !== undefined ? !!c.differentiatedSectors : true;
        document.getElementById('cl-common-expenses').value = c.commonExpensesRule || 'Imputación directa por sector + prorrata general en comunes';
        document.getElementById('cl-prorrata').value = c.provisionalProrrata !== undefined ? String(c.provisionalProrrata) : '100';
        const useByActivity = c.separateSeriesByActivity !== undefined ? !!c.separateSeriesByActivity : true;
        document.getElementById('cl-series-mode-activity').checked = useByActivity;
        document.getElementById('cl-series-mode-single').checked = !useByActivity;
        const periodicity = c.seriesPeriodicity === 'monthly' ? 'monthly' : 'annual';
        document.getElementById('cl-series-period-monthly').checked = periodicity === 'monthly';
        document.getElementById('cl-series-period-annual').checked = periodicity !== 'monthly';
        document.getElementById('cl-fiscal-notes').value = c.fiscalNotes || '';
        draftCommonGroups = clone(Array.isArray(c.commonExpenseGroups) ? c.commonExpenseGroups : (SEED_DATA.clinic.commonExpenseGroups || []));
        updateLegalFormHint(legalForm);
        renderActivitiesEditor();
        renderCommonExpenseGroups();
        syncAllPrefixInputsToPeriodicity(periodicity);
        syncActivitiesUiState();
        syncLogoPreviewBox();
      }

      function getClinicActivitiesList() {
        const fromForm = typeof readActivitiesFromForm === 'function' ? readActivitiesFromForm() : [];
        if (fromForm.length) return fromForm;
        return Array.isArray(state.clinic?.economicActivities) ? state.clinic.economicActivities : SEED_DATA.clinic.economicActivities;
      }

      function autoCommonGroupName(ids, acts) {
        const enabledIds = acts.filter(a => a.enabled).map(a => a.id);
        if (enabledIds.length >= 2 && enabledIds.length === ids.length && enabledIds.every(id => ids.includes(id))) {
          return 'Gasto común (todas las actividades)';
        }
        const names = ids.map(id => acts.find(a => a.id === id)?.name || id);
        return 'Gasto común (' + names.join(' + ') + ')';
      }

      function renderCommonExpenseGroups() {
        const listEl = document.getElementById('cl-common-groups-list');
        const checksEl = document.getElementById('cl-cg-activities');
        const countEl = document.getElementById('cl-common-groups-count');
        if (!listEl || !checksEl) return;
        const acts = getClinicActivitiesList();
        const actMap = new Map(acts.map(a => [a.id, a]));
        if (countEl) countEl.textContent = draftCommonGroups.length + (draftCommonGroups.length === 1 ? ' opción' : ' opciones');

        if (!draftCommonGroups.length) {
          listEl.innerHTML = '<div class="px-gutter-md py-gutter-md text-body-sm text-light-outline">No hay combinaciones de gastos comunes configuradas. Añade una combinación inferior para utilizarla en Almacén → Gastos.</div>';
        } else {
          listEl.innerHTML = draftCommonGroups.map((g, idx) => {
            const ids = Array.isArray(g.activityIds) ? g.activityIds : [];
            const hasDisabled = ids.some(id => actMap.get(id)?.enabled === false);
            const chips = ids.map(id => {
              const a = actMap.get(id);
              const off = a?.enabled === false;
              return \`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium \${off ? 'bg-light-surface-container-high text-light-outline line-through' : 'bg-light-secondary-container text-light-on-secondary-container'}">\${escHtml(a ? a.name : id)}</span>\`;
            }).join('');
            return \`<div class="px-gutter-md py-gutter-sm bg-light-surface-container-lowest flex flex-wrap items-center justify-between gap-gutter-sm">
              <div class="min-w-0 space-y-1">
                <p class="text-body-sm font-medium text-light-on-surface">\${escHtml(g.name)}</p>
                <div class="flex flex-wrap items-center gap-1">\${chips}\${hasDisabled ? '<span class="text-[11px] text-status-waiting-fg ml-1">Incluye actividad desactivada (oculta en Gastos)</span>' : ''}</div>
              </div>
              <button type="button" data-del-cg="\${idx}" aria-label="Eliminar \${escHtml(g.name)}" title="Eliminar opción" class="w-8 h-8 rounded border border-light-outline-variant text-status-cancelled-fg hover:bg-status-cancelled-bg flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[16px]">delete</span>
              </button>
            </div>\`;
          }).join('');
          listEl.querySelectorAll('[data-del-cg]').forEach(btn => {
            btn.addEventListener('click', () => {
              const idx = Number(btn.dataset.delCg);
              const removed = draftCommonGroups[idx];
              draftCommonGroups.splice(idx, 1);
              state.clinic.commonExpenseGroups = clone(draftCommonGroups);
              saveState(state);
              renderCommonExpenseGroups();
              if (removed && window.showGlobalToast) window.showGlobalToast('Opción eliminada: ' + removed.name);
            });
          });
        }

        const prevChecked = new Set(Array.from(checksEl.querySelectorAll('input[type="checkbox"]:checked')).map(i => i.value));
        checksEl.innerHTML = acts.map(a => {
          const checked = prevChecked.has(a.id);
          return \`<label class="inline-flex items-center gap-2 px-gutter-md py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm cursor-pointer \${a.enabled ? '' : 'opacity-65'}">
            <input type="checkbox" value="\${escHtml(a.id)}" \${checked ? 'checked' : ''} class="cg-act-cb rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
            <span>\${escHtml(a.name)}\${a.enabled ? '' : ' (inactiva)'}</span>
          </label>\`;
        }).join('');
      }

      document.getElementById('cl-cg-add-btn')?.addEventListener('click', () => {
        const errEl = document.getElementById('cl-cg-error');
        errEl.hidden = true;
        const acts = getClinicActivitiesList();
        const selectedIds = Array.from(document.querySelectorAll('#cl-cg-activities .cg-act-cb:checked')).map(cb => cb.value);
        if (selectedIds.length < 2) {
          errEl.textContent = 'Selecciona al menos dos actividades económicas para crear una combinación de gastos comunes.';
          errEl.hidden = false;
          return;
        }
        const sig = [...selectedIds].sort().join('|');
        if (draftCommonGroups.some(g => [...(g.activityIds || [])].sort().join('|') === sig)) {
          errEl.textContent = 'Ya existe una opción de gastos comunes con esa misma combinación de actividades.';
          errEl.hidden = false;
          return;
        }
        const customName = document.getElementById('cl-cg-name').value.trim();
        const name = customName || autoCommonGroupName(selectedIds, acts);
        const baseId = selectedIds.length === acts.length && !draftCommonGroups.some(g => g.id === 'common')
          ? 'common'
          : 'common-' + selectedIds.join('-');
        let id = baseId, n = 2;
        while (draftCommonGroups.some(g => g.id === id)) id = baseId + '-' + n++;
        draftCommonGroups.push({ id, name, activityIds: selectedIds });
        state.clinic.commonExpenseGroups = clone(draftCommonGroups);
        saveState(state);
        document.getElementById('cl-cg-name').value = '';
        document.querySelectorAll('#cl-cg-activities .cg-act-cb').forEach(cb => { cb.checked = false; });
        renderCommonExpenseGroups();
        if (window.showGlobalToast) window.showGlobalToast('Opción de gastos comunes añadida: ' + name);
      });

      document.getElementById('cl-legal-form').addEventListener('change', () => {
        const lf = document.getElementById('cl-legal-form').value;
        applyLegalFormDefaults({
          preserveEnabled: true,
          showToastMsg: 'Regímenes fiscales adaptados a: ' + lf.split('(')[0].trim() + '.',
        });
      });

      document.getElementById('cl-reset-activities-btn').addEventListener('click', () => {
        const lf = document.getElementById('cl-legal-form').value;
        applyLegalFormDefaults({
          preserveEnabled: false,
          showToastMsg: 'Valores por defecto restaurados para ' + lf.split('(')[0].trim() + '.',
        });
      });

      document.querySelectorAll('input[name="cl-series-periodicity"]').forEach(radio => {
        radio.addEventListener('change', () => {
          const periodicity = document.getElementById('cl-series-period-monthly')?.checked ? 'monthly' : 'annual';
          syncAllPrefixInputsToPeriodicity(periodicity);
          syncActivitiesUiState();
          if (activeTab !== 'rooms') renderRightPanel();
        });
      });

      function syncLogoPreviewBox() {
        const img = document.getElementById('cl-logo-preview-img');
        const ph = document.getElementById('cl-logo-placeholder');
        if (draftLogoDataUrl) img.src = draftLogoDataUrl;
        else img.removeAttribute('src');
        img.hidden = !draftLogoDataUrl;
        ph.hidden = Boolean(draftLogoDataUrl);
      }

      document.getElementById('cl-logo-file').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (file.size > 1500000) {
          setFormFeedback('La imagen supera 1,5 MB. Usa un logotipo más ligero.');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          draftLogoDataUrl = String(reader.result || '');
          syncLogoPreviewBox();
          if (activeTab !== 'rooms') renderRightPanel();
        };
        reader.readAsDataURL(file);
        e.target.value = '';
      });

      function readDraftClinicFromForm() {
        const street = document.getElementById('cl-street').value.trim();
        const cp = document.getElementById('cl-cp').value.trim();
        const city = document.getElementById('cl-city').value.trim();
        const province = document.getElementById('cl-province').value.trim();
        const country = document.getElementById('cl-country').value.trim() || 'España';
        const prorrataRaw = parseInt(document.getElementById('cl-prorrata').value, 10);
        return {
          name: document.getElementById('cl-name').value.trim(),
          legalName: document.getElementById('cl-legal-name').value.trim(),
          cif: document.getElementById('cl-cif').value.trim().toUpperCase(),
          sanitaryRegistry: document.getElementById('cl-sanitary-reg').value.trim(),
          nimaCode: document.getElementById('cl-nima').value.trim(),
          phone: document.getElementById('cl-phone').value.trim(),
          emergencyPhone: document.getElementById('cl-emergency-phone').value.trim(),
          email: document.getElementById('cl-email').value.trim(),
          billingEmail: document.getElementById('cl-billing-email').value.trim(),
          website: document.getElementById('cl-website').value.trim(),
          streetAddress: street,
          postalCode: cp,
          city,
          province,
          country,
          address: composeClinicAddress(street, cp, city, province, country),
          iban: document.getElementById('cl-iban').value.trim().toUpperCase(),
          invoicePrefix: document.getElementById('cl-inv-prefix').value.trim().toUpperCase(),
          rectifyingPrefix: document.getElementById('cl-rect-prefix').value.trim().toUpperCase(),
          recapPrefix: document.getElementById('cl-recap-prefix').value.trim().toUpperCase(),
          quotePrefix: document.getElementById('cl-quote-prefix').value.trim().toUpperCase(),
          invoiceFooter: document.getElementById('cl-footer').value.trim(),
          logoDataUrl: draftLogoDataUrl,
          hideBrandName: document.getElementById('cl-hide-brand-name').checked,
          legalForm: document.getElementById('cl-legal-form').value,
          differentiatedSectors: !!document.getElementById('cl-diff-sectors').checked,
          commonExpensesRule: document.getElementById('cl-common-expenses').value,
          commonExpenseGroups: clone(draftCommonGroups),
          provisionalProrrata: Number.isFinite(prorrataRaw) ? Math.max(0, Math.min(100, prorrataRaw)) : 100,
          separateSeriesByActivity: !!document.getElementById('cl-series-mode-activity')?.checked,
          seriesPeriodicity: document.getElementById('cl-series-period-monthly')?.checked ? 'monthly' : 'annual',
          fiscalNotes: document.getElementById('cl-fiscal-notes').value.trim(),
          economicActivities: readActivitiesFromForm(),
        };
      }

      const handleFormChange = (e) => {
        if (e && e.target && (e.target.id === 'cl-legal-form' || e.target.id === 'cl-cg-name' || e.target.classList?.contains('cg-act-cb'))) return;
        if (e?.target && SERIES_INPUT_DEFAULTS.some(item => item.id === e.target.id)) {
          e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        }
        document.getElementById('cl-cif-error').hidden = true;
        document.getElementById('cl-cif').setAttribute('aria-invalid', 'false');
        setFormFeedback('');
        syncActivitiesUiState();
        if (e?.target?.hasAttribute?.('data-act-toggle')) renderCommonExpenseGroups();
        if (activeTab !== 'rooms') renderRightPanel();
      };
      document.getElementById('clinic-fiscal-form').addEventListener('input', handleFormChange);
      document.getElementById('clinic-fiscal-form').addEventListener('change', handleFormChange);

      document.getElementById('clinic-fiscal-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const cifInp = document.getElementById('cl-cif');
        const cifErr = document.getElementById('cl-cif-error');
        setFormFeedback('');
        cifErr.hidden = true;
        const draft = readDraftClinicFromForm();
        if (!draft.name || !draft.legalName) {
          setClinicTab('fiscal');
          setFormFeedback('Completa el nombre comercial y la razón social de la clínica.');
          return;
        }
        const cifCheck = validateSpanishTaxId(draft.cif);
        if (!cifCheck.valid) {
          setClinicTab('fiscal');
          cifInp.setAttribute('aria-invalid', 'true');
          cifErr.textContent = cifCheck.message;
          cifErr.hidden = false;
          setFormFeedback('Revisa el CIF / NIF del centro.');
          cifInp.focus();
          return;
        }
        const activeActs = (draft.economicActivities || []).filter(a => a.enabled);
        if (!activeActs.length) {
          setClinicTab('activities');
          setFormFeedback('Debe haber al menos una actividad económica activada.');
          return;
        }
        Object.assign(state.clinic, draft);
        saveState(state);
        syncClinicBrand();
        syncHeaderActiveUser();
        renderRightPanel();
        const toastMsg = activeTab === 'billing'
          ? 'Configuración de facturación y sectores guardada.'
          : (activeTab === 'activities' ? 'Actividades económicas guardadas.' : 'Datos fiscales y logotipo de la clínica guardados.');
        if (window.showGlobalToast) window.showGlobalToast(toastMsg);
      });

      // --- Gestión de Salas y zonas + Tipos de espacio ---
      function getRoomUsageCounts(roomName) {
        const apts = (state.appointments || []).filter(a => a.room === roomName).length;
        const staff = (state.staff || []).filter(s => s.room === roomName).length;
        return { apts, staff, total: apts + staff };
      }

      function countRoomsForType(typeName) {
        return (state.rooms || []).filter(r => r.type === typeName).length;
      }

      function roomTypeShort(type) {
        const map = {
          'Consulta': 'Consulta',
          'Quirófano': 'Quirófano',
          'Enfermería / Curas': 'Enfermería',
          'Laboratorio': 'Laboratorio',
          'Rayos X': 'Rayos X',
          'Ecografías': 'Ecografías',
          'Fisioterapia / Rehabilitación': 'Fisioterapia',
          'Hospitalización': 'Hospitaliz.',
          'Recepción': 'Recepción',
          'Administración': 'Admin.',
          'Peluquería / Bienestar': 'Peluquería',
          'Otra zona': 'Otras',
        };
        return map[type] || type;
      }

      function roomTypeBadgeClass(type) {
        if (type === 'Consulta') return 'bg-light-secondary-container text-light-on-secondary-container';
        if (type === 'Quirófano') return 'bg-light-error-container text-light-on-error-container';
        if (type === 'Enfermería / Curas' || type === 'Laboratorio' || type === 'Rayos X' || type === 'Ecografías') return 'bg-status-consulting-bg text-status-consulting-fg';
        if (type === 'Fisioterapia / Rehabilitación') return 'bg-status-confirmed-bg text-status-confirmed-fg';
        if (type === 'Hospitalización') return 'bg-status-waiting-bg text-status-waiting-fg';
        return 'bg-light-surface-container text-light-on-surface-variant';
      }

      function renderRoomTypeChips() {
        const stFilter = document.getElementById('room-status-filter').value;
        const base = (state.rooms || []).filter(r => stFilter === 'all' ? true : (stFilter === 'active' ? r.active !== false : r.active === false));
        const catalog = getRoomTypesCatalog();
        const chips = [{ key: 'all', label: 'Todos' }, ...catalog.map(t => ({ key: t.name, label: roomTypeShort(t.name), full: t.name }))];
        const bar = document.getElementById('room-type-chips');
        bar.innerHTML = chips.map(ch => {
          const cnt = ch.key === 'all' ? base.length : base.filter(r => r.type === ch.key).length;
          const on = activeRoomTypeFilter === ch.key;
          return \`<button type="button" data-rtype="\${escHtml(ch.key)}" title="\${escHtml(ch.full || ch.label)}" class="rm-type-chip h-7 px-2.5 rounded-sm border text-label-sm inline-flex items-center gap-1 transition-colors \${on ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container' : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary/50'}">
            <span>\${escHtml(ch.label)}</span>
            <span class="font-mono text-[11px] opacity-80">\${cnt}</span>
          </button>\`;
        }).join('');
        bar.querySelectorAll('.rm-type-chip').forEach(btn => {
          btn.addEventListener('click', () => {
            activeRoomTypeFilter = btn.dataset.rtype;
            renderRoomsSection();
          });
        });
      }

      function renderRoomsList() {
        const all = state.rooms || [];
        const typesCount = getRoomTypesCatalog().length;
        const activeCnt = all.filter(r => r.active !== false).length;
        const inactCnt = all.length - activeCnt;
        document.getElementById('rooms-count-pill').textContent = String(activeCnt);
        document.getElementById('rooms-summary-badge').textContent = typesCount + (typesCount === 1 ? ' tipo' : ' tipos') + ' · ' + activeCnt + (activeCnt === 1 ? ' activa' : ' activas') + (inactCnt ? ' · ' + inactCnt + ' inact.' : '');

        const q = document.getElementById('room-search-input').value.trim().toLowerCase();
        const stFilter = document.getElementById('room-status-filter').value;
        const filtered = all.filter(r => {
          if (stFilter === 'active' && r.active === false) return false;
          if (stFilter === 'inactive' && r.active !== false) return false;
          if (activeRoomTypeFilter !== 'all' && r.type !== activeRoomTypeFilter) return false;
          if (!q) return true;
          return [r.name, r.type, r.notes].some(v => String(v || '').toLowerCase().includes(q));
        });

        if (filtered.length && !filtered.some(r => r.id === selectedRoomId)) {
          selectedRoomId = filtered[0].id;
        }

        const el = document.getElementById('rooms-list');
        if (!filtered.length) {
          el.innerHTML = '<div class="p-gutter-xl text-center text-body-sm text-light-outline">No hay salas o zonas que coincidan con este filtro.</div>';
          return;
        }

        el.innerHTML = filtered.map(r => {
          const sel = r.id === selectedRoomId;
          const isActive = r.active !== false;
          const u = getRoomUsageCounts(r.name);
          return \`<button type="button" data-room-id="\${escHtml(r.id)}" class="room-row-btn w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_156px_118px_84px_74px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low/60'} \${isActive ? '' : 'opacity-65'}">
            <div class="min-w-0">
              <p class="text-body-md font-medium text-light-on-surface truncate">\${escHtml(r.name)}</p>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(r.notes || 'Sin notas')}</p>
            </div>
            <div class="min-w-0">
              <span title="\${escHtml(r.type)}" class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-medium truncate max-w-full \${roomTypeBadgeClass(r.type)}">\${escHtml(r.type)}</span>
            </div>
            <div>
              <span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-medium \${r.bookableInAgenda !== false ? 'bg-status-confirmed-bg/70 text-status-confirmed-fg' : 'bg-light-surface-container text-light-outline'}">\${r.bookableInAgenda !== false ? 'Con citas' : 'Solo interna'}</span>
            </div>
            <span class="font-mono text-label-sm xl:text-right text-light-outline">\${u.apts}c · \${u.staff}p</span>
            <div class="xl:text-right">
              <span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-semibold \${isActive ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${isActive ? 'Activa' : 'Inactiva'}</span>
            </div>
          </button>\`;
        }).join('');

        el.querySelectorAll('.room-row-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedRoomId = btn.dataset.roomId;
            renderRoomsList();
            renderRightPanel();
          });
        });
      }

      function renderRoomTypesManageList() {
        const catalog = getRoomTypesCatalog();
        document.getElementById('room-types-count-badge').textContent = catalog.length + (catalog.length === 1 ? ' tipo' : ' tipos');
        const el = document.getElementById('room-types-manage-list');
        el.innerHTML = catalog.map(t => {
          const cnt = countRoomsForType(t.name);
          return \`<div class="px-gutter-md py-2 flex items-center justify-between gap-2 text-body-sm bg-light-surface-container-lowest">
            <div class="min-w-0">
              <p class="font-medium text-light-on-surface truncate">\${escHtml(t.name)}</p>
              <p class="text-label-sm text-light-outline">\${cnt} \${cnt === 1 ? 'sala / zona' : 'salas / zonas'}</p>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-edit-rt="\${escHtml(t.id)}" aria-label="Editar tipo de espacio" title="Editar tipo" class="rt-edit-btn w-7 h-7 rounded border border-light-outline-variant hover:bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
                <span class="material-symbols-outlined text-[15px]">edit</span>
              </button>
              <button type="button" data-del-rt="\${escHtml(t.id)}" \${cnt > 0 ? 'disabled title="Tiene salas asociadas"' : 'title="Eliminar tipo"'} aria-label="Eliminar tipo de espacio" class="rt-del-btn w-7 h-7 rounded border border-light-outline-variant hover:bg-status-cancelled-bg text-status-cancelled-fg disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center">
                <span class="material-symbols-outlined text-[15px]">delete</span>
              </button>
            </div>
          </div>\`;
        }).join('');

        el.querySelectorAll('.rt-edit-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const t = getRoomTypesCatalog().find(x => x.id === btn.dataset.editRt);
            if (t) openRoomTypeModal(t);
          });
        });
        el.querySelectorAll('.rt-del-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const t = getRoomTypesCatalog().find(x => x.id === btn.dataset.delRt);
            if (!t || countRoomsForType(t.name) > 0) return;
            state.roomTypes = getRoomTypesCatalog().filter(x => x.id !== t.id);
            if (activeRoomTypeFilter === t.name) activeRoomTypeFilter = 'all';
            saveState(state);
            renderRoomsSection();
            if (window.showGlobalToast) window.showGlobalToast('Tipo de espacio eliminado: ' + t.name + '.');
          });
        });
      }

      function renderActivitiesSummaryCard(d) {
        const card = document.getElementById('activities-summary-card');
        const showSummary = activeTab === 'activities' || activeTab === 'billing';
        card.hidden = !showSummary;
        if (!showSummary) return;

        const activeActs = (d.economicActivities || []).filter(a => a.enabled);
        const periodicityLabel = d.seriesPeriodicity === 'monthly' ? 'Mensuales' : 'Anuales';
        const seriesText = (d.separateSeriesByActivity && activeActs.length)
          ? activeActs.map(a => formatSeriesPrefix(a.invoicePrefix || d.invoicePrefix || 'F2026', d.seriesPeriodicity)).join(' · ')
          : formatSeriesPrefix(d.invoicePrefix || 'F2026', d.seriesPeriodicity);
        const rectText = d.separateSeriesByActivity ? activeActs.map(a => formatSeriesPrefix(a.rectifyingPrefix, d.seriesPeriodicity)).join(' · ') : formatSeriesPrefix(d.rectifyingPrefix || 'R2026', d.seriesPeriodicity);
        const recapText = d.separateSeriesByActivity ? activeActs.map(a => formatSeriesPrefix(a.recapPrefix, d.seriesPeriodicity)).join(' · ') : formatSeriesPrefix(d.recapPrefix || 'REC2026', d.seriesPeriodicity);

        card.innerHTML = \`
          <div class="flex items-center justify-between gap-2">
            <h2 class="font-headline text-title-md text-light-on-surface">Resumen fiscal y actividades</h2>
            <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${d.differentiatedSectors ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-light-surface-container text-light-on-surface-variant'}">\${d.differentiatedSectors ? 'Sectores dif.' : 'Sector único'}</span>
          </div>

          <div class="space-y-1.5 text-body-sm">
            <p class="flex justify-between gap-2"><span class="text-light-outline">Titularidad:</span><span class="text-light-on-surface text-right font-medium truncate">\${escHtml((d.legalForm || '').split('(')[0].trim() || '—')}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Modo series:</span><span class="text-light-on-surface text-right">\${d.separateSeriesByActivity ? 'Diferenciadas' : 'Serie única'} · \${periodicityLabel}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Facturas:</span><span class="font-mono text-label-sm text-light-on-surface text-right">\${escHtml(seriesText)}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Rectif. / Recap.:</span><span class="font-mono text-label-sm text-light-on-surface text-right">\${escHtml(rectText + ' · ' + recapText)}</span></p>
            \${d.differentiatedSectors ? '<p class="flex justify-between gap-2"><span class="text-light-outline">Prorrata prov.:</span><span class="font-mono text-label-sm text-light-on-surface">' + escHtml(String(d.provisionalProrrata)) + ' %</span></p>' : ''}
          </div>

          <div class="pt-gutter-sm border-t border-light-outline-variant space-y-2">
            <p class="text-label-sm uppercase tracking-wide text-light-outline">Actividades activas (\${activeActs.length}/3)</p>
            \${activeActs.length ? activeActs.map(a => \`
              <div class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/40 space-y-1">
                <div class="flex items-center justify-between gap-1.5">
                  <span class="text-body-sm font-medium text-light-on-surface inline-flex items-center gap-1.5 min-w-0">
                    <span class="material-symbols-outlined text-[15px] text-light-primary shrink-0">\${escHtml(a.icon || 'work')}</span>
                    <span class="truncate">\${escHtml(a.name)}</span>
                  </span>
                  \${a.isPrimary ? '<span class="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-[10px] font-semibold shrink-0">Principal</span>' : ''}
                </div>
                <div class="flex flex-wrap items-center gap-1 text-[11px] font-mono text-light-outline">
                  <span>CNAE \${escHtml(a.cnae || '—')}</span>
                  <span>·</span>
                  <span>IAE \${escHtml(a.iae || '—')}</span>
                  <span>·</span>
                  <span class="font-body">\${escHtml(a.ivaRegime)}</span>
                </div>
              </div>
            \`).join('') : '<p class="text-body-sm text-status-urgent-fg">Activa al menos una actividad económica.</p>'}
          </div>
        \`;
      }

      function renderRightPanel() {
        const panel = document.getElementById('clinic-right-panel');
        document.getElementById('room-types-card').hidden = activeTab !== 'rooms';
        const typesPanel = document.getElementById('clinic-panel-types');
        panel.closest('aside').hidden = activeTab === 'types';
        typesPanel.closest('section').classList.toggle('col-span-full', activeTab === 'types');
        if (activeTab === 'types') {
          visitManager(typesPanel, updateTypeCount);
          return;
        }
        if (activeTab === 'fiscal' || activeTab === 'activities' || activeTab === 'billing') {
          const d = readDraftClinicFromForm();
          const regLine = formatRegistryLine(d.sanitaryRegistry, d.nimaCode);
          const activeActs = (d.economicActivities || []).filter(a => a.enabled);
          const invSeriesPreview = (d.separateSeriesByActivity && activeActs.length)
            ? activeActs.map(a => formatSeriesPrefix(a.invoicePrefix || d.invoicePrefix || 'F2026', d.seriesPeriodicity)).join(', ')
            : formatSeriesPrefix(d.invoicePrefix || 'F2026', d.seriesPeriodicity);
          const rectSeriesPreview = d.separateSeriesByActivity ? activeActs.map(a => formatSeriesPrefix(a.rectifyingPrefix, d.seriesPeriodicity)).join(', ') : formatSeriesPrefix(d.rectifyingPrefix || 'R2026', d.seriesPeriodicity);
          const recapSeriesPreview = d.separateSeriesByActivity ? activeActs.map(a => formatSeriesPrefix(a.recapPrefix, d.seriesPeriodicity)).join(', ') : formatSeriesPrefix(d.recapPrefix || 'REC2026', d.seriesPeriodicity);
          const quoteSeriesPreview = formatSeriesPrefix(d.quotePrefix || 'P2026', d.seriesPeriodicity);
          const periodTag = d.seriesPeriodicity === 'monthly' ? 'Mensuales' : 'Anuales';

          panel.innerHTML = \`
            <div class="space-y-0.5">
              <p class="text-label-sm uppercase tracking-wide text-light-outline">Vista previa documental</p>
              <h2 class="font-headline text-title-md text-light-on-surface">Cabecera en facturas y recetas</h2>
            </div>

            <div class="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40 space-y-gutter-sm text-body-sm">
              <div class="flex items-start gap-gutter-sm">
                \${d.logoDataUrl ? '<img src="' + d.logoDataUrl + '" alt="Logo" class="h-10 max-w-[100px] object-contain rounded shrink-0" />' : '<div class="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[20px]">storefront</span></div>'}
                <div class="min-w-0">
                  <p class="font-headline text-title-md text-light-on-surface leading-tight">\${escHtml(d.name || 'Nombre de la clínica')}</p>
                  <p class="text-label-sm text-light-on-surface-variant truncate">\${escHtml(d.legalName || 'Titular fiscal')}</p>
                  <p class="text-label-sm font-mono text-light-outline">CIF/NIF: \${escHtml(d.cif || '—')}</p>
                </div>
              </div>
              <div class="pt-gutter-xs border-t border-light-outline-variant space-y-0.5 text-label-md text-light-on-surface-variant">
                <p>\${escHtml(d.address || 'Dirección fiscal')}</p>
                <p class="font-mono text-label-sm">\${escHtml([d.phone, d.emergencyPhone ? ('Urg. ' + d.emergencyPhone) : ''].filter(Boolean).join(' · ') || '—')}</p>
                <p class="text-label-sm truncate">\${escHtml([d.email, d.website].filter(Boolean).join(' · ') || '—')}</p>
                \${regLine ? '<p class="text-[11px] font-mono text-light-outline">' + escHtml(regLine) + '</p>' : ''}
              </div>
              <div class="pt-gutter-xs border-t border-light-outline-variant space-y-0.5 text-[11px] text-light-outline">
                \${d.iban ? '<p class="font-mono truncate">IBAN: ' + escHtml(d.iban) + '</p>' : ''}
                <p class="font-mono">Series (\${periodTag}): \${escHtml(invSeriesPreview)}</p>
                <p class="font-mono">Rectif.: \${escHtml(rectSeriesPreview)} · Recap.: \${escHtml(recapSeriesPreview)} · Presup.: \${escHtml(quoteSeriesPreview)}</p>
                \${d.invoiceFooter ? '<p class="pt-1 leading-snug italic line-clamp-3">' + escHtml(d.invoiceFooter) + '</p>' : ''}
              </div>
            </div>

            <button type="button" id="preview-clinic-doc-btn" class="w-full h-9 rounded border border-light-outline-variant text-label-lg text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">print</span>
              <span>Ver ejemplo de documento PDF</span>
            </button>
          \`;
          document.getElementById('preview-clinic-doc-btn')?.addEventListener('click', () => {
            const cur = readDraftClinicFromForm();
            const curRegLine = formatRegistryLine(cur.sanitaryRegistry, cur.nimaCode);
            const prevLogo = state.clinic.logoDataUrl;
            state.clinic.logoDataUrl = cur.logoDataUrl;
            const sampleActs = (cur.economicActivities || []).filter(a => a.enabled);
            const samplePrefixRaw = (cur.separateSeriesByActivity && sampleActs.length) ? (sampleActs[0].invoicePrefix || cur.invoicePrefix || 'F2026') : (cur.invoicePrefix || 'F2026');
            openPreviewModal({
              title: 'Factura de muestra · ' + formatSeriesPrefix(samplePrefixRaw, cur.seriesPeriodicity) + '1043',
              subtitle: cur.legalName + ' · NIF/CIF ' + cur.cif + ' · ' + cur.address,
              html: \`
                <div class="grid grid-cols-2 gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                  <div class="space-y-0.5">
                    <p class="text-label-sm uppercase text-light-outline">Emisor</p>
                    <p class="font-semibold text-light-on-surface">\${escHtml(cur.name)}</p>
                    <p>\${escHtml(cur.legalName)} · <span class="font-mono">\${escHtml(cur.cif)}</span></p>
                    <p class="text-label-sm text-light-outline">\${escHtml(cur.address)}</p>
                    <p class="text-label-sm text-light-outline">\${escHtml([cur.phone, cur.website].filter(Boolean).join(' · '))}</p>
                  </div>
                  <div class="space-y-0.5">
                    <p class="text-label-sm uppercase text-light-outline">Datos bancarios y registros</p>
                    <p class="font-mono text-label-sm">\${escHtml(cur.iban || 'Sin IBAN configurado')}</p>
                    <p class="text-label-sm text-light-outline">\${escHtml(cur.billingEmail || cur.email || '')}</p>
                    \${curRegLine ? '<p class="text-label-sm font-mono text-light-outline">' + escHtml(curRegLine) + '</p>' : ''}
                  </div>
                </div>
                \${cur.invoiceFooter ? '<p class="text-[11px] leading-relaxed text-light-outline border-t border-light-outline-variant pt-gutter-sm">' + escHtml(cur.invoiceFooter) + '</p>' : ''}
              \`,
            });
            state.clinic.logoDataUrl = prevLogo;
          });
          renderActivitiesSummaryCard(d);
          return;
        }

        document.getElementById('activities-summary-card').hidden = true;

        // Panel derecho en Pestaña 4: Detalle de sala / zona
        const r = (state.rooms || []).find(x => x.id === selectedRoomId) || (state.rooms || [])[0];
        if (!r) {
          panel.innerHTML = '<p class="text-body-sm text-light-outline">Añade la primera sala o zona del centro.</p>';
          return;
        }
        const isActive = r.active !== false;
        const u = getRoomUsageCounts(r.name);
        panel.innerHTML = \`
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-sm text-[11px] font-medium \${roomTypeBadgeClass(r.type)}">\${escHtml(r.type)}</span>
              <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${isActive ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${isActive ? 'Activa' : 'Inactiva'}</span>
            </div>
            <h2 class="font-headline text-headline-md text-light-on-surface">\${escHtml(r.name)}</h2>
          </div>

          <div class="grid grid-cols-2 gap-gutter-xs border-y border-light-outline-variant py-gutter-sm text-center">
            <div class="p-gutter-xs rounded bg-light-surface-container-low">
              <p class="font-mono text-title-md text-light-on-surface">\${u.apts}</p>
              <p class="text-[11px] font-normal text-light-outline">Citas registradas</p>
            </div>
            <div class="p-gutter-xs rounded bg-light-surface-container-low">
              <p class="font-mono text-title-md text-light-on-surface">\${u.staff}</p>
              <p class="text-[11px] font-normal text-light-outline">Personal habitual</p>
            </div>
          </div>

          <div class="space-y-1.5 text-body-sm">
            <p class="flex justify-between gap-2"><span class="text-light-outline">Uso en Agenda de citas:</span><span class="text-light-on-surface">\${r.bookableInAgenda !== false ? 'Sí (seleccionable en Citas)' : 'No (zona interna)'}</span></p>
            <p class="flex justify-between gap-2"><span class="text-light-outline">Disponible en Personal:</span><span class="text-light-on-surface">\${isActive ? 'Sí (puesto habitual)' : 'No (oculta)'}</span></p>
          </div>

          \${r.notes ? \`<div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface-variant">
            <p class="text-label-sm text-light-outline mb-0.5">Equipamiento / Notas</p>
            <p>\${escHtml(r.notes)}</p>
          </div>\` : ''}

          <div class="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-xs">
            <button type="button" id="rp-edit-room-btn" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">edit</span>
              <span>Editar sala / zona</span>
            </button>
            <div class="grid grid-cols-2 gap-gutter-xs">
              <button type="button" id="rp-toggle-room-btn" class="h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">\${isActive ? 'visibility_off' : 'visibility'}</span>
                <span>\${isActive ? 'Desactivar' : 'Activar'}</span>
              </button>
              <button type="button" id="rp-del-room-btn" \${u.total > 0 ? 'disabled title="Tiene citas o empleados asignados; usa Desactivar para conservar el histórico"' : ''} class="h-8 rounded border border-light-outline-variant text-label-md \${u.total > 0 ? 'text-light-outline opacity-45 cursor-not-allowed' : 'text-status-cancelled-fg hover:bg-status-cancelled-bg/50'} inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">delete</span>
                <span>Eliminar</span>
              </button>
            </div>
          </div>
        \`;

        document.getElementById('rp-edit-room-btn')?.addEventListener('click', () => openRoomModal(r));
        document.getElementById('rp-toggle-room-btn')?.addEventListener('click', () => {
          const activeList = (state.rooms || []).filter(x => x.active !== false);
          if (r.active !== false && activeList.length <= 1) {
            if (window.showGlobalToast) window.showGlobalToast('Debe quedar al menos una sala o zona activa.');
            return;
          }
          r.active = r.active === false;
          saveState(state);
          renderRoomsSection();
          if (window.showGlobalToast) window.showGlobalToast(r.active ? ('Sala «' + r.name + '» activada.') : ('Sala «' + r.name + '» desactivada.'));
        });
        document.getElementById('rp-del-room-btn')?.addEventListener('click', () => {
          if (u.total > 0) return;
          if (!confirm('¿Eliminar la sala o zona «' + r.name + '»?')) return;
          state.rooms = (state.rooms || []).filter(x => x.id !== r.id);
          selectedRoomId = state.rooms[0]?.id || null;
          saveState(state);
          renderRoomsSection();
          if (window.showGlobalToast) window.showGlobalToast('Sala / zona eliminada.');
        });
      }

      function renderRoomsSection() {
        renderRoomTypeChips();
        renderRoomsList();
        renderRoomTypesManageList();
        renderRightPanel();
      }

      // Modal Nueva / Editar sala
      const roomModal = document.getElementById('room-modal');
      const rmTypeSel = document.getElementById('rm-type');
      const rmBookableCb = document.getElementById('rm-bookable');
      const rmErr = document.getElementById('rm-error');
      let isCreatingRoom = true;

      function populateRoomTypeSelect(selectedType) {
        const catalog = getRoomTypesCatalog();
        const names = catalog.map(t => t.name);
        if (selectedType && !names.includes(selectedType)) names.push(selectedType);
        rmTypeSel.innerHTML = names.map(n => \`<option value="\${escHtml(n)}">\${escHtml(n)}</option>\`).join('');
        rmTypeSel.value = selectedType && names.includes(selectedType) ? selectedType : (names[0] || 'Consulta');
      }

      rmTypeSel.addEventListener('change', () => {
        if (isCreatingRoom) {
          rmBookableCb.checked = !['Hospitalización', 'Recepción', 'Administración'].includes(rmTypeSel.value);
        }
      });

      function openRoomModal(existing) {
        const r = existing || null;
        isCreatingRoom = !r;
        rmErr.hidden = true;
        rmErr.textContent = '';
        const catalog = getRoomTypesCatalog();
        const defaultType = r ? r.type : (activeRoomTypeFilter !== 'all' ? activeRoomTypeFilter : (catalog[0]?.name || 'Consulta'));
        document.getElementById('room-modal-title').textContent = r ? ('Editar sala · ' + r.name) : 'Nueva sala / zona';
        document.getElementById('rm-id').value = r ? r.id : '';
        document.getElementById('rm-name').value = r ? r.name : '';
        populateRoomTypeSelect(defaultType);
        rmBookableCb.checked = r ? (r.bookableInAgenda !== false) : !['Hospitalización', 'Recepción', 'Administración'].includes(rmTypeSel.value);
        document.getElementById('rm-active').checked = r ? (r.active !== false) : true;
        document.getElementById('rm-notes').value = r ? (r.notes || '') : '';
        roomModal.hidden = false;
        setTimeout(() => document.getElementById('rm-name').focus(), 20);
      }

      const closeRoomModal = () => { roomModal.hidden = true; };
      document.getElementById('new-room-btn').addEventListener('click', () => openRoomModal(null));
      document.getElementById('close-room-modal-btn').addEventListener('click', closeRoomModal);
      document.getElementById('cancel-room-modal-btn').addEventListener('click', closeRoomModal);

      document.getElementById('room-form').addEventListener('submit', (e) => {
        e.preventDefault();
        rmErr.hidden = true;
        const id = document.getElementById('rm-id').value;
        const name = document.getElementById('rm-name').value.trim();
        if (!name) {
          rmErr.textContent = 'Indica un nombre para la sala o zona.';
          rmErr.hidden = false;
          return;
        }
        state.rooms = state.rooms || [];
        const dup = state.rooms.some(x => x.id !== id && x.name.trim().toLowerCase() === name.toLowerCase());
        if (dup) {
          rmErr.textContent = 'Ya existe una sala o zona con ese nombre.';
          rmErr.hidden = false;
          return;
        }
        const payload = {
          name,
          type: rmTypeSel.value,
          bookableInAgenda: rmBookableCb.checked,
          active: document.getElementById('rm-active').checked,
          notes: document.getElementById('rm-notes').value.trim(),
        };
        if (id) {
          const ex = state.rooms.find(x => x.id === id);
          if (ex) {
            const oldName = ex.name;
            Object.assign(ex, payload);
            if (oldName !== name) {
              (state.appointments || []).forEach(a => { if (a.room === oldName) a.room = name; });
              (state.staff || []).forEach(s => { if (s.room === oldName) s.room = name; });
            }
            selectedRoomId = ex.id;
          }
        } else {
          const created = { id: 'room-' + Date.now(), ...payload };
          state.rooms.push(created);
          selectedRoomId = created.id;
        }
        saveState(state);
        closeRoomModal();
        renderRoomsSection();
        if (window.showGlobalToast) window.showGlobalToast(id ? ('Sala actualizada: ' + name + '.') : ('Sala / zona añadida: ' + name + '.'));
      });

      // Modal Nuevo / Editar tipo de espacio
      const rtModal = document.getElementById('room-type-modal');
      const rtmNameInp = document.getElementById('rtm-name');
      const rtmErr = document.getElementById('rtm-error');

      function openRoomTypeModal(existingType) {
        const t = existingType || null;
        rtmErr.hidden = true;
        rtmErr.textContent = '';
        document.getElementById('room-type-modal-title').textContent = t ? ('Editar tipo · ' + t.name) : 'Nuevo tipo de espacio';
        document.getElementById('rtm-id').value = t ? t.id : '';
        rtmNameInp.value = t ? t.name : '';
        rtModal.hidden = false;
        setTimeout(() => rtmNameInp.focus(), 20);
      }

      const closeRtModal = () => { rtModal.hidden = true; };
      document.getElementById('new-room-type-btn').addEventListener('click', () => openRoomTypeModal(null));
      document.getElementById('close-room-type-modal-btn').addEventListener('click', closeRtModal);
      document.getElementById('cancel-room-type-modal-btn').addEventListener('click', closeRtModal);

      document.getElementById('room-type-form').addEventListener('submit', (e) => {
        e.preventDefault();
        rtmErr.hidden = true;
        const id = document.getElementById('rtm-id').value;
        const name = rtmNameInp.value.trim();
        if (!name) {
          rtmErr.textContent = 'Indica un nombre para el tipo de espacio.';
          rtmErr.hidden = false;
          return;
        }
        state.roomTypes = getRoomTypesCatalog();
        const dup = state.roomTypes.some(x => x.id !== id && x.name.trim().toLowerCase() === name.toLowerCase());
        if (dup) {
          rtmErr.textContent = 'Ya existe un tipo de espacio con ese nombre.';
          rtmErr.hidden = false;
          return;
        }
        if (id) {
          const ex = state.roomTypes.find(x => x.id === id);
          if (ex) {
            const oldName = ex.name;
            ex.name = name;
            (state.rooms || []).forEach(r => { if (r.type === oldName) r.type = name; });
            if (activeRoomTypeFilter === oldName) activeRoomTypeFilter = name;
          }
        } else {
          state.roomTypes.push({ id: 'rt-' + Date.now(), name });
          activeRoomTypeFilter = name;
        }
        saveState(state);
        closeRtModal();
        renderRoomsSection();
        if (window.showGlobalToast) window.showGlobalToast(id ? ('Tipo de espacio actualizado: ' + name + '.') : ('Tipo de espacio añadido: ' + name + '.'));
      });

      function setClinicTab(tab) {
        activeTab = (tab === 'types' || tab === 'rooms' || tab === 'activities' || tab === 'billing') ? tab : 'fiscal';
        document.querySelectorAll('.cl-tab-btn').forEach(btn => {
          const on = btn.dataset.cltab === activeTab;
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
          btn.className = 'cl-tab-btn pb-2.5 border-b-2 font-headline text-title-md inline-flex items-center gap-1.5 '
            + (on ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface');
        });
        document.getElementById('clinic-panel-fiscal').hidden = activeTab !== 'fiscal';
        document.getElementById('clinic-panel-activities').hidden = activeTab !== 'activities';
        document.getElementById('clinic-panel-billing').hidden = activeTab !== 'billing';
        document.getElementById('clinic-panel-rooms').hidden = activeTab !== 'rooms';
        document.getElementById('clinic-panel-types').hidden = activeTab !== 'types';
        document.getElementById('rooms-top-actions').hidden = activeTab !== 'rooms';
        renderRoomsSection();
      }
      document.querySelectorAll('.cl-tab-btn').forEach(b => b.addEventListener('click', () => setClinicTab(b.dataset.cltab)));

      document.getElementById('room-search-input').addEventListener('input', renderRoomsList);
      document.getElementById('room-status-filter').addEventListener('change', renderRoomsSection);

      populateFiscalForm();
      setClinicTab(activeTab);
    </script>
  </body>
</html>`;

writeScreen("screens/configuracion-clinica/ConfiguracionClinica.html", configClinicaHtml);
