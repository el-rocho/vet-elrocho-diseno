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
// 18. CONFIGURACIÓN · CLÍNICA (Pestañas: Datos fiscales y centro | Salas y zonas · 380px panel derecho)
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
                <div role="tablist" aria-label="Configuración de la clínica" class="flex items-center gap-gutter-xl">
                  <button type="button" role="tab" id="clinic-tab-fiscal" data-cltab="fiscal" aria-selected="true" class="cl-tab-btn pb-2.5 border-b-2 border-light-primary font-headline text-title-md text-light-primary inline-flex items-center gap-1.5">
                    <span>Datos fiscales y centro</span>
                  </button>
                  <button type="button" role="tab" id="clinic-tab-rooms" data-cltab="rooms" aria-selected="false" class="cl-tab-btn pb-2.5 border-b-2 border-transparent font-headline text-title-md text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5">
                    <span>Salas y zonas</span>
                    <span id="rooms-count-pill" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">0</span>
                  </button>
                </div>
                <div class="flex items-center gap-gutter-sm pb-2">
                  <button type="button" id="new-room-btn" hidden class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nueva sala / zona</span>
                  </button>
                </div>
              </div>

              <!-- PESTAÑA 1: Datos fiscales, identidad y logotipo -->
              <div id="clinic-panel-fiscal" role="tabpanel" aria-labelledby="clinic-tab-fiscal">
                <form id="clinic-fiscal-form" novalidate class="space-y-gutter-lg">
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
                        <p class="text-[11px] leading-[15px] font-normal text-light-outline">Formatos PNG, JPG, SVG o WebP (recomendado fondo transparente o blanco).</p>
                        <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <label for="cl-logo-file" class="h-8 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container inline-flex items-center gap-1 cursor-pointer">
                            <span class="material-symbols-outlined text-[16px]">upload</span>
                            <span>Subir logotipo</span>
                          </label>
                          <input id="cl-logo-file" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" class="visually-hidden" />
                          <button type="button" id="cl-sample-logo-btn" class="h-8 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1">
                            <span class="material-symbols-outlined text-[16px]">auto_awesome</span>
                            <span>Usar logo de ejemplo</span>
                          </button>
                          <button type="button" id="cl-remove-logo-btn" hidden class="h-8 px-gutter-sm rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg/50">Quitar</button>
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
                      <div>
                        <label for="cl-cif" class="block text-label-md text-light-on-surface mb-1">CIF / NIF <span class="text-status-urgent-fg">*</span></label>
                        <input id="cl-cif" type="text" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                        <p id="cl-cif-error" hidden class="text-label-sm text-status-urgent-fg mt-1"></p>
                      </div>
                      <div>
                        <label for="cl-registry" class="block text-label-md text-light-on-surface mb-1">Nº Registro sanitario / NIMA</label>
                        <input id="cl-registry" type="text" placeholder="Ej. CAM-28/0419 · NIMA 2800914201" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface" />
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
                  </div>

                  <!-- Bloque 3: Facturación y pie legal -->
                  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                    <h2 class="font-headline text-title-md text-light-on-surface">Facturación y textos legales</h2>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                      <div class="sm:col-span-3">
                        <label for="cl-iban" class="block text-label-md text-light-on-surface mb-1">IBAN para transferencias (mostrado en facturas y presupuestos)</label>
                        <input id="cl-iban" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                      </div>
                      <div>
                        <label for="cl-inv-prefix" class="block text-label-md text-light-on-surface mb-1">Serie de facturas</label>
                        <input id="cl-inv-prefix" type="text" placeholder="F-2026-" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                      </div>
                      <div>
                        <label for="cl-quote-prefix" class="block text-label-md text-light-on-surface mb-1">Serie de presupuestos</label>
                        <input id="cl-quote-prefix" type="text" placeholder="P-2026-" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-light-on-surface uppercase" />
                      </div>
                      <div class="sm:col-span-3">
                        <label for="cl-footer" class="block text-label-md text-light-on-surface mb-1">Pie legal y cláusula RGPD (facturas, presupuestos y recetas)</label>
                        <textarea id="cl-footer" rows="3" class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></textarea>
                      </div>
                    </div>
                    <div class="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                      <span id="cl-form-feedback" class="text-label-sm text-status-urgent-fg"></span>
                      <button type="submit" class="h-9 px-gutter-xl rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 ml-auto">
                        <span class="material-symbols-outlined text-[18px]">save</span>
                        <span>Guardar datos de la clínica</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              <!-- PESTAÑA 2: Salas y zonas del centro -->
              <div id="clinic-panel-rooms" role="tabpanel" aria-labelledby="clinic-tab-rooms" hidden class="space-y-gutter-md">
                <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <p class="text-body-sm text-light-outline">Las salas y zonas definidas aquí alimentan automáticamente los selectores de <strong>Citas</strong> y <strong>Equipo → Personal</strong>.</p>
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
                  <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.4fr)_150px_124px_86px_74px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span>Sala / Zona</span>
                    <span>Tipo</span>
                    <span>Agenda citas</span>
                    <span class="text-right">Uso</span>
                    <span class="text-right">Estado</span>
                  </div>
                  <div id="rooms-list" class="divide-y divide-light-outline-variant"></div>
                </div>
              </div>
            </section>

            <!-- Panel derecho (380px): Vista previa documental (Pestaña 1) / Detalle de sala (Pestaña 2) -->
            <aside id="clinic-right-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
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
            <input id="rm-name" type="text" required placeholder="Ej. Consulta Felina, Sala Rayos X..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary" />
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

