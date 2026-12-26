import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderHead,
  renderSidebar,
  renderHeader,
  renderCheckoutModalHtml,
  renderPreviewModalHtml,
  renderPetModalHtml,
  renderCoreRuntimeJs,
} from "./common_v2.mjs";
import { exportRxBook } from "./rx_book_export.mjs";
import { buildMedTransactionsData, exportMedRegisterBook } from "./med_books_export.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(__dirname, "../../prototype");
const qrLib = fs.readFileSync(new URL("../vendor/qrcode-generator.js", import.meta.url), "utf8");

function writeScreen(relPath, html) {
  const full = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
  console.log("Generated:", relPath, Buffer.byteLength(html, "utf8"), "bytes");
}

// ============================================================================
// 5. CLIENTES (380px detail panel · xl:grid compact · pagination · debt + edit + add pet)
// ============================================================================
const clientesHtml = `${renderHead("Clientes")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("clientes")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div class="flex items-center gap-gutter-sm">
                  <h1 class="font-headline text-headline-lg text-light-on-surface">Clientes</h1>
                  <span id="clients-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-md font-mono">0 clientes</span>
                </div>
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <input id="client-filter-input" type="search" placeholder="Nombre, DNI, teléfono o mascota..." class="h-9 w-64 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                  <select id="client-status-filter" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                    <option value="all">Todos</option>
                    <optgroup label="Tipo de cliente">
                      <option value="Particular">Particular</option>
                      <option value="Empresa">Empresa</option>
                      <option value="Núcleo zoológico">Núcleo zoológico</option>
                      <option value="Refugio / Protectora">Refugio / Protectora</option>
                    </optgroup>
                    <optgroup label="Saldo y estado">
                      <option value="debt">Con deuda pendiente</option>
                      <option value="Plan activo">Plan activo</option>
                      <option value="Cita próxima">Cita próxima</option>
                      <option value="Activo">Activo</option>
                    </optgroup>
                  </select>
                  <button type="button" id="new-client-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">person_add</span>
                    <span>Nuevo cliente</span>
                  </button>
                </div>
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.2fr)_120px_minmax(0,1fr)_96px_110px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                  <span>Cliente / Entidad</span>
                  <span>Teléfono</span>
                  <span>Mascotas</span>
                  <span class="text-right">Saldo</span>
                  <span class="text-right">Estado</span>
                </div>
                <div id="clients-list" class="divide-y divide-light-outline-variant"></div>
                <div id="clients-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
              </div>
            </section>

            <!-- Panel derecho (380px) -->
            <aside id="client-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-lg"></aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Nuevo / Editar cliente (organizado por pestañas) -->
    <div id="client-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="client-modal-title" class="w-full max-w-2xl max-h-[90vh] flex flex-col bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between shrink-0">
          <h2 id="client-modal-title" class="font-headline text-headline-md text-light-on-surface truncate">Nuevo cliente</h2>
          <button type="button" id="close-client-modal-btn" aria-label="Cerrar ficha de cliente" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low shrink-0"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>

        <!-- Pestañas de la ficha -->
        <div role="tablist" aria-label="Secciones de la ficha del cliente" class="px-gutter-xl border-b border-light-outline-variant bg-light-surface-container-low/50 flex items-center gap-gutter-lg overflow-x-auto shrink-0">
          <button type="button" role="tab" id="cm-tab-btn-general" data-cm-tab="general" aria-selected="true" aria-controls="cm-panel-general" class="cm-tab-btn py-2.5 border-b-2 border-light-primary text-label-lg text-light-primary inline-flex items-center gap-1.5 whitespace-nowrap">
            <span class="material-symbols-outlined text-[17px]">person</span>
            <span>Datos y contacto</span>
          </button>
          <button type="button" role="tab" id="cm-tab-btn-address" data-cm-tab="address" aria-selected="false" aria-controls="cm-panel-address" tabindex="-1" class="cm-tab-btn py-2.5 border-b-2 border-transparent text-label-lg text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5 whitespace-nowrap">
            <span class="material-symbols-outlined text-[17px]">location_on</span>
            <span>Dirección y notas</span>
          </button>
          <button type="button" role="tab" id="cm-tab-btn-extra" data-cm-tab="extra" aria-selected="false" aria-controls="cm-panel-extra" tabindex="-1" class="cm-tab-btn py-2.5 border-b-2 border-transparent text-label-lg text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1.5 whitespace-nowrap">
            <span class="material-symbols-outlined text-[17px]">verified_user</span>
            <span>Seguro, origen y avisos</span>
          </button>
        </div>

        <form id="client-form" novalidate aria-labelledby="client-modal-title" class="flex-1 min-h-0 flex flex-col">
          <input type="hidden" id="cm-id" name="id" />
          <div id="cm-live-status" aria-live="polite" class="visually-hidden"></div>

          <div class="p-gutter-xl overflow-y-auto flex-1 space-y-gutter-md">
            <!-- Pestaña 1: Datos y contacto -->
            <div id="cm-panel-general" role="tabpanel" aria-labelledby="cm-tab-btn-general" class="space-y-gutter-md">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div class="sm:col-span-2">
                  <label for="cm-name" class="block text-label-md mb-1">Nombre completo / Entidad <span aria-hidden="true" class="text-status-urgent-fg">*</span></label>
                  <input id="cm-name" name="name" type="text" required autocomplete="name" placeholder="Ej. Carlos Mendoza / Protectora..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                </div>
                <div>
                  <label for="cm-dni" class="block text-label-md mb-1">DNI / NIF / NIE / CIF <span aria-hidden="true" class="text-status-urgent-fg">*</span></label>
                  <input id="cm-dni" name="dni" type="text" required autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="51903421B" aria-invalid="false" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm uppercase" />
                </div>
                <div>
                  <label for="cm-type" class="block text-label-md mb-1">Tipo</label>
                  <select id="cm-type" name="type" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                    <option value="Particular">Particular</option>
                    <option value="Empresa">Empresa</option>
                    <option value="Núcleo zoológico">Núcleo zoológico</option>
                    <option value="Refugio / Protectora">Refugio / Protectora</option>
                  </select>
                </div>
                <div class="sm:col-span-2 -mt-1 space-y-1.5">
                  <div class="flex items-start gap-2">
                    <input id="cm-foreign-id" name="foreignId" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                    <label for="cm-foreign-id" class="text-body-sm text-light-on-surface-variant cursor-pointer select-none">Identificación extranjera (desactivar validación de DNI / NIF / NIE / CIF)</label>
                  </div>
                  <p id="cm-dni-error" hidden class="text-label-sm text-status-urgent-fg flex items-start gap-1">
                    <span class="material-symbols-outlined text-[15px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                    <span id="cm-dni-error-text"></span>
                  </p>
                </div>
                <div class="sm:col-span-2">
                  <label for="cm-tariff" class="block text-label-md mb-1">Tarifa</label>
                  <select id="cm-tariff" name="tariffId" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                  <p id="cm-tariff-note" class="text-[11px] leading-[15px] text-light-outline mt-1">Se aplicará automáticamente en consultas, ventas, peluquería, hospitalización, lotes y presupuestos donde este cliente sea el pagador.</p>
                </div>
                <div class="sm:col-span-2 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/60 space-y-1.5">
                  <div class="flex flex-wrap items-center gap-x-gutter-xl gap-y-1.5">
                    <label id="cm-apply-irpf-wrap" for="cm-apply-irpf" class="inline-flex items-center gap-2 text-body-sm text-light-on-surface cursor-pointer select-none">
                      <input id="cm-apply-irpf" name="applyIrpf" type="checkbox" class="rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                      <span>Aplicar IRPF</span>
                    </label>
                    <label for="cm-monthly-billing" class="inline-flex items-center gap-2 text-body-sm text-light-on-surface cursor-pointer select-none">
                      <input id="cm-monthly-billing" name="monthlyRecapBilling" type="checkbox" class="rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                      <span>Facturación recapitulativa mensual</span>
                    </label>
                  </div>
                  <p id="cm-fiscal-auto-note" hidden class="text-[11px] leading-[15px] font-normal text-light-outline">Activadas automáticamente al no ser Particular; puedes desactivarlas manualmente si es necesario.</p>
                </div>
                <div>
                  <label for="cm-dob" class="block text-label-md mb-1">Fecha de nacimiento</label>
                  <input id="cm-dob" name="dob" type="date" autocomplete="bday" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm font-mono" />
                </div>
                <div>
                  <label for="cm-sex" class="block text-label-md mb-1">Sexo</label>
                  <select id="cm-sex" name="sex" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                    <option value="Sin especificar">Sin especificar</option>
                    <option value="Hombre">Hombre</option>
                    <option value="Mujer">Mujer</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
                <div>
                  <label for="cm-phone" class="block text-label-md mb-1">Teléfono <span aria-hidden="true" class="text-status-urgent-fg">*</span></label>
                  <input id="cm-phone" name="phone" type="tel" required autocomplete="tel" placeholder="600 123 456" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" />
                </div>
                <div>
                  <label for="cm-phone2" class="block text-label-md mb-1">Otro teléfono</label>
                  <input id="cm-phone2" name="phone2" type="tel" autocomplete="tel-national" placeholder="Fijo o contacto alternativo" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" />
                </div>
                <div class="sm:col-span-2">
                  <label for="cm-email" class="block text-label-md mb-1">Correo electrónico</label>
                  <input id="cm-email" name="email" type="email" autocomplete="email" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="correo@ejemplo.es" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                </div>
              </div>
            </div>

            <!-- Pestaña 2: Dirección y notas -->
            <div id="cm-panel-address" role="tabpanel" aria-labelledby="cm-tab-btn-address" hidden class="space-y-gutter-md">
              <div class="grid grid-cols-1 sm:grid-cols-6 gap-gutter-md">
                <div class="sm:col-span-6">
                  <label for="cm-address" class="block text-label-md mb-1">Dirección</label>
                  <input id="cm-address" name="address" type="text" autocomplete="street-address" placeholder="Calle, número, piso / puerta" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                </div>
                <div class="sm:col-span-2">
                  <label for="cm-postal-code" class="block text-label-md mb-1">Código postal</label>
                  <input id="cm-postal-code" name="postalCode" type="text" inputmode="numeric" maxlength="12" autocomplete="postal-code" placeholder="28009" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" />
                </div>
                <div class="sm:col-span-4">
                  <label for="cm-city" class="block text-label-md mb-1">Localidad</label>
                  <input id="cm-city" name="city" type="text" autocomplete="address-level2" placeholder="Madrid" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                </div>
                <div class="sm:col-span-3">
                  <label for="cm-province" class="block text-label-md mb-1">Provincia</label>
                  <input id="cm-province" name="province" type="text" autocomplete="address-level1" placeholder="Madrid" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                </div>
                <div class="sm:col-span-3">
                  <label for="cm-country" class="block text-label-md mb-1">País</label>
                  <input id="cm-country" name="country" type="text" list="cm-country-list" autocomplete="country-name" placeholder="España" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                  <datalist id="cm-country-list">
                    <option value="España"></option>
                    <option value="Portugal"></option>
                    <option value="Francia"></option>
                    <option value="Andorra"></option>
                    <option value="Reino Unido"></option>
                    <option value="Alemania"></option>
                    <option value="Italia"></option>
                    <option value="Países Bajos"></option>
                    <option value="Bélgica"></option>
                    <option value="Estados Unidos"></option>
                  </datalist>
                </div>
                <div class="sm:col-span-6">
                  <label for="cm-notes" class="block text-label-md mb-1">Notas de recepción</label>
                  <textarea id="cm-notes" name="notes" rows="3" placeholder="Preferencias de contacto, personas autorizadas, avisos administrativos..." class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></textarea>
                </div>
              </div>
            </div>

            <!-- Pestaña 3: Seguro, origen y RGPD -->
            <div id="cm-panel-extra" role="tabpanel" aria-labelledby="cm-tab-btn-extra" hidden class="space-y-gutter-lg">
              <fieldset class="space-y-gutter-sm">
                <legend class="text-label-sm uppercase tracking-wide text-light-outline mb-1">Seguro veterinario</legend>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div>
                    <label for="cm-insurer" class="block text-label-md mb-1">Aseguradora</label>
                    <input id="cm-insurer" name="insurer" type="text" placeholder="Ej. Mapfre Mascotas, Barkibu, Adeslas..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
                  </div>
                  <div>
                    <label for="cm-policy-number" class="block text-label-md mb-1">Número de póliza</label>
                    <input id="cm-policy-number" name="policyNumber" type="text" autocorrect="off" spellcheck="false" placeholder="Ej. MPF-2026-88412" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" />
                  </div>
                </div>
              </fieldset>

              <div class="border-t border-light-outline-variant pt-gutter-md">
                <label for="cm-referral-source" class="block text-label-md mb-1">¿Cómo nos ha conocido?</label>
                <select id="cm-referral-source" name="referralSource" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                  <option value="">Sin especificar</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Facebook">Facebook</option>
                  <option value="TikTok">TikTok</option>
                  <option value="Google">Google</option>
                  <option value="Anuncio en internet">Anuncio en internet</option>
                  <option value="Recomendación de un cliente o amigo">Recomendación de un cliente o amigo</option>
                  <option value="Derivado de otro veterinario">Derivado de otro veterinario</option>
                  <option value="Página web de la clínica">Página web de la clínica</option>
                  <option value="Clínica (cartel)">Clínica (cartel)</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>

              <fieldset class="border-t border-light-outline-variant pt-gutter-md space-y-gutter-sm">
                <legend class="text-label-sm uppercase tracking-wide text-light-outline mb-1">Protección de datos y consentimientos (RGPD)</legend>
                <div class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/60 flex flex-wrap items-center justify-between gap-2">
                  <label for="cm-rgpd" class="flex items-start gap-2.5 cursor-pointer flex-1 min-w-[220px]">
                    <input id="cm-rgpd" name="rgpdInformed" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                    <span class="text-body-sm text-light-on-surface">Ha sido informado del tratamiento RGPD de sus datos</span>
                  </label>
                  <label class="inline-flex items-center gap-1.5 text-label-sm text-light-outline shrink-0">
                    <span>Fecha:</span>
                    <input id="cm-rgpd-date" name="rgpdDate" type="date" class="h-7 px-2 rounded border border-light-outline-variant bg-white font-mono text-label-sm text-light-on-surface" />
                  </label>
                </div>
                <label for="cm-reminders" class="flex items-start gap-2.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/60 hover:bg-light-surface-container-low cursor-pointer">
                  <input id="cm-reminders" name="acceptsReminders" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                  <span class="text-body-sm text-light-on-surface">Recordatorios asistenciales <span class="text-light-outline">(citas, vacunas, desparasitaciones, revisiones, peluquería)</span></span>
                </label>
                <label for="cm-accepts-docs" class="flex items-start gap-2.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/60 hover:bg-light-surface-container-low cursor-pointer">
                  <input id="cm-accepts-docs" name="acceptsDocs" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                  <span class="text-body-sm text-light-on-surface">Envío electrónico de documentos <span class="text-light-outline">(facturas, presupuestos, informes y recetas)</span></span>
                </label>
                <label for="cm-accepts-marketing" class="flex items-start gap-2.5 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/60 hover:bg-light-surface-container-low cursor-pointer">
                  <input id="cm-accepts-marketing" name="acceptsMarketing" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                  <span class="text-body-sm text-light-on-surface">Comunicaciones comerciales y campañas <span class="text-light-outline">(consentimiento expreso)</span></span>
                </label>
              </fieldset>

              <fieldset class="border-t border-light-outline-variant pt-gutter-md space-y-gutter-sm">
                <legend class="text-label-sm uppercase tracking-wide text-light-outline mb-1">Preferencias de canales de aviso</legend>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div>
                    <label for="cm-preferred-channel" class="block text-label-md mb-1">Canal preferido</label>
                    <select id="cm-preferred-channel" name="preferredChannel" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                      <option value="default">Según configuración de la clínica</option>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="telegram">Telegram</option>
                      <option value="email">Correo electrónico</option>
                      <option value="none">Solo llamada telefónica (sin avisos)</option>
                    </select>
                  </div>
                  <div>
                    <label for="cm-whatsapp-phone" class="block text-label-md mb-1">WhatsApp alternativo (opcional)</label>
                    <input id="cm-whatsapp-phone" name="whatsappPhone" type="tel" autocomplete="tel" placeholder="Si difiere del teléfono principal" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" />
                  </div>
                </div>
                <p id="cm-channel-hint" hidden class="text-label-sm text-status-waiting-fg flex items-start gap-1">
                  <span class="material-symbols-outlined text-[15px] shrink-0 mt-0.5" aria-hidden="true">info</span>
                  <span id="cm-channel-hint-text"></span>
                </p>

                <div class="p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center justify-between gap-2">
                  <div class="min-w-0">
                    <p class="text-label-md text-light-on-surface inline-flex items-center gap-1.5">
                      <span class="material-symbols-outlined text-[16px] text-sky-700">send</span>
                      <span>Telegram</span>
                      <span id="cm-tg-status-pill" class="px-1.5 py-0.5 rounded-sm text-[11px] bg-light-surface-container text-light-outline">No vinculado</span>
                    </p>
                    <p id="cm-tg-detail" class="text-label-sm text-light-outline mt-0.5">El cliente debe iniciar el bot una vez mediante QR o enlace único.</p>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" id="cm-tg-link-btn" class="h-8 px-3 rounded border border-light-outline-variant bg-white text-label-md text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">qr_code_2</span>
                      <span>Vincular Telegram</span>
                    </button>
                    <button type="button" id="cm-tg-unlink-btn" hidden class="h-8 px-2.5 rounded border border-light-outline-variant bg-white text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg">Desvincular</button>
                  </div>
                </div>
              </fieldset>
            </div>
          </div>

          <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/40 flex items-center justify-between gap-gutter-sm shrink-0">
            <span id="cm-form-feedback" class="text-label-sm text-status-urgent-fg truncate"></span>
            <div class="flex items-center gap-gutter-sm shrink-0">
              <button type="button" id="cancel-client-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg hover:bg-light-surface-container-low">Cancelar</button>
              <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar cliente</button>
            </div>
          </div>
        </form>
      </div>
    </div>

${renderPetModalHtml()}
${renderCheckoutModalHtml()}
${renderPreviewModalHtml()}

    <dialog id="client-telegram-dialog" closedby="any" aria-labelledby="tg-link-title" class="p-0 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface w-[min(460px,95vw)] backdrop:bg-light-on-surface/35"></dialog>

    <script>
${qrLib}
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

      const PAGE_SIZE = 6;
      const DETAIL_PET_PAGE_SIZE = 3;
      let currentPage = 1;
      let selectedClientId = urlParams.get('clientId') || state.clients[0]?.id || null;
      let detailPetSearch = '';
      let detailPetSpecies = 'all';
      let detailPetPage = 1;

      const CLIENT_TYPES = ['Particular', 'Empresa', 'Núcleo zoológico', 'Refugio / Protectora'];

      function clientTypeBadgeHtml(type, compact) {
        if (!type || type === 'Particular') return '';
        const cls = compact
          ? 'px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-[10px] font-semibold shrink-0'
          : 'px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm shrink-0';
        return '<span class="' + cls + '">' + escHtml(type) + '</span>';
      }

      function formatDobDisplay(iso) {
        if (!iso || !/^\\d{4}-\\d{2}-\\d{2}$/.test(iso)) return '';
        const [y, m, d] = iso.split('-');
        return d + '/' + m + '/' + y;
      }

      function getFilteredClients() {
        const q = document.getElementById('client-filter-input').value.trim().toLowerCase();
        const st = document.getElementById('client-status-filter').value;
        return state.clients.filter(c => {
          const pets = state.pets.filter(p => p.clientId === c.id);
          const debt = getClientPendingDebt(c.id);
          if (CLIENT_TYPES.includes(st) && c.type !== st) return false;
          if (st === 'debt' && debt <= 0) return false;
          if (['Plan activo', 'Cita próxima', 'Activo'].includes(st) && c.status !== st) return false;
          if (!q) return true;
          return c.name.toLowerCase().includes(q)
            || (c.phone || '').toLowerCase().includes(q)
            || (c.phone2 || '').toLowerCase().includes(q)
            || (c.dni || '').toLowerCase().includes(q)
            || (c.city || '').toLowerCase().includes(q)
            || (c.insurer || '').toLowerCase().includes(q)
            || (c.policyNumber || '').toLowerCase().includes(q)
            || pets.some(p => p.name.toLowerCase().includes(q) || (p.chip || '').toLowerCase().includes(q));
        });
      }

      function renderClients() {
        const rows = getFilteredClients();
        document.getElementById('clients-count').textContent = rows.length + (rows.length === 1 ? ' cliente' : ' clientes');
        const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;
        const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

        if (!rows.some(c => c.id === selectedClientId) && rows[0]) selectedClientId = rows[0].id;

        const list = document.getElementById('clients-list');
        list.innerHTML = pageRows.length ? pageRows.map(c => {
          const pets = state.pets.filter(p => p.clientId === c.id);
          const debt = getClientPendingDebt(c.id);
          const sel = c.id === selectedClientId;
          const cliTariff = getClientTariff(c);
          return \`<button type="button" data-cid="\${c.id}" class="cli-row w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.2fr)_120px_minmax(0,1fr)_96px_110px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/45' : 'hover:bg-light-surface-container-low/70'}">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <p class="text-title-md text-light-on-surface truncate">\${escHtml(c.name)}</p>
                \${clientTypeBadgeHtml(c.type, true)}
                \${cliTariff.isSpecial ? '<span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm text-[11px] font-medium bg-light-secondary-container text-light-on-secondary-container shrink-0" title="Tarifa especial asignada"><span class="material-symbols-outlined text-[12px]">sell</span><span>' + escHtml(cliTariff.tariff.name) + '</span></span>' : ''}
              </div>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(c.dni)}\${c.foreignId ? ' · Ext.' : ''}</p>
            </div>
            <span class="font-mono text-body-sm text-light-on-surface">\${escHtml(c.phone)}</span>
            <p class="text-body-sm text-light-on-surface-variant truncate">\${pets.length === 0 ? 'Sin mascotas' : (pets.length <= 3 ? pets.map(p => p.name).join(', ') : escHtml(pets.slice(0, 2).map(p => p.name).join(', ')) + ' <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-[11px]">+' + (pets.length - 2) + ' más</span>')}</p>
            <span class="font-mono text-label-md text-right \${debt > 0 ? 'text-status-waiting-fg font-semibold' : 'text-light-outline'}">\${debt > 0 ? fmtEuro(debt) : 'Al día'}</span>
            <div class="xl:text-right"><span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(c.status)}">\${escHtml(c.status)}</span></div>
          </button>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin clientes para este filtro.</div>';

        list.querySelectorAll('.cli-row').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedClientId = btn.dataset.cid;
            detailPetSearch = '';
            detailPetSpecies = 'all';
            detailPetPage = 1;
            renderClients();
          });
        });

        const pag = document.getElementById('clients-pagination');
        const start = rows.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
        const end = Math.min(rows.length, currentPage * PAGE_SIZE);
        pag.innerHTML = \`
          <span>Mostrando \${start}–\${end} de \${rows.length}</span>
          <div class="flex items-center gap-1">
            <button type="button" id="cli-prev" \${currentPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Anterior</button>
            <span class="px-2 font-mono text-label-sm">\${currentPage}/\${totalPages}</span>
            <button type="button" id="cli-next" \${currentPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Siguiente</button>
          </div>
        \`;
        document.getElementById('cli-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderClients(); } });
        document.getElementById('cli-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; renderClients(); } });
        renderDetail();
      }

      function renderDetail() {
        const c = state.clients.find(x => x.id === selectedClientId) || state.clients[0];
        if (!c) {
          const panel = document.getElementById('client-detail-panel');
          if (panel) panel.innerHTML = '<p class="text-body-sm text-light-outline">No hay clientes registrados. Crea un cliente nuevo o importa datos desde Configuración → Aplicación.</p>';
          return;
        }
        const pets = state.pets.filter(p => p.clientId === c.id);
        const apts = state.appointments.filter(a => a.clientId === c.id).slice(0, 4);
        const debt = getClientPendingDebt(c.id);

        const fullAddr = formatClientAddress(c);
        const dobTxt = formatDobDisplay(c.dob);
        const demoParts = [dobTxt ? 'Nac.: ' + dobTxt : '', (c.sex && c.sex !== 'Sin especificar') ? c.sex : ''].filter(Boolean);
        const cliTariff = getClientTariff(c);
        const tariffHtml = cliTariff.isInactiveAssigned
          ? '<span class="font-medium text-light-on-surface">' + escHtml(cliTariff.assignedTariff.name) + '</span> <span class="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] bg-status-waiting-bg text-status-waiting-fg font-medium">Desactivada · aplica PVP general</span>'
          : (cliTariff.isSpecial
            ? '<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[11px] font-semibold bg-light-secondary-container text-light-on-secondary-container"><span class="material-symbols-outlined text-[12px]">sell</span><span>' + escHtml(cliTariff.tariff.name) + '</span></span>'
            : '<span class="text-light-on-surface">' + escHtml(cliTariff.tariff.name) + '</span>');

        const panel = document.getElementById('client-detail-panel');
        panel.innerHTML = \`
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <h2 class="font-headline text-headline-md text-light-on-surface truncate">\${escHtml(c.name)}</h2>
                \${clientTypeBadgeHtml(c.type, false)}
              </div>
              <p class="text-label-md font-mono text-light-outline mt-0.5">\${escHtml(c.dni)}\${c.foreignId ? ' · ID extranjera' : ''} · \${escHtml(c.plan)}</p>
            </div>
            <button type="button" id="edit-client-btn" aria-label="Editar datos del cliente" class="h-8 px-gutter-md rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1 shrink-0">
              <span class="material-symbols-outlined text-[16px]">group</span><span>Cliente</span>
            </button>
          </div>

          <!-- Datos de contacto y ficha -->
          <div class="space-y-1 text-body-sm border-t border-light-outline-variant pt-gutter-md">
            <p><span class="text-light-outline">Tarifa:</span> \${tariffHtml}</p>
            <p><span class="text-light-outline">Teléfono:</span> <strong class="font-mono">\${escHtml(c.phone)}</strong>\${c.phone2 ? ' <span class="text-light-outline">· Alt.:</span> <span class="font-mono">' + escHtml(c.phone2) + '</span>' : ''}</p>
            <p><span class="text-light-outline">Email:</span> \${escHtml(c.email || '—')}</p>
            <p><span class="text-light-outline">Dirección:</span> \${escHtml(fullAddr || '—')}</p>
            \${demoParts.length ? '<p><span class="text-light-outline">Datos personales:</span> ' + escHtml(demoParts.join(' · ')) + '</p>' : ''}
            \${(c.insurer || c.policyNumber) ? '<p><span class="text-light-outline">Seguro:</span> ' + escHtml(c.insurer || 'Aseguradora sin indicar') + (c.policyNumber ? ' · <span class="font-mono">' + escHtml(c.policyNumber) + '</span>' : '') + '</p>' : ''}
            \${c.referralSource ? '<p><span class="text-light-outline">Origen:</span> ' + escHtml(c.referralSource) + '</p>' : ''}
            <div class="flex flex-wrap items-center gap-1.5 pt-1.5">
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium \${c.rgpdInformed ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container text-light-outline'}" title="\${c.rgpdDate ? 'Registrado el ' + escHtml(fmtNotifDateEs(c.rgpdDate)) : ''}">
                <span class="material-symbols-outlined text-[13px]">\${c.rgpdInformed ? 'verified_user' : 'gpp_maybe'}</span>
                <span>\${c.rgpdInformed ? 'RGPD informado' : 'RGPD pendiente'}</span>
              </span>
              \${(() => {
                const comm = getClientCommunicationSummary(c, 'care');
                const cls = comm.canSend ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container text-light-outline';
                const ico = comm.effectiveChannel === 'telegram' ? 'send' : (comm.effectiveChannel === 'email' ? 'mail' : (comm.effectiveChannel === 'whatsapp' ? 'chat' : 'notifications_off'));
                const label = comm.canSend ? ('Avisos: ' + comm.channelLabel + (comm.effectiveChannel === 'telegram' && c.telegramHandle ? ' (' + c.telegramHandle + ')' : '')) : (c.acceptsReminders ? 'Sin canal listo' : 'Sin avisos');
                return '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium ' + cls + '"><span class="material-symbols-outlined text-[13px]">' + ico + '</span><span>' + escHtml(label) + '</span></span>';
              })()}
              \${c.acceptsDocs ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium bg-status-consulting-bg text-status-consulting-fg"><span class="material-symbols-outlined text-[13px]">description</span><span>Docs. PDF</span></span>' : ''}
              \${c.acceptsMarketing ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium bg-status-waiting-bg text-status-waiting-fg"><span class="material-symbols-outlined text-[13px]">campaign</span><span>Comercial</span></span>' : ''}
              \${(!isCompanyClinic() && c.applyIrpf) ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium bg-light-secondary-container text-light-on-secondary-container"><span class="material-symbols-outlined text-[13px]">percent</span><span>IRPF aplicable</span></span>' : ''}
              \${c.monthlyRecapBilling ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium bg-light-secondary-container text-light-on-secondary-container"><span class="material-symbols-outlined text-[13px]">calendar_month</span><span>Facturación mensual</span></span>' : ''}
            </div>
          </div>

          <!-- Bloque Saldo / Deuda pendiente -->
          <div class="p-gutter-md rounded border border-light-outline-variant \${debt > 0 ? 'bg-status-waiting-bg/50' : 'bg-light-surface-container-low'} space-y-gutter-sm">
            <div class="flex items-center justify-between">
              <span class="text-label-md text-light-on-surface">Saldo / Deuda pendiente</span>
              <span class="font-mono text-title-md \${debt > 0 ? 'text-status-waiting-fg' : 'text-status-confirmed-fg'}">\${fmtEuro(debt)}</span>
            </div>
            <div class="flex items-center gap-gutter-xs">
              \${debt > 0 ? '<button type="button" id="cli-collect-debt-btn" class="flex-1 h-8 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container">Cobrar deuda</button>' : ''}
              <a href="../facturacion/Facturacion.html?clientId=\${c.id}" class="flex-1 h-8 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center">Ver facturas</a>
            </div>
          </div>

          <!-- Mascotas asociadas (paginadas de 3 en 3 + buscador por nombre y microchip cuando hay > 3) -->
          <div class="space-y-gutter-sm border-t border-light-outline-variant pt-gutter-md">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <h3 class="text-title-md text-light-on-surface">Mascotas asociadas (\${pets.length})</h3>
              <div class="flex items-center gap-1.5 shrink-0">
                \${(pets.length >= 2 || ['Refugio / Protectora', 'Protectora', 'Núcleo zoológico'].includes(c.type)) ? \`<a href="../operacion-lote/OperacionLote.html?clientId=\${encodeURIComponent(c.id)}&from=clientes" class="h-7 px-2 rounded border border-light-primary bg-light-secondary-container/35 text-label-sm text-light-primary hover:bg-light-secondary-container inline-flex items-center gap-0.5 shrink-0"><span class="material-symbols-outlined text-[14px]">layers</span><span>Consultas en Lote</span></a>\` : ''}
                <button type="button" id="cli-add-pet-btn" class="h-7 px-2 rounded border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-0.5 shrink-0">
                  <span class="material-symbols-outlined text-[14px]">add</span><span>Añadir mascota</span>
                </button>
              </div>
            </div>
            \${pets.length > DETAIL_PET_PAGE_SIZE ? \`<div class="grid grid-cols-[minmax(0,1fr)_96px] gap-1.5">
              <div class="flex items-center gap-1.5 h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant focus-within:bg-light-surface-container-lowest focus-within:border-light-primary">
                <span class="material-symbols-outlined text-[15px] text-light-outline shrink-0">search</span>
                <input id="detail-pet-search" type="search" value="\${escHtml(detailPetSearch)}" placeholder="Buscar nombre o chip..." class="min-w-0 flex-1 bg-transparent border-0 p-0 text-body-sm text-light-on-surface placeholder:text-light-outline focus:ring-0 focus:outline-none" />
              </div>
              <select id="detail-pet-species" aria-label="Filtrar mascotas por especie" class="h-8 px-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm text-light-on-surface">
                <option value="all" \${detailPetSpecies === 'all' ? 'selected' : ''}>Todas</option>
                \${[...new Set(pets.map(p => p.species))].sort((a, b) => a.localeCompare(b, 'es')).map(sp => '<option value="' + escHtml(sp) + '" ' + (detailPetSpecies === sp ? 'selected' : '') + '>' + escHtml(sp) + '</option>').join('')}
              </select>
            </div>\` : ''}
            <div id="detail-pets-cards" class="space-y-gutter-xs"></div>
            <div id="detail-pets-pager" hidden class="flex items-center justify-between pt-1 text-label-sm text-light-outline"></div>
          </div>

          <!-- Citas recientes -->
          <div class="space-y-gutter-sm border-t border-light-outline-variant pt-gutter-md">
            <div class="flex items-center justify-between">
              <h3 class="text-title-md text-light-on-surface">Historial de citas</h3>
              <a href="../cita/Cita.html?mode=new&clientId=\${c.id}" class="text-label-sm text-light-primary hover:underline">+ Nueva cita</a>
            </div>
            <div class="space-y-gutter-xs">
              \${apts.length ? apts.map(a => \`<a href="../cita/Cita.html?appointmentId=\${a.id}" class="block p-gutter-sm rounded border border-light-outline-variant hover:border-light-primary text-body-sm">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono text-label-sm text-light-on-surface">\${escHtml(a.date)} · \${escHtml(a.time)}</span>
                  <span class="px-1.5 py-0.5 rounded-sm text-[11px] font-semibold \${badgeClassFor(a.status)}">\${escHtml(a.status)}</span>
                </div>
                <p class="text-light-on-surface-variant truncate mt-0.5">\${escHtml(a.reason)}</p>
              </a>\`).join('') : '<p class="text-body-sm text-light-outline">Sin citas registradas.</p>'}
            </div>
          </div>

          <!-- Últimos avisos enviados -->
          \${(() => {
            const logs = getNotificationLog().filter(l => l.clientId === c.id).slice(0, 3);
            return \`<div class="space-y-gutter-sm border-t border-light-outline-variant pt-gutter-md">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-title-md text-light-on-surface">Últimos avisos</h3>
                <a href="../configuracion-avisos/ConfiguracionAvisos.html?tab=registro&clientId=\${encodeURIComponent(c.id)}" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline">Ver historial →</a>
              </div>
              \${logs.length ? '<div class="space-y-1.5">' + logs.map(l => {
                const stCls = (l.status === 'Confirmado' || l.status === 'Entregado' || l.status === 'Leído') ? 'bg-status-confirmed-bg text-status-confirmed-fg' : (l.status === 'Fallido' ? 'bg-status-cancelled-bg text-status-cancelled-fg' : (l.status === 'Omitido' ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-status-consulting-bg text-status-consulting-fg'));
                return '<a href="../configuracion-avisos/ConfiguracionAvisos.html?tab=registro&logId=' + encodeURIComponent(l.id) + '" target="_blank" rel="noopener noreferrer" class="block p-2 rounded border border-light-outline-variant hover:border-light-primary text-label-md"><div class="flex items-center justify-between gap-2"><span class="font-mono text-label-sm text-light-outline">' + escHtml(fmtNotifDateEs(l.dateIso)) + ' · ' + escHtml(notifChannelLabel(l.channel)) + '</span><span class="px-1.5 py-0.5 rounded-sm text-[11px] font-medium ' + stCls + '">' + escHtml(l.status) + '</span></div><p class="text-body-sm text-light-on-surface truncate mt-0.5">' + escHtml(l.type) + (l.petName ? ' · ' + escHtml(l.petName) : '') + '</p></a>';
              }).join('') + '</div>' : '<p class="text-body-sm text-light-outline">Sin avisos registrados todavía.</p>'}
            </div>\`;
          })()}

          \${c.notes ? \`<div class="border-t border-light-outline-variant pt-gutter-md"><h3 class="text-title-md text-light-on-surface mb-1">Notas de recepción</h3><p class="text-body-sm text-light-on-surface-variant">\${escHtml(c.notes)}</p></div>\` : ''}
        \`;

        function renderDetailPetsList() {
          const cardsEl = document.getElementById('detail-pets-cards');
          const pagerEl = document.getElementById('detail-pets-pager');
          if (!cardsEl) return;
          const q = detailPetSearch.trim().toLowerCase();
          const filtered = pets.filter(p => {
            if (detailPetSpecies !== 'all' && p.species !== detailPetSpecies) return false;
            if (!q) return true;
            return p.name.toLowerCase().includes(q) || (p.chip || '').toLowerCase().includes(q);
          });
          const totalPages = Math.max(1, Math.ceil(filtered.length / DETAIL_PET_PAGE_SIZE));
          if (detailPetPage > totalPages) detailPetPage = totalPages;
          const slice = filtered.slice((detailPetPage - 1) * DETAIL_PET_PAGE_SIZE, detailPetPage * DETAIL_PET_PAGE_SIZE);

          const canHistLink = canAction('clinicalWrite') || canModule('consultas');
          cardsEl.innerHTML = slice.length ? slice.map(p => \`<div class="p-gutter-sm rounded border border-light-outline-variant flex items-center justify-between gap-2">
            <div class="min-w-0">
              <p class="text-label-lg text-light-on-surface truncate">\${escHtml(p.name)} <span class="text-body-sm font-normal text-light-outline">· \${escHtml(p.species)}</span></p>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(p.chip)} · \${escHtml(p.breed)}</p>
            </div>
            \${canHistLink ? \`<a href="../historial-clinico/HistorialClinico.html?petId=\${p.id}&from=clientes" class="h-7 px-2 rounded border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center shrink-0">Historial clínico</a>\` : \`<a href="../mascotas/Mascotas.html?petId=\${p.id}" class="h-7 px-2 rounded border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center shrink-0">Ver ficha</a>\`}
          </div>\`).join('') : '<p class="text-body-sm text-light-outline py-1">Sin mascotas coincidentes.</p>';

          if (filtered.length > DETAIL_PET_PAGE_SIZE) {
            const start = (detailPetPage - 1) * DETAIL_PET_PAGE_SIZE + 1;
            const end = Math.min(filtered.length, detailPetPage * DETAIL_PET_PAGE_SIZE);
            pagerEl.hidden = false;
            pagerEl.innerHTML = \`
              <span class="font-mono">\${start}–\${end} de \${filtered.length}</span>
              <div class="flex items-center gap-1">
                <button type="button" id="dp-prev" \${detailPetPage <= 1 ? 'disabled' : ''} class="h-6 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Ant.</button>
                <span class="font-mono px-1">\${detailPetPage}/\${totalPages}</span>
                <button type="button" id="dp-next" \${detailPetPage >= totalPages ? 'disabled' : ''} class="h-6 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Sig.</button>
              </div>
            \`;
            document.getElementById('dp-prev')?.addEventListener('click', () => { if (detailPetPage > 1) { detailPetPage--; renderDetailPetsList(); } });
            document.getElementById('dp-next')?.addEventListener('click', () => { if (detailPetPage < totalPages) { detailPetPage++; renderDetailPetsList(); } });
          } else {
            pagerEl.hidden = true;
          }
        }
        renderDetailPetsList();

        document.getElementById('detail-pet-search')?.addEventListener('input', (e) => {
          detailPetSearch = e.target.value;
          detailPetPage = 1;
          renderDetailPetsList();
        });
        document.getElementById('detail-pet-species')?.addEventListener('change', (e) => {
          detailPetSpecies = e.target.value;
          detailPetPage = 1;
          renderDetailPetsList();
        });

        document.getElementById('edit-client-btn')?.addEventListener('click', () => openClientModal(c));
        document.getElementById('cli-add-pet-btn')?.addEventListener('click', () => {
          openUnifiedPetModal({ defaultClientId: c.id, onSaved: () => { renderClients(); } });
        });
        document.getElementById('cli-collect-debt-btn')?.addEventListener('click', () => {
          openCheckoutModal({
            payerClientId: c.id,
            ownerClientId: c.id,
            currentAmount: 0,
            onConfirmed: () => renderClients(),
          });
        });
      }

      const CM_TAB_KEYS = ['general', 'address', 'extra'];
      let activeClientModalTab = 'general';
      let cmDniTouched = false;

      function setClientModalTab(tabKey) {
        activeClientModalTab = CM_TAB_KEYS.includes(tabKey) ? tabKey : 'general';
        CM_TAB_KEYS.forEach(k => {
          const btn = document.getElementById('cm-tab-btn-' + k);
          const panel = document.getElementById('cm-panel-' + k);
          const isActive = k === activeClientModalTab;
          if (btn) {
            btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            btn.tabIndex = isActive ? 0 : -1;
            btn.className = 'cm-tab-btn py-2.5 border-b-2 text-label-lg inline-flex items-center gap-1.5 whitespace-nowrap '
              + (isActive ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface');
          }
          if (panel) panel.hidden = !isActive;
        });
      }

      document.querySelectorAll('.cm-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => setClientModalTab(btn.dataset.cmTab));
        btn.addEventListener('keydown', (e) => {
          const idx = CM_TAB_KEYS.indexOf(btn.dataset.cmTab);
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            const next = CM_TAB_KEYS[(idx + 1) % CM_TAB_KEYS.length];
            setClientModalTab(next);
            document.getElementById('cm-tab-btn-' + next)?.focus();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            const prev = CM_TAB_KEYS[(idx - 1 + CM_TAB_KEYS.length) % CM_TAB_KEYS.length];
            setClientModalTab(prev);
            document.getElementById('cm-tab-btn-' + prev)?.focus();
          }
        });
      });

      function clearClientDniError() {
        const dniInput = document.getElementById('cm-dni');
        const errWrap = document.getElementById('cm-dni-error');
        const errText = document.getElementById('cm-dni-error-text');
        dniInput.setCustomValidity('');
        dniInput.setAttribute('aria-invalid', 'false');
        dniInput.removeAttribute('aria-describedby');
        errWrap.hidden = true;
        errText.textContent = '';
      }

      function validateClientDniField(forceShow) {
        const dniInput = document.getElementById('cm-dni');
        const foreignCb = document.getElementById('cm-foreign-id');
        const errWrap = document.getElementById('cm-dni-error');
        const errText = document.getElementById('cm-dni-error-text');
        const live = document.getElementById('cm-live-status');
        const val = dniInput.value.trim();

        if (!val) {
          if (forceShow) {
            const msg = 'Introduce la identificación fiscal del cliente.';
            dniInput.setCustomValidity(msg);
            dniInput.setAttribute('aria-invalid', 'true');
            dniInput.setAttribute('aria-describedby', 'cm-dni-error');
            errText.textContent = msg;
            errWrap.hidden = false;
            live.textContent = msg;
          } else {
            clearClientDniError();
          }
          return false;
        }

        if (foreignCb.checked) {
          clearClientDniError();
          return true;
        }

        const res = validateSpanishTaxId(val);
        if (res.valid) {
          clearClientDniError();
          return true;
        }

        if (forceShow || cmDniTouched) {
          dniInput.setCustomValidity(res.message);
          dniInput.setAttribute('aria-invalid', 'true');
          dniInput.setAttribute('aria-describedby', 'cm-dni-error');
          errText.textContent = res.message;
          errWrap.hidden = false;
          live.textContent = res.message;
        }
        return false;
      }

      document.getElementById('client-form').addEventListener('input', (e) => {
        const el = e.target;
        if (!el || el.id === 'cm-dni' || el.getAttribute('aria-invalid') !== 'true') return;
        if (el.checkValidity()) {
          el.setAttribute('aria-invalid', 'false');
          document.getElementById('cm-form-feedback').textContent = '';
        }
      });

      document.getElementById('cm-dni').addEventListener('blur', () => {
        if (document.getElementById('cm-dni').value.trim()) cmDniTouched = true;
        validateClientDniField(false);
      });
      document.getElementById('cm-dni').addEventListener('input', () => {
        const dniInput = document.getElementById('cm-dni');
        if (dniInput.getAttribute('aria-invalid') === 'true') {
          const val = dniInput.value.trim();
          if (document.getElementById('cm-foreign-id').checked || (val && validateSpanishTaxId(val).valid)) {
            clearClientDniError();
            document.getElementById('cm-form-feedback').textContent = '';
          }
        }
      });
      document.getElementById('cm-foreign-id').addEventListener('change', (e) => {
        const dniInput = document.getElementById('cm-dni');
        dniInput.placeholder = e.target.checked ? 'Pasaporte o ID fiscal extranjero' : '51903421B';
        if (e.target.checked) {
          clearClientDniError();
          document.getElementById('cm-form-feedback').textContent = '';
        } else if (dniInput.value.trim()) {
          cmDniTouched = true;
          validateClientDniField(true);
        }
      });

      function isCompanyClinic() {
        return /Sociedad mercantil|Impuesto sobre Sociedades/i.test((state.clinic && state.clinic.legalForm) || '');
      }

      document.getElementById('cm-type').addEventListener('change', (e) => {
        const isEntity = e.target.value !== 'Particular';
        const company = isCompanyClinic();
        if (!company) document.getElementById('cm-apply-irpf').checked = isEntity;
        document.getElementById('cm-monthly-billing').checked = isEntity;
        const autoNote = document.getElementById('cm-fiscal-auto-note');
        autoNote.textContent = company
          ? 'Activada automáticamente al no ser Particular; puedes desactivarla manualmente si es necesario.'
          : 'Activadas automáticamente al no ser Particular; puedes desactivarlas manualmente si es necesario.';
        autoNote.hidden = !isEntity;
      });

      function openClientModal(client) {
        cmDniTouched = false;
        clearClientDniError();
        document.getElementById('cm-form-feedback').textContent = '';
        document.getElementById('client-form').querySelectorAll('[aria-invalid="true"]').forEach(el => el.setAttribute('aria-invalid', 'false'));

        const resolvedType = client ? (client.type === 'Protectora' ? 'Refugio / Protectora' : (client.type || 'Particular')) : 'Particular';
        const isEntity = resolvedType !== 'Particular';

        document.getElementById('client-modal-title').textContent = client ? 'Editar cliente · ' + client.name : 'Nuevo cliente';
        document.getElementById('cm-id').value = client ? client.id : '';
        document.getElementById('cm-name').value = client ? client.name : '';
        document.getElementById('cm-type').value = resolvedType;
        const tariffSel = document.getElementById('cm-tariff');
        const currentTariffId = (client && client.tariffId) ? client.tariffId : TARIFF_GENERAL_ID;
        const allTariffs = getTariffs();
        const visibleTariffs = allTariffs.filter(t => t.isDefault || t.active || t.id === currentTariffId);
        tariffSel.innerHTML = visibleTariffs.map(t => {
          const suffix = (!t.isDefault && !t.active) ? ' (Desactivada · aplica PVP general)' : '';
          return '<option value="' + escHtml(t.id) + '">' + escHtml(t.name + suffix) + '</option>';
        }).join('');
        tariffSel.value = visibleTariffs.some(t => t.id === currentTariffId) ? currentTariffId : TARIFF_GENERAL_ID;
        document.getElementById('cm-dni').value = client ? (client.dni || '') : '';
        document.getElementById('cm-foreign-id').checked = client ? !!client.foreignId : false;
        const company = isCompanyClinic();
        const irpfWrap = document.getElementById('cm-apply-irpf-wrap');
        if (irpfWrap) irpfWrap.hidden = company;
        document.getElementById('cm-apply-irpf').checked = client ? (client.applyIrpf !== undefined ? !!client.applyIrpf : (!company && isEntity)) : false;
        document.getElementById('cm-monthly-billing').checked = client ? (client.monthlyRecapBilling !== undefined ? !!client.monthlyRecapBilling : isEntity) : false;
        const autoNote = document.getElementById('cm-fiscal-auto-note');
        autoNote.textContent = company
          ? 'Activada automáticamente al no ser Particular; puedes desactivarla manualmente si es necesario.'
          : 'Activadas automáticamente al no ser Particular; puedes desactivarlas manualmente si es necesario.';
        autoNote.hidden = !isEntity;
        document.getElementById('cm-dni').placeholder = (client && client.foreignId) ? 'Pasaporte o ID fiscal extranjero' : '51903421B';
        document.getElementById('cm-dob').value = client ? (client.dob || '') : '';
        document.getElementById('cm-sex').value = client ? (client.sex || 'Sin especificar') : 'Sin especificar';
        document.getElementById('cm-phone').value = client ? (client.phone || '') : '';
        document.getElementById('cm-phone2').value = client ? (client.phone2 || '') : '';
        document.getElementById('cm-email').value = client ? (client.email || '') : '';
        document.getElementById('cm-address').value = client ? (client.address || '') : '';
        document.getElementById('cm-postal-code').value = client ? (client.postalCode || '') : '';
        document.getElementById('cm-city').value = client ? (client.city || '') : '';
        document.getElementById('cm-province').value = client ? (client.province || '') : '';
        document.getElementById('cm-country').value = client ? (client.country || 'España') : 'España';
        document.getElementById('cm-notes').value = client ? (client.notes || '') : '';
        document.getElementById('cm-insurer').value = client ? (client.insurer || '') : '';
        document.getElementById('cm-policy-number').value = client ? (client.policyNumber || '') : '';
        document.getElementById('cm-referral-source').value = client ? (client.referralSource || '') : '';
        document.getElementById('cm-rgpd').checked = client ? !!client.rgpdInformed : false;
        document.getElementById('cm-rgpd-date').value = client ? (client.rgpdDate || (client.rgpdInformed ? getTodayIso() : '')) : '';
        document.getElementById('cm-reminders').checked = client ? (client.acceptsReminders !== undefined ? !!client.acceptsReminders : true) : true;
        document.getElementById('cm-accepts-docs').checked = client ? (client.acceptsDocs !== undefined ? !!client.acceptsDocs : true) : true;
        document.getElementById('cm-accepts-marketing').checked = client ? !!client.acceptsMarketing : false;
        document.getElementById('cm-preferred-channel').value = client ? (client.preferredChannel || 'default') : 'default';
        document.getElementById('cm-whatsapp-phone').value = client ? (client.whatsappPhone || '') : '';
        draftTelegramState = {
          linked: client ? !!client.telegramLinked : false,
          handle: client ? (client.telegramHandle || '') : '',
          linkedAt: client ? (client.telegramLinkedAt || '') : '',
        };
        syncClientCommsUi();

        setClientModalTab('general');
        document.getElementById('client-modal').hidden = false;
      }

      let draftTelegramState = { linked: false, handle: '', linkedAt: '' };
      const tgDialog = document.getElementById('client-telegram-dialog');
      if (tgDialog && !('closedBy' in HTMLDialogElement.prototype)) {
        tgDialog.addEventListener('click', (e) => {
          if (e.target !== tgDialog) return;
          const r = tgDialog.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) tgDialog.close();
        });
      }

      function syncClientCommsUi() {
        const pill = document.getElementById('cm-tg-status-pill');
        const detail = document.getElementById('cm-tg-detail');
        const unlinkBtn = document.getElementById('cm-tg-unlink-btn');
        const linkBtn = document.getElementById('cm-tg-link-btn');
        if (draftTelegramState.linked) {
          pill.textContent = 'Vinculado · ' + (draftTelegramState.handle || 'Chat activo');
          pill.className = 'px-1.5 py-0.5 rounded-sm text-[11px] font-medium bg-status-confirmed-bg text-status-confirmed-fg';
          detail.textContent = 'Vinculado el ' + (draftTelegramState.linkedAt ? fmtNotifDateEs(draftTelegramState.linkedAt) : fmtNotifDateEs(getTodayIso())) + '. Listo para recibir avisos por Telegram.';
          unlinkBtn.hidden = false;
          linkBtn.querySelector('span:last-child').textContent = 'Generar nuevo QR';
        } else {
          pill.textContent = 'No vinculado';
          pill.className = 'px-1.5 py-0.5 rounded-sm text-[11px] bg-light-surface-container text-light-outline';
          detail.textContent = 'El cliente debe iniciar el bot una vez mediante QR en mostrador o enlace único.';
          unlinkBtn.hidden = true;
          linkBtn.querySelector('span:last-child').textContent = 'Vincular Telegram';
        }

        const pref = document.getElementById('cm-preferred-channel').value;
        const phone = document.getElementById('cm-whatsapp-phone').value.trim() || document.getElementById('cm-phone').value.trim();
        const email = document.getElementById('cm-email').value.trim();
        const hintEl = document.getElementById('cm-channel-hint');
        const hintTxt = document.getElementById('cm-channel-hint-text');
        const msgs = [];
        if (pref === 'whatsapp' && phone && !isSpanishMobilePhone(phone)) msgs.push('El teléfono ' + phone + ' no parece un móvil español; añade un WhatsApp alternativo si corresponde.');
        if (pref === 'telegram' && !draftTelegramState.linked) msgs.push('Has elegido Telegram como preferido, pero aún falta vincular el chat del cliente con el código QR.');
        if (pref === 'email' && !email) msgs.push('Has elegido Correo electrónico, pero la ficha todavía no tiene dirección de email.');
        if (msgs.length) {
          hintTxt.textContent = msgs.join(' ');
          hintEl.hidden = false;
        } else {
          hintEl.hidden = true;
        }
      }

      ['cm-preferred-channel', 'cm-whatsapp-phone', 'cm-phone', 'cm-email'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', syncClientCommsUi);
        document.getElementById(id)?.addEventListener('change', syncClientCommsUi);
      });
      document.getElementById('cm-rgpd')?.addEventListener('change', (e) => {
        const d = document.getElementById('cm-rgpd-date');
        if (e.target.checked && !d.value) d.value = getTodayIso();
      });
      document.getElementById('cm-tg-unlink-btn')?.addEventListener('click', () => {
        draftTelegramState = { linked: false, handle: '', linkedAt: '' };
        syncClientCommsUi();
      });
      document.getElementById('cm-tg-link-btn')?.addEventListener('click', () => {
        const cliName = document.getElementById('cm-name').value.trim() || 'este cliente';
        const cliId = document.getElementById('cm-id').value || 'nuevo';
        const link = generateTelegramLinkToken(cliId);
        let qrSvg = '';
        try {
          const qr = qrcode(0, 'M');
          qr.addData(link.deepLink);
          qr.make();
          qrSvg = qr.createSvgTag(4, 2);
        } catch (e) {}
        const slugHandle = '@' + cliName.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 18);
        tgDialog.innerHTML = \`
          <div class="p-gutter-lg space-y-gutter-md">
            <div class="flex items-start justify-between gap-2">
              <div>
                <h2 id="tg-link-title" class="font-headline text-title-md text-light-on-surface">Vincular Telegram · \${escHtml(cliName)}</h2>
                <p class="text-label-sm text-light-outline mt-0.5">Bot @\${escHtml(link.botUsername)} · Enlace válido \${link.expiresInMinutes} min</p>
              </div>
              <button type="button" id="tg-close-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant inline-flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
            </div>
            <div class="flex flex-col items-center gap-2 p-gutter-md rounded border border-light-outline-variant bg-white">
              <div class="w-44 h-44 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full">\${qrSvg}</div>
              <p class="text-label-sm text-light-outline text-center">Pide al cliente que escanee este código con la cámara y pulse <strong>Iniciar</strong> en Telegram.</p>
            </div>
            <div class="space-y-1">
              <label for="tg-deep-link" class="block text-label-sm text-light-outline">Enlace único de vinculación</label>
              <div class="flex gap-1.5">
                <input id="tg-deep-link" type="text" readonly value="\${escHtml(link.deepLink)}" class="flex-1 min-w-0 h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-label-md" />
                <button type="button" id="tg-copy-link-btn" class="h-9 px-3 rounded border border-light-outline-variant bg-white text-label-md hover:bg-light-surface-container-low shrink-0">Copiar</button>
              </div>
            </div>
            <div class="space-y-1 border-t border-light-outline-variant pt-gutter-sm">
              <label for="tg-confirm-handle" class="block text-label-sm text-light-outline">Confirmar vinculación recibida (usuario Telegram)</label>
              <div class="flex gap-2">
                <input id="tg-confirm-handle" type="text" value="\${escHtml(draftTelegramState.handle || slugHandle)}" class="flex-1 min-w-0 h-9 px-2.5 rounded border border-light-outline-variant bg-white font-mono text-body-sm" />
                <button type="button" id="tg-confirm-link-btn" class="h-9 px-3 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container shrink-0">Marcar vinculado</button>
              </div>
            </div>
          </div>
        \`;
        document.getElementById('tg-close-btn').onclick = () => tgDialog.close();
        document.getElementById('tg-copy-link-btn').onclick = () => {
          navigator.clipboard?.writeText(link.deepLink).catch(() => {});
          showGlobalToast('Enlace de Telegram copiado.');
        };
        document.getElementById('tg-confirm-link-btn').onclick = () => {
          const h = document.getElementById('tg-confirm-handle').value.trim();
          draftTelegramState = {
            linked: true,
            handle: h ? (h.startsWith('@') ? h : '@' + h) : slugHandle,
            linkedAt: getTodayIso(),
          };
          tgDialog.close();
          syncClientCommsUi();
          showGlobalToast('Telegram vinculado (' + draftTelegramState.handle + '). Recuerda guardar la ficha.');
        };
        tgDialog.showModal();
      });

      document.getElementById('new-client-btn').addEventListener('click', () => openClientModal(null));
      const closeCliModal = () => { document.getElementById('client-modal').hidden = true; };
      document.getElementById('close-client-modal-btn').addEventListener('click', closeCliModal);
      document.getElementById('cancel-client-modal-btn').addEventListener('click', closeCliModal);
      document.getElementById('client-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const feedback = document.getElementById('cm-form-feedback');
        feedback.textContent = '';

        const dniOk = validateClientDniField(true);
        const fields = [...form.querySelectorAll('input, select, textarea')];
        let firstInvalid = null;
        for (const field of fields) {
          if (field.type === 'hidden') continue;
          const valid = field.checkValidity();
          field.setAttribute('aria-invalid', valid ? 'false' : 'true');
          if (!valid && !firstInvalid) firstInvalid = field;
        }
        if (!dniOk && !firstInvalid) firstInvalid = document.getElementById('cm-dni');

        if (firstInvalid) {
          const panel = firstInvalid.closest('[role="tabpanel"]');
          if (panel) {
            const tabKey = panel.id.replace('cm-panel-', '');
            setClientModalTab(tabKey);
          }
          feedback.textContent = firstInvalid.validationMessage || 'Revisa los campos obligatorios marcados.';
          firstInvalid.focus();
          return;
        }

        const id = document.getElementById('cm-id').value;
        const foreignId = document.getElementById('cm-foreign-id').checked;
        const rawDni = document.getElementById('cm-dni').value.trim();
        const normalizedDni = foreignId ? rawDni : rawDni.toUpperCase().replace(/[\\s\\-./]/g, '');

        const payload = {
          name: document.getElementById('cm-name').value.trim(),
          type: document.getElementById('cm-type').value,
          tariffId: document.getElementById('cm-tariff').value || TARIFF_GENERAL_ID,
          dni: normalizedDni,
          foreignId,
          dob: document.getElementById('cm-dob').value,
          sex: document.getElementById('cm-sex').value,
          phone: document.getElementById('cm-phone').value.trim(),
          phone2: document.getElementById('cm-phone2').value.trim(),
          email: document.getElementById('cm-email').value.trim(),
          address: document.getElementById('cm-address').value.trim(),
          postalCode: document.getElementById('cm-postal-code').value.trim(),
          city: document.getElementById('cm-city').value.trim(),
          province: document.getElementById('cm-province').value.trim(),
          country: document.getElementById('cm-country').value.trim() || 'España',
          notes: document.getElementById('cm-notes').value.trim(),
          insurer: document.getElementById('cm-insurer').value.trim(),
          policyNumber: document.getElementById('cm-policy-number').value.trim(),
          referralSource: document.getElementById('cm-referral-source').value,
          rgpdInformed: document.getElementById('cm-rgpd').checked,
          rgpdDate: document.getElementById('cm-rgpd').checked ? (document.getElementById('cm-rgpd-date').value || getTodayIso()) : '',
          acceptsReminders: document.getElementById('cm-reminders').checked,
          acceptsDocs: document.getElementById('cm-accepts-docs').checked,
          acceptsMarketing: document.getElementById('cm-accepts-marketing').checked,
          preferredChannel: document.getElementById('cm-preferred-channel').value || 'default',
          whatsappPhone: document.getElementById('cm-whatsapp-phone').value.trim(),
          telegramLinked: !!draftTelegramState.linked,
          telegramHandle: draftTelegramState.linked ? draftTelegramState.handle : '',
          telegramLinkedAt: draftTelegramState.linked ? (draftTelegramState.linkedAt || getTodayIso()) : '',
          applyIrpf: isCompanyClinic()
            ? (id ? !!(state.clients.find(x => x.id === id)?.applyIrpf) : false)
            : document.getElementById('cm-apply-irpf').checked,
          monthlyRecapBilling: document.getElementById('cm-monthly-billing').checked,
        };
        if (id) {
          const existing = state.clients.find(x => x.id === id);
          if (existing) Object.assign(existing, payload);
          selectedClientId = id;
        } else {
          const created = { id: 'cli-' + Date.now(), plan: 'Sin plan', status: 'Activo', lastVisit: '—', nextVisit: '—', ...payload };
          state.clients.unshift(created);
          selectedClientId = created.id;
          currentPage = 1;
        }
        saveState(state);
        closeCliModal();
        renderClients();
      });

      document.getElementById('client-filter-input').addEventListener('input', () => { currentPage = 1; renderClients(); });
      document.getElementById('client-status-filter').addEventListener('change', () => { currentPage = 1; renderClients(); });

      renderClients();
    </script>
  </body>
</html>`;

