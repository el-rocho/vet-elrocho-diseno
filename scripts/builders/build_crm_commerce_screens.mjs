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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(__dirname, "../../prototype");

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
            <span>Seguro, origen y RGPD</span>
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
                <div class="sm:col-span-2 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/60 space-y-1.5">
                  <div class="flex flex-wrap items-center gap-x-gutter-xl gap-y-1.5">
                    <label for="cm-apply-irpf" class="inline-flex items-center gap-2 text-body-sm text-light-on-surface cursor-pointer select-none">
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
                <legend class="text-label-sm uppercase tracking-wide text-light-outline mb-1">Protección de datos y comunicaciones</legend>
                <label for="cm-rgpd" class="flex items-start gap-2.5 p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/60 hover:bg-light-surface-container-low cursor-pointer">
                  <input id="cm-rgpd" name="rgpdInformed" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                  <span class="text-body-sm text-light-on-surface">Ha sido informado del tratamiento RGPD de sus datos</span>
                </label>
                <label for="cm-reminders" class="flex items-start gap-2.5 p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/60 hover:bg-light-surface-container-low cursor-pointer">
                  <input id="cm-reminders" name="acceptsReminders" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                  <span class="text-body-sm text-light-on-surface">Acepta recibir recordatorios de cita</span>
                </label>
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

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

      const PAGE_SIZE = 6;
      const DETAIL_PET_PAGE_SIZE = 3;
      let currentPage = 1;
      let selectedClientId = urlParams.get('clientId') || state.clients[0].id;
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
          return \`<button type="button" data-cid="\${c.id}" class="cli-row w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.2fr)_120px_minmax(0,1fr)_96px_110px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/45' : 'hover:bg-light-surface-container-low/70'}">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <p class="text-title-md text-light-on-surface truncate">\${escHtml(c.name)}</p>
                \${clientTypeBadgeHtml(c.type, true)}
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
        if (!c) return;
        const pets = state.pets.filter(p => p.clientId === c.id);
        const apts = state.appointments.filter(a => a.clientId === c.id).slice(0, 4);
        const debt = getClientPendingDebt(c.id);

        const fullAddr = formatClientAddress(c);
        const dobTxt = formatDobDisplay(c.dob);
        const demoParts = [dobTxt ? 'Nac.: ' + dobTxt : '', (c.sex && c.sex !== 'Sin especificar') ? c.sex : ''].filter(Boolean);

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
            <p><span class="text-light-outline">Teléfono:</span> <strong class="font-mono">\${escHtml(c.phone)}</strong>\${c.phone2 ? ' <span class="text-light-outline">· Alt.:</span> <span class="font-mono">' + escHtml(c.phone2) + '</span>' : ''}</p>
            <p><span class="text-light-outline">Email:</span> \${escHtml(c.email || '—')}</p>
            <p><span class="text-light-outline">Dirección:</span> \${escHtml(fullAddr || '—')}</p>
            \${demoParts.length ? '<p><span class="text-light-outline">Datos personales:</span> ' + escHtml(demoParts.join(' · ')) + '</p>' : ''}
            \${(c.insurer || c.policyNumber) ? '<p><span class="text-light-outline">Seguro:</span> ' + escHtml(c.insurer || 'Aseguradora sin indicar') + (c.policyNumber ? ' · <span class="font-mono">' + escHtml(c.policyNumber) + '</span>' : '') + '</p>' : ''}
            \${c.referralSource ? '<p><span class="text-light-outline">Origen:</span> ' + escHtml(c.referralSource) + '</p>' : ''}
            <div class="flex flex-wrap items-center gap-1.5 pt-1.5">
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium \${c.rgpdInformed ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container text-light-outline'}">
                <span class="material-symbols-outlined text-[13px]">\${c.rgpdInformed ? 'verified_user' : 'gpp_maybe'}</span>
                <span>\${c.rgpdInformed ? 'RGPD informado' : 'RGPD pendiente'}</span>
              </span>
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium \${c.acceptsReminders ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container text-light-outline'}">
                <span class="material-symbols-outlined text-[13px]">\${c.acceptsReminders ? 'notifications_active' : 'notifications_off'}</span>
                <span>\${c.acceptsReminders ? 'Recordatorios cita' : 'Sin recordatorios'}</span>
              </span>
              \${c.applyIrpf ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium bg-light-secondary-container text-light-on-secondary-container"><span class="material-symbols-outlined text-[13px]">percent</span><span>IRPF aplicable</span></span>' : ''}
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
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-title-md text-light-on-surface">Mascotas asociadas (\${pets.length})</h3>
              <button type="button" id="cli-add-pet-btn" class="h-7 px-2 rounded border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center gap-0.5 shrink-0">
                <span class="material-symbols-outlined text-[14px]">add</span><span>Añadir mascota</span>
              </button>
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

          cardsEl.innerHTML = slice.length ? slice.map(p => \`<div class="p-gutter-sm rounded border border-light-outline-variant flex items-center justify-between gap-2">
            <div class="min-w-0">
              <p class="text-label-lg text-light-on-surface truncate">\${escHtml(p.name)} <span class="text-body-sm font-normal text-light-outline">· \${escHtml(p.species)}</span></p>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(p.chip)} · \${escHtml(p.breed)}</p>
            </div>
            <a href="../historial-clinico/HistorialClinico.html?petId=\${p.id}&from=clientes" class="h-7 px-2 rounded border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low inline-flex items-center shrink-0">Historial clínico</a>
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

      document.getElementById('cm-type').addEventListener('change', (e) => {
        const isEntity = e.target.value !== 'Particular';
        document.getElementById('cm-apply-irpf').checked = isEntity;
        document.getElementById('cm-monthly-billing').checked = isEntity;
        document.getElementById('cm-fiscal-auto-note').hidden = !isEntity;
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
        document.getElementById('cm-dni').value = client ? (client.dni || '') : '';
        document.getElementById('cm-foreign-id').checked = client ? !!client.foreignId : false;
        document.getElementById('cm-apply-irpf').checked = client ? (client.applyIrpf !== undefined ? !!client.applyIrpf : isEntity) : false;
        document.getElementById('cm-monthly-billing').checked = client ? (client.monthlyRecapBilling !== undefined ? !!client.monthlyRecapBilling : isEntity) : false;
        document.getElementById('cm-fiscal-auto-note').hidden = !isEntity;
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
        document.getElementById('cm-reminders').checked = client ? (client.acceptsReminders !== undefined ? !!client.acceptsReminders : true) : true;

        setClientModalTab('general');
        document.getElementById('client-modal').hidden = false;
      }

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
          acceptsReminders: document.getElementById('cm-reminders').checked,
          applyIrpf: document.getElementById('cm-apply-irpf').checked,
          monthlyRecapBilling: document.getElementById('cm-monthly-billing').checked,
        };
        if (id) {
          const existing = state.clients.find(x => x.id === id);
          if (existing) Object.assign(existing, payload);
          selectedClientId = id;
        } else {
          const created = { id: 'cli-' + Date.now(), plan: 'Sin plan', status: 'Activo', lastVisit: '17 dic 2026', nextVisit: '—', ...payload };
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
      let selectedPetId = urlParams.get('petId') || state.pets[0].id;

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
        if (!p) return;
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

          <a href="../historial-clinico/HistorialClinico.html?petId=\${p.id}&from=mascotas" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
            <span class="material-symbols-outlined text-[18px]">medical_information</span>
            <span>Abrir historial clínico</span>
          </a>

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
// 7. VENTAS (Listado maestro-detalle 380px + Vista completa multi-línea Nueva/Editar venta 340px idéntica a Consulta / Visita)
// ============================================================================
const ventasHtml = `${renderHead("Ventas")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("ventas")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <!-- VISTA 1: Listado de ventas (380px panel derecho) -->
          <div id="sales-list-view" class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div class="flex items-center gap-gutter-sm">
                  <h1 class="font-headline text-headline-lg text-light-on-surface">Ventas</h1>
                  <span id="sales-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-md font-mono">0 ventas</span>
                </div>
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <input id="sale-search-input" type="search" placeholder="Venta, cliente, mascota o producto..." class="h-9 w-64 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                  <select id="sale-pet-filter" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                    <option value="all">Todas las ventas</option>
                    <option value="with-pet">Con mascota asociada</option>
                    <option value="no-pet">Mostrador / sin mascota</option>
                  </select>
                  <button type="button" id="new-sale-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add_shopping_cart</span>
                    <span>Nueva venta</span>
                  </button>
                </div>
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div class="flex flex-wrap gap-gutter-md px-gutter-lg pt-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/40">
                  <button type="button" data-stab="all" class="sale-tab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary text-label-lg">Todas</button>
                  <button type="button" data-stab="Borrador" class="sale-tab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant text-label-lg">Borradores</button>
                  <button type="button" data-stab="Facturada" class="sale-tab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant text-label-lg">Facturadas</button>
                </div>
                <div class="hidden xl:grid xl:grid-cols-[106px_96px_minmax(0,1fr)_minmax(0,1fr)_88px_136px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                  <span>Nº Venta</span><span>Fecha</span><span>Cliente</span><span>Productos</span><span class="text-right">Total</span><span class="text-right">Estado</span>
                </div>
                <div id="sales-list" class="divide-y divide-light-outline-variant"></div>
                <div id="sales-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
              </div>
            </section>

            <!-- Panel derecho (380px) -->
            <aside id="sale-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>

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
                  </div>
                  <p class="text-body-sm text-light-outline mt-0.5">Venta de productos y material en mostrador (los medicamentos veterinarios se aplican en Consulta / Visita).</p>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-gutter-xl items-start">
              <!-- Columna izquierda: Datos cliente/pagador + Multi-línea de conceptos -->
              <div class="min-w-0 space-y-gutter-lg">
                <!-- Bloque 1: Cliente, Mascota y Cliente pagador -->
                <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-md">
                  <h2 class="font-headline text-headline-md text-light-on-surface">1. Cliente, mascota y pagador</h2>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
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
                  </div>
                </section>

                <!-- Bloque 2: Conceptos y líneas de venta (multi-línea) -->
                <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-lg">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <h2 class="font-headline text-headline-md text-light-on-surface">2. Conceptos y líneas de venta (<span id="se-lines-count">0</span>)</h2>
                    <span class="text-label-sm text-light-outline">Añade tantos productos distintos como necesites</span>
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
                    <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.6fr)_104px_86px_58px_92px_36px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline">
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
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Mascota</span><span id="se-sum-pet" class="text-right truncate">—</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Líneas / Unidades</span><span id="se-sum-units" class="font-mono text-right">0 / 0</span></div>
                  </div>

                  <div id="se-stock-warn" hidden class="p-gutter-sm rounded bg-status-waiting-bg text-status-waiting-fg text-label-md flex items-start gap-1.5">
                    <span class="material-symbols-outlined text-[16px] shrink-0 mt-0.5">inventory_2</span>
                    <span id="se-stock-warn-text"></span>
                  </div>

                  <div id="se-tax-breakdown" class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm"></div>

                  <div class="space-y-gutter-xs">
                    <div class="grid grid-cols-2 gap-gutter-xs">
                      <button type="button" id="se-save-draft-btn" class="h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:bg-light-surface-container-low">Guardar borrador</button>
                      <button type="button" id="se-gen-invoice-btn" class="h-9 rounded border border-light-primary text-label-md text-light-primary hover:bg-light-secondary-container/40">Generar factura</button>
                    </div>
                    <button type="button" id="se-checkout-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container flex items-center justify-center gap-1.5">
                      <span class="material-symbols-outlined text-[18px]">payments</span>
                      <span>Cobrar ahora</span>
                    </button>
                    <button type="button" id="se-delete-draft-btn" hidden class="w-full h-8 rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg inline-flex items-center justify-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">delete</span><span>Eliminar borrador</span>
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
${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

      const PAGE_SIZE = 6;
      let currentPage = 1;
      let statusTab = 'all';
      let selectedSaleId = state.sales[0]?.id || null;

      // Editor state for full multi-line Nueva / Editar venta view
      let editingSale = null; // working copy: { id, isNew, clientId, payerClientId, petId, status, invoiceId, items: [], note }

      function showListView() {
        document.getElementById('sale-editor-view').hidden = true;
        document.getElementById('sales-list-view').hidden = false;
        renderSales();
      }

      function showEditorView(existingSale) {
        if (existingSale) {
          editingSale = { ...clone(existingSale), isNew: false };
        } else {
          const nextId = 'V-2026-' + String(state.nextSaleSeq).padStart(3, '0');
          editingSale = {
            id: nextId,
            isNew: true,
            date: '17 dic 2026',
            time: '12:15',
            clientId: 'walkin',
            payerClientId: 'walkin',
            petId: null,
            status: 'Borrador',
            invoiceId: null,
            items: [],
            note: '',
          };
        }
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
        sel.innerHTML = prods.map(p => \`<option value="\${p.id}" data-pvp="\${p.pvp}" data-iva="\${p.iva}">\${escHtml(p.name)} · \${fmtEuro(p.pvp)} (stock: \${p.stock})</option>\`).join('');
        const target = (prev && prods.find(p => p.id === prev)) || prods[0];
        if (target) {
          sel.value = target.id;
          if (!preserveSelection) {
            document.getElementById('se-pvp').value = target.pvp.toFixed(2);
            document.getElementById('se-iva').value = String(target.iva);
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
            renderEditor();
          }
        );
        bindSaleClientSearch(
          document.getElementById('se-payer-search'),
          document.getElementById('se-payer-results'),
          () => editingSale.payerClientId,
          (cid) => {
            editingSale.payerClientId = cid;
            renderEditor();
          }
        );
        populateEditorPets();
        document.getElementById('se-note').value = editingSale.note || '';
      }

      function renderEditor() {
        if (!editingSale) return;
        const cli = getClientById(editingSale.clientId);
        const payer = getClientById(editingSale.payerClientId);
        const pet = editingSale.petId ? getPetById(editingSale.petId) : null;

        document.getElementById('se-heading').textContent = (editingSale.isNew ? 'Nueva venta' : 'Editar venta') + ' · ' + editingSale.id;
        const stBadge = document.getElementById('se-status-badge');
        stBadge.textContent = editingSale.status;
        stBadge.className = 'px-2 py-0.5 rounded-sm text-label-sm ' + badgeClassFor(editingSale.status);

        document.getElementById('se-client-search').value = cli.name;
        document.getElementById('se-payer-search').value = payer.name;
        document.getElementById('se-payer-diff-note').hidden = (editingSale.clientId === editingSale.payerClientId);
        document.getElementById('se-delete-draft-btn').hidden = editingSale.isNew || editingSale.status !== 'Borrador';

        document.getElementById('se-lines-count').textContent = String(editingSale.items.length);
        const tbl = document.getElementById('se-lines-table');
        const empty = document.getElementById('se-lines-empty');
        if (!editingSale.items.length) {
          tbl.innerHTML = '';
          empty.hidden = false;
        } else {
          empty.hidden = true;
          tbl.innerHTML = editingSale.items.map((it, idx) => {
            const prod = state.products.find(p => p.id === it.prodId);
            return \`<div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1.6fr)_104px_86px_58px_92px_36px] gap-gutter-sm px-gutter-md py-gutter-sm items-center text-body-sm">
              <div class="min-w-0">
                <p class="font-medium text-light-on-surface truncate">\${escHtml(it.name)}</p>
                <p class="text-label-sm text-light-outline truncate">\${prod ? escHtml(prod.category) + ' · Stock: ' + prod.stock : 'Producto'}</p>
              </div>
              <div class="flex items-center justify-center gap-1">
                <button type="button" data-qdec="\${idx}" class="w-7 h-7 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-label-lg">-</button>
                <span class="w-7 text-center font-mono text-label-md">\${it.qty}</span>
                <button type="button" data-qinc="\${idx}" class="w-7 h-7 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-label-lg">+</button>
              </div>
              <span class="font-mono text-right text-light-on-surface-variant">\${fmtEuro(it.pvp)}</span>
              <span class="font-mono text-right text-light-outline">\${it.iva}%</span>
              <span class="font-mono text-right font-semibold text-light-on-surface">\${fmtEuro(it.qty * it.pvp)}</span>
              <button type="button" data-sdel="\${idx}" title="Eliminar línea" class="w-7 h-7 rounded text-light-outline hover:text-status-cancelled-fg flex items-center justify-center justify-self-end"><span class="material-symbols-outlined text-[16px]">delete</span></button>
            </div>\`;
          }).join('');

          tbl.querySelectorAll('[data-qdec]').forEach(b => {
            b.addEventListener('click', () => {
              const it = editingSale.items[Number(b.dataset.qdec)];
              if (it.qty > 1) { it.qty -= 1; renderEditor(); }
            });
          });
          tbl.querySelectorAll('[data-qinc]').forEach(b => {
            b.addEventListener('click', () => {
              const it = editingSale.items[Number(b.dataset.qinc)];
              it.qty += 1; renderEditor();
            });
          });
          tbl.querySelectorAll('[data-sdel]').forEach(b => {
            b.addEventListener('click', () => {
              editingSale.items.splice(Number(b.dataset.sdel), 1);
              renderEditor();
            });
          });
        }

        // Stock warning check
        const stockIssues = [];
        editingSale.items.forEach(it => {
          const prod = state.products.find(p => p.id === it.prodId);
          if (prod && prod.stock < it.qty) stockIssues.push(prod.name + ' (stock ' + prod.stock + ', pedido ' + it.qty + ')');
        });
        const sw = document.getElementById('se-stock-warn');
        if (stockIssues.length) {
          document.getElementById('se-stock-warn-text').textContent = 'Stock insuficiente en: ' + stockIssues.join(', ');
          sw.hidden = false;
        } else sw.hidden = true;

        // Summary & Multi-IVA
        const totalUnits = editingSale.items.reduce((s, it) => s + it.qty, 0);
        const br = calcInvoiceBreakdown(editingSale.items);
        document.getElementById('se-sum-client').textContent = cli.name;
        document.getElementById('se-sum-payer').textContent = payer.name;
        document.getElementById('se-sum-pet').textContent = pet ? pet.name : '—';
        document.getElementById('se-sum-units').textContent = editingSale.items.length + ' / ' + totalUnits;
        document.getElementById('se-tax-breakdown').innerHTML = \`
          \${br.base10 > 0 ? \`<div class="flex justify-between"><span class="text-light-outline">Base / IVA 10%</span><span class="font-mono">\${fmtEuro(br.base10)} / \${fmtEuro(br.iva10)}</span></div>\` : ''}
          \${br.base21 > 0 ? \`<div class="flex justify-between"><span class="text-light-outline">Base / IVA 21%</span><span class="font-mono">\${fmtEuro(br.base21)} / \${fmtEuro(br.iva21)}</span></div>\` : ''}
          <div class="flex justify-between items-center pt-1 border-t border-light-outline-variant">
            <span class="text-title-md">Total IVA incluido</span>
            <span class="font-mono text-headline-md text-light-primary">\${fmtEuro(br.total)}</span>
          </div>
        \`;

        const disabled = editingSale.items.length === 0;
        document.getElementById('se-save-draft-btn').disabled = disabled;
        document.getElementById('se-gen-invoice-btn').disabled = disabled;
        document.getElementById('se-checkout-btn').disabled = disabled;
      }

      function persistEditingSale() {
        editingSale.note = document.getElementById('se-note').value.trim();
        let saved = state.sales.find(x => x.id === editingSale.id);
        if (!saved) {
          state.nextSaleSeq++;
          saved = {
            id: editingSale.id,
            date: editingSale.date,
            time: editingSale.time,
            clientId: editingSale.clientId,
            payerClientId: editingSale.payerClientId,
            petId: editingSale.petId,
            status: editingSale.status,
            invoiceId: editingSale.invoiceId,
            items: clone(editingSale.items),
            note: editingSale.note,
          };
          // Deduct stock on initial save
          saved.items.forEach(it => {
            const prod = state.products.find(p => p.id === it.prodId);
            if (prod) prod.stock = Math.max(0, prod.stock - it.qty);
          });
          state.sales.unshift(saved);
          editingSale.isNew = false;
        } else {
          Object.assign(saved, {
            clientId: editingSale.clientId,
            payerClientId: editingSale.payerClientId,
            petId: editingSale.petId,
            items: clone(editingSale.items),
            note: editingSale.note,
          });
        }
        selectedSaleId = saved.id;
        saveState(state);
        populateEditorProducts(true);
        return saved;
      }

      document.getElementById('se-cat-filter').addEventListener('change', () => populateEditorProducts(false));
      document.getElementById('se-prod-select').addEventListener('change', () => {
        const opt = document.getElementById('se-prod-select').selectedOptions[0];
        if (opt) {
          document.getElementById('se-pvp').value = Number(opt.dataset.pvp || 0).toFixed(2);
          document.getElementById('se-iva').value = String(opt.dataset.iva || 21);
        }
      });
      document.getElementById('se-pet-select').addEventListener('change', (e) => {
        editingSale.petId = e.target.value || null;
        renderEditor();
      });
      document.getElementById('se-add-line-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const prod = state.products.find(p => p.id === document.getElementById('se-prod-select').value);
        if (!prod) return;
        const qty = Math.max(1, parseInt(document.getElementById('se-qty').value, 10) || 1);
        const pvp = Math.max(0, parseFloat(document.getElementById('se-pvp').value) || prod.pvp);
        const iva = Number(document.getElementById('se-iva').value) === 10 ? 10 : 21;
        const existing = editingSale.items.find(i => i.prodId === prod.id && Math.abs(i.pvp - pvp) < 0.005 && i.iva === iva);
        if (existing) existing.qty += qty;
        else editingSale.items.push({ prodId: prod.id, name: prod.name, qty, pvp, iva });
        document.getElementById('se-qty').value = '1';
        renderEditor();
      });

      document.getElementById('se-save-draft-btn').addEventListener('click', () => {
        const saved = persistEditingSale();
        const inv = upsertSaleInvoice(saved, true);
        editingSale.status = saved.status;
        editingSale.invoiceId = inv.id;
        renderEditor();
        document.getElementById('se-feedback-msg').textContent = 'Venta ' + saved.id + ' guardada como borrador en Facturación (' + inv.id + ').';
        document.getElementById('se-go-billing-link').href = '../facturacion/Facturacion.html?invoiceId=' + inv.id;
        document.getElementById('se-feedback').hidden = false;
      });
      document.getElementById('se-gen-invoice-btn').addEventListener('click', () => {
        const saved = persistEditingSale();
        const inv = upsertSaleInvoice(saved, false);
        editingSale.status = saved.status;
        editingSale.invoiceId = inv.id;
        renderEditor();
        document.getElementById('se-feedback-msg').textContent = 'Factura ' + inv.id + ' generada para la venta ' + saved.id + '.';
        document.getElementById('se-go-billing-link').href = '../facturacion/Facturacion.html?invoiceId=' + inv.id;
        document.getElementById('se-feedback').hidden = false;
      });
      document.getElementById('se-checkout-btn').addEventListener('click', () => {
        const saved = persistEditingSale();
        const br = calcInvoiceBreakdown(saved.items);
        const pet = saved.petId ? getPetById(saved.petId) : null;
        openCheckoutModal({
          payerClientId: saved.payerClientId || saved.clientId,
          ownerClientId: saved.clientId,
          petName: pet ? pet.name : '',
          currentDocId: saved.invoiceId || saved.id,
          currentDocLabel: 'Venta mostrador · ' + saved.id,
          currentAmount: br.total,
          onConfirmed: () => renderEditor(),
        });
      });
      document.getElementById('se-delete-draft-btn').addEventListener('click', () => {
        if (!confirm('¿Eliminar el borrador de venta ' + editingSale.id + '?')) return;
        state.sales = state.sales.filter(x => x.id !== editingSale.id);
        selectedSaleId = state.sales[0]?.id || null;
        saveState(state);
        showListView();
      });
      document.getElementById('back-to-sales-btn').addEventListener('click', showListView);

      function getFilteredSales() {
        const q = document.getElementById('sale-search-input').value.trim().toLowerCase();
        const pf = document.getElementById('sale-pet-filter').value;
        return state.sales.filter(s => {
          if (statusTab !== 'all' && s.status !== statusTab) return false;
          if (pf === 'with-pet' && !s.petId) return false;
          if (pf === 'no-pet' && s.petId) return false;
          if (!q) return true;
          const cli = getClientById(s.clientId);
          const pet = s.petId ? getPetById(s.petId) : null;
          return s.id.toLowerCase().includes(q) || cli.name.toLowerCase().includes(q) || (pet && pet.name.toLowerCase().includes(q)) || s.items.some(it => it.name.toLowerCase().includes(q));
        });
      }

      function renderSales() {
        const rows = getFilteredSales();
        document.getElementById('sales-count').textContent = rows.length + (rows.length === 1 ? ' venta' : ' ventas');
        const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;
        const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
        if (!rows.some(s => s.id === selectedSaleId) && rows[0]) selectedSaleId = rows[0].id;

        const list = document.getElementById('sales-list');
        list.innerHTML = pageRows.length ? pageRows.map(s => {
          const cli = getClientById(s.clientId);
          const pet = s.petId ? getPetById(s.petId) : null;
          const tot = calcInvoiceBreakdown(s.items).total;
          const sel = s.id === selectedSaleId;
          return \`<button type="button" data-sid="\${s.id}" class="sale-row w-full text-left grid grid-cols-1 xl:grid-cols-[106px_96px_minmax(0,1fr)_minmax(0,1fr)_88px_136px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/45' : 'hover:bg-light-surface-container-low/70'}">
            <span class="font-mono text-label-md text-light-on-surface">\${escHtml(s.id)}</span>
            <span class="font-mono text-label-sm text-light-outline">\${escHtml(s.date)}</span>
            <div class="min-w-0">
              <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(cli.name)}</p>
              <p class="text-label-sm text-light-outline truncate">\${pet ? escHtml(pet.name) : 'Mostrador'}</p>
            </div>
            <p class="text-body-sm text-light-on-surface-variant truncate">\${escHtml(s.items.map(i => i.qty + '× ' + i.name).join(', '))}</p>
            <span class="font-mono text-label-lg text-right text-light-primary">\${fmtEuro(tot)}</span>
            <div class="xl:text-right"><span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(s.status)}">\${escHtml(s.status)}</span></div>
          </button>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin ventas para este filtro.</div>';

        list.querySelectorAll('.sale-row').forEach(btn => {
          btn.addEventListener('click', () => { selectedSaleId = btn.dataset.sid; renderSales(); });
        });

        const pag = document.getElementById('sales-pagination');
        const start = rows.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
        const end = Math.min(rows.length, currentPage * PAGE_SIZE);
        pag.innerHTML = \`
          <span>Mostrando \${start}–\${end} de \${rows.length}</span>
          <div class="flex items-center gap-1">
            <button type="button" id="sale-prev" \${currentPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Anterior</button>
            <span class="px-2 font-mono text-label-sm">\${currentPage}/\${totalPages}</span>
            <button type="button" id="sale-next" \${currentPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Siguiente</button>
          </div>
        \`;
        document.getElementById('sale-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderSales(); } });
        document.getElementById('sale-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; renderSales(); } });
        renderSaleDetail();
      }

      function upsertSaleInvoice(sale, asDraft) {
        const pet = sale.petId ? getPetById(sale.petId) : null;
        let inv = sale.invoiceId ? state.invoices.find(x => x.id === sale.invoiceId) : null;
        const items = sale.items.map(i => ({ desc: i.name, qty: i.qty, unitPrice: i.pvp, iva: i.iva }));
        if (!inv) {
          const newId = asDraft ? 'draft-v-' + Date.now() : 'F-2026-' + (state.nextInvoiceSeq++);
          inv = {
            id: newId,
            isDraft: asDraft,
            date: sale.date,
            origin: 'Venta mostrador · ' + sale.id,
            ownerClientId: sale.clientId,
            payerClientId: sale.payerClientId || sale.clientId,
            petId: sale.petId,
            petLabel: pet ? pet.name + ' (' + pet.species + ')' : '—',
            status: asDraft ? 'Borrador' : 'Pendiente',
            method: '—',
            paidAmount: 0,
            items,
          };
          state.invoices.unshift(inv);
          sale.invoiceId = inv.id;
        } else {
          if (!asDraft && inv.isDraft) {
            inv.id = 'F-2026-' + (state.nextInvoiceSeq++);
            inv.isDraft = false;
            inv.status = 'Pendiente';
            sale.invoiceId = inv.id;
          }
          inv.payerClientId = sale.payerClientId || sale.clientId;
          inv.items = items;
        }
        sale.status = asDraft ? 'Borrador' : 'Facturada';
        saveState(state);
        if (!document.getElementById('sales-list-view').hidden) renderSales();
        return inv;
      }

      function renderSaleDetail() {
        const s = state.sales.find(x => x.id === selectedSaleId) || state.sales[0];
        const panel = document.getElementById('sale-detail-panel');
        if (!s) {
          panel.innerHTML = '<p class="text-body-sm text-light-outline">Sin ventas registradas.</p>';
          return;
        }
        const cli = getClientById(s.clientId);
        const pet = s.petId ? getPetById(s.petId) : null;
        const br = calcInvoiceBreakdown(s.items);
        const editable = s.status === 'Borrador';

        panel.innerHTML = \`
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="font-mono text-label-sm text-light-outline">\${escHtml(s.id)} · \${escHtml(s.date)} \${escHtml(s.time)}</p>
              <h2 class="font-headline text-headline-md text-light-on-surface mt-0.5">\${escHtml(cli.name)}</h2>
              \${pet ? '<p class="text-label-md text-light-outline">Mascota: ' + escHtml(pet.name) + '</p>' : ''}
            </div>
            <span class="px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(s.status)}">\${escHtml(s.status)}</span>
          </div>

          <div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant">
            <label for="sale-payer-sel" class="block text-label-sm text-light-outline mb-1">Cliente pagador (puede diferir del cliente/propietario)</label>
            <select id="sale-payer-sel" class="w-full h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
              \${[...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es')).map(c => \`<option value="\${c.id}" \${(s.payerClientId || s.clientId) === c.id ? 'selected' : ''}>\${escHtml(c.name)}</option>\`).join('')}
              <option value="walkin" \${(s.payerClientId || s.clientId) === 'walkin' ? 'selected' : ''}>Cliente de paso (Mostrador)</option>
            </select>
          </div>

          <div class="space-y-gutter-xs border-t border-light-outline-variant pt-gutter-md">
            <div class="flex items-center justify-between">
              <h3 class="text-title-md text-light-on-surface">Conceptos (\${s.items.length})</h3>
              \${editable ? '<button type="button" id="open-full-sale-editor-btn" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5"><span class="material-symbols-outlined text-[14px]">open_in_full</span><span>Abrir vista completa</span></button>' : ''}
            </div>
            <div class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden">
              \${s.items.map((it, idx) => \`<div class="px-gutter-sm py-gutter-xs flex items-center justify-between gap-2 text-body-sm">
                <div class="min-w-0">
                  <p class="text-light-on-surface truncate">\${escHtml(it.name)}</p>
                  <p class="text-label-sm font-mono text-light-outline">\${it.qty} × \${fmtEuro(it.pvp)} · IVA \${it.iva}%</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <span class="font-mono font-semibold">\${fmtEuro(it.qty * it.pvp)}</span>
                  \${editable ? \`<button type="button" data-del-line="\${idx}" class="text-light-outline hover:text-status-cancelled-fg"><span class="material-symbols-outlined text-[16px]">delete</span></button>\` : ''}
                </div>
              </div>\`).join('')}
            </div>
            \${editable ? \`<form id="sale-add-line-form" class="flex gap-gutter-xs pt-gutter-xs">
              <select id="sale-add-prod" class="min-w-0 flex-1 h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                \${state.products.map(p => \`<option value="\${p.id}">\${escHtml(p.name)} (\${fmtEuro(p.pvp)})</option>\`).join('')}
              </select>
              <button type="submit" class="h-8 px-2.5 rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-surface-container-low shrink-0">+ Añadir</button>
            </form>\` : ''}
          </div>

          <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm">
            \${br.base10 > 0 ? \`<div class="flex justify-between"><span class="text-light-outline">Base / IVA 10%</span><span class="font-mono">\${fmtEuro(br.base10)} / \${fmtEuro(br.iva10)}</span></div>\` : ''}
            \${br.base21 > 0 ? \`<div class="flex justify-between"><span class="text-light-outline">Base / IVA 21%</span><span class="font-mono">\${fmtEuro(br.base21)} / \${fmtEuro(br.iva21)}</span></div>\` : ''}
            <div class="flex justify-between items-center pt-1 border-t border-light-outline-variant">
              <span class="text-title-md">Total IVA incluido</span>
              <span class="font-mono text-headline-md text-light-primary">\${fmtEuro(br.total)}</span>
            </div>
          </div>

          <div class="space-y-gutter-xs pt-gutter-xs">
            \${editable ? \`<div class="grid grid-cols-2 gap-gutter-xs">
              <button type="button" id="sale-save-draft-btn" class="h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:bg-light-surface-container-low">Guardar borrador</button>
              <button type="button" id="sale-gen-invoice-btn" class="h-9 rounded border border-light-primary text-label-md text-light-primary hover:bg-light-secondary-container/40">Generar factura</button>
            </div>\` : ''}
            <button type="button" id="sale-checkout-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">payments</span>
              <span>Cobrar ahora</span>
            </button>
            \${editable ? \`<button type="button" id="sale-delete-btn" class="w-full h-8 rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg inline-flex items-center justify-center gap-1">
              <span class="material-symbols-outlined text-[16px]">delete</span><span>Eliminar borrador</span>
            </button>\` : ''}
            \${s.invoiceId ? \`<a href="../facturacion/Facturacion.html?invoiceId=\${s.invoiceId}" class="w-full h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
              <span class="material-symbols-outlined text-[16px]">receipt_long</span><span>Ver en Facturación (\${escHtml(s.invoiceId)})</span>
            </a>\` : ''}
          </div>
        \`;

        document.getElementById('open-full-sale-editor-btn')?.addEventListener('click', () => showEditorView(s));
        document.getElementById('sale-payer-sel')?.addEventListener('change', (e) => { s.payerClientId = e.target.value; saveState(state); });
        panel.querySelectorAll('[data-del-line]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (s.items.length <= 1) return;
            s.items.splice(Number(btn.dataset.delLine), 1);
            saveState(state); renderSales();
          });
        });
        document.getElementById('sale-add-line-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const prod = state.products.find(p => p.id === document.getElementById('sale-add-prod').value);
          if (!prod) return;
          const existing = s.items.find(i => i.prodId === prod.id);
          if (existing) existing.qty += 1;
          else s.items.push({ prodId: prod.id, name: prod.name, qty: 1, pvp: prod.pvp, iva: prod.iva });
          prod.stock = Math.max(0, prod.stock - 1);
          saveState(state); renderSales();
        });
        document.getElementById('sale-save-draft-btn')?.addEventListener('click', () => upsertSaleInvoice(s, true));
        document.getElementById('sale-gen-invoice-btn')?.addEventListener('click', () => upsertSaleInvoice(s, false));
        document.getElementById('sale-delete-btn')?.addEventListener('click', () => {
          if (!confirm('¿Eliminar el borrador de venta ' + s.id + '?')) return;
          if (s.invoiceId) state.invoices = state.invoices.filter(x => !(x.id === s.invoiceId && x.isDraft));
          state.sales = state.sales.filter(x => x.id !== s.id);
          selectedSaleId = state.sales[0]?.id || null;
          saveState(state); renderSales();
        });
        document.getElementById('sale-checkout-btn')?.addEventListener('click', () => {
          openCheckoutModal({
            payerClientId: s.payerClientId || s.clientId,
            ownerClientId: s.clientId,
            petName: pet ? pet.name : '',
            currentDocId: s.invoiceId || s.id,
            currentDocLabel: 'Venta mostrador · ' + s.id,
            currentAmount: br.total,
            onConfirmed: () => renderSales(),
          });
        });
      }

      document.getElementById('new-sale-btn').addEventListener('click', () => showEditorView(null));

      document.querySelectorAll('.sale-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          statusTab = btn.dataset.stab; currentPage = 1;
          document.querySelectorAll('.sale-tab-btn').forEach(b => {
            const on = b === btn;
            b.className = on
              ? 'sale-tab-btn pb-gutter-sm border-b-2 border-light-primary text-light-primary text-label-lg'
              : 'sale-tab-btn pb-gutter-sm border-b-2 border-transparent text-light-on-surface-variant text-label-lg';
          });
          renderSales();
        });
      });
      document.getElementById('sale-search-input').addEventListener('input', () => { currentPage = 1; renderSales(); });
      document.getElementById('sale-pet-filter').addEventListener('change', () => { currentPage = 1; renderSales(); });

      renderSales();
    </script>
  </body>
</html>`;

writeScreen("screens/ventas/Ventas.html", ventasHtml);

// ============================================================================
// 8. FACTURACIÓN Y PRESUPUESTOS (380px · xl:grid compact · pagination · multi-IVA · single filter · Facturación vs Presupuestos tabs)
// ============================================================================
const facturacionHtml = `${renderHead("Facturación")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("facturacion")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <!-- Pestañas superiores unificadas con Agenda: Facturación | Presupuestos -->
              <div role="tablist" aria-label="Secciones de facturación" class="flex items-center gap-gutter-lg border-b border-light-outline-variant">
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

              <!-- Controles dentro de la pestaña activa -->
              <div class="space-y-gutter-md">
                <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <input id="invoice-search-input" type="search" placeholder="Nº documento, cliente, NIF o mascota..." class="h-9 w-64 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                    <select id="invoice-status-filter" aria-label="Filtrar por tipo o estado" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"></select>
                    <span id="invoices-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-mono">0 documentos</span>
                  </div>
                  <button type="button" id="new-doc-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">note_add</span>
                    <span id="new-doc-btn-label">Nuevo borrador</span>
                  </button>
                </div>

                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div id="billing-table-header" class="hidden xl:grid xl:grid-cols-[118px_96px_minmax(0,1.2fr)_minmax(0,1fr)_92px_100px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                    <span>Documento</span><span>Fecha</span><span>Cliente pagador</span><span>Paciente / Origen</span><span class="text-right">Total</span><span class="text-right">Estado</span>
                  </div>
                  <div id="invoices-list" class="divide-y divide-light-outline-variant"></div>
                  <div id="invoices-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
                </div>
              </div>
            </section>

            <!-- Panel derecho (380px) -->
            <aside id="invoice-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>
        </main>
      </div>
    </div>

${renderCheckoutModalHtml()}
${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

      const PAGE_SIZE = 6;
      let currentPage = 1;
      let activeSection = urlParams.get('tab') === 'presupuestos' ? 'presupuestos' : 'facturacion';
      let isEditingDoc = false;
      const paramClientId = urlParams.get('clientId');
      const paramInvId = urlParams.get('invoiceId');
      let selectedInvId = paramInvId || (paramClientId ? (state.invoices.find(i => i.payerClientId === paramClientId)?.id || state.invoices[0]?.id) : state.invoices[0]?.id);
      let selectedQuoteId = state.quotes[0]?.id || null;

      if (paramClientId) {
        const cli = getClientById(paramClientId);
        if (cli) document.getElementById('invoice-search-input').value = cli.name;
      }

      const statusFilterSel = document.getElementById('invoice-status-filter');

      function populateStatusFilterForSection() {
        if (activeSection === 'facturacion') {
          statusFilterSel.innerHTML = \`
            <option value="all">Todos los documentos</option>
            <option value="drafts">Solo borradores</option>
            <option value="numbered">Solo facturas numeradas</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Parcial">Parcial</option>
            <option value="Pagada">Pagada</option>
            <option value="Anulada">Anulada</option>
          \`;
          document.getElementById('new-doc-btn-label').textContent = 'Nuevo borrador';
          document.getElementById('billing-table-header').innerHTML = '<span>Documento</span><span>Fecha</span><span>Cliente pagador</span><span>Paciente / Origen</span><span class="text-right">Total</span><span class="text-right">Estado</span>';
        } else {
          statusFilterSel.innerHTML = \`
            <option value="all">Todos los presupuestos</option>
            <option value="Borrador">Borrador</option>
            <option value="Enviado">Enviado</option>
            <option value="Aceptado">Aceptado</option>
            <option value="Rechazado">Rechazado</option>
            <option value="Caducado">Caducado</option>
          \`;
          document.getElementById('new-doc-btn-label').textContent = 'Nuevo presupuesto';
          document.getElementById('billing-table-header').innerHTML = '<span>Presupuesto</span><span>Validez</span><span>Cliente</span><span>Paciente / Concepto</span><span class="text-right">Total</span><span class="text-right">Estado</span>';
        }
      }

      function updateSectionTabVisuals() {
        document.getElementById('tab-count-facturacion').textContent = String(state.invoices.length);
        document.getElementById('tab-count-presupuestos').textContent = String(state.quotes.length);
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

      function getFilteredInvoices() {
        const q = document.getElementById('invoice-search-input').value.trim().toLowerCase();
        const st = statusFilterSel.value;
        return state.invoices.filter(inv => {
          if (st === 'drafts' && !inv.isDraft) return false;
          if (st === 'numbered' && inv.isDraft) return false;
          if (['Pendiente', 'Parcial', 'Pagada', 'Anulada'].includes(st) && inv.status !== st) return false;
          if (!q) return true;
          const payer = getClientById(inv.payerClientId);
          return [inv.id, payer.name, payer.dni, inv.petLabel, inv.documentType, inv.origin, inv.exampleSet==='billing-v1'?'demo':''].some(value => String(value || '').toLowerCase().includes(q));
        });
      }

      function getFilteredQuotes() {
        const q = document.getElementById('invoice-search-input').value.trim().toLowerCase();
        const st = statusFilterSel.value;
        return state.quotes.filter(qt => {
          if (st !== 'all' && qt.status !== st) return false;
          if (!q) return true;
          const cli = getClientById(qt.payerClientId);
          return qt.id.toLowerCase().includes(q) || cli.name.toLowerCase().includes(q) || (cli.dni || '').toLowerCase().includes(q) || (qt.petLabel || '').toLowerCase().includes(q) || qt.items.some(it => it.desc.toLowerCase().includes(q));
        });
      }

      function renderCurrentSection() {
        updateSectionTabVisuals();
        if (activeSection === 'facturacion') renderInvoices();
        else renderQuotes();
      }

      function renderInvoices() {
        const rows = getFilteredInvoices();
        document.getElementById('invoices-count').textContent = rows.length + (rows.length === 1 ? ' documento' : ' documentos');
        const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;
        const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
        if (!rows.some(i => i.id === selectedInvId) && rows[0]) { selectedInvId = rows[0].id; isEditingDoc = false; }

        const list = document.getElementById('invoices-list');
        list.innerHTML = pageRows.length ? pageRows.map(inv => {
          const payer = getClientById(inv.payerClientId);
          const tot = getInvoiceTotal(inv);
          const sel = inv.id === selectedInvId;
          return \`<button type="button" data-iid="\${inv.id}" class="inv-row w-full text-left grid grid-cols-1 xl:grid-cols-[118px_96px_minmax(0,1.2fr)_minmax(0,1fr)_92px_100px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/45' : 'hover:bg-light-surface-container-low/70'}">
            <span class="font-mono text-label-md text-light-on-surface">\${inv.isDraft ? 'Borrador' : escHtml(inv.id)}</span>
            <span class="font-mono text-label-sm text-light-outline">\${escHtml(inv.date)}</span>
            <div class="min-w-0">
              <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(payer.name)}</p>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(payer.dni)}</p>
            </div>
            <p class="text-body-sm text-light-on-surface-variant truncate">\${escHtml(inv.petLabel || inv.origin)}</p>
            <span class="font-mono text-label-lg text-right text-light-on-surface">\${fmtEuro(tot)}</span>
            <div class="xl:text-right"><span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(inv.status)}">\${escHtml(inv.status)}</span></div>
          </button>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin documentos para este filtro.</div>';

        list.querySelectorAll('.inv-row').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedInvId = btn.dataset.iid;
            isEditingDoc = false;
            renderInvoices();
          });
        });

        renderPagination(rows.length, totalPages);
        renderInvoiceDetail();
      }

      function renderQuotes() {
        const rows = getFilteredQuotes();
        document.getElementById('invoices-count').textContent = rows.length + (rows.length === 1 ? ' presupuesto' : ' presupuestos');
        const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;
        const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
        if (!rows.some(q => q.id === selectedQuoteId) && rows[0]) { selectedQuoteId = rows[0].id; isEditingDoc = false; }

        const list = document.getElementById('invoices-list');
        list.innerHTML = pageRows.length ? pageRows.map(qt => {
          const cli = getClientById(qt.payerClientId);
          const tot = calcInvoiceBreakdown(qt.items).total;
          const sel = qt.id === selectedQuoteId;
          return \`<button type="button" data-qid="\${qt.id}" class="qt-row w-full text-left grid grid-cols-1 xl:grid-cols-[118px_96px_minmax(0,1.2fr)_minmax(0,1fr)_92px_100px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/45' : 'hover:bg-light-surface-container-low/70'}">
            <span class="font-mono text-label-md text-light-on-surface">\${escHtml(qt.id)}</span>
            <span class="font-mono text-label-sm text-light-outline">\${escHtml(qt.validUntil)}</span>
            <div class="min-w-0">
              <p class="text-body-sm font-medium text-light-on-surface truncate">\${escHtml(cli.name)}</p>
              <p class="text-label-sm font-mono text-light-outline truncate">\${escHtml(cli.dni)}</p>
            </div>
            <p class="text-body-sm text-light-on-surface-variant truncate">\${escHtml(qt.petLabel || qt.items[0]?.desc || '—')}</p>
            <span class="font-mono text-label-lg text-right text-light-on-surface">\${fmtEuro(tot)}</span>
            <div class="xl:text-right"><span class="inline-flex px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(qt.status)}">\${escHtml(qt.status)}</span></div>
          </button>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin presupuestos para este filtro.</div>';

        list.querySelectorAll('.qt-row').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedQuoteId = btn.dataset.qid;
            isEditingDoc = false;
            renderQuotes();
          });
        });

        renderPagination(rows.length, totalPages);
        renderQuoteDetail();
      }

      function renderPagination(totalCount, totalPages) {
        const pag = document.getElementById('invoices-pagination');
        const start = totalCount ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
        const end = Math.min(totalCount, currentPage * PAGE_SIZE);
        pag.innerHTML = \`
          <span>Mostrando \${start}–\${end} de \${totalCount}</span>
          <div class="flex items-center gap-1">
            <button type="button" id="inv-prev" \${currentPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Anterior</button>
            <span class="px-2 font-mono text-label-sm">\${currentPage}/\${totalPages}</span>
            <button type="button" id="inv-next" \${currentPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Siguiente</button>
          </div>
        \`;
        document.getElementById('inv-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderCurrentSection(); } });
        document.getElementById('inv-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; renderCurrentSection(); } });
      }

      function renderInvoiceDetail() {
        const inv = state.invoices.find(x => x.id === selectedInvId) || state.invoices[0];
        if (!inv) return;
        const payer = getClientById(inv.payerClientId);
        const owner = getClientById(inv.ownerClientId || inv.payerClientId);
        const br = calcInvoiceBreakdown(inv.items);
        const pending = getInvoicePending(inv);
        const diffPayer = inv.payerClientId !== (inv.ownerClientId || inv.payerClientId);
        const panel = document.getElementById('invoice-detail-panel');

        panel.innerHTML = \`
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="text-label-sm text-light-outline">\${escHtml(inv.origin)} · \${escHtml(inv.date)}</p>
              <h2 class="font-headline text-headline-md text-light-on-surface mt-0.5">\${inv.isDraft ? 'Borrador sin numerar' : escHtml(inv.id)}</h2>
            </div>
            <span class="px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(inv.status)}">\${escHtml(inv.status)}</span>
          </div>

          <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-gutter-xs text-body-sm">
            <div class="flex items-center justify-between gap-2">
              <span class="text-label-sm text-light-outline">Cliente pagador (titular factura)</span>
              \${inv.isDraft ? '' : '<a href="../clientes/Clientes.html?clientId=' + payer.id + '" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">group</span><span>Cliente</span></a>'}
            </div>
            \${inv.isDraft ? \`<select id="inv-payer-select" class="w-full h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
              \${[...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es')).map(c => \`<option value="\${c.id}" \${c.id === inv.payerClientId ? 'selected' : ''}>\${escHtml(c.name)} (\${escHtml(c.dni)})</option>\`).join('')}
              <option value="walkin" \${inv.payerClientId === 'walkin' ? 'selected' : ''}>Cliente de paso</option>
            </select>\` : \`<p class="text-title-md text-light-on-surface">\${escHtml(payer.name)}</p><p class="text-label-sm font-mono text-light-outline">\${escHtml(payer.dni)} · \${escHtml(payer.address)}</p>\`}
            <div class="pt-1 border-t border-light-outline-variant flex items-center justify-between text-label-sm">
              <span class="text-light-outline">Paciente / Propietario:</span>
              <span class="text-light-on-surface font-medium">\${escHtml(inv.petLabel || '—')} (\${escHtml(owner.name)})</span>
            </div>
            \${diffPayer ? '<p class="text-label-sm text-status-waiting-fg font-medium">Factura abonada por un cliente diferente al propietario</p>' : ''}
          </div>

          <div class="space-y-gutter-xs">
            <div class="flex items-center justify-between">
              <h3 class="text-title-md text-light-on-surface">Conceptos (\${inv.items.length})</h3>
              \${inv.isDraft ? \`<button type="button" id="toggle-edit-draft-btn" class="text-label-sm text-light-primary hover:underline">\${isEditingDoc ? 'Finalizar edición' : 'Editar líneas'}</button>\` : '<span class="text-label-sm text-light-outline">Documento numerado (inmutable)</span>'}
            </div>
            <div class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden max-h-64 overflow-y-auto">
              \${inv.items.map((it, idx) => \`<div class="px-gutter-sm py-gutter-xs flex items-center justify-between gap-2 text-body-sm">
                <div class="min-w-0">
                  <p class="text-light-on-surface truncate">\${escHtml(it.desc)}</p>
                  <p class="text-label-sm font-mono text-light-outline">\${it.qty} × \${fmtEuro(it.unitPrice)} · IVA \${it.iva}%</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <span class="font-mono font-semibold">\${fmtEuro(it.qty * it.unitPrice)}</span>
                  \${inv.isDraft && isEditingDoc ? \`<button type="button" data-del-item="\${idx}" class="text-light-outline hover:text-status-cancelled-fg"><span class="material-symbols-outlined text-[16px]">delete</span></button>\` : ''}
                </div>
              </div>\`).join('')}
            </div>
            \${inv.isDraft ? \`<form id="inv-add-concept-form" class="grid grid-cols-[minmax(0,1fr)_64px_62px_auto] gap-1 pt-1">
              <input id="ic-desc" type="text" required placeholder="Añadir concepto..." class="min-w-0 w-full h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
              <input id="ic-price" type="number" step="0.01" min="0" required placeholder="€" class="min-w-0 w-full h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" />
              <select id="ic-iva" class="min-w-0 w-full h-8 px-1 rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm"><option value="21">21%</option><option value="10">10%</option></select>
              <button type="submit" class="h-8 px-2 rounded bg-light-primary text-light-on-primary text-label-sm shrink-0">+</button>
            </form>\` : ''}
          </div>

          <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm">
            \${br.base10 > 0 ? \`<div class="flex justify-between"><span class="text-light-outline">Base / IVA 10%</span><span class="font-mono">\${fmtEuro(br.base10)} / \${fmtEuro(br.iva10)}</span></div>\` : ''}
            \${br.base21 > 0 ? \`<div class="flex justify-between"><span class="text-light-outline">Base / IVA 21%</span><span class="font-mono">\${fmtEuro(br.base21)} / \${fmtEuro(br.iva21)}</span></div>\` : ''}
            <div class="flex justify-between items-center pt-1 border-t border-light-outline-variant">
              <span class="text-title-md">Total factura</span>
              <span class="font-mono text-headline-md text-light-on-surface">\${fmtEuro(br.total)}</span>
            </div>
            \${!inv.isDraft && inv.status !== 'Anulada' ? \`<div class="flex justify-between text-label-md pt-1 border-t border-light-outline-variant">
              <span class="text-light-outline">Cobrado: <strong class="font-mono text-status-confirmed-fg">\${fmtEuro(inv.paidAmount || 0)}</strong></span>
              <span class="text-light-outline">Pendiente: <strong class="font-mono \${pending > 0 ? 'text-status-waiting-fg' : 'text-status-confirmed-fg'}">\${fmtEuro(pending)}</strong></span>
            </div>\` : ''}
          </div>

          <div class="space-y-gutter-xs">
            \${inv.isDraft ? \`<button type="button" id="emit-invoice-btn" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Numerar y emitir factura</button>
              <div class="grid grid-cols-2 gap-gutter-xs">
                <button type="button" id="inv-print-btn" class="h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                  <span class="material-symbols-outlined text-[16px]">print</span><span>Imprimir / PDF</span>
                </button>
                <button type="button" id="delete-draft-btn" class="h-8 rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg inline-flex items-center justify-center gap-1">
                  <span class="material-symbols-outlined text-[16px]">delete</span><span>Eliminar borrador</span>
                </button>
              </div>\` : ''}
            \${!inv.isDraft && (inv.status === 'Pendiente' || inv.status === 'Parcial') ? \`<button type="button" id="inv-checkout-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">payments</span><span>Cobrar ahora</span>
            </button>\` : ''}
            \${!inv.isDraft ? \`<div class="grid grid-cols-2 gap-gutter-xs">
              <button type="button" id="inv-print-btn" class="h-8 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">print</span><span>Imprimir / PDF</span>
              </button>
              \${inv.status !== 'Anulada' ? \`<button type="button" id="inv-annul-btn" class="h-8 rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">cancel</span><span>Anular / Rectificar</span>
              </button>\` : '<span class="h-8 rounded bg-status-cancelled-bg text-status-cancelled-fg text-label-sm inline-flex items-center justify-center">Factura anulada</span>'}
            </div>\` : ''}
          </div>
        \`;

        document.getElementById('inv-payer-select')?.addEventListener('change', (e) => {
          inv.payerClientId = e.target.value; saveState(state); renderCurrentSection();
        });
        document.getElementById('toggle-edit-draft-btn')?.addEventListener('click', () => {
          isEditingDoc = !isEditingDoc; renderInvoiceDetail();
        });
        panel.querySelectorAll('[data-del-item]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (inv.items.length <= 1) return;
            inv.items.splice(Number(btn.dataset.delItem), 1);
            saveState(state); renderCurrentSection();
          });
        });
        document.getElementById('inv-add-concept-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          inv.items.push({
            desc: document.getElementById('ic-desc').value.trim(),
            qty: 1,
            unitPrice: parseFloat(document.getElementById('ic-price').value) || 0,
            iva: Number(document.getElementById('ic-iva').value),
          });
          saveState(state); renderCurrentSection();
        });
        document.getElementById('emit-invoice-btn')?.addEventListener('click', () => {
          const draftId = inv.id;
          inv.id = 'F-2026-' + (state.nextInvoiceSeq++);
          inv.isDraft = false;
          inv.documentType = 'Ordinaria';
          inv.status = 'Pendiente';
          for (const visit of state.visits) {
            if (visit.invoiceId !== draftId) continue;
            visit.invoiceId = inv.id;
            visit.billingStatus = inv.status;
          }
          selectedInvId = inv.id;
          isEditingDoc = false;
          saveState(state); renderCurrentSection();
        });
        document.getElementById('delete-draft-btn')?.addEventListener('click', () => {
          if (!confirm('¿Seguro que deseas eliminar este borrador?')) return;
          state.invoices = state.invoices.filter(x => x.id !== inv.id);
          selectedInvId = state.invoices[0]?.id || null;
          isEditingDoc = false;
          saveState(state); renderCurrentSection();
        });
        document.getElementById('inv-checkout-btn')?.addEventListener('click', () => {
          openCheckoutModal({
            payerClientId: inv.payerClientId,
            ownerClientId: inv.ownerClientId || inv.payerClientId,
            petName: inv.petLabel || '',
            currentDocId: inv.id,
            currentDocLabel: inv.id + ' · ' + (inv.petLabel || inv.origin),
            currentAmount: pending,
            onConfirmed: () => renderCurrentSection(),
          });
        });
        document.getElementById('inv-print-btn')?.addEventListener('click', () => {
          openPreviewModal({
            title: inv.isDraft ? 'Borrador sin numerar' : 'Factura ' + inv.id,
            subtitle: state.clinic.name + ' · CIF ' + state.clinic.cif + ' · ' + state.clinic.address,
            html: \`
              \${inv.isDraft ? '<div class="p-gutter-sm rounded bg-status-scheduled-bg text-status-scheduled-fg text-label-md">Documento en borrador (sin numeración ni validez fiscal definitiva).</div>' : ''}
              <div class="grid grid-cols-2 gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
                <div><p class="text-label-sm text-light-outline">Cliente pagador</p><p class="text-title-md">\${escHtml(payer.name)}</p><p class="text-label-sm font-mono">\${escHtml(payer.dni)}</p><p class="text-label-sm text-light-outline">\${escHtml(payer.address)}</p></div>
                <div class="text-right"><p class="text-label-sm text-light-outline">Fecha emisión</p><p class="font-mono text-title-md">\${escHtml(inv.date)}</p><p class="text-label-sm text-light-outline mt-1">Paciente: \${escHtml(inv.petLabel || '—')}</p></div>
              </div>
              <div class="border border-light-outline-variant rounded overflow-hidden">
                <div class="px-gutter-md py-gutter-sm bg-light-surface-container-low grid grid-cols-[1fr_50px_54px_90px] text-label-sm uppercase text-light-outline">
                  <span>Concepto</span><span class="text-right">Ud.</span><span class="text-right">IVA</span><span class="text-right">Importe</span>
                </div>
                <div class="divide-y divide-light-outline-variant">
                  \${inv.items.map(it => \`<div class="px-gutter-md py-gutter-sm grid grid-cols-[1fr_50px_54px_90px]">
                    <span>\${escHtml(it.desc)}</span><span class="font-mono text-right">\${it.qty}</span><span class="font-mono text-right">\${it.iva}%</span><span class="font-mono text-right font-semibold">\${fmtEuro(it.qty * it.unitPrice)}</span>
                  </div>\`).join('')}
                </div>
              </div>
              <div class="text-right space-y-1">
                \${br.base10 > 0 ? '<p>Base 10%: <strong class="font-mono">' + fmtEuro(br.base10) + '</strong> · IVA 10%: <strong class="font-mono">' + fmtEuro(br.iva10) + '</strong></p>' : ''}
                \${br.base21 > 0 ? '<p>Base 21%: <strong class="font-mono">' + fmtEuro(br.base21) + '</strong> · IVA 21%: <strong class="font-mono">' + fmtEuro(br.iva21) + '</strong></p>' : ''}
                <p class="text-headline-md font-headline">Total: <span class="font-mono text-light-primary">\${fmtEuro(br.total)}</span></p>
              </div>
            \`,
          });
        });
        document.getElementById('inv-annul-btn')?.addEventListener('click', () => {
          if (!confirm('¿Anular la factura ' + inv.id + '? Esta acción marcará el documento como Anulada.')) return;
          inv.status = 'Anulada';
          saveState(state); renderCurrentSection();
        });
      }

      function renderQuoteDetail() {
        const qt = state.quotes.find(x => x.id === selectedQuoteId) || state.quotes[0];
        const panel = document.getElementById('invoice-detail-panel');
        if (!qt) {
          panel.innerHTML = '<p class="text-body-sm text-light-outline">Selecciona o crea un presupuesto.</p>';
          return;
        }
        const cli = getClientById(qt.payerClientId);
        const owner = getClientById(qt.ownerClientId || qt.payerClientId);
        const br = calcInvoiceBreakdown(qt.items);
        const editable = qt.status === 'Borrador' || qt.status === 'Enviado';

        panel.innerHTML = \`
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="text-label-sm text-light-outline">Emitido \${escHtml(qt.date)} · Válido hasta \${escHtml(qt.validUntil)}</p>
              <h2 class="font-headline text-headline-md text-light-on-surface mt-0.5">\${escHtml(qt.id)}</h2>
            </div>
            <span class="px-2 py-0.5 rounded-sm text-label-sm \${badgeClassFor(qt.status)}">\${escHtml(qt.status)}</span>
          </div>

          <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-gutter-xs text-body-sm">
            <div class="flex items-center justify-between gap-2">
              <span class="text-label-sm text-light-outline">Cliente destinatario</span>
              <a href="../clientes/Clientes.html?clientId=\${cli.id}" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">group</span><span>Cliente</span></a>
            </div>
            \${editable ? \`<select id="qt-client-select" class="w-full h-8 px-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
              \${[...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es')).map(c => \`<option value="\${c.id}" \${c.id === qt.payerClientId ? 'selected' : ''}>\${escHtml(c.name)} (\${escHtml(c.dni)})</option>\`).join('')}
            </select>\` : \`<p class="text-title-md text-light-on-surface">\${escHtml(cli.name)}</p><p class="text-label-sm font-mono text-light-outline">\${escHtml(cli.dni)}</p>\`}
            <div class="pt-1 border-t border-light-outline-variant flex items-center justify-between text-label-sm">
              <span class="text-light-outline">Paciente / Propietario:</span>
              <span class="text-light-on-surface font-medium">\${escHtml(qt.petLabel || '—')} (\${escHtml(owner.name)})</span>
            </div>
          </div>

          <div class="space-y-gutter-xs">
            <div class="flex items-center justify-between">
              <h3 class="text-title-md text-light-on-surface">Conceptos presupuestados (\${qt.items.length})</h3>
              \${editable ? \`<button type="button" id="toggle-edit-qt-btn" class="text-label-sm text-light-primary hover:underline">\${isEditingDoc ? 'Finalizar edición' : 'Editar líneas'}</button>\` : ''}
            </div>
            <div class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden max-h-60 overflow-y-auto">
              \${qt.items.map((it, idx) => \`<div class="px-gutter-sm py-gutter-xs flex items-center justify-between gap-2 text-body-sm">
                <div class="min-w-0">
                  <p class="text-light-on-surface truncate">\${escHtml(it.desc)}</p>
                  <p class="text-label-sm font-mono text-light-outline">\${it.qty} × \${fmtEuro(it.unitPrice)} · IVA \${it.iva}%</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <span class="font-mono font-semibold">\${fmtEuro(it.qty * it.unitPrice)}</span>
                  \${editable && isEditingDoc ? \`<button type="button" data-del-qt-item="\${idx}" class="text-light-outline hover:text-status-cancelled-fg"><span class="material-symbols-outlined text-[16px]">delete</span></button>\` : ''}
                </div>
              </div>\`).join('')}
            </div>
            \${editable ? \`<form id="qt-add-concept-form" class="grid grid-cols-[minmax(0,1fr)_64px_62px_auto] gap-1 pt-1">
              <input id="qtc-desc" type="text" required placeholder="Añadir concepto..." class="min-w-0 w-full h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
              <input id="qtc-price" type="number" step="0.01" min="0" required placeholder="€" class="min-w-0 w-full h-8 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" />
              <select id="qtc-iva" class="min-w-0 w-full h-8 px-1 rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm"><option value="21">21%</option><option value="10">10%</option></select>
              <button type="submit" class="h-8 px-2 rounded bg-light-primary text-light-on-primary text-label-sm shrink-0">+</button>
            </form>\` : ''}
          </div>

          <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm">
            \${br.base10 > 0 ? \`<div class="flex justify-between"><span class="text-light-outline">Base / IVA 10%</span><span class="font-mono">\${fmtEuro(br.base10)} / \${fmtEuro(br.iva10)}</span></div>\` : ''}
            \${br.base21 > 0 ? \`<div class="flex justify-between"><span class="text-light-outline">Base / IVA 21%</span><span class="font-mono">\${fmtEuro(br.base21)} / \${fmtEuro(br.iva21)}</span></div>\` : ''}
            <div class="flex justify-between items-center pt-1 border-t border-light-outline-variant">
              <span class="text-title-md">Total presupuesto</span>
              <span class="font-mono text-headline-md text-light-primary">\${fmtEuro(br.total)}</span>
            </div>
          </div>

          \${qt.notes ? \`<p class="text-body-sm text-light-on-surface-variant">\${escHtml(qt.notes)}</p>\` : ''}

          <!-- Estado y acciones del presupuesto -->
          <div class="space-y-gutter-xs">
            <div class="grid grid-cols-2 gap-gutter-xs">
              <select id="qt-status-sel" aria-label="Estado del presupuesto" class="h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-label-md">
                \${['Borrador','Enviado','Aceptado','Rechazado','Caducado'].map(s => \`<option value="\${s}" \${qt.status === s ? 'selected' : ''}>\${s}</option>\`).join('')}
              </select>
              <button type="button" id="qt-print-btn" class="h-9 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">print</span><span>Imprimir / PDF</span>
              </button>
            </div>
            \${qt.status !== 'Rechazado' && qt.status !== 'Caducado' ? \`<button type="button" id="qt-convert-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[18px]">transform</span>
              <span>Convertir a borrador de factura</span>
            </button>\` : ''}
            <button type="button" id="delete-quote-btn" class="w-full h-8 rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg inline-flex items-center justify-center gap-1">
              <span class="material-symbols-outlined text-[16px]">delete</span><span>Eliminar presupuesto</span>
            </button>
          </div>
        \`;

        document.getElementById('qt-client-select')?.addEventListener('change', (e) => {
          qt.payerClientId = e.target.value;
          qt.ownerClientId = e.target.value;
          const firstPet = state.pets.find(p => p.clientId === e.target.value);
          qt.petId = firstPet ? firstPet.id : null;
          qt.petLabel = firstPet ? firstPet.name + ' (' + firstPet.species + ')' : '—';
          saveState(state); renderCurrentSection();
        });
        document.getElementById('toggle-edit-qt-btn')?.addEventListener('click', () => {
          isEditingDoc = !isEditingDoc; renderQuoteDetail();
        });
        panel.querySelectorAll('[data-del-qt-item]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (qt.items.length <= 1) return;
            qt.items.splice(Number(btn.dataset.delQtItem), 1);
            saveState(state); renderCurrentSection();
          });
        });
        document.getElementById('qt-add-concept-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          qt.items.push({
            desc: document.getElementById('qtc-desc').value.trim(),
            qty: 1,
            unitPrice: parseFloat(document.getElementById('qtc-price').value) || 0,
            iva: Number(document.getElementById('qtc-iva').value),
          });
          saveState(state); renderCurrentSection();
        });
        document.getElementById('qt-status-sel')?.addEventListener('change', (e) => {
          qt.status = e.target.value;
          saveState(state); renderCurrentSection();
        });
        document.getElementById('qt-print-btn')?.addEventListener('click', () => {
          openPreviewModal({
            title: 'Presupuesto ' + qt.id,
            subtitle: state.clinic.name + ' · CIF ' + state.clinic.cif + ' · Válido hasta ' + qt.validUntil,
            html: \`
              <div class="grid grid-cols-2 gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
                <div><p class="text-label-sm text-light-outline">Cliente</p><p class="text-title-md">\${escHtml(cli.name)}</p><p class="text-label-sm font-mono">\${escHtml(cli.dni)}</p></div>
                <div class="text-right"><p class="text-label-sm text-light-outline">Fecha / Validez</p><p class="font-mono text-body-sm">\${escHtml(qt.date)} → \${escHtml(qt.validUntil)}</p><p class="text-label-sm text-light-outline mt-1">Paciente: \${escHtml(qt.petLabel || '—')}</p></div>
              </div>
              <div class="border border-light-outline-variant rounded overflow-hidden">
                <div class="px-gutter-md py-gutter-sm bg-light-surface-container-low grid grid-cols-[1fr_50px_54px_90px] text-label-sm uppercase text-light-outline">
                  <span>Concepto</span><span class="text-right">Ud.</span><span class="text-right">IVA</span><span class="text-right">Importe</span>
                </div>
                <div class="divide-y divide-light-outline-variant">
                  \${qt.items.map(it => \`<div class="px-gutter-md py-gutter-sm grid grid-cols-[1fr_50px_54px_90px]">
                    <span>\${escHtml(it.desc)}</span><span class="font-mono text-right">\${it.qty}</span><span class="font-mono text-right">\${it.iva}%</span><span class="font-mono text-right font-semibold">\${fmtEuro(it.qty * it.unitPrice)}</span>
                  </div>\`).join('')}
                </div>
              </div>
              <div class="text-right space-y-1">
                \${br.base10 > 0 ? '<p>Base 10%: <strong class="font-mono">' + fmtEuro(br.base10) + '</strong> · IVA 10%: <strong class="font-mono">' + fmtEuro(br.iva10) + '</strong></p>' : ''}
                \${br.base21 > 0 ? '<p>Base 21%: <strong class="font-mono">' + fmtEuro(br.base21) + '</strong> · IVA 21%: <strong class="font-mono">' + fmtEuro(br.iva21) + '</strong></p>' : ''}
                <p class="text-headline-md font-headline">Total estimado: <span class="font-mono text-light-primary">\${fmtEuro(br.total)}</span></p>
              </div>
              \${qt.notes ? '<p class="text-label-md text-light-outline pt-2 border-t border-light-outline-variant">' + escHtml(qt.notes) + '</p>' : ''}
            \`,
          });
        });
        document.getElementById('qt-convert-btn')?.addEventListener('click', () => {
          qt.status = 'Aceptado';
          const newDraft = {
            id: 'draft-p-' + Date.now(),
            isDraft: true,
            date: '17 dic 2026',
            origin: 'Presupuesto ' + qt.id,
            ownerClientId: qt.ownerClientId || qt.payerClientId,
            payerClientId: qt.payerClientId,
            petId: qt.petId,
            petLabel: qt.petLabel,
            status: 'Borrador',
            method: '—',
            paidAmount: 0,
            items: clone(qt.items),
          };
          state.invoices.unshift(newDraft);
          selectedInvId = newDraft.id;
          activeSection = 'facturacion';
          isEditingDoc = false;
          currentPage = 1;
          saveState(state);
          populateStatusFilterForSection();
          renderCurrentSection();
        });
        document.getElementById('delete-quote-btn')?.addEventListener('click', () => {
          if (!confirm('¿Seguro que deseas eliminar el presupuesto ' + qt.id + '?')) return;
          state.quotes = state.quotes.filter(x => x.id !== qt.id);
          selectedQuoteId = state.quotes[0]?.id || null;
          isEditingDoc = false;
          saveState(state); renderCurrentSection();
        });
      }

      document.getElementById('new-doc-btn').addEventListener('click', () => {
        if (activeSection === 'facturacion') {
          const draft = {
            id: 'draft-' + Date.now(),
            isDraft: true,
            date: '17 dic 2026',
            origin: 'Borrador manual',
            ownerClientId: state.clients[0].id,
            payerClientId: state.clients[0].id,
            petId: state.pets[0].id,
            petLabel: state.pets[0].name + ' (' + state.pets[0].species + ')',
            status: 'Borrador',
            method: '—',
            paidAmount: 0,
            items: [{ desc: 'Consulta clínica general', qty: 1, unitPrice: 38.0, iva: 21 }],
          };
          state.invoices.unshift(draft);
          selectedInvId = draft.id;
          isEditingDoc = true;
          currentPage = 1;
          saveState(state);
          renderCurrentSection();
        } else {
          const newQt = {
            id: 'P-2026-' + String(state.nextQuoteSeq++).padStart(4, '0'),
            date: '17 dic 2026',
            validUntil: '16 ene 2027',
            ownerClientId: state.clients[0].id,
            payerClientId: state.clients[0].id,
            petId: state.pets[0].id,
            petLabel: state.pets[0].name + ' (' + state.pets[0].species + ')',
            status: 'Borrador',
            notes: 'Validez 30 días. Los importes incluyen IVA.',
            items: [{ desc: 'Consulta / valoración clínica', qty: 1, unitPrice: 38.0, iva: 21 }],
          };
          state.quotes.unshift(newQt);
          selectedQuoteId = newQt.id;
          isEditingDoc = true;
          currentPage = 1;
          saveState(state);
          renderCurrentSection();
        }
      });

      document.querySelectorAll('.section-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          activeSection = btn.dataset.section;
          currentPage = 1;
          isEditingDoc = false;
          populateStatusFilterForSection();
          renderCurrentSection();
        });
      });
      document.getElementById('invoice-search-input').addEventListener('input', () => { currentPage = 1; renderCurrentSection(); });
      statusFilterSel.addEventListener('change', () => { currentPage = 1; renderCurrentSection(); });

      populateStatusFilterForSection();
      renderCurrentSection();
    </script>
  </body>
</html>`;

writeScreen("screens/facturacion/Facturacion.html", facturacionHtml);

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
              <div role="tablist" aria-label="Secciones de medicamentos" class="flex items-center gap-gutter-lg border-b border-light-outline-variant">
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
                  <button type="button" id="rx-print-register-btn" title="Imprimir libro registro de recetas prescritas (PDF)" class="h-9 px-gutter-md shrink-0 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                    <span>Imprimir PDF</span>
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
                <a href="../proveedores/Proveedores.html" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5"><span>Gestionar proveedores</span><span class="material-symbols-outlined text-[13px]">open_in_new</span></a>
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

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

      const PAGE_SIZE = 6;
      let activeMedSection = urlParams.get('tab') === 'recetas' ? 'recetas' : 'medicamentos';
      let currentPage = 1;
      let rxPage = 1;
      let typeTab = 'all';
      let selectedMedId = state.medications[0]?.id;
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
            <p><span class="text-light-outline">Proveedor habitual:</span> \${(() => { const sup = getSupplierById(m.supplierId); return sup ? '<a href="../proveedores/Proveedores.html?supplierId=' + encodeURIComponent(sup.id) + '" class="text-light-primary hover:underline font-medium">' + escHtml(sup.name) + '</a>' : '<span class="text-light-outline">Sin asignar</span>'; })()}</p>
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
        document.getElementById('mm-iva').value = med ? String(med.iva || 10) : '10';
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
          iva: Number(document.getElementById('mm-iva').value) || 10,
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
            \${rx.visitId ? \`<a href="../consulta-visita/ConsultaVisita.html?visitId=\${rx.visitId}" class="h-7 px-2 rounded border border-light-outline-variant text-label-sm text-light-on-surface-variant hover:text-light-primary hover:border-light-primary inline-flex items-center">Ver consulta</a>\` : ''}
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
                <a href="../proveedores/Proveedores.html" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5"><span>Gestionar proveedores</span><span class="material-symbols-outlined text-[13px]">open_in_new</span></a>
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
      let selectedProdId = state.products[0]?.id;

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
            <p><span class="text-light-outline">Proveedor habitual:</span> \${(() => { const sup = getSupplierById(p.supplierId); return sup ? '<a href="../proveedores/Proveedores.html?supplierId=' + encodeURIComponent(sup.id) + '" class="text-light-primary hover:underline font-medium">' + escHtml(sup.name) + '</a>' : '<span class="text-light-outline">Sin asignar</span>'; })()}</p>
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
        document.getElementById('prm-iva').value = prod ? String(prod.iva) : '21';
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
          iva: Number(document.getElementById('prm-iva').value) || 21,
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
