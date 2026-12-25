import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PROJECT_ID = process.env.STITCH_PROJECT_ID || "16590354596508879268";
const ROOT = process.cwd();
const ORIGINALS_DIR = path.join(ROOT, "stitch-originals");
const PROTO_DIR = path.join(ROOT, "prototype");

function runStitch(args) {
  const cmd = process.platform === "win32" ? "cmd.exe" : "npx";
  const fullArgs = process.platform === "win32" ? ["/c", "npx", "@google/stitch", ...args] : ["@google/stitch", ...args];
  return execFileSync(cmd, fullArgs, { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });
}

console.log(`1. Consultando proyecto Google Stitch (${PROJECT_ID})...`);
const projectData = JSON.parse(runStitch(["get", "project", PROJECT_ID, "--json"])).data;
const allFiles = JSON.parse(runStitch(["find", "file", "--project", PROJECT_ID, "--json"])).data.items;

// Match active canvas screen nodes with project files
const canvasScreens = (projectData.screenInstances || []).filter((n) => n.type === "SCREEN_INSTANCE");
const existingManifestPath = path.join(ORIGINALS_DIR, "manifest.json");
const prevManifest = fs.existsSync(existingManifestPath)
  ? JSON.parse(fs.readFileSync(existingManifestPath, "utf8"))
  : { screens: [], designSystem: [] };

const prevEtags = new Map([
  ...prevManifest.screens.map((s) => [s.file, s.etag]),
  ...prevManifest.designSystem.map((d) => [d.file, d.etag]),
]);

// Map screen node IDs to file paths using known convention or existing manifest
const knownMap = {
  node_6471811514623382294: "screens/agenda-principal/AgendaPrincipal.html",
  node_4933572550528546891: "screens/clientes/Clientes.html",
  node_6304396508135639289: "screens/facturacion/Facturacion.html",
  node_2433590865279768613: "screens/medicamentos/Medicamentos.html",
  node_12767263607774403769: "screens/productos/Productos.html",
  node_394107370991146812: "screens/mascotas/Mascotas.html",
  node_7500900841984800813: "screens/ventas/Ventas.html",
  node_16354281538831858184: "screens/consulta-visita/ConsultaVisita.html",
  node_3840617540620812030: "screens/cita/Cita.html",
  node_13569194266756355039: "screens/historial-clinico/HistorialClinico.html",
  node_16101962197908585524: "screens/operacion-lote/OperacionLote.html",
  node_10465373533722100844: "screens/configuracion-razas/ConfiguracionRazas.html",
  node_11658406509480700564: "screens/hospitalizacion/Hospitalizacion.html",
  node_4517114344969443931: "screens/consultas/Consultas.html",
  node_4409579278709740268: "screens/caja/Caja.html",
  node_3079381678561822194: "screens/equipo-personal/EquipoPersonal.html",
  node_14395479941624239541: "screens/equipo-horario/EquipoHorario.html",
  node_12984697039245942380: "screens/equipo-descanso/EquipoDescanso.html",
  node_15141990388761942962: "screens/servicios/Servicios.html",
  node_9090115715033007078: "screens/proveedores/Proveedores.html",
  node_11728400458871861483: "screens/configuracion-clinica/ConfiguracionClinica.html",
  node_16245524306492870814: "screens/configuracion-usuarios/ConfiguracionUsuarios.html",
  node_9059750379562214285: "screens/gastos/Gastos.html",
  node_3389428155993902891: "screens/stock/Stock.html",
  node_5982450920076698960: "screens/configuracion-aplicacion/ConfiguracionAplicacion.html",
  node_18280835290772384090: "screens/peluqueria/Peluqueria.html",
  node_8834742574558923629: "screens/informes/Informes.html",
  node_17945597818809065888: "screens/tarifas/Tarifas.html",
  node_11185471643895894221: "screens/configuracion-avisos/ConfiguracionAvisos.html",
  node_260839067257253318: "screens/configuracion-impuestos/ConfiguracionImpuestos.html",
  node_12764221024459191665: "screens/inicio-sesion/IniciarSesion.html",
};

