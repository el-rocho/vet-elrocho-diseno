import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

const server = spawn(process.execPath, ['prototype/server.mjs'], {
  env: { ...process.env, PORT: '4180' },
  stdio: 'ignore',
});
await new Promise(r => setTimeout(r, 700));

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  const base = 'http://localhost:4180/';
  await page.goto(base + 'screens/configuracion-aplicacion/ConfiguracionAplicacion.html?section=cert');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Sin desbordamiento inicial en VERI*FACTU');

  // 1. Estado inicial de VERI*FACTU: Sin configurar
  const vfRow = page.locator('[data-action="cert"]');
  assert.equal(await vfRow.getAttribute('aria-pressed'), 'true');
  assert((await vfRow.innerText()).includes('Sin configurar'), 'VERI*FACTU empieza sin configurar');

  // 2. Abrir modal VERI*FACTU y comprobar ambos modos (REST JSON y mdiago/VeriFactu)
  await page.click('#app-panel [data-action="configVerifactu"]');
  const dialog = page.locator('#app-dialog');
  assert(await dialog.evaluate(d => d.open), 'Modal VERI*FACTU abierto');
  assert(await page.locator('#vf-section-mdiago').isVisible(), 'Por defecto muestra mdiago/VeriFactu');
  assert(await page.locator('#vf-section-rest').isHidden(), 'Sección REST oculta inicialmente');

  // Validación sin ruta de certificado
  await page.click('#app-dialog button[type="submit"]');
  assert((await page.locator('#vf-test-result').innerText()).includes('Revisa los campos obligatorios'), 'Valida campos requeridos en mdiago');

  // Cambiar a Pasarela API REST externa (JSON)
  await page.locator('input[name="vfMode"][value="rest"]').check();
  assert(await page.locator('#vf-section-rest').isVisible(), 'Sección REST visible al seleccionar REST');
  assert(await page.locator('#vf-section-mdiago').isHidden(), 'Sección mdiago oculta en modo REST');

  // Cambiar entorno a Producción y comprobar URL
  await page.locator('input[name="vfEnv"][value="prod"]').check();
  assert.equal(await page.locator('#vf-rest-url').inputValue(), 'https://api.verifactu.ws');

  // Introducir API Key + toggle visibilidad + probar conexión + guardar
  await page.fill('#vf-rest-key', 'sk_live_demo_secret_987654');
  assert.equal(await page.locator('#vf-rest-key').getAttribute('type'), 'password');
  await page.click('[data-toggle-secret="vf-rest-key"]');
  assert.equal(await page.locator('#vf-rest-key').getAttribute('type'), 'text');
  await page.click('[data-action="testVerifactuModal"]');
  assert((await page.locator('#vf-test-result').innerText()).includes('Pasarela REST JSON verificada'), 'Prueba REST correcta');
  await page.click('#app-dialog button[type="submit"]');
  assert(!(await dialog.evaluate(d => d.open)), 'Modal cerrado tras guardar REST');
  assert((await vfRow.innerText()).includes('Conectado'), 'Badge Conectado en Producción REST');

  // Verificar que el secreto NO se guarda en localStorage
  const rawStorageAfterRest = await page.evaluate(() => localStorage.getItem('vetelrocho_state_v2') || '');
  assert(!rawStorageAfterRest.includes('sk_live_demo_secret_987654'), 'La clave API nunca se persiste en claro en localStorage');

  // 3. Cambiar a biblioteca mdiago/VeriFactu con Almacén de Windows y Preproducción
  await page.click('#app-panel [data-action="configVerifactu"]');
  await page.locator('input[name="vfMode"][value="mdiago"]').check();
  await page.locator('input[name="vfEnv"][value="test"]').check();
  assert((await page.locator('#vf-aeat-soap').innerText()).includes('prewww1.aeat.es'), 'Endpoint AEAT preproducción');
  await page.locator('input[name="mdCertSource"][value="windows_store"]').check();
  await page.fill('#vf-md-thumb', '4a8f1c9e2b0011223344');
  await page.click('[data-action="testVerifactuModal"]');
  assert((await page.locator('#vf-test-result').innerText()).includes('Certificado y endpoint SOAP AEAT verificados'), 'Prueba mdiago correcta');
  await page.click('#app-dialog button[type="submit"]');
  assert((await vfRow.innerText()).includes('Pruebas'), 'Badge Pruebas en Preproducción mdiago');
  assert((await page.locator('#app-panel').innerText()).includes('4A8F1C9E2B0011223344'), 'Huella reflejada en panel lateral');

  // Probar conexión desde panel lateral
  await page.click('#app-panel [data-action="testVerifactuPanel"]');
  assert((await dialog.innerText()).includes('Conexión VERI*FACTU verificada'), 'Prueba desde panel lateral funciona');
  await page.keyboard.press('Escape');

  // 4. PRESVET (MAPA)
  const presRow = page.locator('[data-action="pres"]');
  await presRow.click();
  assert((await presRow.innerText()).includes('Sin configurar'), 'PRESVET empieza sin configurar');
  assert((await page.locator('#app-panel').innerText()).includes('3 de 3 con DNI y n.º de colegiado'), 'Detecta veterinarios activos de Equipo');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Sin desbordamiento en PRESVET');

  await page.click('#app-panel [data-action="configPresvet"]');
  assert(await dialog.evaluate(d => d.open), 'Modal PRESVET abierto');
  await page.fill('#pres-user', 'PV0284109');
  await page.fill('#pres-pass', 'clave_regeus_no_persistir_123');
  await page.locator('input[name="presEnv"][value="prod"]').check();
  await page.click('[data-action="testPresvetModal"]');
  assert((await page.locator('#pres-test-result').innerText()).includes('/api/login/authenticate'), 'Prueba PRESVET verifica flujo REGEUS + token 30 min');
  await page.click('#app-dialog button[type="submit"]');
  assert(!(await dialog.evaluate(d => d.open)), 'Modal PRESVET cerrado tras guardar');
  assert((await presRow.innerText()).includes('Conectado'), 'Badge Conectado en Producción PRESVET');
  assert((await presRow.innerText()).includes('PV0284109'), 'Usuario visible en listado');

  // Verificar que la contraseña REGEUS NO se persiste en localStorage
  const rawStorageAfterPres = await page.evaluate(() => localStorage.getItem('vetelrocho_state_v2') || '');
  assert(!rawStorageAfterPres.includes('clave_regeus_no_persistir_123'), 'La contraseña REGEUS nunca se persiste en claro en localStorage');

  // Recargar y verificar persistencia de configuración
  await page.reload();
  assert((await page.locator('[data-action="cert"]').innerText()).includes('Pruebas'), 'Estado VERI*FACTU persiste tras recarga');
  assert((await page.locator('[data-action="pres"]').innerText()).includes('Conectado'), 'Estado PRESVET persiste tras recarga');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Sin desbordamiento tras recarga');

  // Probar desconexión de PRESVET
  await page.click('[data-action="pres"]');
  await page.click('#app-panel [data-action="configPresvet"]');
  await page.click('[data-action="clearPresvet"]');
  assert((await page.locator('[data-action="pres"]').innerText()).includes('Sin configurar'), 'Desconexión de PRESVET restablece estado');

  assert.deepEqual(errors, [], `Errores de consola detectados: ${errors.join('; ')}`);
  console.log('OK: Conexiones oficiales VERI*FACTU (API REST JSON + mdiago/VeriFactu) y PRESVET (API REST MAPA/REGEUS) verificadas sin errores ni secretos en localStorage.');
} finally {
  await browser.close();
  server.kill();
}
