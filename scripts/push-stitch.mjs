import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const protoRoot = path.join(repoRoot, "prototype");
const manifestPath = path.join(repoRoot, "stitch-originals", "manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const projectId = manifest.projectId || "16590354596508879268";

const cliArgs = process.argv.slice(2);
if (!cliArgs.length) {
  console.error("Uso: node scripts/push-stitch.mjs --all | <screens/ruta/Archivo.html> [...]");
  process.exit(1);
}

const targets = cliArgs.includes("--all")
  ? manifest.screens.map(s => s.file)
  : cliArgs.map(p => p.replace(/\\/g, "/"));

function runStitch(args) {
  const cmd = process.platform === "win32" ? "cmd.exe" : "npx";
  const fullArgs = process.platform === "win32" ? ["/c", "npx", "@google/stitch", ...args] : ["@google/stitch", ...args];
  return execFileSync(cmd, fullArgs, { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });
}

console.log(`Subiendo ${targets.length} pantalla(s) a Google Stitch (${projectId})...`);
for (const rel of targets) {
  const localPath = path.join(protoRoot, rel);
  if (!fs.existsSync(localPath)) {
    console.error(`ERROR: No existe ${localPath}`);
    process.exit(1);
  }
  const entry = manifest.screens.find(s => s.file === rel);
  const args = ["save", "file", rel, "--project", projectId, "--file", localPath, "--json"];
  if (entry?.etag) args.push("--etag", entry.etag);
  const parsed = JSON.parse(runStitch(args));
  console.log(`  SAVED ${rel} -> success=${parsed.success}, etag=${parsed.data?.etag || "?"}`);
}
