// Estandariza el output de cada check-*.mjs.
//
// Cada check construye un objeto Report y llama emit(). Esto:
//   - Escribe .check-report.json (lo lee la sticky-comment composite action).
//   - Imprime GH annotations (::warning|::error file=... ::msg) si --format=github.
//   - Imprime texto humano en español si --format=human.
//   - Hace process.exit(passed ? 0 : 1) salvo --no-exit.

import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * @typedef {Object} Finding
 * @property {string} file - ruta relativa al repo
 * @property {number} [line] - 1-indexed; default 1
 * @property {string} message - una línea, en español
 */

/**
 * @typedef {Object} Report
 * @property {string} checkId - kebab-case, e.g. "vtv"
 * @property {string} label - human, e.g. "VTV gate"
 * @property {"hard" | "soft"} severity
 * @property {boolean} passed
 * @property {Finding[]} findings
 * @property {string} humanMessage - markdown completo en español para PR comment / consola
 * @property {string} [docLink] - relativo al repo, e.g. "docs/00-vtv.md"
 * @property {string} [contact] - donde preguntar, e.g. "#vibecoding"
 */

const COLORS = {
  green: "[32m",
  red: "[31m",
  yellow: "[33m",
  dim: "[2m",
  bold: "[1m",
  off: "[0m",
};

/**
 * Procesa el Report y termina (o devuelve) según opciones.
 *
 * @param {Report} report
 * @param {{ format?: "github" | "human", repoDir?: string, noExit?: boolean }} [opts]
 * @returns {number} exit code (0 passed, 1 failed)
 */
export function emit(report, opts = {}) {
  const {
    format = "human",
    repoDir = process.cwd(),
    noExit = false,
  } = opts;

  // 1. Escribir .check-report.json — lo consume sticky-comment.
  const jsonPath = resolve(repoDir, ".check-report.json");
  try {
    writeFileSync(jsonPath, JSON.stringify(report, null, 2));
  } catch {
    // En entornos read-only o tests, no es crítico.
  }

  // 2. Output según formato.
  if (format === "github") {
    // GH annotations: aparecen en el "Files changed" tab del PR.
    const level = report.severity === "hard" ? "error" : "warning";
    for (const f of report.findings) {
      // Escape de newlines (\n no permitido en una sola annotation line).
      const msg = f.message.replace(/\r?\n/g, " ").replace(/::/g, ":");
      console.log(
        `::${level} file=${f.file},line=${f.line ?? 1}::${msg}`,
      );
    }

    // Group con el humanMessage completo, expandible en logs.
    console.log(`::group::${report.label} — detalle`);
    console.log(report.humanMessage);
    console.log("::endgroup::");
  } else {
    // Texto humano para `npm run check:*` local.
    const icon = report.passed
      ? `${COLORS.green}✓${COLORS.off}`
      : report.severity === "hard"
        ? `${COLORS.red}✗${COLORS.off}`
        : `${COLORS.yellow}⚠${COLORS.off}`;
    const sevTag =
      report.severity === "hard"
        ? `${COLORS.dim}[hard]${COLORS.off}`
        : `${COLORS.dim}[soft]${COLORS.off}`;
    console.log(`\n${icon} ${COLORS.bold}${report.label}${COLORS.off} ${sevTag}`);
    console.log(report.humanMessage);
  }

  // 3. Exit code.
  // Soft fail con --format=github devuelve 0 para no manchar el step en rojo
  // (el step tiene continue-on-error y queremos warning naranja, no rojo).
  // Igual GH muestra el warning en summary.
  const shouldFail =
    !report.passed && (report.severity === "hard" || format !== "github");

  const code = shouldFail ? 1 : 0;
  // process.exitCode siempre se setea — así, aunque `--no-exit` evite la
  // llamada a process.exit() (útil cuando un test spawnea el script y quiere
  // inspeccionar stdout sin interrupciones), Node termina con el código
  // correcto cuando el script naturalmente acaba.
  process.exitCode = code;
  if (!noExit) {
    process.exit(code);
  }
  return code;
}

/**
 * Construye un report "passed" con humanMessage estándar.
 * Útil para evitar repetir boilerplate.
 *
 * @param {Pick<Report, "checkId" | "label" | "severity" | "docLink" | "contact"> & { okMessage: string }} base
 * @returns {Report}
 */
export function passReport({ checkId, label, severity, docLink, contact, okMessage }) {
  return {
    checkId,
    label,
    severity,
    passed: true,
    findings: [],
    humanMessage: `✅ **${label}** · OK\n\n${okMessage}`,
    docLink,
    contact,
  };
}