writeScreen("screens/clientes/Clientes.html", clientesHtml);

// ============================================================================
// 6. MASCOTAS (380px detail panel · xl:grid compact · pagination · linked owner)
// ============================================================================
const mascotasHtml = `${renderHead("Mascotas")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("mascotas")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div class="flex items-center gap-gutter-sm">
                  <h1 class="font-headline text-headline-lg text-light-on-surface">Mascotas</h1>
                  <span id="pets-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-md font-mono">0 mascotas</span>
                </div>
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <input id="pet-search-input" type="search" placeholder="Mascota, chip, pasaporte o propietario..." class="h-9 w-64 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                  <select id="pet-habitat-filter" aria-label="Filtrar mascotas por hábitat o clasificación" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                    <option value="all">Todos los perfiles</option>
                    <optgroup label="Clasificación y manejo">
                      <option value="ppp">PPP (RD 287/2002)</option>
                      <option value="working">Actividad prof. / asistencia</option>
                      <option value="exit:Fallecido">Baja: Fallecido</option>
                      <option value="exit:Perdido">Baja: Perdido</option>
                      <option value="temp:Reactivo">Carácter: Reactivo</option>
                      <option value="temp:Miedoso">Carácter: Miedoso</option>
                      <option value="temp:Nervioso">Carácter: Nervioso</option>
                      <option value="temp:Tranquilo">Carácter: Tranquilo</option>
                    </optgroup>
                    <optgroup label="Hábitat / Actividad">
                      <option value="hab:Interior / Piso · Actividad baja">Interior / Piso · Actividad baja</option>
                      <option value="hab:Interior / Piso · Actividad moderada">Interior / Piso · Actividad moderada</option>
                      <option value="hab:Interior con paseos frecuentes · Actividad alta">Interior con paseos frecuentes · Actividad alta</option>
                      <option value="hab:Vivienda con jardín / Exterior controlado">Vivienda con jardín / Exterior controlado</option>
                      <option value="hab:Exterior / Rural · Actividad alta">Exterior / Rural · Actividad alta</option>
                      <option value="hab:Interior estricto (Indoor · sin salida)">Interior estricto (Indoor · sin salida)</option>
                      <option value="hab:Interior / Exterior (acceso libre)">Interior / Exterior (acceso libre)</option>
                      <option value="hab:Colectividad / Refugio / Residencia">Colectividad / Refugio / Residencia</option>
                    </optgroup>
                  </select>
                  <button type="button" id="new-pet-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nueva mascota</span>
                  </button>
                </div>
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div id="pet-species-tabs" class="flex flex-wrap gap-gutter-md px-gutter-lg pt-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/40"></div>
                <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.15fr)_90px_138px_minmax(0,0.95fr)_88px_132px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                  <span>Mascota</span><span>Especie</span><span>Microchip</span><span>Propietario</span><span>Últ. visita</span><span class="text-right">Carácter / Hábitat</span>
                </div>
                <div id="pets-list" class="divide-y divide-light-outline-variant"></div>
                <div id="pets-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
              </div>
            </section>

            <!-- Panel derecho (380px) -->
            <aside id="pet-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-lg"></aside>
          </div>
        </main>
      </div>
    </div>

${renderPetModalHtml()}

    <script>
${renderCoreRuntimeJs()}
      initShell();

      const PAGE_SIZE = 6;
      let currentPage = 1;
      let speciesTab = 'all';
      let selectedPetId = urlParams.get('petId') || state.pets[0]?.id || null;

      function renderSpeciesTabs() {
        const tabsEl = document.getElementById('pet-species-tabs');
        const catalogNames = getSpeciesCatalog().map(s => s.name);
        const presentNames = [...new Set(state.pets.map(p => p.species))];
        const allSp = [...new Set([...catalogNames, ...presentNames])];
        const visibleSp = allSp.filter(sp => presentNames.includes(sp) || ['Perro', 'Gato', 'Conejo', 'Ave', 'Roedor', 'Hurón', 'Reptil', 'Exótico'].includes(sp));
        const items = [{ key: 'all', label: 'Todas' }, ...visibleSp.map(sp => ({ key: sp, label: sp }))];
        tabsEl.innerHTML = items.map(it => {
          const on = speciesTab === it.key;
          return \`<button type="button" data-sp="\${escHtml(it.key)}" class="pet-tab-btn pb-gutter-sm border-b-2 text-label-lg whitespace-nowrap \${on ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'}">\${escHtml(it.label)}</button>\`;
        }).join('');
        tabsEl.querySelectorAll('.pet-tab-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            speciesTab = btn.dataset.sp;
            currentPage = 1;
            renderSpeciesTabs();
            renderPets();
          });
        });
      }

      function getFilteredPets() {
        const q = document.getElementById('pet-search-input').value.trim().toLowerCase();
        const hf = document.getElementById('pet-habitat-filter').value;
        return state.pets.filter(p => {
          const owner = getClientById(p.clientId);
          if (speciesTab !== 'all' && p.species !== speciesTab) return false;
          if (hf === 'ppp' && !p.isPpp) return false;
          if (hf === 'working' && !p.isWorkingDog) return false;
          if (hf.startsWith('exit:') && (p.exitReason || '') !== hf.slice(5)) return false;
          if (hf.startsWith('temp:') && (p.temperament || '-') !== hf.slice(5)) return false;
          if (hf.startsWith('hab:') && (p.habitat || '') !== hf.slice(4)) return false;
          if (!q) return true;
          return p.name.toLowerCase().includes(q)
            || (p.breed || '').toLowerCase().includes(q)
            || (p.chip || '').toLowerCase().includes(q)
            || (p.passport || '').toLowerCase().includes(q)
            || (p.coatColor || '').toLowerCase().includes(q)
            || (p.insurer || '').toLowerCase().includes(q)
            || (p.policyNumber || '').toLowerCase().includes(q)
            || owner.name.toLowerCase().includes(q);
        });
      }

      function renderPets() {
        const rows = getFilteredPets();
        document.getElementById('pets-count').textContent = rows.length + (rows.length === 1 ? ' mascota' : ' mascotas');
        const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;
        const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
        if (!rows.some(p => p.id === selectedPetId) && rows[0]) selectedPetId = rows[0].id;

        const list = document.getElementById('pets-list');
        list.innerHTML = pageRows.length ? pageRows.map(p => {
          const owner = getClientById(p.clientId);
          const sel = p.id === selectedPetId;
          const temp = p.temperament && p.temperament !== '-' ? p.temperament : '';
          const habShort = p.habitat ? p.habitat.split('·')[0].trim() : 'Sin especificar';
          const hospInfo = getActiveHospitalStayForPet(p.id);
          const hospTitle = hospInfo ? ('Hospitalizado' + (hospInfo.cage ? ' · ' + hospInfo.cage.code : '') + ' (' + hospInfo.stay.status + ')') : '';
          const exitBadge = p.exitReason === 'Fallecido'
            ? '<span title="Fallecido' + (p.exitDate ? ' · ' + escHtml(formatIsoDateEs(p.exitDate)) : '') + '" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container-highest text-light-on-surface-variant text-[10px] font-semibold shrink-0">Fallecido</span>'
            : (p.exitReason === 'Perdido'
              ? '<span title="Perdido' + (p.exitDate ? ' · ' + escHtml(formatIsoDateEs(p.exitDate)) : '') + '" class="px-1.5 py-0.5 rounded-sm bg-status-waiting-bg text-status-waiting-fg text-[10px] font-semibold shrink-0">Perdido</span>'
              : '');
          return \`<button type="button" data-pid="\${p.id}" class="pet-row w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.15fr)_90px_138px_minmax(0,0.95fr)_88px_132px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/45' : 'hover:bg-light-surface-container-low/70'} \${p.exitReason === 'Fallecido' ? 'opacity-70' : ''}">
            <div class="min-w-0">
              <div class="flex items-center flex-wrap gap-1">
                <p class="text-title-md text-light-on-surface truncate max-w-full">\${escHtml(p.name)}</p>
                \${exitBadge}
                \${hospInfo ? '<span title="' + escHtml(hospTitle) + '" class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold shrink-0 ' + hospitalStayPillClass(hospInfo.stay.status) + '"><span class="material-symbols-outlined text-[11px]" aria-hidden="true">local_hospital</span><span>Hosp.</span></span>' : ''}
                \${p.isPpp ? '<span class="px-1.5 py-0.5 rounded-sm bg-light-error-container text-light-on-error-container text-[10px] font-semibold shrink-0">PPP</span>' : ''}
                \${p.isWorkingDog ? '<span class="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-[10px] font-semibold shrink-0">Trabajo</span>' : ''}
              </div>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(p.breed)} · \${escHtml(p.age)}</p>
            </div>
            <div><span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-scheduled-bg text-status-scheduled-fg">\${escHtml(p.species)}</span></div>
            <span class="font-mono text-label-md text-light-on-surface-variant truncate">\${escHtml(p.chip)}</span>
            <p class="text-body-sm text-light-on-surface truncate">\${escHtml(owner.name)}</p>
            <span class="font-mono text-label-sm text-light-outline">\${escHtml(p.lastVisit)}</span>
            <div class="xl:text-right min-w-0">
              \${temp ? '<span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm ' + temperamentBadgeClass(temp) + '">' + escHtml(temp) + '</span>' : '<span class="text-label-sm text-light-outline truncate block">' + escHtml(habShort) + '</span>'}
            </div>
          </button>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin mascotas para este filtro.</div>';

        list.querySelectorAll('.pet-row').forEach(btn => {
          btn.addEventListener('click', () => { selectedPetId = btn.dataset.pid; renderPets(); });
        });

        const pag = document.getElementById('pets-pagination');
        const start = rows.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
        const end = Math.min(rows.length, currentPage * PAGE_SIZE);
        pag.innerHTML = \`
          <span>Mostrando \${start}–\${end} de \${rows.length}</span>
          <div class="flex items-center gap-1">
            <button type="button" id="pet-prev" \${currentPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Anterior</button>
            <span class="px-2 font-mono text-label-sm">\${currentPage}/\${totalPages}</span>
            <button type="button" id="pet-next" \${currentPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Siguiente</button>
          </div>
        \`;
        document.getElementById('pet-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderPets(); } });
        document.getElementById('pet-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; renderPets(); } });
        renderPetDetail();
      }

      function renderPetDetail() {
        const p = getPetById(selectedPetId) || state.pets[0];
        if (!p) {
          const panel = document.getElementById('pet-detail-panel');
          if (panel) panel.innerHTML = '<p class="text-body-sm text-light-outline">No hay mascotas registradas. Da de alta una mascota o importa datos desde Configuración → Aplicación.</p>';
          return;
        }
        const owner = getClientById(p.clientId);
        const temp = p.temperament && p.temperament !== '-' ? p.temperament : '';
        const hospInfo = getActiveHospitalStayForPet(p.id);
        const panel = document.getElementById('pet-detail-panel');
        panel.innerHTML = \`
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <h2 class="font-headline text-headline-md text-light-on-surface truncate">\${escHtml(p.name)}</h2>
                \${temp ? '<span class="px-2 py-0.5 rounded-sm text-label-sm ' + temperamentBadgeClass(temp) + '">' + escHtml(temp) + '</span>' : ''}
                \${p.isPpp ? '<span class="px-1.5 py-0.5 rounded-sm bg-light-error-container text-light-on-error-container text-label-sm">PPP</span>' : ''}
                \${p.isWorkingDog ? '<span class="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm">Actividad prof.</span>' : ''}
              </div>
              <p class="text-body-sm text-light-outline mt-0.5">\${escHtml(p.species)} · \${escHtml(p.breed)} · \${escHtml(p.sex)}\${p.neutered ? ' est.' : ''}</p>
            </div>
            <button type="button" id="edit-pet-btn" aria-label="Editar datos de la mascota" class="h-8 px-gutter-md rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1 shrink-0">
              <span class="material-symbols-outlined text-[16px]">pets</span><span>Mascota</span>
            </button>
          </div>

          \${p.exitReason ? \`<div id="pet-detail-exit-banner" class="flex items-center justify-between gap-2 px-gutter-md py-gutter-sm rounded \${p.exitReason === 'Fallecido' ? 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant' : 'bg-status-waiting-bg text-status-waiting-fg'} text-label-md">
            <span class="inline-flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[16px]">\${p.exitReason === 'Fallecido' ? 'sentiment_sad' : 'location_searching'}</span>
              <span>Baja · \${escHtml(p.exitReason)}</span>
            </span>
            \${p.exitDate ? '<span class="font-mono text-label-sm">' + escHtml(formatIsoDateEs(p.exitDate)) + '</span>' : ''}
          </div>\` : ''}

          \${activeFollowups(p.id).length ? \`<a id="pet-follow-link" href="../historial-clinico/HistorialClinico.html?petId=\${encodeURIComponent(p.id)}&from=mascotas&tab=seguimientos" class="flex items-center justify-between gap-2 rounded px-gutter-md py-gutter-sm bg-status-consulting-bg text-status-consulting-fg text-label-lg">En seguimiento (\${activeFollowups(p.id).length}) <span class="material-symbols-outlined">chevron_right</span></a>\` : ''}
          \${hospInfo ? \`<a id="pet-detail-hosp-badge" href="../hospitalizacion/Hospitalizacion.html?stayId=\${escHtml(hospInfo.stay.id)}" class="flex items-center justify-between gap-2 px-gutter-md py-gutter-sm rounded \${hospitalStayPillClass(hospInfo.stay.status)} hover:opacity-90 transition-opacity">
            <span class="inline-flex items-center gap-1.5 min-w-0 text-label-md">
              <span class="material-symbols-outlined text-[17px] shrink-0">local_hospital</span>
              <span class="truncate">Hospitalizado\${hospInfo.cage ? ' · ' + escHtml(hospInfo.cage.code) : ''} (\${escHtml(hospInfo.stay.status)})</span>
            </span>
            <span class="material-symbols-outlined text-[16px] shrink-0">arrow_forward</span>
          </a>\` : ''}

          \${(canAction('clinicalWrite') || canModule('consultas')) ? \`<a href="../historial-clinico/HistorialClinico.html?petId=\${p.id}&from=mascotas" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
            <span class="material-symbols-outlined text-[18px]">medical_information</span>
            <span>Abrir historial clínico</span>
          </a>\` : ''}

          <div class="grid grid-cols-2 gap-gutter-sm text-body-sm border-t border-light-outline-variant pt-gutter-md">
            <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Edad / Nacimiento</p><p class="font-medium">\${escHtml(p.age)}</p><p class="text-label-sm text-light-outline">\${escHtml(p.dob)}</p></div>
            <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Color de la capa</p><p class="font-medium text-light-on-surface">\${escHtml(p.coatColor || '—')}</p></div>
            <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Microchip / Anilla</p><p class="font-mono text-label-md truncate">\${escHtml(p.chip)}</p></div>
            <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Pasaporte</p><p class="font-mono text-label-md truncate">\${escHtml(p.passport || '—')}</p></div>
          </div>

          <div class="space-y-1 text-body-sm">
            <p><span class="text-light-outline">Hábitat / Actividad:</span> <span class="text-light-on-surface">\${escHtml(p.habitat || 'Sin especificar')}</span></p>
            \${p.diet ? '<p><span class="text-light-outline">Dieta actual:</span> <span class="text-light-on-surface">' + escHtml(p.diet) + '</span></p>' : ''}
            \${(p.insurer || p.policyNumber) ? '<p><span class="text-light-outline">Seguro:</span> <span class="text-light-on-surface">' + escHtml(p.insurer || 'Aseguradora sin indicar') + (p.policyNumber ? ' · <span class="font-mono">' + escHtml(p.policyNumber) + '</span>' : '') + '</span></p>' : ''}
            \${p.isWorkingDog ? '<p class="text-label-sm text-light-primary">Perro de actividad profesional, específica o asistencia (Ley 7/2023)</p>' : ''}
            \${p.isPpp ? '<p class="text-label-sm text-status-cancelled-fg">Perro potencialmente peligroso (PPP · RD 287/2002)</p>' : ''}
          </div>

          <div class="p-gutter-md rounded border border-light-outline-variant space-y-1">
            <p class="text-label-sm text-light-outline flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">group</span><span>Propietario</span></p>
            <a href="../clientes/Clientes.html?clientId=\${owner.id}" class="text-title-md text-light-primary hover:underline block">\${escHtml(owner.name)}</a>
            <p class="text-label-sm font-mono text-light-on-surface-variant">\${escHtml(owner.phone)} · \${escHtml(owner.dni)}</p>
          </div>

          <div class="space-y-1 text-body-sm">
            <p class="text-label-sm text-light-outline">Estado vacunal</p>
            <p class="text-light-on-surface">\${escHtml(p.vaccineStatus)}</p>
          </div>

          \${p.alerts ? \`<div class="p-gutter-md rounded bg-light-error-container text-light-on-error-container text-body-sm space-y-0.5"><p class="text-label-sm font-semibold flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">warning</span><span>Patologías crónicas, medicación, alertas y alergias</span></p><p>\${escHtml(p.alerts)}</p></div>\` : ''}
          \${p.behaviorNote ? \`<div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm space-y-0.5"><p class="text-label-sm text-light-outline">Notas</p><p class="text-light-on-surface-variant">\${escHtml(p.behaviorNote)}</p></div>\` : ''}

          <div class="pt-gutter-sm border-t border-light-outline-variant flex gap-gutter-xs">
            <a href="../cita/Cita.html?mode=new&petId=\${p.id}&clientId=\${owner.id}" class="flex-1 h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
              <span class="material-symbols-outlined text-[16px]">event</span><span>Nueva cita</span>
            </a>
          </div>
        \`;
        document.getElementById('edit-pet-btn')?.addEventListener('click', () => {
          openUnifiedPetModal({ petId: p.id, onSaved: () => { renderSpeciesTabs(); renderPets(); } });
        });
      }

      document.getElementById('new-pet-btn').addEventListener('click', () => {
        openUnifiedPetModal({ onSaved: (saved) => { selectedPetId = saved.id; currentPage = 1; renderSpeciesTabs(); renderPets(); } });
      });
      document.getElementById('pet-search-input').addEventListener('input', () => { currentPage = 1; renderPets(); });
      document.getElementById('pet-habitat-filter').addEventListener('change', () => { currentPage = 1; renderPets(); });

      renderSpeciesTabs();
      renderPets();
    </script>
  </body>
</html>`;

