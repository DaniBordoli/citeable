import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { runCheck } from "./src/checker.js";
import { getEnabledProviders, getAllProviders } from "./src/providers.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

// --- mini cargador de .env (sin dependencias) ---
function loadEnv() {
  const path = join(__dirname, ".env");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

// --- colores de consola ---
const c = {
  reset: "\x1b[0m", bold: "\x1b[1m", dim: "\x1b[2m",
  green: "\x1b[32m", red: "\x1b[31m", cyan: "\x1b[36m", yellow: "\x1b[33m", mag: "\x1b[35m",
};
const bar = (pct) => {
  const n = Math.round(pct / 5);
  return "█".repeat(n) + "░".repeat(20 - n);
};

async function main() {
  loadEnv();

  // Config: arg de CLI o config.json o el example.
  const cfgArg = process.argv[2];
  const cfgPath = cfgArg ? cfgArg
    : existsSync(join(__dirname, "config.json")) ? join(__dirname, "config.json")
    : join(__dirname, "config.example.json");
  const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));

  const providers = getEnabledProviders();
  console.log(`\n${c.bold}🔎 Citeable — AI Visibility Checker${c.reset}`);
  console.log(`${c.dim}Marca: ${cfg.brand}  ·  Categoría: ${cfg.category}${c.reset}`);
  console.log(`${c.dim}Config: ${cfgPath}${c.reset}\n`);

  if (!providers.length) {
    console.log(`${c.yellow}⚠ No hay API keys cargadas.${c.reset} Copiá .env.example a .env y completá al menos una key.`);
    console.log(`${c.dim}Proveedores soportados: ${getAllProviders().map((p) => p.id).join(", ")}${c.reset}\n`);
    process.exit(1);
  }
  console.log(`${c.dim}Proveedores activos: ${providers.map((p) => p.label).join(", ")}${c.reset}\n`);

  const report = await runCheck(cfg, providers, (msg) => console.log(`${c.dim}${msg}${c.reset}`));

  // --- Reporte ---
  console.log(`\n${c.bold}═══ RESULTADO ═══${c.reset}\n`);
  console.log(`${c.bold}Visibilidad global:${c.reset}  ${bar(report.visibilityScore)}  ${c.cyan}${report.visibilityScore}%${c.reset}  ${c.dim}(${report.mentions}/${report.totalChecks} respuestas te mencionan)${c.reset}`);
  console.log(`${c.bold}Share of voice:${c.reset}     ${bar(report.shareOfVoice)}  ${c.cyan}${report.shareOfVoice}%${c.reset}  ${c.dim}(vs. competidores)${c.reset}\n`);

  console.log(`${c.bold}Por modelo:${c.reset}`);
  for (const p of report.byProvider) {
    if (!p.total) continue;
    console.log(`  ${p.label.padEnd(22)} ${bar(p.visibility)} ${p.visibility}%  ${c.dim}pos. prom: ${p.avgPosition ?? "—"}${c.reset}`);
  }

  if (report.topCompetitors.length) {
    console.log(`\n${c.bold}Competidores más citados:${c.reset}`);
    for (const t of report.topCompetitors.slice(0, 5)) console.log(`  ${c.red}•${c.reset} ${t.name} ${c.dim}(${t.count} menciones)${c.reset}`);
  }

  if (report.topSources.length) {
    console.log(`\n${c.bold}Fuentes que cita la IA:${c.reset}`);
    for (const s of report.topSources.slice(0, 6)) console.log(`  ${c.mag}↗${c.reset} ${s.domain} ${c.dim}(${s.count})${c.reset}`);
  }

  console.log(`\n${c.bold}📋 Recomendaciones:${c.reset}`);
  report.recommendations.forEach((r, i) => console.log(`  ${i + 1}. ${r}`));

  const errs = report.rawResults.filter((r) => r.error);
  if (errs.length) {
    console.log(`\n${c.yellow}⚠ ${errs.length} chequeos fallaron:${c.reset}`);
    for (const e of errs.slice(0, 3)) console.log(`  ${c.dim}[${e.providerLabel}] ${e.error.slice(0, 120)}${c.reset}`);
  }

  // Guarda el JSON completo para el dashboard / debugging.
  const outPath = join(__dirname, "last-report.json");
  writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log(`\n${c.dim}Reporte completo guardado en ${outPath}${c.reset}\n`);
}

main().catch((e) => { console.error("\n❌ Error:", e); process.exit(1); });
