import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

const base = process.argv[2] || 'http://localhost:4173/';
const browser = await chromium.launch({ channel: 'msedge' });

try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.setDefaultTimeout(15000);
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  const url = rel => new URL('screens/' + rel, base).href;
  const checkNoOverflow = async (label) => {
    for (const width of [1440, 1280]) {
      await p.setViewportSize({ width, height: 900 });
      await p.waitForTimeout(60);
      const ok = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      assert.equal(ok, true, `Sin desbordamiento horizontal en ${label} a ${width}px`);
    }
    await p.setViewportSize({ width: 1440, height: 900 });
  };

  // 1. Entrada sin sesión previa obliga a pasar por login
  await p.goto(url('agenda-principal/AgendaPrincipal.html'));
  await p.waitForURL(/IniciarSesion\.html/);
  assert.match(p.url(), /next=/, 'Conserva el destino next en la URL de login');
  await checkNoOverflow('IniciarSesion');

  // Verificar que los 6 niveles y Nuria Castro aparecen en Cuentas en este equipo
  const accText = await p.locator('#login-accounts-list').innerText();
  for (const expected of ['administrador', 'Dra. Marta Gómez', 'Dr. Alejandro Vidal', 'Laura Navarro', 'Carmen Ruiz', 'Nuria Castro', 'Paula Serrano', 'Administrador', 'Veterinario', 'Auxiliar veterinario', 'Administrativo', 'Recepción', 'Peluquero']) {
    assert.ok(accText.includes(expected), `Lista de cuentas contiene "${expected}"`);
  }

  // Verificar modal Legal accesible antes de iniciar sesión
  await p.click('#login-legal-btn');
  await p.waitForSelector('#login-info-dialog[open]');
  assert.match(await p.innerText('#login-dialog-body'), /VERI\*FACTU/, 'Declaración legal accesible desde login');
  await p.click('#login-dialog-close');

  // 2. Inicio de sesión como Peluquero (Paula Serrano) — sin ?next para comprobar pantalla inicial
  await p.goto(url('inicio-sesion/IniciarSesion.html'));
  await p.click('[data-account-id="pel1"]');
  assert.equal(await p.inputValue('#login-user'), 'paula.serrano@vetelrocho.es');
  await p.fill('#login-password', 'clave-peluqueria');
  await p.click('#login-submit-btn');
  await p.waitForURL(/Peluqueria\.html/);
  await checkNoOverflow('Peluqueria (Peluquero)');

  const pelNav = await p.evaluate(() => Array.from(document.querySelectorAll('#app-sidebar a[data-nav-key]')).filter(a => !a.hidden).map(a => a.dataset.navKey));
  assert.deepEqual(pelNav, ['agenda', 'clientes', 'mascotas', 'peluqueria'], 'Menú filtrado para Peluquero');
  assert.equal(await p.isVisible('#more-options-wrap'), false, 'Acordeón Más opciones oculto para Peluquero');

  // Acceso directo bloqueado por URL (Gastos)
  await p.goto(url('gastos/Gastos.html'));
  await p.waitForSelector('#access-denied-view');
  assert.match(await p.innerText('#access-denied-view'), /Acceso restringido/, 'Bloqueo de URL no autorizada');

  // Enlace Legal VERI*FACTU accesible en modo solo legal para no-administradores
  await p.click('#sidebar-legal-link');
  await p.waitForURL(/ConfiguracionAplicacion\.html\?section=declaracion/);
  const legalItems = await p.locator('#app-list button[data-action]').count();
  assert.equal(legalItems, 2, 'Solo los 2 documentos legales visibles para no-administradores');

  // Mi seguridad accesible desde menú de cuenta para no-administrador
  await p.click('#header-account-btn');
  await p.waitForSelector('#header-account-menu:not([hidden])');
  await p.click('#header-account-menu a[href*="ConfiguracionUsuarios.html"]');
  await p.waitForURL(/ConfiguracionUsuarios\.html/);
  assert.equal(await p.locator('#directory').count(), 0, 'Peluquero no ve el directorio de usuarios');
  assert.match(await p.innerText('#users-detail'), /Mi seguridad/i, 'Peluquero ve su propia tarjeta Mi seguridad');

  // 3. Atajo de bloqueo rápido Ctrl+Shift+L
  await p.keyboard.press('Control+Shift+L');
  await p.waitForURL(/IniciarSesion\.html\?locked=1/);
  assert.equal(await p.isVisible('#login-lock-banner'), true, 'Banner de pantalla bloqueada visible');

  // 4. Inicio de sesión como Recepción (Nuria Castro): facturas diarias sin rectificativas y Caja
  await p.click('[data-account-id="rec2"]');
  await p.fill('#login-password', 'clave-recepcion');
  await p.click('#login-submit-btn');
  await p.waitForURL(/AgendaPrincipal\.html|ConfiguracionUsuarios\.html/);

  await p.goto(url('facturacion/Facturacion.html'));
  await checkNoOverflow('Facturacion (Recepción)');
  assert.equal(await p.isVisible('#open-recap-btn'), false, 'Recepción no ve Recapitulativa mensual');
  assert.equal(await p.isVisible('#income-book-pdf-btn'), false, 'Recepción no ve Libro de Ingresos fiscal');
  // Abrir una factura emitida y comprobar que NO aparece Emitir rectificativa
  await p.selectOption('#invoice-status-filter', 'numbered');
  await p.waitForTimeout(100);
  await p.locator('#invoices-list article').first().click();
  await p.waitForSelector('#doc-drawer[open]');
  assert.equal(await p.locator('#dr-rectify-btn').count(), 0, 'Recepción no puede emitir rectificativas');
  await p.click('#close-doc-drawer');

  // Buscador Ctrl+K en Recepción: sin "+ Nueva Consulta / Visita"
  await p.fill('#global-search-input', 'Kira');
  await p.waitForSelector('#global-search-results:not([hidden])');
  const searchHtml = await p.innerText('#global-search-results');
  assert.ok(searchHtml.includes('+ Nueva cita'), 'Recepción ve + Nueva cita en buscador');
  assert.ok(!searchHtml.includes('+ Nueva Consulta / Visita'), 'Recepción no ve + Nueva Consulta / Visita');

  // 5. Veterinario con 2FA activado (Dr. Alejandro Vidal)
  await p.keyboard.press('Control+Shift+L');
  await p.waitForURL(/IniciarSesion\.html/);
  await p.click('[data-account-id="vet2"]');
  await p.fill('#login-password', 'clave-vet');
  await p.click('#login-submit-btn');
  await p.waitForSelector('#login-step-verify-2fa:not([hidden])');
  await p.fill('#verify2fa-code', '123');
  await p.click('#verify2fa-submit-btn');
  assert.equal(await p.isVisible('#verify2fa-error'), true, 'Rechaza código 2FA incompleto');
  await p.fill('#verify2fa-code', '482910');
  await p.click('#verify2fa-submit-btn');
  await p.waitForURL(/Facturacion\.html|AgendaPrincipal\.html/);

  // Informes para Veterinario: solo Libros Oficiales sanitarios (sin AEAT)
  await p.goto(url('informes/Informes.html'));
  assert.equal(await p.isVisible('#rtab-aeat'), false, 'Veterinario no ve pestaña AEAT');
  assert.equal(await p.isVisible('#rtab-libros'), true, 'Veterinario ve Libros Oficiales sanitarios');

  // 6. Auxiliar veterinario (Laura Navarro): sin emitir recetas en Consulta / Visita
  await p.keyboard.press('Control+Shift+L');
  await p.waitForURL(/IniciarSesion\.html/);
  await p.click('[data-account-id="vet4"]');
  await p.fill('#login-password', 'clave-aux');
  await p.click('#login-submit-btn');
  await p.waitForURL(/AgendaPrincipal\.html|Informes\.html/);
  await p.goto(url('consulta-visita/ConsultaVisita.html?visitId=V-2026-0413'));
  await p.click('[data-vtab="diagnosis"]');
  assert.equal(await p.isVisible('#open-prescribe-modal-btn'), false, 'Auxiliar no puede crear prescripciones');

  // 7. Administrador principal permanente ('administrador'): persiste al navegar y configura permisos
  await p.keyboard.press('Control+Shift+L');
  await p.waitForURL(/IniciarSesion\.html/);
  await p.click('[data-account-id="principal"]');
  await p.fill('#login-password', 'admin-principal-pass');
  await p.click('#login-submit-btn');
  await p.waitForURL(/\.html/);
  await p.goto(url('agenda-principal/AgendaPrincipal.html'));
  assert.equal(await p.innerText('#header-user-name'), 'administrador', 'Cuenta principal no se sobreescribe al navegar');
  assert.equal(await p.innerText('#header-user-initials'), 'AP');

  // Rediseño de Configuración -> Usuarios (2 pestañas + personalizar permisos + restablecer contraseña)
  await p.goto(url('configuracion-usuarios/ConfiguracionUsuarios.html'));
  await checkNoOverflow('ConfiguracionUsuarios (Admin)');
  await p.click('[data-user-id="pel1"]');
  await p.click('#customize-user-perms-btn');
  await p.waitForSelector('#user-perms-dialog[open]');
  await p.check('#user-perms-dialog input[data-up-mod="ventas"]');
  await p.check('#user-perms-dialog input[data-up-act="collectPayments"]');
  await p.click('#up-save');
  await p.waitForSelector('#user-perms-dialog', { state: 'hidden' });
  assert.match(await p.locator('[data-user-id="pel1"]').innerText(), /Personalizado/, 'Badge Personalizado visible tras ajustar permisos');

  // Pestaña Niveles y permisos
  await p.click('#tab-roles');
  await p.waitForSelector('#roles-tab-panel:not([hidden])');
  await p.click('[data-role-pick="Peluquero"]');
  assert.equal(await p.isChecked('#roles-editor-panel input[data-tpl-mod="peluqueria"]'), true);
  assert.equal(await p.isChecked('#roles-editor-panel input[data-tpl-act="collectPayments"]'), false);
  await checkNoOverflow('ConfiguracionUsuarios · Niveles');

  // Restablecer contraseña de Nuria y comprobar renovación obligatoria al entrar
  await p.click('#tab-users');
  await p.click('[data-user-id="rec2"]');
  await p.click('#reset-password');
  await p.waitForSelector('#users-modal[open]');
  await p.click('#confirm-reset');

  // Cerrar sesión explícitamente
  await p.click('#header-account-btn');
  await p.click('#header-logout-btn');
  await p.waitForURL(/IniciarSesion\.html/);

  // Comprobar que volver atrás sin sesión vuelve al login
  await p.goto(url('agenda-principal/AgendaPrincipal.html'));
  await p.waitForURL(/IniciarSesion\.html/);

  // Iniciar sesión como Nuria -> exige crear nueva contraseña de 12 caracteres
  await p.click('[data-account-id="rec2"]');
  await p.fill('#login-password', 'temporal');
  await p.click('#login-submit-btn');
  await p.waitForSelector('#login-step-reset-password:not([hidden])');
  await p.fill('#reset-new', 'NuevaClaveSegura2026!');
  await p.fill('#reset-confirm', 'NuevaClaveSegura2026!');
  await p.click('#reset-form button[type="submit"]');
  await p.waitForURL(/AgendaPrincipal\.html/);
  assert.equal(await p.innerText('#header-user-name'), 'Nuria Castro');

  // 8. Autorizar empleado nuevo sin contraseña (Sergio Martín) -> código de primer acceso -> activación inicial
  await p.keyboard.press('Control+Shift+L');
  await p.waitForURL(/IniciarSesion\.html/);
  await p.click('[data-account-id="principal"]');
  await p.fill('#login-password', 'admin-pass');
  await p.click('#login-submit-btn');
  await p.waitForURL(/AgendaPrincipal\.html/);

  await p.goto(url('configuracion-usuarios/ConfiguracionUsuarios.html'));
  await p.click('[data-user-id="aux1"]');
  await p.check('#user-enabled');
  await p.click('#save-access');
  await p.waitForSelector('#users-modal[open]');
  const actCode = (await p.innerText('#activation-code-value')).trim();
  assert.match(actCode, /^ACT-[A-Z2-7]{4}-[A-Z2-7]{4}$/, 'Genera código temporal de primer acceso');
  await p.click('#modal-close');
  assert.match(await p.locator('[data-user-id="aux1"]').innerText(), /Pendiente activar/, 'Badge Pendiente activar visible');

  // Cerrar sesión y activar cuenta de Sergio Martín
  await p.click('#header-account-btn');
  await p.click('#header-logout-btn');
  await p.waitForURL(/IniciarSesion\.html/);
  assert.match(await p.locator('[data-account-id="aux1"]').innerText(), /Primer acceso/, 'Cuenta nueva marcada como Primer acceso en login');
  await p.click('[data-account-id="aux1"]');
  assert.equal(await p.innerText('#login-password-label'), 'Código de primer acceso');
  await p.fill('#login-password', actCode);
  await p.click('#login-submit-btn');
  await p.waitForSelector('#login-step-reset-password:not([hidden])');
  assert.match(await p.innerText('#reset-heading'), /Activar cuenta/, 'Muestra asistente de activación inicial');
  await p.fill('#reset-new', 'ClaveSergioSegura2026!');
  await p.fill('#reset-confirm', 'ClaveSergioSegura2026!');
  await p.click('#reset-form button[type="submit"]');
  await p.waitForURL(/AgendaPrincipal\.html/);
  assert.equal(await p.innerText('#header-user-name'), 'Sergio Martín');

  // 9. Flujo de primer arranque (?setup=1): crear contraseña inicial del Administrador principal
  await p.goto(url('inicio-sesion/IniciarSesion.html?setup=1'));
  await p.waitForSelector('#login-step-first-setup:not([hidden])');
  assert.equal(await p.isVisible('#login-accounts-aside'), false, 'Oculta lista de cuentas en primer arranque');
  await checkNoOverflow('IniciarSesion (Primer arranque)');
  await p.fill('#setup-pass', 'corta');
  await p.fill('#setup-confirm', 'corta');
  await p.click('#setup-submit-btn');
  assert.equal(await p.isVisible('#setup-error'), true, 'Exige mínimo 12 caracteres en primer arranque');
  await p.fill('#setup-pass', 'AdminInicialSegura2026!');
  await p.fill('#setup-confirm', 'AdminInicialSegura2026!');
  await p.click('#setup-submit-btn');
  await p.waitForURL(/ConfiguracionAplicacion\.html\?section=setup/);
  assert.equal(await p.innerText('#header-user-name'), 'administrador');

  assert.deepEqual(errors, [], 'Sin errores de consola ni excepciones JS');
  console.log('ALL AUTH & PERMISSIONS E2E CHECKS PASSED!');
} finally {
  await browser.close();
}
