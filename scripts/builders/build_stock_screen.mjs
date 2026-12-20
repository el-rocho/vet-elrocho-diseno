import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../prototype');
const html = `${renderHead('Almacén · Stock')}
  <body class="bg-light-surface text-light-on-surface font-body antialiased">
    <div class="min-h-screen flex">
${renderSidebar('stock')}
      <div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
        <main class="flex-1 p-page-margin">
          <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start">
            <section class="min-w-0 space-y-gutter-lg">
              <div><h1 class="font-headline text-headline-lg text-light-on-surface">Almacén · Stock</h1><p class="text-body-sm text-light-outline">Existencias de medicamentos y productos, de un vistazo.</p></div>
              <div id="stock-summary" class="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm"></div>
              <div class="flex flex-wrap items-center gap-gutter-sm"><div id="stock-type-filter" class="flex flex-wrap gap-gutter-sm"></div><select id="stock-subfilter" hidden aria-label="Filtrar por tipo o categoría" class="h-9 min-w-0 max-w-52 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"></select><input id="stock-search" type="search" aria-label="Buscar artículos" placeholder="Buscar por nombre o ubicación..." class="h-9 min-w-0 w-64 px-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm ml-auto" /></div>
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
    <script>
${renderCoreRuntimeJs()}
      initShell();
      const PAGE_SIZE = 12;
      let stockFilter = 'all';
      let stockType = 'all';
      let stockSelectedId = null;
      let stockPage = 1;
      let stockAdjust = 0;
      let stockSubtype = '';

      function inventory() {
        return [
          ...(state.medications || []).map(m => ({ id: m.id, kind: 'Medicamento', name: m.name, sub: m.presentation || '', type: m.type || '', location: m.location || '', stock: Number(m.stock) || 0, minStock: Number(m.minStock) || 0, ref: m, href: '../medicamentos/Medicamentos.html' })),
          ...(state.products || []).map(p => ({ id: p.id, kind: 'Producto', name: p.name, sub: p.format || '', category: p.category || '', location: p.location || '', stock: Number(p.stock) || 0, minStock: Number(p.minStock) || 0, ref: p, href: '../productos/Productos.html' })),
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
      function counts() {
        const items = inventory();
        return {
          agotado: items.filter(i => itemStatus(i) === 'Agotado').length,
          bajo: items.filter(i => itemStatus(i) === 'Stock bajo').length,
          disponible: items.filter(i => itemStatus(i) === 'Disponible').length,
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
          if (query && !(item.name + ' ' + item.sub + ' ' + item.location).toLocaleLowerCase('es').includes(query)) return false;
          return true;
        }).sort((a, b) => (statusRank[itemStatus(a)] - statusRank[itemStatus(b)]) || a.name.localeCompare(b.name, 'es'));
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
          return \`<button type="button" data-stock-id="\${escHtml(item.id)}" class="w-full text-left grid grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_120px_130px] gap-gutter-sm px-gutter-md py-gutter-sm items-center \${selected ? 'bg-light-secondary-container/35' : 'hover:bg-light-surface-container-low'}"><span class="min-w-0"><span class="flex items-center gap-2 min-w-0"><span class="w-2.5 h-2.5 rounded-full \${tone.dot} shrink-0"></span><span class="block text-body-sm font-medium truncate">\${escHtml(item.name)}</span></span><span class="block text-label-sm text-light-outline truncate pl-[18px]">\${escHtml(item.kind)}\${item.sub ? ' · ' + escHtml(item.sub) : ''}</span></span><span class="text-label-sm text-light-outline truncate">\${escHtml(item.location || '—')}</span><span class="min-w-0"><span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${tone.badge}">\${status}</span></span><span class="text-right"><span class="font-mono text-headline-md \${tone.num}">\${item.stock}</span> <span class="text-label-sm text-light-outline">ud.</span><span class="block text-label-sm text-light-outline">mín. \${item.minStock}</span></span></button>\`;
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
        if (!item) { panel.innerHTML = '<p class="text-label-sm uppercase text-light-outline">Detalle</p><p class="text-body-sm text-light-outline">Selecciona un artículo para ver y ajustar sus existencias.</p>'; return; }
        const status = itemStatus(item);
        const tone = toneFor(status);
        stockAdjust = item.stock;
        panel.innerHTML = \`<div><span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold \${tone.badge}">\${status}</span><h2 class="font-headline text-title-md text-light-on-surface mt-2">\${escHtml(item.name)}</h2><p class="text-body-sm text-light-outline mt-1">\${escHtml(item.kind)}\${item.sub ? ' · ' + escHtml(item.sub) : ''}</p></div><div class="border-t border-light-outline-variant pt-gutter-md space-y-2 text-body-sm"><p class="flex justify-between gap-2"><span class="text-light-outline">Ubicación</span><span class="text-right text-light-on-surface">\${escHtml(item.location || '—')}</span></p><p class="flex justify-between gap-2"><span class="text-light-outline">Stock actual</span><span class="font-mono text-headline-md \${tone.num}">\${item.stock} ud.</span></p><p class="flex justify-between gap-2"><span class="text-light-outline">Mínimo</span><span class="font-mono text-light-on-surface">\${item.minStock} ud.</span></p></div><div class="border-t border-light-outline-variant pt-gutter-md"><p class="text-label-md text-light-on-surface mb-2">Ajustar existencias</p><div class="flex items-center gap-2"><button type="button" id="stock-dec" aria-label="Restar una unidad" class="w-10 h-10 rounded border border-light-outline-variant text-headline-md text-light-on-surface hover:bg-light-surface-container-low">−</button><span id="stock-adjust-value" class="flex-1 text-center font-mono text-headline-md text-light-on-surface">\${stockAdjust}</span><button type="button" id="stock-inc" aria-label="Sumar una unidad" class="w-10 h-10 rounded border border-light-outline-variant text-headline-md text-light-on-surface hover:bg-light-surface-container-low">+</button></div><button type="button" id="stock-save" class="w-full h-9 mt-gutter-sm rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container">Guardar cambios</button></div><a href="\${escHtml(item.href)}" class="block text-label-md text-light-primary">Ver ficha completa →</a>\`;
        document.getElementById('stock-dec').addEventListener('click', () => { stockAdjust = Math.max(0, stockAdjust - 1); document.getElementById('stock-adjust-value').textContent = stockAdjust; });
        document.getElementById('stock-inc').addEventListener('click', () => { stockAdjust++; document.getElementById('stock-adjust-value').textContent = stockAdjust; });
        document.getElementById('stock-save').addEventListener('click', () => {
          const current = inventory().find(i => i.id === stockSelectedId);
          if (!current) return;
          current.ref.stock = stockAdjust;
          saveState(state);
          renderList(); renderPagination(); renderDetail();
          if (window.showGlobalToast) window.showGlobalToast('Existencias de ' + current.name + ' actualizadas.');
        });
      }
      function renderStock() { renderSummary(); renderTypeFilter(); renderSubfilter(); renderList(); renderPagination(); renderDetail(); }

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
