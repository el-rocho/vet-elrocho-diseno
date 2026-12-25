import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.setDefaultTimeout(20000);
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  const base = process.argv[2] || 'http://localhost:4173/';
  const v = process.argv[3] || 'cash';
  const go = rel => p.goto(new URL('screens/' + rel + (rel.includes('?') ? '&' : '?') + 'v=' + v, base).href);

  async function loginAs(accountId, password = 'clave-demo') {
    await go('inicio-sesion/IniciarSesion.html');
    await p.click(`[data-account-id="${accountId}"]`);
    await p.fill('#login-password', password);
    await p.click('#login-submit-btn');
    await p.waitForFunction(() => !/IniciarSesion\.html/i.test(location.pathname));
  }

  // 1. Iniciar sesión como Administrador y verificar estado inicial normal de hoy
  await loginAs('principal');
  await go('caja/Caja.html');
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.title(), 'Caja — VetElRocho');
  assert.equal(await p.isVisible('#cash-overdue-banner'), false, 'Sin banner atrasado en caja de hoy');
  assert.equal(await p.isVisible('#cash-pending-queue-card'), false, 'Sin cola pendiente inicial');
  assert.equal(await p.isVisible('#sidebar-cash-alert-dot'), false, 'Sin punto de alerta en sidebar en estado normal');

  for (const width of [1440, 1280]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(80);
    const ok = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(ok, true, `Sin desbordamiento horizontal en Caja a ${width}px`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });

  // 2. Caso urgencia nocturna (consulta 23:45 ayer -> cobro 00:14 hoy)
  await p.evaluate(() => {
    const raw = localStorage.getItem('vetelrocho_state_v2');
    const st = JSON.parse(raw);
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    const todayIso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const y = new Date(d.getTime() - 86400000);
    const yIso = `${y.getFullYear()}-${pad(y.getMonth() + 1)}-${pad(y.getDate())}`;
    const months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
    const yLabel = `${y.getDate()} ${months[y.getMonth()]} ${y.getFullYear()}`;
    st.cashSession = {
      id: 'CAJA-URG-TEST',
      date: yLabel,
      dateIso: yIso,
      openedAt: '09:00',
      openedBy: 'Carmen Ruiz',
      openingFloat: 150,
      isOpen: true,
      nextDayFloat: 150,
      movements: [
        { id: 'm-open', dateIso: yIso, time: '09:00', type: 'opening', method: 'Efectivo', label: 'Fondo inicial', clientName: 'Clínica veterinaria El Rocho', docRef: '', amount: 150, by: 'Carmen Ruiz' },
        { id: 'm-yday', dateIso: yIso, time: '18:30', type: 'payment', method: 'Efectivo', label: 'Consulta ayer', clientName: 'Andrés Salgado', docRef: 'F-1', amount: 40, by: 'Carmen Ruiz' },
        { id: 'm-urg', dateIso: todayIso, time: '00:14', type: 'payment', method: 'Efectivo', label: 'Urgencia nocturna (inicio 23:45)', clientName: 'Elena Navarro', docRef: 'F-URG', amount: 85, by: 'Dra. Marta Gómez' },
      ],
    };
    st.pendingCashMovements = [];
    localStorage.setItem('vetelrocho_state_v2', JSON.stringify(st));
  });
  await go('caja/Caja.html');
  await p.evaluate(() => document.fonts.ready);

  assert.equal(await p.isVisible('#cash-overdue-banner'), true, 'Banner de caja pendiente visible en urgencia tras 00:00');
  assert.equal(await p.isVisible('#sidebar-cash-alert-dot'), true, 'Punto de alerta visible en menú lateral');
  await p.click('#notifications-btn');
  await p.waitForSelector('#notifications-panel:not([hidden])');
  assert.match(await p.innerText('#notifications-list'), /Caja pendiente de cierre/, 'Campana avisa de caja pendiente de cierre');
  await p.click('#notifications-btn');

  // Al ser solo madrugada (00:14), debe preseleccionar 'combined' (Incluir todo en este cierre)
  assert.equal(await p.isChecked('input[name="cash-split-mode"][value="combined"]'), true, 'Urgencia 00:14 preselecciona cierre conjunto');
  assert.match(await p.innerText('#cash-movements-time-col'), /Fecha \/ Hora/i, 'Tabla muestra Fecha / Hora en sesiones multijornada');
  assert.equal(await p.locator('#close-counted-cash').inputValue(), '275.00', 'Efectivo esperado incluye urgencia 00:14 (150+40+85=275)');

  await p.selectOption('#close-staff-select', 'Dra. Marta Gómez');
  await p.click('#close-cash-submit-btn');
  await p.click('#cash-tab-history');
  const histTxt1 = await p.innerText('#cash-closings-list');
  assert.match(histTxt1, /Turno nocturno \(\+00:00\)/, 'Histórico etiqueta el cierre como Turno nocturno (+00:00)');
  assert.equal(await p.isVisible('#sidebar-cash-alert-dot'), false, 'Punto de alerta desaparece tras cerrar caja atrasada');

  // 3. Caso mixto: urgencia 00:14 + consulta diurna 09:30 -> separación selectiva
  await p.evaluate(() => {
    const st = JSON.parse(localStorage.getItem('vetelrocho_state_v2'));
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    const todayIso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const y = new Date(d.getTime() - 86400000);
    const yIso = `${y.getFullYear()}-${pad(y.getMonth() + 1)}-${pad(y.getDate())}`;
    const months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
    const yLabel = `${y.getDate()} ${months[y.getMonth()]} ${y.getFullYear()}`;
    st.cashSession = {
      id: 'CAJA-MIX-TEST',
      date: yLabel,
      dateIso: yIso,
      openedAt: '09:00',
      openedBy: 'Carmen Ruiz',
      openingFloat: 150,
      isOpen: true,
      nextDayFloat: 150,
      movements: [
        { id: 'm2-open', dateIso: yIso, time: '09:00', type: 'opening', method: 'Efectivo', label: 'Fondo inicial', clientName: 'Clínica veterinaria El Rocho', docRef: '', amount: 150, by: 'Carmen Ruiz' },
        { id: 'm2-yday', dateIso: yIso, time: '19:00', type: 'payment', method: 'Efectivo', label: 'Vacuna ayer', clientName: 'Andrés Salgado', docRef: 'F-2', amount: 40, by: 'Carmen Ruiz' },
        { id: 'm2-urg', dateIso: todayIso, time: '00:14', type: 'payment', method: 'Efectivo', label: 'Urgencia madrugada 00:14', clientName: 'Elena Navarro', docRef: 'F-U2', amount: 85, by: 'Dra. Marta Gómez' },
        { id: 'm2-morn', dateIso: todayIso, time: '09:30', type: 'payment', method: 'Efectivo', label: 'Consulta mañana 09:30', clientName: 'Hugo Ramos', docRef: 'F-M2', amount: 60, by: 'Carmen Ruiz' },
      ],
    };
    localStorage.setItem('vetelrocho_state_v2', JSON.stringify(st));
  });
  await go('caja/Caja.html');
  await p.evaluate(() => document.fonts.ready);

  assert.equal(await p.isChecked('input[name="cash-split-mode"][value="split"]'), true, 'Con cobro diurno preselecciona Separar jornadas');
  assert.equal(await p.isChecked('.carry-mov-chk[data-mov-id="m2-urg"]'), false, 'Urgencia 00:14 queda desmarcada (pertenece al turno anterior)');
  assert.equal(await p.isChecked('.carry-mov-chk[data-mov-id="m2-morn"]'), true, 'Consulta 09:30 queda marcada para pasar a la caja de hoy');
  assert.equal(await p.locator('#close-counted-cash').inputValue(), '275.00', 'Cierre anterior excluye los 60 EUR de las 09:30 (150+40+85=275)');

  await p.selectOption('#close-staff-select', 'Carmen Ruiz');
  await p.click('#close-cash-submit-btn');

  // Tras cerrar separando jornadas: la caja de hoy debe abrirse automáticamente con 150 fondo + 60 mañana = 210 EUR
  const postSplitState = await p.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')));
  assert.equal(postSplitState.cashSession.isOpen, true, 'Caja de hoy abierta automáticamente tras cierre con traspaso');
  assert.equal(postSplitState.cashSession.movements.length, 2, 'Nueva caja contiene fondo inicial + movimiento traspasado');
  assert.equal(postSplitState.cashSession.movements[1].id, 'm2-morn', 'El movimiento traspasado es la consulta de las 09:30');
  assert.equal(postSplitState.cashClosings[0].closingMode, 'split', 'Último cierre registrado como split');
  assert.equal(postSplitState.cashClosings[0].expectedCash, 275, 'Último cierre cuadra en 275 EUR');
  assert.match(await p.innerText('#cash-kpi-grid'), /210,00\s*€/, 'KPI efectivo de hoy refleja 150 fondo + 60 traspasado = 210 €');

  // 4. Olvido de apertura (caja cerrada) + cobro con permiso manageCash (apertura en 1 clic) + normalización Metálico -> Efectivo
  await p.evaluate(() => {
    const st = JSON.parse(localStorage.getItem('vetelrocho_state_v2'));
    st.cashSession.isOpen = false;
    st.cashSession.nextDayFloat = 150;
    st.pendingCashMovements = [];
    localStorage.setItem('vetelrocho_state_v2', JSON.stringify(st));
  });
  await go('facturacion/Facturacion.html');
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => {
    // Abrir modal de cobro sobre una factura pendiente real
    const inv = state.invoices.find(i => !i.isDraft && (i.status === 'Pendiente' || i.status === 'Parcial'));
    openCheckoutModal({
      ownerClientId: inv.payerClientId,
      payerClientId: inv.payerClientId,
      currentDocId: inv.id,
      currentDocLabel: inv.id,
      currentAmount: getInvoicePending(inv),
    });
  });
  await p.waitForSelector('#checkout-modal:not([hidden])');
  assert.equal(await p.isVisible('#co-cash-status-box'), true, 'Modal de cobro muestra aviso de caja cerrada');
  assert.equal(await p.isChecked('#co-auto-open-cash'), true, 'Checkbox de apertura automática marcado por defecto');
  await p.fill('#co-auto-open-float', '120.00');
  await p.click('#checkout-form button[type="submit"]');
  await p.waitForSelector('#preview-modal:not([hidden])');
  assert.match(await p.innerText('#preview-modal'), /Caja de hoy abierta automáticamente con 120,00/, 'Recibo confirma apertura automática con fondo personalizado');

  const afterAutoOpen = await p.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')));
  assert.equal(afterAutoOpen.cashSession.isOpen, true, 'Caja abierta automáticamente al cobrar');
  assert.equal(afterAutoOpen.cashSession.openingFloat, 120, 'Fondo inicial respetado (120 €)');
  assert.equal(afterAutoOpen.cashSession.movements[1].method, 'Efectivo', 'Método Metálico normalizado a Efectivo en Caja');

  // 5. Olvido de apertura + cobro sin permiso manageCash (cola pendiente) + pago efectivo en Gastos con caja cerrada -> incorporación al abrir
  await p.evaluate(() => {
    const st = JSON.parse(localStorage.getItem('vetelrocho_state_v2'));
    st.cashSession.isOpen = false;
    st.pendingCashMovements = [];
    localStorage.setItem('vetelrocho_state_v2', JSON.stringify(st));
  });
  // Iniciar sesión como Veterinario (vet3, sin 2FA: puede cobrar, sin permiso manageCash)
  await loginAs('vet3');
  await go('facturacion/Facturacion.html');
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => {
    const inv = state.invoices.find(i => !i.isDraft && (i.status === 'Pendiente' || i.status === 'Parcial'));
    openCheckoutModal({
      ownerClientId: inv.payerClientId,
      payerClientId: inv.payerClientId,
      currentDocId: inv.id,
      currentDocLabel: inv.id,
      currentAmount: getInvoicePending(inv),
    });
  });
  await p.waitForSelector('#checkout-modal:not([hidden])');
  assert.match(await p.innerText('#co-cash-status-box'), /Pendientes de incorporar a Caja/, 'Usuario sin permiso manageCash ve aviso de cola pendiente');
  assert.equal(await p.locator('#co-auto-open-cash').count(), 0, 'Usuario sin permiso no ve checkbox de abrir caja');
  await p.click('#checkout-form button[type="submit"]');
  await p.waitForSelector('#preview-modal:not([hidden])');
  assert.match(await p.innerText('#preview-modal'), /Pendientes de incorporar a Caja/, 'Recibo confirma registro en cola pendiente');

  // Volver como Administrador y registrar un gasto pagado en efectivo con la caja cerrada
  await loginAs('principal');
  await go('gastos/Gastos.html');
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.isVisible('#sidebar-cash-alert-dot'), true, 'Indicador de pendientes visible en Gastos');
  assert.equal((await p.innerText('#sidebar-cash-alert-dot')).trim(), '1', 'Contador lateral marca 1 pendiente');

  await p.click('#add');
  await p.waitForSelector('#entry[open]');
  await p.fill('#supplier', 'Envialia Clínicas');
  await p.fill('#number', 'FV-CLOSED-CASH-01');
  await p.fill('#date', '2026-12-20');
  await p.selectOption('#concept', 'Otros servicios exteriores.');
  await p.selectOption('#paymentStatus', 'Pagada');
  await p.selectOption('#paymentMethod', 'Efectivo');
  assert.equal(await p.isVisible('#cashSyncHint'), true, 'Gastos muestra aviso de caja cerrada al elegir Efectivo');
  await p.fill('#lines .desc', 'Envío muestra urgente');
  await p.fill('#lines .price', '15');
  await p.click('#invoice button.primary');
  await p.waitForSelector('#entry', { state: 'hidden' });

  const afterClosedExp = await p.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')));
  assert.equal(afterClosedExp.pendingCashMovements.length, 2, 'Cola pendiente contiene cobro + gasto en efectivo (2)');

  // Ir a Caja y abrir nueva caja -> debe incorporar los 2 pendientes automáticamente
  await go('caja/Caja.html');
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.isVisible('#cash-pending-queue-card'), true, 'Tarjeta de movimientos pendientes visible en Caja');
  assert.match(await p.innerText('#cash-pending-queue-card'), /2 movimientos pendientes/, 'Muestra los 2 movimientos pendientes');
  await p.click('#pending-open-cash-btn');
  await p.waitForSelector('#open-cash-modal:not([hidden])');
  assert.equal(await p.isVisible('#ocm-pending-notice'), true, 'Modal de abrir caja avisa de los 2 movimientos a incorporar');
  await p.click('#open-cash-form button[type="submit"]');

  const afterIncorp = await p.evaluate(() => JSON.parse(localStorage.getItem('vetelrocho_state_v2')));
  assert.equal(afterIncorp.cashSession.isOpen, true, 'Caja abierta');
  assert.equal(afterIncorp.pendingCashMovements.length, 0, 'Cola pendiente vaciada tras apertura');
  assert.equal(afterIncorp.cashSession.movements.length, 3, 'Fondo inicial + 2 movimientos incorporados');
  assert.equal(await p.isVisible('#sidebar-cash-alert-dot'), false, 'Indicador lateral desaparece al incorporar pendientes');
  assert.match(await p.innerText('#cash-movements-list'), /Incorporado/, 'Movimientos incorporados muestran etiqueta Incorporado');

  // 6. Verificar evento configurable en Configuración -> Avisos -> Avisos internos
  await go('configuracion-avisos/ConfiguracionAvisos.html?tab=internos');
  await p.evaluate(() => document.fonts.ready);
  assert.match(await p.innerText('#bell-events-container'), /Caja abierta de jornada anterior/, 'Regla de aviso interno de Caja visible en Configuración -> Avisos');

  // 7. Varios turnos en el mismo día (Turno 1 -> aviso al abrir Turno 2 -> badges Turno 1 / Turno 2 en histórico e Informes)
  await go('caja/Caja.html');
  await p.evaluate(() => document.fonts.ready);
  await p.selectOption('#close-staff-select', 'Carmen Ruiz');
  await p.click('#close-cash-submit-btn');
  await p.click('#open-new-session-btn');
  await p.waitForSelector('#open-cash-modal:not([hidden])');
  assert.equal(await p.isVisible('#ocm-same-day-shift-notice'), true, 'Modal de abrir caja avisa de cierre ya existente hoy');
  assert.match(await p.innerText('#ocm-same-day-shift-notice'), /Turno 2/, 'Aviso indica explícitamente que se abrirá el Turno 2');
  assert.match(await p.innerText('#ocm-submit-btn'), /Abrir Turno 2/, 'Botón de envío cambia a Abrir Turno 2');
  await p.click('#open-cash-form button[type="submit"]');
  assert.equal(await p.isVisible('#cash-shift-pill'), true, 'Pestaña muestra insignia Turno 2');
  assert.equal((await p.innerText('#cash-shift-pill')).trim(), 'Turno 2', 'Insignia indica Turno 2');
  assert.match(await p.innerText('#close-cash-submit-btn'), /Cerrar Turno 2 de hoy/, 'Botón de cierre indica Cerrar Turno 2 de hoy');
  await p.selectOption('#close-staff-select', 'Dra. Marta Gómez');
  await p.click('#close-cash-submit-btn');
  await p.click('#cash-tab-history');
  const histShiftTxt = await p.innerText('#cash-closings-list');
  assert.match(histShiftTxt, /Turno 2/, 'Histórico etiqueta Turno 2');
  assert.match(histShiftTxt, /Turno 1/, 'Histórico etiqueta Turno 1 en el mismo día');

  // 8. Verificar informe de cierres de caja en Informes (incluyendo T1 / T2)
  await go('informes/Informes.html');
  await p.evaluate(() => document.fonts.ready);
  await p.click('#rtab-analisis');
  await p.waitForSelector('#rpanel-analisis:not([hidden])');
  await p.locator('[data-open-report="ops-cash"]').first().click();
  await p.waitForSelector('#report-runner-dialog[open]');
  const repTxt = await p.innerText('#report-runner-dialog');
  assert.match(repTxt, /Resumen de cierres y arqueos de caja/, 'Informe de arqueos de caja operativo');
  assert.match(repTxt, /T2/, 'Informe refleja turno T2 del mismo día');

  assert.equal(errors.length, 0, 'Errores detectados: ' + errors.join(' | '));
  console.log('TEST CASH OK: 8/8 bloques superados sin errores.');
} finally {
  await browser.close();
}
