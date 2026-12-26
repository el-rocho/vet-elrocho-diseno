import fs from 'node:fs';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';
import { getLegalDocsRuntime } from './legal_docs.mjs';
import { getSetupWizardRuntime } from './setup_wizard.mjs';

// Solo indicadores de configuración en el prototipo local. Nunca persistir secretos reales en localStorage.
function applicationView() {
  const $ = id => document.getElementById(id);
  const app = state.applicationDemo ||= { hour: '02:00', days: 30, version: '1.4.0' };
  const AEAT_ENDPOINTS = {
    test: {
      soap: 'https://prewww1.aeat.es/wlpl/TIKE-CONT/ws/SistemaFacturacion/VerifactuSOAP',
      req: 'https://prewww1.aeat.es/wlpl/TIKE-CONT/ws/SistemaFacturacion/RequerimientoSOAP',
      qr: 'https://prewww2.aeat.es/wlpl/TIKE-CONT/ValidarQR'
    },
    prod: {
      soap: 'https://www1.agenciatributaria.gob.es/wlpl/TIKE-CONT/ws/SistemaFacturacion/VerifactuSOAP',
      req: 'https://www1.agenciatributaria.gob.es/wlpl/TIKE-CONT/ws/SistemaFacturacion/RequerimientoSOAP',
      qr: 'https://www2.agenciatributaria.gob.es/wlpl/TIKE-CONT/ValidarQR'
    }
  };
  const PRESVET_DEFAULTS = {
    preprod: 'https://integracion-servicio.mapa.gob.es/presvet',
    prod: 'https://servicio.mapa.gob.es/presvet'
  };

  function ensureConnectionModels() {
    const vf = app.verifactu && typeof app.verifactu === 'object' ? app.verifactu : {};
    app.verifactu = {
      mode: vf.mode === 'rest' ? 'rest' : 'mdiago',
      env: vf.env === 'prod' ? 'prod' : 'test',
      rest: {
        baseUrlTest: 'https://api-test.verifactu.ws',
        baseUrlProd: 'https://api.verifactu.ws',
        authType: 'bearer',
        apiKeyHeader: 'Token',
        apiKeyConfigured: false,
        sendNifHeader: true,
        idempotencyHeader: true,
        timeoutSec: 30,
        pathCreate: '/v1/registros',
        pathCancel: '/v1/registros/anulacion',
        pathStatus: '/v1/registros/estado',
        ...(vf.rest || {})
      },
      mdiago: {
        certSource: 'file',
        certPath: '',
        certPasswordConfigured: false,
        certSerial: '',
        certThumbprint: '',
        workDir: 'C:\\ProgramData\\VeriFactu',
        skipNifValidation: false,
        skipViesValidation: true,
        loggingEnabled: true,
        ...(vf.mdiago || {})
      },
      lastTest: vf.lastTest || null
    };
    const pr = app.presvet && typeof app.presvet === 'object' ? app.presvet : {};
    app.presvet = {
      env: pr.env === 'prod' ? 'prod' : 'preprod',
      baseUrlPreprod: PRESVET_DEFAULTS.preprod,
      baseUrlProd: PRESVET_DEFAULTS.prod,
      username: '',
      passwordConfigured: false,
      profile: 'veterinario',
      sendMode: 'auto',
      timeoutSec: 30,
      lastTest: pr.lastTest || null,
      ...pr
    };
  }
  ensureConnectionModels();

  const icon = name => `<span aria-hidden="true" class="material-symbols-outlined text-light-primary">${name}</span>`;
  const btn = (key, text, primary = false, extraClass = '') => `<button type="button" data-action="${key}" class="rounded px-4 py-2 text-label-lg ${primary ? 'bg-light-primary text-white hover:bg-light-primary-container' : 'border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low'} transition-colors ${extraClass}">${text}</button>`;
  const field = (label, html, hint = '', id = '') => `<div class="space-y-1"><label ${id ? `for="${id}"` : ''} class="block font-medium text-light-on-surface">${label}</label>${hint ? `<p ${id ? `id="${id}-hint"` : ''} class="text-label-sm text-light-outline leading-snug">${hint}</p>` : ''}${html}</div>`;
  const box = 'w-full rounded border border-light-outline-variant px-2.5 py-2 bg-white text-body-sm focus:outline-none focus:border-light-primary';
  const date = () => new Date().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
  const last = () => escHtml(app.last || 'Hoy, 02:00');
  const updated = () => app.version === '1.4.1';
  const dialog = $('app-dialog');
  const params = new URLSearchParams(location.search);
  const showLogs = params.get('tab') === 'logs';
  const paramSection = params.get('section');
  const paramStep = params.get('step') || '';
  const openWelcomeWizard = params.get('welcome') === '1';
  const demoReloaded = params.get('demoReloaded') === '1';
  const dbEmptied = params.get('dbEmptied') === '1';
  const validInitial = ['copies', 'updates', 'logs', 'help', 'cert', 'pres', 'setup', 'import', 'declaracion', 'aviso'];
  const legalOnlyMode = typeof canModule === 'function' && !canModule('config_sistema');
  let selected = legalOnlyMode
    ? (paramSection === 'aviso' ? 'aviso' : 'declaracion')
    : (showLogs ? 'logs' : (paramSection === 'demo' ? 'import' : (validInitial.includes(paramSection) ? paramSection : 'copies')));

  // Light-dismiss progresivo cuando el navegador aún no soporta dialog[closedby="any"].
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) dialog.close(); });
  }

  function isValidHttpsUrl(val) {
    try {
      const u = new URL(String(val || '').trim());
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function getVerifactuSummary() {
    const vf = app.verifactu;
    const isRest = vf.mode === 'rest';
    const isProd = vf.env === 'prod';
    const envLabel = isProd ? 'Producción (AEAT)' : (isRest ? 'Pruebas (Sandbox)' : 'Preproducción (AEAT)');
    const modeLabel = isRest ? 'Pasarela API REST externa (JSON)' : 'Biblioteca mdiago/VeriFactu (SOAP AEAT)';
    let configured = false;
    if (isRest) {
      const url = isProd ? vf.rest.baseUrlProd : vf.rest.baseUrlTest;
      configured = isValidHttpsUrl(url) && !!vf.rest.apiKeyConfigured;
    } else {
      const md = vf.mdiago;
      configured = md.certSource === 'windows_store'
        ? !!(String(md.certThumbprint || '').trim() || String(md.certSerial || '').trim())
        : !!String(md.certPath || '').trim();
    }
    let badge = 'Sin configurar';
    let tone = 'slate';
    if (configured) {
      if (vf.lastTest && vf.lastTest.ok === false) { badge = 'Revisar'; tone = 'amber'; }
      else if (isProd) { badge = 'Conectado'; tone = 'emerald'; }
      else { badge = 'Pruebas'; tone = 'sky'; }
    }
    const subtitle = configured
      ? `${isRest ? 'Pasarela API REST (JSON)' : 'Biblioteca mdiago/VeriFactu'} · ${envLabel}`
      : `${isRest ? 'Pasarela API REST (JSON)' : 'Biblioteca mdiago/VeriFactu'} · Pendiente de configurar`;
    return { configured, isRest, isProd, envLabel, modeLabel, badge, tone, subtitle };
  }

  function getPresvetSummary() {
    const pr = app.presvet;
    const isProd = pr.env === 'prod';
    const baseUrl = isProd ? pr.baseUrlProd : pr.baseUrlPreprod;
    const envLabel = isProd ? 'Producción (MAPA)' : 'Preproducción (Integración MAPA)';
    const configured = isValidHttpsUrl(baseUrl) && !!String(pr.username || '').trim() && !!pr.passwordConfigured;
    let badge = 'Sin configurar';
    let tone = 'slate';
    if (configured) {
      if (pr.lastTest && pr.lastTest.ok === false) { badge = 'Revisar'; tone = 'amber'; }
      else if (isProd) { badge = 'Conectado'; tone = 'emerald'; }
      else { badge = 'Pruebas'; tone = 'sky'; }
    }
    const subtitle = configured
      ? `API REST MAPA · ${isProd ? 'Producción' : 'Preproducción'} · ${pr.username}`
      : 'API REST MAPA (REGEUS) · Pendiente de configurar';
    return { configured, isProd, baseUrl, envLabel, badge, tone, subtitle };
  }

  function getClinicFiscalInfo() {
    const c = state.clinic || {};
    return {
      legalName: c.legalName || c.name || 'Clínica veterinaria El Rocho',
      cif: c.cif || 'Sin NIF configurado'
    };
  }

  function getActiveVets() {
    const staff = Array.isArray(state.staff) ? state.staff : [];
    return staff.filter(s => s && s.active !== false && /veterinari/i.test(String(s.category || '')));
  }

  function badgeClass(tone) {
    if (tone === 'amber') return 'bg-amber-100 text-amber-900';
    if (tone === 'sky') return 'bg-sky-50 text-light-primary font-medium';
    if (tone === 'slate') return 'bg-slate-100 text-slate-700';
    return 'bg-emerald-50 text-emerald-800';
  }

  function secretInput(id, name, placeholder, configured, autocomplete = 'off', requiredWhenEmpty = true) {
    const reqAttr = requiredWhenEmpty && !configured ? 'required' : '';
    const ph = configured ? '•••••••••••• (guardada · deja vacío para conservar)' : placeholder;
    return `<div class="flex gap-1.5 items-stretch">
      <input id="${id}" name="${name}" type="password" autocomplete="${autocomplete}" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="${escHtml(ph)}" ${reqAttr} aria-describedby="${id}-hint" class="${box} flex-1 min-w-0 font-mono">
      <button type="button" data-toggle-secret="${id}" aria-pressed="false" aria-label="Mostrar valor" class="shrink-0 px-2.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low flex items-center justify-center" title="Mostrar u ocultar">
        <span aria-hidden="true" class="material-symbols-outlined text-[18px]">visibility</span>
      </button>
    </div>`;
  }

  let jsPdfPromise = null;
  function loadJsPdf() {
    if (window.jspdf?.jsPDF) return Promise.resolve();
    if (!jsPdfPromise) {
      jsPdfPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/jspdf@3.0.4/dist/jspdf.umd.min.js';
        s.onload = resolve;
        s.onerror = reject;
        document.head.append(s);
      }).finally(() => { jsPdfPromise = null; });
    }
    return jsPdfPromise;
  }

  function renderLegalDocumentHtml(docData) {
    const renderBullets = (items) => !items?.length ? '' : `<ul class="list-disc pl-5 space-y-1 text-light-on-surface-variant">${items.map(b => `<li>${escHtml(b)}</li>`).join('')}</ul>`;
    const renderParas = (items) => !items?.length ? '' : items.map(p => `<p class="leading-relaxed text-light-on-surface-variant">${escHtml(p)}</p>`).join('');
    return `
      <div class="rounded-md border border-light-outline-variant bg-light-surface-container-low/60 px-4 py-3 space-y-1">
        <p class="font-headline text-title-sm text-light-on-surface">${escHtml(docData.title)}</p>
        <p class="text-label-md text-light-outline">${escHtml(docData.subtitle)}</p>
      </div>
      <article class="space-y-4 pr-1">
        ${docData.sections.map(sec => `
          <section class="space-y-1.5 border-b border-light-outline-variant/60 pb-3 last:border-b-0 last:pb-0">
            <h3 class="font-semibold text-body-md text-light-on-surface">${escHtml(sec.heading)}</h3>
            ${renderParas(sec.paragraphs)}
            ${renderBullets(sec.bullets)}
            ${renderParas(sec.afterParagraphs)}
            ${renderBullets(sec.afterBullets)}
          </section>
        `).join('')}
      </article>
    `;
  }

  async function downloadLegalPdf(docKey) {
    const docData = legalDocs(app.version)[docKey];
    if (!docData) return;
    try {
      await loadJsPdf();
      const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
      doc.setProperties({ title: docData.title });
      let y = 0;
      function header() {
        doc.setFillColor(22, 67, 113).rect(0, 0, 210, 22, 'F');
        doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(255);
        doc.text('VetElRocho', 15, 11);
        doc.setFont('helvetica', 'normal').setFontSize(9);
        doc.text('Versión ' + String(app.version), 195, 11, { align: 'right' });
        doc.setFontSize(8.5);
        doc.text(docData.shortTitle, 15, 17);
        doc.setTextColor(35, 48, 66);
        y = 31;
      }
      function ensure(h) { if (y + h > 276) { doc.addPage(); header(); } }
      function writeWrapped(text, opts = {}) {
        const { x = 15, w = 180, size = 9.5, bold = false, gap = 4.6, color = [42, 56, 74] } = opts;
        doc.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size).setTextColor(...color);
        for (const line of doc.splitTextToSize(String(text || ''), w)) {
          ensure(gap);
          doc.text(line, x, y);
          y += gap;
        }
      }
      header();
      writeWrapped(docData.title, { size: 12, bold: true, gap: 5.5, color: [18, 43, 71] });
      writeWrapped(docData.subtitle, { size: 8.5, gap: 4.5, color: [90, 106, 124] });
      y += 3;
      for (const sec of docData.sections) {
        ensure(12);
        writeWrapped(sec.heading, { size: 10, bold: true, gap: 5, color: [22, 67, 113] });
        for (const p of (sec.paragraphs || [])) { writeWrapped(p); y += 1; }
        for (const b of (sec.bullets || [])) { writeWrapped('•  ' + b, { x: 19, w: 176 }); y += 0.5; }
        for (const p of (sec.afterParagraphs || [])) { y += 0.8; writeWrapped(p); y += 1; }
        for (const b of (sec.afterBullets || [])) { writeWrapped('•  ' + b, { x: 19, w: 176 }); y += 0.5; }
        y += 2.5;
      }
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(110, 122, 136);
        doc.text(`VetElRocho · v${app.version} · Página ${i} de ${totalPages}`, 195, 288, { align: 'right' });
      }
      doc.save(docData.filename);
      if (typeof window.showGlobalToast === 'function') window.showGlobalToast(`PDF descargado: ${docData.filename}`);
    } catch {
      window.print();
    }
  }

  function openLegalModal(docKey) {
    const docData = legalDocs(app.version)[docKey];
    if (!docData) return;
    const pdfAction = docKey === 'declaracion' ? 'downloadDeclaracionPdf' : 'downloadAvisoPdf';
    dialog.style.width = 'min(860px, 96vw)';
    dialog.addEventListener('close', () => dialog.style.removeProperty('width'), { once: true });
    modal(docData.shortTitle, renderLegalDocumentHtml(docData), pdfAction, 'Descargar PDF');
  }

  function openLogs() {
    const events = [
      ['EV-108', '2026-12-22 12:41:06', 'Ana Ruiz', 'Recetas', 'Modificación', 'Receta R-032', 'Estado', 'Borrador', 'Firmada'],
      ['EV-107', '2026-12-22 12:35:10', 'Ana Ruiz', 'Recetas', 'Creación', 'Receta R-032', 'Estado', null, 'Borrador'],
      ['EV-106', '2026-12-22 11:52:31', 'Luis Gil', 'Facturación', 'Eliminación', 'Presupuesto P-045', 'Estado', 'Borrador', null],
      ['EV-105', '2026-12-22 10:17:29', 'Luis Gil', 'Agenda', 'Modificación', 'Cita C-781', 'Hora', '11:30', '13:00'],
      ['EV-104', '2026-12-21 18:02:12', 'Ana Ruiz', 'Historial clínico', 'Creación', 'Visita V-312', 'Tipo', null, 'Revisión'],
      ['EV-103', '2026-12-21 16:43:20', 'Luis Gil', 'Almacén', 'Modificación', 'Lote L-082', 'Unidades', '24', '22'],
      ['EV-102', '2026-12-21 13:15:50', 'Administrador', 'Usuarios', 'Modificación', 'Usuario U-014', 'Acceso', 'Activo', 'Desactivado'],
      ['EV-101', '2026-12-20 09:14:08', 'Luis Gil', 'Agenda', 'Eliminación', 'Cita C-770', 'Estado', 'Duplicada', null]
    ].map(([id, time, user, area, action, item, key, before, after]) => ({ id, time, user, area, action, item, key, before, after }));
    const filter = (key, label, all) => field(label, `<select name="${key}" class="${box}"><option value="">${all}</option>${[...new Set(events.map(e => e[key]))].sort().map(v => `<option>${escHtml(v)}</option>`).join('')}</select>`);
    dialog.style.width = 'min(980px, 96vw)';
    dialog.addEventListener('close', () => dialog.style.removeProperty('width'), { once: true });
    modal('Registro de actividad', `<form id="log-filters" class="grid gap-3 sm:grid-cols-3">
      ${field('Desde', `<input name="from" type="date" class="${box}">`)}${field('Hasta', `<input name="to" type="date" class="${box}">`)}
      ${field('Buscar', `<input name="query" type="search" placeholder="Referencia o ID del evento" class="${box}">`)}
      ${filter('area', 'Área', 'Todas')}${filter('user', 'Usuario', 'Todos')}${filter('action', 'Acción', 'Todas')}
    </form><div class="flex justify-between items-center"><span role="status" id="log-count"></span><button type="button" id="log-clear" class="text-light-primary font-semibold">Limpiar filtros</button></div>
    <div class="divide-y border rounded-md" id="log-list"></div>
    <div class="flex gap-3 justify-end items-center"><button type="button" id="log-prev" class="text-light-primary disabled:opacity-40">Anterior</button><span id="log-page"></span><button type="button" id="log-next" class="text-light-primary disabled:opacity-40">Siguiente</button></div>`);
    const form = $('log-filters'), size = 5;
    let page = 0;
    function draw() {
      const f = Object.fromEntries(new FormData(form));
      const invalid = f.from && f.to && f.from > f.to;
      const rows = events.filter(e => (!f.from || e.time.slice(0, 10) >= f.from) && (!f.to || e.time.slice(0, 10) <= f.to) &&
        ['area', 'user', 'action'].every(k => !f[k] || f[k] === e[k]) && `${e.item} ${e.id}`.toLowerCase().includes(f.query.trim().toLowerCase()));
      const start = page * size, total = rows.length;
      $('log-count').textContent = invalid ? 'La fecha inicial debe ser anterior o igual a la final.' : total ? `Mostrando ${start + 1}–${Math.min(start + size, total)} de ${total}` : 'No hay eventos con estos filtros.';
      $('log-page').textContent = total ? `${page + 1}/${Math.ceil(total / size)}` : '';
      $('log-prev').disabled = !page;
      $('log-next').disabled = start + size >= total;
      $('log-list').hidden = !total;
      $('log-list').innerHTML = rows.slice(start, start + size).map(e => {
        const [day, hour] = e.time.split(' ');
        const color = e.action === 'Eliminación' ? 'text-red-700' : e.action === 'Creación' ? 'text-emerald-800' : 'text-light-primary';
        return `<details><summary class="cursor-pointer p-3 hover:bg-light-surface-container-low"><span class="inline-grid w-[94%] align-middle gap-2 sm:grid-cols-2 xl:grid-cols-4"><span class="tabular-nums">${day.split('-').reverse().join('/')} · ${hour}</span><span>${escHtml(e.user)}</span><strong class="${color}">${e.action}</strong><span>${escHtml(e.item)}</span></span></summary>
          <div class="bg-light-surface-container-low p-3"><p class="font-semibold mb-2">${e.id} · ${escHtml(e.area)} · ${escHtml(e.key)}</p><div class="grid sm:grid-cols-2 gap-2"><p>Antes: <b>${escHtml(e.before ?? 'No existía')}</b></p><p>Después: <b>${escHtml(e.after ?? 'Eliminado')}</b></p></div></div></details>`;
      }).join('');
    }
    form.onsubmit = e => e.preventDefault();
    form.oninput = () => { page = 0; draw(); };
    $('log-clear').onclick = () => { form.reset(); page = 0; draw(); };
    $('log-prev').onclick = () => { page--; draw(); };
    $('log-next').onclick = () => { page++; draw(); };
    draw();
  }

  function renderVerifactuPanel() {
    const vf = app.verifactu;
    const info = getVerifactuSummary();
    const fiscal = getClinicFiscalInfo();
    const aeat = AEAT_ENDPOINTS[vf.env];
    const restUrl = info.isProd ? vf.rest.baseUrlProd : vf.rest.baseUrlTest;
    const authLabels = {
      bearer: 'Bearer Token (Authorization)',
      header: `Cabecera ${vf.rest.apiKeyHeader || 'Token'}`,
      serviceKey: 'ServiceKey (API REST)'
    };
    const certSummary = vf.mdiago.certSource === 'windows_store'
      ? (vf.mdiago.certThumbprint ? `Almacén Windows · Huella ${vf.mdiago.certThumbprint}` : (vf.mdiago.certSerial ? `Almacén Windows · Serie ${vf.mdiago.certSerial}` : 'Almacén Windows · Sin identificar'))
      : (vf.mdiago.certPath ? `Archivo · ${vf.mdiago.certPath}` : 'Archivo .pfx / .p12 · Sin ruta');
    const bannerClass = !info.configured
      ? 'bg-slate-50 border border-light-outline-variant text-light-on-surface-variant'
      : info.tone === 'amber'
        ? 'bg-amber-50 border border-amber-200 text-amber-900'
        : info.tone === 'sky'
          ? 'bg-sky-50 border border-sky-200 text-light-primary'
          : 'bg-emerald-50 border border-emerald-200 text-emerald-900';
    const bannerText = !info.configured
      ? 'Selecciona el método de integración (pasarela API REST JSON o biblioteca mdiago/VeriFactu) y completa los datos de acceso.'
      : info.isProd
        ? 'Conexión preparada en entorno de Producción AEAT para remitir registros de facturación.'
        : 'Conexión activa en entorno de Pruebas. Los envíos validan la integración sin validez fiscal.';

    const rows = [
      ['Sistema de integración', info.modeLabel],
      ['Entorno', info.envLabel],
      ['Obligado tributario', `${fiscal.legalName} (${fiscal.cif})`],
    ];
    if (info.isRest) {
      rows.push(['URL base API REST', restUrl || 'Sin configurar']);
      rows.push(['Autenticación', `${authLabels[vf.rest.authType] || 'Bearer Token'} · ${vf.rest.apiKeyConfigured ? 'Clave configurada' : 'Sin clave'}`]);
    } else {
      rows.push(['Endpoint SOAP AEAT', aeat.soap]);
      rows.push(['Certificado electrónico', certSummary]);
      rows.push(['Directorio de trabajo', vf.mdiago.workDir || 'Por defecto']);
    }
    rows.push(['Última comprobación', vf.lastTest ? `${vf.lastTest.at} · ${vf.lastTest.summary}` : 'Sin comprobar']);

    return `
      <p>Remisión de registros de facturación a la AEAT conforme al RD 1007/2023 y la Orden HAC/1177/2024.</p>
      <div class="rounded p-3 text-body-sm ${bannerClass}">${escHtml(bannerText)}</div>
      <dl class="rounded bg-light-surface-container-low p-4 space-y-2.5">
        ${rows.map(([k, v]) => `<div><dt class="text-light-outline text-label-sm">${escHtml(k)}</dt><dd class="font-semibold text-body-sm break-all">${escHtml(v)}</dd></div>`).join('')}
      </dl>
      <div class="flex flex-wrap gap-2">
        ${btn('configVerifactu', info.configured ? 'Editar configuración' : 'Configurar VERI*FACTU', true)}
        ${btn('testVerifactuPanel', 'Probar conexión')}
      </div>
      <p class="text-label-sm text-light-outline">Los datos del obligado tributario se toman de <a class="text-light-primary underline" href="../configuracion-clinica/ConfiguracionClinica.html" target="_blank" rel="noopener noreferrer">Configuración → Clínica</a>.</p>
      <hr>
      <div class="space-y-2">
        <h3 class="font-semibold">Cumplimiento normativo</h3>
        <p class="text-light-on-surface-variant">Consulta la declaración responsable emitida conforme a la Orden HAC/1177/2024 para la versión <b>${escHtml(app.version)}</b>.</p>
        ${btn('goDeclaracion', 'Ver declaración responsable')}
      </div>
    `;
  }

  function renderPresvetPanel() {
    const pr = app.presvet;
    const info = getPresvetSummary();
    const vets = getActiveVets();
    const completeVets = vets.filter(v => String(v.dni || '').trim() && String(v.collegiateNumber || '').trim());
    const bannerClass = !info.configured
      ? 'bg-slate-50 border border-light-outline-variant text-light-on-surface-variant'
      : info.tone === 'amber'
        ? 'bg-amber-50 border border-amber-200 text-amber-900'
        : info.tone === 'sky'
          ? 'bg-sky-50 border border-sky-200 text-light-primary'
          : 'bg-emerald-50 border border-emerald-200 text-emerald-900';
    const bannerText = !info.configured
      ? 'Introduce el usuario de Servicio Web y la contraseña de REGEUS para habilitar la comunicación automática con la API REST de PRESVET.'
      : info.isProd
        ? 'Conectado a la API REST de Producción del MAPA. El token temporal de sesión (30 min) se renueva automáticamente.'
        : 'Configurado en entorno de Preproducción (Integración MAPA) para validar el envío de prescripciones sin registro oficial.';

    const rows = [
      ['Entorno MAPA', info.envLabel],
      ['URL base API REST', info.baseUrl],
      ['Usuario Servicio Web (REGEUS)', pr.username || 'Sin configurar'],
      ['Contraseña REGEUS', pr.passwordConfigured ? 'Configurada' : 'Pendiente'],
      ['Autenticación API', 'Login REGEUS → token temporal (30 min)'],
      ['Perfil y modo de envío', `${pr.profile === 'plataforma' ? 'Plataforma autorizada' : 'Veterinario / Centro'} · ${pr.sendMode === 'manual' ? 'Manual (plazo 15 días)' : 'Automático al firmar'}`],
      ['Veterinarios prescriptores', `${completeVets.length} de ${vets.length} con DNI y n.º de colegiado`],
      ['Última comprobación', pr.lastTest ? `${pr.lastTest.at} · ${pr.lastTest.summary}` : 'Sin comprobar']
    ];

    return `
      <p>Comunicación obligatoria de prescripciones veterinarias de antibióticos al MAPA (RD 666/2023).</p>
      <div class="rounded p-3 text-body-sm ${bannerClass}">${escHtml(bannerText)}</div>
      <dl class="rounded bg-light-surface-container-low p-4 space-y-2.5">
        ${rows.map(([k, v]) => `<div><dt class="text-light-outline text-label-sm">${escHtml(k)}</dt><dd class="font-semibold text-body-sm break-all">${escHtml(v)}</dd></div>`).join('')}
      </dl>
      ${completeVets.length < vets.length ? `<p class="rounded bg-amber-50 text-amber-900 p-2.5 text-label-sm">Hay veterinarios sin DNI o n.º de colegiado completo. Revísalo en <a class="underline font-medium" href="../equipo-personal/EquipoPersonal.html" target="_blank" rel="noopener noreferrer">Equipo → Personal</a>.</p>` : ''}
      <div class="flex flex-wrap gap-2">
        ${btn('configPresvet', info.configured ? 'Editar configuración' : 'Configurar PRESVET', true)}
        ${btn('testPresvetPanel', 'Probar conexión')}
      </div>
      <p class="text-label-sm text-light-outline">Soporte técnico oficial MAPA / Tragsa: <span class="font-medium">soporte.presvet@tragsa.es</span> · 91 322 54 45.</p>
    `;
  }

  function renderImportPanel() {
    const shelterPets = (state.pets || []).filter(p => p.clientId === 'cli-shelter').length;
    const totalClients = (state.clients || []).length;
    const totalPets = (state.pets || []).length;
    const totalVisits = (state.visits || []).length;
    const totalInvoices = (state.invoices || []).length;
    const isEmptyDb = totalClients === 0 && totalPets === 0 && totalVisits === 0 && totalInvoices === 0;
    return `
      <div class="rounded border border-sky-200 bg-sky-50/70 p-3 space-y-1 text-light-on-surface">
        <p class="font-semibold">¿Cada importación elimina los datos existentes?</p>
        <p class="text-light-on-surface-variant leading-snug"><strong>No.</strong> Ninguna importación (ni desde Wakyma ni desde CSV) elimina los datos previos de la aplicación. Las fichas nuevas se <strong>añaden</strong> a las existentes y los registros que ya figuran en VetElRocho <strong>no se sobrescriben ni se borran</strong>; los posibles duplicados se omiten para revisión manual.</p>
        <p class="text-label-sm text-light-on-surface-variant leading-snug">Si quieres importar sobre una base de datos limpia, utiliza primero la opción <strong>Eliminar todos los datos</strong> al final de este panel.</p>
      </div>

      <section class="space-y-3">
        <h3 class="font-semibold text-body-md">Desde Wakyma</h3>
        <p>Selecciona la carpeta completa de la copia de seguridad de Wakyma. Contiene <strong>59 archivos JSON</strong>. No tienes que abrirlos uno a uno ni convertirlos a CSV.</p>
        ${btn('wakyma', 'Seleccionar carpeta de Wakyma', true)}
      </section>

      <hr>

      <section class="space-y-3">
        <h3 class="font-semibold text-body-md">Desde otro programa</h3>
        <p>Usa un archivo CSV con clientes y mascotas.</p>
        ${btn('inspect', 'Revisar CSV de ejemplo')}
      </section>

      <hr>

      <section class="space-y-3">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <h3 class="font-semibold text-body-md">Estado actual de los datos</h3>
          <span class="rounded-full px-2.5 py-0.5 text-label-sm ${isEmptyDb ? 'bg-slate-100 text-slate-700' : 'bg-emerald-50 text-emerald-800'}">${isEmptyDb ? 'Base de datos vacía' : 'Con datos cargados'}</span>
        </div>
        <dl class="rounded bg-light-surface-container-low/70 border border-light-outline-variant p-3 grid grid-cols-2 gap-2.5 text-label-sm">
          <div><dt class="text-light-outline">Clientes</dt><dd class="font-semibold text-body-sm">${totalClients}</dd></div>
          <div><dt class="text-light-outline">Mascotas</dt><dd class="font-semibold text-body-sm">${totalPets}${shelterPets ? ` (${shelterPets} en protectora)` : ''}</dd></div>
          <div><dt class="text-light-outline">Consultas / Visitas</dt><dd class="font-semibold text-body-sm">${totalVisits}</dd></div>
          <div><dt class="text-light-outline">Facturación</dt><dd class="font-semibold text-body-sm">${totalInvoices}</dd></div>
        </dl>
      </section>

      <hr>

      <section class="space-y-3">
        <h3 class="font-semibold text-body-md">Datos de demostración</h3>
        <p class="text-light-on-surface-variant leading-snug">Recarga el conjunto completo de datos de prueba que se incluye al instalar para comprobar el funcionamiento de todos los módulos: 10 clientes (incluida la <strong>Protectora Huellas del Sur</strong> con <strong>105 mascotas</strong>), 116 mascotas, agenda, consultas, recetas, hospitalización, ventas, peluquería, lotes, facturación, caja, almacén y gastos.</p>
        <p class="text-label-sm text-light-outline">Esta acción sustituye los datos actuales por el conjunto inicial de demostración.</p>
        ${btn('confirmReloadDemo', 'Recargar datos de demostración')}
      </section>

      <hr>

      <section class="space-y-3 rounded-md border border-red-200 bg-red-50/40 p-3.5">
        <h3 class="font-semibold text-body-md text-red-900">Eliminar todos los datos</h3>
        <p class="text-red-950/90 leading-snug">Vacía todos los datos operativos y de almacén para garantizar que realizas una importación con la base de datos completamente vacía.</p>
        <p class="text-label-sm text-red-900/80 leading-snug">Se conservan la configuración de la clínica, usuarios y equipo (con horarios), salas, jaulas (libres), especies/razas y catálogo de servicios.</p>
        ${btn('confirmEmptyDatabase', 'Eliminar todos los datos', false, 'border-red-300 text-red-800 hover:bg-red-100/70')}
      </section>
    `;
  }

  let setupWizard = null;

  function entries() {
    const vf = getVerifactuSummary();
    const pr = getPresvetSummary();
    const setupMeta = setupWizard
      ? setupWizard.getListEntryMeta()
      : { subtitle: 'Revisar la configuración inicial sin empezar de cero.', badge: '', tone: 'slate' };
    const legalGroup = ['Información legal y cumplimiento', [
      ['declaracion', 'verified', 'Declaración responsable (VERI*FACTU)', `Sistema Informático de Facturación · Versión ${escHtml(app.version)}`, 'AEAT', 'sky'],
      ['aviso', 'gavel', 'Aviso de exención y limitación de responsabilidad', 'Licencia GNU AGPL-3.0 y condiciones de uso profesional.', '', '']]];
    if (legalOnlyMode) return [legalGroup];
    return [
      ['Mantenimiento', [
        ['copies', 'backup', 'Copias de seguridad', `Última copia verificada: ${last()}`, 'Al día', 'emerald'],
        ['updates', 'system_update_alt', 'Actualizaciones', `Versión instalada: ${escHtml(app.version)}`, updated() ? 'Al día' : app.checked ? 'Nueva versión' : '', updated() ? 'emerald' : 'slate'],
        ['logs', 'history', 'Gestión de registros (logs)', 'Consultar quién hizo cada cambio y cuándo.', '', ''],
        ['help', 'health_and_safety', 'Solucionar problemas', 'Comprobar la aplicación o recuperar datos.', '', '']]],
      ['Conexiones con organismos oficiales', [
        ['cert', 'verified_user', 'VERI*FACTU (AEAT)', vf.subtitle, vf.badge, vf.tone],
        ['pres', 'vaccines', 'PRESVET (MAPA)', pr.subtitle, pr.badge, pr.tone]]],
      ['Puesta en marcha', [
        ['setup', 'checklist', 'Asistente de instalación', setupMeta.subtitle, setupMeta.badge, setupMeta.tone],
        ['import', 'drive_folder_upload', 'Importar datos', 'Importar desde Wakyma o CSV, vaciar datos o recargar datos demo.', '', '']]],
      legalGroup
    ];
  }

  function render(focus = false) {
    const groups = entries();
    $('app-list').innerHTML = groups.map(([title, rows]) => `<section><h2 class="font-headline text-title-md mb-2">${title}</h2><div class="bg-white border border-light-outline-variant rounded-md divide-y divide-light-outline-variant overflow-hidden">${rows.map(([id, symbol, name, sub, status, tone]) => `<button type="button" data-action="${id}" aria-controls="app-panel" aria-pressed="${selected === id}" class="flex items-center gap-3 p-4 w-full text-left hover:bg-light-surface-container-low ${selected === id ? 'bg-light-surface-container-low border-l-4 border-light-primary' : ''}">${icon(symbol)}<span class="flex-1 min-w-0"><strong class="block text-body-md font-semibold">${name}</strong><span class="block text-body-sm text-light-on-surface-variant truncate">${escHtml(sub)}</span></span>${status ? `<span class="rounded-full px-2.5 py-1 text-label-sm shrink-0 ${badgeClass(tone)}">${escHtml(status)}</span>` : ''}${icon('chevron_right')}</button>`).join('')}</div></section>`).join('');
    const [, symbol, name] = groups.flatMap(g => g[1]).find(r => r[0] === selected);
    const panels = {
      logs: `<p>Consulta las creaciones, modificaciones y eliminaciones por fecha, usuario o área.</p><p class="rounded bg-light-surface-container-low p-3">Abre un evento para comparar los valores anteriores y posteriores. Los registros son de solo lectura.</p>${btn('openLogs', 'Consultar registros', true)}`,
      copies: `<p>Se guardan las fichas, los historiales, los documentos y la configuración.</p><dl class="rounded bg-light-surface-container-low p-4 space-y-3">${[['Frecuencia', 'Todos los días a las ' + escHtml(app.hour)], ['Destino', 'Disco externo · Clínica'], ['Conservar durante', escHtml(String(app.days)) + ' días']].map(([a, b]) => `<div><dt class="text-light-outline">${a}</dt><dd class="font-semibold">${b}</dd></div>`).join('')}</dl>${btn('plan', 'Cambiar programación')}<hr><p>La próxima copia se hará automáticamente. También puedes hacer una ahora.</p>${btn('backup', 'Hacer una copia ahora', true)}`,
      updates: `<p>Versión instalada: <b>${escHtml(app.version)}</b></p><p>Buscar una versión nueva no interrumpe el trabajo de la clínica.</p>${btn('check', 'Buscar actualizaciones', !app.checked)}${app.checked ? updated() ? '<p>Ya tienes la última versión.</p>' : `<p><b>Versión 1.4.1 disponible</b><br>Corrige un problema al imprimir listados.</p><p>Elige un momento sin consultas. Se hará y comprobará una copia antes de instalar. Si falla, la actualización se detendrá.</p>${btn('prepare', 'Preparar actualización', true)}` : ''}`,
      help: `<p>Empieza por comprobar si la aplicación y el disco de copias responden. No se cambiarán los datos.</p>${btn('diagnose', 'Comprobar funcionamiento', true)}<hr><h3 class="font-semibold">¿Faltan datos?</h3><p>Consulta las copias disponibles. Ver la lista no restaura nada.</p>${btn('history', 'Ver copias para recuperar')}`,
      cert: renderVerifactuPanel(),
      pres: renderPresvetPanel(),
      setup: setupWizard ? setupWizard.renderPanelSummary() : `<p>Revisa los datos de la clínica, el acceso del equipo y las copias de seguridad. Puedes salir en cualquier momento sin borrar lo que ya tienes.</p>${btn('step1', 'Abrir asistente', true)}`,
      import: renderImportPanel(),
      declaracion: `<p>Declaración responsable del Sistema Informático de Facturación exigida por el artículo 13 del Real Decreto 1007/2023 y el artículo 15 de la Orden HAC/1177/2024.</p><dl class="rounded bg-light-surface-container-low p-4 space-y-2.5">${[['Sistema informático', 'VetElRocho (Código: VR)'], ['Versión declarada', escHtml(app.version)], ['Modalidad', 'Exclusivamente VERI*FACTU'], ['Multiempresa', 'No (un único obligado tributario)'], ['Licencia', 'GNU AGPL-3.0']].map(([a, b]) => `<div><dt class="text-light-outline text-label-sm">${a}</dt><dd class="font-semibold text-body-sm">${b}</dd></div>`).join('')}</dl><div class="flex flex-wrap gap-2">${btn('openDeclaracion', 'Consultar declaración completa', true)}${btn('downloadDeclaracionPdf', 'Descargar PDF')}</div><hr><p class="text-light-on-surface-variant">Cubre únicamente la versión oficial <b>${escHtml(app.version)}</b> sin modificaciones en el módulo de facturación. También puedes consultar el <button type="button" data-action="goAviso" class="text-light-primary underline font-medium">aviso de exención y limitación de responsabilidad</button>.</p>`,
      aviso: `<p>Condiciones generales de uso profesional, licencia de software libre y alcance de responsabilidad de VetElRocho.</p><ul class="rounded bg-light-surface-container-low p-4 space-y-2 list-disc pl-8 text-light-on-surface-variant"><li>Distribuido como software libre bajo licencia <b>GNU AGPL-3.0</b>, sin garantías expresas ni implícitas.</li><li>Herramienta de apoyo que no sustituye el criterio veterinario ni el asesoramiento fiscal, contable o jurídico.</li><li>El centro es responsable de sus copias de seguridad, actualizaciones y permisos de acceso.</li><li>No limita ni sustituye las obligaciones legales de la declaración responsable VERI*FACTU.</li></ul><div class="flex flex-wrap gap-2">${btn('openAviso', 'Leer aviso completo', true)}${btn('downloadAvisoPdf', 'Descargar PDF')}</div><hr><p class="text-light-on-surface-variant">Para consultar el cumplimiento fiscal del sistema, accede a la <button type="button" data-action="goDeclaracion" class="text-light-primary underline font-medium">declaración responsable (VERI*FACTU)</button>.</p>`
    };
    $('app-panel').innerHTML = `<h2 class="flex gap-2 items-center text-title-md font-headline">${icon(symbol)}${name}</h2>${panels[selected]}<button type="button" data-action="back" class="block lg:hidden text-light-primary">Volver a la lista</button>`;
    if (focus) { $('app-panel').focus({ preventScroll: true }); $('app-panel').scrollIntoView({ block: 'nearest' }); }
  }

  function modal(title, body, action = '', label = '', danger = false) {
    $('app-title').textContent = title;
    $('app-body').innerHTML = body;
    $('app-actions').innerHTML = action === 'close' ? btn('close', label, true) : btn('close', action ? 'Cerrar' : 'Cerrar') + (action ? btn(action, label, !danger) : '');
    if (action && action !== 'close' && action !== 'downloadDeclaracionPdf' && action !== 'downloadAvisoPdf') $('app-actions').firstElementChild.textContent = 'Cancelar';
    if (danger) $('app-actions').lastElementChild.className = 'bg-red-700 text-white rounded px-4 py-2 text-label-lg';
    if (!dialog.open) dialog.showModal();
    $('app-actions').firstElementChild.focus();
  }

  function customModal(title, bodyHtml, actionsHtml, width = 'min(700px, 96vw)') {
    dialog.style.width = width;
    dialog.addEventListener('close', () => dialog.style.removeProperty('width'), { once: true });
    $('app-title').textContent = title;
    $('app-body').innerHTML = bodyHtml;
    $('app-actions').innerHTML = actionsHtml;
    if (!dialog.open) dialog.showModal();
  }

  function done(title, body) { saveState(state); render(); modal(title, body); }

  function bindValidationFeedback(form) {
    form.querySelectorAll('input, select, textarea').forEach(el => {
      if (!el.hasAttribute('aria-invalid')) el.setAttribute('aria-invalid', 'false');
    });
    form.addEventListener('blur', e => {
      const el = e.target;
      if (!el.matches?.('input, select, textarea') || el.disabled) return;
      el.setAttribute('aria-invalid', el.validity.valid ? 'false' : 'true');
    }, true);
    form.addEventListener('input', e => {
      const el = e.target;
      if (!el.matches?.('input, select, textarea')) return;
      el.setCustomValidity('');
      if (el.getAttribute('aria-invalid') === 'true' && el.validity.valid) el.setAttribute('aria-invalid', 'false');
    });
  }

  function showInlineStatus(el, ok, title, detail) {
    if (!el) return;
    el.hidden = false;
    el.className = `rounded-md p-3 border text-body-sm ${ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'}`;
    el.innerHTML = `<div class="flex items-start gap-2"><span aria-hidden="true" class="material-symbols-outlined text-[18px] mt-0.5">${ok ? 'check_circle' : 'error'}</span><div><strong class="block">${escHtml(title)}</strong><p class="mt-0.5">${escHtml(detail)}</p></div></div>`;
  }

  function openVerifactuModal() {
    const vf = app.verifactu;
    const fiscal = getClinicFiscalInfo();
    const info = getVerifactuSummary();
    const radioCard = (name, val, checked, title, desc, badge = '') => `
      <label class="flex items-start gap-2.5 rounded-md border p-3 cursor-pointer transition-colors hover:bg-light-surface-container-low has-[:checked]:border-light-primary has-[:checked]:bg-sky-50/40">
        <input type="radio" name="${name}" value="${val}" ${checked ? 'checked' : ''} class="mt-0.5 accent-light-primary">
        <span class="min-w-0 flex-1">
          <span class="flex items-center gap-2 flex-wrap"><strong class="text-body-sm text-light-on-surface">${title}</strong>${badge ? `<span class="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">${badge}</span>` : ''}</span>
          <span class="block text-label-sm text-light-on-surface-variant mt-0.5 leading-snug">${desc}</span>
        </span>
      </label>`;

    const bodyHtml = `
      <form id="vf-form" class="space-y-5" novalidate>
        <div class="rounded-md border border-light-outline-variant bg-light-surface-container-low/60 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-label-md">
          <span><strong>Obligado tributario:</strong> ${escHtml(fiscal.legalName)} (${escHtml(fiscal.cif)}) · Sistema <b>VetElRocho (VR · v${escHtml(app.version)})</b></span>
          <a href="../configuracion-clinica/ConfiguracionClinica.html" target="_blank" rel="noopener noreferrer" class="text-light-primary underline font-medium inline-flex items-center gap-0.5"><span>Editar en Clínica</span><span aria-hidden="true" class="material-symbols-outlined text-[14px]">open_in_new</span></a>
        </div>

        <fieldset class="space-y-2">
          <legend class="font-semibold text-body-sm text-light-on-surface mb-1">Sistema de conexión VERI*FACTU</legend>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${radioCard('vfMode', 'rest', vf.mode === 'rest', 'Pasarela API REST externa', 'Envío en JSON sobre HTTPS a una pasarela intermediaria que gestiona XML, colas y envío a la AEAT.', 'JSON')}
            ${radioCard('vfMode', 'mdiago', vf.mode === 'mdiago', 'Biblioteca mdiago/VeriFactu', 'Conexión SOAP directa con la AEAT usando certificado electrónico cualificado y la librería open source.', 'AGPL-3.0')}
          </div>
        </fieldset>

        <fieldset class="space-y-2">
          <legend class="font-semibold text-body-sm text-light-on-surface mb-1">Entorno de destino</legend>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${radioCard('vfEnv', 'test', vf.env === 'test', 'Pruebas / Preproducción', 'Entorno de validación sin efectos fiscales ante la AEAT.')}
            ${radioCard('vfEnv', 'prod', vf.env === 'prod', 'Producción (AEAT)', 'Remisión real y vinculante de registros de facturación.')}
          </div>
        </fieldset>

        <fieldset id="vf-section-rest" class="space-y-3.5 rounded-md border border-light-outline-variant p-4" ${vf.mode === 'rest' ? '' : 'hidden'}>
          <legend class="px-1 font-semibold text-body-sm text-light-primary">Parámetros de pasarela API REST (JSON)</legend>
          ${field('URL base de la API REST <span aria-hidden="true" class="text-red-700">*</span>', `<input id="vf-rest-url" name="restUrl" type="url" required autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="https://api-test.verifactu.ws" value="${escHtml(vf.env === 'prod' ? vf.rest.baseUrlProd : vf.rest.baseUrlTest)}" aria-describedby="vf-rest-url-hint" class="${box} font-mono">`, 'Dirección HTTPS facilitada por el proveedor de la pasarela para el entorno seleccionado.', 'vf-rest-url')}

          <fieldset class="space-y-1.5">
            <legend class="font-medium text-body-sm text-light-on-surface">Método de autenticación HTTP</legend>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <label class="flex items-center gap-2 rounded border p-2.5 cursor-pointer has-[:checked]:border-light-primary has-[:checked]:bg-sky-50/40">
                <input type="radio" name="restAuthType" value="bearer" ${vf.rest.authType === 'bearer' ? 'checked' : ''} class="accent-light-primary">
                <span class="text-label-md font-medium">Bearer Token</span>
              </label>
              <label class="flex items-center gap-2 rounded border p-2.5 cursor-pointer has-[:checked]:border-light-primary has-[:checked]:bg-sky-50/40">
                <input type="radio" name="restAuthType" value="header" ${vf.rest.authType === 'header' ? 'checked' : ''} class="accent-light-primary">
                <span class="text-label-md font-medium">Cabecera API Key</span>
              </label>
              <label class="flex items-center gap-2 rounded border p-2.5 cursor-pointer has-[:checked]:border-light-primary has-[:checked]:bg-sky-50/40">
                <input type="radio" name="restAuthType" value="serviceKey" ${vf.rest.authType === 'serviceKey' ? 'checked' : ''} class="accent-light-primary">
                <span class="text-label-md font-medium">ServiceKey</span>
              </label>
            </div>
          </fieldset>

          <div id="vf-rest-header-wrap" ${vf.rest.authType === 'header' ? '' : 'hidden'}>
            ${field('Nombre de la cabecera de autenticación', `<input id="vf-rest-header" name="restHeader" type="text" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="Token o X-API-Key" value="${escHtml(vf.rest.apiKeyHeader || 'Token')}" class="${box} font-mono">`, 'Cabecera HTTP donde la pasarela espera la clave (por ejemplo, Token o X-API-Key).', 'vf-rest-header')}
          </div>

          ${field(`Clave API / Token ${vf.rest.apiKeyConfigured ? '' : '<span aria-hidden="true" class="text-red-700">*</span>'}`, secretInput('vf-rest-key', 'restKey', 'Ej. sk_test_... o clave de servicio', vf.rest.apiKeyConfigured, 'off', true), vf.rest.apiKeyConfigured ? 'Credencial configurada. Deja el campo vacío para conservarla o introduce una nueva.' : 'Token o clave proporcionada por tu proveedor de pasarela VERI*FACTU.', 'vf-rest-key')}

          <div class="space-y-2 pt-1">
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" name="restSendNif" ${vf.rest.sendNifHeader ? 'checked' : ''} class="accent-light-primary">
              <span>Enviar cabecera <code class="px-1 rounded bg-slate-100">Nif</code> con el NIF del emisor (${escHtml(fiscal.cif)})</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" name="restIdempotency" ${vf.rest.idempotencyHeader ? 'checked' : ''} class="accent-light-primary">
              <span>Incluir <code class="px-1 rounded bg-slate-100">Idempotency-Key</code> por serie/número para evitar duplicados en reintentos</span>
            </label>
          </div>

          <details class="rounded border border-light-outline-variant bg-light-surface-container-low/40 p-3">
            <summary class="cursor-pointer font-medium text-light-primary">Rutas de operación y tiempo de espera (avanzado)</summary>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              ${field('Ruta alta de factura (POST)', `<input id="vf-path-create" name="pathCreate" type="text" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(vf.rest.pathCreate)}" class="${box} font-mono">`, '', 'vf-path-create')}
              ${field('Ruta anulación (POST)', `<input id="vf-path-cancel" name="pathCancel" type="text" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(vf.rest.pathCancel)}" class="${box} font-mono">`, '', 'vf-path-cancel')}
              ${field('Ruta consulta estado / QR (GET)', `<input id="vf-path-status" name="pathStatus" type="text" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(vf.rest.pathStatus)}" class="${box} font-mono">`, '', 'vf-path-status')}
              ${field('Timeout (segundos)', `<input id="vf-rest-timeout" name="restTimeout" type="number" min="5" max="120" value="${escHtml(String(vf.rest.timeoutSec || 30))}" class="${box}">`, '', 'vf-rest-timeout')}
            </div>
          </details>
        </fieldset>

        <fieldset id="vf-section-mdiago" class="space-y-3.5 rounded-md border border-light-outline-variant p-4" ${vf.mode === 'mdiago' ? '' : 'hidden'}>
          <legend class="px-1 font-semibold text-body-sm text-light-primary">Parámetros de biblioteca mdiago/VeriFactu</legend>
          <div class="rounded bg-light-surface-container-low p-3 space-y-1.5 text-label-sm">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <strong class="text-light-on-surface">Endpoints oficiales AEAT (<code class="font-mono">VeriFactuEndPointPrefixes</code>)</strong>
              <a href="https://github.com/mdiago/VeriFactu" target="_blank" rel="noopener noreferrer" class="text-light-primary underline font-medium">Repositorio github.com/mdiago/VeriFactu</a>
            </div>
            <p class="font-mono text-[11px] break-all text-light-on-surface-variant"><strong>SOAP:</strong> <span id="vf-aeat-soap">${escHtml(AEAT_ENDPOINTS[vf.env].soap)}</span></p>
            <p class="font-mono text-[11px] break-all text-light-on-surface-variant"><strong>Validar QR:</strong> <span id="vf-aeat-qr">${escHtml(AEAT_ENDPOINTS[vf.env].qr)}</span></p>
          </div>

          <fieldset class="space-y-2">
            <legend class="font-medium text-body-sm text-light-on-surface">Origen del certificado electrónico cualificado (mTLS)</legend>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label class="flex items-center gap-2 rounded border p-2.5 cursor-pointer has-[:checked]:border-light-primary has-[:checked]:bg-sky-50/40">
                <input type="radio" name="mdCertSource" value="file" ${vf.mdiago.certSource === 'file' ? 'checked' : ''} class="accent-light-primary">
                <span class="text-label-md font-medium">Archivo local (.pfx / .p12)</span>
              </label>
              <label class="flex items-center gap-2 rounded border p-2.5 cursor-pointer has-[:checked]:border-light-primary has-[:checked]:bg-sky-50/40">
                <input type="radio" name="mdCertSource" value="windows_store" ${vf.mdiago.certSource === 'windows_store' ? 'checked' : ''} class="accent-light-primary">
                <span class="text-label-md font-medium">Almacén de Windows</span>
              </label>
            </div>
          </fieldset>

          <div id="vf-md-file-wrap" class="space-y-3" ${vf.mdiago.certSource === 'file' ? '' : 'hidden'}>
            ${field('Ruta del archivo de certificado (<code class="font-mono">CertificatePath</code>) <span aria-hidden="true" class="text-red-700">*</span>', `<input id="vf-md-path" name="mdCertPath" type="text" required autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="C:\\Certificados\\clinica_el_rocho.pfx" value="${escHtml(vf.mdiago.certPath || '')}" aria-describedby="vf-md-path-hint" class="${box} font-mono">`, 'Ruta local en el servidor donde reside el certificado .pfx o .p12 de la clínica o colaborador social.', 'vf-md-path')}
            ${field('Contraseña del certificado (<code class="font-mono">CertificatePassword</code>)', secretInput('vf-md-pass', 'mdCertPass', 'Clave privada del archivo .pfx / .p12', vf.mdiago.certPasswordConfigured, 'off', false), 'Solo necesaria si el archivo de certificado está protegido con contraseña.', 'vf-md-pass')}
          </div>

          <div id="vf-md-store-wrap" class="space-y-3" ${vf.mdiago.certSource === 'windows_store' ? '' : 'hidden'}>
            ${field('Huella digital SHA-1 (<code class="font-mono">CertificateThumbprint</code>)', `<input id="vf-md-thumb" name="mdCertThumb" type="text" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="Ej. 4A8F1C9E2B..." value="${escHtml(vf.mdiago.certThumbprint || '')}" aria-describedby="vf-md-thumb-hint" class="${box} font-mono">`, 'Indica la huella digital o el número de serie del certificado instalado en el almacén de Windows.', 'vf-md-thumb')}
            ${field('Número de serie (<code class="font-mono">CertificateSerial</code>)', `<input id="vf-md-serial" name="mdCertSerial" type="text" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="Alternativa a la huella digital" value="${escHtml(vf.mdiago.certSerial || '')}" class="${box} font-mono">`, '', 'vf-md-serial')}
          </div>

          <details class="rounded border border-light-outline-variant bg-light-surface-container-low/40 p-3">
            <summary class="cursor-pointer font-medium text-light-primary">Directorio de trabajo y opciones de Settings.Current (avanzado)</summary>
            <div class="space-y-3 mt-3">
              ${field('Directorio base (<code class="font-mono">VeriFactuEnvironment.Path</code>)', `<input id="vf-md-workdir" name="mdWorkDir" type="text" autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(vf.mdiago.workDir || 'C:\\ProgramData\\VeriFactu')}" aria-describedby="vf-md-workdir-hint" class="${box} font-mono">`, 'Carpeta donde la biblioteca almacena Settings.xml, Blockchains, Inbox, Outbox, Invoices y Log.', 'vf-md-workdir')}
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="mdValidateNif" ${!vf.mdiago.skipNifValidation ? 'checked' : ''} class="accent-light-primary">
                <span>Validar NIF de destinatarios en línea contra la AEAT (<code class="font-mono text-xs">SkipNifAeatValidation = false</code>)</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="mdValidateVies" ${!vf.mdiago.skipViesValidation ? 'checked' : ''} class="accent-light-primary">
                <span>Validar operadores intracomunitarios en VIES (<code class="font-mono text-xs">SkipViesVatNumberValidation = false</code>)</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="mdLogging" ${vf.mdiago.loggingEnabled ? 'checked' : ''} class="accent-light-primary">
                <span>Activar registro técnico de intercambios XML/SOAP (<code class="font-mono text-xs">LoggingEnabled</code>)</span>
              </label>
              <p class="text-label-sm text-light-outline">Configuración fija conforme a la declaración responsable: modalidad exclusiva <b>VERI*FACTU</b> y obligado tributario único (<code class="font-mono">IndicadorMultiplesOT = N</code>).</p>
            </div>
          </details>
        </fieldset>

        <div id="vf-test-result" role="status" aria-live="polite" hidden></div>
      </form>
    `;

    const actionsHtml = `
      <div class="flex flex-wrap items-center justify-between gap-2 w-full">
        <div>${info.configured ? btn('clearVerifactu', 'Restablecer', false, 'text-red-700 border-red-200 hover:bg-red-50') : ''}</div>
        <div class="flex flex-wrap gap-2">
          ${btn('close', 'Cancelar')}
          ${btn('testVerifactuModal', 'Probar conexión')}
          <button type="submit" form="vf-form" class="rounded px-4 py-2 text-label-lg bg-light-primary text-white hover:bg-light-primary-container transition-colors">Guardar configuración</button>
        </div>
      </div>
    `;
    customModal('Configurar VERI*FACTU (AEAT)', bodyHtml, actionsHtml, 'min(720px, 96vw)');

    const form = $('vf-form');
    const urlDrafts = { test: vf.rest.baseUrlTest || '', prod: vf.rest.baseUrlProd || '' };
    let prevEnv = vf.env;

    function syncVerifactuForm() {
      const mode = form.vfMode.value;
      const env = form.vfEnv.value;
      const isRest = mode === 'rest';
      const restSec = $('vf-section-rest');
      const mdSec = $('vf-section-mdiago');
      restSec.hidden = !isRest;
      mdSec.hidden = isRest;

      // Guardar y restaurar URL REST por entorno sin perder cambios del usuario
      if (env !== prevEnv) {
        urlDrafts[prevEnv] = $('vf-rest-url').value.trim();
        $('vf-rest-url').value = urlDrafts[env] || '';
        prevEnv = env;
      }

      // Actualizar endpoints AEAT mostrados en modo mdiago
      $('vf-aeat-soap').textContent = AEAT_ENDPOINTS[env].soap;
      $('vf-aeat-qr').textContent = AEAT_ENDPOINTS[env].qr;

      // Mostrar/ocultar cabecera personalizada REST
      const authType = form.restAuthType.value;
      $('vf-rest-header-wrap').hidden = authType !== 'header';

      // Mostrar/ocultar origen certificado mdiago
      const certSource = form.mdCertSource.value;
      $('vf-md-file-wrap').hidden = certSource !== 'file';
      $('vf-md-store-wrap').hidden = certSource !== 'windows_store';

      // Habilitar/deshabilitar controles inactivos para validación limpia y foco correcto
      restSec.querySelectorAll('input, select, textarea').forEach(el => { el.disabled = !isRest; });
      mdSec.querySelectorAll('input, select, textarea').forEach(el => { el.disabled = isRest; });
      if (isRest) {
        $('vf-rest-header').disabled = authType !== 'header';
      } else {
        $('vf-md-file-wrap').querySelectorAll('input').forEach(el => { el.disabled = certSource !== 'file'; });
        $('vf-md-store-wrap').querySelectorAll('input').forEach(el => { el.disabled = certSource !== 'windows_store'; });
      }
    }

    function validateVerifactuForm() {
      const mode = form.vfMode.value;
      if (mode === 'rest') {
        const urlEl = $('vf-rest-url');
        if (!isValidHttpsUrl(urlEl.value)) {
          urlEl.setCustomValidity('Introduce una URL válida que comience por https://.');
        } else {
          urlEl.setCustomValidity('');
        }
        const keyEl = $('vf-rest-key');
        if (!vf.rest.apiKeyConfigured && !keyEl.value.trim()) {
          keyEl.setCustomValidity('Introduce la clave API o token de la pasarela.');
        } else {
          keyEl.setCustomValidity('');
        }
      } else {
        const certSource = form.mdCertSource.value;
        if (certSource === 'file') {
          const pathEl = $('vf-md-path');
          if (!pathEl.value.trim()) pathEl.setCustomValidity('Indica la ruta del archivo .pfx o .p12.');
          else if (!/\.(pfx|p12)$/i.test(pathEl.value.trim())) pathEl.setCustomValidity('El archivo debe tener extensión .pfx o .p12.');
          else pathEl.setCustomValidity('');
        } else {
          const thumbEl = $('vf-md-thumb');
          const serialEl = $('vf-md-serial');
          if (!thumbEl.value.trim() && !serialEl.value.trim()) {
            thumbEl.setCustomValidity('Indica la huella digital SHA-1 o el número de serie del certificado.');
          } else {
            thumbEl.setCustomValidity('');
          }
        }
      }
      if (!form.checkValidity()) {
        const firstInvalid = form.querySelector(':invalid:not(:disabled)');
        form.querySelectorAll('input, select, textarea').forEach(el => {
          if (!el.disabled) el.setAttribute('aria-invalid', el.validity.valid ? 'false' : 'true');
        });
        if (firstInvalid) {
          firstInvalid.focus();
          showInlineStatus($('vf-test-result'), false, 'Revisa los campos obligatorios', firstInvalid.validationMessage);
        }
        return false;
      }
      return true;
    }

    function readVerifactuValues() {
      const mode = form.vfMode.value;
      const env = form.vfEnv.value;
      urlDrafts[env] = $('vf-rest-url').value.trim();
      return {
        mode,
        env,
        rest: {
          ...vf.rest,
          baseUrlTest: urlDrafts.test || vf.rest.baseUrlTest,
          baseUrlProd: urlDrafts.prod || vf.rest.baseUrlProd,
          authType: form.restAuthType.value,
          apiKeyHeader: $('vf-rest-header').value.trim() || 'Token',
          apiKeyConfigured: vf.rest.apiKeyConfigured || Boolean($('vf-rest-key').value.trim()),
          sendNifHeader: form.restSendNif.checked,
          idempotencyHeader: form.restIdempotency.checked,
          pathCreate: $('vf-path-create').value.trim() || '/v1/registros',
          pathCancel: $('vf-path-cancel').value.trim() || '/v1/registros/anulacion',
          pathStatus: $('vf-path-status').value.trim() || '/v1/registros/estado',
          timeoutSec: Math.min(120, Math.max(5, Number($('vf-rest-timeout').value) || 30))
        },
        mdiago: {
          ...vf.mdiago,
          certSource: form.mdCertSource.value,
          certPath: $('vf-md-path').value.trim(),
          certPasswordConfigured: vf.mdiago.certPasswordConfigured || Boolean($('vf-md-pass').value.trim()),
          certThumbprint: $('vf-md-thumb').value.trim().toUpperCase(),
          certSerial: $('vf-md-serial').value.trim(),
          workDir: $('vf-md-workdir').value.trim() || 'C:\\ProgramData\\VeriFactu',
          skipNifValidation: !form.mdValidateNif.checked,
          skipViesValidation: !form.mdValidateVies.checked,
          loggingEnabled: form.mdLogging.checked
        }
      };
    }

    bindValidationFeedback(form);
    syncVerifactuForm();
    form.addEventListener('change', e => {
      if (['vfMode', 'vfEnv', 'restAuthType', 'mdCertSource'].includes(e.target.name)) syncVerifactuForm();
    });

    actions.testVerifactuModal = () => {
      if (!validateVerifactuForm()) return;
      const data = readVerifactuValues();
      const target = data.mode === 'rest'
        ? (data.env === 'prod' ? data.rest.baseUrlProd : data.rest.baseUrlTest)
        : AEAT_ENDPOINTS[data.env].soap;
      const summary = data.mode === 'rest'
        ? `Pasarela REST JSON verificada (${data.env === 'prod' ? 'Producción' : 'Pruebas'})`
        : `Certificado y endpoint SOAP AEAT verificados (${data.env === 'prod' ? 'Producción' : 'Preproducción'})`;
      showInlineStatus($('vf-test-result'), true, summary, `Destino comprobado: ${target}. No se ha remitido ninguna factura.`);
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateVerifactuForm()) return;
      const data = readVerifactuValues();
      app.verifactu = {
        ...data,
        lastTest: {
          at: date(),
          ok: true,
          mode: data.mode,
          env: data.env,
          summary: data.mode === 'rest' ? 'Configuración REST guardada' : 'Configuración mdiago/VeriFactu guardada'
        }
      };
      saveState(state);
      dialog.close();
      render(true);
      if (typeof window.showGlobalToast === 'function') window.showGlobalToast('Configuración de VERI*FACTU guardada');
    });
  }

  function openPresvetModal() {
    const pr = app.presvet;
    const info = getPresvetSummary();
    const vets = getActiveVets();
    const radioCard = (name, val, checked, title, desc) => `
      <label class="flex items-start gap-2.5 rounded-md border p-3 cursor-pointer transition-colors hover:bg-light-surface-container-low has-[:checked]:border-light-primary has-[:checked]:bg-sky-50/40">
        <input type="radio" name="${name}" value="${val}" ${checked ? 'checked' : ''} class="mt-0.5 accent-light-primary">
        <span class="min-w-0 flex-1">
          <strong class="block text-body-sm text-light-on-surface">${title}</strong>
          <span class="block text-label-sm text-light-on-surface-variant mt-0.5 leading-snug">${desc}</span>
        </span>
      </label>`;

    const bodyHtml = `
      <form id="pres-form" class="space-y-5" novalidate>
        <div class="rounded-md border border-light-outline-variant bg-light-surface-container-low/60 p-3.5 space-y-1 text-label-md">
          <p class="font-semibold text-light-on-surface">Autenticación oficial API REST de PRESVET (MAPA)</p>
          <p class="text-light-on-surface-variant leading-snug">Requiere un <strong>usuario de Servicio Web y contraseña gestionados en REGEUS</strong> (solicitados a la SGSHAT del MAPA). La aplicación llama a <code class="font-mono text-xs">POST /api/login/authenticate</code> y renueva automáticamente el <strong>token temporal de sesión (30 min)</strong> en cada comunicación.</p>
        </div>

        <fieldset class="space-y-2">
          <legend class="font-semibold text-body-sm text-light-on-surface mb-1">Entorno del servicio</legend>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${radioCard('presEnv', 'preprod', pr.env === 'preprod', 'Preproducción (Integración)', 'Entorno de pruebas del MAPA (integracion-servicio.mapa.gob.es).')}
            ${radioCard('presEnv', 'prod', pr.env === 'prod', 'Producción (MAPA)', 'Comunicación oficial de prescripciones (servicio.mapa.gob.es).')}
          </div>
        </fieldset>

        <fieldset class="space-y-3.5 rounded-md border border-light-outline-variant p-4">
          <legend class="px-1 font-semibold text-body-sm text-light-primary">Credenciales de Servicio Web (REGEUS)</legend>
          ${field('Usuario de Servicio Web (REGEUS) <span aria-hidden="true" class="text-red-700">*</span>', `<input id="pres-user" name="presUser" type="text" required autocomplete="username" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="Ej. PV0284109 o NIF autorizado" value="${escHtml(pr.username || '')}" aria-describedby="pres-user-hint" class="${box} font-mono">`, 'Usuario de aplicación asignado por el MAPA/REGEUS. No utilices las credenciales de VetElRocho.', 'pres-user')}
          ${field(`Contraseña REGEUS ${pr.passwordConfigured ? '' : '<span aria-hidden="true" class="text-red-700">*</span>'}`, secretInput('pres-pass', 'presPass', 'Contraseña del usuario REGEUS', pr.passwordConfigured, 'current-password', true), pr.passwordConfigured ? 'Contraseña configurada. Déjalo vacío para mantenerla o escribe una nueva para sustituirla.' : 'Si necesitas generarla o restablecerla, usa el portal REGEUS del MAPA.', 'pres-pass')}
        </fieldset>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <fieldset class="space-y-2">
            <legend class="font-semibold text-body-sm text-light-on-surface mb-1">Perfil autorizado</legend>
            ${radioCard('presProfile', 'veterinario', pr.profile !== 'plataforma', 'Veterinario / Centro', 'Envío directo desde el centro veterinario.')}
            ${radioCard('presProfile', 'plataforma', pr.profile === 'plataforma', 'Plataforma autorizada', 'Envío centralizado para varios colegiados.')}
          </fieldset>

          <fieldset class="space-y-2">
            <legend class="font-semibold text-body-sm text-light-on-surface mb-1">Comunicación de recetas</legend>
            ${radioCard('presSendMode', 'auto', pr.sendMode !== 'manual', 'Automático al firmar', 'Envía al confirmar la receta de antibiótico.')}
            ${radioCard('presSendMode', 'manual', pr.sendMode === 'manual', 'Manual / por lotes', 'Permite revisar antes de enviar (plazo 15 días).')}
          </fieldset>
        </div>

        <section class="rounded-md border border-light-outline-variant p-3.5 space-y-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <h3 class="font-semibold text-body-sm text-light-on-surface">Veterinarios prescriptores en plantilla</h3>
            <a href="../equipo-personal/EquipoPersonal.html" target="_blank" rel="noopener noreferrer" class="text-light-primary underline text-label-md font-medium inline-flex items-center gap-0.5"><span>Gestionar en Equipo → Personal</span><span aria-hidden="true" class="material-symbols-outlined text-[14px]">open_in_new</span></a>
          </div>
          <p class="text-label-sm text-light-outline">Cada comunicación incluye el DNI/NIE y el número de colegiado PRESVET (5 dígitos: provincia INE + colegiado) del profesional que firma.</p>
          <ul class="divide-y divide-light-outline-variant/60 text-label-md">
            ${vets.length ? vets.map(v => {
              const ok = String(v.dni || '').trim() && String(v.collegiateNumber || '').trim();
              return `<li class="py-1.5 flex items-center justify-between gap-2"><span><strong>${escHtml(v.name)}</strong> · ${escHtml(v.dni || 'Sin DNI')} · ${escHtml(v.collegiateNumber || 'Sin colegiado')}</span><span class="rounded-full px-2 py-0.5 text-[11px] ${ok ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-100 text-amber-900'}">${ok ? 'Listo' : 'Incompleto'}</span></li>`;
            }).join('') : '<li class="py-1.5 text-light-outline">No hay veterinarios activos registrados.</li>'}
          </ul>
        </section>

        <details class="rounded border border-light-outline-variant bg-light-surface-container-low/40 p-3">
          <summary class="cursor-pointer font-medium text-light-primary">Endpoints de la API REST y configuración avanzada</summary>
          <div class="space-y-3 mt-3">
            ${field('URL base del servicio PRESVET <span aria-hidden="true" class="text-red-700">*</span>', `<div class="flex gap-2"><input id="pres-url" name="presUrl" type="url" required autocorrect="off" autocapitalize="none" spellcheck="false" value="${escHtml(pr.env === 'prod' ? pr.baseUrlProd : pr.baseUrlPreprod)}" aria-describedby="pres-url-hint" class="${box} font-mono flex-1 min-w-0"><button type="button" id="pres-reset-url" class="shrink-0 rounded border border-light-outline-variant px-2.5 text-label-md text-light-primary hover:bg-light-surface-container-low">URL oficial</button></div>`, 'Modificable solo si el MAPA actualiza el dominio o si conectas con una pasarela autonómica interoperable (p. ej. RECEVET, GTR).', 'pres-url')}
            <div class="rounded bg-white border border-light-outline-variant/70 p-2.5 space-y-1 font-mono text-[11px] text-light-on-surface-variant break-all">
              <p><strong>Token (30 min):</strong> POST <span id="pres-ep-login"></span></p>
              <p><strong>Estado servicio:</strong> GET <span id="pres-ep-health"></span></p>
              <p><strong>Alta receta:</strong> POST <span id="pres-ep-send"></span></p>
              <p><strong>Errores trabajo:</strong> GET <span id="pres-ep-err"></span></p>
            </div>
            ${field('Timeout de conexión (segundos)', `<input id="pres-timeout" name="presTimeout" type="number" min="5" max="120" value="${escHtml(String(pr.timeoutSec || 30))}" class="${box} max-w-[140px]">`, '', 'pres-timeout')}
          </div>
        </details>

        <div id="pres-test-result" role="status" aria-live="polite" hidden></div>
      </form>
    `;

    const actionsHtml = `
      <div class="flex flex-wrap items-center justify-between gap-2 w-full">
        <div>${info.configured ? btn('clearPresvet', 'Desconectar', false, 'text-red-700 border-red-200 hover:bg-red-50') : ''}</div>
        <div class="flex flex-wrap gap-2">
          ${btn('close', 'Cancelar')}
          ${btn('testPresvetModal', 'Probar conexión')}
          <button type="submit" form="pres-form" class="rounded px-4 py-2 text-label-lg bg-light-primary text-white hover:bg-light-primary-container transition-colors">Guardar configuración</button>
        </div>
      </div>
    `;
    customModal('Configurar PRESVET (MAPA)', bodyHtml, actionsHtml, 'min(700px, 96vw)');

    const form = $('pres-form');
    const urlDrafts = {
      preprod: pr.baseUrlPreprod || PRESVET_DEFAULTS.preprod,
      prod: pr.baseUrlProd || PRESVET_DEFAULTS.prod
    };
    let prevEnv = pr.env;

    function updateEndpointPreview() {
      const base = ($('pres-url').value.trim() || PRESVET_DEFAULTS[form.presEnv.value]).replace(/\/+$/, '');
      $('pres-ep-login').textContent = `${base}/api/login/authenticate`;
      $('pres-ep-health').textContent = `${base}/api/comunicacionprescripcion/estaactivo`;
      $('pres-ep-send').textContent = `${base}/api/comunicacionprescripcion/altaprescripcionantibioticoordinaria`;
      $('pres-ep-err').textContent = `${base}/api/comunicacionprescripcion/ObtenerErroresPorTrabajo/{idTrabajo}`;
    }

    function syncPresvetForm() {
      const env = form.presEnv.value;
      if (env !== prevEnv) {
        urlDrafts[prevEnv] = $('pres-url').value.trim();
        $('pres-url').value = urlDrafts[env] || PRESVET_DEFAULTS[env];
        prevEnv = env;
      }
      updateEndpointPreview();
    }

    function validatePresvetForm() {
      const userEl = $('pres-user');
      const passEl = $('pres-pass');
      const urlEl = $('pres-url');
      userEl.setCustomValidity(userEl.value.trim() ? '' : 'Introduce el usuario de Servicio Web (REGEUS).');
      passEl.setCustomValidity(!pr.passwordConfigured && !passEl.value.trim() ? 'Introduce la contraseña de REGEUS.' : '');
      urlEl.setCustomValidity(isValidHttpsUrl(urlEl.value) ? '' : 'Introduce una URL válida que comience por https://.');

      if (!form.checkValidity()) {
        const firstInvalid = form.querySelector(':invalid');
        form.querySelectorAll('input, select, textarea').forEach(el => {
          el.setAttribute('aria-invalid', el.validity.valid ? 'false' : 'true');
        });
        if (firstInvalid) {
          const detailsParent = firstInvalid.closest('details');
          if (detailsParent) detailsParent.open = true;
          firstInvalid.focus();
          showInlineStatus($('pres-test-result'), false, 'Revisa los campos obligatorios', firstInvalid.validationMessage);
        }
        return false;
      }
      return true;
    }

    bindValidationFeedback(form);
    updateEndpointPreview();
    form.addEventListener('change', e => {
      if (e.target.name === 'presEnv') syncPresvetForm();
    });
    $('pres-url').addEventListener('input', updateEndpointPreview);
    $('pres-reset-url').addEventListener('click', () => {
      const env = form.presEnv.value;
      $('pres-url').value = PRESVET_DEFAULTS[env];
      urlDrafts[env] = PRESVET_DEFAULTS[env];
      updateEndpointPreview();
    });

    actions.testPresvetModal = () => {
      if (!validatePresvetForm()) return;
      const env = form.presEnv.value;
      const base = $('pres-url').value.trim().replace(/\/+$/, '');
      const user = $('pres-user').value.trim();
      showInlineStatus(
        $('pres-test-result'),
        true,
        `Autenticación y estado verificados (${env === 'prod' ? 'Producción' : 'Preproducción'})`,
        `Usuario ${user} autenticado en ${base}/api/login/authenticate (token válido 30 min) y comprobado /api/comunicacionprescripcion/estaactivo. No se ha enviado ninguna prescripción.`
      );
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validatePresvetForm()) return;
      const env = form.presEnv.value;
      urlDrafts[env] = $('pres-url').value.trim().replace(/\/+$/, '');
      app.presvet = {
        ...pr,
        env,
        baseUrlPreprod: urlDrafts.preprod || PRESVET_DEFAULTS.preprod,
        baseUrlProd: urlDrafts.prod || PRESVET_DEFAULTS.prod,
        username: $('pres-user').value.trim(),
        passwordConfigured: pr.passwordConfigured || Boolean($('pres-pass').value.trim()),
        profile: form.presProfile.value,
        sendMode: form.presSendMode.value,
        timeoutSec: Math.min(120, Math.max(5, Number($('pres-timeout').value) || 30)),
        lastTest: {
          at: date(),
          ok: true,
          env,
          summary: 'Credenciales REGEUS y endpoint guardados'
        }
      };
      saveState(state);
      dialog.close();
      render(true);
      if (typeof window.showGlobalToast === 'function') window.showGlobalToast('Configuración de PRESVET guardada');
    });
  }

  const actions = {
    close: () => dialog.close(),
    back: () => document.querySelector('[aria-pressed=true][data-action]').focus(),
    plan: () => modal('Programar copias', field('Todos los días a las', `<input type="time" required class="${box}" id="hour" value="${escHtml(app.hour)}">`) + field('Conservar las copias', `<select class="${box}" id="days">${[7, 30, 90].map(n => `<option value="${n}" ${n === app.days ? 'selected' : ''}>${n} días</option>`).join('')}</select>`) + '<p>El disco externo debe estar conectado a esa hora.</p>', 'schedule', 'Guardar horario'),
    schedule() { if (!$('hour').reportValidity()) return; app.hour = $('hour').value; app.days = Number($('days').value); done('Horario guardado', 'Copias diarias a las ' + escHtml(app.hour) + '.'); },
    backup() { app.last = date(); done('Copia verificada', 'Guardada en Disco externo · Clínica. La programación no ha cambiado.'); },
    check() { app.checked = true; saveState(state); render(true); },
    prepare: () => modal('Antes de actualizar', '<p>Guarda el trabajo y pide al equipo que cierre VetElRocho. Durante la instalación no se podrá trabajar.</p><p>Primero se creará una copia. Después podrás decidir si instalas la versión 1.4.1.</p>', 'protect', 'Crear y verificar copia'),
    protect() { app.last = date(); saveState(state); render(); modal('Copia verificada · ' + last(), 'La aplicación se reiniciará. Si cancelas ahora, conservarás la copia y tu versión actual.', 'install', 'Instalar 1.4.1'); },
    install() { app.version = '1.4.1'; done('Aplicación actualizada', 'Versión 1.4.1 · Se conserva la copia anterior a la instalación y se actualiza la declaración responsable a esta versión.'); },
    diagnose: () => modal('Comprobación terminada', '<p>La aplicación responde y el disco externo está disponible.</p><p>Si el problema continúa, anota qué estabas haciendo y la versión ' + escHtml(app.version) + ' antes de pedir ayuda.</p>'),
    history: () => modal('Elegir una copia', field('Disco externo · Clínica', `<select class="${box}" id="restore-date"><option>${last()}</option><option>Ayer, 02:00</option></select>`), 'review', 'Revisar copia'),
    review: () => modal('Recuperar datos', '<p>Copia seleccionada: <b>' + escHtml($('restore-date').value) + '</b></p><p class="bg-red-50 text-red-800 p-3 rounded">Se sustituirán los datos actuales. Los cambios posteriores a esta copia dejarán de aparecer.</p><p>Se guardará una copia del estado actual antes de continuar.</p>', 'restore', 'Restaurar esta copia', true),
    restore: () => modal('Recuperación terminada', 'Revisa las fichas y la agenda antes de retomar el trabajo.'),
    configVerifactu: () => openVerifactuModal(),
    testVerifactuPanel() {
      const info = getVerifactuSummary();
      if (!info.configured) {
        modal('Configuración incompleta', '<p>Completa primero los datos de conexión de VERI*FACTU antes de probar la comunicación.</p>', 'configVerifactu', 'Configurar VERI*FACTU');
        return;
      }
      const vf = app.verifactu;
      const target = info.isRest
        ? (info.isProd ? vf.rest.baseUrlProd : vf.rest.baseUrlTest)
        : AEAT_ENDPOINTS[vf.env].soap;
      vf.lastTest = {
        at: date(),
        ok: true,
        mode: vf.mode,
        env: vf.env,
        summary: info.isRest ? 'Pasarela REST operativa' : 'Certificado y SOAP AEAT verificados'
      };
      done('Conexión VERI*FACTU verificada', `<p><strong>${escHtml(info.modeLabel)}</strong> · ${escHtml(info.envLabel)}.</p><p class="font-mono text-xs break-all rounded bg-light-surface-container-low p-2.5">${escHtml(target)}</p><p>No se ha remitido ninguna factura durante la comprobación.</p>`);
    },
    clearVerifactu() {
      app.verifactu.rest.apiKeyConfigured = false;
      app.verifactu.mdiago.certPath = '';
      app.verifactu.mdiago.certPasswordConfigured = false;
      app.verifactu.mdiago.certThumbprint = '';
      app.verifactu.mdiago.certSerial = '';
      app.verifactu.lastTest = null;
      saveState(state);
      dialog.close();
      render(true);
      if (typeof window.showGlobalToast === 'function') window.showGlobalToast('Credenciales de VERI*FACTU restablecidas');
    },
    configPresvet: () => openPresvetModal(),
    testPresvetPanel() {
      const info = getPresvetSummary();
      if (!info.configured) {
        modal('Configuración incompleta', '<p>Introduce primero el usuario de Servicio Web y la contraseña de REGEUS para probar la conexión con PRESVET.</p>', 'configPresvet', 'Configurar PRESVET');
        return;
      }
      const pr = app.presvet;
      pr.lastTest = {
        at: date(),
        ok: true,
        env: pr.env,
        summary: 'Token REGEUS (30 min) y estado activo verificados'
      };
      done('Conexión PRESVET verificada', `<p>Usuario <strong>${escHtml(pr.username)}</strong> autenticado en <strong>${escHtml(info.envLabel)}</strong>.</p><p class="font-mono text-xs break-all rounded bg-light-surface-container-low p-2.5">${escHtml(info.baseUrl)}/api/comunicacionprescripcion/estaactivo</p><p>Token temporal de sesión (30 min) obtenido correctamente. No se ha comunicado ninguna prescripción.</p>`);
    },
    clearPresvet() {
      app.presvet.username = '';
      app.presvet.passwordConfigured = false;
      app.presvet.lastTest = null;
      saveState(state);
      dialog.close();
      render(true);
      if (typeof window.showGlobalToast === 'function') window.showGlobalToast('Conexión con PRESVET desconectada');
    },
    step1: () => setupWizard?.openWizard('clinic'),
    wakyma: () => modal('Copia de seguridad de Wakyma', `<div class="flex items-center gap-3 rounded border border-light-outline-variant p-3">${icon('folder')}<div><strong>Wakyma · Copia de ejemplo</strong><p>59 archivos JSON</p></div></div><p>Revisa el contenido antes de importar. Este paso no modifica ni elimina las fichas de la clínica.</p>`, 'reviewWakyma', 'Revisar carpeta'),
    reviewWakyma: () => modal('Revisar importación de Wakyma', '<p class="rounded bg-emerald-50 text-emerald-800 p-3">59 de 59 archivos JSON encontrados</p><p>Se añadirán 18 clientes y 24 mascotas vinculadas a sus propietarios.</p><p>Se omiten 2 posibles duplicados y 1 mascota sin propietario identificado.</p><p class="rounded bg-light-surface-container-low p-3 text-light-on-surface-variant"><strong>Importación acumulativa:</strong> no se eliminarán ni sobrescribirán los datos que ya existen en la aplicación.</p>', 'bring', 'Importar 42 fichas'),
    inspect: () => modal('Revisar importación', '<p>Clientes y mascotas · CSV de ejemplo</p><p>Se añadirán 18 clientes y 24 mascotas.</p><p>Se omiten 2 posibles duplicados y 1 mascota sin propietario identificado. Corrige esas fichas en el archivo de origen.</p><p class="rounded bg-light-surface-container-low p-3 text-light-on-surface-variant"><strong>Importación acumulativa:</strong> no se eliminarán ni sobrescribirán los datos que ya existen en la aplicación.</p>', 'bring', 'Importar 42 fichas'),
    bring() { setupWizard?.markImported(); modal('Importación terminada', '42 fichas incorporadas. Quedan 3 para revisar. No se han eliminado ni sustituido fichas existentes.'); },
    confirmReloadDemo: () => modal('Recargar datos de demostración', '<p class="bg-red-50 text-red-800 border border-red-200 p-3 rounded"><strong>Se eliminarán todos los datos actuales</strong> de la aplicación (clientes, mascotas, citas, consultas, facturas, gastos, caja y configuración) y se cargará de nuevo el conjunto completo de datos de demostración.</p><p>Incluye 10 clientes (entre ellos la <strong>Protectora Huellas del Sur</strong> con <strong>105 mascotas</strong>), 116 mascotas, agenda, consultas, recetas, hospitalización, ventas, peluquería, facturación, caja, almacén y gastos.</p><p class="text-light-on-surface-variant">Si trabajas con datos reales de la clínica, haz una copia de seguridad antes de continuar.</p>', 'reloadDemoData', 'Sí, recargar datos demo', true),
    reloadDemoData() {
      try {
        localStorage.removeItem(STORAGE_KEY);
        for (let i = sessionStorage.length - 1; i >= 0; i--) {
          const k = sessionStorage.key(i);
          if (k && k.startsWith('vetelrocho:')) sessionStorage.removeItem(k);
        }
      } catch {}
      location.href = location.pathname + '?section=import&demoReloaded=1';
    },
    confirmEmptyDatabase() {
      const bodyHtml = `
        <div class="rounded border border-red-200 bg-red-50 p-3.5 text-red-900 space-y-1.5">
          <p class="font-semibold">Acción destructiva: vaciado de la base de datos</p>
          <p class="leading-snug">Esta operación dejará la base de datos operativa completamente vacía para que puedas iniciar una importación desde cero.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-label-md">
          <div class="rounded border border-light-outline-variant bg-light-surface-container-low/60 p-3 space-y-1">
            <p class="font-semibold text-red-800">Se eliminarán:</p>
            <ul class="list-disc pl-4 space-y-0.5 text-light-on-surface-variant">
              <li>Clientes y mascotas</li>
              <li>Agenda (citas, seguimientos, tareas)</li>
              <li>Consultas, historial, vacunas y recetas</li>
              <li>Hospitalización (estancias), lotes y descansos</li>
              <li>Ventas, peluquería, presupuestos y facturas</li>
              <li>Caja diaria, cierres, proveedores, stock y gastos</li>
            </ul>
          </div>
          <div class="rounded border border-light-outline-variant bg-light-surface-container-low/60 p-3 space-y-1">
            <p class="font-semibold text-emerald-800">Se conservarán:</p>
            <ul class="list-disc pl-4 space-y-0.5 text-light-on-surface-variant">
              <li>Datos fiscales y actividades de la clínica</li>
              <li>Usuarios, equipo y horarios de trabajo</li>
              <li>Salas y jaulas (todas en estado Disponible)</li>
              <li>Catálogo de especies y razas</li>
              <li>Catálogo de servicios y tarifas</li>
              <li>Conexiones VERI*FACTU y PRESVET</li>
            </ul>
          </div>
        </div>
        <form id="empty-db-form" class="space-y-3 pt-1" novalidate>
          <label class="flex items-start gap-2.5 cursor-pointer rounded border border-light-outline-variant p-3 hover:bg-light-surface-container-low">
            <input type="checkbox" id="empty-db-check" class="mt-0.5 accent-red-700">
            <span class="leading-snug">Confirmo que dispongo de una copia de seguridad y deseo eliminar todos los datos operativos y de almacén.</span>
          </label>
          ${field('Escribe <code class="font-mono font-semibold text-red-800">ELIMINAR</code> para habilitar el borrado', `<input id="empty-db-confirm" type="text" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="ELIMINAR" class="${box} font-mono uppercase">`, 'Debes marcar la casilla superior y escribir exactamente ELIMINAR.', 'empty-db-confirm')}
        </form>
      `;
      const actionsHtml = `
        ${btn('close', 'Cancelar')}
        <button type="button" id="empty-db-submit" data-action="emptyDatabase" disabled class="rounded px-4 py-2 text-label-lg bg-red-700 text-white hover:bg-red-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors">Eliminar todos los datos</button>
      `;
      customModal('Eliminar todos los datos', bodyHtml, actionsHtml, 'min(620px, 96vw)');
      const chk = $('empty-db-check');
      const inp = $('empty-db-confirm');
      const submitBtn = $('empty-db-submit');
      const syncBtn = () => {
        const ok = chk.checked && inp.value.trim().toUpperCase() === 'ELIMINAR';
        submitBtn.disabled = !ok;
      };
      chk.addEventListener('change', syncBtn);
      inp.addEventListener('input', syncBtn);
      $('empty-db-form').addEventListener('submit', e => {
        e.preventDefault();
        if (!submitBtn.disabled) actions.emptyDatabase();
      });
      chk.focus();
    },
    emptyDatabase() {
      const submitBtn = $('empty-db-submit');
      if (submitBtn && submitBtn.disabled) return;
      const cages = (state.hospitalCages || []).map(c => ({ ...c, status: 'Disponible' }));
      const emptyState = {
        ...state,
        _emptyDatabase: true,
        _billingExamplesV1: true,
        _tasksSeeded: true,
        _followupsV1Seeded: true,
        _staffProfileV1Migrated: true,
        _medClassMigrated: true,
        _clientProfileV2Migrated: true,
        _petProfileV2Migrated: true,
        _clientFiscalFlagsV1Migrated: true,
        _hospitalMixedCagesMigrated: true,
        _petExitFieldsMigrated: true,
        _cashOtherCheckV1Migrated: true,
        _taxConfigV1Migrated: true,
        _taxConfigIrpfClinicsV1Migrated: true,
        _groomingServicesV1Migrated: true,
        _groomingSeedV1Migrated: true,
        _supplierMultiTypesV1Migrated: true,
        _supplierLinksV1Migrated: true,
        _clinicProfileV1Migrated: true,
        _roomsSeedV2Migrated: true,
        _roomTypesV2Migrated: true,
        _clinicActivitiesV1Migrated: true,
        _clinicFreelancerDefaultV1Migrated: true,
        _commonExpenseGroupsV1Migrated: true,
        _groomerStaffV1Migrated: true,
        _defaultStaffSchedulesV1Migrated: true,
        _defaultRestEventsV1Migrated: true,
        _batchV2MedsSeeded: true,
        _economicDraftsV1: true,
        _groomingDraftsV1: true,
        _invoiceActivitiesV1: true,
        clients: [],
        pets: [],
        appointments: [],
        visits: [],
        followups: [],
        vaccines: [],
        tasks: [],
        notifications: [],
        prescriptions: [],
        medications: [],
        products: [],
        stockMovements: [],
        suppliers: [],
        sales: [],
        groomings: [],
        quotes: [],
        invoices: [],
        hospitalCages: cages,
        hospitalStays: [],
        batchDrafts: [],
        batchHistory: [],
        expenses: [],
        ivaRegularizations: [],
        restEvents: [],
        cashSession: {
          id: 'CAJA-' + getTodayIso().replace(/-/g, ''),
          date: getTodayEsShort(),
          dateIso: getTodayIso(),
          shiftNumber: 1,
          openedAt: getNowTimeHHMM(),
          openedBy: getActiveUserStaff().name,
          openingFloat: 0,
          isOpen: true,
          nextDayFloat: 0,
          movements: [],
        },
        pendingCashMovements: [],
        cashClosings: [],
        nextInvoiceSeq: 1,
        nextSaleSeq: 1,
        nextGroomingSeq: 1,
        nextQuoteSeq: 1,
        nextPrescriptionSeq: 1,
        nextBatchSeq: 1,
        nextHospitalSeq: 1,
        seriesCounters: {},
        clinicalCounters: {},
      };
      try {
        saveState(emptyState);
        for (let i = sessionStorage.length - 1; i >= 0; i--) {
          const k = sessionStorage.key(i);
          if (k && k.startsWith('vetelrocho:')) sessionStorage.removeItem(k);
        }
      } catch {}
      location.href = location.pathname + '?section=import&dbEmptied=1';
    },
    openDeclaracion: () => openLegalModal('declaracion'),
    openAviso: () => openLegalModal('aviso'),
    downloadDeclaracionPdf: () => downloadLegalPdf('declaracion'),
    downloadAvisoPdf: () => downloadLegalPdf('aviso'),
    goDeclaracion() { selected = 'declaracion'; render(true); openLegalModal('declaracion'); },
    goAviso() { selected = 'aviso'; render(true); openLegalModal('aviso'); }
  };

  setupWizard = createSetupWizard({
    $,
    app,
    escHtml,
    date,
    last,
    box,
    field,
    btn,
    badgeClass,
    getVerifactuSummary,
    getPresvetSummary,
    getActiveVets,
    saveState,
    renderApp: render,
    openVerifactuModal,
    openPresvetModal,
    openLegalModal,
    downloadLegalPdf,
    openWakymaModal: () => actions.wakyma(),
    openCsvModal: () => actions.inspect(),
    openEmptyDbModal: () => actions.confirmEmptyDatabase(),
    openReloadDemoModal: () => actions.confirmReloadDemo(),
    showToast: (msg) => { if (typeof window.showGlobalToast === 'function') window.showGlobalToast(msg); },
  });

  dialog.addEventListener('close', () => {
    setupWizard?.handleSubmodalClosed();
  });

  for (const root of [$('app-main'), dialog]) root.addEventListener('click', e => {
    const wizOpen = e.target.closest('[data-wiz-open]');
    if (wizOpen) {
      setupWizard?.openWizard(wizOpen.dataset.wizOpen || '');
      return;
    }
    const wizJump = e.target.closest('[data-wiz-jump]');
    if (wizJump) {
      setupWizard?.openWizard(wizJump.dataset.wizJump || '');
      return;
    }
    const toggleBtn = e.target.closest('[data-toggle-secret]');
    if (toggleBtn) {
      const target = $(toggleBtn.dataset.toggleSecret);
      if (target) {
        const showing = target.type === 'text';
        target.type = showing ? 'password' : 'text';
        toggleBtn.setAttribute('aria-pressed', showing ? 'false' : 'true');
        toggleBtn.setAttribute('aria-label', showing ? 'Mostrar valor' : 'Ocultar valor');
        const glyph = toggleBtn.querySelector('.material-symbols-outlined');
        if (glyph) glyph.textContent = showing ? 'visibility' : 'visibility_off';
      }
      return;
    }
    const key = e.target.closest('[data-action]')?.dataset.action;
    if (!key) return;
    if (Object.hasOwn(actions, key)) actions[key](); else { selected = key; render(true); }
  });
  actions.openLogs = openLogs;
  render();
  if (showLogs) openLogs();
  else if (demoReloaded) {
    try { history.replaceState(null, '', location.pathname + '?section=import'); } catch {}
    const shelterPets = (state.pets || []).filter(p => p.clientId === 'cli-shelter').length;
    modal('Datos de demostración recargados', `<p>Se ha cargado de nuevo el conjunto completo de datos de demostración.</p><ul class="list-disc pl-5 space-y-1 text-light-on-surface-variant"><li><strong>${(state.clients || []).length} clientes</strong> (incl. Protectora Huellas del Sur con <strong>${shelterPets} mascotas</strong>)</li><li><strong>${(state.pets || []).length} mascotas</strong>, <strong>${(state.appointments || []).length} citas</strong> y <strong>${(state.visits || []).length} consultas</strong></li><li><strong>${(state.invoices || []).length} documentos de facturación</strong>, caja diaria, almacén y gastos listos para probar</li></ul>`, 'close', 'Entendido');
    if (typeof window.showGlobalToast === 'function') window.showGlobalToast('Datos de demostración recargados correctamente');
  } else if (dbEmptied) {
    try { history.replaceState(null, '', location.pathname + '?section=import'); } catch {}
    modal('Base de datos vaciada', '<p>Se han eliminado todos los datos operativos y de almacén (<strong>0 clientes, 0 mascotas, 0 citas, 0 consultas, 0 facturas y 0 gastos</strong>).</p><p class="text-light-on-surface-variant">Se han conservado la configuración de la clínica, usuarios/equipo, salas, jaulas (libres), especies/razas y catálogo de servicios. Ya puedes realizar una importación sobre la base de datos vacía o recargar los datos de demostración cuando quieras.</p>', 'close', 'Entendido');
    if (typeof window.showGlobalToast === 'function') window.showGlobalToast('Base de datos vaciada correctamente');
  } else if (paramSection === 'setup' && !legalOnlyMode) {
    if (openWelcomeWizard) {
      try { history.replaceState(null, '', location.pathname + '?section=setup'); } catch {}
      setupWizard?.openWizard('clinic', { welcome: true });
    } else if (paramStep) {
      setupWizard?.openWizard(paramStep);
    }
  } else if (paramSection === 'declaracion' || paramSection === 'aviso') {
    const targetBtn = document.querySelector(`[data-action="${paramSection}"]`);
    if (targetBtn) targetBtn.scrollIntoView({ block: 'center' });
    if (params.get('open') === '1') openLegalModal(paramSection);
  }
}

const html = `${renderHead('Configuración · Aplicación').replace('</head>', '<link rel="icon" href="data:,"><style>#app-dialog:modal,#setup-wizard-dialog:modal{overscroll-behavior:contain;}#app-dialog::backdrop,#setup-wizard-dialog::backdrop{overflow:hidden;overscroll-behavior:contain;}#app-dialog[open],#setup-wizard-dialog[open]{display:flex;flex-direction:column;max-height:92dvh;}#app-dialog :is(input,select,textarea):user-invalid,#setup-wizard-dialog :is(input,select,textarea):user-invalid{border-color:#b91c1c;background-color:#fef2f2;}.vet-progress{appearance:none;border:0 solid;overflow:clip;border-radius:9999px;background:#e2e8f0;}.vet-progress::-webkit-progress-bar{background:transparent;}.vet-progress::-webkit-progress-value{background:#004F88;border-radius:9999px;transition:inline-size .25s ease;}.vet-progress::-moz-progress-bar{background:#004F88;border-radius:9999px;transition:inline-size .25s ease;}</style></head>')}
<body class="bg-light-surface text-light-on-surface font-body antialiased">
<div class="min-h-screen flex">${renderSidebar('aplicacion')}<div class="flex-1 min-w-0 flex flex-col">${renderHeader()}
<main id="app-main" class="flex-1 p-page-margin">
<h1 class="font-headline text-headline-lg">Configuración · Aplicación</h1>
<div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-gutter-xl items-start mt-5">
<div id="app-list" class="space-y-5"></div>
<aside id="app-panel" tabindex="-1" class="lg:sticky lg:top-24 rounded-md border border-light-outline-variant bg-white p-gutter-lg space-y-4 text-body-sm focus:outline-none"></aside>
</div></main></div></div>
<dialog id="app-dialog" closedby="any" aria-labelledby="app-title" class="m-auto w-[440px] max-w-[96vw] rounded-md p-6 text-light-on-surface backdrop:bg-black/40 border border-light-outline-variant shadow-xl"><h1 id="app-title" class="font-headline text-title-md shrink-0"></h1><div id="app-body" class="my-5 space-y-4 text-body-sm overflow-y-auto flex-1 min-h-0"></div><div id="app-actions" class="flex flex-wrap justify-end gap-2 shrink-0 pt-2 border-t border-light-outline-variant/60"></div></dialog>
<dialog id="setup-wizard-dialog" closedby="any" aria-labelledby="wiz-title" class="m-auto w-[920px] max-w-[96vw] rounded-md p-0 text-light-on-surface backdrop:bg-black/45 border border-light-outline-variant shadow-xl overflow-hidden">
  <header class="px-6 py-4 border-b border-light-outline-variant bg-light-surface-container-low/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
    <div class="min-w-0">
      <h1 id="wiz-title" class="font-headline text-title-lg text-light-on-surface flex items-center gap-2">
        <span aria-hidden="true" class="material-symbols-outlined text-light-primary">rocket_launch</span>
        <span>Asistente de instalación · Puesta en marcha</span>
      </h1>
      <p id="wiz-header-subtitle" class="text-label-md text-light-on-surface-variant mt-0.5"></p>
    </div>
    <div class="flex items-center gap-3 shrink-0">
      <div class="w-40 space-y-1">
        <div class="flex justify-between text-label-sm">
          <span class="text-light-outline">Progreso</span>
          <span id="wiz-progress-text" class="font-mono font-semibold text-light-primary"></span>
        </div>
        <progress id="wiz-progress-bar" aria-label="Progreso del asistente de instalación" class="vet-progress w-full h-2" max="8" value="0"></progress>
      </div>
      <button type="button" data-wiz-close="1" aria-label="Cerrar asistente" class="w-8 h-8 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-white flex items-center justify-center">
        <span aria-hidden="true" class="material-symbols-outlined text-[18px]">close</span>
      </button>
    </div>
  </header>
  <div id="wiz-welcome-banner" hidden class="px-6 py-3 bg-emerald-50 border-b border-emerald-200 text-body-sm text-emerald-950 flex items-center gap-2.5 shrink-0">
    <span aria-hidden="true" class="material-symbols-outlined text-emerald-700 shrink-0">waving_hand</span>
    <span><strong>¡Bienvenido a VetElRocho!</strong> Tu cuenta de administrador principal ya está creada. Sigue esta guía a tu ritmo para dejar lista la clínica; puedes salir y volver cuando quieras.</span>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-[230px_minmax(0,1fr)] flex-1 min-h-0">
    <nav id="wiz-sidebar" aria-label="Pasos de puesta en marcha" class="border-b md:border-b-0 md:border-r border-light-outline-variant bg-light-surface-container-low/40 p-3 space-y-1 overflow-y-auto"></nav>
    <div id="wiz-scroll-area" class="p-6 overflow-y-auto space-y-4">
      <h2 id="wiz-step-heading" class="font-headline text-title-md text-light-on-surface flex flex-wrap items-center gap-2 pb-2 border-b border-light-outline-variant/70"></h2>
      <div id="wiz-step-content" class="space-y-4 text-body-sm"></div>
    </div>
  </div>
  <footer id="wiz-footer" class="px-6 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center justify-between gap-2 shrink-0"></footer>
</dialog>
<script>${renderCoreRuntimeJs()}
const legalDocs = (${getLegalDocsRuntime.toString()})();
const createSetupWizard = (${getSetupWizardRuntime.toString()})();
initShell();
(${applicationView.toString()})();
</script></body></html>`;
const dir = new URL('../../prototype/screens/configuracion-aplicacion/', import.meta.url);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(new URL('ConfiguracionAplicacion.html', dir), html);