writeScreen("screens/mascotas/Mascotas.html", mascotasHtml);

// ============================================================================
// 7. VENTAS: listado común a todo el ancho y editor de mostrador.
import { billingList, billingDialogs } from './billing_list.mjs';
import { consultationBilling } from './consultation_billing.mjs';
import { consultationPdf } from './consultation_pdf.mjs';
import { consultationsView } from './consultations_view.mjs';
import { salesBilling, saleRow } from './sales_view.mjs';
const ventasHtml = `${renderHead("Ventas")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("ventas")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
${billingList(true)}
          <!-- VISTA 2: Vista completa de Nueva / Editar venta multi-línea (similar a Consulta / Visita · Conceptos y cobro) -->
          <div id="sale-editor-view" hidden class="space-y-gutter-lg">
            <div class="flex flex-wrap items-center justify-between gap-gutter-md">
              <div class="flex items-center gap-gutter-md min-w-0">
                <button type="button" id="back-to-sales-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center gap-1.5 shrink-0">
                  <span class="material-symbols-outlined text-[18px]">arrow_back</span>
                  <span>Ventas</span>
                </button>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <h1 id="se-heading" class="font-headline text-headline-lg text-light-on-surface">Nueva venta</h1>
                    <span id="se-status-badge" class="px-2 py-0.5 rounded-sm text-label-sm bg-status-scheduled-bg text-status-scheduled-fg">Borrador</span>
                    <a id="se-from-visit-badge" hidden href="#" class="px-2 py-0.5 rounded-sm text-label-sm bg-light-secondary-container text-light-on-secondary-container hover:underline inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">stethoscope</span><span id="se-from-visit-label"></span></a>
                  </div>
                  <p class="text-body-sm text-light-outline mt-0.5">Venta de productos y material en mostrador (los medicamentos veterinarios se aplican en Consulta / Visita).</p>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-gutter-xl items-start">
              <!-- Columna izquierda: Datos cliente/pagador + Multi-línea de conceptos -->
              <div class="min-w-0 space-y-gutter-lg">
                <!-- Bloque 1: Cliente, Mascota, Pagador y Profesional -->
                <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-md">
                  <h2 class="font-headline text-headline-md text-light-on-surface">1. Cliente, mascota, pagador y profesional</h2>
                  <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
                    <div class="relative">
                      <label for="se-client-search" class="block text-label-sm text-light-outline mb-1">Cliente (nombre, apellidos o DNI/CIF)</label>
                      <div class="flex items-center gap-1.5 h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20">
                        <span class="material-symbols-outlined text-[16px] text-light-outline shrink-0">group</span>
                        <input id="se-client-search" type="search" autocomplete="off" placeholder="Buscar cliente o paso..." class="min-w-0 flex-1 bg-transparent border-0 p-0 text-body-sm focus:ring-0 focus:outline-none" />
                      </div>
                      <div id="se-client-results" hidden class="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 divide-y divide-light-outline-variant"></div>
                    </div>

                    <div>
                      <label for="se-pet-select" class="block text-label-sm text-light-outline mb-1">Mascota asociada (opcional)</label>
                      <select id="se-pet-select" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                    </div>

                    <div class="relative">
                      <label for="se-payer-search" class="block text-label-sm text-light-outline mb-1">Cliente pagador (puede diferir del cliente)</label>
                      <div class="flex items-center gap-1.5 h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20">
                        <span class="material-symbols-outlined text-[16px] text-light-outline shrink-0">search</span>
                        <input id="se-payer-search" type="search" autocomplete="off" placeholder="Buscar pagador..." class="min-w-0 flex-1 bg-transparent border-0 p-0 text-body-sm focus:ring-0 focus:outline-none" />
                      </div>
                      <div id="se-payer-results" hidden class="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 divide-y divide-light-outline-variant"></div>
                      <p id="se-payer-diff-note" hidden class="text-label-sm text-status-waiting-fg mt-1">Pagador diferente al cliente titular</p>
                    </div>

                    <div>
                      <label for="se-staff-select" class="block text-label-sm text-light-outline mb-1">Profesional que atiende</label>
                      <select id="se-staff-select" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                    </div>
                  </div>
                </section>

                <!-- Bloque 2: Conceptos y líneas de venta (multi-línea) -->
                <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-lg">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <h2 class="font-headline text-headline-md text-light-on-surface">2. Conceptos y líneas de venta (<span id="se-lines-count">0</span>)</h2>
                      <span id="se-tariff-pill" hidden class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm font-medium"></span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                      <span id="se-global-disc-slot"></span>
                      <span class="text-label-sm text-light-outline">Añade tantos productos distintos como necesites</span>
                    </div>
                  </div>

                  <!-- Formulario de adición de líneas (mismo estilo que Consulta / Visita · Conceptos y cobro) -->
                  <form id="se-add-line-form" class="grid grid-cols-1 md:grid-cols-[138px_minmax(0,1fr)_68px_92px_66px_auto] gap-gutter-sm items-end">
                    <div>
                      <label for="se-cat-filter" class="block text-label-sm text-light-outline mb-1">Categoría</label>
                      <select id="se-cat-filter" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
                    </div>
                    <div>
                      <label for="se-prod-select" class="block text-label-sm text-light-outline mb-1">Producto del catálogo</label>
                      <select id="se-prod-select" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
                    </div>
                    <div>
                      <label for="se-qty" class="block text-label-sm text-light-outline mb-1">Ud.</label>
                      <input id="se-qty" type="number" min="1" value="1" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" />
                    </div>
                    <div>
                      <label for="se-pvp" class="block text-label-sm text-light-outline mb-1">PVP (€)</label>
                      <input id="se-pvp" type="number" step="0.01" min="0" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" />
                    </div>
                    <div>
                      <label for="se-iva" class="block text-label-sm text-light-outline mb-1">IVA</label>
                      <select id="se-iva" class="w-full h-9 px-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                        <option value="10">10%</option>
                        <option value="21">21%</option>
                      </select>
                    </div>
                    <button type="submit" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1 shrink-0">
                      <span class="material-symbols-outlined text-[18px]">add</span><span>Añadir</span>
                    </button>
                  </form>

                  <!-- Tabla multi-línea de conceptos -->
                  <div class="border border-light-outline-variant rounded-md overflow-hidden">
                    <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.5fr)_100px_86px_54px_108px_68px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline">
                      <span>Producto</span><span class="text-center">Cantidad</span><span class="text-right">PVP ud.</span><span class="text-right">IVA</span><span class="text-right">Importe</span><span></span>
                    </div>
                    <div id="se-lines-table" class="divide-y divide-light-outline-variant max-h-80 overflow-y-auto"></div>
                    <div id="se-lines-empty" hidden class="p-gutter-xl text-center text-body-sm text-light-outline">
                      Añade uno o varios productos usando el selector superior.
                    </div>
                  </div>

                  <div>
                    <label for="se-note" class="block text-label-sm text-light-outline mb-1">Notas de mostrador / observaciones</label>
                    <textarea id="se-note" rows="2" placeholder="Ej. Recogida en recepción, entrega con dieta recomendada..." class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm focus:bg-light-surface-container-lowest focus:border-light-primary"></textarea>
                  </div>
                </section>
              </div>

              <!-- Columna derecha (340px): Resumen + Desglose multi-IVA + Acciones independientes -->
              <aside class="space-y-gutter-lg">
                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                  <h2 class="font-headline text-title-md text-light-on-surface">Resumen de venta</h2>
                  <div class="space-y-1 text-body-sm">
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Cliente</span><span id="se-sum-client" class="font-medium text-right truncate">—</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Pagador</span><span id="se-sum-payer" class="text-right truncate">—</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Tarifa</span><span id="se-sum-tariff" class="text-right truncate">Tarifa general (PVP)</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Mascota</span><span id="se-sum-pet" class="text-right truncate">—</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Profesional</span><span id="se-sum-staff" class="text-right truncate">—</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Líneas / Unidades</span><span id="se-sum-units" class="font-mono text-right">0 / 0</span></div>
                  </div>

                  <div id="se-stock-warn" hidden class="p-gutter-sm rounded bg-status-waiting-bg text-status-waiting-fg text-label-md flex items-start gap-1.5">
                    <span class="material-symbols-outlined text-[16px] shrink-0 mt-0.5">inventory_2</span>
                    <span id="se-stock-warn-text"></span>
                  </div>

                  <div id="se-tax-breakdown" class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm"></div>

                  <div class="space-y-gutter-xs">
                    <p id="se-payment" class="text-label-md text-light-on-surface-variant"></p>
                    <div class="grid gap-gutter-xs">
                      <button type="button" id="se-gen-invoice-btn" class="h-9 rounded border border-light-primary text-label-md text-light-primary hover:bg-light-secondary-container/40">Generar factura</button>
                    </div>
                    <button type="button" id="se-checkout-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container flex items-center justify-center gap-1.5">
                      <span class="material-symbols-outlined text-[18px]">payments</span>
                      <span>Cobrar ahora</span>
                    </button>
                    <button type="button" id="se-delete-draft-btn" hidden class="w-full h-8 rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg inline-flex items-center justify-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">delete</span><span>Eliminar venta</span>
                    </button>
                  </div>

                  <div id="se-feedback" hidden class="p-gutter-sm rounded bg-status-confirmed-bg text-status-confirmed-fg text-label-md space-y-1.5">
                    <p id="se-feedback-msg"></p>
                    <a id="se-go-billing-link" href="../facturacion/Facturacion.html" class="inline-flex items-center gap-1 text-label-sm underline font-semibold">
                      <span class="material-symbols-outlined text-[14px]">receipt_long</span><span>Ver en Facturación</span>
                    </a>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>
    </div>

${renderCheckoutModalHtml()}
${billingDialogs(true)}
${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

${consultationBilling.toString()}
${consultationPdf.toString()}
${salesBilling.toString()}
${saleRow.toString()}
      // Editor state for full multi-line Nueva / Editar venta view
      let editingSale = null; // working copy: { id, isNew, clientId, payerClientId, petId, status, invoiceId, items: [], note }

      function showListView() {
        history.replaceState(null,'',location.pathname);
        editingSale=null;
        document.getElementById('sale-editor-view').hidden = true;
        document.getElementById('sales-list-view').hidden = false;
        renderSales();
      }

      function showEditorView(existingSale) {
        if (existingSale) {
          editingSale = { ...clone(existingSale), isNew: false };
        } else {
          if(!drafts.fresh())return;
          const now=new Date();let nextId;
          do {nextId='V-'+now.getFullYear()+'-'+String(state.nextSaleSeq++).padStart(3,'0');}while(state.sales.some(s=>s.id===nextId));
          editingSale = {
            id: nextId,
            isNew: true,
            date: now.toLocaleDateString('sv-SE'),
            time: now.toTimeString().slice(0,5),
            clientId: 'walkin',
            payerClientId: 'walkin',
            petId: null,
            staff: '',
            status: 'Borrador',
            invoiceId: null,
            items: [],
            note: '',
          };
        }
        if(!existingSale){const saved=clone(editingSale);delete saved.isNew;state.sales.unshift(saved);saveState(state);}
        history.replaceState(null,'','?saleId='+encodeURIComponent(editingSale.id));
        document.getElementById('sales-list-view').hidden = true;
        document.getElementById('sale-editor-view').hidden = false;
        document.getElementById('se-feedback').hidden = true;
        initEditorControls();
        renderEditor();
      }

      // Client / Payer alphabetical autocomplete helper for Sale Editor
      function bindSaleClientSearch(inputEl, resultsEl, getVal, onPick) {
        function renderOpts(q) {
          const term = (q || '').trim().toLowerCase();
          const all = [
            { id: 'walkin', name: 'Cliente de paso (Mostrador)', dni: 'SIN NIF' },
            ...[...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es')),
          ];
          const hits = (term ? all.filter(c => c.name.toLowerCase().includes(term) || (c.dni || '').toLowerCase().includes(term)) : all).slice(0, 8);
          resultsEl.innerHTML = hits.length ? hits.map(c => \`<button type="button" data-cid="\${c.id}" class="se-cli-opt w-full text-left px-2.5 py-1.5 hover:bg-light-surface-container-low flex items-center justify-between gap-2 \${c.id === getVal() ? 'bg-light-secondary-container/40' : ''}">
            <div class="min-w-0"><p class="text-body-sm font-medium truncate">\${escHtml(c.name)}</p><p class="text-label-sm font-mono text-light-outline">\${escHtml(c.dni || '—')}</p></div>
          </button>\`).join('') : '<div class="px-2 py-2 text-label-sm text-light-outline">Sin coincidencias.</div>';
          resultsEl.hidden = false;
          resultsEl.querySelectorAll('.se-cli-opt').forEach(b => {
            b.addEventListener('click', () => { resultsEl.hidden = true; onPick(b.dataset.cid); });
          });
        }
        inputEl.onfocus = () => { inputEl.select(); renderOpts(''); };
        inputEl.oninput = () => renderOpts(inputEl.value);
        document.addEventListener('click', (e) => {
          if (!resultsEl.hidden && !resultsEl.contains(e.target) && e.target !== inputEl) {
            resultsEl.hidden = true;
            inputEl.value = getClientById(getVal()).name;
          }
        });
      }

      function populateEditorCategoriesAndProducts() {
        const catSel = document.getElementById('se-cat-filter');
        catSel.innerHTML = '<option value="all">Todas</option>' + state.productCategories.map(c => \`<option value="\${escHtml(c)}">\${escHtml(c)}</option>\`).join('');
        populateEditorProducts();
      }

      function populateEditorProducts(preserveSelection) {
        const cat = document.getElementById('se-cat-filter').value;
        const prods = state.products.filter(p => cat === 'all' || p.category === cat);
        const sel = document.getElementById('se-prod-select');
        const prev = preserveSelection ? sel.value : null;
        const payerId = editingSale ? (editingSale.payerClientId || editingSale.clientId) : null;
        sel.innerHTML = prods.map(p => {
          const tp = resolveClientItemPrice(payerId, { kind: 'prod', itemId: p.id, area: 'prod', catalogPvp: p.pvp });
          const priceTxt = tp.applied ? fmtEuro(tp.price) + ' (PVP ' + fmtEuro(p.pvp) + ')' : fmtEuro(tp.price);
          return \`<option value="\${p.id}" data-pvp="\${tp.price}" data-catalog-pvp="\${p.pvp}" data-tariff-applied="\${tp.applied ? '1' : '0'}" data-tariff-id="\${escHtml(tp.tariffId || '')}" data-tariff-name="\${escHtml(tp.tariffName || '')}" data-iva="\${p.iva}">\${escHtml(p.name)} · \${priceTxt} (stock: \${p.stock})</option>\`;
        }).join('');
        const target = (prev && prods.find(p => p.id === prev)) || prods[0];
        if (target) {
          sel.value = target.id;
          if (!preserveSelection) {
            const opt = sel.selectedOptions[0];
            document.getElementById('se-pvp').value = Number(opt?.dataset.pvp ?? target.pvp).toFixed(2);
            const seIvaEl = document.getElementById('se-iva');
          if (seIvaEl) { seIvaEl.innerHTML = renderIvaOptionsHtml(target.iva ?? 21, { scope: 'sales', short: true }); seIvaEl.value = String(target.iva ?? 21); }
          }
        }
      }

      function populateEditorPets() {
        const pSel = document.getElementById('se-pet-select');
        if (!editingSale || editingSale.clientId === 'walkin') {
          pSel.innerHTML = '<option value="">Sin mascota asociada</option>';
          pSel.value = '';
          return;
        }
        const pets = state.pets.filter(p => p.clientId === editingSale.clientId).sort((a, b) => a.name.localeCompare(b.name, 'es'));
        pSel.innerHTML = '<option value="">Sin mascota asociada</option>' + pets.map(p => \`<option value="\${p.id}">\${escHtml(p.name)} (\${escHtml(p.species)} · \${escHtml(p.chip)})</option>\`).join('');
        pSel.value = editingSale.petId && pets.some(p => p.id === editingSale.petId) ? editingSale.petId : '';
      }

      function initEditorControls() {
        populateEditorCategoriesAndProducts();
        bindSaleClientSearch(
          document.getElementById('se-client-search'),
          document.getElementById('se-client-results'),
          () => editingSale.clientId,
          (cid) => {
            editingSale.clientId = cid;
            editingSale.payerClientId = cid;
            editingSale.petId = null;
            populateEditorPets();
            persistEditingSale();
            populateEditorProducts(false);
          }
        );
        bindSaleClientSearch(
          document.getElementById('se-payer-search'),
          document.getElementById('se-payer-results'),
          () => editingSale.payerClientId,
          (cid) => {
            editingSale.payerClientId = cid;
            persistEditingSale();
            populateEditorProducts(false);
          }
        );
        populateEditorPets();
        const staffSel = document.getElementById('se-staff-select');
        if (staffSel) {
          staffSel.innerHTML = buildStaffOptionsHtml(getActiveStaff(), editingSale.staff || '', { valueField: 'name', showRole: true, includeEmpty: true, emptyLabel: '— Seleccionar profesional —' });
          staffSel.value = editingSale.staff || '';
        }
        document.getElementById('se-note').value = editingSale.note || '';
      }

      function renderEditor() {
        if (!editingSale) return;
        const cli = getClientById(editingSale.clientId);
        const payer = getClientById(editingSale.payerClientId);
        const pet = editingSale.petId ? getPetById(editingSale.petId) : null;

        document.getElementById('se-heading').textContent = (editingSale.isNew ? 'Nueva venta' : drafts.locked(editingSale)?'Venta':'Editar venta') + ' · ' + editingSale.id;
        const stBadge = document.getElementById('se-status-badge');
        stBadge.textContent = editingSale.status;
        stBadge.className = 'px-2 py-0.5 rounded-sm text-label-sm ' + badgeClassFor(editingSale.status);
        const fvBadge = document.getElementById('se-from-visit-badge');
        if (fvBadge) {
          if (editingSale.fromVisitId) {
            fvBadge.hidden = false;
            fvBadge.href = '../consulta-visita/ConsultaVisita.html?visitId=' + encodeURIComponent(editingSale.fromVisitId) + '&tab=billing';
            document.getElementById('se-from-visit-label').textContent = 'Desde Consulta ' + editingSale.fromVisitId;
          } else {
            fvBadge.hidden = true;
          }
        }

        document.getElementById('se-client-search').value = cli.name;
        document.getElementById('se-payer-search').value = payer.name;
        document.getElementById('se-payer-diff-note').hidden = (editingSale.clientId === editingSale.payerClientId);
        const unsafe=salesBilling().index(state).find(r=>r.v.id===editingSale.id)?.unsafe;
        const doc=unsafe?null:drafts.docFor(editingSale),locked=unsafe||drafts.locked(editingSale);
        const remove=document.getElementById('se-delete-draft-btn');remove.hidden=false;
        remove.disabled=locked||!!drafts.paid(doc);
        remove.title=remove.disabled?'No se puede eliminar una venta facturada, compartida o con cobros.':'';

        document.getElementById('se-lines-count').textContent = String(editingSale.items.length);
        const sSlot = document.getElementById('se-global-disc-slot');
        if (sSlot) {
          sSlot.innerHTML = editingSale.items.length
            ? renderGlobalDiscountBtnHtml('id="se-global-disc-btn"', editingSale.items, locked, 'Descuento global')
            : '';
          document.getElementById('se-global-disc-btn')?.addEventListener('click', () => {
            if (locked || !editingSale.items.length) return;
            openGlobalDiscountModal({
              title: 'Descuento global de venta',
              subtitle: editingSale.items.length + (editingSale.items.length === 1 ? ' producto' : ' productos') + ' · Tarifa ' + fmtEuro(calcInvoiceBreakdown(editingSale.items).grossTotal),
              items: editingSale.items,
              paidAmount: drafts.paid(doc),
              onApply(res) {
                editingSale.items.forEach(it => applyDiscountToLine(it, res));
                persistEditingSale();
              },
            });
          });
        }
        const tbl = document.getElementById('se-lines-table');
        const empty = document.getElementById('se-lines-empty');
        if (!editingSale.items.length) {
          tbl.innerHTML = '';
          empty.hidden = false;
        } else {
          empty.hidden = true;
          tbl.innerHTML = editingSale.items.map((it, idx) => {
            const prod = state.products.find(p => p.id === it.prodId);
            const pr = calcLinePricing(it);
            const discMetaHtml = pr.hasDiscount
              ? \`<p class="text-[11px] text-status-confirmed-fg truncate flex items-center gap-1 mt-0.5"><span class="px-1.5 py-0 rounded-sm bg-status-confirmed-bg font-mono font-semibold">\${pr.discountPct >= 100 ? 'Gratis' : ('−' + fmtDiscountPct(pr.discountPct))}</span>\${pr.discountReason ? \`<span class="text-light-outline truncate">· \${escHtml(pr.discountReason)}</span>\` : ''}</p>\`
              : '';
            const priceHtml = pr.hasDiscount
              ? \`<div class="text-right leading-tight"><span class="font-mono font-semibold text-status-confirmed-fg block">\${fmtEuro(pr.netTotal)}</span><span class="font-mono text-[11px] text-light-outline line-through block">\${fmtEuro(pr.grossTotal)}</span></div>\`
              : \`<span class="font-mono text-right font-semibold text-light-on-surface">\${fmtEuro(pr.netTotal)}</span>\`;
            return \`<div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_100px_86px_54px_108px_68px] gap-gutter-sm px-gutter-md py-gutter-sm items-center text-body-sm">
              <div class="min-w-0">
                <p class="font-medium text-light-on-surface truncate">\${escHtml(it.name)}</p>
                <p class="text-label-sm text-light-outline truncate">\${prod ? escHtml(prod.category) + ' · Stock: ' + prod.stock : 'Producto'}\${it.tariffName && it.tariffName !== 'Tarifa general (PVP)' ? ' · Tarifa: ' + escHtml(it.tariffName) : ''}</p>
                \${discMetaHtml}
              </div>
              <div class="flex items-center justify-center gap-1">
                <button type="button" data-qdec="\${idx}" class="w-7 h-7 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-label-lg">-</button>
                <span class="w-7 text-center font-mono text-label-md">\${it.qty}</span>
                <button type="button" data-qinc="\${idx}" class="w-7 h-7 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-label-lg">+</button>
              </div>
              <span class="font-mono text-right text-light-on-surface-variant">\${fmtEuro(it.pvp)}</span>
              <span class="font-mono text-right text-light-outline">\${it.iva}%</span>
              \${priceHtml}
              <div class="flex items-center justify-end gap-1">
                \${renderDiscountBtnHtml('data-sdisc="' + idx + '"', pr, locked)}
                <button type="button" data-sdel="\${idx}" title="Eliminar línea" class="w-7 h-7 rounded text-light-outline hover:text-status-cancelled-fg flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">delete</span></button>
              </div>
            </div>\`;
          }).join('');

          tbl.querySelectorAll('[data-qdec]').forEach(b => {
            b.addEventListener('click', () => {
              const it = editingSale.items[Number(b.dataset.qdec)];
              if (it.qty > 1) { it.qty -= 1; persistEditingSale(); }
            });
          });
          tbl.querySelectorAll('[data-qinc]').forEach(b => {
            b.addEventListener('click', () => {
              const it = editingSale.items[Number(b.dataset.qinc)];
              it.qty += 1; persistEditingSale();
            });
          });
          tbl.querySelectorAll('[data-sdisc]').forEach(b => {
            b.addEventListener('click', () => {
              if (locked) return;
              const idx = Number(b.dataset.sdisc);
              const it = editingSale.items[idx];
              if (!it) return;
              const paidAmt = drafts.paid(doc);
              const otherTotal = calcInvoiceBreakdown(editingSale.items.filter((_, i) => i !== idx)).total;
              const minAllowedLineNet = Math.max(0, paidAmt - otherTotal);
              openLineDiscountModal({
                item: it,
                minAllowedLineNet,
                paidAmount: paidAmt,
                onApply(res) {
                  applyDiscountToLine(it, res);
                  persistEditingSale();
                },
              });
            });
          });
          tbl.querySelectorAll('[data-sdel]').forEach(b => {
            b.addEventListener('click', () => {
              editingSale.items.splice(Number(b.dataset.sdel), 1);
              persistEditingSale();
            });
          });
        }

        // Stock warning check
        const stockIssues = [];
        editingSale.items.forEach(it => {
          const prod = state.products.find(p => p.id === it.prodId);
          if (prod && prod.stock===0) stockIssues.push(prod.name + ' (sin unidades disponibles)');
        });
        const sw = document.getElementById('se-stock-warn');
        if (stockIssues.length) {
          document.getElementById('se-stock-warn-text').textContent = 'Stock insuficiente en: ' + stockIssues.join(', ');
          sw.hidden = false;
        } else sw.hidden = true;

        // Summary & Multi-IVA
        const totalUnits = editingSale.items.reduce((s, it) => s + it.qty, 0);
        const saleDocCtx = drafts.docFor(editingSale) || { isDraft: true, activityId: 'shop', payerClientId: editingSale.payerClientId || editingSale.clientId };
        const br = calcInvoiceBreakdown(editingSale.items, saleDocCtx);
        document.getElementById('se-sum-client').textContent = cli.name;
        document.getElementById('se-sum-payer').textContent = payer.name;
        const payerTariff = getClientTariff(editingSale.payerClientId || editingSale.clientId);
        const sumTariffEl = document.getElementById('se-sum-tariff');
        if (sumTariffEl) {
          sumTariffEl.textContent = payerTariff.isInactiveAssigned ? payerTariff.assignedTariff.name + ' (inactiva · PVP)' : payerTariff.tariff.name;
          sumTariffEl.className = payerTariff.isSpecial ? 'text-right truncate text-light-primary font-medium' : 'text-right truncate';
        }
        const tPill = document.getElementById('se-tariff-pill');
        if (tPill) {
          if (payerTariff.isSpecial) {
            tPill.hidden = false;
            tPill.innerHTML = '<span class="material-symbols-outlined text-[14px]">sell</span><span>Tarifa: ' + escHtml(payerTariff.tariff.name) + '</span>';
          } else {
            tPill.hidden = true;
          }
        }
        document.getElementById('se-sum-pet').textContent = pet ? pet.name : '—';
        const staffSumEl = document.getElementById('se-sum-staff');
        if (staffSumEl) {
          staffSumEl.textContent = editingSale.staff || 'Sin asignar';
          staffSumEl.className = editingSale.staff ? 'text-right truncate' : 'text-right truncate text-status-waiting-fg font-medium';
        }
        document.getElementById('se-sum-units').textContent = editingSale.items.length + ' / ' + totalUnits;
        document.getElementById('se-tax-breakdown').innerHTML = \`
          \${br.discountBase > 0.005 ? \`<div class="flex justify-between text-status-confirmed-fg"><span>Descuentos (bruto)</span><span class="font-mono">−\${fmtEuro(br.discountBase)}</span></div>\` : ''}
          \${renderVatBucketsRowsHtml(br)}
          \${br.irpfApplies ? \`<div class="flex justify-between pt-1 border-t border-light-outline-variant/60"><span class="text-light-outline">Total factura (IVA incl.)</span><span class="font-mono">\${fmtEuro(br.total)}</span></div>\${renderIrpfRowHtml(br)}\` : ''}
          <div class="flex justify-between items-center pt-1 border-t border-light-outline-variant">
            <span class="text-title-md">\${br.irpfApplies ? 'Total a pagar' : 'Total IVA incluido'}</span>
            <span class="font-mono text-headline-md text-light-primary">\${fmtEuro(br.payableTotal)}</span>
          </div>
        \`;

        document.querySelectorAll('#se-add-line-form input,#se-add-line-form select,#se-add-line-form button,#se-lines-table button,#se-note,#se-staff-select').forEach(el=>el.disabled=locked);
        document.querySelectorAll('#se-client-search,#se-payer-search,#se-pet-select').forEach(el=>el.disabled=remove.disabled);
        document.getElementById('se-gen-invoice-btn').disabled=!drafts.canIssue(doc);
        document.getElementById('se-checkout-btn').disabled=!doc||!getInvoicePending(doc)||drafts.shared(doc);
        document.getElementById('se-payment').textContent=unsafe?'Revisa el vínculo en Facturación antes de continuar.':drafts.summary(doc)||'Añade un producto para verlo en Facturación.';
        document.getElementById('se-feedback').hidden=false;
        document.getElementById('se-feedback-msg').textContent=unsafe?'Revisar documento':locked?'Venta facturada · '+editingSale.invoiceId:'Venta guardada automáticamente';
        const link=document.getElementById('se-go-billing-link');link.hidden=!doc&&!unsafe;if(unsafe)link.href='../facturacion/Facturacion.html';
        if(doc)link.href='../facturacion/Facturacion.html?invoiceId='+encodeURIComponent(doc.id);
      }

      function persistEditingSale() {
        const saved=state.sales.find(s=>s.id===editingSale.id);
        editingSale.note=document.getElementById('se-note').value;
        saveSale(saved,editingSale);
        editingSale={...clone(saved),isNew:editingSale.isNew};
        populateEditorProducts(true);renderEditor();
      }

      document.getElementById('se-cat-filter').addEventListener('change', () => populateEditorProducts(false));
      document.getElementById('se-prod-select').addEventListener('change', () => {
        const opt = document.getElementById('se-prod-select').selectedOptions[0];
        if (opt) {
          document.getElementById('se-pvp').value = Number(opt.dataset.pvp || 0).toFixed(2);
          const seIvaEl = document.getElementById('se-iva');
          const optIva = opt.dataset.iva !== undefined ? Number(opt.dataset.iva) : 21;
          seIvaEl.innerHTML = renderIvaOptionsHtml(optIva, { scope: 'sales', short: true });
          seIvaEl.value = String(optIva);
        }
      });
      document.getElementById('se-pet-select').addEventListener('change', (e) => {
        editingSale.petId = e.target.value || null;
        persistEditingSale();
      });
      document.getElementById('se-staff-select').addEventListener('change', (e) => {
        editingSale.staff = e.target.value || '';
        persistEditingSale();
      });
      document.getElementById('se-add-line-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const prod = state.products.find(p => p.id === document.getElementById('se-prod-select').value);
        if (!prod) return;
        const qty = Math.max(1, parseInt(document.getElementById('se-qty').value, 10) || 1);
        const payerId = editingSale.payerClientId || editingSale.clientId;
        const tp = resolveClientItemPrice(payerId, { kind: 'prod', itemId: prod.id, area: 'prod', catalogPvp: prod.pvp });
        const pvp = Math.max(0, parseFloat(document.getElementById('se-pvp').value) || tp.price);
        const rawIva = Number(document.getElementById('se-iva').value);
        const iva = Number.isFinite(rawIva) && rawIva >= 0 ? Math.round(rawIva * 100) / 100 : 21;
        const applyTariffMeta = tp.applied && Math.abs(pvp - tp.price) < 0.005;
        const existing = editingSale.items.find(i => i.prodId === prod.id && Math.abs(i.pvp - pvp) < 0.005 && i.iva === iva && !(Number(i.discountPct) > 0) && (i.tariffId || '') === (applyTariffMeta ? tp.tariffId : ''));
        if (existing) existing.qty += qty;
        else {
          const line = { prodId: prod.id, name: prod.name, qty, pvp, iva };
          if (applyTariffMeta) {
            line.tariffId = tp.tariffId;
            line.tariffName = tp.tariffName;
            line.catalogPvp = tp.catalogPvp;
          }
          editingSale.items.push(line);
        }
        document.getElementById('se-qty').value = '1';
        persistEditingSale();
      });

      const currentSale=()=>state.sales.find(s=>s.id===editingSale.id);
      document.getElementById('se-note').oninput=()=>{
        const s=currentSale();if(drafts.locked(s)||!drafts.fresh())return;
        s.note=editingSale.note=document.getElementById('se-note').value;drafts.sync(s,true);saveState(state);
      };
      document.getElementById('se-gen-invoice-btn').onclick=()=>{
        const s=currentSale();
        if(!s?.staff){
          window.showGlobalToast?.('Selecciona el profesional que realiza la venta antes de emitir la factura.');
          document.getElementById('se-staff-select')?.focus();
          return;
        }
        drafts.issue(drafts.docFor(s),()=>showEditorView(currentSale()));
      };
      document.getElementById('se-checkout-btn').onclick=()=>drafts.checkout(drafts.docFor(currentSale()),renderEditor);
      document.getElementById('se-delete-draft-btn').onclick=()=>deleteSale(currentSale());
      document.getElementById('back-to-sales-btn').addEventListener('click', showListView);

      function saveSale(s,next){
        if(drafts.locked(s)||!drafts.fresh())return;
        const paid=drafts.paid(drafts.docFor(s));
        if(calcInvoiceBreakdown(next.items).total+0.005<paid)return window.showGlobalToast('No se puede reducir el total por debajo de lo cobrado.');
        if(paid && ['clientId','payerClientId','petId'].some(k=>s[k]!==next[k]))return;
        const delta=new Map();
        for(const it of s.items)delta.set(it.prodId,(delta.get(it.prodId)||0)+it.qty);
        for(const it of next.items)delta.set(it.prodId,(delta.get(it.prodId)||0)-it.qty);
        if(state.products.some(p=>p.stock+(delta.get(p.id)||0)<0))return window.showGlobalToast('No hay suficientes unidades disponibles.');
        for(const p of state.products)if(delta.has(p.id))p.stock+=delta.get(p.id);
        Object.assign(s,clone(next));delete s.isNew;
        drafts.sync(s,true);saveState(state);return true;
      }
      function deleteSale(s){
        if(drafts.locked(s)||drafts.paid(drafts.docFor(s))||!confirm('¿Eliminar la venta '+s.id+' y devolver sus productos al almacén?'))return;
        if(!saveSale(s,{...s,items:[]}))return;
        if(s.fromVisitId){const v=state.visits.find(x=>x.id===s.fromVisitId);if(v && v.linkedSaleId===s.id)v.linkedSaleId=null;}
        state.sales=state.sales.filter(item=>item!==s);
        saveState(state);showListView();
      }

      document.getElementById('new-sale-btn').addEventListener('click', () => showEditorView(null));
      const renderSales=(${consultationsView.toString()})(true);
      const requestedSale=state.sales.find(s=>s.id===new URLSearchParams(location.search).get('saleId'));
      if(requestedSale)showEditorView(requestedSale);
    </script>
  </body>
</html>`;