${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

      let activeTab = urlParams.get('tab') === 'salas' ? 'rooms' : 'fiscal';
      let selectedRoomId = (state.rooms && state.rooms[0] ? state.rooms[0].id : null);
      let draftLogoDataUrl = (state.clinic && state.clinic.logoDataUrl) || '';

      const SAMPLE_LOGO_SVG = "data:image/svg+xml;utf8," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="72" viewBox="0 0 220 72">'
        + '<rect width="220" height="72" rx="10" fill="#006A60"/>'
        + '<circle cx="38" cy="36" r="18" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-dasharray="92 22"/>'
        + '<path d="M38 25V47M27 36H49" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/>'
        + '<text x="68" y="33" font-family="sans-serif" font-weight="700" font-size="18" fill="#FFFFFF">VetElRocho</text>'
        + '<text x="68" y="50" font-family="sans-serif" font-size="10.5" fill="#B2DFDB">Clínica veterinaria</text>'
        + '</svg>'
      );

      function composeClinicAddress(street, cp, city, province, country) {
        const cpCity = [cp, city].filter(Boolean).join(' ');
        const prov = (province && province.trim().toLowerCase() !== (city || '').trim().toLowerCase()) ? province.trim() : '';
        const extra = [cpCity, prov, (country && country.trim().toLowerCase() !== 'españa') ? country.trim() : ''].filter(Boolean).join(', ');
        return [street, extra].filter(Boolean).join(' · ');
      }

      function populateFiscalForm() {
        const c = state.clinic || {};
        draftLogoDataUrl = c.logoDataUrl || '';
        document.getElementById('cl-name').value = c.name || '';
        document.getElementById('cl-legal-name').value = c.legalName || '';
        document.getElementById('cl-cif').value = c.cif || '';
        document.getElementById('cl-registry').value = c.collegiateRegistry || '';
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
        document.getElementById('cl-inv-prefix').value = c.invoicePrefix || 'F-2026-';
        document.getElementById('cl-quote-prefix').value = c.quotePrefix || 'P-2026-';
        document.getElementById('cl-footer').value = c.invoiceFooter || '';
        syncLogoPreviewBox();
      }

      function syncLogoPreviewBox() {
        const img = document.getElementById('cl-logo-preview-img');
        const ph = document.getElementById('cl-logo-placeholder');
        const rmBtn = document.getElementById('cl-remove-logo-btn');
        if (draftLogoDataUrl) {
          img.src = draftLogoDataUrl;
          img.hidden = false;
          ph.hidden = true;
          rmBtn.hidden = false;
        } else {
          img.removeAttribute('src');
          img.hidden = true;
          ph.hidden = false;
          rmBtn.hidden = true;
        }
      }

      document.getElementById('cl-logo-file').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (file.size > 1500000) {
          document.getElementById('cl-form-feedback').textContent = 'La imagen supera 1,5 MB. Usa un logotipo más ligero.';
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          draftLogoDataUrl = String(reader.result || '');
          syncLogoPreviewBox();
          if (activeTab === 'fiscal') renderRightPanel();
        };
        reader.readAsDataURL(file);
        e.target.value = '';
      });
      document.getElementById('cl-sample-logo-btn').addEventListener('click', () => {
        draftLogoDataUrl = SAMPLE_LOGO_SVG;
        syncLogoPreviewBox();
        if (activeTab === 'fiscal') renderRightPanel();
      });
      document.getElementById('cl-remove-logo-btn').addEventListener('click', () => {
        draftLogoDataUrl = '';
        syncLogoPreviewBox();
        if (activeTab === 'fiscal') renderRightPanel();
      });

      function readDraftClinicFromForm() {
        const street = document.getElementById('cl-street').value.trim();
        const cp = document.getElementById('cl-cp').value.trim();
        const city = document.getElementById('cl-city').value.trim();
        const province = document.getElementById('cl-province').value.trim();
        const country = document.getElementById('cl-country').value.trim() || 'España';
        return {
          name: document.getElementById('cl-name').value.trim(),
          legalName: document.getElementById('cl-legal-name').value.trim(),
          cif: document.getElementById('cl-cif').value.trim().toUpperCase(),
          collegiateRegistry: document.getElementById('cl-registry').value.trim(),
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
          quotePrefix: document.getElementById('cl-quote-prefix').value.trim().toUpperCase(),
          invoiceFooter: document.getElementById('cl-footer').value.trim(),
          logoDataUrl: draftLogoDataUrl,
        };
      }

      document.getElementById('clinic-fiscal-form').addEventListener('input', () => {
        document.getElementById('cl-cif-error').hidden = true;
        document.getElementById('cl-cif').setAttribute('aria-invalid', 'false');
        document.getElementById('cl-form-feedback').textContent = '';
        if (activeTab === 'fiscal') renderRightPanel();
      });

      document.getElementById('clinic-fiscal-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fb = document.getElementById('cl-form-feedback');
        const cifInp = document.getElementById('cl-cif');
        const cifErr = document.getElementById('cl-cif-error');
        fb.textContent = '';
        cifErr.hidden = true;
        const draft = readDraftClinicFromForm();
        if (!draft.name || !draft.legalName) {
          fb.textContent = 'Completa el nombre comercial y la razón social de la clínica.';
          return;
        }
        const cifCheck = validateSpanishTaxId(draft.cif);
        if (!cifCheck.valid) {
          cifInp.setAttribute('aria-invalid', 'true');
          cifErr.textContent = cifCheck.message;
          cifErr.hidden = false;
          fb.textContent = 'Revisa el CIF / NIF del centro.';
          cifInp.focus();
          return;
        }
        Object.assign(state.clinic, draft);
        saveState(state);
        syncHeaderActiveUser();
        renderRightPanel();
        if (window.showGlobalToast) window.showGlobalToast('Datos fiscales y logotipo de la clínica guardados.');
      });

      // --- Gestión de Salas y zonas ---
      function getRoomUsageCounts(roomName) {
        const apts = (state.appointments || []).filter(a => a.room === roomName).length;
        const staff = (state.staff || []).filter(s => s.room === roomName).length;
        return { apts, staff, total: apts + staff };
      }

      function roomTypeBadgeClass(type) {
        if (type === 'Consulta') return 'bg-light-secondary-container text-light-on-secondary-container';
        if (type === 'Quirófano') return 'bg-light-error-container text-light-on-error-container';
        if (type === 'Curas / Diagnóstico' || type === 'Laboratorio / Rayos X') return 'bg-status-consulting-bg text-status-consulting-fg';
        if (type === 'Hospitalización') return 'bg-status-waiting-bg text-status-waiting-fg';
        return 'bg-light-surface-container text-light-on-surface-variant';
      }

      function renderRoomsList() {
        const all = state.rooms || [];
        const activeCnt = all.filter(r => r.active !== false).length;
        document.getElementById('rooms-count-pill').textContent = String(activeCnt);

        const q = document.getElementById('room-search-input').value.trim().toLowerCase();
        const stFilter = document.getElementById('room-status-filter').value;
        const filtered = all.filter(r => {
          if (stFilter === 'active' && r.active === false) return false;
          if (stFilter === 'inactive' && r.active !== false) return false;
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
          return \`<button type="button" data-room-id="\${escHtml(r.id)}" class="room-row-btn w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_150px_124px_86px_74px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low/60'} \${isActive ? '' : 'opacity-65'}">
            <div class="min-w-0">
              <p class="text-body-md font-medium text-light-on-surface truncate">\${escHtml(r.name)}</p>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(r.notes || 'Sin notas')}</p>
            </div>
            <div class="min-w-0">
              <span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-medium truncate max-w-full \${roomTypeBadgeClass(r.type)}">\${escHtml(r.type)}</span>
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

      function renderRightPanel() {
        const panel = document.getElementById('clinic-right-panel');

        if (activeTab === 'fiscal') {
          const d = readDraftClinicFromForm();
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
                  <p class="text-label-sm text-light-on-surface-variant truncate">\${escHtml(d.legalName || 'Razón social')}</p>
                  <p class="text-label-sm font-mono text-light-outline">CIF/NIF: \${escHtml(d.cif || '—')}</p>
                </div>
              </div>
              <div class="pt-gutter-xs border-t border-light-outline-variant space-y-0.5 text-label-md text-light-on-surface-variant">
                <p>\${escHtml(d.address || 'Dirección fiscal')}</p>
                <p class="font-mono text-label-sm">\${escHtml([d.phone, d.emergencyPhone ? ('Urg. ' + d.emergencyPhone) : ''].filter(Boolean).join(' · ') || '—')}</p>
                <p class="text-label-sm truncate">\${escHtml([d.email, d.website].filter(Boolean).join(' · ') || '—')}</p>
                \${d.collegiateRegistry ? '<p class="text-[11px] font-mono text-light-outline">' + escHtml(d.collegiateRegistry) + '</p>' : ''}
              </div>
              <div class="pt-gutter-xs border-t border-light-outline-variant space-y-0.5 text-[11px] text-light-outline">
                \${d.iban ? '<p class="font-mono truncate">IBAN: ' + escHtml(d.iban) + '</p>' : ''}
                <p class="font-mono">Series: \${escHtml(d.invoicePrefix || 'F-')} / \${escHtml(d.quotePrefix || 'P-')}</p>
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
            const prevLogo = state.clinic.logoDataUrl;
            state.clinic.logoDataUrl = cur.logoDataUrl;
            openPreviewModal({
              title: 'Factura de muestra · ' + (cur.invoicePrefix || 'F-2026-') + '1043',
              subtitle: cur.legalName + ' · CIF ' + cur.cif + ' · ' + cur.address,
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
                    <p class="text-label-sm uppercase text-light-outline">Datos bancarios y registro</p>
                    <p class="font-mono text-label-sm">\${escHtml(cur.iban || 'Sin IBAN configurado')}</p>
                    <p class="text-label-sm text-light-outline">\${escHtml(cur.billingEmail || cur.email || '')}</p>
                    <p class="text-label-sm font-mono text-light-outline">\${escHtml(cur.collegiateRegistry || '')}</p>
                  </div>
                </div>
                \${cur.invoiceFooter ? '<p class="text-[11px] leading-relaxed text-light-outline border-t border-light-outline-variant pt-gutter-sm">' + escHtml(cur.invoiceFooter) + '</p>' : ''}
              \`,
            });
            state.clinic.logoDataUrl = prevLogo;
          });
          return;
        }

        // Panel derecho en Pestaña 2: Detalle de sala / zona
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
          renderRoomsList();
          renderRightPanel();
          if (window.showGlobalToast) window.showGlobalToast(r.active ? ('Sala «' + r.name + '» activada.') : ('Sala «' + r.name + '» desactivada.'));
        });
        document.getElementById('rp-del-room-btn')?.addEventListener('click', () => {
          if (u.total > 0) return;
          if (!confirm('¿Eliminar la sala o zona «' + r.name + '»?')) return;
          state.rooms = (state.rooms || []).filter(x => x.id !== r.id);
          selectedRoomId = state.rooms[0]?.id || null;
          saveState(state);
          renderRoomsList();
          renderRightPanel();
          if (window.showGlobalToast) window.showGlobalToast('Sala / zona eliminada.');
        });
      }

      // Modal Nueva / Editar sala
      const roomModal = document.getElementById('room-modal');
      const rmTypeSel = document.getElementById('rm-type');
      const rmBookableCb = document.getElementById('rm-bookable');
      const rmErr = document.getElementById('rm-error');
      let isCreatingRoom = true;

      rmTypeSel.innerHTML = ROOM_TYPES.map(t => \`<option value="\${escHtml(t)}">\${escHtml(t)}</option>\`).join('');
      rmTypeSel.addEventListener('change', () => {
        if (isCreatingRoom) {
          rmBookableCb.checked = !['Hospitalización', 'Recepción / Administración'].includes(rmTypeSel.value);
        }
      });

      function openRoomModal(existing) {
        const r = existing || null;
        isCreatingRoom = !r;
        rmErr.hidden = true;
        rmErr.textContent = '';
        document.getElementById('room-modal-title').textContent = r ? ('Editar sala · ' + r.name) : 'Nueva sala / zona';
        document.getElementById('rm-id').value = r ? r.id : '';
        document.getElementById('rm-name').value = r ? r.name : '';
        rmTypeSel.value = r ? (r.type || ROOM_TYPES[0]) : ROOM_TYPES[0];
        rmBookableCb.checked = r ? (r.bookableInAgenda !== false) : true;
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
        renderRoomsList();
        renderRightPanel();
        if (window.showGlobalToast) window.showGlobalToast(id ? ('Sala actualizada: ' + name + '.') : ('Sala / zona añadida: ' + name + '.'));
      });

      function setClinicTab(tab) {
        activeTab = tab === 'rooms' ? 'rooms' : 'fiscal';
        document.querySelectorAll('.cl-tab-btn').forEach(btn => {
          const on = btn.dataset.cltab === activeTab;
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
          btn.className = 'cl-tab-btn pb-2.5 border-b-2 font-headline text-title-md inline-flex items-center gap-1.5 '
            + (on ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface');
        });
        document.getElementById('clinic-panel-fiscal').hidden = activeTab !== 'fiscal';
        document.getElementById('clinic-panel-rooms').hidden = activeTab !== 'rooms';
        document.getElementById('new-room-btn').hidden = activeTab !== 'rooms';
        renderRoomsList();
        renderRightPanel();
      }
      document.querySelectorAll('.cl-tab-btn').forEach(b => b.addEventListener('click', () => setClinicTab(b.dataset.cltab)));

      document.getElementById('room-search-input').addEventListener('input', renderRoomsList);
      document.getElementById('room-status-filter').addEventListener('change', renderRoomsList);

      populateFiscalForm();
      setClinicTab(activeTab);
    </script>
  </body>
</html>`;

writeScreen("screens/configuracion-clinica/ConfiguracionClinica.html", configClinicaHtml);
