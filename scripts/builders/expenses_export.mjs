// Se serializa con la pantalla. Las bibliotecas solo se solicitan al descargar.
export async function exportBook(rows,period,sales,cash,attachments){
  function load(key,path){
    if(window[key])return;
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.onload=()=>resolve();script.onerror=reject;
      script.src='https://cdn.jsdelivr.net/npm/'+path;document.head.append(script);
    });
  }
  await Promise.all([load('ExcelJS','exceljs@4.4.0/dist/exceljs.min.js'),period&&load('JSZip','jszip@3.10.1/dist/jszip.min.js'),period&&load('jspdf','jspdf@3.0.4/dist/jspdf.umd.min.js')]);
  const book=new ExcelJS.Workbook();
  function sheet(name,head,lines){
    const s=book.addWorksheet(name,{views:[{state:'frozen',ySplit:1}]});s.addRows([head,...lines]);
    s.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};s.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF186763'}};
    s.columns.forEach(c=>{c.width=Math.min(60,Math.max(14,...c.values.filter(Boolean).map(v=>String(v).length+3)))});
  }
  const columns=['Fecha','Año fiscal','Trimestre fiscal','Tipo doc.','Operación','Factura','Proveedor','Actividad','Concepto IRPF','Pago','Medio'];
  const common=x=>[x.date,x.fy,x.fq,x.docType||'Factura ordinaria',x.operationType||'Nacional',x.number,x.supplier,x.activityName,x.concept,x.paymentStatus||'Pagada',x.paymentMethod||'—'];
  sheet('Libro de gastos',[...columns,'Bien de inversión','Base','IVA','Recargo','Retención','A pagar'],rows.map(x=>[...common(x),x.asset?'Sí':'No',x.base/100,x.vat/100,x.re/100,x.ret/100,x.total/100]));
  sheet('Líneas de gasto',[...columns,'Descripción','Cantidad','Bruto sin IVA','PVP con IVA','Base','IVA (%)','IVA','RE (%)','Recargo','Total antes de retención'],rows.flatMap(x=>x.lines.map(l=>[...common(x),l.desc,l.qty,l.price/100,(l.pvp??Math.round(l.price*(100+l.rate))/100)/100,l.base/100,l.rate,l.vat/100,l.reRate,l.re/100,l.total/100])));
  const assets=rows.filter(x=>x.asset);
  if(assets.length)sheet('Bienes de inversión',[...columns,'Descripción','Tipo de bien','% Amortización','Años regularización','Observaciones','Baja','Fecha de baja'],assets.map(x=>[...common(x),x.asset.assetDesc,x.asset.assetType,x.asset.amort,x.asset.yearsRE,x.asset.notes,x.asset.offDate?'Sí':'No',x.asset.offDate]));
  function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
  if(!period)return save(new Blob([await book.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'Gastos.xlsx');
  sheet('Facturas',['Fecha','Factura','Base','IVA','Total'],sales.map(x=>[x.date,x.number,x.base/100,x.vat/100,x.total/100]));
  sheet('Cobros',['Fecha factura','Factura','Medio','Cobrado acumulado'],sales.filter(x=>x.paid).map(x=>[x.date,x.number,x.method,x.paid/100]));
  sheet('Arqueos de caja',['Fecha','Cierre','Previsto','Contado','Diferencia','Total cobrado'],cash.map(x=>[x.date,x.id,x.expectedCash,x.countedCash,x.diff,x.totalCollected]));
  const zip=new JSZip();zip.file('Contabilidad.xlsx',await book.xlsx.writeBuffer());
  const eur=n=>(n/100).toFixed(2).replace('.',',')+' €',sum=(a,k)=>eur(a.reduce((n,x)=>n+x[k],0));
  function pdf(name,lines){
    const doc=new jspdf.jsPDF();let y=0;
    function start(){doc.setTextColor(22,99,96).setFontSize(16).text(name+' · '+period,15,20);doc.setFontSize(10).setTextColor(60).text('VetElRocho   /   Documento orientativo',15,28);y=42}
    start();for(const line of lines.length?lines:['Sin registros']){
      const parts=doc.splitTextToSize(line,179);if(y+parts.length*5>280){doc.addPage();start()}
      doc.text(parts,15,y);y+=parts.length*5+5;
    }
    zip.file(name+'.pdf',doc.output('arraybuffer'));
  }
  pdf('Resumen fiscal',['Ingresos sin IVA: '+sum(sales,'base'),'IVA repercutido: '+sum(sales,'vat'),'Gastos sin IVA: '+sum(rows,'base'),'IVA soportado: '+sum(rows,'vat'),'Recargo de equivalencia: '+sum(rows,'re'),'Retenciones en gastos: '+sum(rows,'ret'),'Cobros: acumulado de las facturas emitidas en el trimestre, no por fecha de pago.']);
  const line=x=>`${formatIsoDateEs(x.date)}  |  ${x.number}  |  Base ${eur(x.base)}  |  IVA ${eur(x.vat)}`;
  pdf('Facturas emitidas',sales.map(x=>`${line(x)}  |  Total ${eur(x.total)}`));
  pdf('Facturas de gastos',rows.map(x=>`${x.supplier} · ${x.activityName} · ${x.concept}${x.docType&&x.docType!=='Factura ordinaria'?' · '+x.docType:''}\n${line(x)}  |  RE ${eur(x.re)}  |  Ret. ${eur(x.ret)}  |  A pagar ${eur(x.total)}`));
  if(attachments && attachments.size){
    for(const x of rows){
      const att = attachments.get(x) || (x.attachment?.dataUrl ? x.attachment : null);
      if(!att || !att.dataUrl) continue;
      const base64 = String(att.dataUrl).split(',')[1];
      if(!base64) continue;
      const safeName = `${x.number || 'factura'}_${att.name || 'justificante'}`.replace(/[^\w.-]/g,'_');
      zip.file('Justificantes/' + safeName, base64, { base64: true });
    }
  }
  save(await zip.generateAsync({type:'blob'}),`Dossier-${period}.zip`);
}

// Libro anual de gastos en PDF (A4 horizontal) u hoja de cálculo (.xlsx),
// generado según la configuración de facturación de Configuración -> Clínica.
export async function exportAnnualExpensesBook({ format, year, rows, clinic, suppliers, allActivities, commonGroups }) {
  function load(key, path) {
    if (window[key]) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.onload = () => resolve();
      script.onerror = reject;
      script.src = 'https://cdn.jsdelivr.net/npm/' + path;
      document.head.append(script);
    });
  }

  const fmtDate = d => {
    if (!d) return '—';
    if (typeof formatIsoDateEs === 'function') return formatIsoDateEs(d);
    const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : String(d);
  };
  const eur = centsVal => ((Number(centsVal) || 0) / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const num = centsVal => Math.round(Number(centsVal) || 0) / 100;
  const sum = (list, key) => list.reduce((acc, item) => acc + (Number(item[key]) || 0), 0);
  const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  const cfg = clinic || {};
  const legalName = cfg.legalName || cfg.name || 'Clínica veterinaria';
  const tradeName = cfg.name || '';
  const cif = cfg.cif || '—';
  const fullAddress = [cfg.streetAddress, [cfg.postalCode, cfg.city].filter(Boolean).join(' '), cfg.province].filter(Boolean).join(' · ') || cfg.address || '';
  const legalForm = cfg.legalForm || 'Autónomo / Persona física (IRPF)';
  const isCompany = /Sociedad mercantil|Impuesto sobre Sociedades/i.test(legalForm);
  const isCB = /Comunidad de bienes|Sociedad civil/i.test(legalForm);
  const differentiatedSectors = !!cfg.differentiatedSectors;
  const separateSeries = !!cfg.separateSeriesByActivity;
  const periodicity = cfg.seriesPeriodicity === 'monthly' ? 'monthly' : 'annual';
  const commonRule = cfg.commonExpensesRule || 'Imputación directa por sector + prorrata general en comunes';
  const prorrata = Math.min(100, Math.max(0, Number(cfg.provisionalProrrata ?? 100)));
  const fiscalNotes = String(cfg.fiscalNotes || '').trim();

  const activities = Array.isArray(allActivities) ? allActivities : [];
  const activeActivities = activities.filter(a => a.enabled !== false);
  const groups = Array.isArray(commonGroups) ? commonGroups : [];

  const supMap = new Map();
  for (const s of (suppliers || [])) {
    if (s.name) supMap.set(s.name.trim().toLowerCase(), s);
    if (s.legalName) supMap.set(s.legalName.trim().toLowerCase(), s);
  }

  const ordered = [...(rows || [])].sort((a, b) =>
    (a.fq - b.fq) || String(a.date || '').localeCompare(String(b.date || '')) || String(a.number || '').localeCompare(String(b.number || ''))
  );

  const hasREActivity = !isCompany && activeActivities.some(a => a.ivaRegime === 'Recargo de equivalencia');
  const hasAnyRE = ordered.some(x => (x.re || 0) > 0);
  const showRE = hasREActivity || hasAnyRE;
  const splitBySector = differentiatedSectors || separateSeries;
  const conceptColLabel = isCompany ? 'Concepto de gasto' : 'Concepto IRPF';

  const bookTitle = isCompany
    ? `LIBRO REGISTRO ANUAL DE FACTURAS RECIBIDAS Y GASTOS · ${year}`
    : `LIBRO REGISTRO ANUAL DE COMPRAS, GASTOS Y FACTURAS RECIBIDAS · ${year}`;
  const bookSubtitle = isCompany
    ? `Impuesto sobre Sociedades (IS) e IVA · ${differentiatedSectors ? 'Sectores diferenciados de IVA' : 'Régimen general'}`
    : `${isCB ? 'IRPF (Atribución de rentas)' : 'IRPF (Estimación directa)'} e IVA · ${differentiatedSectors ? 'Sectores diferenciados de IVA' : 'Actividad unificada'}`;

  const enriched = ordered.map((x, idx) => {
    const sup = supMap.get(String(x.supplier || '').trim().toLowerCase());
    const act = activities.find(a => a.id === x.activity);
    const cg = groups.find(g => g.id === x.activity);
    const sectorKey = act ? act.id : (cg ? cg.id : (x.activity || '__unassigned__'));
    const sectorName = act ? act.name : (cg ? cg.name : (x.activityName || 'Sin asignar'));
    const cnaeIae = act
      ? [act.cnae ? 'CNAE ' + act.cnae : '', act.iae ? 'IAE ' + act.iae : ''].filter(Boolean).join(' / ')
      : (cg ? 'Común: ' + (cg.activityIds || []).map(id => activities.find(a => a.id === id)?.name || id).join(' + ') : '—');
    const ivaRegime = act ? (act.ivaRegime || 'Régimen general') : (cg ? 'Gasto común' : 'Sin asignar');
    const isNonDeductible = /no deducible/i.test(x.concept || '');

    let deductPct = 100;
    if (isNonDeductible) {
      deductPct = 0;
    } else if (act) {
      if (act.ivaRegime === 'Recargo de equivalencia' || act.ivaRegime === 'Exento / No sujeto') deductPct = 0;
      else if (differentiatedSectors && commonRule === 'Prorrata general única') deductPct = prorrata;
      else deductPct = 100;
    } else if (cg) {
      const members = (cg.activityIds || []).map(id => activities.find(a => a.id === id)).filter(Boolean);
      const allNonDed = members.length > 0 && members.every(m => m.ivaRegime === 'Recargo de equivalencia' || m.ivaRegime === 'Exento / No sujeto');
      const anyNonDed = members.some(m => m.ivaRegime === 'Recargo de equivalencia' || m.ivaRegime === 'Exento / No sujeto');
      if (allNonDed) deductPct = 0;
      else if (differentiatedSectors && (anyNonDed || prorrata < 100)) deductPct = prorrata;
      else deductPct = 100;
    } else {
      deductPct = 0;
    }

    const vatDed = Math.round((x.vat || 0) * deductPct / 100);
    const grossTotal = (x.base || 0) + (x.vat || 0) + (x.re || 0);
    return {
      order: idx + 1,
      raw: x,
      date: x.date,
      receiptDate: x.receiptDate || x.date,
      docType: x.docType || (x.isAmortization ? 'Asiento de amortización' : 'Factura ordinaria'),
      operationType: x.operationType || 'Nacional',
      paymentStatus: x.isAmortization ? 'No aplica' : (x.paymentStatus || 'Pagada'),
      paymentMethod: x.isAmortization ? '—' : (x.paymentMethod || '—'),
      fy: x.fy,
      fq: x.fq,
      month: +String(x.date || '').slice(5, 7) || 1,
      number: x.number,
      supplier: x.supplier,
      supplierCif: sup?.cif || '—',
      sectorKey,
      sectorName,
      cnaeIae,
      ivaRegime,
      concept: x.concept || '—',
      asset: x.asset || null,
      base: x.base || 0,
      vat: x.vat || 0,
      re: x.re || 0,
      ret: x.ret || 0,
      grossTotal,
      total: x.total || 0,
      deductPct,
      vatDed,
      lines: Array.isArray(x.lines) ? x.lines : [],
    };
  });

  // Agrupaciones
  const byQuarter = [1, 2, 3, 4].map(q => {
    const list = enriched.filter(r => r.fq === q);
    return {
      label: `${q}.º trimestre`,
      short: `T${q}`,
      count: list.length,
      base: sum(list, 'base'),
      vat: sum(list, 'vat'),
      re: sum(list, 're'),
      vatDed: sum(list, 'vatDed'),
      ret: sum(list, 'ret'),
      grossTotal: sum(list, 'grossTotal'),
      total: sum(list, 'total'),
    };
  });

  const byMonth = months.map((mName, i) => {
    const list = enriched.filter(r => r.month === i + 1);
    return {
      label: mName,
      count: list.length,
      base: sum(list, 'base'),
      vat: sum(list, 'vat'),
      re: sum(list, 're'),
      vatDed: sum(list, 'vatDed'),
      ret: sum(list, 'ret'),
      grossTotal: sum(list, 'grossTotal'),
      total: sum(list, 'total'),
    };
  });

  // Sectores en orden canónico (actividades activas, luego grupos comunes, luego otros/sin asignar)
  const sectorOrder = [];
  const seenKeys = new Set();
  for (const a of activeActivities) {
    sectorOrder.push({ key: a.id, name: a.name, ivaRegime: a.ivaRegime || 'Régimen general', cnaeIae: [a.cnae ? 'CNAE ' + a.cnae : '', a.iae ? 'IAE ' + a.iae : ''].filter(Boolean).join(' / ') });
    seenKeys.add(a.id);
  }
  for (const g of groups) {
    if (!seenKeys.has(g.id)) {
      sectorOrder.push({ key: g.id, name: g.name, ivaRegime: 'Gasto común', cnaeIae: 'Prorrata / común' });
      seenKeys.add(g.id);
    }
  }
  for (const r of enriched) {
    if (!seenKeys.has(r.sectorKey)) {
      sectorOrder.push({ key: r.sectorKey, name: r.sectorName, ivaRegime: r.ivaRegime, cnaeIae: r.cnaeIae });
      seenKeys.add(r.sectorKey);
    }
  }

  const bySector = sectorOrder
    .map(s => {
      const list = enriched.filter(r => r.sectorKey === s.key);
      return {
        ...s,
        rows: list,
        count: list.length,
        base: sum(list, 'base'),
        vat: sum(list, 'vat'),
        re: sum(list, 're'),
        vatDed: sum(list, 'vatDed'),
        ret: sum(list, 'ret'),
        grossTotal: sum(list, 'grossTotal'),
        total: sum(list, 'total'),
      };
    })
    .filter(s => s.count > 0 || activeActivities.some(a => a.id === s.key));

  // Resumen por concepto
  const conceptMap = new Map();
  for (const r of enriched) {
    const cur = conceptMap.get(r.concept) || { concept: r.concept, count: 0, base: 0, vat: 0, re: 0, ret: 0, total: 0 };
    cur.count += 1;
    cur.base += r.base;
    cur.vat += r.vat;
    cur.re += r.re;
    cur.ret += r.ret;
    cur.total += r.total;
    conceptMap.set(r.concept, cur);
  }
  const byConcept = [...conceptMap.values()].sort((a, b) => b.base - a.base);

  // Desglose por tipo de IVA (y sector si differentiatedSectors)
  const vatRates = [21, 10, 4, 0];
  const vatBreakdown = [];
  for (const rate of vatRates) {
    const matched = [];
    for (const r of enriched) {
      for (const l of r.lines) {
        if (Number(l.rate) === rate) matched.push({ r, l });
      }
    }
    if (!matched.length) continue;
    const base = matched.reduce((s, m) => s + (m.l.base || 0), 0);
    const vat = matched.reduce((s, m) => s + (m.l.vat || 0), 0);
    const re = matched.reduce((s, m) => s + (m.l.re || 0), 0);
    const vatDed = matched.reduce((s, m) => s + Math.round((m.l.vat || 0) * m.r.deductPct / 100), 0);
    vatBreakdown.push({ rate, linesCount: matched.length, base, vat, re, vatDed, total: base + vat + re });
  }

  const assets = enriched.filter(r => r.asset);

  const totals = {
    count: enriched.length,
    base: sum(enriched, 'base'),
    vat: sum(enriched, 'vat'),
    re: sum(enriched, 're'),
    vatDed: sum(enriched, 'vatDed'),
    ret: sum(enriched, 'ret'),
    grossTotal: sum(enriched, 'grossTotal'),
    total: sum(enriched, 'total'),
  };

  function saveBlob(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  const generatedDateStr = new Date().toLocaleDateString('es-ES');

  // ============================================================================
  // FORMATO 0: CSV ESTÁNDAR (UTF-8 BOM, separador ';' para Excel / Calc / AEAT)
  // ============================================================================
  if (format === 'csv') {
    const csvNum = centsVal => ((Math.round(Number(centsVal) || 0)) / 100).toFixed(2).replace('.', ',');
    const csvCell = v => {
      const s = String(v ?? '');
      const safe = /^[=+@]/.test(s) ? "'" + s : s;
      return /[;"\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
    };
    const headers = [
      'N.º orden', 'Ejercicio', 'Trimestre', 'Fecha factura', 'Fecha recepción',
      'Tipo documento', 'Operación', 'N.º factura', 'NIF / CIF proveedor', 'Proveedor',
      'Actividad / Sector', 'CNAE / IAE', 'Régimen IVA', conceptColLabel,
      'Bien de inversión', 'Pago', 'Medio', 'Base imponible', 'IVA soportado',
      ...(showRE ? ['Recargo eq.'] : []),
      ...(differentiatedSectors ? ['% Ded. IVA orient.', 'IVA deducible orient.'] : []),
      'Retención IRPF', 'Total factura', 'Total a pagar',
    ];
    const csvLines = [headers.map(csvCell).join(';')];
    for (const r of enriched) {
      csvLines.push([
        r.order, r.fy, 'T' + r.fq, fmtDate(r.date), fmtDate(r.receiptDate),
        r.docType, r.operationType, r.number, r.supplierCif === '—' ? '' : r.supplierCif, r.supplier,
        r.sectorName, r.cnaeIae === '—' ? '' : r.cnaeIae, r.ivaRegime, r.concept,
        r.asset ? 'Sí' : 'No', r.paymentStatus, r.paymentMethod === '—' ? '' : r.paymentMethod,
        csvNum(r.base), csvNum(r.vat),
        ...(showRE ? [csvNum(r.re)] : []),
        ...(differentiatedSectors ? [String(r.deductPct), csvNum(r.vatDed)] : []),
        csvNum(r.ret), csvNum(r.grossTotal), csvNum(r.total),
      ].map(csvCell).join(';'));
    }
    saveBlob(new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' }), `Libro_Gastos_Anual_${year}.csv`);
    return;
  }

  // ============================================================================
  // FORMATO 1: HOJA DE CÁLCULO (.xlsx)
  // ============================================================================
  if (format === 'xlsx') {
    await load('ExcelJS', 'exceljs@4.4.0/dist/exceljs.min.js');
    const wb = new ExcelJS.Workbook();
    wb.creator = tradeName || legalName || 'VetElRocho';
    wb.created = new Date();

    const usedNames = new Set();
    function safeSheetName(raw) {
      let base = String(raw || 'Hoja').replace(/[\\/*?:[\]]/g, '-').trim().slice(0, 31) || 'Hoja';
      let name = base;
      let idx = 2;
      while (usedNames.has(name.toLowerCase())) {
        const suffix = ` (${idx++})`;
        name = base.slice(0, 31 - suffix.length) + suffix;
      }
      usedNames.add(name.toLowerCase());
      return name;
    }

    function styleHeaderRow(row, color = 'FF004F88') {
      row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } };
    }
    function styleTotalRow(row) {
      row.font = { bold: true };
      row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAF2FA' } };
    }
    function autoFit(ws, moneyCols = []) {
      ws.columns.forEach((col, i) => {
        const maxLen = Math.max(12, ...col.values.filter(v => v !== null && v !== undefined).map(v => String(v).length + 3));
        col.width = Math.min(48, maxLen);
        if (moneyCols.includes(i + 1)) col.numFmt = '#,##0.00';
      });
    }

    // Hoja 1: Resumen anual y configuración aplicada
    const wsRes = wb.addWorksheet(safeSheetName('Resumen anual'));
    wsRes.addRow([bookTitle]);
    wsRes.getRow(1).font = { bold: true, size: 13, color: { argb: 'FF004F88' } };
    wsRes.addRow([bookSubtitle]);
    wsRes.getRow(2).font = { italic: true, color: { argb: 'FF586970' } };
    wsRes.addRow([]);

    const cfgHead = wsRes.addRow(['CONFIGURACIÓN FISCAL Y DE FACTURACIÓN APLICADA', 'VALOR']);
    styleHeaderRow(cfgHead);
    const cfgRows = [
      ['Titular / Razón social', legalName],
      ['Nombre comercial', tradeName || '—'],
      ['NIF / CIF', cif],
      ['Domicilio fiscal', fullAddress || '—'],
      ['Ejercicio fiscal', String(year)],
      ['Fecha de generación', generatedDateStr],
      ['Forma jurídica', legalForm],
      ['Organización de series', separateSeries ? 'Series diferenciadas por actividad' : 'Serie única'],
      ['Periodicidad de series', periodicity === 'monthly' ? 'Mensual (reinicio por mes)' : 'Anual (continua por ejercicio)'],
      ['Sectores diferenciados de IVA', differentiatedSectors ? 'Sí (Art. 9.1º.c y 101 LIVA)' : 'No'],
    ];
    if (differentiatedSectors) {
      cfgRows.push(['Criterio de gastos comunes', commonRule]);
      cfgRows.push(['Prorrata provisional (%)', prorrata + ' %']);
    }
    if (fiscalNotes) cfgRows.push(['Notas fiscales / asesoría', fiscalNotes]);
    cfgRows.forEach(r => wsRes.addRow(r));
    wsRes.addRow([]);

    const actHead = wsRes.addRow(['ACTIVIDADES ECONÓMICAS ACTIVAS', 'Principal', 'CNAE', 'IAE / Sección', 'Régimen IVA', 'IVA habitual', 'Régimen directo', 'Serie']);
    styleHeaderRow(actHead);
    for (const a of activeActivities) {
      wsRes.addRow([a.name, a.isPrimary ? 'Sí' : 'No', a.cnae || '—', [a.iae, a.iaeSection].filter(Boolean).join(' · ') || '—', a.ivaRegime || '—', a.defaultIva || '—', a.directTaxRegime || '—', separateSeries ? (a.invoicePrefix || '—') : (cfg.invoicePrefix || '—')]);
    }
    wsRes.addRow([]);

    // Resumen por trimestres
    const qHeaders = ['TRIMESTRE FISCAL', 'Facturas', 'Base imponible', 'IVA soportado', ...(showRE ? ['Recargo eq.'] : []), ...(differentiatedSectors ? ['IVA deducible orient.'] : []), 'Retención IRPF', 'Total factura', 'Total a pagar'];
    const qHeadRow = wsRes.addRow(qHeaders);
    styleHeaderRow(qHeadRow);
    for (const qItem of byQuarter) {
      wsRes.addRow([qItem.label, qItem.count, num(qItem.base), num(qItem.vat), ...(showRE ? [num(qItem.re)] : []), ...(differentiatedSectors ? [num(qItem.vatDed)] : []), num(qItem.ret), num(qItem.grossTotal), num(qItem.total)]);
    }
    const qTotRow = wsRes.addRow(['TOTAL ANUAL ' + year, totals.count, num(totals.base), num(totals.vat), ...(showRE ? [num(totals.re)] : []), ...(differentiatedSectors ? [num(totals.vatDed)] : []), num(totals.ret), num(totals.grossTotal), num(totals.total)]);
    styleTotalRow(qTotRow);
    wsRes.addRow([]);

    // Resumen mensual cuando la periodicidad es mensual
    if (periodicity === 'monthly') {
      const mHeadRow = wsRes.addRow(['RESUMEN MENSUAL (FECHA FACTURA)', 'Facturas', 'Base imponible', 'IVA soportado', ...(showRE ? ['Recargo eq.'] : []), ...(differentiatedSectors ? ['IVA deducible orient.'] : []), 'Retención IRPF', 'Total factura', 'Total a pagar']);
      styleHeaderRow(mHeadRow, 'FF186763');
      for (const mItem of byMonth) {
        wsRes.addRow([mItem.label, mItem.count, num(mItem.base), num(mItem.vat), ...(showRE ? [num(mItem.re)] : []), ...(differentiatedSectors ? [num(mItem.vatDed)] : []), num(mItem.ret), num(mItem.grossTotal), num(mItem.total)]);
      }
      wsRes.addRow([]);
    }

    // Resumen por sector / actividad cuando hay sectores o series diferenciadas
    if (splitBySector) {
      const sHeadRow = wsRes.addRow(['ACTIVIDAD / SECTOR', 'Régimen IVA', 'Facturas', 'Base imponible', 'IVA soportado', ...(showRE ? ['Recargo eq.'] : []), ...(differentiatedSectors ? ['IVA deducible orient.'] : []), 'Retención IRPF', 'Total a pagar']);
      styleHeaderRow(sHeadRow);
      for (const s of bySector) {
        wsRes.addRow([s.name, s.ivaRegime, s.count, num(s.base), num(s.vat), ...(showRE ? [num(s.re)] : []), ...(differentiatedSectors ? [num(s.vatDed)] : []), num(s.ret), num(s.total)]);
      }
      wsRes.addRow([]);
    }

    // Resumen por concepto
    const cHeadRow = wsRes.addRow([conceptColLabel.toUpperCase(), 'Facturas', 'Base imponible', 'IVA soportado', ...(showRE ? ['Recargo eq.'] : []), 'Retención IRPF', 'Total a pagar']);
    styleHeaderRow(cHeadRow);
    for (const c of byConcept) {
      wsRes.addRow([c.concept, c.count, num(c.base), num(c.vat), ...(showRE ? [num(c.re)] : []), num(c.ret), num(c.total)]);
    }
    wsRes.addRow([]);
    wsRes.addRow(['Nota: Documento generado conforme a la configuración de facturación de la clínica. Los importes de prorrata e IVA deducible son orientativos y deben ser validados por asesoría fiscal.']);
    autoFit(wsRes);

    // Helper para hojas de registro (unificado o por sector)
    function addRegisterSheet(name, list, includeSectorCols) {
      const ws = wb.addWorksheet(safeSheetName(name), { views: [{ state: 'frozen', ySplit: 1 }] });
      const headers = [
        'N.º orden', 'Ejercicio', 'Trimestre', 'Fecha factura', 'Fecha recepción', 'Tipo documento', 'Operación', 'N.º factura', 'NIF / CIF proveedor', 'Proveedor',
        ...(includeSectorCols ? ['Actividad / Sector', 'CNAE / IAE', 'Régimen IVA'] : []),
        conceptColLabel, 'Bien de inversión', 'Pago', 'Medio', 'Base imponible', 'IVA soportado',
        ...(showRE ? ['Recargo eq.'] : []),
        ...(differentiatedSectors ? ['% Ded. IVA orient.', 'IVA deducible orient.'] : []),
        'Retención IRPF', 'Total factura', 'Total a pagar',
      ];
      const hRow = ws.addRow(headers);
      styleHeaderRow(hRow);
      const moneyIndices = [];
      headers.forEach((h, i) => {
        if (/Base|IVA soportado|Recargo|IVA deducible|Retención|Total/.test(h)) moneyIndices.push(i + 1);
      });
      list.forEach((r, idx) => {
        ws.addRow([
          includeSectorCols ? r.order : idx + 1,
          r.fy,
          'T' + r.fq,
          fmtDate(r.date),
          fmtDate(r.receiptDate),
          r.docType,
          r.operationType,
          r.number,
          r.supplierCif,
          r.supplier,
          ...(includeSectorCols ? [r.sectorName, r.cnaeIae, r.ivaRegime] : []),
          r.concept,
          r.asset ? 'Sí' : 'No',
          r.paymentStatus,
          r.paymentMethod,
          num(r.base),
          num(r.vat),
          ...(showRE ? [num(r.re)] : []),
          ...(differentiatedSectors ? [r.deductPct, num(r.vatDed)] : []),
          num(r.ret),
          num(r.grossTotal),
          num(r.total),
        ]);
      });
      if (list.length) {
        const blanksBeforeMoney = headers.indexOf('Base imponible') - 1;
        const totRow = ws.addRow([
          'TOTAL',
          ...Array(Math.max(0, blanksBeforeMoney)).fill(''),
          num(sum(list, 'base')),
          num(sum(list, 'vat')),
          ...(showRE ? [num(sum(list, 're'))] : []),
          ...(differentiatedSectors ? ['', num(sum(list, 'vatDed'))] : []),
          num(sum(list, 'ret')),
          num(sum(list, 'grossTotal')),
          num(sum(list, 'total')),
        ]);
        styleTotalRow(totRow);
      } else {
        ws.addRow(['Sin facturas registradas en este bloque durante el ejercicio ' + year]);
      }
      autoFit(ws, moneyIndices);
    }

    // Hoja 2: Libro anual completo
    addRegisterSheet('Libro anual gastos', enriched, true);

    // Hojas por sector / actividad cuando aplica
    if (splitBySector) {
      for (const s of bySector) {
        const prefix = differentiatedSectors && s.ivaRegime !== 'Gasto común' ? 'Sector - ' : '';
        addRegisterSheet(prefix + s.name, s.rows, false);
      }
    }

    // Hoja Desglose por tipos de IVA
    const wsVat = wb.addWorksheet(safeSheetName('Desglose IVA'), { views: [{ state: 'frozen', ySplit: 1 }] });
    const vatHeaders = ['Tipo IVA (%)', 'Líneas', 'Base imponible', 'Cuota IVA', ...(showRE ? ['Recargo eq.'] : []), ...(differentiatedSectors ? ['IVA deducible orient.'] : []), 'Total con impuestos'];
    styleHeaderRow(wsVat.addRow(vatHeaders));
    for (const v of vatBreakdown) {
      wsVat.addRow([v.rate + ' %', v.linesCount, num(v.base), num(v.vat), ...(showRE ? [num(v.re)] : []), ...(differentiatedSectors ? [num(v.vatDed)] : []), num(v.total)]);
    }
    const vatMoneyCols = [3, 4, ...(showRE ? [5] : []), ...(differentiatedSectors ? [showRE ? 6 : 5] : []), vatHeaders.length];
    autoFit(wsVat, vatMoneyCols);

    // Hoja Líneas de gasto
    const wsLines = wb.addWorksheet(safeSheetName('Líneas de gasto'), { views: [{ state: 'frozen', ySplit: 1 }] });
    const lineHeaders = ['N.º orden', 'Fecha', 'Trimestre', 'N.º factura', 'Proveedor', 'Actividad / Sector', conceptColLabel, 'Descripción', 'Cantidad', 'Bruto sin IVA', 'PVP con IVA', 'Base', 'IVA (%)', 'Cuota IVA', ...(showRE ? ['RE (%)', 'Cuota RE'] : []), 'Total línea'];
    styleHeaderRow(wsLines.addRow(lineHeaders));
    for (const r of enriched) {
      for (const l of r.lines) {
        wsLines.addRow([
          r.order, fmtDate(r.date), 'T' + r.fq, r.number, r.supplier, r.sectorName, r.concept,
          l.desc || '', l.qty, num(l.price), num(l.pvp ?? Math.round(l.price * (100 + l.rate) / 100)),
          num(l.base), l.rate, num(l.vat), ...(showRE ? [l.reRate || 0, num(l.re)] : []), num(l.total),
        ]);
      }
    }
    const lineMoneyCols = [10, 11, 12, 14, ...(showRE ? [16, 17] : [15])];
    autoFit(wsLines, lineMoneyCols);

    // Hoja Bienes de inversión (siempre presente en libro anual)
    const wsAssets = wb.addWorksheet(safeSheetName('Bienes de inversión'), { views: [{ state: 'frozen', ySplit: 1 }] });
    const assetHeaders = ['N.º orden', 'Fecha adquisición', 'Trimestre', 'N.º factura', 'NIF / CIF proveedor', 'Proveedor', 'Actividad / Sector', 'Descripción del bien', 'Tipo de bien', 'Base adquisición', 'IVA soportado', '% Amortización', 'Amort. anual orient.', 'Años regularización', 'Estado', 'Fecha de baja', 'Observaciones'];
    styleHeaderRow(wsAssets.addRow(assetHeaders), 'FF186763');
    if (assets.length) {
      assets.forEach((r, idx) => {
        const annualAmort = Math.round(r.base * (Number(r.asset.amort) || 0) / 100);
        wsAssets.addRow([
          idx + 1, fmtDate(r.date), 'T' + r.fq, r.number, r.supplierCif, r.supplier, r.sectorName,
          r.asset.assetDesc || '', r.asset.assetType || '', num(r.base), num(r.vat),
          Number(r.asset.amort) || 0, num(annualAmort), Number(r.asset.yearsRE) || 0,
          r.asset.offDate ? 'Baja' : 'Activo', r.asset.offDate ? fmtDate(r.asset.offDate) : '', r.asset.notes || '',
        ]);
      });
    } else {
      wsAssets.addRow(['Sin bienes de inversión registrados en el ejercicio ' + year]);
    }
    autoFit(wsAssets, [10, 11, 13]);

    const buf = await wb.xlsx.writeBuffer();
    saveBlob(
      new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
      `Libro_Gastos_Anual_${year}.xlsx`
    );
    return;
  }

  // ============================================================================
  // FORMATO 2: PDF VECTORIAL (A4 HORIZONTAL · 297 x 210 mm)
  // ============================================================================
  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const doc = new jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.setProperties({ title: bookTitle, creator: tradeName || legalName || 'VetElRocho' });

  const PAGE_W = 297;
  const PAGE_H = 210;
  const ML = 12;
  const MR = 12;
  const USABLE_W = PAGE_W - ML - MR; // 273 mm
  const MAX_Y = PAGE_H - 16;
  let y = 0;

  function drawPageHeader() {
    doc.setFillColor(0, 79, 136);
    doc.rect(0, 0, PAGE_W, 17, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(11.5).setTextColor(255, 255, 255);
    doc.text(bookTitle, ML, 7.8);
    doc.setFont('helvetica', 'normal').setFontSize(8.2).setTextColor(218, 234, 248);
    doc.text(bookSubtitle, ML, 13.2);
    doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(255, 255, 255);
    doc.text(tradeName || legalName, PAGE_W - MR, 7.8, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(218, 234, 248);
    doc.text(`NIF/CIF ${cif} · Generado ${generatedDateStr}`, PAGE_W - MR, 13.2, { align: 'right' });
    doc.setTextColor(33, 53, 59);
    y = 23;
  }

  function ensureSpace(h) {
    if (y + h > MAX_Y) {
      doc.addPage();
      drawPageHeader();
      return true;
    }
    return false;
  }

  function sectionTitle(title, subtitle = '') {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold').setFontSize(10.5).setTextColor(0, 79, 136);
    doc.text(title, ML, y);
    if (subtitle) {
      doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(88, 105, 112);
      doc.text(subtitle, PAGE_W - MR, y, { align: 'right' });
    }
    y += 2;
    doc.setDrawColor(200, 214, 224).setLineWidth(0.3);
    doc.line(ML, y, PAGE_W - MR, y);
    y += 4;
    doc.setTextColor(33, 53, 59);
  }

  function drawTable(columns, bodyRows, opts = {}) {
    const fontSize = opts.fontSize || 7.6;
    const lineH = opts.lineH || 3.6;
    const padV = 1.6;
    const padH = 1.5;

    function drawHead() {
      doc.setFillColor(236, 243, 249);
      doc.rect(ML, y, USABLE_W, 6.5, 'F');
      doc.setFont('helvetica', 'bold').setFontSize(fontSize).setTextColor(24, 56, 82);
      let x = ML;
      for (const col of columns) {
        const align = col.align || 'left';
        const tx = align === 'right' ? x + col.w - padH : x + padH;
        doc.text(col.label, tx, y + 4.4, { align });
        x += col.w;
      }
      doc.setDrawColor(190, 206, 220).setLineWidth(0.25);
      doc.line(ML, y + 6.5, ML + USABLE_W, y + 6.5);
      y += 6.5;
    }

    ensureSpace(14);
    drawHead();

    bodyRows.forEach((row, rIdx) => {
      const isTotal = !!(row && row._total);
      const cells = Array.isArray(row) ? row : row.cells;
      doc.setFont('helvetica', isTotal ? 'bold' : 'normal').setFontSize(fontSize);
      const wrapped = columns.map((col, cIdx) => {
        const txt = String(cells[cIdx] ?? '');
        return doc.splitTextToSize(txt, Math.max(6, col.w - padH * 2));
      });
      const maxLines = Math.max(1, ...wrapped.map(w => w.length));
      const rowH = maxLines * lineH + padV * 2;

      if (y + rowH > MAX_Y) {
        doc.addPage();
        drawPageHeader();
        drawHead();
        doc.setFont('helvetica', isTotal ? 'bold' : 'normal').setFontSize(fontSize);
      }

      if (isTotal) {
        doc.setFillColor(232, 242, 252);
        doc.rect(ML, y, USABLE_W, rowH, 'F');
      } else if (rIdx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(ML, y, USABLE_W, rowH, 'F');
      }

      doc.setTextColor(isTotal ? 0 : 33, isTotal ? 65 : 53, isTotal ? 115 : 59);
      let x = ML;
      columns.forEach((col, cIdx) => {
        const align = col.align || 'left';
        const tx = align === 'right' ? x + col.w - padH : x + padH;
        wrapped[cIdx].forEach((part, lIdx) => {
          doc.text(part, tx, y + padV + lineH * (lIdx + 0.78), { align });
        });
        x += col.w;
      });
      doc.setDrawColor(220, 227, 232).setLineWidth(0.18);
      doc.line(ML, y + rowH, ML + USABLE_W, y + rowH);
      y += rowH;
    });
    y += 4;
  }

  drawPageHeader();

  // Bloque 1: Ficha fiscal y configuración aplicada
  sectionTitle('1. Identificación fiscal y configuración de facturación aplicada', `Ejercicio ${year}`);
  const leftMeta = [
    `Titular / Razón social: ${legalName}`,
    tradeName && tradeName !== legalName ? `Nombre comercial: ${tradeName}` : '',
    `NIF / CIF: ${cif}`,
    fullAddress ? `Domicilio: ${fullAddress}` : '',
    `Facturas en el libro: ${totals.count} · Bienes de inversión: ${assets.length}`,
  ].filter(Boolean);
  const rightMeta = [
    `Forma jurídica: ${legalForm}`,
    `Series: ${separateSeries ? 'Diferenciadas por actividad' : 'Serie única'} · Periodicidad: ${periodicity === 'monthly' ? 'Mensual' : 'Anual'}`,
    `Sectores diferenciados IVA: ${differentiatedSectors ? `Sí (prorrata comunes ${prorrata} % · ${commonRule})` : 'No'}`,
    `Actividades activas: ${activeActivities.map(a => `${a.name} (${a.ivaRegime})`).join(' · ') || '—'}`,
    fiscalNotes ? `Notas fiscales: ${fiscalNotes}` : '',
  ].filter(Boolean);

  const boxStartY = y;
  doc.setFont('helvetica', 'normal').setFontSize(8);
  const leftLines = leftMeta.flatMap(t => doc.splitTextToSize(t, 126));
  const rightLines = rightMeta.flatMap(t => doc.splitTextToSize(t, 134));
  const metaH = Math.max(leftLines.length, rightLines.length) * 4.1 + 5;
  doc.setFillColor(246, 249, 252);
  doc.setDrawColor(210, 222, 232);
  doc.roundedRect(ML, boxStartY, USABLE_W, metaH, 1.5, 1.5, 'FD');
  doc.setTextColor(33, 53, 59);
  leftLines.forEach((line, i) => doc.text(line, ML + 3, boxStartY + 4.5 + i * 4.1));
  rightLines.forEach((line, i) => doc.text(line, ML + 134, boxStartY + 4.5 + i * 4.1));
  y = boxStartY + metaH + 5;

  // Bloque 2: Resumen anual por trimestre (y mensual si periodicidad mensual)
  sectionTitle('2. Resumen anual por trimestres fiscales', 'Importes en euros');
  const qCols = [
    { label: 'Trimestre', w: 0 },
    { label: 'Facturas', w: 20, align: 'right' },
    { label: 'Base imponible', w: 31, align: 'right' },
    { label: 'IVA soportado', w: 29, align: 'right' },
    ...(showRE ? [{ label: 'Recargo eq.', w: 25, align: 'right' }] : []),
    ...(differentiatedSectors ? [{ label: 'IVA ded. orient.', w: 30, align: 'right' }] : []),
    { label: 'Retención IRPF', w: 27, align: 'right' },
    { label: 'Total factura', w: 30, align: 'right' },
    { label: 'Total a pagar', w: 30, align: 'right' },
  ];
  qCols[0].w = USABLE_W - qCols.slice(1).reduce((a, c) => a + c.w, 0);

  drawTable(qCols, [
    ...byQuarter.map(qItem => [
      qItem.label, String(qItem.count), eur(qItem.base), eur(qItem.vat),
      ...(showRE ? [eur(qItem.re)] : []),
      ...(differentiatedSectors ? [eur(qItem.vatDed)] : []),
      eur(qItem.ret), eur(qItem.grossTotal), eur(qItem.total),
    ]),
    {
      _total: true,
      cells: [
        `TOTAL EJERCICIO ${year}`, String(totals.count), eur(totals.base), eur(totals.vat),
        ...(showRE ? [eur(totals.re)] : []),
        ...(differentiatedSectors ? [eur(totals.vatDed)] : []),
        eur(totals.ret), eur(totals.grossTotal), eur(totals.total),
      ],
    },
  ]);

  if (periodicity === 'monthly') {
    sectionTitle('2b. Resumen mensual (según periodicidad mensual configurada)', 'Agrupado por mes de fecha de factura');
    drawTable(qCols, [
      ...byMonth.filter(m => m.count > 0).map(mItem => [
        mItem.label, String(mItem.count), eur(mItem.base), eur(mItem.vat),
        ...(showRE ? [eur(mItem.re)] : []),
        ...(differentiatedSectors ? [eur(mItem.vatDed)] : []),
        eur(mItem.ret), eur(mItem.grossTotal), eur(mItem.total),
      ]),
    ]);
  }

  // Bloque 3: Resumen por sector / actividad (cuando aplica) y por tipos de IVA
  let nextSec = 3;
  if (splitBySector) {
    sectionTitle(`${nextSec++}. Resumen por actividad económica / sector`, differentiatedSectors ? `Sectores diferenciados · Prorrata comunes ${prorrata} %` : 'Series diferenciadas por actividad');
    const secCols = [
      { label: 'Actividad / Sector', w: 56 },
      { label: 'Régimen IVA', w: 40 },
      { label: 'Fact.', w: 15, align: 'right' },
      { label: 'Base', w: 30, align: 'right' },
      { label: 'IVA sop.', w: 28, align: 'right' },
      ...(showRE ? [{ label: 'RE', w: 24, align: 'right' }] : []),
      ...(differentiatedSectors ? [{ label: 'IVA ded. orient.', w: 28, align: 'right' }] : []),
      { label: 'Retención', w: 25, align: 'right' },
      { label: 'Total a pagar', w: 0, align: 'right' },
    ];
    secCols[secCols.length - 1].w = USABLE_W - secCols.slice(0, -1).reduce((a, c) => a + c.w, 0);
    drawTable(secCols, [
      ...bySector.map(s => [
        s.name, s.ivaRegime, String(s.count), eur(s.base), eur(s.vat),
        ...(showRE ? [eur(s.re)] : []),
        ...(differentiatedSectors ? [eur(s.vatDed)] : []),
        eur(s.ret), eur(s.total),
      ]),
      {
        _total: true,
        cells: [
          'TOTAL', '', String(totals.count), eur(totals.base), eur(totals.vat),
          ...(showRE ? [eur(totals.re)] : []),
          ...(differentiatedSectors ? [eur(totals.vatDed)] : []),
          eur(totals.ret), eur(totals.total),
        ],
      },
    ]);
  }

  // Desglose por tipos de IVA y conceptos
  if (vatBreakdown.length) {
    sectionTitle(`${nextSec++}. Desglose anual por tipos de IVA`, 'Suma de líneas de factura');
    const vCols = [
      { label: 'Tipo IVA', w: 34 },
      { label: 'Líneas', w: 24, align: 'right' },
      { label: 'Base imponible', w: 44, align: 'right' },
      { label: 'Cuota IVA', w: 42, align: 'right' },
      ...(showRE ? [{ label: 'Recargo eq.', w: 38, align: 'right' }] : []),
      ...(differentiatedSectors ? [{ label: 'IVA ded. orient.', w: 42, align: 'right' }] : []),
      { label: 'Total con impuestos', w: 0, align: 'right' },
    ];
    vCols[vCols.length - 1].w = USABLE_W - vCols.slice(0, -1).reduce((a, c) => a + c.w, 0);
    drawTable(vCols, vatBreakdown.map(v => [
      v.rate + ' %', String(v.linesCount), eur(v.base), eur(v.vat),
      ...(showRE ? [eur(v.re)] : []),
      ...(differentiatedSectors ? [eur(v.vatDed)] : []),
      eur(v.total),
    ]));
  }

  if (byConcept.length) {
    sectionTitle(`${nextSec++}. Resumen anual por ${conceptColLabel.toLowerCase()}`, `${byConcept.length} conceptos`);
    const cCols = [
      { label: conceptColLabel, w: showRE ? 115 : 132 },
      { label: 'Facturas', w: 20, align: 'right' },
      { label: 'Base imponible', w: 32, align: 'right' },
      { label: 'IVA soportado', w: 30, align: 'right' },
      ...(showRE ? [{ label: 'Recargo eq.', w: 24, align: 'right' }] : []),
      { label: 'Retención', w: 26, align: 'right' },
      { label: 'Total a pagar', w: 0, align: 'right' },
    ];
    cCols[cCols.length - 1].w = USABLE_W - cCols.slice(0, -1).reduce((a, c) => a + c.w, 0);
    drawTable(cCols, byConcept.map(c => [
      c.concept, String(c.count), eur(c.base), eur(c.vat),
      ...(showRE ? [eur(c.re)] : []),
      eur(c.ret), eur(c.total),
    ]));
  }

  // Bloque principal: Registro cronológico de facturas recibidas
  function makeRegisterCols(includeActivity) {
    const cols = [
      { label: 'N.º', w: 9, align: 'right' },
      { label: 'Fecha / Trim.', w: 22 },
      { label: 'N.º factura', w: 24 },
      { label: 'Proveedor / NIF', w: includeActivity ? 40 : 46 },
      ...(includeActivity ? [{ label: 'Actividad', w: 26 }] : []),
      { label: conceptColLabel, w: 0 },
      { label: 'Base', w: 21, align: 'right' },
      { label: 'IVA', w: 19, align: 'right' },
      ...(showRE ? [{ label: 'RE', w: 16, align: 'right' }] : []),
      ...(differentiatedSectors ? [{ label: 'IVA ded.', w: 20, align: 'right' }] : []),
      { label: 'Ret.', w: 17, align: 'right' },
      { label: 'A pagar', w: 23, align: 'right' },
    ];
    const conceptIdx = includeActivity ? 5 : 4;
    cols[conceptIdx].w = USABLE_W - cols.reduce((a, c) => a + c.w, 0);
    return cols;
  }

  function mapRegisterRows(list, includeActivity) {
    const out = list.map((r, idx) => {
      const tags = [
        r.docType !== 'Factura ordinaria' ? r.docType : '',
        r.operationType !== 'Nacional' ? r.operationType : '',
        r.asset ? 'Bien inversión' : '',
      ].filter(Boolean);
      return [
        String(includeActivity ? r.order : idx + 1),
        `${fmtDate(r.date)} · T${r.fq}`,
        r.number,
        r.supplierCif && r.supplierCif !== '—' ? `${r.supplier} (${r.supplierCif})` : r.supplier,
        ...(includeActivity ? [r.sectorName] : []),
        tags.length ? `${r.concept} [${tags.join(' · ')}]` : r.concept,
        eur(r.base),
        eur(r.vat),
        ...(showRE ? [eur(r.re)] : []),
        ...(differentiatedSectors ? [eur(r.vatDed)] : []),
        eur(r.ret),
        eur(r.total),
      ];
    });
    const labelBlanks = (includeActivity ? 5 : 4);
    out.push({
      _total: true,
      cells: [
        'TOT',
        ...Array(labelBlanks).fill(''),
        eur(sum(list, 'base')),
        eur(sum(list, 'vat')),
        ...(showRE ? [eur(sum(list, 're'))] : []),
        ...(differentiatedSectors ? [eur(sum(list, 'vatDed'))] : []),
        eur(sum(list, 'ret')),
        eur(sum(list, 'total')),
      ],
    });
    return out;
  }

  if (differentiatedSectors) {
    sectionTitle(`${nextSec++}. Registro anual de facturas recibidas por sector diferenciado`, 'Ordenado cronológicamente por trimestre y fecha');
    const cols = makeRegisterCols(false);
    for (const s of bySector) {
      ensureSpace(16);
      doc.setFont('helvetica', 'bold').setFontSize(9).setTextColor(24, 103, 99);
      doc.text(`${s.name}  ·  ${s.ivaRegime}${s.cnaeIae ? '  ·  ' + s.cnaeIae : ''} (${s.count} facturas)`, ML, y);
      y += 4;
      if (s.rows.length) {
        drawTable(cols, mapRegisterRows(s.rows, false), { fontSize: 7.2, lineH: 3.4 });
      } else {
        doc.setFont('helvetica', 'italic').setFontSize(8).setTextColor(100, 112, 120);
        doc.text('Sin facturas registradas en este sector durante el ejercicio ' + year + '.', ML + 2, y + 2);
        y += 8;
      }
    }
  } else {
    sectionTitle(`${nextSec++}. Registro cronológico anual de facturas recibidas y gastos`, `${enriched.length} registros`);
    const cols = makeRegisterCols(true);
    drawTable(cols, mapRegisterRows(enriched, true), { fontSize: 7.2, lineH: 3.4 });
  }

  // Anexo: Libro registro de bienes de inversión
  sectionTitle(`${nextSec++}. Libro registro de bienes de inversión (${year})`, `${assets.length} bien${assets.length === 1 ? '' : 'es'}`);
  if (assets.length) {
    const aCols = [
      { label: 'Fecha', w: 22 },
      { label: 'Factura', w: 24 },
      { label: 'Proveedor', w: 36 },
      { label: 'Actividad', w: 26 },
      { label: 'Descripción del bien', w: 46 },
      { label: 'Tipo de bien', w: 32 },
      { label: 'Base', w: 22, align: 'right' },
      { label: 'IVA', w: 19, align: 'right' },
      { label: '% Am.', w: 13, align: 'right' },
      { label: 'Reg.', w: 11, align: 'right' },
      { label: 'Estado', w: 0 },
    ];
    aCols[aCols.length - 1].w = USABLE_W - aCols.slice(0, -1).reduce((a, c) => a + c.w, 0);
    drawTable(aCols, [
      ...assets.map(r => [
        fmtDate(r.date),
        r.number,
        r.supplier,
        r.sectorName,
        r.asset.assetDesc || '—',
        r.asset.assetType || '—',
        eur(r.base),
        eur(r.vat),
        (Number(r.asset.amort) || 0) + ' %',
        String(Number(r.asset.yearsRE) || 0) + ' a',
        r.asset.offDate ? 'Baja ' + fmtDate(r.asset.offDate) : 'Activo',
      ]),
      {
        _total: true,
        cells: [
          'TOTAL', '', '', '', `${assets.length} bien${assets.length === 1 ? '' : 'es'} de inversión`, '',
          eur(sum(assets, 'base')), eur(sum(assets, 'vat')), '', '', '',
        ],
      },
    ], { fontSize: 7.2, lineH: 3.4 });
  } else {
    ensureSpace(10);
    doc.setFont('helvetica', 'italic').setFontSize(8.2).setTextColor(95, 108, 118);
    doc.text(`Sin bienes de inversión registrados en el ejercicio fiscal ${year}.`, ML, y + 3);
    y += 8;
  }

  // Pie de página con numeración en todas las páginas
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PAGE_H - 11, PAGE_W - MR, PAGE_H - 11);
    doc.setFont('helvetica', 'normal').setFontSize(7.5).setTextColor(95, 108, 118);
    doc.text(`${legalName} (${cif}) · Libro de gastos anual ${year} conforme a configuración fiscal · Uso orientativo`, ML, PAGE_H - 6.8);
    doc.text(`Página ${p} / ${totalPages}`, PAGE_W - MR, PAGE_H - 6.8, { align: 'right' });
  }

  saveBlob(doc.output('blob'), `Libro_Gastos_Anual_${year}.pdf`);
}

// Libro registro de Bienes de Inversión (modelo simple en PDF A4 horizontal o CSV estándar UTF-8 BOM ';')
export async function exportAssetsBook({ format, scopeLabel, rows, ivaRegularizations = [], clinic, suppliers }) {
  function load(key, path) {
    if (window[key]) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.onload = () => resolve();
      script.onerror = reject;
      script.src = 'https://cdn.jsdelivr.net/npm/' + path;
      document.head.append(script);
    });
  }

  const fmtDate = d => {
    if (!d) return '—';
    if (typeof formatIsoDateEs === 'function') return formatIsoDateEs(d);
    const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : String(d);
  };
  const eur = centsVal => ((Number(centsVal) || 0) / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const signedEur = centsVal => {
    const n = Number(centsVal) || 0;
    if (n > 0) return '+' + eur(n);
    if (n < 0) return '-' + eur(Math.abs(n));
    return eur(0);
  };
  const csvNum = centsVal => ((Math.round(Number(centsVal) || 0)) / 100).toFixed(2).replace('.', ',');
  const csvCell = v => {
    const s = String(v ?? '');
    const safe = /^[=+@]/.test(s) ? "'" + s : s;
    return /[;"\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  };
  const saveBlob = (blob, filename) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };

  const cfg = clinic || {};
  const legalName = cfg.legalName || cfg.name || 'Clínica veterinaria';
  const tradeName = cfg.name || '';
  const cif = cfg.cif || '—';
  const generatedStr = new Date().toLocaleDateString('es-ES');
  const today = new Date().toLocaleDateString('sv-SE');

  const supMap = new Map();
  for (const s of (suppliers || [])) {
    if (s.name) supMap.set(s.name.trim().toLowerCase(), s);
    if (s.legalName) supMap.set(s.legalName.trim().toLowerCase(), s);
  }

  const list = [...(rows || [])].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
  const sum = k => list.reduce((s, r) => s + (Number(r[k]) || 0), 0);
  const regList = [...(ivaRegularizations || [])].sort((a, b) => (a.year - b.year) || String(a.date || '').localeCompare(String(b.date || '')));
  const regTotal = regList.reduce((s, r) => s + (Number(r.adjustmentCents) || 0), 0);

  if (format === 'csv') {
    const headers = [
      'N.º orden', 'Fecha adquisición', 'N.º factura', 'NIF / CIF proveedor', 'Proveedor',
      'Actividad / Sector', 'Descripción del bien', 'Tipo de bien',
      'Base adquisición', 'IVA soportado', '% Amortización anual', 'Cuota anual',
      'Amortización acumulada', 'Valor neto pendiente', 'Años regularización IVA',
      'Periodo regularización', 'Prorrata adq. (%)', 'N.º regularizaciones IVA',
      'Ajuste IVA acumulado (Cas. 43)', 'Estado', 'Fecha de baja', 'Observaciones',
    ];
    const lines = [headers.map(csvCell).join(';')];
    list.forEach((r, i) => {
      const sup = supMap.get(String(r.supplier || '').trim().toLowerCase());
      lines.push([
        i + 1, fmtDate(r.date), r.number, sup?.cif || '', r.supplier,
        r.activityName || '', r.assetDesc || '', r.assetType || '',
        csvNum(r.base), csvNum(r.vat), String(r.annualPct ?? 0).replace('.', ','), csvNum(r.annualQuota),
        csvNum(r.accumulated), csvNum(r.netValue), String(r.yearsRE || 0),
        r.yearsRE ? `${r.acqYear}-${r.regEndYear}` : 'No aplica',
        String(r.initialProrrata ?? 100), String(r.ivaRegCount || 0),
        csvNum(r.ivaRegTotal || 0),
        r.offDate ? 'Baja' : (r.netValue <= 0 ? 'Amortizado' : 'Activo'),
        r.offDate ? fmtDate(r.offDate) : '', r.notes || '',
      ].map(csvCell).join(';'));
    });
    saveBlob(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' }), `Libro_Bienes_Inversion_${today}.csv`);
    return;
  }

  await load('jspdf', 'jspdf@3.0.4/dist/jspdf.umd.min.js');
  const doc = new jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const title = 'LIBRO REGISTRO DE BIENES DE INVERSIÓN';
  doc.setProperties({ title, creator: tradeName || legalName || 'VetElRocho' });

  const PW = 297, PH = 210, ML = 12, MR = 12, W = PW - ML - MR, MAX_Y = PH - 16;
  let y = 0;

  function drawHeader() {
    doc.setFillColor(24, 103, 99);
    doc.rect(0, 0, PW, 17, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(11.5).setTextColor(255, 255, 255);
    doc.text(title, ML, 7.8);
    doc.setFont('helvetica', 'normal').setFontSize(8.2).setTextColor(218, 240, 238);
    doc.text(`${scopeLabel || 'Registro plurianual'} · ${list.length} bien${list.length === 1 ? '' : 'es'}${regList.length ? ` · ${regList.length} regularización${regList.length === 1 ? '' : 'es'} IVA` : ''}`, ML, 13.2);
    doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(255, 255, 255);
    doc.text(tradeName || legalName, PW - MR, 7.8, { align: 'right' });
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(218, 240, 238);
    doc.text(`NIF/CIF ${cif} · Generado ${generatedStr}`, PW - MR, 13.2, { align: 'right' });
    doc.setTextColor(33, 53, 59);
    y = 23;
  }

  drawHeader();

  // Resumen
  doc.setFillColor(245, 249, 249); doc.setDrawColor(208, 224, 222);
  doc.roundedRect(ML, y, W, 12, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold').setFontSize(8.1).setTextColor(24, 70, 68);
  doc.text(`Titular: ${legalName} (${cif})  ·  Base: ${eur(sum('base'))}  ·  Amort. acum.: ${eur(sum('accumulated'))}  ·  Valor neto: ${eur(sum('netValue'))}  ·  Reg. IVA acum.: ${signedEur(sum('ivaRegTotal'))}`, ML + 3, y + 7.2);
  y += 17;

  const cols = [
    { label: 'N.º', w: 8, align: 'right' },
    { label: 'Fecha adq.', w: 19 },
    { label: 'Factura / Proveedor', w: 38 },
    { label: 'Actividad', w: 22 },
    { label: 'Descripción y tipo de bien', w: 46 },
    { label: 'Base adq.', w: 21, align: 'right' },
    { label: 'IVA sop.', w: 18, align: 'right' },
    { label: '% Am.', w: 12, align: 'right' },
    { label: 'Amort. acum.', w: 21, align: 'right' },
    { label: 'Valor neto', w: 21, align: 'right' },
    { label: 'Reg. IVA', w: 16 },
    { label: 'Ajuste IVA', w: 18, align: 'right' },
    { label: 'Estado', w: 13 },
  ];

  const drawTableBlock = (tCols, body) => {
    const drawHead = () => {
      doc.setFillColor(235, 245, 244);
      doc.rect(ML, y, W, 6.5, 'F');
      doc.setFont('helvetica', 'bold').setFontSize(7.2).setTextColor(18, 68, 64);
      let x = ML;
      for (const c of tCols) {
        const align = c.align || 'left';
        doc.text(c.label, align === 'right' ? x + c.w - 1.4 : x + 1.4, y + 4.4, { align });
        x += c.w;
      }
      doc.setDrawColor(190, 214, 212).setLineWidth(0.25);
      doc.line(ML, y + 6.5, ML + W, y + 6.5);
      y += 6.5;
    };
    if (y + 14 > MAX_Y) { doc.addPage(); drawHeader(); }
    drawHead();
    body.forEach((row, idx) => {
      doc.setFont('helvetica', row._total ? 'bold' : 'normal').setFontSize(7.1);
      const wrapped = tCols.map((c, ci) => doc.splitTextToSize(String(row.cells[ci] ?? ''), Math.max(6, c.w - 2.6)));
      const rowH = Math.max(1, ...wrapped.map(w => w.length)) * 3.4 + 3;
      if (y + rowH > MAX_Y) { doc.addPage(); drawHeader(); drawHead(); doc.setFont('helvetica', row._total ? 'bold' : 'normal').setFontSize(7.1); }
      if (row._total) { doc.setFillColor(232, 244, 243); doc.rect(ML, y, W, rowH, 'F'); }
      else if (idx % 2 === 1) { doc.setFillColor(248, 251, 251); doc.rect(ML, y, W, rowH, 'F'); }
      doc.setTextColor(row._total ? 18 : 33, row._total ? 68 : 53, row._total ? 64 : 59);
      let x = ML;
      tCols.forEach((c, ci) => {
        const align = c.align || 'left';
        const tx = align === 'right' ? x + c.w - 1.4 : x + 1.4;
        wrapped[ci].forEach((part, li) => doc.text(part, tx, y + 1.5 + 3.4 * (li + 0.78), { align }));
        x += c.w;
      });
      doc.setDrawColor(220, 229, 229).setLineWidth(0.18);
      doc.line(ML, y + rowH, ML + W, y + rowH);
      y += rowH;
    });
  };

  if (!list.length) {
    doc.setFont('helvetica', 'italic').setFontSize(8.5).setTextColor(95, 108, 118);
    doc.text('No hay bienes de inversión en el ámbito seleccionado.', ML + 2, y + 6);
  } else {
    const body = [
      ...list.map((r, i) => {
        const sup = supMap.get(String(r.supplier || '').trim().toLowerCase());
        return {
          _total: false,
          cells: [
            String(i + 1),
            fmtDate(r.date),
            `${r.number} · ${r.supplier}${sup?.cif ? ' (' + sup.cif + ')' : ''}`,
            r.activityName || '—',
            `${r.assetDesc || '—'} [${r.assetType || '—'}]`,
            eur(r.base),
            eur(r.vat),
            `${r.annualPct || 0} %`,
            eur(r.accumulated),
            eur(r.netValue),
            r.yearsRE ? `${r.acqYear}-${r.regEndYear}` : 'No aplica',
            r.ivaRegCount ? signedEur(r.ivaRegTotal || 0) : '—',
            r.offDate ? 'Baja' : (r.netValue <= 0 ? 'Amort.' : 'Activo'),
          ],
        };
      }),
      {
        _total: true,
        cells: ['TOT', '', `${list.length} bien${list.length === 1 ? '' : 'es'}`, '', '', eur(sum('base')), eur(sum('vat')), '', eur(sum('accumulated')), eur(sum('netValue')), '', regList.length ? signedEur(sum('ivaRegTotal')) : '—', ''],
      },
    ];
    drawTableBlock(cols, body);
  }

  // Anexo de Regularizaciones de IVA practicadas (si existen)
  if (regList.length) {
    y += 7;
    if (y + 20 > MAX_Y) { doc.addPage(); drawHeader(); }
    doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(24, 103, 99);
    doc.text(`Anexo: Regularizaciones de IVA practicadas (Casilla 43 · Mod. 303) — ${regList.length} registro${regList.length === 1 ? '' : 's'}`, ML, y);
    y += 4;
    const regCols = [
      { label: 'Ejercicio', w: 18 },
      { label: 'Fecha', w: 22 },
      { label: 'Asiento', w: 30 },
      { label: 'Bien de inversión', w: 62 },
      { label: 'Tipo', w: 34 },
      { label: 'Prorrata adq. -> ejer.', w: 32, align: 'right' },
      { label: 'Origen y motivo', w: 51 },
      { label: 'Ajuste IVA', w: 24, align: 'right' },
    ];
    const kindLbl = k => k === 'disposal' ? 'Art. 110 (Baja/Transm.)' : (k === 'manual' ? 'Ajuste manual' : 'Art. 107 (Anual)');
    const orgLbl = o => o === 'manual' ? 'Manual' : (o === 'adjusted' ? 'Ajustada' : 'Automática');
    const regBody = [
      ...regList.map(r => ({
        _total: false,
        cells: [
          String(r.year),
          fmtDate(r.date),
          r.number || '—',
          r.assetDesc || '—',
          kindLbl(r.kind),
          `${r.initialProrrata ?? 100} % -> ${r.yearProrrata ?? 100} %`,
          [orgLbl(r.origin), r.note].filter(Boolean).join(' · '),
          signedEur(r.adjustmentCents),
        ],
      })),
      {
        _total: true,
        cells: ['TOT', '', `${regList.length} reg.`, '', '', '', 'Total Casilla 43 acumulado', signedEur(regTotal)],
      },
    ];
    drawTableBlock(regCols, regBody);
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 224, 232).setLineWidth(0.2);
    doc.line(ML, PH - 11, PW - MR, PH - 11);
    doc.setFont('helvetica', 'normal').setFontSize(7.5).setTextColor(95, 108, 118);
    doc.text(`${legalName} (${cif}) · Libro registro de bienes de inversión · Uso orientativo`, ML, PH - 6.8);
    doc.text(`Página ${p} / ${totalPages}`, PW - MR, PH - 6.8, { align: 'right' });
  }

  saveBlob(doc.output('blob'), `Libro_Bienes_Inversion_${today}.pdf`);
}
