import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

const server = spawn(process.execPath, ['prototype/server.mjs'], {
  env: { ...process.env, PORT: '4179' },
  stdio: 'ignore',
});
await new Promise(r => setTimeout(r, 700));

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  const base = 'http://localhost:4179/';

  // 0. Autenticar como administrador para acceder al menú lateral completo
  await page.goto(base + 'screens/inicio-sesion/IniciarSesion.html');
  await page.click('[data-account-id="principal"]');
  await page.fill('#login-password', 'AdminDemo2026!');
  await page.click('#login-submit-btn');
  await page.waitForURL(/AgendaPrincipal\.html/);

  // 1. Acceso desde pie del menú lateral en Agenda -> ConfiguracionAplicacion?section=declaracion
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Sin desbordamiento en Agenda');
  const legalLink = page.locator('#sidebar-legal-link');
  assert(await legalLink.isVisible(), 'Enlace Legal · VERI*FACTU visible en sidebar');
  await legalLink.click();
  await page.waitForURL('**/ConfiguracionAplicacion.html?section=declaracion');

  // 2. Comprobar estado inicial seleccionado = declaracion, 0 overflow
  assert.equal(await page.locator('[data-action="declaracion"]').getAttribute('aria-pressed'), 'true');
  assert(await page.locator('#app-panel').innerText().then(t => t.includes('VetElRocho (Código: VR)') && t.includes('1.4.0')));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Sin desbordamiento en ConfiguracionAplicacion');

  // 3. Abrir modal Declaración responsable y verificar contenido HAC/1177/2024
  await page.click('[data-action="openDeclaracion"]');
  const dialog = page.locator('#app-dialog');
  assert(await dialog.evaluate(d => d.open), 'Modal declaración abierto');
  const declText = await dialog.innerText();
  assert(declText.includes('DECLARACIÓN RESPONSABLE DEL SISTEMA INFORMÁTICO DE FACTURACIÓN'));
  for (const code of ['1.a)', '1.b)', '1.c)', '1.d)', '1.e)', '1.f)', '1.g)', '1.h)', '1.i)', '1.j)', '1.k)', '1.l)', 'Anexo']) {
    assert(declText.includes(code), `Falta apartado ${code}`);
  }
  assert(declText.includes('1.4.0'), 'Debe reflejar versión 1.4.0');
  assert(declText.includes('AGPL-3.0'), 'Debe reflejar licencia GNU AGPL-3.0');
  assert(!/\bGPLv3\b/.test(declText), 'No debe contener GPLv3');
  assert(!/VetCore/i.test(declText), 'No debe contener VetCore');

  // 4. Descargar PDF de Declaración responsable
  const [declDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#app-dialog [data-action="downloadDeclaracionPdf"]'),
  ]);
  assert.equal(declDownload.suggestedFilename(), 'Declaracion_Responsable_VetElRocho_v1.4.0.pdf');
  await page.keyboard.press('Escape');
  assert(!(await dialog.evaluate(d => d.open)), 'Modal cerrado con Esc');

  // 5. Verificar Aviso de exención y limitación de responsabilidad + descarga PDF
  await page.click('[data-action="aviso"]');
  assert.equal(await page.locator('[data-action="aviso"]').getAttribute('aria-pressed'), 'true');
  await page.click('[data-action="openAviso"]');
  const avisoText = await dialog.innerText();
  for (const sec of ['1. Naturaleza del software', '2. Ausencia de garantía', '3. Uso profesional', '4. Limitación de responsabilidad', '5. Seguridad y conservación de los datos', '6. Cumplimiento normativo']) {
    assert(avisoText.includes(sec), `Falta sección en aviso: ${sec}`);
  }
  assert(avisoText.includes('AGPL-3.0'), 'Debe reflejar licencia GNU AGPL-3.0');
  assert(!/\bGPLv3\b/.test(avisoText), 'No debe contener GPLv3');
  const [avisoDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#app-dialog [data-action="downloadAvisoPdf"]'),
  ]);
  assert.equal(avisoDownload.suggestedFilename(), 'Aviso_Responsabilidad_VetElRocho_v1.4.0.pdf');
  await page.keyboard.press('Escape');

  // 6. Enlace cruzado desde VERI*FACTU -> abre declaración
  await page.click('[data-action="cert"]');
  await page.click('#app-panel [data-action="goDeclaracion"]');
  assert(await dialog.evaluate(d => d.open), 'Enlace en VERI*FACTU abre declaración');
  await page.keyboard.press('Escape');

  // 7. Actualización de versión 1.4.0 -> 1.4.1 sincroniza la declaración
  await page.click('[data-action="updates"]');
  await page.click('#app-panel [data-action="check"]');
  await page.click('#app-panel [data-action="prepare"]');
  await page.click('#app-dialog [data-action="protect"]');
  await page.click('#app-dialog [data-action="install"]');
  await page.keyboard.press('Escape');
  await page.click('[data-action="declaracion"]');
  assert(await page.locator('#app-panel').innerText().then(t => t.includes('1.4.1')), 'Panel refleja 1.4.1');
  await page.click('[data-action="openDeclaracion"]');
  assert(await dialog.innerText().then(t => t.includes('1.4.1')), 'Modal declaración refleja 1.4.1');
  await page.keyboard.press('Escape');

  // 8. Colapso de menú lateral mantiene 0 desbordamiento
  await page.click('#toggle-sidebar-btn');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Sin desbordamiento con menú contraído');

  assert.deepEqual(errors, [], `Errores de consola detectados: ${errors.join('; ')}`);
  console.log('OK: Documentos legales (Declaración responsable VERI*FACTU + Aviso responsabilidad), PDF, versión y accesos verificados.');
} finally {
  await browser.close();
  server.kill();
}
