import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

const server = spawn(process.execPath, ['prototype/server.mjs'], {
  env: { ...process.env, PORT: '4182' },
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 700));

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  const base = 'http://localhost:4182/';
  const checkNoOverflow = async (label) => {
    for (const width of [1440, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(50);
      const ok = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      assert.equal(ok, true, `Sin desbordamiento horizontal en ${label} a ${width}px`);
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  };

  // 1. Primer arranque (?setup=1) aterriza directamente en el asistente con banner de bienvenida
  await page.goto(base + 'screens/inicio-sesion/IniciarSesion.html?setup=1');
  await page.fill('#setup-pass', 'AdminSetupSegura2026!');
  await page.fill('#setup-confirm', 'AdminSetupSegura2026!');
  await page.uncheck('#setup-enable-2fa');
  await page.click('#setup-submit-btn');
  await page.waitForURL(/ConfiguracionAplicacion\.html\?section=setup/);

  const wiz = page.locator('#setup-wizard-dialog');
  assert.equal(await wiz.evaluate((d) => d.open), true, 'El asistente se abre automáticamente tras primer arranque');
  assert.equal(await page.isVisible('#wiz-welcome-banner'), true, 'Muestra banner de bienvenida en primer arranque');
  assert.equal(await page.innerText('#header-user-name'), 'administrador', 'Sesión activa como administrador');
  await checkNoOverflow('Asistente Paso 1 (Bienvenida)');

  // 2. Paso 1: Editar nombre comercial y dirección inline -> valida y sincroniza marca lateral
  await page.fill('#wiz-cl-name', 'Clínica Veterinaria El Roble');
  await page.fill('#wiz-cl-phone', '911 222 333');
  await page.click('#wiz-next-btn');

  // 3. Paso 2: Áreas y facturación -> desactivar Peluquería y cambiar a Sociedad + Serie única -> sincroniza sidebar
  assert.match(await page.innerText('#wiz-step-heading'), /2\.\s*Qué ofrece tu clínica/);
  assert.match(await page.innerText('#app-sidebar'), /El Roble/, 'Nombre comercial sincronizado en menú lateral');
  await page.uncheck('#wiz-act-groom');
  await page.selectOption('#wiz-legal-form', 'Sociedad mercantil / S.L. / S.L.P. (Impuesto sobre Sociedades)');
  assert.match(await page.innerText('#wiz-legal-hint'), /Impuesto sobre Sociedades/, 'Actualiza explicación de forma jurídica');
  assert.equal(await page.isChecked('input[name="seriesMode"][value="single"]'), true, 'Sugiere serie única al elegir Sociedad');
  await page.click('#wiz-next-btn');

  // Verificar que Peluquería se ocultó en el sidebar en vivo
  const groomHidden = await page.evaluate(() => {
    const link = document.querySelector('#app-sidebar a[href*="Peluqueria.html"]');
    return !link || link.hidden || getComputedStyle(link).display === 'none';
  });
  assert.equal(groomHidden, true, 'Oculta Peluquería en menú lateral al desactivar actividad');

  // 4. Paso 3: Equipo, horarios, festivos, permisos y PIN de puesto compartido
  assert.match(await page.innerText('#wiz-step-heading'), /3\.\s*Equipo, horarios, festivos/);
  const teamText = await page.innerText('#wiz-step-content');
  assert.ok(teamText.includes('3 de 3'), 'Detecta 3 de 3 veterinarios listos para recetas');
  await page.uncheck('#wiz-shared-pin');
  const pinOff = await page.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')).authSettings.sharedTerminalPinEnabled);
  assert.equal(pinOff, false, 'Desactiva PIN rápido de puesto compartido en vivo');
  await page.check('[data-wiz-review="team"]');
  await page.click('#wiz-next-btn');

  // 5. Paso 4: Salas, tipos de cita, precios, tarifas, jaulas y razas
  assert.match(await page.innerText('#wiz-step-heading'), /4\.\s*Salas, tipos de cita/);
  const catText = await page.innerText('#wiz-step-content');
  for (const piece of ['Salas y zonas', 'Tipos de cita y visita', 'Servicios y precios', 'Tarifas especiales', 'Jaulas de hospitalización', 'Especies, razas']) {
    assert.ok(catText.includes(piece), `Paso 4 incluye bloque "${piece}"`);
  }
  await page.check('[data-wiz-review="catalog"]');
  await page.click('#wiz-next-btn');

  // 6. Paso 5: Tus datos (Wakyma, CSV, Vaciar datos de prueba) -> abrir Wakyma y volver al Paso 5
  assert.match(await page.innerText('#wiz-step-heading'), /5\.\s*Empezar limpio o traer datos/);
  await page.click('[data-wiz-submodal="wakyma"]');
  await page.waitForSelector('#app-dialog[open]');
  assert.match(await page.innerText('#app-dialog'), /59 archivos JSON/, 'Abre sub-modal de Wakyma desde el asistente');
  await page.click('#app-dialog [data-action="reviewWakyma"]');
  await page.click('#app-dialog [data-action="bring"]');
  await page.click('#app-dialog [data-action="close"]');
  await page.waitForSelector('#setup-wizard-dialog[open]');
  assert.match(await page.innerText('#wiz-step-heading'), /5\.\s*Empezar limpio o traer datos/, 'Regresa automáticamente al Paso 5 tras importar');
  await page.click('#wiz-next-btn');

  // 7. Paso 6: Copias de seguridad y documentación legal -> cambiar hora + copia ahora + consultar declaración y volver
  assert.match(await page.innerText('#wiz-step-heading'), /6\.\s*Copias de seguridad/);
  await page.fill('#wiz-bk-hour', '03:30');
  await page.selectOption('#wiz-bk-days', '90');
  await page.click('[data-wiz-test-backup="1"]');
  assert.match(await page.innerText('#wiz-backup-msg'), /Copia verificada correctamente/);
  await page.click('[data-wiz-submodal="declaracion"]');
  await page.waitForSelector('#app-dialog[open]');
  assert.match(await page.innerText('#app-dialog'), /DECLARACIÓN RESPONSABLE/, 'Abre declaración responsable desde Paso 6');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#setup-wizard-dialog[open]');
  assert.match(await page.innerText('#wiz-step-heading'), /6\.\s*Copias de seguridad/, 'Regresa al Paso 6 tras cerrar declaración');
  await page.click('#wiz-next-btn');

  // 8. Paso 7: Conexiones oficiales (VERI*FACTU + PRESVET) -> configurar PRESVET desde el asistente y comprobar retorno con badge Conectado
  assert.match(await page.innerText('#wiz-step-heading'), /7\.\s*Conexiones oficiales/);
  await page.click('[data-wiz-submodal="presvet"]');
  await page.waitForSelector('#app-dialog[open]');
  await page.fill('#pres-user', 'PV0284109');
  await page.fill('#pres-pass', 'clave_regeus_prueba');
  await page.locator('input[name="presEnv"][value="prod"]').check();
  await page.click('#app-dialog button[type="submit"]');
  await page.waitForSelector('#setup-wizard-dialog[open]');
  assert.match(await page.innerText('#wiz-step-heading'), /7\.\s*Conexiones oficiales/, 'Regresa al Paso 7 tras guardar PRESVET');
  assert.match(await page.innerText('#wiz-step-content'), /Conectado/, 'Refleja estado Conectado de PRESVET al instante');
  await checkNoOverflow('Asistente Paso 7 (Conexiones)');
  await page.click('#wiz-next-btn');

  // 9. Paso 8: Avisos a clientes, Caja y resumen final -> cerrar y comprobar panel derecho + barra de progreso
  assert.match(await page.innerText('#wiz-step-heading'), /8\.\s*Avisos a clientes/);
  const step8Text = await page.innerText('#wiz-step-content');
  assert.ok(step8Text.includes('WhatsApp') && step8Text.includes('Caja') && step8Text.includes('Todo lo esencial está listo'), 'Paso 8 muestra avisos, consejo de Caja y resumen completo');
  await checkNoOverflow('Asistente Paso 8 (Resumen)');

  await page.click('#wiz-footer [data-wiz-close="1"]');
  assert.equal(await wiz.evaluate((d) => d.open), false, 'Cierra asistente guardando estado');
  assert.equal(await page.isVisible('#setup-panel-progress'), true, 'Barra nativa <progress> visible en panel derecho');
  assert.match(await page.innerText('#app-panel'), /5 de 5/, 'Esenciales 5 de 5 completados');
  await checkNoOverflow('ConfiguracionAplicacion (Panel Puesta en marcha)');

  // 10. Reabrir directo en paso 8 y pulsar "Finalizar y abrir la Agenda"
  await page.click('[data-wiz-jump="finish"]');
  await page.waitForSelector('#setup-wizard-dialog[open]');
  await page.click('#wiz-finish-agenda-btn');
  await page.waitForURL(/AgendaPrincipal\.html/);

  assert.deepEqual(errors, [], `Errores de consola detectados: ${errors.join('; ')}`);
  console.log('ALL SETUP WIZARD E2E CHECKS PASSED!');
} finally {
  await browser.close();
  server.kill();
}
