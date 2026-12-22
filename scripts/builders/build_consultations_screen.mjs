import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHead, renderSidebar, renderHeader, renderCoreRuntimeJs } from './common_v2.mjs';
import { consultationBilling } from './consultation_billing.mjs';
import { consultationPdf } from './consultation_pdf.mjs';
import { consultationsView } from './consultations_view.mjs';
import { billingList, billingDialogs } from './billing_list.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../prototype/screens/consultas');
const html = `${renderHead('Consultas')}
<body class="bg-light-surface text-light-on-surface font-body antialiased">
<div class="min-h-screen flex">
${renderSidebar('consultas')}
<div class="flex-1 min-w-0 flex flex-col">
${renderHeader()}
<main class="flex-1 p-page-margin">
${billingList()}
</main></div></div>
${billingDialogs()}
<script>
${renderCoreRuntimeJs()}
initShell();
${consultationBilling.toString()}
${consultationPdf.toString()}
(${consultationsView.toString()})();
</script></body></html>`;
fs.mkdirSync(root,{recursive:true});
fs.writeFileSync(path.join(root,'Consultas.html'),html.replace(/[ \t]+$/gm,''),'utf8');
console.log('✓ Generado: Consultas/Consultas.html');
