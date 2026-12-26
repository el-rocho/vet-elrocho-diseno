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
import { billingList, billingDialogs } from "./billing_list.mjs";
import { consultationBilling } from "./consultation_billing.mjs";
import { consultationPdf } from "./consultation_pdf.mjs";
import { consultationsView } from "./consultations_view.mjs";
import { groomingBilling, groomingRow } from "./grooming_view.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(__dirname, "../../prototype");

function writeScreen(relPath, html) {
  const full = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
  console.log("Generated:", relPath, Buffer.byteLength(html, "utf8"), "bytes");
}

// ============================================================================
// 26. PELUQUERÍA: listado común a todo el ancho y editor de servicios de peluquería
// ============================================================================
const peluqueriaHtml = `${renderHead("Peluquería")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("peluqueria")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
${billingList("grooming")}
          <!-- VISTA 2: Vista completa de Nuevo / Editar servicio de peluquería multi-línea -->
          <div id="grooming-editor-view" hidden class="space-y-gutter-lg">
            <div class="flex flex-wrap items-center justify-between gap-gutter-md">
              <div class="flex items-center gap-gutter-md min-w-0">
                <button type="button" id="back-to-grooming-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center gap-1.5 shrink-0">
                  <span class="material-symbols-outlined text-[18px]">arrow_back</span>
                  <span>Peluquería</span>
                </button>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-gutter-sm">
                    <h1 id="ge-heading" class="font-headline text-headline-lg text-light-on-surface">Nuevo servicio de peluquería</h1>
                    <span id="ge-status-badge" class="px-2 py-0.5 rounded-sm text-label-sm bg-status-scheduled-bg text-status-scheduled-fg">Borrador</span>
                    <a id="ge-from-visit-badge" hidden href="#" class="px-2 py-0.5 rounded-sm text-label-sm bg-light-secondary-container text-light-on-secondary-container hover:underline inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">stethoscope</span><span id="ge-from-visit-label"></span></a>
                  </div>
                  <p class="text-body-sm text-light-outline mt-0.5">Gestión y facturación de servicios de peluquería y bienestar desde el catálogo de Configuración → Servicios.</p>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-gutter-xl items-start">
              <!-- Columna izquierda: Cliente/mascota/pagador + Multi-línea de servicios -->
              <div class="min-w-0 space-y-gutter-lg">
                <!-- Bloque 1: Cliente, Mascota, Pagador y Profesional -->
                <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-md">
                  <h2 class="font-headline text-headline-md text-light-on-surface">1. Cliente, mascota, pagador y profesional</h2>
                  <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
                    <div class="relative">
                      <label for="ge-client-search" class="block text-label-sm text-light-outline mb-1">Cliente (nombre, apellidos o DNI/CIF)</label>
                      <div class="flex items-center gap-1.5 h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20">
                        <span class="material-symbols-outlined text-[16px] text-light-outline shrink-0">group</span>
                        <input id="ge-client-search" type="search" autocomplete="off" placeholder="Buscar cliente o paso..." class="min-w-0 flex-1 bg-transparent border-0 p-0 text-body-sm focus:ring-0 focus:outline-none" />
                      </div>
                      <div id="ge-client-results" hidden class="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 divide-y divide-light-outline-variant"></div>
                    </div>

                    <div>
                      <label for="ge-pet-select" class="block text-label-sm text-light-outline mb-1">Mascota asociada</label>
                      <select id="ge-pet-select" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                    </div>

                    <div class="relative">
                      <label for="ge-payer-search" class="block text-label-sm text-light-outline mb-1">Cliente pagador (puede diferir del cliente)</label>
                      <div class="flex items-center gap-1.5 h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20">
                        <span class="material-symbols-outlined text-[16px] text-light-outline shrink-0">search</span>
                        <input id="ge-payer-search" type="search" autocomplete="off" placeholder="Buscar pagador..." class="min-w-0 flex-1 bg-transparent border-0 p-0 text-body-sm focus:ring-0 focus:outline-none" />
                      </div>
                      <div id="ge-payer-results" hidden class="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md z-40 divide-y divide-light-outline-variant"></div>
                      <p id="ge-payer-diff-note" hidden class="text-label-sm text-status-waiting-fg mt-1">Pagador diferente al cliente titular</p>
                    </div>

                    <div>
                      <label for="ge-staff-select" class="block text-label-sm text-light-outline mb-1">Profesional que atiende</label>
                      <select id="ge-staff-select" class="w-full h-9 px-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"></select>
                    </div>
                  </div>
                </section>

                <!-- Bloque 2: Servicios de peluquería y conceptos -->
                <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl space-y-gutter-lg">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <h2 class="font-headline text-headline-md text-light-on-surface">2. Servicios de peluquería y conceptos (<span id="ge-lines-count">0</span>)</h2>
                      <span id="ge-tariff-pill" hidden class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-label-sm font-medium"></span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                      <span id="ge-global-disc-slot"></span>
                      <a href="../servicios/Servicios.html" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-1">
                        <span class="material-symbols-outlined text-[15px]">medical_services</span><span>Gestionar catálogo en Servicios</span><span aria-hidden="true" class="material-symbols-outlined text-[13px]">open_in_new</span>
                      </a>
                    </div>
                  </div>

                  <form id="ge-add-line-form" class="grid grid-cols-1 md:grid-cols-[152px_minmax(0,1fr)_68px_92px_66px_auto] gap-gutter-sm items-end">
                    <div>
                      <label for="ge-type-filter" class="block text-label-sm text-light-outline mb-1">Tipo de servicio</label>
                      <select id="ge-type-filter" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
                    </div>
                    <div>
                      <label for="ge-srv-select" class="block text-label-sm text-light-outline mb-1">Servicio del catálogo</label>
                      <select id="ge-srv-select" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
                    </div>
                    <div>
                      <label for="ge-qty" class="block text-label-sm text-light-outline mb-1">Ud.</label>
                      <input id="ge-qty" type="number" min="1" value="1" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" />
                    </div>
                    <div>
                      <label for="ge-pvp" class="block text-label-sm text-light-outline mb-1">PVP (€)</label>
                      <input id="ge-pvp" type="number" step="0.01" min="0" class="w-full h-9 px-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-body-sm text-right" />
                    </div>
                    <div>
                      <label for="ge-iva" class="block text-label-sm text-light-outline mb-1">IVA</label>
                      <select id="ge-iva" class="w-full h-9 px-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                        <option value="21">21%</option>
                        <option value="10">10%</option>
                        <option value="0">0%</option>
                      </select>
                    </div>
                    <button type="submit" class="h-9 px-gutter-md rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1 shrink-0">
                      <span class="material-symbols-outlined text-[18px]">add</span><span>Añadir</span>
                    </button>
                  </form>

                  <!-- Tabla multi-línea de servicios -->
                  <div class="border border-light-outline-variant rounded-md overflow-hidden">
                    <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.5fr)_100px_86px_54px_108px_68px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase text-light-outline">
                      <span>Servicio</span><span class="text-center">Cantidad</span><span class="text-right">PVP ud.</span><span class="text-right">IVA</span><span class="text-right">Importe</span><span></span>
                    </div>
                    <div id="ge-lines-table" class="divide-y divide-light-outline-variant max-h-80 overflow-y-auto"></div>
                    <div id="ge-lines-empty" hidden class="p-gutter-xl text-center text-body-sm text-light-outline">
                      Añade uno o varios servicios de peluquería usando el selector superior.
                    </div>
                  </div>

                  <div>
                    <label for="ge-note" class="block text-label-sm text-light-outline mb-1">Notas de peluquería / observaciones</label>
                    <textarea id="ge-note" rows="2" placeholder="Ej. Tipo de corte, champú utilizado, estado del manto o indicaciones de manejo..." class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm focus:bg-light-surface-container-lowest focus:border-light-primary"></textarea>
                  </div>
                </section>
              </div>

              <!-- Columna derecha (340px): Resumen + Desglose multi-IVA + Acciones independientes -->
              <aside class="space-y-gutter-lg">
                <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                  <h2 class="font-headline text-title-md text-light-on-surface">Resumen de peluquería</h2>
                  <div class="space-y-1 text-body-sm">
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Cliente</span><span id="ge-sum-client" class="font-medium text-right truncate">—</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Pagador</span><span id="ge-sum-payer" class="text-right truncate">—</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Tarifa</span><span id="ge-sum-tariff" class="text-right truncate">Tarifa general (PVP)</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Mascota</span><span id="ge-sum-pet" class="text-right truncate">—</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Profesional</span><span id="ge-sum-staff" class="text-right truncate">—</span></div>
                    <div class="flex justify-between gap-2"><span class="text-light-outline">Servicios / Duración</span><span id="ge-sum-units" class="font-mono text-right">0 / 0 min</span></div>
                  </div>

                  <div id="ge-tax-breakdown" class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-1 text-body-sm"></div>

                  <div class="space-y-gutter-xs">
                    <p id="ge-payment" class="text-label-md text-light-on-surface-variant"></p>
                    <div class="grid gap-gutter-xs">
                      <button type="button" id="ge-gen-invoice-btn" class="h-9 rounded border border-light-primary text-label-md text-light-primary hover:bg-light-secondary-container/40">Generar factura</button>
                    </div>
                    <button type="button" id="ge-checkout-btn" class="w-full h-10 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container flex items-center justify-center gap-1.5">
                      <span class="material-symbols-outlined text-[18px]">payments</span>
                      <span>Cobrar ahora</span>
                    </button>
                    <button type="button" id="ge-delete-draft-btn" hidden class="w-full h-8 rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg inline-flex items-center justify-center gap-1">
                      <span class="material-symbols-outlined text-[16px]">delete</span><span>Eliminar servicio</span>
                    </button>
                  </div>

                  <div id="ge-feedback" hidden class="p-gutter-sm rounded bg-status-confirmed-bg text-status-confirmed-fg text-label-md space-y-1.5">
                    <p id="ge-feedback-msg"></p>
                    <a id="ge-go-billing-link" href="../facturacion/Facturacion.html" class="inline-flex items-center gap-1 text-label-sm underline font-semibold">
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
${billingDialogs("grooming")}
${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

${consultationBilling.toString()}
${consultationPdf.toString()}
${groomingBilling.toString()}
${groomingRow.toString()}
      let editingGrooming = null;

      function showListView() {
        history.replaceState(null, '', location.pathname);
        editingGrooming = null;
        document.getElementById('grooming-editor-view').hidden = true;
        document.getElementById('grooming-list-view').hidden = false;
        renderGroomings();
      }

      function showEditorView(existing) {
        if (existing) {
          editingGrooming = { ...clone(existing), isNew: false };
        } else {
          if (!drafts.fresh()) return;
          const now = new Date();
          if (!Array.isArray(state.groomings)) state.groomings = [];
          if (!Number.isSafeInteger(state.nextGroomingSeq)) state.nextGroomingSeq = 47;
          let nextId;
          do {
            nextId = 'PEL-' + now.getFullYear() + '-' + String(state.nextGroomingSeq++).padStart(3, '0');
          } while (state.groomings.some(g => g.id === nextId));
          editingGrooming = {
            id: nextId,
            isNew: true,
            date: now.toLocaleDateString('sv-SE'),
            time: now.toTimeString().slice(0, 5),
            clientId: 'walkin',
            payerClientId: 'walkin',
            petId: null,
            staff: '',
            status: 'Borrador',
            invoiceId: null,
            items: [],
            note: '',
          };
          const saved = clone(editingGrooming);
          delete saved.isNew;
          state.groomings.unshift(saved);
          saveState(state);
        }
        history.replaceState(null, '', '?groomingId=' + encodeURIComponent(editingGrooming.id));
        document.getElementById('grooming-list-view').hidden = true;
        document.getElementById('grooming-editor-view').hidden = false;
        document.getElementById('ge-feedback').hidden = true;
        initEditorControls();
        renderEditor();
      }

      function bindGroomingClientSearch(inputEl, resultsEl, getVal, onPick) {
        function renderOpts(q) {
          const term = (q || '').trim().toLowerCase();
          const all = [
            { id: 'walkin', name: 'Cliente de paso (Mostrador)', dni: 'SIN NIF' },
            ...[...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'es')),
          ];
          const hits = (term ? all.filter(c => c.name.toLowerCase().includes(term) || (c.dni || '').toLowerCase().includes(term)) : all).slice(0, 8);
          resultsEl.innerHTML = hits.length ? hits.map(c => \`<button type="button" data-cid="\${c.id}" class="ge-cli-opt w-full text-left px-2.5 py-1.5 hover:bg-light-surface-container-low flex items-center justify-between gap-2 \${c.id === getVal() ? 'bg-light-secondary-container/40' : ''}">
            <div class="min-w-0"><p class="text-body-sm font-medium truncate">\${escHtml(c.name)}</p><p class="text-label-sm font-mono text-light-outline">\${escHtml(c.dni || '—')}</p></div>
          </button>\`).join('') : '<div class="px-2 py-2 text-label-sm text-light-outline">Sin coincidencias.</div>';
          resultsEl.hidden = false;
          resultsEl.querySelectorAll('.ge-cli-opt').forEach(b => {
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

      function resolveGroomingServiceTariff(srv) {
        const payerId = editingGrooming ? (editingGrooming.payerClientId || editingGrooming.clientId) : null;
        return resolveClientItemPrice(payerId, {
          kind: 'service',
          itemId: srv.id,
          area: resolveServiceArea(srv),
          catalogPvp: Number(srv.pvp) || 0,
        });
      }

      function effectiveServicePrice(srv) {
        return resolveGroomingServiceTariff(srv).price;
      }

      function populateEditorTypesAndServices() {
        const typeSel = document.getElementById('ge-type-filter');
        const types = (typeof getServiceTypesCatalog === 'function' ? getServiceTypesCatalog() : (state.serviceTypes || []));
        const groomingType = types.find(t => (typeof getServiceTypeActivityId === 'function' ? getServiceTypeActivityId(t.name) === 'grooming' : /peluquer/i.test(t.name)))?.name || 'Peluquería y bienestar';
        typeSel.innerHTML = '<option value="all">Todos los tipos</option>' + types.map(t => \`<option value="\${escHtml(t.name)}">\${escHtml(t.name)}</option>\`).join('');
        typeSel.value = types.some(t => t.name === groomingType) ? groomingType : 'all';
        populateEditorServices(false);
      }

      function populateEditorServices(preserveSelection) {
        const typeFilter = document.getElementById('ge-type-filter').value;
        const activeServices = (state.services || []).filter(s => s.active !== false && (typeFilter === 'all' || s.type === typeFilter));
        const sel = document.getElementById('ge-srv-select');
        const prev = preserveSelection ? sel.value : null;
        sel.innerHTML = activeServices.map(s => {
          const tp = resolveGroomingServiceTariff(s);
          const dur = Number(s.duration) > 0 ? ' · ' + s.duration + ' min' : '';
          const priceTxt = tp.applied ? fmtEuro(tp.price) + ' (PVP ' + fmtEuro(s.pvp) + ')' : fmtEuro(tp.price);
          return \`<option value="\${escHtml(s.id)}" data-pvp="\${tp.price}" data-catalog-pvp="\${s.pvp}" data-tariff-applied="\${tp.applied ? '1' : '0'}" data-tariff-id="\${escHtml(tp.tariffId || '')}" data-tariff-name="\${escHtml(tp.tariffName || '')}" data-iva="\${s.iva ?? 21}">\${escHtml(s.code)} · \${escHtml(s.name)} · \${priceTxt}\${dur}</option>\`;
        }).join('');
        const target = (prev && activeServices.find(s => s.id === prev)) || activeServices[0];
        if (target) {
          sel.value = target.id;
          if (!preserveSelection) {
            document.getElementById('ge-pvp').value = effectiveServicePrice(target).toFixed(2);
            const geIvaEl = document.getElementById('ge-iva');
          if (geIvaEl) { geIvaEl.innerHTML = renderIvaOptionsHtml(target.iva ?? 21, { scope: 'sales', short: true }); geIvaEl.value = String(target.iva ?? 21); }
          }
        } else if (!preserveSelection) {
          document.getElementById('ge-pvp').value = '';
        }
      }

      function populateEditorPets() {
        const pSel = document.getElementById('ge-pet-select');
        if (!editingGrooming || editingGrooming.clientId === 'walkin') {
          pSel.innerHTML = '<option value="">Sin mascota asociada</option>';
          pSel.value = '';
          return;
        }
        const pets = state.pets.filter(p => p.clientId === editingGrooming.clientId).sort((a, b) => a.name.localeCompare(b.name, 'es'));
        pSel.innerHTML = '<option value="">Sin mascota asociada</option>' + pets.map(p => \`<option value="\${p.id}">\${escHtml(p.name)} (\${escHtml(p.species)} · \${escHtml(p.chip)})</option>\`).join('');
        pSel.value = editingGrooming.petId && pets.some(p => p.id === editingGrooming.petId) ? editingGrooming.petId : '';
      }

      function initEditorControls() {
        populateEditorTypesAndServices();
        bindGroomingClientSearch(
          document.getElementById('ge-client-search'),
          document.getElementById('ge-client-results'),
          () => editingGrooming.clientId,
          (cid) => {
            editingGrooming.clientId = cid;
            editingGrooming.payerClientId = cid;
            const pets = state.pets.filter(p => p.clientId === cid);
            editingGrooming.petId = pets.length === 1 ? pets[0].id : null;
            populateEditorPets();
            persistEditingGrooming();
            populateEditorServices(false);
          }
        );
        bindGroomingClientSearch(
          document.getElementById('ge-payer-search'),
          document.getElementById('ge-payer-results'),
          () => editingGrooming.payerClientId,
          (cid) => {
            editingGrooming.payerClientId = cid;
            persistEditingGrooming();
            populateEditorServices(false);
          }
        );
        populateEditorPets();
        const staffSel = document.getElementById('ge-staff-select');
        if (staffSel) {
          staffSel.innerHTML = buildStaffOptionsHtml(getGroomingStaff(), editingGrooming.staff || '', { valueField: 'name', showRole: true, includeEmpty: true, emptyLabel: '— Seleccionar profesional —' });
          staffSel.value = editingGrooming.staff || '';
        }
        document.getElementById('ge-note').value = editingGrooming.note || '';
      }

      function renderEditor() {
        if (!editingGrooming) return;
        const cli = getClientById(editingGrooming.clientId);
        const payer = getClientById(editingGrooming.payerClientId);
        const pet = editingGrooming.petId ? getPetById(editingGrooming.petId) : null;

        document.getElementById('ge-heading').textContent = (editingGrooming.isNew ? 'Nuevo servicio de peluquería' : drafts.locked(editingGrooming) ? 'Peluquería' : 'Editar peluquería') + ' · ' + editingGrooming.id;
        const stBadge = document.getElementById('ge-status-badge');
        stBadge.textContent = editingGrooming.status;
        stBadge.className = 'px-2 py-0.5 rounded-sm text-label-sm ' + badgeClassFor(editingGrooming.status);
        const fvBadge = document.getElementById('ge-from-visit-badge');
        if (fvBadge) {
          if (editingGrooming.fromVisitId) {
            fvBadge.hidden = false;
            fvBadge.href = '../consulta-visita/ConsultaVisita.html?visitId=' + encodeURIComponent(editingGrooming.fromVisitId) + '&tab=billing';
            document.getElementById('ge-from-visit-label').textContent = 'Desde Consulta ' + editingGrooming.fromVisitId;
          } else {
            fvBadge.hidden = true;
          }
        }

        document.getElementById('ge-client-search').value = cli.name;
        document.getElementById('ge-payer-search').value = payer.name;
        document.getElementById('ge-payer-diff-note').hidden = (editingGrooming.clientId === editingGrooming.payerClientId);
        const unsafe = groomingBilling().index(state).find(r => r.v.id === editingGrooming.id)?.unsafe;
        const doc = unsafe ? null : drafts.docFor(editingGrooming);
        const locked = unsafe || drafts.locked(editingGrooming);
        const remove = document.getElementById('ge-delete-draft-btn');
        remove.hidden = false;
        remove.disabled = locked || !!drafts.paid(doc);
        remove.title = remove.disabled ? 'No se puede eliminar un servicio facturado, compartido o con cobros.' : '';

        document.getElementById('ge-lines-count').textContent = String(editingGrooming.items.length);
        const gSlot = document.getElementById('ge-global-disc-slot');
        if (gSlot) {
          gSlot.innerHTML = editingGrooming.items.length
            ? renderGlobalDiscountBtnHtml('id="ge-global-disc-btn"', editingGrooming.items, locked, 'Descuento global')
            : '';
          document.getElementById('ge-global-disc-btn')?.addEventListener('click', () => {
            if (locked || !editingGrooming.items.length) return;
            openGlobalDiscountModal({
              title: 'Descuento global de peluquería',
              subtitle: editingGrooming.items.length + (editingGrooming.items.length === 1 ? ' servicio' : ' servicios') + ' · Tarifa ' + fmtEuro(calcInvoiceBreakdown(editingGrooming.items).grossTotal),
              items: editingGrooming.items,
              paidAmount: drafts.paid(doc),
              onApply(res) {
                editingGrooming.items.forEach(it => applyDiscountToLine(it, res));
                persistEditingGrooming();
              },
            });
          });
        }
        const tbl = document.getElementById('ge-lines-table');
        const empty = document.getElementById('ge-lines-empty');
        let totalMinutes = 0;
        if (!editingGrooming.items.length) {
          tbl.innerHTML = '';
          empty.hidden = false;
        } else {
          empty.hidden = true;
          tbl.innerHTML = editingGrooming.items.map((it, idx) => {
            const srv = (state.services || []).find(s => s.id === it.srvId);
            const dur = Number(srv?.duration || 0);
            totalMinutes += dur * it.qty;
            const meta = [it.code || srv?.code, srv?.type || 'Peluquería', dur > 0 ? dur + ' min' : '', it.tariffName && it.tariffName !== 'Tarifa general (PVP)' ? 'Tarifa: ' + it.tariffName : ''].filter(Boolean).join(' · ');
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
                <p class="text-label-sm text-light-outline truncate">\${escHtml(meta)}</p>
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
                \${renderDiscountBtnHtml('data-gdisc="' + idx + '"', pr, locked)}
                <button type="button" data-sdel="\${idx}" title="Eliminar línea" class="w-7 h-7 rounded text-light-outline hover:text-status-cancelled-fg flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">delete</span></button>
              </div>
            </div>\`;
          }).join('');

          tbl.querySelectorAll('[data-qdec]').forEach(b => {
            b.addEventListener('click', () => {
              const it = editingGrooming.items[Number(b.dataset.qdec)];
              if (it.qty > 1) { it.qty -= 1; persistEditingGrooming(); }
            });
          });
          tbl.querySelectorAll('[data-qinc]').forEach(b => {
            b.addEventListener('click', () => {
              const it = editingGrooming.items[Number(b.dataset.qinc)];
              it.qty += 1; persistEditingGrooming();
            });
          });
          tbl.querySelectorAll('[data-gdisc]').forEach(b => {
            b.addEventListener('click', () => {
              if (locked) return;
              const idx = Number(b.dataset.gdisc);
              const it = editingGrooming.items[idx];
              if (!it) return;
              const paidAmt = drafts.paid(doc);
              const otherTotal = calcInvoiceBreakdown(editingGrooming.items.filter((_, i) => i !== idx)).total;
              const minAllowedLineNet = Math.max(0, paidAmt - otherTotal);
              openLineDiscountModal({
                item: it,
                minAllowedLineNet,
                paidAmount: paidAmt,
                onApply(res) {
                  applyDiscountToLine(it, res);
                  persistEditingGrooming();
                },
              });
            });
          });
          tbl.querySelectorAll('[data-sdel]').forEach(b => {
            b.addEventListener('click', () => {
              editingGrooming.items.splice(Number(b.dataset.sdel), 1);
              persistEditingGrooming();
            });
          });
        }

        const totalUnits = editingGrooming.items.reduce((s, it) => s + it.qty, 0);
        const grDocCtx = drafts.docFor(editingGrooming) || { isDraft: true, activityId: 'grooming', payerClientId: editingGrooming.payerClientId || editingGrooming.clientId };
        const br = calcInvoiceBreakdown(editingGrooming.items, grDocCtx);
        document.getElementById('ge-sum-client').textContent = cli.name;
        document.getElementById('ge-sum-payer').textContent = payer.name;
        const payerTariff = getClientTariff(editingGrooming.payerClientId || editingGrooming.clientId);
        const sumTariffEl = document.getElementById('ge-sum-tariff');
        if (sumTariffEl) {
          sumTariffEl.textContent = payerTariff.isInactiveAssigned ? payerTariff.assignedTariff.name + ' (inactiva · PVP)' : payerTariff.tariff.name;
          sumTariffEl.className = payerTariff.isSpecial ? 'text-right truncate text-light-primary font-medium' : 'text-right truncate';
        }
        const gPill = document.getElementById('ge-tariff-pill');
        if (gPill) {
          if (payerTariff.isSpecial) {
            gPill.hidden = false;
            gPill.innerHTML = '<span class="material-symbols-outlined text-[14px]">sell</span><span>Tarifa: ' + escHtml(payerTariff.tariff.name) + '</span>';
          } else {
            gPill.hidden = true;
          }
        }
        document.getElementById('ge-sum-pet').textContent = pet ? pet.name : '—';
        const staffSumEl = document.getElementById('ge-sum-staff');
        if (staffSumEl) {
          staffSumEl.textContent = editingGrooming.staff || 'Sin asignar';
          staffSumEl.className = editingGrooming.staff ? 'text-right truncate' : 'text-right truncate text-status-waiting-fg font-medium';
        }
        document.getElementById('ge-sum-units').textContent = totalUnits + ' / ' + totalMinutes + ' min';
        document.getElementById('ge-tax-breakdown').innerHTML = \`
          \${br.discountBase > 0.005 ? \`<div class="flex justify-between text-status-confirmed-fg"><span>Descuentos (bruto)</span><span class="font-mono">−\${fmtEuro(br.discountBase)}</span></div>\` : ''}
          \${renderVatBucketsRowsHtml(br)}
          \${br.irpfApplies ? \`<div class="flex justify-between pt-1 border-t border-light-outline-variant/60"><span class="text-light-outline">Total factura (IVA incl.)</span><span class="font-mono">\${fmtEuro(br.total)}</span></div>\${renderIrpfRowHtml(br)}\` : ''}
          <div class="flex justify-between items-center pt-1 border-t border-light-outline-variant">
            <span class="text-title-md">\${br.irpfApplies ? 'Total a pagar' : 'Total IVA incluido'}</span>
            <span class="font-mono text-headline-md text-light-primary">\${fmtEuro(br.payableTotal)}</span>
          </div>
        \`;

        document.querySelectorAll('#ge-add-line-form input,#ge-add-line-form select,#ge-add-line-form button,#ge-lines-table button,#ge-note,#ge-staff-select').forEach(el => el.disabled = locked);
        document.querySelectorAll('#ge-client-search,#ge-payer-search,#ge-pet-select').forEach(el => el.disabled = remove.disabled);
        document.getElementById('ge-gen-invoice-btn').disabled = !drafts.canIssue(doc);
        document.getElementById('ge-checkout-btn').disabled = !doc || !getInvoicePending(doc) || drafts.shared(doc);
        document.getElementById('ge-payment').textContent = unsafe ? 'Revisa el vínculo en Facturación antes de continuar.' : drafts.summary(doc) || 'Añade un servicio para verlo en Facturación.';
        document.getElementById('ge-feedback').hidden = false;
        document.getElementById('ge-feedback-msg').textContent = unsafe ? 'Revisar documento' : locked ? 'Servicio facturado · ' + editingGrooming.invoiceId : 'Servicio guardado automáticamente';
        const link = document.getElementById('ge-go-billing-link');
        link.hidden = !doc && !unsafe;
        if (unsafe) link.href = '../facturacion/Facturacion.html';
        if (doc) link.href = '../facturacion/Facturacion.html?invoiceId=' + encodeURIComponent(doc.id);
      }

      function persistEditingGrooming() {
        const saved = (state.groomings || []).find(g => g.id === editingGrooming.id);
        editingGrooming.note = document.getElementById('ge-note').value;
        saveGrooming(saved, editingGrooming);
        editingGrooming = { ...clone(saved), isNew: editingGrooming.isNew };
        populateEditorServices(true);
        renderEditor();
      }

      document.getElementById('ge-type-filter').addEventListener('change', () => populateEditorServices(false));
      document.getElementById('ge-srv-select').addEventListener('change', () => {
        const opt = document.getElementById('ge-srv-select').selectedOptions[0];
        if (opt) {
          document.getElementById('ge-pvp').value = Number(opt.dataset.pvp || 0).toFixed(2);
          const geIvaEl = document.getElementById('ge-iva');
          const optIva = opt.dataset.iva !== undefined ? Number(opt.dataset.iva) : 21;
          geIvaEl.innerHTML = renderIvaOptionsHtml(optIva, { scope: 'sales', short: true });
          geIvaEl.value = String(optIva);
        }
      });
      document.getElementById('ge-pet-select').addEventListener('change', (e) => {
        editingGrooming.petId = e.target.value || null;
        persistEditingGrooming();
      });
      document.getElementById('ge-staff-select').addEventListener('change', (e) => {
        editingGrooming.staff = e.target.value || '';
        persistEditingGrooming();
      });
      document.getElementById('ge-add-line-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const srv = (state.services || []).find(s => s.id === document.getElementById('ge-srv-select').value);
        if (!srv) return;
        const qty = Math.max(1, parseInt(document.getElementById('ge-qty').value, 10) || 1);
        const tp = resolveGroomingServiceTariff(srv);
        const pvp = Math.max(0, parseFloat(document.getElementById('ge-pvp').value));
        const finalPvp = Number.isFinite(pvp) ? pvp : tp.price;
        const ivaVal = Number(document.getElementById('ge-iva').value);
        const iva = Number.isFinite(ivaVal) && ivaVal >= 0 ? Math.round(ivaVal * 100) / 100 : 21;
        const applyTariffMeta = tp.applied && Math.abs(finalPvp - tp.price) < 0.005;
        const existing = editingGrooming.items.find(i => i.srvId === srv.id && Math.abs(i.pvp - finalPvp) < 0.005 && i.iva === iva && !(Number(i.discountPct) > 0) && (i.tariffId || '') === (applyTariffMeta ? tp.tariffId : ''));
        if (existing) existing.qty += qty;
        else {
          const line = { srvId: srv.id, code: srv.code, name: srv.name, qty, pvp: finalPvp, iva };
          if (applyTariffMeta) {
            line.tariffId = tp.tariffId;
            line.tariffName = tp.tariffName;
            line.catalogPvp = tp.catalogPvp;
          }
          editingGrooming.items.push(line);
        }
        document.getElementById('ge-qty').value = '1';
        persistEditingGrooming();
      });

      const currentGrooming = () => (state.groomings || []).find(g => g.id === editingGrooming.id);
      document.getElementById('ge-note').oninput = () => {
        const g = currentGrooming();
        if (drafts.locked(g) || !drafts.fresh()) return;
        g.note = editingGrooming.note = document.getElementById('ge-note').value;
        drafts.sync(g, 'grooming');
        saveState(state);
      };
      document.getElementById('ge-gen-invoice-btn').onclick = () => {
        const g = currentGrooming();
        if (!g?.staff) {
          window.showGlobalToast?.('Selecciona el profesional que realiza el servicio antes de emitir la factura.');
          document.getElementById('ge-staff-select')?.focus();
          return;
        }
        drafts.issue(drafts.docFor(g), () => showEditorView(currentGrooming()));
      };
      document.getElementById('ge-checkout-btn').onclick = () => drafts.checkout(drafts.docFor(currentGrooming()), renderEditor);
      document.getElementById('ge-delete-draft-btn').onclick = () => deleteGrooming(currentGrooming());
      document.getElementById('back-to-grooming-btn').addEventListener('click', showListView);

      function saveGrooming(g, next) {
        if (drafts.locked(g) || !drafts.fresh()) return;
        const paid = drafts.paid(drafts.docFor(g));
        if (calcInvoiceBreakdown(next.items).total + 0.005 < paid) return window.showGlobalToast('No se puede reducir el total por debajo de lo cobrado.');
        if (paid && ['clientId', 'payerClientId', 'petId'].some(k => g[k] !== next[k])) return;
        Object.assign(g, clone(next));
        delete g.isNew;
        drafts.sync(g, 'grooming');
        saveState(state);
        return true;
      }
      function deleteGrooming(g) {
        if (drafts.locked(g) || drafts.paid(drafts.docFor(g)) || !confirm('¿Eliminar el servicio de peluquería ' + g.id + '?')) return;
        if (!saveGrooming(g, { ...g, items: [] })) return;
        if (g.fromVisitId) { const v = state.visits.find(x => x.id === g.fromVisitId); if (v && v.linkedGroomingId === g.id) v.linkedGroomingId = null; }
        state.groomings = (state.groomings || []).filter(item => item !== g);
        saveState(state);
        showListView();
      }

      document.getElementById('new-grooming-btn').addEventListener('click', () => showEditorView(null));
      const renderGroomings = (${consultationsView.toString()})('grooming');
      const requestedGrooming = (state.groomings || []).find(g => g.id === new URLSearchParams(location.search).get('groomingId'));
      if (requestedGrooming) showEditorView(requestedGrooming);
    </script>
  </body>
</html>`;

writeScreen("screens/peluqueria/Peluqueria.html", peluqueriaHtml);