const activeScreenList = [];
for (let i = 0; i < canvasScreens.length; i++) {
  const n = canvasScreens[i];
  const file = knownMap[n.id] || prevManifest.screens.find((s) => s.id === n.id)?.file;
  if (file) {
    activeScreenList.push({ index: i + 1, title: n.label, id: n.id, file });
  } else {
    console.warn(`  AVISO: Nodo nuevo detectado en Canvas (${n.id} · "${n.label}") sin ruta mapeada aún en knownMap.`);
  }
}

const designFiles = ["DESIGN.md", "tailwind.config.js"].filter((f) => allFiles.some((x) => x.path === f));
const fetchPaths = [...activeScreenList.map((s) => s.file), ...designFiles];

console.log(`2. Descargando ${fetchPaths.length} archivos desde Google Stitch...`);
const batch = JSON.parse(runStitch(["batch-get", "file", ...fetchPaths, "--project", PROJECT_ID, "--json"]));
const items = batch.data?.items || [];

const newManifest = {
  project: { id: PROJECT_ID, title: projectData.title },
  syncedAt: new Date().toISOString(),
  screens: [],
  designSystem: [],
};

const changes = { added: [], updated: [], unchanged: [] };

for (const item of items) {
  const relPath = item.path;
  const content = item.content || "";
  const prevEtag = prevEtags.get(relPath);
  if (!prevEtag) changes.added.push(relPath);
  else if (prevEtag !== item.etag) changes.updated.push(relPath);
  else changes.unchanged.push(relPath);

  // Write verbatim to stitch-originals/
  const origFull = path.join(ORIGINALS_DIR, relPath);
  fs.mkdirSync(path.dirname(origFull), { recursive: true });
  fs.writeFileSync(origFull, content, "utf8");

  // Mirror into prototype/ (screens & tailwind.config.js)
  if (relPath.startsWith("screens/") || relPath === "tailwind.config.js") {
    const protoFull = path.join(PROTO_DIR, relPath);
    fs.mkdirSync(path.dirname(protoFull), { recursive: true });
    fs.writeFileSync(protoFull, content, "utf8");
  }

  const meta = activeScreenList.find((s) => s.file === relPath);
  const entry = {
    ...(meta || { file: relPath }),
    etag: item.etag || null,
    updateTime: item.updateTime || null,
    sizeBytes: Buffer.byteLength(content, "utf8"),
  };
  if (meta) newManifest.screens.push(entry);
  else newManifest.designSystem.push(entry);
}

// Clean removed screens from active stitch-originals/screens/ and prototype/screens/ (preserving stitch-originals/v1-inicial/)
const activeRelSet = new Set(activeScreenList.map((s) => path.normalize(s.file)));
for (const baseDir of [ORIGINALS_DIR, PROTO_DIR]) {
  const screensDir = path.join(baseDir, "screens");
  if (!fs.existsSync(screensDir)) continue;
  for (const folder of fs.readdirSync(screensDir)) {
    const folderPath = path.join(screensDir, folder);
    if (!fs.statSync(folderPath).isDirectory()) continue;
    const filesInFolder = fs.readdirSync(folderPath);
    for (const f of filesInFolder) {
      const rel = path.normalize(path.join("screens", folder, f));
      if (!activeRelSet.has(rel)) {
        fs.rmSync(path.join(folderPath, f), { force: true });
        console.log(`  Eliminado archivo no utilizado en ${path.relative(ROOT, baseDir)}: ${rel}`);
      }
    }
    if (fs.readdirSync(folderPath).length === 0) {
      fs.rmdirSync(folderPath);
    }
  }
}

newManifest.screens.sort((a, b) => a.index - b.index);
fs.writeFileSync(existingManifestPath, JSON.stringify(newManifest, null, 2), "utf8");
fs.mkdirSync(PROTO_DIR, { recursive: true });
fs.writeFileSync(path.join(PROTO_DIR, "manifest.json"), JSON.stringify(newManifest, null, 2), "utf8");

console.log(`\nResumen de sincronización:`);
console.log(`  Añadidos (${changes.added.length}): ${changes.added.join(", ") || "ninguno"}`);
console.log(`  Actualizados (${changes.updated.length}): ${changes.updated.join(", ") || "ninguno"}`);
console.log(`  Sin cambios (${changes.unchanged.length})`);

console.log("\n3. Ejecutando análisis automático de coherencia...");
execFileSync(process.execPath, [path.join(ROOT, "scripts", "check-coherence.mjs"), ORIGINALS_DIR], { stdio: "inherit" });
