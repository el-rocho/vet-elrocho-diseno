import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../prototype");
const stitchDir = path.resolve(__dirname, "../stitch-originals");

const screens = [
  { file: "screens/agenda-principal/AgendaPrincipal.html", expectedActive: "Agenda", expectedRail: "340px" },
  { file: "screens/cita/Cita.html", expectedActive: "Agenda", expectedRail: "340px" },
  { file: "screens/consulta-visita/ConsultaVisita.html", expectedActive: "Agenda", expectedRail: "340px" },
  { file: "screens/historial-clinico/HistorialClinico.html", expectedActive: "Mascotas", expectedRail: "340px" },
  { file: "screens/clientes/Clientes.html", expectedActive: "Clientes", expectedRail: "380px" },
  { file: "screens/mascotas/Mascotas.html", expectedActive: "Mascotas", expectedRail: "380px" },
  { file: "screens/ventas/Ventas.html", expectedActive: "Ventas", expectedRail: "340px" },
  { file: "screens/facturacion/Facturacion.html", expectedActive: "Facturación", expectedRail: null },
  { file: "screens/medicamentos/Medicamentos.html", expectedActive: "Medicamentos", expectedRail: "380px" },
  { file: "screens/productos/Productos.html", expectedActive: "Productos", expectedRail: "380px" },
  { file: "screens/operacion-lote/OperacionLote.html", expectedActive: "Consultas en Lote", expectedRail: "340px" },
  { file: "screens/configuracion-razas/ConfiguracionRazas.html", expectedActive: "Razas", expectedRail: "380px" },
  { file: "screens/hospitalizacion/Hospitalizacion.html", expectedActive: "Hospitalización", expectedRail: "380px" },
  { file: "screens/consultas/Consultas.html", expectedActive: "Consultas", expectedRail: null },
  { file: "screens/peluqueria/Peluqueria.html", expectedActive: "Peluquería", expectedRail: "340px" },
  { file: "screens/caja/Caja.html", expectedActive: "Caja", expectedRail: "380px" },
  { file: "screens/equipo-personal/EquipoPersonal.html", expectedActive: "Personal", expectedRail: "380px" },
  { file: "screens/equipo-horario/EquipoHorario.html", expectedActive: "Horario", expectedRail: "380px" },
  { file: "screens/equipo-descanso/EquipoDescanso.html", expectedActive: "Descanso", expectedRail: "380px" },
  { file: "screens/servicios/Servicios.html", expectedActive: "Servicios", expectedRail: "380px" },
  { file: "screens/tarifas/Tarifas.html", expectedActive: "Tarifas", expectedRail: "380px" },
  { file: "screens/proveedores/Proveedores.html", expectedActive: "Proveedores", expectedRail: "380px" },
  { file: "screens/configuracion-clinica/ConfiguracionClinica.html", expectedActive: "Clínica", expectedRail: "380px" },
  { file: "screens/configuracion-usuarios/ConfiguracionUsuarios.html", expectedActive: "Usuarios", expectedRail: "380px" },
  { file: "screens/configuracion-avisos/ConfiguracionAvisos.html", expectedActive: "Avisos", expectedRail: "380px" },
  { file: "screens/configuracion-impuestos/ConfiguracionImpuestos.html", expectedActive: "Impuestos", expectedRail: "380px" },
  { file: "screens/configuracion-aplicacion/ConfiguracionAplicacion.html", expectedActive: "Aplicación", expectedRail: "380px" },
  { file: "screens/stock/Stock.html", expectedActive: "Stock", expectedRail: "380px" },
  { file: "screens/gastos/Gastos.html", expectedActive: "Gastos", expectedRail: "380px" },
  { file: "screens/informes/Informes.html", expectedActive: "Informes", expectedRail: null },
  { file: "screens/inicio-sesion/IniciarSesion.html", standalone: true },
];

let errors = 0;
function fail(file, msg) {
  console.error(`FAIL [${file}]: ${msg}`);
  errors++;
}

