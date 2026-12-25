import fs from "node:fs";
import path from "node:path";

const targetDir = path.resolve(process.argv[2] || "stitch-originals");
const manifestPath = path.join(targetDir, "manifest.json");

if (!fs.existsSync(manifestPath)) {
  console.error(`No se encontró manifest.json en ${targetDir}`);
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const activeMap = {
  "AgendaPrincipal.html": { active: "Agenda", rail: "340px" },
  "Cita.html": { active: "Agenda", rail: "340px" },
  "ConsultaVisita.html": { active: "Agenda", rail: "340px" },
  "HistorialClinico.html": { active: "Mascotas", rail: "340px" },
  "Clientes.html": { active: "Clientes", rail: "380px" },
  "Mascotas.html": { active: "Mascotas", rail: "380px" },
  "Ventas.html": { active: "Ventas", rail: "340px" },
  "Facturacion.html": { active: "Facturación", rail: null },
  "Medicamentos.html": { active: "Medicamentos", rail: "380px" },
  "Productos.html": { active: "Productos", rail: "380px" },
  "OperacionLote.html": { active: "Consultas en Lote", rail: "340px" },
  "ConfiguracionRazas.html": { active: "Razas", rail: "380px" },
  "Hospitalizacion.html": { active: "Hospitalización", rail: "380px" },
  "Consultas.html": { active: "Consultas", rail: null },
  "Peluqueria.html": { active: "Peluquería", rail: "340px" },
  "Caja.html": { active: "Caja", rail: "380px" },
  "EquipoPersonal.html": { active: "Personal", rail: "380px" },
  "EquipoHorario.html": { active: "Horario", rail: "380px" },
  "EquipoDescanso.html": { active: "Descanso", rail: "380px" },
  "Servicios.html": { active: "Servicios", rail: "380px" },
  "Tarifas.html": { active: "Tarifas", rail: "380px" },
  "Proveedores.html": { active: "Proveedores", rail: "380px" },
  "ConfiguracionClinica.html": { active: "Clínica", rail: "380px" },
  "ConfiguracionUsuarios.html": { active: "Usuarios", rail: "380px" },
  "ConfiguracionAvisos.html": { active: "Avisos", rail: "380px" },
  "ConfiguracionImpuestos.html": { active: "Impuestos", rail: "380px" },
  "ConfiguracionAplicacion.html": { active: "Aplicación", rail: "380px" },
  "Stock.html": { active: "Stock", rail: "380px" },
  "Gastos.html": { active: "Gastos", rail: "380px" },
  "Informes.html": { active: "Informes", rail: null },
  "IniciarSesion.html": { standalone: true },
};

const expectedSidebarHrefs = [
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

const issues = [];
function warn(file, severity, msg) {
  issues.push({ file, severity, msg });
}

for (const s of manifest.screens) {
  const fullPath = path.join(targetDir, s.file);
  if (!fs.existsSync(fullPath)) {
    warn(s.file, "CRITICA", "Archivo no encontrado en disco.");
    continue;
  }
  const html = fs.readFileSync(fullPath, "utf8");
  const base = path.basename(s.file);
  const spec = activeMap[base];

  // JS syntax validation
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
  for (const m of scripts) {
    try {
      new Function(m[1]);
    } catch (e) {
      warn(s.file, "CRITICA", `Error de sintaxis JS: ${e.message}`);
    }
  }

  // Brand & terminology checks
  if (/VetCore/i.test(html)) warn(s.file, "ALTA", "Contiene marca antigua 'VetCore' en lugar de 'VetElRocho'.");
  if (!html.includes("VetElRocho")) warn(s.file, "ALTA", "Falta marca 'VetElRocho'.");
  if (!html.includes("Clínica veterinaria El Rocho")) warn(s.file, "MEDIA", "Falta referencia a 'Clínica veterinaria El Rocho'.");
  if (/Nueva Visita \/ Consulta/i.test(html)) warn(s.file, "MEDIA", "Etiqueta invertida 'Nueva Visita / Consulta' (debe ser 'Nueva Consulta / Visita').");
  if (/Ficha clínica/i.test(html)) warn(s.file, "MEDIA", "Contiene 'Ficha clínica' (término unificado: 'Historial clínico' / 'Vista rápida del paciente').");
  if (/Huellas Felices/i.test(html)) warn(s.file, "CRITICA", "Contiene 'Huellas Felices' (debe ser 'Protectora Huellas del Sur').");
  if (/Javier Ruiz/i.test(html)) warn(s.file, "ALTA", "Contiene 'Javier Ruiz' (colisión cliente/veterinario eliminada).");
  if (/2xl:grid/.test(html)) warn(s.file, "MEDIA", "Usa breakpoint '2xl:grid' en lugar de 'xl:grid'.");

  if (spec?.standalone) continue;

  // Shell checks
  const aside = (html.match(/<aside id="app-sidebar"[\s\S]*?<\/aside>/i) || [""])[0];
  if (!aside) {
    warn(s.file, "CRITICA", "Falta menú lateral #app-sidebar.");
  } else {
    if (!aside.includes(">calendar_month<")) warn(s.file, "MEDIA", "Icono de Agenda no es 'calendar_month'.");
    for (const href of expectedSidebarHrefs) {
      if (!aside.includes(`href="${href}"`)) warn(s.file, "CRITICA", `Falta enlace en menú lateral: ${href}`);
    }
    if (!aside.includes("more-options-submenu")) warn(s.file, "MEDIA", "Falta submenú desplegable inline 'Más opciones'.");
    if (!aside.includes("almacen-options-submenu")) warn(s.file, "MEDIA", "Falta submenú desplegable inline 'Almacén'.");
    if (!aside.includes("equipo-options-submenu")) warn(s.file, "MEDIA", "Falta submenú desplegable inline 'Equipo'.");
    if (!aside.includes("config-options-submenu")) warn(s.file, "MEDIA", "Falta submenú desplegable inline 'Configuración'.");
    if (spec) {
      const activeMatch = aside.match(/aria-current="page"[^>]*>[\s\S]*?<span class="nav-label[^"]*">([^<]+)<\/span>/i);
      if (!activeMatch) warn(s.file, "MEDIA", `Falta ítem activo aria-current='page' (esperado: ${spec.active}).`);
      else if (activeMatch[1].trim() !== spec.active) warn(s.file, "MEDIA", `Ítem activo '${activeMatch[1]}' distinto del esperado '${spec.active}'.`);
    }
  }

  // Header checks
  if (!html.includes('id="header-new-task-btn"')) warn(s.file, "ALTA", "Falta botón 'Nueva tarea' en la cabecera.");
  if (!html.includes('id="new-task-modal"')) warn(s.file, "ALTA", "Falta ventana modal de 'Nueva tarea'.");
  for (const target of ['../cita/Cita.html','../consulta-visita/ConsultaVisita.html']) {
    if (!html.includes('href="' + target + '?mode=new&petId=') || !html.includes('&clientId=')) warn(s.file, 'ALTA', 'Falta acceso por mascota a ' + target);
  }
  if (!html.includes("notifications-panel")) warn(s.file, "ALTA", "Falta panel de notificaciones.");
  if (!html.includes("global-search-results")) warn(s.file, "ALTA", "Falta buscador global interactivo.");

  // Right rail width check
  if (spec?.rail && !html.includes(`_${spec.rail}]`)) {
    warn(s.file, "MEDIA", `Ancho de panel derecho no coincide con el estándar ${spec.rail}.`);
  }
}

console.log(`=== Verificación de coherencia (${targetDir}) ===`);
console.log(`Pantallas auditadas: ${manifest.screens.length}`);
if (issues.length === 0) {
  console.log("OK: 0 conflictos detectados.");
  process.exit(0);
} else {
  console.log(`Conflictos detectados: ${issues.length}`);
  for (const i of issues) {
    console.log(`  [${i.severity}] ${i.file}: ${i.msg}`);
  }
  process.exit(1);
}
