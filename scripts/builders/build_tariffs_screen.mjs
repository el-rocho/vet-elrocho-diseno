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

const tarifasHtml = `${renderHead("Configuración · Tarifas")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <style>
      dialog:modal { overscroll-behavior: contain; }
      dialog::backdrop { background: rgba(18, 38, 63, 0.42); overflow: hidden; overscroll-behavior: contain; }
      dialog.td { margin: auto; padding: 0; background: #fff; border-radius: 10px; border: 1px solid #d7e2ee; width: min(820px, 95vw); max-height: 92dvh; overflow: hidden; box-shadow: 0 18px 64px rgba(17, 38, 70, 0.24); }
      dialog.td[open] { display: flex; flex-direction: column; }
      dialog.td.sm { width: min(500px, 94vw); }
    </style>

    <div class="min-h-screen flex">
${renderSidebar("tarifas")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <h1 class="font-headline text-headline-lg text-light-on-surface">Tarifas</h1>
                  <span id="tariffs-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-md font-mono">0 tarifas</span>
                </div>
                <button type="button" id="new-tariff-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[18px]">add</span>
                  <span>Nueva tarifa</span>
                </button>
              </div>

              <div class="flex flex-wrap items-center gap-gutter-sm">
                <input id="tariff-search" type="search" placeholder="Buscar por nombre o notas..." class="h-9 flex-1 min-w-[200px] max-w-sm px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm" />
                <select id="tariff-status-filter" aria-label="Filtrar por estado" class="h-9 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm">
                  <option value="all">Todas</option>
                  <option value="active">Solo activadas</option>
                  <option value="inactive">Solo desactivadas</option>
                </select>
                <a href="../informes/Informes.html?tab=gestion" target="_blank" rel="noopener noreferrer" class="ml-auto h-9 px-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low text-label-md inline-flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[17px]">print</span>
                  <span>Imprimir lista de precios</span>
                </a>
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1.15fr)_84px_92px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                  <span>Tarifa y notas</span>
                  <span>Reglas configuradas</span>
                  <span class="text-right">Clientes</span>
                  <span class="text-right">Estado</span>
                </div>
                <div id="tariffs-list" class="divide-y divide-light-outline-variant"></div>
              </div>
            </section>

            <!-- Panel derecho (380px): Detalle y acciones -->
            <aside id="tariff-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Crear / Editar tarifa -->
    <dialog id="tariff-modal" class="td" closedby="any" aria-labelledby="tariff-modal-title">
      <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between shrink-0">
        <div>
          <h2 id="tariff-modal-title" class="font-headline text-headline-md text-light-on-surface">Nueva tarifa</h2>
          <p class="text-label-sm text-light-outline">Las reglas por concepto concreto prevalecen sobre el descuento del área.</p>
        </div>
        <button type="button" id="close-tariff-modal-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
      </div>
      <form id="tariff-form" class="flex-1 min-h-0 flex flex-col">
        <input type="hidden" id="tf-id" />
        <div class="p-gutter-xl overflow-y-auto flex-1 space-y-gutter-lg">
          <!-- Datos básicos -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-start">
            <div class="sm:col-span-2">
              <label for="tf-name" class="block text-label-md text-light-on-surface mb-1">Nombre de la tarifa <span class="text-status-urgent-fg">*</span></label>
              <input id="tf-name" type="text" required maxlength="80" placeholder="Ej. Protectoras y refugios, Familiares, Criadores..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm focus:bg-white focus:border-light-primary" />
            </div>
            <div class="pt-1 sm:pt-6">
              <label for="tf-active" class="flex items-center gap-2 h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-low cursor-pointer">
                <input id="tf-active" type="checkbox" checked class="rounded border-light-outline-variant text-light-primary" />
                <span class="text-body-sm font-medium text-light-on-surface">Activada</span>
              </label>
            </div>
            <div class="sm:col-span-3">
              <label for="tf-notes" class="block text-label-md text-light-on-surface mb-1">Notas internas (detalles pactados)</label>
              <textarea id="tf-notes" rows="2" placeholder="Condiciones acordadas, vigencia del convenio, observaciones internas..." class="w-full p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm focus:bg-white focus:border-light-primary"></textarea>
            </div>
          </div>

          <!-- Bloque 1: Reglas por área -->
          <section class="space-y-2 pt-2 border-t border-light-outline-variant">
            <div>
              <h3 class="font-headline text-title-md text-light-on-surface">1. Descuento general por área</h3>
              <p class="text-label-sm text-light-outline">Aplica un porcentaje o un descuento fijo en euros sobre el PVP de todos los conceptos de cada área.</p>
            </div>
            <div id="tf-area-rules" class="space-y-2"></div>
          </section>

          <!-- Bloque 2: Reglas por concepto concreto -->
          <section class="space-y-2.5 pt-2 border-t border-light-outline-variant">
            <div>
              <h3 class="font-headline text-title-md text-light-on-surface">2. Reglas por concepto concreto</h3>
              <p class="text-label-sm text-light-outline">Sobrescriben la regla de su área. Permite porcentaje de descuento, descuento fijo (−€) o precio fijo pactado (= € PVP).</p>
            </div>
            <div class="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant space-y-2.5">
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                <div class="sm:col-span-3">
                  <label for="tf-item-kind" class="block text-[11.5px] font-semibold text-light-outline mb-1">Catálogo</label>
                  <select id="tf-item-kind" class="w-full h-9 px-2 rounded bg-white border border-light-outline-variant text-body-sm">
                    <option value="service">Servicios / Peluquería</option>
                    <option value="med">Medicamentos</option>
                    <option value="prod">Productos de tienda</option>
                  </select>
                </div>
                <div class="sm:col-span-5">
                  <label for="tf-item-select" class="block text-[11.5px] font-semibold text-light-outline mb-1">Concepto</label>
                  <select id="tf-item-select" class="w-full h-9 px-2 rounded bg-white border border-light-outline-variant text-body-sm"></select>
                </div>
                <div class="sm:col-span-4">
                  <label for="tf-item-mode" class="block text-[11.5px] font-semibold text-light-outline mb-1">Tipo de ajuste</label>
                  <select id="tf-item-mode" class="w-full h-9 px-2 rounded bg-white border border-light-outline-variant text-body-sm">
                    <option value="fixed_price">Precio fijo pactado (€)</option>
                    <option value="percent">% de descuento</option>
                    <option value="fixed_discount">Descuento fijo (−€)</option>
                  </select>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2.5">
                <div class="w-36">
                  <label for="tf-item-value" class="block text-[11.5px] font-semibold text-light-outline mb-1" id="tf-item-val-label">Precio final (€)</label>
                  <input id="tf-item-value" type="number" step="0.01" min="0" placeholder="0.00" class="w-full h-9 px-2.5 rounded bg-white border border-light-outline-variant font-mono text-body-sm" />
                </div>
                <div id="tf-item-preview" class="flex-1 min-w-[180px] text-label-sm text-light-on-surface-variant pt-4"></div>
                <button type="button" id="tf-add-item-rule-btn" class="mt-4 h-9 px-3.5 rounded border border-light-primary text-light-primary bg-white hover:bg-light-secondary-container/35 text-label-md font-semibold inline-flex items-center gap-1">
                  <span class="material-symbols-outlined text-[16px]">add</span>
                  <span>Añadir regla</span>
                </button>
              </div>
            </div>
            <div id="tf-item-rules-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded-md overflow-hidden bg-white"></div>
          </section>

          <p id="tf-error" hidden class="text-label-sm text-status-urgent-fg"></p>
        </div>
        <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/40 flex justify-end gap-gutter-sm shrink-0">
          <button type="button" id="cancel-tariff-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
          <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar tarifa</button>
        </div>
      </form>
    </dialog>

    <!-- Modal: Confirmación de eliminación con recuento de clientes afectados -->
    <dialog id="delete-tariff-modal" class="td sm" closedby="any" aria-labelledby="delete-tariff-title">
      <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
        <h2 id="delete-tariff-title" class="font-headline text-headline-md text-light-on-surface">Eliminar tarifa</h2>
        <button type="button" id="close-del-tariff-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
      </div>
      <div class="p-gutter-xl space-y-3 text-body-sm">
        <p id="del-tariff-msg" class="text-light-on-surface"></p>
        <div id="del-tariff-clients-warning" hidden class="p-3 rounded bg-light-error-container/50 border border-light-error-container text-light-on-error-container text-label-md space-y-1"></div>
        <p class="text-label-sm text-light-outline">Las facturas y consultas ya emitidas conservarán los importes históricos aplicados.</p>
      </div>
      <div class="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low/40 flex justify-end gap-gutter-sm">
        <button type="button" id="cancel-del-tariff-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
        <button type="button" id="confirm-del-tariff-btn" class="h-9 px-gutter-lg rounded bg-status-urgent-fg text-white text-label-lg hover:opacity-90">Confirmar eliminación</button>
      </div>
    </dialog>

${renderPreviewModalHtml()}

    <script>
${renderCoreRuntimeJs()}
      initShell();
      initPreviewModal();

      if (!('closedBy' in HTMLDialogElement.prototype)) {
        document.querySelectorAll('dialog[closedby="any"]').forEach(d => {
          d.addEventListener('click', (event) => {
            if (event.target !== d) return;
            const r = d.getBoundingClientRect();
            if (event.clientY < r.top || event.clientY > r.top + r.height || event.clientX < r.left || event.clientX > r.right) d.close();
          });
        });
      }

      const AREAS = [
        { id: 'vet', label: 'Servicios veterinarios', icon: 'stethoscope' },
        { id: 'grooming', label: 'Peluquería', icon: 'content_cut' },
        { id: 'med', label: 'Medicamentos', icon: 'medication' },
        { id: 'prod', label: 'Productos de tienda', icon: 'inventory_2' },
      ];
      const AREA_LABEL = Object.fromEntries(AREAS.map(a => [a.id, a.label]));

      let selectedTariffId = TARIFF_GENERAL_ID;
      let draftItemRules = [];
      let pendingDeleteId = null;

      function getClientsForTariff(tariffId) {
        return (state.clients || []).filter(c => (c.tariffId || TARIFF_GENERAL_ID) === tariffId);
      }

      function formatRuleShort(rule) {
        if (!rule) return 'Sin descuento';
        const v = Number(rule.value) || 0;
        if (rule.mode === 'percent') return '−' + v.toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' %';
        if (rule.mode === 'fixed_discount') return '−' + fmtEuro(v);
        if (rule.mode === 'fixed_price') return 'Precio fijo ' + fmtEuro(v);
        return '—';
      }

      function findCatalogItem(kind, itemId) {
        if (kind === 'service') {
          const s = (state.services || []).find(x => x.id === itemId);
          return s ? { id: s.id, code: s.code, name: s.name, pvp: Number(s.pvp) || 0, sub: s.type } : null;
        }
        if (kind === 'med') {
          const m = (state.medications || []).find(x => x.id === itemId);
          return m ? { id: m.id, code: m.regNumber || m.id, name: m.name, pvp: Number(m.pvp) || 0, sub: m.type } : null;
        }
        const p = (state.products || []).find(x => x.id === itemId);
        return p ? { id: p.id, code: p.sku || p.id, name: p.name, pvp: Number(p.pvp) || 0, sub: p.category } : null;
      }

      function renderList() {
        const all = getTariffs();
        const q = (document.getElementById('tariff-search').value || '').trim().toLowerCase();
        const stF = document.getElementById('tariff-status-filter').value;
        const filtered = all.filter(t => {
          if (stF === 'active' && !t.active) return false;
          if (stF === 'inactive' && t.active) return false;
          if (q && ![t.name, t.notes].join(' ').toLowerCase().includes(q)) return false;
          return true;
        });

        document.getElementById('tariffs-count').textContent = all.length + (all.length === 1 ? ' tarifa' : ' tarifas');
        if (!filtered.some(t => t.id === selectedTariffId)) {
          selectedTariffId = filtered[0]?.id || TARIFF_GENERAL_ID;
        }

        const listEl = document.getElementById('tariffs-list');
        if (!filtered.length) {
          listEl.innerHTML = '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin tarifas que coincidan con el filtro.</div>';
          return;
        }

        listEl.innerHTML = filtered.map(t => {
          const sel = t.id === selectedTariffId;
          const clientsCount = getClientsForTariff(t.id).length;
          const areaSummary = t.isDefault
            ? 'PVP estándar de catálogo'
            : ((t.areaRules || []).map(r => (AREA_LABEL[r.area] || r.area).split(' ')[0] + ' ' + formatRuleShort(r)).join(' · ') || 'Sin reglas por área');
          const itemCount = (t.itemRules || []).length;
          return \`<button type="button" data-tariff-id="\${escHtml(t.id)}" class="tariff-row w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1.15fr)_84px_92px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low/60'} \${t.active ? '' : 'opacity-65'}">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 min-w-0">
                \${t.isDefault ? '<span class="material-symbols-outlined text-[16px] text-light-outline shrink-0" title="Tarifa bloqueada por defecto">lock</span>' : ''}
                <p class="text-body-md font-semibold text-light-on-surface truncate">\${escHtml(t.name)}</p>
                \${t.isDefault ? '<span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-outline text-[10px] font-semibold shrink-0">Por defecto</span>' : ''}
              </div>
              <p class="text-label-sm text-light-outline truncate">\${escHtml(t.notes || 'Sin notas internas')}</p>
            </div>
            <div class="min-w-0">
              <p class="text-label-sm text-light-on-surface-variant truncate">\${escHtml(areaSummary)}</p>
              \${itemCount ? \`<p class="text-[11px] font-mono text-light-primary">\${itemCount} concepto\${itemCount === 1 ? '' : 's'} concreto\${itemCount === 1 ? '' : 's'}</p>\` : ''}
            </div>
            <div class="xl:text-right">
              <span class="font-mono text-label-md text-light-on-surface">\${clientsCount}</span>
              <span class="text-[11px] text-light-outline block">cliente\${clientsCount === 1 ? '' : 's'}</span>
            </div>
            <div class="xl:text-right">
              <span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-semibold \${t.active ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${t.active ? 'Activada' : 'Desactivada'}</span>
            </div>
          </button>\`;
        }).join('');

        listEl.querySelectorAll('.tariff-row').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedTariffId = btn.dataset.tariffId;
            renderAll();
          });
        });
      }

      function renderDetailPanel() {
        const panel = document.getElementById('tariff-detail-panel');
        const t = getTariffById(selectedTariffId);
        if (!t) return;
        const assignedClients = getClientsForTariff(t.id);

        const areaHtml = t.isDefault
          ? '<p class="text-body-sm text-light-on-surface-variant">Aplica el <strong>PVP general</strong> de los catálogos de Servicios, Peluquería, Medicamentos y Productos sin ajustes automáticos.</p>'
          : ((t.areaRules || []).length
            ? \`<div class="space-y-1.5">\${t.areaRules.map(r => \`<div class="flex items-center justify-between text-body-sm"><span class="text-light-on-surface-variant">\${escHtml(AREA_LABEL[r.area] || r.area)}</span><span class="font-mono font-semibold text-light-primary">\${escHtml(formatRuleShort(r))}</span></div>\`).join('')}</div>\`
            : '<p class="text-label-sm text-light-outline">Sin descuentos generales por área.</p>');

        const itemHtml = (t.itemRules || []).length
          ? \`<div class="space-y-1.5 max-h-52 overflow-y-auto pr-1">\${t.itemRules.map(r => {
              const meta = findCatalogItem(r.kind, r.itemId);
              const finalP = meta ? applyTariffRule(meta.pvp, r) : Number(r.value) || 0;
              return \`<div class="p-2 rounded bg-light-surface-container-low border border-light-outline-variant/80 text-label-sm">
                <div class="flex items-start justify-between gap-2">
                  <span class="font-medium text-light-on-surface">\${escHtml(meta ? meta.name : r.itemId)}</span>
                  <span class="font-mono font-semibold text-status-confirmed-fg shrink-0">\${fmtEuro(finalP)}</span>
                </div>
                <div class="flex items-center justify-between text-[11px] text-light-outline mt-0.5">
                  <span>\${escHtml(formatRuleShort(r))}</span>
                  \${meta ? \`<span>PVP \${fmtEuro(meta.pvp)}</span>\` : ''}
                </div>
              </div>\`;
            }).join('')}</div>\`
          : '<p class="text-label-sm text-light-outline">Sin reglas por concepto concreto.</p>';

        panel.innerHTML = \`
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-1.5">
              \${t.isDefault ? '<span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-outline text-[11px] font-semibold inline-flex items-center gap-1"><span class="material-symbols-outlined text-[13px]">lock</span>Tarifa por defecto</span>' : ''}
              <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${t.active ? 'bg-status-confirmed-bg text-status-confirmed-fg' : 'bg-light-surface-container-high text-light-outline'}">\${t.active ? 'Activada' : 'Desactivada'}</span>
            </div>
            <h2 class="font-headline text-headline-md text-light-on-surface">\${escHtml(t.name)}</h2>
          </div>

          \${t.isDefault ? \`<div class="p-3 rounded bg-light-surface-container-low border border-light-outline-variant text-label-sm text-light-on-surface-variant flex items-start gap-2">
            <span class="material-symbols-outlined text-[18px] text-light-outline shrink-0">shield</span>
            <span>Tarifa base bloqueada del sistema: no se puede desactivar ni eliminar. Todos los clientes sin tarifa especial usan esta tarifa.</span>
          </div>\` : ''}

          <div class="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant space-y-2">
            <p class="text-label-sm uppercase tracking-wide text-light-outline">Reglas por área</p>
            \${areaHtml}
          </div>

          \${t.isDefault ? '' : \`<div class="space-y-1.5">
            <p class="text-label-sm uppercase tracking-wide text-light-outline">Reglas por concepto concreto (\${(t.itemRules || []).length})</p>
            \${itemHtml}
          </div>\`}

          \${t.notes ? \`<div class="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface-variant">
            <p class="text-label-sm text-light-outline mb-0.5">Notas internas</p>
            <p>\${escHtml(t.notes)}</p>
          </div>\` : ''}

          <div class="p-gutter-sm rounded border border-light-outline-variant text-body-sm space-y-1">
            <div class="flex items-center justify-between">
              <span class="text-light-outline">Clientes asignados:</span>
              <strong class="font-mono text-light-on-surface">\${assignedClients.length}</strong>
            </div>
            \${assignedClients.length ? \`<p class="text-label-sm text-light-on-surface-variant">\${escHtml(assignedClients.slice(0, 4).map(c => c.name).join(', '))}\${assignedClients.length > 4 ? ' y ' + (assignedClients.length - 4) + ' más' : ''}</p>\` : '<p class="text-label-sm text-light-outline">Ningún cliente asignado actualmente.</p>'}
          </div>

          <div class="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-xs">
            \${t.isDefault ? \`
              <a href="../clientes/Clientes.html" target="_blank" rel="noopener noreferrer" class="w-full h-9 rounded border border-light-outline-variant text-light-primary text-label-lg hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">group</span>
                <span>Gestionar tarifas en Clientes</span>
              </a>
            \` : \`
              <button type="button" id="rp-edit-tariff-btn" class="w-full h-9 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">edit</span>
                <span>Editar tarifa</span>
              </button>
              <div class="grid grid-cols-2 gap-gutter-xs">
                <button type="button" id="rp-toggle-tariff-btn" class="h-9 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                  <span class="material-symbols-outlined text-[16px]">\${t.active ? 'pause_circle' : 'play_circle'}</span>
                  <span>\${t.active ? 'Desactivar' : 'Activar'}</span>
                </button>
                <button type="button" id="rp-dup-tariff-btn" class="h-9 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center gap-1">
                  <span class="material-symbols-outlined text-[16px]">content_copy</span>
                  <span>Duplicar</span>
                </button>
              </div>
              <button type="button" id="rp-del-tariff-btn" class="w-full h-9 rounded border border-light-error-container text-status-urgent-fg text-label-md hover:bg-light-error-container/40 inline-flex items-center justify-center gap-1">
                <span class="material-symbols-outlined text-[16px]">delete</span>
                <span>Eliminar tarifa</span>
              </button>
            \`}
          </div>
        \`;

        document.getElementById('rp-edit-tariff-btn')?.addEventListener('click', () => openTariffModal(t, false));
        document.getElementById('rp-dup-tariff-btn')?.addEventListener('click', () => openTariffModal(t, true));
        document.getElementById('rp-toggle-tariff-btn')?.addEventListener('click', () => {
          t.active = !t.active;
          saveState(state);
          renderAll();
          window.showGlobalToast(t.active ? ('Tarifa «' + t.name + '» activada') : ('Tarifa «' + t.name + '» desactivada (los clientes asignados pasarán a PVP general mientras siga desactivada)'));
        });
        document.getElementById('rp-del-tariff-btn')?.addEventListener('click', () => openDeleteModal(t));
      }

      // ---- Modal Crear / Editar Tarifa ----
      const tariffModal = document.getElementById('tariff-modal');
      const tfError = document.getElementById('tf-error');

      function renderAreaInputs(areaRules) {
        const byArea = new Map((areaRules || []).map(r => [r.area, r]));
        document.getElementById('tf-area-rules').innerHTML = AREAS.map(a => {
          const cur = byArea.get(a.id);
          const mode = cur ? cur.mode : 'none';
          const val = cur ? Number(cur.value || 0) : '';
          return \`<div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low/50">
            <div class="sm:col-span-5 flex items-center gap-2">
              <span class="material-symbols-outlined text-[18px] text-light-primary">\${a.icon}</span>
              <span class="text-body-sm font-medium text-light-on-surface">\${escHtml(a.label)}</span>
            </div>
            <div class="sm:col-span-4">
              <select data-area-mode="\${a.id}" class="w-full h-8 px-2 rounded bg-white border border-light-outline-variant text-body-sm">
                <option value="none" \${mode === 'none' ? 'selected' : ''}>Sin descuento (PVP general)</option>
                <option value="percent" \${mode === 'percent' ? 'selected' : ''}>% de descuento</option>
                <option value="fixed_discount" \${mode === 'fixed_discount' ? 'selected' : ''}>Descuento fijo (−€)</option>
              </select>
            </div>
            <div class="sm:col-span-3">
              <input data-area-val="\${a.id}" type="number" step="0.01" min="0" value="\${val !== '' ? val : ''}" placeholder="\${mode === 'percent' ? 'Ej. 15' : 'Ej. 5.00'}" \${mode === 'none' ? 'disabled' : ''} class="w-full h-8 px-2 rounded bg-white border border-light-outline-variant font-mono text-body-sm disabled:opacity-45" />
            </div>
          </div>\`;
        }).join('');
        document.querySelectorAll('[data-area-mode]').forEach(sel => {
          sel.addEventListener('change', () => {
            const inp = document.querySelector(\`[data-area-val="\${sel.dataset.areaMode}"]\`);
            const off = sel.value === 'none';
            inp.disabled = off;
            if (off) inp.value = '';
            else inp.placeholder = sel.value === 'percent' ? 'Ej. 15' : 'Ej. 5.00';
          });
        });
      }

      function populateItemSelect() {
        const kind = document.getElementById('tf-item-kind').value;
        const sel = document.getElementById('tf-item-select');
        let opts = [];
        if (kind === 'service') {
          opts = (state.services || []).map(s => ({ id: s.id, label: \`[\${s.code}] \${s.name} · PVP \${fmtEuro(s.pvp)}\`, pvp: Number(s.pvp) || 0 }));
        } else if (kind === 'med') {
          opts = (state.medications || []).map(m => ({ id: m.id, label: \`\${m.name} (\${m.type || 'Med.'}) · PVP \${fmtEuro(m.pvp)}\`, pvp: Number(m.pvp) || 0 }));
        } else {
          opts = (state.products || []).map(p => ({ id: p.id, label: \`\${p.name} (\${p.category || 'Tienda'}) · PVP \${fmtEuro(p.pvp)}\`, pvp: Number(p.pvp) || 0 }));
        }
        sel.innerHTML = opts.map(o => \`<option value="\${escHtml(o.id)}" data-pvp="\${o.pvp}">\${escHtml(o.label)}</option>\`).join('');
        updateItemPreview();
      }

      function updateItemPreview() {
        const mode = document.getElementById('tf-item-mode').value;
        const lbl = document.getElementById('tf-item-val-label');
        lbl.textContent = mode === 'fixed_price' ? 'Precio final (€)' : (mode === 'percent' ? 'Descuento (%)' : 'Descuento (−€)');
        const sel = document.getElementById('tf-item-select');
        const pvp = Number(sel.selectedOptions[0]?.dataset.pvp || 0);
        const val = parseFloat(document.getElementById('tf-item-value').value);
        const box = document.getElementById('tf-item-preview');
        if (!Number.isFinite(val) || val < 0) {
          box.textContent = 'PVP catálogo: ' + fmtEuro(pvp);
          return;
        }
        const finalP = applyTariffRule(pvp, { mode, value: val });
        box.innerHTML = \`PVP \${fmtEuro(pvp)} → <strong class="font-mono text-status-confirmed-fg">\${fmtEuro(finalP)}</strong>\`;
      }

      function renderDraftItemRules() {
        const wrap = document.getElementById('tf-item-rules-list');
        if (!draftItemRules.length) {
          wrap.innerHTML = '<div class="p-3 text-center text-label-sm text-light-outline">Sin reglas por concepto concreto añadidas.</div>';
          return;
        }
        wrap.innerHTML = draftItemRules.map((r, idx) => {
          const meta = findCatalogItem(r.kind, r.itemId);
          const finalP = meta ? applyTariffRule(meta.pvp, r) : Number(r.value) || 0;
          const kindBadge = r.kind === 'service' ? 'Servicio' : (r.kind === 'med' ? 'Medicamento' : 'Producto');
          return \`<div class="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-body-sm">
            <div class="min-w-0">
              <span class="px-1.5 py-0.5 rounded bg-light-surface-container text-[10.5px] font-semibold text-light-outline mr-1.5">\${kindBadge}</span>
              <span class="font-medium text-light-on-surface">\${escHtml(meta ? meta.name : r.itemId)}</span>
              <span class="text-label-sm text-light-outline ml-1.5">\${escHtml(formatRuleShort(r))}\${meta ? \` (PVP \${fmtEuro(meta.pvp)} → \${fmtEuro(finalP)})\` : ''}</span>
            </div>
            <button type="button" data-rm-item-rule="\${idx}" aria-label="Quitar regla" class="h-7 px-2 rounded border border-light-outline-variant text-status-urgent-fg hover:bg-light-error-container/40 text-label-sm">Quitar</button>
          </div>\`;
        }).join('');
        wrap.querySelectorAll('[data-rm-item-rule]').forEach(btn => {
          btn.addEventListener('click', () => {
            draftItemRules.splice(Number(btn.dataset.rmItemRule), 1);
            renderDraftItemRules();
          });
        });
      }

      function openTariffModal(tariff, asDuplicate) {
        tfError.hidden = true;
        const isEdit = Boolean(tariff && !asDuplicate);
        document.getElementById('tariff-modal-title').textContent = asDuplicate
          ? 'Duplicar tarifa'
          : (isEdit ? ('Editar tarifa · ' + tariff.name) : 'Nueva tarifa');
        document.getElementById('tf-id').value = isEdit ? tariff.id : '';
        document.getElementById('tf-name').value = tariff ? (asDuplicate ? (tariff.name + ' (copia)') : tariff.name) : '';
        document.getElementById('tf-active').checked = tariff ? !!tariff.active : true;
        document.getElementById('tf-notes').value = tariff ? (tariff.notes || '') : '';
        renderAreaInputs(tariff ? tariff.areaRules : []);
        draftItemRules = tariff ? (tariff.itemRules || []).map(r => ({ ...r })) : [];
        populateItemSelect();
        document.getElementById('tf-item-value').value = '';
        updateItemPreview();
        renderDraftItemRules();
        tariffModal.showModal();
      }

      document.getElementById('tf-item-kind').addEventListener('change', populateItemSelect);
      document.getElementById('tf-item-select').addEventListener('change', updateItemPreview);
      document.getElementById('tf-item-mode').addEventListener('change', updateItemPreview);
      document.getElementById('tf-item-value').addEventListener('input', updateItemPreview);

      document.getElementById('tf-add-item-rule-btn').addEventListener('click', () => {
        const kind = document.getElementById('tf-item-kind').value;
        const itemId = document.getElementById('tf-item-select').value;
        const mode = document.getElementById('tf-item-mode').value;
        const val = parseFloat(document.getElementById('tf-item-value').value);
        if (!itemId || !Number.isFinite(val) || val < 0) {
          tfError.textContent = 'Indica un valor válido para la regla de concepto.';
          tfError.hidden = false;
          return;
        }
        if (mode === 'percent' && val > 100) {
          tfError.textContent = 'El porcentaje de descuento no puede superar el 100 %.';
          tfError.hidden = false;
          return;
        }
        tfError.hidden = true;
        const idx = draftItemRules.findIndex(r => r.kind === kind && r.itemId === itemId);
        const entry = { kind, itemId, mode, value: Math.round(val * 100) / 100 };
        if (idx >= 0) draftItemRules[idx] = entry;
        else draftItemRules.push(entry);
        document.getElementById('tf-item-value').value = '';
        updateItemPreview();
        renderDraftItemRules();
      });

      document.getElementById('tariff-form').addEventListener('submit', (e) => {
        e.preventDefault();
        tfError.hidden = true;
        const id = document.getElementById('tf-id').value;
        const name = document.getElementById('tf-name').value.trim();
        if (!name) {
          tfError.textContent = 'Introduce un nombre para la tarifa.';
          tfError.hidden = false;
          return;
        }
        const dup = getTariffs().find(t => t.id !== id && t.name.toLowerCase() === name.toLowerCase());
        if (dup) {
          tfError.textContent = 'Ya existe una tarifa con el nombre «' + name + '».';
          tfError.hidden = false;
          return;
        }
        const areaRules = [];
        for (const a of AREAS) {
          const mode = document.querySelector(\`[data-area-mode="\${a.id}"]\`).value;
          if (mode === 'none') continue;
          const val = parseFloat(document.querySelector(\`[data-area-val="\${a.id}"]\`).value);
          if (!Number.isFinite(val) || val <= 0 || (mode === 'percent' && val > 100)) {
            tfError.textContent = 'Revisa el importe configurado en el área «' + a.label + '».';
            tfError.hidden = false;
            return;
          }
          areaRules.push({ area: a.id, mode, value: Math.round(val * 100) / 100 });
        }

        const payload = {
          name,
          isDefault: false,
          active: document.getElementById('tf-active').checked,
          notes: document.getElementById('tf-notes').value.trim(),
          areaRules,
          itemRules: draftItemRules.map(r => ({ ...r })),
        };
        if (id) {
          const ex = getTariffs().find(t => t.id === id && !t.isDefault);
          if (ex) { Object.assign(ex, payload); selectedTariffId = ex.id; }
        } else {
          const created = { id: 'tariff-' + Date.now(), ...payload };
          state.tariffs.push(created);
          selectedTariffId = created.id;
        }
        saveState(state);
        tariffModal.close();
        renderAll();
        window.showGlobalToast(id ? 'Tarifa actualizada correctamente' : 'Tarifa creada correctamente');
      });

      document.getElementById('new-tariff-btn').addEventListener('click', () => openTariffModal(null, false));
      document.getElementById('close-tariff-modal-btn').addEventListener('click', () => tariffModal.close());
      document.getElementById('cancel-tariff-modal-btn').addEventListener('click', () => tariffModal.close());

      // ---- Modal Eliminar tarifa con aviso explícito de clientes asignados ----
      const delModal = document.getElementById('delete-tariff-modal');
      function openDeleteModal(tariff) {
        if (!tariff || tariff.isDefault) return;
        pendingDeleteId = tariff.id;
        const affected = getClientsForTariff(tariff.id);
        document.getElementById('del-tariff-msg').innerHTML = \`¿Seguro que deseas eliminar la tarifa <strong>\${escHtml(tariff.name)}</strong>?\`;
        const warnBox = document.getElementById('del-tariff-clients-warning');
        if (affected.length) {
          warnBox.hidden = false;
          warnBox.innerHTML = \`<p class="font-semibold">Atención: \${affected.length} cliente\${affected.length === 1 ? '' : 's'} \${affected.length === 1 ? 'tiene' : 'tienen'} asignada esta tarifa.</p>
            <p class="text-[12px]">Al confirmarlo pasarán automáticamente a <strong>Tarifa general (PVP)</strong>: \${escHtml(affected.slice(0, 6).map(c => c.name).join(', '))}\${affected.length > 6 ? ' y ' + (affected.length - 6) + ' más' : ''}.</p>\`;
        } else {
          warnBox.hidden = true;
          warnBox.innerHTML = '';
        }
        delModal.showModal();
      }
      document.getElementById('close-del-tariff-btn').addEventListener('click', () => delModal.close());
      document.getElementById('cancel-del-tariff-btn').addEventListener('click', () => delModal.close());
      document.getElementById('confirm-del-tariff-btn').addEventListener('click', () => {
        if (!pendingDeleteId || pendingDeleteId === TARIFF_GENERAL_ID) return;
        const affected = getClientsForTariff(pendingDeleteId);
        affected.forEach(c => { c.tariffId = TARIFF_GENERAL_ID; });
        state.tariffs = getTariffs().filter(t => t.id !== pendingDeleteId || t.isDefault);
        selectedTariffId = TARIFF_GENERAL_ID;
        pendingDeleteId = null;
        saveState(state);
        delModal.close();
        renderAll();
        window.showGlobalToast(affected.length ? (\`Tarifa eliminada (\${affected.length} cliente\${affected.length === 1 ? '' : 's'} reasignado\${affected.length === 1 ? '' : 's'} a Tarifa general)\`) : 'Tarifa eliminada');
      });

      document.getElementById('tariff-search').addEventListener('input', renderList);
      document.getElementById('tariff-status-filter').addEventListener('change', renderList);

      function renderAll() {
        renderList();
        renderDetailPanel();
      }
      renderAll();
    </script>
  </body>
</html>`;

writeScreen("screens/tarifas/Tarifas.html", tarifasHtml);