for (const s of screens) {
  const html = fs.readFileSync(path.join(root, s.file), "utf8");
  const bytes = Buffer.byteLength(html, "utf8");
  console.log(`Checking ${s.file} (${bytes} bytes)...`);

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
  if (scriptMatches.length !== 1) fail(s.file, `Expected 1 inline <script>, found ${scriptMatches.length}`);
  for (const m of scriptMatches) {
    try {
      new Function(m[1]);
    } catch (err) {
      fail(s.file, `JS syntax error: ${err.message}`);
    }
  }

  if (/VetCore/i.test(html)) fail(s.file, "Still contains VetCore");
  if (/Huellas Felices/i.test(html)) fail(s.file, "Still contains Huellas Felices");
  if (/Javier Ruiz/i.test(html)) fail(s.file, "Still contains Javier Ruiz");
  if (/Nueva Visita \/ Consulta/i.test(html)) fail(s.file, "Still contains inverted 'Nueva Visita / Consulta'");
  if (/2xl:grid/.test(html)) fail(s.file, "Still uses 2xl:grid instead of xl:grid");
  if (/Ficha clínica/i.test(html)) fail(s.file, "Still contains 'Ficha clínica'");

  if (!html.includes("VetElRocho")) fail(s.file, "Missing VetElRocho brand");
  if (!html.includes("Clínica veterinaria El Rocho")) fail(s.file, "Missing Clínica veterinaria El Rocho");
  if (s.standalone) continue;
  if (!html.includes(">calendar_month<")) fail(s.file, "Missing calendar_month icon for Agenda");
  if (!html.includes('id="header-new-task-btn"')) fail(s.file, "Missing header Nueva tarea button");
  if (!html.includes('id="new-task-modal"')) fail(s.file, "Missing Nueva tarea modal");
  if (/id="header-new-(cita|visit)-btn"/.test(html)) fail(s.file, 'Acción clínica fuera del buscador');
  for (const label of ['Historial','+ Nueva cita','+ Nueva Consulta / Visita']) {
    if (!html.includes('>' + label + '</a>')) fail(s.file, 'Falta acción de búsqueda: ' + label);
  }
  if (!html.includes("more-options-submenu")) fail(s.file, "Missing inline Más opciones submenu");
  if (!html.includes("almacen-options-submenu")) fail(s.file, "Missing inline Almacén submenu");
  if (!html.includes("equipo-options-submenu")) fail(s.file, "Missing inline Equipo submenu");
  if (!html.includes("config-options-submenu")) fail(s.file, "Missing inline Configuración submenu");
  if (!html.includes("notifications-panel")) fail(s.file, "Missing notifications panel");
  if (!html.includes("global-search-results")) fail(s.file, "Missing global search results");

  if (s.expectedRail && !html.includes(`_${s.expectedRail}]`)) fail(s.file, `Missing expected right rail width ${s.expectedRail}`);

  const activeMatch = html.match(/aria-current="page"[^>]*>[\s\S]*?<span class="nav-label[^"]*">([^<]+)<\/span>/i);
  if (!activeMatch) fail(s.file, "No aria-current='page' active nav item");
  else if (activeMatch[1].trim() !== s.expectedActive) fail(s.file, `Active nav '${activeMatch[1]}' !== expected '${s.expectedActive}'`);

  const aside = (html.match(/<aside id="app-sidebar"[\s\S]*?<\/aside>/i) || [""])[0];
  const expectedHrefs = [
    "../agenda-principal/AgendaPrincipal.html",
    "../clientes/Clientes.html",
    "../mascotas/Mascotas.html",
    "../hospitalizacion/Hospitalizacion.html",
    "../consultas/Consultas.html",
    "../peluqueria/Peluqueria.html",
    "../ventas/Ventas.html",
    "../facturacion/Facturacion.html",
    "../caja/Caja.html",
    "../proveedores/Proveedores.html",
    "../medicamentos/Medicamentos.html",
    "../productos/Productos.html",
    "../operacion-lote/OperacionLote.html",
    "../equipo-personal/EquipoPersonal.html",
    "../equipo-horario/EquipoHorario.html",
    "../equipo-descanso/EquipoDescanso.html",
    "../servicios/Servicios.html",
    "../tarifas/Tarifas.html",
    "../configuracion-clinica/ConfiguracionClinica.html",
    "../configuracion-usuarios/ConfiguracionUsuarios.html",
    "../configuracion-avisos/ConfiguracionAvisos.html",
    "../configuracion-impuestos/ConfiguracionImpuestos.html",
    "../configuracion-aplicacion/ConfiguracionAplicacion.html",
    "../configuracion-razas/ConfiguracionRazas.html",
    "../stock/Stock.html",
    "../gastos/Gastos.html",
    "../informes/Informes.html",
  ];
  for (const h of expectedHrefs) {
    if (!aside.includes(`href="${h}"`)) fail(s.file, `Sidebar missing link ${h}`);
  }
}

const designMdPath = path.join(stitchDir, "DESIGN.md");
if (fs.existsSync(designMdPath)) {
  const designMd = fs.readFileSync(designMdPath, "utf8");
  if (/VetCore/i.test(designMd)) fail("DESIGN.md", "Still contains VetCore");
  if (!designMd.includes("VetElRocho")) fail("DESIGN.md", "Missing VetElRocho");
}

console.log(errors === 0 ? "\nALL CHECKS PASSED WITH 0 ERRORS!" : `\nFAILED WITH ${errors} ERRORS`);
process.exit(errors === 0 ? 0 : 1);