writeScreen("screens/ventas/Ventas.html", ventasHtml);

// 8. FACTURACIÓN Y PRESUPUESTOS -> ahora en scripts/builders/build_billing_screen.mjs

// ============================================================================
// 9. MEDICAMENTOS (380px · xl:grid compact · pagination · PVP + IVA 10% · Agotado red · Stock bajo amber · includes Seresto & Advantix)
// ============================================================================
const medicamentosHtml = `${renderHead("Medicamentos")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("medicamentos")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <!-- Pestañas superiores unificadas con Agenda y Facturación: Medicamentos | Recetas -->
              <div class="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant">
                <div role="tablist" aria-label="Secciones de medicamentos" class="flex items-center gap-gutter-lg">
                  <button type="button" role="tab" id="tab-btn-meds" data-msection="medicamentos" aria-selected="true" class="med-section-tab pb-gutter-sm border-b-2 border-light-primary text-light-primary font-headline text-title-md inline-flex items-center gap-2 transition-colors">
                    <span class="material-symbols-outlined text-[18px]">medication</span>
                    <span>Medicamentos</span>
                    <span id="section-count-meds" class="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm font-mono">0</span>
                  </button>
                  <button type="button" role="tab" id="tab-btn-rx" data-msection="recetas" aria-selected="false" class="med-section-tab pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-2 transition-colors">
                    <span class="material-symbols-outlined text-[18px]">prescriptions</span>
                    <span>Recetas</span>
                    <span id="section-count-rx" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono">0</span>
                  </button>
                </div>
                <div class="flex items-center gap-2 pb-1.5">
                  <button type="button" id="open-controlled-book-btn" title="Registro de medicamentos controlados (Estupefacientes, Psicótropos y Otros controles especiales · PDF/CSV)" class="h-8 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low text-label-md inline-flex items-center gap-1 whitespace-nowrap">
                    <span class="material-symbols-outlined text-[16px]">shield_lock</span>
                    <span>Controlados</span>
                  </button>
                  <button type="button" id="open-tx-book-btn" title="Registro informatizado de transacciones de medicamentos veterinarios (Art. 23 RD 666/2023 · PDF/CSV)" class="h-8 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low text-label-md inline-flex items-center gap-1 whitespace-nowrap">
                    <span class="material-symbols-outlined text-[16px]">fact_check</span>
                    <span>Transacciones RD 666</span>
                  </button>
                </div>
              </div>

              <!-- PESTAÑA 1: MEDICAMENTOS -->
              <div id="meds-tab-view" class="space-y-gutter-md">
                <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <input id="med-search-input" type="search" placeholder="Nombre, registro CIMAVet, lote o lab..." class="h-9 w-64 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                    <select id="med-alert-filter" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                      <option value="all">Todos los estados</option>
                      <option value="Vigente">Vigente</option>
                      <option value="Próx. caducidad">Próx. caducidad</option>
                      <option value="Stock bajo">Stock bajo</option>
                      <option value="Agotado">Agotado</option>
                    </select>
                    <span id="meds-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono">0 medicamentos</span>
                    <span class="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm">CIMAVet</span>
                  </div>
                  <button type="button" id="new-med-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nuevo medicamento</span>
                  </button>
                </div>

                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div class="flex flex-wrap gap-gutter-md px-gutter-lg pt-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/40">
                    <button type="button" data-mtab="all" class="med-tab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary text-label-lg">Todos</button>
                    <button type="button" data-mtab="Ordinario" class="med-tab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant text-label-lg">Ordinarios</button>
                    <button type="button" data-mtab="Antibiótico" class="med-tab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant text-label-lg">Antibióticos</button>
                    <button type="button" data-mtab="Estupefaciente" class="med-tab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant text-label-lg">Estupefacientes</button>
                    <button type="button" data-mtab="Psicótropo" class="med-tab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant text-label-lg">Psicótropos</button>
                    <button type="button" data-mtab="Otros controles especiales" class="med-tab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant text-label-lg">Otros controles especiales</button>
                  </div>
                  <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.3fr)_156px_92px_78px_68px_112px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span>Medicamento / Registro</span><span>Clasificación</span><span>Caducidad</span><span class="text-right">PVP (10%)</span><span class="text-right">Stock</span><span class="text-right">Estado</span>
                  </div>
                  <div id="meds-list" class="divide-y divide-light-outline-variant"></div>
                  <div id="meds-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
                </div>
              </div>

              <!-- PESTAÑA 2: RECETAS EMITIDAS (fila única: buscador compacto + tipo + fechas + Imprimir PDF) -->
              <div id="rx-tab-view" hidden class="space-y-gutter-md">
                <div class="flex flex-wrap xl:flex-nowrap items-center gap-gutter-xs">
                  <div class="relative min-w-[140px] flex-1">
                    <span class="material-symbols-outlined text-[16px] text-light-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">search</span>
                    <input id="rx-search-input" type="search" placeholder="Medicamento, mascota, cliente..." class="w-full h-9 pl-8 pr-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm focus:border-light-primary" />
                  </div>
                  <select id="rx-type-filter" aria-label="Filtrar recetas por tipo de medicamento" class="h-9 w-[142px] shrink-0 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                    <option value="all">Todos los tipos</option>
                    <option value="Ordinario">Ordinario</option>
                    <option value="Antibiótico">Antibiótico</option>
                    <option value="Estupefaciente">Estupefaciente</option>
                    <option value="Psicótropo">Psicótropo</option>
                    <option value="Otros controles especiales">Otros controles especiales</option>
                  </select>
                  <div class="flex items-center gap-1 shrink-0">
                    <input id="rx-date-from" type="date" aria-label="Fecha desde" title="Fecha desde" class="h-9 w-[124px] px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm text-light-on-surface" />
                    <span class="text-label-sm text-light-outline">–</span>
                    <input id="rx-date-to" type="date" aria-label="Fecha hasta" title="Fecha hasta" class="h-9 w-[124px] px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm text-light-on-surface" />
                  </div>
                  <button type="button" id="rx-clear-filters-btn" hidden aria-label="Limpiar filtros" title="Limpiar filtros" class="w-9 h-9 shrink-0 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low inline-flex items-center justify-center">
                    <span class="material-symbols-outlined text-[18px]">filter_alt_off</span>
                  </button>
                  <button type="button" id="rx-print-register-btn" title="Descargar Libro registro de recetas prescritas (PDF o CSV)" class="h-9 px-gutter-md shrink-0 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span class="material-symbols-outlined text-[18px]">menu_book</span>
                    <span>Libro de Recetas</span>
                  </button>
                </div>

                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div class="hidden xl:grid xl:grid-cols-[112px_84px_minmax(0,1.2fr)_minmax(0,1.1fr)_128px_124px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span>Nº Receta</span><span>Fecha</span><span>Medicamento / Tipo</span><span>Mascota / Cliente</span><span>Veterinario</span><span class="text-right">Control</span>
                  </div>
                  <div id="rx-list" class="divide-y divide-light-outline-variant"></div>
                  <div id="rx-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
                </div>
              </div>
            </section>

            <!-- Panel derecho (380px): Detalle de medicamento o receta seleccionada -->
            <aside id="med-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Nuevo / Editar medicamento -->
    <div id="med-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="med-modal-title" class="w-full max-w-xl bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="med-modal-title" class="font-headline text-headline-md text-light-on-surface">Nuevo medicamento</h2>
          <button type="button" id="close-med-modal-btn" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="med-form" class="p-gutter-xl space-y-gutter-md">
          <input type="hidden" id="mm-id" />
          <div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant">
            <label for="cimavet-search" class="block text-label-sm text-light-outline mb-1">Buscar en catálogo oficial CIMAVet</label>
            <input id="cimavet-search" type="search" placeholder="Nombre comercial, principio activo o registro (ej. 2070 ESP)..." class="w-full h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
            <div id="cimavet-results" hidden class="mt-1 max-h-32 overflow-y-auto divide-y divide-light-outline-variant border border-light-outline-variant rounded bg-light-surface-container-lowest"></div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div class="sm:col-span-2"><label for="mm-name" class="block text-label-md mb-1">Nombre *</label><input id="mm-name" type="text" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
            <div><label for="mm-reg" class="block text-label-md mb-1">Nº Registro CIMAVet *</label><input id="mm-reg" type="text" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" /></div>
            <div><label for="mm-type" class="block text-label-md mb-1">Clasificación</label><select id="mm-type" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"><option value="Ordinario">Ordinario</option><option value="Antibiótico">Antibiótico</option><option value="Estupefaciente">Estupefaciente</option><option value="Psicótropo">Psicótropo</option><option value="Otros controles especiales">Otros controles especiales</option></select></div>
            <div><label for="mm-pres" class="block text-label-md mb-1">Presentación</label><input id="mm-pres" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
            <div><label for="mm-lab" class="block text-label-md mb-1">Laboratorio</label><input id="mm-lab" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
            <div class="sm:col-span-2">
              <div class="flex items-center justify-between gap-2 mb-1">
                <label for="mm-supplier" class="text-label-md text-light-on-surface">Proveedor habitual</label>
                <a href="../proveedores/Proveedores.html" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5"><span>Gestionar proveedores</span><span class="material-symbols-outlined text-[13px]">open_in_new</span></a>
              </div>
              <select id="mm-supplier" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
            </div>
            <div><label for="mm-batch" class="block text-label-md mb-1">Lote</label><input id="mm-batch" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" /></div>
            <div><label for="mm-expiry" class="block text-label-md mb-1">Caducidad</label><input id="mm-expiry" type="text" placeholder="Ej. 30 nov 2027" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" /></div>
            <div class="grid grid-cols-3 gap-gutter-xs sm:col-span-2">
              <div><label for="mm-cost" class="block text-label-sm text-light-outline mb-1">Coste (€)</label><input id="mm-cost" type="number" step="0.01" min="0" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" /></div>
              <div><label for="mm-pvp" class="block text-label-sm text-light-outline mb-1">PVP (€) *</label><input id="mm-pvp" type="number" step="0.01" min="0" required class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" /></div>
              <div><label for="mm-iva" class="block text-label-sm text-light-outline mb-1">IVA</label><select id="mm-iva" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"><option value="10" selected>10%</option><option value="21">21%</option></select></div>
            </div>
            <div><label for="mm-stock" class="block text-label-md mb-1">Stock actual</label><input id="mm-stock" type="number" min="0" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" /></div>
            <div><label for="mm-min" class="block text-label-md mb-1">Stock mínimo</label><input id="mm-min" type="number" min="0" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" /></div>
          </div>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-med-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg">Guardar medicamento</button>
          </div>
        </form>
      </div>
    </div>

${renderPreviewModalHtml()}

    <!-- Modal: Libro de Recetas (PDF / CSV) -->
    <dialog id="rx-book-dialog" class="m-auto p-6 bg-white border border-light-outline-variant rounded-md shadow-xl w-[min(94vw,480px)] backdrop:bg-light-on-surface/35" aria-labelledby="rx-book-title">
      <div class="flex items-start justify-between gap-3 mb-2">
        <h2 id="rx-book-title" class="font-headline text-headline-md text-light-on-surface">Libro de Recetas</h2>
        <button type="button" id="close-rx-book-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
      </div>
      <p class="text-body-sm text-light-on-surface-variant mb-3">Descarga el libro registro de recetas prescritas según los filtros activos en pantalla.</p>
      <div id="rx-book-info" class="p-3 rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm mb-4"></div>
      <div class="grid sm:grid-cols-2 gap-3 mb-4">
        <button type="button" id="rx-book-pdf-btn" class="p-3 rounded border border-light-outline-variant bg-white hover:bg-light-surface-container-low text-light-primary font-semibold flex flex-col items-center gap-1"><span class="material-symbols-outlined text-[24px]">picture_as_pdf</span><span class="text-label-lg">Descargar PDF</span><span class="text-[11px] font-normal text-light-outline">Documento A4 horizontal</span></button>
        <button type="button" id="rx-book-csv-btn" class="p-3 rounded bg-light-primary hover:bg-light-primary-container text-light-on-primary font-semibold flex flex-col items-center gap-1"><span class="material-symbols-outlined text-[24px]">table_view</span><span class="text-label-lg">Descargar CSV</span><span class="text-[11px] font-normal text-white/85">Hoja de cálculo estándar (UTF-8 · ;)</span></button>
      </div>
      <div class="flex justify-end"><button type="button" id="cancel-rx-book-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cerrar</button></div>
    </dialog>

    <!-- Modal: Registros Sanitarios de Medicamentos (Controlados / Transacciones RD 666/2023) -->
    <dialog id="med-reg-dialog" closedby="any" class="m-auto p-6 bg-white border border-light-outline-variant rounded-md shadow-xl w-[min(94vw,520px)] backdrop:bg-light-on-surface/35" aria-labelledby="med-reg-title">
      <div class="flex items-start justify-between gap-3 mb-2">
        <h2 id="med-reg-title" class="font-headline text-headline-md text-light-on-surface">Registro de medicamentos</h2>
        <button type="button" id="close-med-reg-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
      </div>
      <p id="med-reg-desc" class="text-body-sm text-light-on-surface-variant mb-3"></p>
      <div class="grid sm:grid-cols-2 gap-3 mb-3">
        <label class="block text-label-md text-light-on-surface">Desde
          <input id="med-reg-from" type="date" class="mt-1 w-full h-9 px-2.5 rounded border border-light-outline-variant font-mono text-body-sm" />
        </label>
        <label class="block text-label-md text-light-on-surface">Hasta
          <input id="med-reg-to" type="date" class="mt-1 w-full h-9 px-2.5 rounded border border-light-outline-variant font-mono text-body-sm" />
        </label>
      </div>
      <label id="med-reg-abx-wrap" class="flex items-center gap-2 text-body-sm text-light-on-surface mb-3 cursor-pointer">
        <input id="med-reg-abx" type="checkbox" class="rounded border-light-outline-variant" />
        <span>Incluir también antibióticos (trazabilidad PRESVET)</span>
      </label>
      <div id="med-reg-info" class="p-3 rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm mb-4"></div>
      <div class="grid sm:grid-cols-2 gap-3 mb-4">
        <button type="button" id="med-reg-pdf-btn" class="p-3 rounded border border-light-outline-variant bg-white hover:bg-light-surface-container-low text-light-primary font-semibold flex flex-col items-center gap-1"><span class="material-symbols-outlined text-[24px]">picture_as_pdf</span><span class="text-label-lg">Descargar PDF</span><span class="text-[11px] font-normal text-light-outline">Documento A4 horizontal</span></button>
        <button type="button" id="med-reg-csv-btn" class="p-3 rounded bg-light-primary hover:bg-light-primary-container text-light-on-primary font-semibold flex flex-col items-center gap-1"><span class="material-symbols-outlined text-[24px]">table_view</span><span class="text-label-lg">Descargar CSV</span><span class="text-[11px] font-normal text-white/85">Hoja de cálculo estándar (UTF-8 · ;)</span></button>
      </div>
      <div class="flex justify-end"><button type="button" id="cancel-med-reg-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cerrar</button></div>
    </dialog>

    <script>
${renderCoreRuntimeJs()}
      const exportRxBook = ${exportRxBook.toString()};
      const buildMedTransactionsData = ${buildMedTransactionsData.toString()};
      const exportMedRegisterBook = ${exportMedRegisterBook.toString()};
      initShell();
      initPreviewModal();

      const PAGE_SIZE = 6;
      let activeMedSection = urlParams.get('tab') === 'recetas' ? 'recetas' : 'medicamentos';
      let currentPage = 1;
      let rxPage = 1;
      let typeTab = 'all';
      const reqMedId = urlParams.get('medId');
      const reqMedIdx = reqMedId ? state.medications.findIndex(m => m.id === reqMedId) : -1;
      let selectedMedId = reqMedIdx >= 0 ? state.medications[reqMedIdx].id : state.medications[0]?.id;
      if (reqMedIdx >= 0) {
        activeMedSection = 'medicamentos';
        currentPage = Math.floor(reqMedIdx / PAGE_SIZE) + 1;
      }
      let selectedRxId = (state.prescriptions || [])[0]?.id || null;

      function updateSectionTabs() {
        const isMeds = activeMedSection === 'medicamentos';
        document.getElementById('meds-tab-view').hidden = !isMeds;
        document.getElementById('rx-tab-view').hidden = isMeds;
        document.getElementById('section-count-meds').textContent = String(state.medications.length);
        document.getElementById('section-count-rx').textContent = String((state.prescriptions || []).length);
        document.querySelectorAll('.med-section-tab').forEach(btn => {
          const on = btn.dataset.msection === activeMedSection;
          btn.setAttribute('aria-selected', String(on));
          btn.className = on
            ? 'med-section-tab pb-gutter-sm border-b-2 border-light-primary text-light-primary font-headline text-title-md inline-flex items-center gap-2 transition-colors'
            : 'med-section-tab pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-headline text-title-md inline-flex items-center gap-2 transition-colors';
          const pill = btn.querySelector('span[id^="section-count-"]');
          if (pill) {
            pill.className = on
              ? 'px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm font-mono'
              : 'px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono';
          }
        });
      }

      function renderActiveMedSection() {
        updateSectionTabs();
        if (activeMedSection === 'medicamentos') renderMeds();
        else renderPrescriptionsTab();
      }

      function getFilteredMeds() {
        const q = document.getElementById('med-search-input').value.trim().toLowerCase();
        const af = document.getElementById('med-alert-filter').value;
        return state.medications.filter(m => {
          m.status = computeMedStatus(m);
          if (typeTab !== 'all' && m.type !== typeTab) return false;
          if (af !== 'all' && m.status !== af) return false;
          if (!q) return true;
          return m.name.toLowerCase().includes(q) || m.regNumber.toLowerCase().includes(q) || m.batch.toLowerCase().includes(q) || m.lab.toLowerCase().includes(q);
        });
      }

      function isSpecialControlMed(type) {
        return type === 'Estupefaciente' || type === 'Psicótropo' || type === 'Otros controles especiales';
      }

      function renderMedTypeBadge(type) {
        const cls = badgeClassFor(type);
        const icon = type === 'Estupefaciente'
          ? '<span class="material-symbols-outlined text-[13px] shrink-0">warning</span>'
          : (type === 'Psicótropo' || type === 'Otros controles especiales' ? '<span class="material-symbols-outlined text-[13px] shrink-0">shield</span>' : '');
        return \`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-label-sm max-w-full truncate \${cls}" title="\${escHtml(type)}">\${icon}<span class="truncate">\${escHtml(type)}</span></span>\`;
      }

      function renderMeds() {
        const rows = getFilteredMeds();
        document.getElementById('meds-count').textContent = rows.length + (rows.length === 1 ? ' medicamento' : ' medicamentos');
        const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;
        const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
        if (!rows.some(m => m.id === selectedMedId) && rows[0]) selectedMedId = rows[0].id;

        const list = document.getElementById('meds-list');
        list.innerHTML = pageRows.length ? pageRows.map(m => {
          const sel = m.id === selectedMedId;
          return \`<button type="button" data-mid="\${m.id}" class="med-row w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.3fr)_156px_92px_78px_68px_112px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/45' : 'hover:bg-light-surface-container-low/70'}">
            <div class="min-w-0">
              <p class="text-title-md text-light-on-surface truncate">\${escHtml(m.name)}</p>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(m.regNumber)} · Lote \${escHtml(m.batch)}</p>
            </div>
            <div class="min-w-0">\${renderMedTypeBadge(m.type)}</div>
            <span class="font-mono text-label-sm text-light-on-surface-variant">\${escHtml(m.expiry)}</span>
            <span class="font-mono text-label-md text-right text-light-primary">\${fmtEuro(m.pvp)}</span>
            <span class="font-mono text-label-md text-right \${m.stock <= 0 ? 'text-status-cancelled-fg font-semibold' : (m.stock <= m.minStock ? 'text-status-waiting-fg font-semibold' : 'text-light-on-surface')}">\${m.stock} / \${m.minStock}</span>
            <div class="xl:text-right"><span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(m.status)}">\${escHtml(m.status)}</span></div>
          </button>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin medicamentos para este filtro.</div>';

        list.querySelectorAll('.med-row').forEach(btn => {
          btn.addEventListener('click', () => { selectedMedId = btn.dataset.mid; renderMeds(); });
        });

        const pag = document.getElementById('meds-pagination');
        const start = rows.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
        const end = Math.min(rows.length, currentPage * PAGE_SIZE);
        pag.innerHTML = \`
          <span>Mostrando \${start}–\${end} de \${rows.length}</span>
          <div class="flex items-center gap-1">
            <button type="button" id="med-prev" \${currentPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Anterior</button>
            <span class="px-2 font-mono text-label-sm">\${currentPage}/\${totalPages}</span>
            <button type="button" id="med-next" \${currentPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Siguiente</button>
          </div>
        \`;
        document.getElementById('med-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderMeds(); } });
        document.getElementById('med-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; renderMeds(); } });
        renderMedDetail();
      }

      function renderMedDetail() {
        const m = state.medications.find(x => x.id === selectedMedId) || state.medications[0];
        if (!m) return;
        m.status = computeMedStatus(m);
        const panel = document.getElementById('med-detail-panel');
        panel.innerHTML = \`
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                \${renderMedTypeBadge(m.type)}
                <span class="px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(m.status)}">\${escHtml(m.status)}</span>
              </div>
              <h2 class="font-headline text-headline-md text-light-on-surface mt-1">\${escHtml(m.name)}</h2>
              <p class="text-label-md font-mono text-light-primary">\${escHtml(m.regNumber)} · \${escHtml(m.lab)}</p>
            </div>
            <button type="button" id="edit-med-btn" class="h-8 px-gutter-md rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1 shrink-0">
              <span class="material-symbols-outlined text-[16px]">edit</span><span>Editar</span>
            </button>
          </div>

          <div class="grid grid-cols-3 gap-gutter-sm text-body-sm border-t border-light-outline-variant pt-gutter-md">
            <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">PVP aplicación</p><p class="font-mono text-title-md text-light-primary">\${fmtEuro(m.pvp)}</p></div>
            <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">IVA</p><p class="font-mono text-title-md">\${m.iva}%</p></div>
            <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Coste</p><p class="font-mono text-title-md">\${fmtEuro(m.cost)}</p></div>
          </div>

          <div class="space-y-1 text-body-sm">
            <p><span class="text-light-outline">Principio activo:</span> \${escHtml(m.active || '—')}</p>
            <p><span class="text-light-outline">Presentación:</span> \${escHtml(m.presentation)}</p>
            <p><span class="text-light-outline">Proveedor habitual:</span> \${(() => { const sup = getSupplierById(m.supplierId); return sup ? '<a href="../proveedores/Proveedores.html?supplierId=' + encodeURIComponent(sup.id) + '" target="_blank" rel="noopener noreferrer" class="text-light-primary hover:underline font-medium">' + escHtml(sup.name) + '</a>' : '<span class="text-light-outline">Sin asignar</span>'; })()}</p>
            <p><span class="text-light-outline">Ubicación:</span> \${escHtml(m.location)}</p>
          </div>

          <!-- Stock -->
          <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-gutter-sm">
            <div class="flex items-center justify-between">
              <div><p class="text-label-sm text-light-outline">Stock disponible (mín. \${m.minStock})</p><p class="font-mono text-headline-md text-light-on-surface">\${m.stock} ud.</p></div>
              <div class="flex items-center gap-1">
                <button type="button" id="med-minus-btn" class="w-8 h-8 rounded border border-light-outline-variant bg-light-surface-container-lowest text-title-md hover:bg-light-surface-container">-</button>
                <button type="button" id="med-plus-btn" class="w-8 h-8 rounded border border-light-outline-variant bg-light-surface-container-lowest text-title-md hover:bg-light-surface-container">+</button>
              </div>
            </div>
            <form id="med-batch-form" class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-1 pt-gutter-xs border-t border-light-outline-variant">
              <input id="mb-batch" type="text" value="\${escHtml(m.batch)}" placeholder="Lote" class="min-w-0 w-full h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
              <input id="mb-exp" type="text" value="\${escHtml(m.expiry)}" placeholder="Caducidad" class="min-w-0 w-full h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm" />
              <button type="submit" class="h-8 px-2.5 rounded border border-light-outline-variant text-label-sm text-light-primary shrink-0">Guardar</button>
            </form>
          </div>

          <div class="p-gutter-md rounded \${m.type === 'Estupefaciente' ? 'bg-light-error-container text-light-on-error-container' : (isSpecialControlMed(m.type) ? 'bg-status-waiting-bg text-status-waiting-fg' : 'bg-light-surface-container-low text-light-on-surface-variant')} text-body-sm">
            <p class="text-label-sm font-semibold mb-0.5">Control sanitario y aplicación clínica</p>
            <p>\${escHtml(m.controlNote)}</p>
          </div>
        \`;

        document.getElementById('edit-med-btn')?.addEventListener('click', () => openMedModal(m));
        document.getElementById('med-minus-btn')?.addEventListener('click', () => { m.stock = Math.max(0, m.stock - 1); m.status = computeMedStatus(m); saveState(state); renderMeds(); });
        document.getElementById('med-plus-btn')?.addEventListener('click', () => { m.stock += 1; m.status = computeMedStatus(m); saveState(state); renderMeds(); });
        document.getElementById('med-batch-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          m.batch = document.getElementById('mb-batch').value.trim();
          m.expiry = document.getElementById('mb-exp').value.trim();
          m.status = computeMedStatus(m);
          saveState(state); renderMeds();
        });
      }

      function openMedModal(med) {
        document.getElementById('med-modal-title').textContent = med ? 'Editar medicamento' : 'Nuevo medicamento';
        document.getElementById('mm-id').value = med ? med.id : '';
        document.getElementById('mm-name').value = med ? med.name : '';
        document.getElementById('mm-reg').value = med ? med.regNumber : '';
        document.getElementById('mm-type').value = med ? med.type : 'Ordinario';
        document.getElementById('mm-pres').value = med ? med.presentation : '';
        document.getElementById('mm-lab').value = med ? med.lab : '';
        document.getElementById('mm-supplier').innerHTML = buildSupplierOptionsHtml(med ? (med.supplierId || '') : '');
        document.getElementById('mm-batch').value = med ? med.batch : '';
        document.getElementById('mm-expiry').value = med ? med.expiry : '';
        document.getElementById('mm-cost').value = med ? med.cost : '';
        document.getElementById('mm-pvp').value = med ? med.pvp : '';
        const mmIvaVal = med && med.iva !== undefined ? Number(med.iva) : 10;
        const mmIvaSel = document.getElementById('mm-iva');
        mmIvaSel.innerHTML = renderIvaOptionsHtml(mmIvaVal, { scope: 'sales', short: true });
        mmIvaSel.value = String(mmIvaVal);
        document.getElementById('mm-stock').value = med ? med.stock : 5;
        document.getElementById('mm-min').value = med ? med.minStock : 3;
        document.getElementById('cimavet-search').value = '';
        document.getElementById('cimavet-results').hidden = true;
        document.getElementById('med-modal').hidden = false;
      }

      document.getElementById('cimavet-search').addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        const box = document.getElementById('cimavet-results');
        if (!q) { box.hidden = true; return; }
        const hits = state.cimavetCatalog.filter(c => c.name.toLowerCase().includes(q) || c.active.toLowerCase().includes(q) || c.regNumber.toLowerCase().includes(q));
        box.innerHTML = hits.length ? hits.map((h, i) => \`<button type="button" data-ci="\${i}" class="ci-hit w-full text-left px-2 py-1.5 hover:bg-light-surface-container-low text-body-sm">
          <p class="font-medium">\${escHtml(h.name)} <span class="font-mono text-label-sm text-light-primary">\${escHtml(h.regNumber)}</span></p>
          <p class="text-label-sm text-light-outline">\${escHtml(h.active)} · \${escHtml(h.lab)}</p>
        </button>\`).join('') : '<div class="p-2 text-label-sm text-light-outline">Sin resultados en CIMAVet.</div>';
        box.hidden = false;
        box.querySelectorAll('.ci-hit').forEach(btn => {
          btn.addEventListener('click', () => {
            const h = hits[Number(btn.dataset.ci)];
            document.getElementById('mm-name').value = h.name;
            document.getElementById('mm-reg').value = h.regNumber;
            document.getElementById('mm-type').value = h.type;
            document.getElementById('mm-pres').value = h.presentation;
            document.getElementById('mm-lab').value = h.lab;
            document.getElementById('mm-pvp').value = h.pvp;
            box.hidden = true;
          });
        });
      });

      document.getElementById('new-med-btn').addEventListener('click', () => openMedModal(null));
      const closeMed = () => { document.getElementById('med-modal').hidden = true; };
      document.getElementById('close-med-modal-btn').addEventListener('click', closeMed);
      document.getElementById('cancel-med-modal-btn').addEventListener('click', closeMed);
      document.getElementById('med-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('mm-id').value;
        const payload = {
          name: document.getElementById('mm-name').value.trim(),
          regNumber: document.getElementById('mm-reg').value.trim(),
          type: document.getElementById('mm-type').value,
          presentation: document.getElementById('mm-pres').value.trim(),
          lab: document.getElementById('mm-lab').value.trim(),
          supplierId: document.getElementById('mm-supplier').value || '',
          batch: document.getElementById('mm-batch').value.trim() || 'L-2026-001',
          expiry: document.getElementById('mm-expiry').value.trim() || '30 nov 2027',
          cost: parseFloat(document.getElementById('mm-cost').value) || 0,
          pvp: parseFloat(document.getElementById('mm-pvp').value) || 0,
          iva: Number.isFinite(Number(document.getElementById('mm-iva').value)) ? Number(document.getElementById('mm-iva').value) : 10,
          stock: parseInt(document.getElementById('mm-stock').value, 10) || 0,
          minStock: parseInt(document.getElementById('mm-min').value, 10) || 3,
        };
        if (id) {
          const existing = state.medications.find(x => x.id === id);
          if (existing) { Object.assign(existing, payload); existing.status = computeMedStatus(existing); }
          selectedMedId = id;
        } else {
          const created = { id: 'med-' + Date.now(), active: '—', subtype: 'Clínico', location: 'Dispensario', controlNote: 'Uso clínico en Consulta / Visita.', ...payload };
          created.status = computeMedStatus(created);
          state.medications.unshift(created);
          selectedMedId = created.id;
          currentPage = 1;
        }
        saveState(state); closeMed(); updateSectionTabs(); renderMeds();
      });

      function getFilteredPrescriptions() {
        const q = document.getElementById('rx-search-input').value.trim().toLowerCase();
        const typeF = document.getElementById('rx-type-filter').value;
        const fromD = document.getElementById('rx-date-from').value;
        const toD = document.getElementById('rx-date-to').value;
        document.getElementById('rx-clear-filters-btn').hidden = !(q || typeF !== 'all' || fromD || toD);

        return (state.prescriptions || []).filter(rx => {
          if (typeF !== 'all' && rx.medType !== typeF) return false;
          if (fromD && rx.dateIso < fromD) return false;
          if (toD && rx.dateIso > toD) return false;
          if (!q) return true;
          const pet = getPetById(rx.petId);
          const cli = getClientById(rx.clientId);
          const haystack = [
            rx.id, rx.medName, rx.active, rx.regNumber, rx.batch, rx.medType, rx.vet, rx.dosage,
            pet ? pet.name : '', pet ? pet.chip : '', pet ? pet.species : '', pet ? pet.breed : '',
            cli ? cli.name : '', cli ? cli.dni : '', cli ? cli.phone : '',
          ].join(' ').toLowerCase();
          return haystack.includes(q);
        }).sort((a, b) => (b.dateIso || '').localeCompare(a.dateIso || '') || b.id.localeCompare(a.id));
      }

      function renderPrescriptionsTab() {
        const rows = getFilteredPrescriptions();
        const rxCountEl = document.getElementById('rx-count');
        if (rxCountEl) rxCountEl.textContent = rows.length + (rows.length === 1 ? ' receta' : ' recetas');
        const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        if (rxPage > totalPages) rxPage = totalPages;
        const pageRows = rows.slice((rxPage - 1) * PAGE_SIZE, rxPage * PAGE_SIZE);
        if (!rows.some(r => r.id === selectedRxId)) selectedRxId = rows[0]?.id || null;

        const list = document.getElementById('rx-list');
        list.innerHTML = pageRows.length ? pageRows.map(rx => {
          const pet = getPetById(rx.petId);
          const cli = getClientById(rx.clientId);
          const sel = rx.id === selectedRxId;
          return \`<button type="button" data-rxid="\${rx.id}" class="rx-row w-full text-left grid grid-cols-1 xl:grid-cols-[112px_84px_minmax(0,1.2fr)_minmax(0,1.1fr)_128px_124px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/45' : 'hover:bg-light-surface-container-low/70'}">
            <span class="font-mono text-label-md text-light-on-surface">\${escHtml(rx.id)}</span>
            <span class="font-mono text-label-sm text-light-outline">\${escHtml(rx.date)}</span>
            <div class="min-w-0 space-y-0.5">
              <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(rx.medName)}</p>
              <div>\${renderMedTypeBadge(rx.medType)}</div>
            </div>
            <div class="min-w-0">
              <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(pet ? pet.name : 'Sin mascota')} <span class="text-label-sm font-normal text-light-outline">· \${escHtml(pet ? pet.species : '')}</span></p>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(cli.name)}</p>
            </div>
            <p class="text-body-sm text-light-on-surface-variant truncate">\${escHtml(rx.vet)}</p>
            <div class="xl:text-right"><span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(rx.status)}">\${escHtml(rx.status)}</span></div>
          </button>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin recetas coincidentes con estos filtros.</div>';

        list.querySelectorAll('.rx-row').forEach(btn => {
          btn.addEventListener('click', () => { selectedRxId = btn.dataset.rxid; renderPrescriptionsTab(); });
        });

        const pag = document.getElementById('rx-pagination');
        const start = rows.length ? (rxPage - 1) * PAGE_SIZE + 1 : 0;
        const end = Math.min(rows.length, rxPage * PAGE_SIZE);
        pag.innerHTML = \`
          <span>Mostrando \${start}–\${end} de \${rows.length}</span>
          <div class="flex items-center gap-1">
            <button type="button" id="rx-prev" \${rxPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Anterior</button>
            <span class="px-2 font-mono text-label-sm">\${rxPage}/\${totalPages}</span>
            <button type="button" id="rx-next" \${rxPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Siguiente</button>
          </div>
        \`;
        document.getElementById('rx-prev')?.addEventListener('click', () => { if (rxPage > 1) { rxPage--; renderPrescriptionsTab(); } });
        document.getElementById('rx-next')?.addEventListener('click', () => { if (rxPage < totalPages) { rxPage++; renderPrescriptionsTab(); } });
        renderRxDetail();
      }

      function renderRxDetail() {
        const panel = document.getElementById('med-detail-panel');
        const rx = (state.prescriptions || []).find(r => r.id === selectedRxId);
        if (!rx) {
          panel.innerHTML = '<div class="py-gutter-xl text-center space-y-2"><span class="material-symbols-outlined text-[32px] text-light-outline">prescriptions</span><p class="text-body-sm text-light-outline">Selecciona una receta para ver su detalle.</p></div>';
          return;
        }
        const pet = getPetById(rx.petId);
        const cli = getClientById(rx.clientId);
        panel.innerHTML = \`
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                \${renderMedTypeBadge(rx.medType)}
                <span class="px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(rx.status)}">\${escHtml(rx.status)}</span>
              </div>
              <h2 class="font-headline text-headline-md text-light-on-surface mt-1">\${escHtml(rx.id)}</h2>
              <p class="text-label-md font-mono text-light-outline">Emitida el \${escHtml(rx.date)}</p>
            </div>
            <button type="button" id="rx-print-btn" class="h-8 px-gutter-md rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1 shrink-0">
              <span class="material-symbols-outlined text-[16px]">print</span><span>Imprimir / PDF</span>
            </button>
          </div>

          <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm">
            <p class="text-label-sm text-light-outline">Medicamento prescrito</p>
            <p class="text-title-md text-light-on-surface">\${escHtml(rx.medName)}</p>
            <p class="text-label-sm font-mono text-light-primary">\${escHtml(rx.regNumber)} · Lote \${escHtml(rx.batch || '—')}</p>
            <p class="text-label-sm text-light-outline">Principio activo: \${escHtml(rx.active || '—')}</p>
          </div>

          <div class="space-y-1 text-body-sm">
            <p class="text-label-sm text-light-outline">Pauta / Posología</p>
            <p class="text-light-on-surface font-medium">\${escHtml(rx.dosage)}</p>
            \${rx.notes ? \`<p class="text-body-sm text-light-on-surface-variant pt-1">\${escHtml(rx.notes)}</p>\` : ''}
          </div>

          <div class="p-gutter-md rounded border border-light-outline-variant space-y-2 text-body-sm">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <p class="text-label-sm text-light-outline">Paciente</p>
                <p class="font-medium text-light-on-surface truncate">\${escHtml(pet ? pet.name + ' (' + pet.species + ')' : 'Sin mascota')}</p>
                <p class="text-label-sm font-mono text-light-outline truncate">Chip: \${escHtml(pet ? pet.chip : '—')}</p>
              </div>
              \${pet ? \`<a href="../historial-clinico/HistorialClinico.html?petId=\${pet.id}" class="h-7 px-2 rounded border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1 shrink-0"><span class="material-symbols-outlined text-[14px]">pets</span><span>Historial</span></a>\` : ''}
            </div>
            <div class="pt-2 border-t border-light-outline-variant flex items-center justify-between gap-2">
              <div class="min-w-0">
                <p class="text-label-sm text-light-outline">Propietario</p>
                <p class="font-medium text-light-on-surface truncate">\${escHtml(cli.name)}</p>
                <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(cli.dni)} · \${escHtml(cli.phone)}</p>
              </div>
              <a href="../clientes/Clientes.html?clientId=\${cli.id}" class="h-7 px-2 rounded border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-1 shrink-0"><span class="material-symbols-outlined text-[14px]">group</span><span>Cliente</span></a>
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 text-body-sm pt-gutter-xs border-t border-light-outline-variant">
            <div>
              <p class="text-label-sm text-light-outline">Facultativo prescriptor</p>
              <p class="text-light-on-surface font-medium">\${escHtml(rx.vet)} <span class="text-label-sm font-mono text-light-outline">(\${escHtml(rx.vetCol || 'Col.')})</span></p>
            </div>
            \${rx.visitId ? \`<a href="../consulta-visita/ConsultaVisita.html?visitId=\${rx.visitId}&from=recetas" class="h-7 px-2 rounded border border-light-outline-variant text-label-sm text-light-on-surface-variant hover:text-light-primary hover:border-light-primary inline-flex items-center">Ver consulta</a>\` : ''}
          </div>
        \`;

        document.getElementById('rx-print-btn')?.addEventListener('click', () => {
          openPreviewModal({
            title: 'Receta veterinaria · ' + rx.id,
            subtitle: state.clinic.name + ' · ' + state.clinic.address,
            html: \`
              <div class="grid grid-cols-2 gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
                <div><p class="text-label-sm text-light-outline">Paciente</p><p class="text-title-md">\${escHtml(pet ? pet.name : '—')} (\${escHtml(pet ? pet.species + ' · ' + pet.breed : '—')})</p><p class="text-label-sm font-mono">Chip: \${escHtml(pet ? pet.chip : '—')}</p></div>
                <div><p class="text-label-sm text-light-outline">Propietario</p><p class="text-title-md">\${escHtml(cli.name)}</p><p class="text-label-sm font-mono">\${escHtml(cli.phone)} · \${escHtml(cli.dni)}</p></div>
              </div>
              <div class="p-gutter-lg border border-light-outline-variant rounded space-y-2">
                <div class="flex items-center justify-between gap-2"><p class="text-label-sm uppercase text-light-outline">Prescripción facultativa · \${escHtml(rx.medType)}</p><span class="font-mono text-label-sm text-light-primary">\${escHtml(rx.regNumber)}</span></div>
                <p class="text-headline-md font-headline text-light-on-surface">\${escHtml(rx.medName)}</p>
                <p class="text-body-md"><strong>Posología:</strong> \${escHtml(rx.dosage)}</p>
                \${rx.notes ? '<p class="text-body-sm text-light-on-surface-variant">Observaciones: ' + escHtml(rx.notes) + '</p>' : ''}
              </div>
              <div class="flex justify-between text-label-md text-light-outline pt-gutter-sm border-t border-light-outline-variant">
                <span>Facultativo: \${escHtml(rx.vet)} (\${escHtml(rx.vetCol || '')})</span>
                <span>Fecha: \${escHtml(rx.date)} · \${escHtml(rx.status)}</span>
              </div>
            \`,
          });
        });
      }

      document.querySelectorAll('.med-section-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          activeMedSection = btn.dataset.msection;
          renderActiveMedSection();
        });
      });

      document.querySelectorAll('.med-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          typeTab = btn.dataset.mtab; currentPage = 1;
          document.querySelectorAll('.med-tab-btn').forEach(b => {
            const on = b === btn;
            b.className = on
              ? 'med-tab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary text-label-lg'
              : 'med-tab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant text-label-lg';
          });
          renderMeds();
        });
      });
      document.getElementById('med-search-input').addEventListener('input', () => { currentPage = 1; renderMeds(); });
      document.getElementById('med-alert-filter').addEventListener('change', () => { currentPage = 1; renderMeds(); });

      document.getElementById('rx-search-input').addEventListener('input', () => { rxPage = 1; renderPrescriptionsTab(); });
      document.getElementById('rx-type-filter').addEventListener('change', () => { rxPage = 1; renderPrescriptionsTab(); });
      document.getElementById('rx-date-from').addEventListener('change', () => { rxPage = 1; renderPrescriptionsTab(); });
      document.getElementById('rx-date-to').addEventListener('change', () => { rxPage = 1; renderPrescriptionsTab(); });
      document.getElementById('rx-clear-filters-btn').addEventListener('click', () => {
        document.getElementById('rx-search-input').value = '';
        document.getElementById('rx-type-filter').value = 'all';
        document.getElementById('rx-date-from').value = '';
        document.getElementById('rx-date-to').value = '';
        rxPage = 1;
        renderPrescriptionsTab();
      });

      const rxBookDialog = document.getElementById('rx-book-dialog');
      function buildRxBookPayload() {
        const rows = getFilteredPrescriptions().map(rx => {
          const pet = getPetById(rx.petId);
          const cli = getClientById(rx.clientId);
          return {
            ...rx,
            petName: pet ? pet.name : '—',
            petSpeciesBreed: pet ? [pet.species, pet.breed].filter(Boolean).join(' · ') : '—',
            petChip: pet ? (pet.chip || '') : '',
            clientName: cli ? cli.name : '—',
            clientDni: cli ? (cli.dni || '') : '',
          };
        });
        const typeF = document.getElementById('rx-type-filter').value;
        const fromD = document.getElementById('rx-date-from').value;
        const toD = document.getElementById('rx-date-to').value;
        const parts = [typeF === 'all' ? 'Todos los tipos' : typeF];
        if (fromD || toD) parts.push(\`Fechas: \${fromD || 'inicio'} a \${toD || 'hoy'}\`);
        return { rows, filterSummary: parts.join(' · ') };
      }
      document.getElementById('rx-print-register-btn').addEventListener('click', () => {
        const { rows, filterSummary } = buildRxBookPayload();
        document.getElementById('rx-book-info').innerHTML = \`<strong>\${rows.length} receta\${rows.length === 1 ? '' : 's'} incluida\${rows.length === 1 ? '' : 's'}</strong><br><span class="text-light-outline">\${escHtml(filterSummary)}</span>\`;
        document.getElementById('rx-book-pdf-btn').disabled = document.getElementById('rx-book-csv-btn').disabled = !rows.length;
        rxBookDialog.showModal();
      });
      document.getElementById('close-rx-book-btn').addEventListener('click', () => rxBookDialog.close());
      document.getElementById('cancel-rx-book-btn').addEventListener('click', () => rxBookDialog.close());
      async function runRxBookExport(format) {
        const { rows, filterSummary } = buildRxBookPayload();
        if (!rows.length) return;
        const btn = document.getElementById(format === 'pdf' ? 'rx-book-pdf-btn' : 'rx-book-csv-btn');
        const orig = btn.innerHTML;
        btn.disabled = true; btn.textContent = 'Preparando…';
        try {
          await exportRxBook({ format, rows, clinic: state.clinic, filterSummary });
          if (window.showGlobalToast) window.showGlobalToast(\`Libro de Recetas descargado (\${format.toUpperCase()})\`);
          rxBookDialog.close();
        } catch (e) { console.error(e); alert('No se pudo generar el Libro de Recetas.'); }
        finally { btn.innerHTML = orig; btn.disabled = false; }
      }
      document.getElementById('rx-book-pdf-btn').addEventListener('click', () => runRxBookExport('pdf'));
      document.getElementById('rx-book-csv-btn').addEventListener('click', () => runRxBookExport('csv'));

      // Registros sanitarios (Medicamentos Controlados y Transacciones RD 666/2023)
      const medRegDialog = document.getElementById('med-reg-dialog');
      let medRegKind = 'controlled';
      function getMedRegPayload() {
        const dateFrom = document.getElementById('med-reg-from').value;
        const dateTo = document.getElementById('med-reg-to').value;
        const includeAntibiotics = document.getElementById('med-reg-abx').checked;
        const data = buildMedTransactionsData(state, {
          controlledOnly: medRegKind === 'controlled',
          includeAntibiotics,
          dateFrom,
          dateTo,
        });
        const scope = medRegKind === 'controlled'
          ? ('Estupefacientes, Psicótropos y Otros controles especiales' + (includeAntibiotics ? ' + Antibióticos' : ''))
          : 'Todas las clasificaciones veterinarias';
        const period = (dateFrom || dateTo) ? (' · Fechas ' + (dateFrom || 'inicio') + ' a ' + (dateTo || 'hoy')) : ' · Histórico completo';
        return { ...data, filterSummary: scope + period };
      }
      function refreshMedRegDialog() {
        const { inventoryRows, transactions, filterSummary } = getMedRegPayload();
        document.getElementById('med-reg-info').innerHTML = \`<strong>\${transactions.length} transacción\${transactions.length === 1 ? '' : 'es'} / movimiento\${transactions.length === 1 ? '' : 's'}</strong> · <strong>\${inventoryRows.length} referencia\${inventoryRows.length === 1 ? '' : 's'}</strong> en botiquín<br><span class="text-light-outline">\${escHtml(filterSummary)}</span>\`;
      }
      function openMedRegDialog(kind) {
        medRegKind = kind;
        const isCtrl = kind === 'controlled';
        document.getElementById('med-reg-title').textContent = isCtrl
          ? 'Registro de Medicamentos Controlados'
          : 'Registro Informatizado de Transacciones (RD 666/2023)';
        document.getElementById('med-reg-desc').textContent = isCtrl
          ? 'Libro de contabilidad y control de estupefacientes (RD 1675/2012), psicótropos (RD 2829/1977) y sustancias de control especial.'
          : 'Registro informatizado de entradas, salidas, administraciones clínicas y recetas de medicamentos veterinarios (Art. 23 RD 666/2023 · conservación 5 años).';
        document.getElementById('med-reg-abx-wrap').hidden = !isCtrl;
        refreshMedRegDialog();
        medRegDialog.showModal();
      }
      document.getElementById('open-controlled-book-btn').addEventListener('click', () => openMedRegDialog('controlled'));
      document.getElementById('open-tx-book-btn').addEventListener('click', () => openMedRegDialog('transactions'));
      document.getElementById('close-med-reg-btn').addEventListener('click', () => medRegDialog.close());
      document.getElementById('cancel-med-reg-btn').addEventListener('click', () => medRegDialog.close());
      document.getElementById('med-reg-from').addEventListener('change', refreshMedRegDialog);
      document.getElementById('med-reg-to').addEventListener('change', refreshMedRegDialog);
      document.getElementById('med-reg-abx').addEventListener('change', refreshMedRegDialog);
      async function runMedRegExport(format) {
        const { inventoryRows, transactions, filterSummary } = getMedRegPayload();
        const btn = document.getElementById(format === 'pdf' ? 'med-reg-pdf-btn' : 'med-reg-csv-btn');
        const orig = btn.innerHTML;
        btn.disabled = true; btn.textContent = 'Preparando…';
        try {
          await exportMedRegisterBook({ kind: medRegKind, format, inventoryRows, transactions, clinic: state.clinic, filterSummary });
          if (window.showGlobalToast) window.showGlobalToast((medRegKind === 'controlled' ? 'Registro de Medicamentos Controlados' : 'Registro de Transacciones RD 666/2023') + ' descargado (' + format.toUpperCase() + ')');
          medRegDialog.close();
        } catch (e) { console.error(e); alert('No se pudo generar el registro.'); }
        finally { btn.innerHTML = orig; btn.disabled = false; }
      }
      document.getElementById('med-reg-pdf-btn').addEventListener('click', () => runMedRegExport('pdf'));
      document.getElementById('med-reg-csv-btn').addEventListener('click', () => runMedRegExport('csv'));

      renderActiveMedSection();
    </script>
  </body>
</html>`;

