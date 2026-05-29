#!/usr/bin/env node
// Runner local: corre todos los checks en serie, agrupa por severidad,
// imprime tabla coloreada, y devuelve exit 1 si algún HARD falla.
//
// Lo invocan:
//   - `npm run check:all` (desarrollo local)
//   - `npm run ci:local` (chain con lint+typecheck+build+scaffolding)
//   - `/deploy` como pre-flight (paso 5.5)

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Reenviamos --repo-dir a cada check hijo. Así, cuando /deploy corre este runner
// desde el plugin (node ${CLAUDE_PLUGIN_ROOT}/guardrails/check-all.mjs --repo-dir="$PWD"),
// los checks evalúan el repo de la app y no el directorio del plugin.
const repoDirArg = process.argv.slice(2).find((a) => a.startsWith("--repo-dir="));
const childExtraArgs = repoDirArg ? [repoDirArg] : [];

const COLORS = {
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  dim: "\x1b[2m",
  bold: "\x1b[1m",
  off: "\x1b[0m",
};

const CHECKS = [
  { id: "vtv",       label: "VTV gate",          severity: "hard", script: "check-vtv.mjs" },
  { id: "schema",    label: "Supabase schema",   severity: "hard", script: "check-supabase-schema.mjs" },
  { id: "env",       label: ".env.example",      severity: "hard", script: "check-env-example.mjs" },
  { id: "sensitive", label: "Datos sensibles",   severity: "soft", script: "check-sensitive-data.mjs" },
  { id: "deps",      label: "Dependencias",      severity: "soft", script: "check-allowed-deps.mjs" },
  { id: "access",    label: "Reglas de acceso",  severity: "soft", script: "check-access-rules.mjs" },
];

console.log(`\n${COLORS.bold}== Guardrails de vibe-starter ==${COLORS.off}`);
console.log(`${COLORS.dim}Corriendo ${CHECKS.length} checks…${COLORS.off}\n`);

const results = [];

for (const check of CHECKS) {
  const scriptPath = resolve(__dirname, check.script);

  if (!existsSync(scriptPath)) {
    results.push({
      ...check,
      status: "missing",
      stdout: "",
      stderr: `(script no implementado todavía: ${check.script})`,
    });
    continue;
  }

  // Pasamos por env vars info que --format=human por defecto ya respeta.
  // Forzamos --no-exit para que el child no termine el proceso del runner.
  const r = spawnSync(
    "node",
    [scriptPath, "--format=human", "--no-exit", ...childExtraArgs],
    { encoding: "utf8", env: { ...process.env } },
  );

  results.push({
    ...check,
    status: r.status === 0 ? "pass" : "fail",
    stdout: r.stdout || "",
    stderr: r.stderr || "",
  });
}

// Imprimimos cada resultado en orden con su output completo.
for (const r of results) {
  if (r.status === "missing") {
    console.log(
      `${COLORS.dim}…${COLORS.off} ${COLORS.bold}${r.label}${COLORS.off} ${COLORS.dim}[${r.severity}] — pendiente de Fase B${COLORS.off}`,
    );
  } else {
    process.stdout.write(r.stdout);
  }
}

// Resumen final.
const passed = results.filter((r) => r.status === "pass").length;
const failed = results.filter((r) => r.status === "fail");
const missing = results.filter((r) => r.status === "missing").length;
const hardFails = failed.filter((r) => r.severity === "hard").length;
const softFails = failed.filter((r) => r.severity === "soft").length;

console.log(`\n${COLORS.bold}== Resumen ==${COLORS.off}`);
console.log(`${COLORS.green}✓${COLORS.off} ${passed} pasaron`);
if (hardFails > 0) {
  console.log(`${COLORS.red}✗${COLORS.off} ${hardFails} hard fails (bloquean merge)`);
}
if (softFails > 0) {
  console.log(`${COLORS.yellow}⚠${COLORS.off} ${softFails} warnings (revisá pero no bloquean)`);
}
if (missing > 0) {
  console.log(`${COLORS.dim}…${COLORS.off} ${missing} pendientes de implementar`);
}

if (hardFails > 0) {
  console.log(
    `\n${COLORS.red}Hay hard fails.${COLORS.off} Si pusheás, el CI te va a bloquear el merge. Resolvé los rojos antes.\n`,
  );
  process.exit(1);
}

if (softFails > 0) {
  console.log(
    `\n${COLORS.yellow}Hay warnings.${COLORS.off} El CI los va a marcar amarillo pero no bloquea el merge. Revisalos y decidí.\n`,
  );
}

if (hardFails === 0 && softFails === 0) {
  console.log(`\n${COLORS.green}Todo OK.${COLORS.off} Listo para pushear.\n`);
}

process.exit(0);
