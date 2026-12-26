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
// 12. CONFIGURACIÓN · RAZAS Y ESPECIES (380px detail panel · xl:grid compact)
// ============================================================================
const configRazasHtml = `${renderHead("Configuración · Especies y Razas")}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar("razas")}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div class="space-y-0.5">
                  <div class="flex items-center gap-gutter-sm flex-wrap">
                    <h1 class="font-headline text-headline-lg text-light-on-surface">Configuración · Especies y Razas</h1>
                    <span id="breeds-summary-count" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-md font-mono">0 especies · 0 razas</span>
                  </div>
                  <p class="text-body-sm text-light-outline">Las especies y razas definidas aquí alimentan automáticamente los desplegables de la ficha de mascotas.</p>
                </div>
                <div class="flex flex-wrap items-center gap-gutter-sm">
                  <input id="breed-search-input" type="search" placeholder="Buscar raza o especie..." class="h-9 w-56 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                  <button type="button" id="new-species-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nueva especie</span>
                  </button>
                  <button type="button" id="new-breed-btn" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container inline-flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Nueva raza</span>
                  </button>
                </div>
              </div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div id="species-tabs-bar" class="flex flex-wrap gap-gutter-md px-gutter-lg pt-gutter-sm border-b border-light-outline-variant bg-light-surface-container-low/40"></div>
                <div class="hidden xl:grid xl:grid-cols-[minmax(0,1.4fr)_120px_150px_92px] gap-gutter-sm px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-light-outline-variant text-label-sm uppercase tracking-wide text-light-outline">
                  <span>Raza</span>
                  <span>Especie</span>
                  <span>Clasificación</span>
                  <span class="text-right">Mascotas</span>
                </div>
                <div id="breeds-list" class="divide-y divide-light-outline-variant"></div>
                <div id="breeds-pagination" class="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between text-label-md text-light-outline"></div>
              </div>
            </section>

            <!-- Panel derecho (380px): Detalle / edición de raza y gestión de especies -->
            <aside class="space-y-gutter-lg">
              <div id="breed-detail-panel" class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md"></div>

              <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg space-y-gutter-md">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="font-headline text-title-md text-light-on-surface">Especies registradas</h2>
                  <a href="../mascotas/Mascotas.html" target="_blank" rel="noopener noreferrer" class="text-label-sm text-light-primary hover:underline inline-flex items-center gap-0.5">
                    <span>Ir a Mascotas</span>
                    <span aria-hidden="true" class="material-symbols-outlined text-[14px]">open_in_new</span>
                  </a>
                </div>
                <div id="species-manage-list" class="divide-y divide-light-outline-variant border border-light-outline-variant rounded overflow-hidden"></div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>

    <!-- Modal: Nueva raza -->
    <div id="breed-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="breed-modal-title" class="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="breed-modal-title" class="font-headline text-headline-md text-light-on-surface">Nueva raza</h2>
          <button type="button" id="close-breed-modal-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="breed-form" class="p-gutter-xl space-y-gutter-md">
          <div>
            <label for="bm-species" class="block text-label-md mb-1">Especie *</label>
            <select id="bm-species" required class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"></select>
          </div>
          <div>
            <label for="bm-name" class="block text-label-md mb-1">Nombre de la raza *</label>
            <input id="bm-name" type="text" required placeholder="Ej. Galgo Italiano, Ragdoll..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
          </div>
          <div id="bm-ppp-wrap">
            <label for="bm-ppp" class="flex items-start gap-2 text-body-sm text-light-on-surface-variant cursor-pointer">
              <input id="bm-ppp" type="checkbox" class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
              <span>Raza incluida en Anexo I PPP (RD 287/2002)</span>
            </label>
          </div>
          <p id="bm-error" hidden class="text-label-sm text-status-urgent-fg"></p>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-breed-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar raza</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Nueva / Editar especie -->
    <div id="species-modal" hidden class="modal-surface fixed inset-0 z-50 bg-light-on-surface/35 flex items-center justify-center p-gutter-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="species-modal-title" class="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div class="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <h2 id="species-modal-title" class="font-headline text-headline-md text-light-on-surface">Nueva especie</h2>
          <button type="button" id="close-species-modal-btn" aria-label="Cerrar" class="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[18px]">close</span></button>
        </div>
        <form id="species-form" class="p-gutter-xl space-y-gutter-md">
          <input type="hidden" id="sm-id" />
          <div>
            <label for="sm-name" class="block text-label-md mb-1">Nombre de la especie *</label>
            <input id="sm-name" type="text" required placeholder="Ej. Equino, Pequeño rumiante, Anfibio..." class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
          </div>
          <div id="sm-first-breed-wrap">
            <label for="sm-first-breed" class="block text-label-md mb-1">Primera raza inicial <span class="text-light-outline font-normal">(opcional)</span></label>
            <input id="sm-first-breed" type="text" placeholder="Ej. Común / Mestizo" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
          </div>
          <p id="sm-error" hidden class="text-label-sm text-status-urgent-fg"></p>
          <div class="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button type="button" id="cancel-species-modal-btn" class="h-9 px-gutter-lg rounded border border-light-outline-variant text-label-lg">Cancelar</button>
            <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar especie</button>
          </div>
        </form>
      </div>
    </div>

    <script>
${renderCoreRuntimeJs()}
      initShell();

      const PAGE_SIZE = 10;
      let activeSpeciesFilter = 'all';
      let currentPage = 1;
      let selectedBreedKey = '';

      function flattenBreeds() {
        const rows = [];
        getSpeciesCatalog().forEach(sp => {
          (sp.breeds || []).forEach(b => {
            rows.push({
              key: sp.id + '::' + b.id,
              speciesId: sp.id,
              speciesName: sp.name,
              breedId: b.id,
              breedName: b.name,
              isPppAnnex1: !!b.isPppAnnex1,
            });
          });
        });
        return rows.sort((a, b) => {
          const spCmp = a.speciesName.localeCompare(b.speciesName, 'es');
          return spCmp !== 0 ? spCmp : a.breedName.localeCompare(b.breedName, 'es');
        });
      }

      function countPetsForBreed(speciesName, breedName) {
        return state.pets.filter(p => p.species === speciesName && p.breed === breedName).length;
      }

      function countPetsForSpecies(speciesName) {
        return state.pets.filter(p => p.species === speciesName).length;
      }

      function renderSpeciesTabs() {
        const catalog = getSpeciesCatalog();
        const totalBreeds = catalog.reduce((sum, s) => sum + (s.breeds || []).length, 0);
        document.getElementById('breeds-summary-count').textContent =
          catalog.length + (catalog.length === 1 ? ' especie' : ' especies') + ' · ' + totalBreeds + (totalBreeds === 1 ? ' raza' : ' razas');

        const tabsEl = document.getElementById('species-tabs-bar');
        const items = [{ id: 'all', name: 'Todas', count: totalBreeds }, ...catalog.map(s => ({ id: s.name, name: s.name, count: (s.breeds || []).length }))];
        tabsEl.innerHTML = items.map(it => {
          const on = activeSpeciesFilter === it.id;
          return \`<button type="button" data-sp-filter="\${escHtml(it.id)}" class="sp-tab-btn pb-gutter-sm border-b-2 text-label-lg whitespace-nowrap \${on ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'}">\${escHtml(it.name)} <span class="font-mono text-label-sm opacity-75">(\${it.count})</span></button>\`;
        }).join('');
        tabsEl.querySelectorAll('.sp-tab-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            activeSpeciesFilter = btn.dataset.spFilter;
            currentPage = 1;
            renderAll();
          });
        });
      }

      function getFilteredBreeds() {
        const q = document.getElementById('breed-search-input').value.trim().toLowerCase();
        return flattenBreeds().filter(r => {
          if (activeSpeciesFilter !== 'all' && r.speciesName !== activeSpeciesFilter) return false;
          if (!q) return true;
          return r.breedName.toLowerCase().includes(q) || r.speciesName.toLowerCase().includes(q) || (r.isPppAnnex1 && 'ppp'.includes(q));
        });
      }

      function renderBreedsTable() {
        const rows = getFilteredBreeds();
        const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;
        const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

        if (!rows.some(r => r.key === selectedBreedKey)) {
          selectedBreedKey = rows[0] ? rows[0].key : '';
        }

        const list = document.getElementById('breeds-list');
        list.innerHTML = pageRows.length ? pageRows.map(r => {
          const sel = r.key === selectedBreedKey;
          const cnt = countPetsForBreed(r.speciesName, r.breedName);
          return \`<button type="button" data-bkey="\${escHtml(r.key)}" class="breed-row w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_120px_150px_92px] gap-gutter-sm px-gutter-md py-gutter-sm items-center transition-colors \${sel ? 'bg-light-secondary-container/45' : 'hover:bg-light-surface-container-low/70'}">
            <span class="text-title-md text-light-on-surface truncate">\${escHtml(r.breedName)}</span>
            <div><span class="px-2 py-0.5 rounded-sm text-label-sm bg-status-scheduled-bg text-status-scheduled-fg">\${escHtml(r.speciesName)}</span></div>
            <div>\${r.isPppAnnex1 ? '<span class="inline-flex px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-status-waiting-bg text-status-waiting-fg">Anexo I PPP</span>' : '<span class="text-label-sm text-light-outline">Estándar</span>'}</div>
            <span class="font-mono text-label-md xl:text-right \${cnt > 0 ? 'text-light-on-surface font-semibold' : 'text-light-outline'}">\${cnt}</span>
          </button>\`;
        }).join('') : '<div class="p-gutter-xl text-center text-body-sm text-light-outline">Sin razas coincidentes con el filtro actual.</div>';

        list.querySelectorAll('.breed-row').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedBreedKey = btn.dataset.bkey;
            renderBreedsTable();
          });
        });

        const pag = document.getElementById('breeds-pagination');
        const start = rows.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
        const end = Math.min(rows.length, currentPage * PAGE_SIZE);
        pag.innerHTML = \`
          <span>Mostrando \${start}–\${end} de \${rows.length}</span>
          <div class="flex items-center gap-1">
            <button type="button" id="br-prev" \${currentPage <= 1 ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Anterior</button>
            <span class="px-2 font-mono text-label-sm">\${currentPage}/\${totalPages}</span>
            <button type="button" id="br-next" \${currentPage >= totalPages ? 'disabled' : ''} class="h-7 px-2 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40">Siguiente</button>
          </div>
        \`;
        document.getElementById('br-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderBreedsTable(); } });
        document.getElementById('br-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; renderBreedsTable(); } });
        renderBreedDetail();
      }

      function renderBreedDetail() {
        const panel = document.getElementById('breed-detail-panel');
        const all = flattenBreeds();
        const cur = all.find(r => r.key === selectedBreedKey);
        if (!cur) {
          panel.innerHTML = '<p class="text-body-sm text-light-outline">Selecciona una raza de la tabla para editarla o añade una nueva.</p>';
          return;
        }
        const linkedCount = countPetsForBreed(cur.speciesName, cur.breedName);
        const isDog = cur.speciesName === 'Perro';
        const catalog = getSpeciesCatalog();

        panel.innerHTML = \`
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="text-label-sm uppercase tracking-wide text-light-outline">Detalle de raza</p>
              <h2 class="font-headline text-headline-md text-light-on-surface truncate">\${escHtml(cur.breedName)}</h2>
              <p class="text-label-md text-light-outline mt-0.5">\${escHtml(cur.speciesName)} · \${linkedCount} \${linkedCount === 1 ? 'mascota registrada' : 'mascotas registradas'}</p>
            </div>
            \${cur.isPppAnnex1 ? '<span class="px-2 py-0.5 rounded-sm bg-status-waiting-bg text-status-waiting-fg text-label-sm shrink-0">PPP Anexo I</span>' : ''}
          </div>

          <form id="edit-breed-inline-form" class="space-y-gutter-md border-t border-light-outline-variant pt-gutter-md">
            <div>
              <label for="eb-species" class="block text-label-md mb-1">Especie</label>
              <select id="eb-species" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm">
                \${catalog.map(s => \`<option value="\${escHtml(s.id)}" \${s.id === cur.speciesId ? 'selected' : ''}>\${escHtml(s.name)}</option>\`).join('')}
              </select>
            </div>
            <div>
              <label for="eb-name" class="block text-label-md mb-1">Nombre de la raza *</label>
              <input id="eb-name" type="text" required value="\${escHtml(cur.breedName)}" class="w-full h-9 px-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm" />
            </div>
            <div id="eb-ppp-box" \${isDog ? '' : 'hidden'}>
              <label for="eb-ppp" class="flex items-start gap-2 p-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low/60 cursor-pointer">
                <input id="eb-ppp" type="checkbox" \${cur.isPppAnnex1 ? 'checked' : ''} class="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30" />
                <span class="text-body-sm text-light-on-surface">Incluida en Anexo I PPP (RD 287/2002)</span>
              </label>
            </div>
            <p id="eb-msg" hidden class="text-label-sm"></p>
            <div class="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
              <button type="button" id="eb-delete-btn" class="h-9 px-gutter-md rounded border border-light-outline-variant text-label-md text-status-cancelled-fg hover:bg-status-cancelled-bg inline-flex items-center gap-1">
                <span class="material-symbols-outlined text-[16px]">delete</span>
                <span>Eliminar</span>
              </button>
              <button type="submit" class="h-9 px-gutter-lg rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar cambios</button>
            </div>
          </form>
        \`;

        const ebSp = document.getElementById('eb-species');
        const ebPppBox = document.getElementById('eb-ppp-box');
        ebSp.addEventListener('change', () => {
          const targetSp = getSpeciesCatalog().find(s => s.id === ebSp.value);
          ebPppBox.hidden = !(targetSp && targetSp.name === 'Perro');
        });

        document.getElementById('edit-breed-inline-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const newName = document.getElementById('eb-name').value.trim();
          const targetSpId = ebSp.value;
          const msgEl = document.getElementById('eb-msg');
          if (!newName) return;

          const srcSp = state.speciesCatalog.find(s => s.id === cur.speciesId);
          const dstSp = state.speciesCatalog.find(s => s.id === targetSpId);
          if (!srcSp || !dstSp) return;

          const dup = dstSp.breeds.some(b => b.id !== cur.breedId && b.name.toLowerCase() === newName.toLowerCase());
          if (dup) {
            msgEl.textContent = 'Ya existe una raza con ese nombre en ' + dstSp.name + '.';
            msgEl.className = 'text-label-sm text-status-urgent-fg';
            msgEl.hidden = false;
            return;
          }

          const oldName = cur.breedName;
          const oldSpName = cur.speciesName;
          const isPpp = dstSp.name === 'Perro' ? document.getElementById('eb-ppp').checked : false;

          if (srcSp.id === dstSp.id) {
            const bObj = srcSp.breeds.find(b => b.id === cur.breedId);
            if (bObj) { bObj.name = newName; bObj.isPppAnnex1 = isPpp; }
          } else {
            srcSp.breeds = srcSp.breeds.filter(b => b.id !== cur.breedId);
            dstSp.breeds.push({ id: cur.breedId, name: newName, isPppAnnex1: isPpp });
          }

          // Sincronizar mascotas que tuvieran el nombre/especie anterior
          state.pets.forEach(p => {
            if (p.species === oldSpName && p.breed === oldName) {
              p.species = dstSp.name;
              p.breed = newName;
            }
          });

          saveState(state);
          selectedBreedKey = dstSp.id + '::' + cur.breedId;
          renderAll();
          if (window.showGlobalToast) window.showGlobalToast('Raza actualizada: ' + newName + ' (' + dstSp.name + ').');
        });

        document.getElementById('eb-delete-btn').addEventListener('click', () => {
          const msgEl = document.getElementById('eb-msg');
          if (linkedCount > 0) {
            msgEl.textContent = 'No se puede eliminar: hay ' + linkedCount + (linkedCount === 1 ? ' mascota registrada' : ' mascotas registradas') + ' con esta raza.';
            msgEl.className = 'text-label-sm text-status-urgent-fg';
            msgEl.hidden = false;
            return;
          }
          const srcSp = state.speciesCatalog.find(s => s.id === cur.speciesId);
          if (srcSp) srcSp.breeds = srcSp.breeds.filter(b => b.id !== cur.breedId);
          saveState(state);
          selectedBreedKey = '';
          renderAll();
          if (window.showGlobalToast) window.showGlobalToast('Raza eliminada: ' + cur.breedName + '.');
        });
      }

      function renderSpeciesManageList() {
        const el = document.getElementById('species-manage-list');
        el.innerHTML = getSpeciesCatalog().map(sp => {
          const bCount = (sp.breeds || []).length;
          const pCount = countPetsForSpecies(sp.name);
          return \`<div class="px-gutter-md py-2 flex items-center justify-between gap-2 text-body-sm bg-light-surface-container-lowest">
            <div class="min-w-0">
              <p class="font-medium text-light-on-surface truncate">\${escHtml(sp.name)}</p>
              <p class="text-label-sm text-light-outline">\${bCount} \${bCount === 1 ? 'raza' : 'razas'} · \${pCount} \${pCount === 1 ? 'mascota' : 'mascotas'}</p>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-edit-sp="\${escHtml(sp.id)}" aria-label="Renombrar especie" class="sp-edit-btn w-7 h-7 rounded border border-light-outline-variant hover:bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
                <span class="material-symbols-outlined text-[15px]">edit</span>
              </button>
              <button type="button" data-del-sp="\${escHtml(sp.id)}" \${pCount > 0 ? 'disabled title="Tiene mascotas asociadas"' : 'title="Eliminar especie"'} aria-label="Eliminar especie" class="sp-del-btn w-7 h-7 rounded border border-light-outline-variant hover:bg-status-cancelled-bg text-status-cancelled-fg disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center">
                <span class="material-symbols-outlined text-[15px]">delete</span>
              </button>
            </div>
          </div>\`;
        }).join('');

        el.querySelectorAll('.sp-edit-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const sp = state.speciesCatalog.find(s => s.id === btn.dataset.editSp);
            if (sp) openSpeciesModal(sp);
          });
        });
        el.querySelectorAll('.sp-del-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const sp = state.speciesCatalog.find(s => s.id === btn.dataset.delSp);
            if (!sp || countPetsForSpecies(sp.name) > 0) return;
            state.speciesCatalog = state.speciesCatalog.filter(s => s.id !== sp.id);
            if (activeSpeciesFilter === sp.name) activeSpeciesFilter = 'all';
            saveState(state);
            renderAll();
            if (window.showGlobalToast) window.showGlobalToast('Especie eliminada: ' + sp.name + '.');
          });
        });
      }

      // Modal: Nueva raza
      const breedModal = document.getElementById('breed-modal');
      const bmSpecies = document.getElementById('bm-species');
      const bmPppWrap = document.getElementById('bm-ppp-wrap');
      const bmErr = document.getElementById('bm-error');

      function openBreedModal() {
        const catalog = getSpeciesCatalog();
        bmSpecies.innerHTML = catalog.map(s => \`<option value="\${escHtml(s.id)}">\${escHtml(s.name)}</option>\`).join('');
        const matchSp = activeSpeciesFilter !== 'all' ? catalog.find(s => s.name === activeSpeciesFilter) : catalog[0];
        if (matchSp) bmSpecies.value = matchSp.id;
        document.getElementById('bm-name').value = '';
        document.getElementById('bm-ppp').checked = false;
        bmErr.hidden = true;
        const curSp = catalog.find(s => s.id === bmSpecies.value);
        bmPppWrap.hidden = !(curSp && curSp.name === 'Perro');
        breedModal.hidden = false;
        document.getElementById('bm-name').focus();
      }
      bmSpecies.addEventListener('change', () => {
        const curSp = getSpeciesCatalog().find(s => s.id === bmSpecies.value);
        bmPppWrap.hidden = !(curSp && curSp.name === 'Perro');
      });
      document.getElementById('new-breed-btn').addEventListener('click', openBreedModal);
      const closeBreedModal = () => { breedModal.hidden = true; };
      document.getElementById('close-breed-modal-btn').addEventListener('click', closeBreedModal);
      document.getElementById('cancel-breed-modal-btn').addEventListener('click', closeBreedModal);
      document.getElementById('breed-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const sp = state.speciesCatalog.find(s => s.id === bmSpecies.value);
        const name = document.getElementById('bm-name').value.trim();
        if (!sp || !name) return;
        if (sp.breeds.some(b => b.name.toLowerCase() === name.toLowerCase())) {
          bmErr.textContent = 'Esa raza ya existe en ' + sp.name + '.';
          bmErr.hidden = false;
          return;
        }
        const created = { id: 'br-' + Date.now(), name, isPppAnnex1: sp.name === 'Perro' ? document.getElementById('bm-ppp').checked : false };
        sp.breeds.push(created);
        saveState(state);
        selectedBreedKey = sp.id + '::' + created.id;
        activeSpeciesFilter = sp.name;
        currentPage = 1;
        closeBreedModal();
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast('Raza añadida: ' + name + ' (' + sp.name + ').');
      });

      // Modal: Nueva / Editar especie
      const spModal = document.getElementById('species-modal');
      const smErr = document.getElementById('sm-error');
      function openSpeciesModal(sp) {
        document.getElementById('species-modal-title').textContent = sp ? 'Renombrar especie · ' + sp.name : 'Nueva especie';
        document.getElementById('sm-id').value = sp ? sp.id : '';
        document.getElementById('sm-name').value = sp ? sp.name : '';
        document.getElementById('sm-first-breed').value = '';
        document.getElementById('sm-first-breed-wrap').hidden = Boolean(sp);
        smErr.hidden = true;
        spModal.hidden = false;
        document.getElementById('sm-name').focus();
      }
      document.getElementById('new-species-btn').addEventListener('click', () => openSpeciesModal(null));
      const closeSpModal = () => { spModal.hidden = true; };
      document.getElementById('close-species-modal-btn').addEventListener('click', closeSpModal);
      document.getElementById('cancel-species-modal-btn').addEventListener('click', closeSpModal);
      document.getElementById('species-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('sm-id').value;
        const name = document.getElementById('sm-name').value.trim();
        if (!name) return;
        const dup = state.speciesCatalog.some(s => s.id !== id && s.name.toLowerCase() === name.toLowerCase());
        if (dup) {
          smErr.textContent = 'Ya existe una especie con ese nombre.';
          smErr.hidden = false;
          return;
        }
        if (id) {
          const sp = state.speciesCatalog.find(s => s.id === id);
          if (sp) {
            const oldName = sp.name;
            sp.name = name;
            state.pets.forEach(p => { if (p.species === oldName) p.species = name; });
            if (activeSpeciesFilter === oldName) activeSpeciesFilter = name;
          }
        } else {
          const firstBreed = document.getElementById('sm-first-breed').value.trim();
          const newSp = {
            id: 'sp-' + Date.now(),
            name,
            breeds: firstBreed ? [{ id: 'br-' + (Date.now() + 1), name: firstBreed, isPppAnnex1: false }] : [],
          };
          state.speciesCatalog.push(newSp);
          activeSpeciesFilter = name;
          if (newSp.breeds[0]) selectedBreedKey = newSp.id + '::' + newSp.breeds[0].id;
        }
        saveState(state);
        closeSpModal();
        renderAll();
        if (window.showGlobalToast) window.showGlobalToast(id ? 'Especie actualizada: ' + name + '.' : 'Especie añadida: ' + name + '.');
      });

      document.getElementById('breed-search-input').addEventListener('input', () => { currentPage = 1; renderBreedsTable(); });

      function renderAll() {
        renderSpeciesTabs();
        renderBreedsTable();
        renderSpeciesManageList();
      }

      renderAll();
    </script>
  </body>
</html>`;

writeScreen("screens/configuracion-razas/ConfiguracionRazas.html", configRazasHtml);