writeScreen("screens/medicamentos/Medicamentos.html", medicamentosHtml);

// ============================================================================
// 10. PRODUCTOS (380px · xl:grid compact · pagination · no CIMAVet meds · neutral inventory notes · editable cost & minStock)
// ============================================================================
const productosHtml = `${renderHead("Productos")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("productos")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div class="flex items-center gap-gutter-sm">
                  <h1 class="font-headline text-headline-lg text-light-on-surface">Productos</h1>
                  <span id="prods-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-md font-mono">0 productos</span>
                </div>
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <input id="prod-search-input" type="search" placeholder="Nombre, SKU, EAN o marca..." class="h-9 w-64 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                  <select id="prod-stock-filter" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                    <option value="all">Todo el stock</option>
                    <option value="Disponible">Disponible</option>
                    <option value="Stock bajo">Stock bajo</option>
                    <option value="Agotado">Agotado</option>
                  </select>
                  <button type="button" id="new-prod-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nuevo producto</span>
                  </button>
                </div>
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div class="flex flex-wrap items-center justify-between gap-2 px-gutter-lg pt-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/40">
                  <div id="prod-tabs" class="flex flex-wrap gap-gutter-md"></div>
                  <button type="button" id="add-cat-btn" class="mb-gutter-sm h-7 px-2 rounded border border-light-outline-variant text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-lowest inline-flex items-center gap-1">
                    <span class="material-symbols-outlined text-[14px]">tune</span><span>Categorías</span>
                  </button>
                </div>
                <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.4fr)_110px_96px_74px_70px_104px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                  <span>Producto / SKU</span><span>Categoría</span><span>Marca</span><span class="text-right">PVP</span><span class="text-right">Stock</span><span class="text-right">Estado</span>
                </div>
                <div id="prods-list" class="divide-y divide-light-outline-variant"></div>
                <div id="prods-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
              </div>
            </section>

            <!-- Panel derecho (380px) -->
            <aside id="prod-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Nuevo / Editar producto -->
    <div id="prod-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="prod-modal-title" class="w-full max-w-xl bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="prod-modal-title" class="font-headline text-headline-md text-light-on-surface">Nuevo producto</h2>
          <button type="button" id="close-prod-modal-btn" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="prod-form" class="p-gutter-xl space-y-gutter-md">
          <input type="hidden" id="prm-id" />
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div class="sm:col-span-2"><label for="prm-name" class="block text-label-md mb-1">Nombre *</label><input id="prm-name" type="text" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
            <div><label for="prm-sku" class="block text-label-md mb-1">SKU *</label><input id="prm-sku" type="text" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" /></div>
            <div><label for="prm-cat" class="block text-label-md mb-1">Categoría</label><select id="prm-cat" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select></div>
            <div><label for="prm-format" class="block text-label-md mb-1">Formato</label><input id="prm-format" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
            <div><label for="prm-brand" class="block text-label-md mb-1">Marca</label><input id="prm-brand" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
            <div><label for="prm-ean" class="block text-label-md mb-1">EAN / Código barras</label><input id="prm-ean" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" /></div>
            <div><label for="prm-loc" class="block text-label-md mb-1">Ubicación</label><input id="prm-loc" type="text" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" /></div>
            <div class="sm:col-span-2">
              <div class="flex items-center justify-between gap-2 mb-1">
                <label for="prm-supplier" class="text-label-md text-light-on-surface">Proveedor habitual</label>
                <a href="../proveedores/Proveedores.html" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5"><span>Gestionar proveedores</span><span class="material-symbols-outlined text-[13px]">open_in_new</span></a>
              </div>
              <select id="prm-supplier" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
            </div>
            <div class="grid grid-cols-3 gap-gutter-xs sm:col-span-2">
              <div><label for="prm-cost" class="block text-label-sm text-light-outline mb-1">Coste (€)</label><input id="prm-cost" type="number" step="0.01" min="0" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" /></div>
              <div><label for="prm-pvp" class="block text-label-sm text-light-outline mb-1">PVP (€) *</label><input id="prm-pvp" type="number" step="0.01" min="0" required class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" /></div>
              <div><label for="prm-iva" class="block text-label-sm text-light-outline mb-1">IVA</label><select id="prm-iva" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"><option value="10">10%</option><option value="21">21%</option></select></div>
            </div>
            <div><label for="prm-stock" class="block text-label-md mb-1">Stock actual</label><input id="prm-stock" type="number" min="0" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" /></div>
            <div><label for="prm-min" class="block text-label-md mb-1">Stock mínimo</label><input id="prm-min" type="number" min="0" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm" /></div>
          </div>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-prod-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg">Guardar producto</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Categorías -->
    <div id="cat-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="cat-modal-title" class="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="cat-modal-title" class="font-headline text-headline-md text-light-on-surface">Categorías de productos</h2>
          <button type="button" id="close-cat-modal-btn" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <div class="p-gutter-xl space-y-gutter-md">
          <ul id="cat-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded"></ul>
          <form id="cat-form" class="flex gap-gutter-sm">
            <input id="new-cat-input" type="text" required placeholder="Ej. Suplementos, Laboratorio..." class="flex-1 h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
            <button type="submit" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-lg">Añadir</button>
          </form>
        </div>
      </div>
    </div>

    <script>
${renderCoreRuntimeJs()}
      initShell();

      const PAGE_SIZE = 6;
      let currentPage = 1;
      let catTab = 'all';
      const reqProdId = urlParams.get('prodId');
      const reqProdIdx = reqProdId ? state.products.findIndex(p => p.id === reqProdId) : -1;
      let selectedProdId = reqProdIdx >= 0 ? state.products[reqProdIdx].id : state.products[0]?.id;
      if (reqProdIdx >= 0) currentPage = Math.floor(reqProdIdx / PAGE_SIZE) + 1;

      function renderCatTabs() {
        const container = document.getElementById('prod-tabs');
        const tabs = ['all', ...state.productCategories];
        container.innerHTML = tabs.map(t => {
          const on = t === catTab;
          return \`<button type="button" data-ct="\${escHtml(t)}" class="prod-tab-btn pb-gutter-sm border-b-2 \${on ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant'} text-label-lg">\${t === 'all' ? 'Todos' : escHtml(t)}</button>\`;
        }).join('');
        container.querySelectorAll('.prod-tab-btn').forEach(btn => {
          btn.addEventListener('click', () => { catTab = btn.dataset.ct; currentPage = 1; renderCatTabs(); renderProds(); });
        });
      }

      function getFilteredProds() {
        const q = document.getElementById('prod-search-input').value.trim().toLowerCase();
        const sf = document.getElementById('prod-stock-filter').value;
        return state.products.filter(p => {
          const st = computeProdStatus(p);
          if (catTab !== 'all' && p.category !== catTab) return false;
          if (sf !== 'all' && st !== sf) return false;
          if (!q) return true;
          return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || (p.ean || '').includes(q);
        });
      }

      function renderProds() {
        const rows = getFilteredProds();
        document.getElementById('prods-count').textContent = rows.length + (rows.length === 1 ? ' producto' : ' productos');
        const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;
        const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
        if (!rows.some(p => p.id === selectedProdId) && rows[0]) selectedProdId = rows[0].id;

        const list = document.getElementById('prods-list');
        list.innerHTML = pageRows.length ? pageRows.map(p => {
          const st = computeProdStatus(p);
          const sel = p.id === selectedProdId;
          return \`<button type="button" data-prid="\${p.id}" class="prod-row w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_110px_96px_74px_70px_104px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/45' : 'hover:bg-light-surface-container-low/70'}">
            <div class="min-w-0">
              <p class="text-title-md text-light-on-surface truncate">\${escHtml(p.name)}</p>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(p.sku)} · \${escHtml(p.format)}</p>
            </div>
            <div><span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-scheduled-bg text-status-scheduled-fg">\${escHtml(p.category)}</span></div>
            <p class="text-body-sm text-light-on-surface-variant truncate">\${escHtml(p.brand)}</p>
            <span class="font-mono text-label-md text-right text-light-primary">\${fmtEuro(p.pvp)}</span>
            <span class="font-mono text-label-md text-right \${p.stock <= 0 ? 'text-status-cancelled-fg font-semibold' : (p.stock <= p.minStock ? 'text-status-waiting-fg font-semibold' : 'text-light-on-surface')}">\${p.stock} / \${p.minStock}</span>
            <div class="xl:text-right"><span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(st)}">\${escHtml(st)}</span></div>
          </button>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin productos para este filtro.</div>';

        list.querySelectorAll('.prod-row').forEach(btn => {
          btn.addEventListener('click', () => { selectedProdId = btn.dataset.prid; renderProds(); });
        });

        const pag = document.getElementById('prods-pagination');
        const start = rows.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
        const end = Math.min(rows.length, currentPage * PAGE_SIZE);
        pag.innerHTML = \`
          <span>Mostrando \${start}–\${end} de \${rows.length}</span>
          <div class="flex items-center gap-1">
            <button type="button" id="pr-prev" \${currentPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Anterior</button>
            <span class="px-2 font-mono text-label-sm">\${currentPage}/\${totalPages}</span>
            <button type="button" id="pr-next" \${currentPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Siguiente</button>
          </div>
        \`;
        document.getElementById('pr-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderProds(); } });
        document.getElementById('pr-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; renderProds(); } });
        renderProdDetail();
      }

      function renderProdDetail() {
        const p = state.products.find(x => x.id === selectedProdId) || state.products[0];
        if (!p) return;
        const st = computeProdStatus(p);
        const panel = document.getElementById('prod-detail-panel');
        panel.innerHTML = \`
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-scheduled-bg text-status-scheduled-fg">\${escHtml(p.category)}</span>
                <span class="px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(st)}">\${escHtml(st)}</span>
              </div>
              <h2 class="font-headline text-headline-md text-light-on-surface mt-1">\${escHtml(p.name)}</h2>
              <p class="text-label-md font-mono text-light-outline">\${escHtml(p.sku)} · \${escHtml(p.brand)}</p>
            </div>
            <button type="button" id="edit-prod-btn" class="h-8 px-gutter-md rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center gap-1 shrink-0">
              <span class="material-symbols-outlined text-[16px]">edit</span><span>Editar</span>
            </button>
          </div>

          <div class="grid grid-cols-3 gap-gutter-sm text-body-sm border-t border-light-outline-variant pt-gutter-md">
            <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">PVP</p><p class="font-mono text-title-md text-light-primary">\${fmtEuro(p.pvp)}</p></div>
            <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">IVA</p><p class="font-mono text-title-md">\${p.iva}%</p></div>
            <div class="p-gutter-sm rounded bg-light-surface-container-low"><p class="text-label-sm text-light-outline">Coste</p><p class="font-mono text-title-md">\${fmtEuro(p.cost)}</p></div>
          </div>

          <div class="space-y-1 text-body-sm">
            <p><span class="text-light-outline">Formato:</span> \${escHtml(p.format)}</p>
            <p><span class="text-light-outline">EAN:</span> <span class="font-mono">\${escHtml(p.ean || '—')}</span></p>
            <p><span class="text-light-outline">Proveedor habitual:</span> \${(() => { const sup = getSupplierById(p.supplierId); return sup ? '<a href="../proveedores/Proveedores.html?supplierId=' + encodeURIComponent(sup.id) + '" target="_blank" rel="noopener noreferrer" class="text-light-primary hover:underline font-medium">' + escHtml(sup.name) + '</a>' : '<span class="text-light-outline">Sin asignar</span>'; })()}</p>
            <p><span class="text-light-outline">Ubicación:</span> \${escHtml(p.location)}</p>
          </div>

          <!-- Stock + Precio rápido -->
          <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-gutter-sm">
            <div class="flex items-center justify-between">
              <div><p class="text-label-sm text-light-outline">Stock actual (mín. \${p.minStock})</p><p class="font-mono text-headline-md text-light-on-surface">\${p.stock} ud.</p></div>
              <div class="flex items-center gap-1">
                <button type="button" id="pr-minus-btn" class="w-8 h-8 rounded border border-light-outline-variant bg-light-surface-container-lowest text-title-md">-</button>
                <button type="button" id="pr-plus-btn" class="w-8 h-8 rounded border border-light-outline-variant bg-light-surface-container-lowest text-title-md">+</button>
              </div>
            </div>
            <form id="quick-price-form" class="flex gap-1 pt-gutter-xs border-t border-light-outline-variant">
              <input id="qp-pvp" type="number" step="0.01" min="0" value="\${p.pvp.toFixed(2)}" class="min-w-0 flex-1 h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-sm text-right" />
              <button type="submit" class="h-8 px-2.5 rounded border border-light-outline-variant text-label-sm text-light-primary shrink-0">Actualizar PVP</button>
            </form>
          </div>

          <div class="p-gutter-md rounded bg-light-surface-container-low text-body-sm text-light-on-surface-variant">
            <p class="text-label-sm font-semibold text-light-on-surface mb-0.5">Notas de inventario</p>
            <p>\${escHtml(p.note || 'Sin notas registradas.')}</p>
          </div>
        \`;

        document.getElementById('edit-prod-btn')?.addEventListener('click', () => openProdModal(p));
        document.getElementById('pr-minus-btn')?.addEventListener('click', () => { p.stock = Math.max(0, p.stock - 1); saveState(state); renderProds(); });
        document.getElementById('pr-plus-btn')?.addEventListener('click', () => { p.stock += 1; saveState(state); renderProds(); });
        document.getElementById('quick-price-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          p.pvp = Math.max(0, parseFloat(document.getElementById('qp-pvp').value) || 0);
          saveState(state); renderProds();
        });
      }

      function openProdModal(prod) {
        document.getElementById('prm-cat').innerHTML = state.productCategories.map(c => \`<option value="\${escHtml(c)}">\${escHtml(c)}</option>\`).join('');
        document.getElementById('prod-modal-title').textContent = prod ? 'Editar producto' : 'Nuevo producto';
        document.getElementById('prm-id').value = prod ? prod.id : '';
        document.getElementById('prm-name').value = prod ? prod.name : '';
        document.getElementById('prm-sku').value = prod ? prod.sku : '';
        document.getElementById('prm-cat').value = prod ? prod.category : state.productCategories[0];
        document.getElementById('prm-format').value = prod ? prod.format : '';
        document.getElementById('prm-brand').value = prod ? prod.brand : '';
        document.getElementById('prm-ean').value = prod ? (prod.ean || '') : '';
        document.getElementById('prm-loc').value = prod ? (prod.location || '') : '';
        document.getElementById('prm-supplier').innerHTML = buildSupplierOptionsHtml(prod ? (prod.supplierId || '') : '');
        document.getElementById('prm-cost').value = prod ? prod.cost : '';
        document.getElementById('prm-pvp').value = prod ? prod.pvp : '';
        const prmIvaVal = prod && prod.iva !== undefined ? Number(prod.iva) : 21;
        const prmIvaSel = document.getElementById('prm-iva');
        prmIvaSel.innerHTML = renderIvaOptionsHtml(prmIvaVal, { scope: 'sales', short: true });
        prmIvaSel.value = String(prmIvaVal);
        document.getElementById('prm-stock').value = prod ? prod.stock : 5;
        document.getElementById('prm-min').value = prod ? prod.minStock : 3;
        document.getElementById('prod-modal').hidden = false;
      }

      document.getElementById('new-prod-btn').addEventListener('click', () => openProdModal(null));
      const closeProd = () => { document.getElementById('prod-modal').hidden = true; };
      document.getElementById('close-prod-modal-btn').addEventListener('click', closeProd);
      document.getElementById('cancel-prod-modal-btn').addEventListener('click', closeProd);
      document.getElementById('prod-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('prm-id').value;
        const payload = {
          name: document.getElementById('prm-name').value.trim(),
          sku: document.getElementById('prm-sku').value.trim(),
          category: document.getElementById('prm-cat').value,
          format: document.getElementById('prm-format').value.trim(),
          brand: document.getElementById('prm-brand').value.trim(),
          ean: document.getElementById('prm-ean').value.trim(),
          location: document.getElementById('prm-loc').value.trim(),
          supplierId: document.getElementById('prm-supplier').value || '',
          cost: parseFloat(document.getElementById('prm-cost').value) || 0,
          pvp: parseFloat(document.getElementById('prm-pvp').value) || 0,
          iva: Number.isFinite(Number(document.getElementById('prm-iva').value)) ? Number(document.getElementById('prm-iva').value) : 21,
          stock: parseInt(document.getElementById('prm-stock').value, 10) || 0,
          minStock: parseInt(document.getElementById('prm-min').value, 10) || 3,
        };
        if (id) {
          const existing = state.products.find(x => x.id === id);
          if (existing) Object.assign(existing, payload);
          selectedProdId = id;
        } else {
          const created = { id: 'prod-' + Date.now(), note: 'Alta en catálogo de inventario.', ...payload };
          state.products.unshift(created);
          selectedProdId = created.id;
          currentPage = 1;
        }
        saveState(state); closeProd(); renderProds();
      });

      // Categories modal
      function renderCatList() {
        document.getElementById('cat-list').innerHTML = state.productCategories.map(c => {
          const cnt = state.products.filter(p => p.category === c).length;
          return \`<li class="px-gutter-md py-gutter-sm flex justify-between text-body-sm"><span>\${escHtml(c)}</span><span class="font-mono text-label-sm text-light-outline">\${cnt} prod.</span></li>\`;
        }).join('');
      }
      document.getElementById('add-cat-btn').addEventListener('click', () => { renderCatList(); document.getElementById('cat-modal').hidden = false; });
      document.getElementById('close-cat-modal-btn').addEventListener('click', () => { document.getElementById('cat-modal').hidden = true; });
      document.getElementById('cat-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const val = document.getElementById('new-cat-input').value.trim();
        if (!val || state.productCategories.includes(val)) return;
        state.productCategories.push(val);
        document.getElementById('new-cat-input').value = '';
        saveState(state); renderCatTabs(); renderCatList();
      });

      document.getElementById('prod-search-input').addEventListener('input', () => { currentPage = 1; renderProds(); });
      document.getElementById('prod-stock-filter').addEventListener('change', () => { currentPage = 1; renderProds(); });

      renderCatTabs();
      renderProds();
    </script>
  </body>
</html>`;

writeScreen("screens/productos/Productos.html", productosHtml);
