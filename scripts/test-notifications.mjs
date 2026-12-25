import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const errors = [];
  p.setDefaultTimeout(20000);
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  const base = process.argv[2] || 'http://localhost:4173/';
  const v = process.argv[3] || 'avisos';
  const go = rel => p.goto(new URL('screens/' + rel + (rel.includes('?') ? '&' : '?') + 'v=' + v, base).href);

  // 1. Abrir Configuración -> Avisos y comprobar responsive + 0 desbordamiento + menú activo
  await go('configuracion-avisos/ConfiguracionAvisos.html');
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.title(), 'Configuración · Avisos — VetElRocho');
  const activeNav = await p.locator('#app-sidebar [aria-current="page"] .nav-label').innerText();
  assert.equal(activeNav.trim(), 'Avisos', 'Elemento Avisos activo en sidebar');

  for (const width of [1440, 1280, 1100]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(80);
    const ok = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(ok, true, `Sin desbordamiento horizontal en Avisos a ${width}px`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });

  // 2. Comprobar acceso desde la campana superior
  await p.click('#notifications-btn');
  await p.waitForSelector('#notifications-panel:not([hidden])');
  assert.match(await p.innerText('#notifications-panel'), /Configurar avisos/, 'Campana enlaza a Configurar avisos');
  await p.click('#notifications-btn');

  // 3. Configurar WhatsApp en modo asistido y probar canal + guardar política
  await p.click('[data-config-channel="whatsapp"]');
  await p.waitForSelector('#notif-channel-dialog[open]');
  await p.check('input[name="waMode"][value="assisted"]');
  await p.click('#channel-config-form button[type="submit"]');
  await p.waitForSelector('#notif-channel-dialog', { state: 'hidden' });
  assert.match(await p.innerText('#channels-cards-list'), /Asistido/, 'WhatsApp cambiado a modo Asistido');

  await p.click('[data-test-channel="telegram"]');
  assert.match(await p.innerText('#avisos-right-rail'), /VetElRochoBot/, 'Detalle Telegram visible');

  // Guardar política general
  await p.fill('#pol-start', '08:30');
  await p.click('#policy-form button[type="submit"]');

  // 4. Pestaña Reglas de envío: editar antelación
  await p.click('#avisos-tab-reglas');
  await p.waitForSelector('#avisos-panel-reglas:not([hidden])');
  await p.fill('#re-offset-val', '48');
  await p.click('#rule-edit-form button[type="submit"]');
  assert.match(await p.innerText('#rules-groups-container'), /48 horas antes/, 'Regla actualizada a 48 horas antes');

  // 5. Pestaña Plantillas: insertar variable y comprobar vista previa en vivo + envío de prueba
  await p.click('#avisos-tab-plantillas');
  await p.waitForSelector('#avisos-panel-plantillas:not([hidden])');
  await p.click('[data-tpl-ch="email"]');
  await p.click('[data-insert-var="{clinica_telefono}"]');
  assert.match(await p.innerText('#avisos-right-rail'), /910 482 310/, 'Vista previa Email reemplaza variable dinámica');
  await p.click('#template-editor-form button[type="submit"]');
  await p.click('#tpl-send-sample-btn');

  // 6. Pestaña Registro de avisos: filtrar fallidos, reenviar por Email y exportar CSV
  await p.click('#avisos-tab-registro');
  await p.waitForSelector('#avisos-panel-registro:not([hidden])');
  await p.selectOption('#log-status', 'Fallido');
  assert.match(await p.innerText('#log-table-rows'), /Sofía Ortega/, 'Filtro Fallido muestra registro de Sofía Ortega');
  await p.locator('#log-table-rows .log-row').first().click();
  await p.selectOption('#log-resend-channel', 'email');
  await p.click('#log-resend-btn');
  await p.selectOption('#log-status', 'all');
  const dlPromise = p.waitForEvent('download');
  await p.click('#log-export-csv-btn');
  const dl = await dlPromise;
  const csvPath = await dl.path();
  const csvText = readFileSync(csvPath, 'utf8');
  assert.match(csvText, /Sofía Ortega/, 'CSV exportado incluye registro de Sofía Ortega');

  // 7. Pestaña Avisos internos (campana): probar aviso en la campana y verificar incremento
  await p.click('#avisos-tab-internos');
  await p.waitForSelector('#avisos-panel-internos:not([hidden])');
  const beforeBadge = Number(await p.innerText('#notifications-badge'));
  await p.click('#bell-send-test-btn');
  const afterBadge = Number(await p.innerText('#notifications-badge'));
  assert.equal(afterBadge, beforeBadge + 1, 'Prueba de aviso interno incrementa la campana superior');

  // 8. Clientes: ficha con 4 consentimientos RGPD + canal preferido + QR Telegram + Últimos avisos
  await go('clientes/Clientes.html?clientId=cli1');
  await p.evaluate(() => document.fonts.ready);
  assert.match(await p.innerText('#client-detail-panel'), /Últimos avisos/, 'Panel derecho de Clientes muestra Últimos avisos');
  await p.click('#edit-client-btn');
  await p.waitForSelector('#client-modal:not([hidden])');
  await p.click('#cm-tab-btn-extra');
  await p.selectOption('#cm-preferred-channel', 'telegram');
  await p.click('#cm-tg-link-btn');
  await p.waitForSelector('#client-telegram-dialog[open]');
  const qrCount = await p.locator('#client-telegram-dialog svg').count();
  assert.ok(qrCount >= 1, 'Diálogo de Telegram genera código QR SVG');
  await p.fill('#tg-confirm-handle', '@carlos_mendoza_ok');
  await p.click('#tg-confirm-link-btn');
  await p.waitForSelector('#client-telegram-dialog', { state: 'hidden' });
  assert.match(await p.innerText('#cm-tg-status-pill'), /@carlos_mendoza_ok/, 'Estado Telegram actualizado en ficha');
  await p.click('#client-form button[type="submit"]');
  await p.waitForSelector('#client-modal', { state: 'hidden' });
  assert.match(await p.innerText('#client-detail-panel'), /@carlos_mendoza_ok/, 'Telegram vinculado persistido en panel derecho');

  // 9. Cita: enviar recordatorio usando canal del cliente y comprobar registro en historial
  await go('cita/Cita.html?appointmentId=C-2026-1142');
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.locator('#cita-reminder-channel').inputValue(), 'telegram', 'Cita preselecciona Telegram del cliente vinculado');
  await p.click('#resend-reminder-btn');
  assert.match(await p.innerText('#cita-feedback'), /Registro de avisos/, 'Cita confirma envío y registro en historial');

  // Comprobar bloqueo RGPD en Lucía Fernández (cli4, sin recordatorios)
  await p.selectOption('#c-client', 'cli4');
  assert.match(await p.innerText('#cita-reminder-policy-note'), /no autoriza recordatorios/i, 'Cita muestra aviso RGPD para cliente sin consentimiento');

  // 10. Sin errores de consola ni de página
  assert.equal(errors.length, 0, 'Errores detectados: ' + errors.join(' | '));
  console.log('TEST NOTIFICATIONS OK: 10/10 bloques superados sin errores.');
} finally {
  await browser.close();
}
