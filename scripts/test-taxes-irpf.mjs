import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');

const server = spawn(process.execPath, ['prototype/server.mjs'], {
  env: { ...process.env, PORT: '4185' },
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 700));

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(14000);
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  const base = 'http://localhost:4185/';
  const go = (rel) => page.goto(new URL('screens/' + rel, base).href);
  const checkNoOverflow = async (label) => {
    for (const width of [1440, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(60);
      const ok = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      assert.equal(ok, true, `Sin desbordamiento horizontal en ${label} a ${width}px`);
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  };

  // Autenticar como administrador para acceder a Configuración -> Impuestos
  await go('inicio-sesion/IniciarSesion.html');
  await page.click('[data-account-id="principal"]');
  await page.fill('#login-password', 'AdminDemo2026!');
  await page.click('#login-submit-btn');
  await page.waitForURL(/AgendaPrincipal\.html/);

  // 1. Verificar menú lateral: Impuestos justo debajo de Avisos
  const navOrder = await page.evaluate(() =>
    [...document.querySelectorAll('#config-options-submenu a')].map((a) => a.textContent.trim())
  );
  const avisosIdx = navOrder.findIndex((t) => t.includes('Avisos'));
  const impuestosIdx = navOrder.findIndex((t) => t.includes('Impuestos'));
  assert.ok(avisosIdx >= 0 && impuestosIdx === avisosIdx + 1, `Impuestos debe ir justo debajo de Avisos (${JSON.stringify(navOrder)})`);

  // 2. Abrir Configuración -> Impuestos y probar las 3 pestañas + alta de IVA 5% y RE 0,62%
  await go('configuracion-impuestos/ConfiguracionImpuestos.html');
  await checkNoOverflow('ConfiguracionImpuestos');
  assert.equal(await page.textContent('#tax-count-iva'), '4');
  assert.equal(await page.textContent('#tax-count-re'), '4');
  assert.equal(await page.textContent('#tax-count-irpf'), '4');
  // Comprobar que el enlace a Reglas fiscales de la clínica abre en nueva pestaña
  assert.equal(await page.getAttribute('a[href*="ConfiguracionClinica.html?tab=actividades"]', 'target'), '_blank', 'Enlace Reglas fiscales abre en nueva pestaña');

  // Crear IVA 5%
  await page.click('#tax-new-btn');
  await page.fill('#tx-code', 'IVA5');
  await page.fill('#tx-rate', '5');
  await page.fill('#tx-name', 'IVA Temporal 5%');
  await page.click('#tax-editor-form button[type="submit"]');
  await page.waitForTimeout(150);
  assert.equal(await page.textContent('#tax-count-iva'), '5', 'Nuevo IVA 5% añadido');

  // Cambiar a pestaña RE y crear RE 0,62% vinculado a IVA 5%
  await page.click('#tax-tab-re');
  await page.click('#tax-new-btn');
  await page.fill('#tx-code', 'RE062');
  await page.fill('#tx-rate', '0.62');
  await page.fill('#tx-name', 'RE Temporal (IVA 5 %)');
  const iva5Opt = await page.evaluate(() => {
    const opts = [...document.querySelectorAll('#tx-linked-iva option')];
    return opts.find((o) => o.textContent.includes('5 %'))?.value || '';
  });
  assert.ok(iva5Opt, 'IVA 5 % disponible en selector de vínculo RE');
  await page.selectOption('#tx-linked-iva', iva5Opt);
  await page.click('#tax-editor-form button[type="submit"]');
  await page.waitForTimeout(150);
  assert.equal(await page.textContent('#tax-count-re'), '5', 'Nuevo RE 0,62% añadido');

  // Comprobar pestaña IRPF: Agrícolas/ganaderas y Módulos desactivados por defecto, y motor calcLinePricing
  await page.click('#tax-tab-irpf');
  await checkNoOverflow('ConfiguracionImpuestos (IRPF)');
  const defaultIrpfInactive = await page.evaluate(() => {
    const rates = JSON.parse(localStorage.getItem('vetelrocho_state_v2')).taxConfig.irpfRates;
    return {
      agrActive: rates.find(r => r.id === 'irpf-agr-2')?.active,
      modActive: rates.find(r => r.id === 'irpf-mod-1')?.active,
      prof15Active: rates.find(r => r.id === 'irpf-prof-15')?.active,
      prof7Active: rates.find(r => r.id === 'irpf-prof-7')?.active,
      rent19Active: rates.find(r => r.id === 'irpf-rent-19')?.active,
      zeroActive: rates.find(r => r.id === 'irpf-0')?.active,
    };
  });
  assert.deepEqual(defaultIrpfInactive, {
    agrActive: false,
    modActive: false,
    prof15Active: true,
    prof7Active: true,
    rent19Active: true,
    zeroActive: true,
  }, 'Agrícolas/ganaderas (2%) y Módulos (1%) deben venir desactivados por defecto');
  const engineCheck = await page.evaluate(() => {
    const p4 = calcLinePricing({ qty: 1, unitPrice: 104, iva: 4 });
    const p5 = calcLinePricing({ qty: 1, unitPrice: 105, iva: 5 });
    const re5 = getReForIvaRate(5);
    const re21 = getReForIvaRate(21);
    return { iva4: p4.iva, base4: Number(p4.netBase.toFixed(2)), iva5: p5.iva, base5: Number(p5.netBase.toFixed(2)), re5, re21 };
  });
  assert.deepEqual(engineCheck, { iva4: 4, base4: 100, iva5: 5, base5: 100, re5: 0.62, re21: 5.2 });

  // 3. Verificar propagación de IVA 5% a Servicios
  await go('servicios/Servicios.html');
  await page.click('#new-service-btn');
  const srvIvaOpts = await page.evaluate(() => [...document.querySelectorAll('#sv-iva option')].map((o) => o.value));
  assert.ok(srvIvaOpts.includes('5') && srvIvaOpts.includes('4'), `Servicios debe incluir 5% y 4% (${srvIvaOpts.join(',')})`);

  // 4. Verificar IRPF en Facturación: semilla, borrador Empresa, Serie única mixta, emisión inmutable, cobro y rectificativa
  await go('facturacion/Facturacion.html');
  await checkNoOverflow('Facturacion');

  // Comprobar F-2026-1038 (Protectora Huellas del Sur, 15% IRPF) y REC-DEMO-01 (Pagada con IRPF, 0 pendiente)
  const seedIrpfCheck = await page.evaluate(() => {
    const f1038 = state.invoices.find((i) => i.id === 'F-2026-1038');
    const br1038 = calcInvoiceBreakdown(f1038.items, f1038);
    const pend1038 = getInvoicePending(f1038);
    const rec1 = state.invoices.find((i) => i.id === 'REC-DEMO-01');
    const brRec1 = rec1 ? calcInvoiceBreakdown(rec1.items, rec1) : null;
    const pendRec1 = rec1 ? getInvoicePending(rec1) : null;
    return {
      f1038Irpf: br1038.irpfRate,
      f1038IrpfAmt: br1038.irpfAmount,
      f1038Total: Number(br1038.total.toFixed(2)),
      f1038Payable: br1038.payableTotal,
      pend1038,
      rec1Irpf: brRec1?.irpfRate,
      rec1Paid: rec1?.paidAmount,
      rec1Payable: brRec1?.payableTotal,
      pendRec1,
    };
  });
  assert.equal(seedIrpfCheck.f1038Irpf, 15, 'F-2026-1038 debe tener 15% IRPF');
  assert.equal(seedIrpfCheck.f1038Total, 312, 'F-2026-1038 total IVA incl. = 312 €');
  assert.equal(seedIrpfCheck.f1038Payable, Number((312 - seedIrpfCheck.f1038IrpfAmt).toFixed(2)));
  assert.equal(seedIrpfCheck.pend1038, seedIrpfCheck.f1038Payable, 'Pendiente F-2026-1038 = Total a pagar');
  assert.equal(seedIrpfCheck.rec1Irpf, 15, 'REC-DEMO-01 tiene 15% IRPF congelado');
  assert.equal(seedIrpfCheck.rec1Paid, seedIrpfCheck.rec1Payable, 'REC-DEMO-01 pagada por el líquido exacto');
  assert.equal(seedIrpfCheck.pendRec1, 0, 'REC-DEMO-01 pendiente = 0');

  // Crear cliente Empresa + borrador mixto en Serie única (Veterinaria 121 € + Tienda 24,20 €) y comprobar IRPF solo sobre Veterinaria
  const mixedCheck = await page.evaluate(() => {
    const cli = { id: 'cli-emp-test', name: 'Empresas Caninas S.L.', type: 'Empresa', dni: 'B12345678', applyIrpf: true, monthlyRecapBilling: false };
    state.clients.push(cli);
    const prevSep = state.clinic.separateSeriesByActivity;
    state.clinic.separateSeriesByActivity = false;
    const mixedDraft = {
      id: 'draft-mix-test', isDraft: true, activityId: 'vet', payerClientId: 'cli-emp-test', ownerClientId: 'cli-emp-test',
      items: [
        { desc: 'Consulta clínica', qty: 1, unitPrice: 121, iva: 21, activityId: 'vet' }, // base 100
        { desc: 'Pienso tienda', qty: 1, unitPrice: 24.2, iva: 21, activityId: 'shop' }, // base 20
      ],
    };
    const brMixed = calcInvoiceBreakdown(mixedDraft.items, mixedDraft);
    state.clinic.separateSeriesByActivity = prevSep;

    // Borrador independiente veterinario editable para probar emisión + inmutabilidad + cobro + rectificativa
    const indDraft = {
      id: 'draft-emp-ind', isDraft: true, activityId: 'vet', documentType: 'Borrador',
      date: getTodayIso(), origin: 'Consulta manual', ownerClientId: 'cli-emp-test', payerClientId: 'cli-emp-test',
      petId: null, petLabel: '—', status: 'Borrador', method: '—', paidAmount: 0,
      items: [
        { desc: 'Informe pericial veterinario', qty: 1, unitPrice: 121, iva: 21 }, // base 100, IVA 21, IRPF 15 -> a pagar 106
        { desc: 'Producto especial 4%', qty: 1, unitPrice: 104, iva: 4 }, // base 100, IVA 4, IRPF 15 -> a pagar 89
      ],
    };
    state.invoices.unshift(indDraft);
    saveState(state);
    return {
      mixedBase: Number(brMixed.base.toFixed(2)),
      mixedIrpfBase: Number(brMixed.irpfBase.toFixed(2)),
      mixedIrpfAmt: brMixed.irpfAmount,
      mixedPayable: brMixed.payableTotal,
    };
  });
  assert.equal(mixedCheck.mixedBase, 120, 'Base total mixta = 120 €');
  assert.equal(mixedCheck.mixedIrpfBase, 100, 'IRPF solo sobre base Veterinaria = 100 €');
  assert.equal(mixedCheck.mixedIrpfAmt, 15, 'Retención mixta = 15 €');
  assert.equal(mixedCheck.mixedPayable, 130.2, 'Total a pagar mixto = 145,20 - 15 = 130,20 €');

  // Recargar Facturación, abrir el borrador independiente, probar override de IRPF y emitir
  await page.reload();
  await page.click('article[data-invoice-id="draft-emp-ind"]');
  await page.waitForSelector('#doc-drawer[open]');
  const drawerTxt = await page.textContent('#doc-drawer-body');
  assert.ok(drawerTxt.includes('Base / IVA 4%'), 'Drawer muestra desglose dinámico IVA 4%');
  assert.ok(drawerTxt.includes('Retención IRPF (−15%)'), 'Drawer muestra retención IRPF −15%');
  assert.ok(drawerTxt.includes('195,00 €'), 'Total a pagar = 225 - 30 = 195,00 €');

  // Probar override manual a 7% y volver a Automático
  await page.selectOption('#dr-irpf-override', '7');
  await page.waitForTimeout(100);
  assert.ok((await page.textContent('#doc-drawer-body')).includes('Retención IRPF (−7%)'), 'Override manual a 7% funciona');
  await page.selectOption('#dr-irpf-override', '__auto__');
  await page.waitForTimeout(100);
  assert.ok((await page.textContent('#doc-drawer-body')).includes('Retención IRPF (−15%)'), 'Retorno a automático 15% funciona');

  // Emitir la factura y verificar congelación histórica al cambiar la clínica a 7% y Sociedad
  await page.click('#dr-emit-btn');
  await page.waitForTimeout(200);
  const emittedId = (await page.textContent('#doc-drawer-title')).trim();
  assert.ok(!emittedId.includes('Borrador'), `Factura emitida correctamente (${emittedId})`);

  const frozenCheck = await page.evaluate((id) => {
    const inv = state.invoices.find((x) => x.id === id);
    const before = calcInvoiceBreakdown(inv.items, inv);
    // Simular cambio posterior de forma jurídica a Sociedad y tipo 7%
    const prevForm = state.clinic.legalForm;
    state.clinic.legalForm = 'Sociedad mercantil / S.L. / S.L.P. (Impuesto sobre Sociedades)';
    const afterCompany = calcInvoiceBreakdown(inv.items, inv);
    state.clinic.legalForm = prevForm;
    return {
      frozen: !!inv.irpfFrozen,
      rateBefore: before.irpfRate,
      rateAfter: afterCompany.irpfRate,
      payableBefore: before.payableTotal,
      payableAfter: afterCompany.payableTotal,
    };
  }, emittedId);
  assert.deepEqual(frozenCheck, { frozen: true, rateBefore: 15, rateAfter: 15, payableBefore: 195, payableAfter: 195 });

  // Cobrar el importe líquido (195 €) desde el drawer y verificar estado Pagada y pendiente 0 €
  await page.click('#dr-pay-btn');
  await page.waitForSelector('#checkout-modal:not([hidden])');
  const coPaidVal = await page.inputValue('#co-paid-amount');
  assert.equal(coPaidVal, '195.00', 'Checkout propone cobrar el líquido exacto (195,00 €)');
  await page.click('#checkout-form button[type="submit"]');
  await page.waitForTimeout(250);
  await page.keyboard.press('Escape'); // cerrar recibo preview
  const afterPay = await page.evaluate((id) => {
    const inv = state.invoices.find((x) => x.id === id);
    return { status: inv.status, paid: inv.paidAmount, pending: getInvoicePending(inv) };
  }, emittedId);
  assert.deepEqual(afterPay, { status: 'Pagada', paid: 195, pending: 0 });

  // Verificar Rectificativa hereda el 15% IRPF de la factura emitida
  await page.reload();
  await page.fill('#invoice-search-input', emittedId);
  await page.waitForTimeout(100);
  await page.click(`article[data-invoice-id="${emittedId}"]`);
  await page.waitForSelector('#doc-drawer[open]');
  await page.click('#dr-rectify-btn');
  await page.waitForSelector('#rectify-dialog[open]');
  assert.ok((await page.textContent('#rect-series-preview')).includes('IRPF 15%'), 'Rectificativa muestra IRPF 15% heredado');
  await page.click('#rectify-form button[type="submit"]');
  await page.waitForTimeout(200);
  const rectCheck = await page.evaluate((origId) => {
    const rc = state.invoices.find((x) => x.corrects === origId);
    const br = rc ? calcInvoiceBreakdown(rc.items, rc) : null;
    return { found: !!rc, irpfRate: rc?.irpfRate, irpfAmt: br?.irpfAmount, payable: br?.payableTotal };
  }, emittedId);
  assert.equal(rectCheck.found, true, 'Factura rectificativa creada');
  assert.equal(rectCheck.irpfRate, 15, 'Rectificativa hereda irpfRate = 15');
  assert.equal(rectCheck.payable, -195, 'Rectificativa abona el líquido exacto (-195 €)');

  // Verificar Consulta / Visita (Protectora) muestra Retención IRPF (-15%) y Total a pagar
  await go('consulta-visita/ConsultaVisita.html?visitId=V-2026-0409&tab=billing');
  await checkNoOverflow('ConsultaVisita (Protectora IRPF)');
  const cvTaxTxt = await page.textContent('#visit-tax-breakdown');
  assert.ok(cvTaxTxt.includes('Retención IRPF (−15%)'), 'ConsultaVisita muestra Retención IRPF (−15%)');
  assert.ok(cvTaxTxt.includes('Total a pagar'), 'ConsultaVisita muestra Total a pagar');

  // Verificar Configuración -> Clínica -> Actividades enlaza con Impuestos y carga IRPF dinámico
  await go('configuracion-clinica/ConfiguracionClinica.html?tab=actividades');
  await checkNoOverflow('ConfiguracionClinica (Actividades)');
  const clinicIrpfText = await page.textContent('#act-vet-irpf');
  assert.ok(clinicIrpfText.includes('15 %') && clinicIrpfText.includes('7 %'), 'Clínica carga tipos IRPF dinámicos');

  // Descargar Libro de Ingresos CSV y comprobar columnas de IRPF y 4%
  await go('facturacion/Facturacion.html');
  await page.click('#income-book-pdf-btn');
  await page.waitForSelector('#income-book-dialog[open]');
  const [dlBookCsv] = await Promise.all([page.waitForEvent('download'), page.click('#income-book-download-csv')]);
  const bookCsvPath = await dlBookCsv.path();
  const bookCsvText = readFileSync(bookCsvPath, 'utf8');
  assert.ok(bookCsvText.includes('Base 4 %') && bookCsvText.includes('IVA 4 %'), 'Libro de Ingresos CSV incluye columnas dinámicas 4 %');
  assert.ok(bookCsvText.includes('Retención IRPF (%)') && bookCsvText.includes('Retención IRPF (€)') && bookCsvText.includes('Total a pagar'), 'Libro de Ingresos CSV incluye columnas IRPF y Total a pagar');

  // 5. Almacén -> Gastos: comprobar IVA 5% -> RE 0,62% y auto-IRPF de proveedor
  await go('gastos/Gastos.html');
  await checkNoOverflow('Gastos');
  await page.click('#add');
  await page.waitForSelector('#entry[open]');
  await page.selectOption('#activity', 'shop');
  await page.selectOption('#lines .line .rate', '5');
  await page.waitForTimeout(80);
  assert.equal(await page.inputValue('#lines .line .re'), '0.62', 'Gastos auto-sugiere RE 0,62 % para IVA 5 % en Tienda');
  // Seleccionar proveedor con IRPF 15% (Asesoría Fiscal VetGest)
  await page.selectOption('#activity', 'vet');
  await page.fill('#supplier', 'Asesoría Fiscal VetGest');
  await page.dispatchEvent('#supplier', 'change');
  await page.fill('#lines .line .price', '200');
  await page.dispatchEvent('#lines .line .price', 'input');
  await page.waitForTimeout(80);
  assert.equal(await page.inputValue('#retRate'), '15', 'Gastos auto-selecciona 15% IRPF del proveedor');
  assert.equal(await page.inputValue('#ret'), '30.00', 'Gastos auto-calcula 30,00 € de retención sobre 200 € base');
  await page.click('#entry [data-close]');

  // 6. Informes -> AEAT: comprobar Modelo 130 Casilla 06 (retenciones soportadas) y Modelo 347 Clave B
  await go('informes/Informes.html');
  await checkNoOverflow('Informes');
  await page.selectOption('#taxModelsPeriod', 'ALL');
  await page.waitForTimeout(100);
  const taxModelsTxt = await page.textContent('#taxModelsGrid');
  assert.ok(taxModelsTxt.includes('Retenciones IRPF soportadas (Cas. 06)'), 'Modelo 130 muestra Casilla 06 de retenciones IRPF soportadas');

  assert.deepEqual(errors, [], `Sin errores de consola ni runtime: ${errors.join(' | ')}`);
  console.log('TEST TAXES & IRPF: ALL CHECKS PASSED!');
} finally {
  await browser.close();
  server.kill();
}
