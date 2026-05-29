// Helper común para los scripts check-*.mjs: parsing de argv, detección
// de modo (CI vs local), resolución del repo dir.

import { resolve } from "node:path";

/**
 * Parsea argumentos comunes a todos los checks. Soporta:
 *   --format=github | --format=human    (default: human local, github en CI)
 *   --repo-dir=<path>                   (para tests con fixtures)
 *   --no-exit                           (para tests: no llama process.exit)
 *   --base-ref=<branch>                 (para check-vtv: target branch del PR)
 *
 * @param {string[]} [argv] - default: process.argv.slice(2)
 * @returns {{ format: "github" | "human", repoDir: string, noExit: boolean, baseRef: string | null }}
 */
export function parseArgs(argv = process.argv.slice(2)) {
  const isCI = process.env.GITHUB_ACTIONS === "true";
  let format = isCI ? "github" : "human";
  let repoDir = process.cwd();
  let noExit = false;
  let baseRef = process.env.GITHUB_BASE_REF || null;

  for (const arg of argv) {
    if (arg === "--no-exit") {
      noExit = true;
    } else if (arg.startsWith("--format=")) {
      const value = arg.slice("--format=".length);
      if (value === "github" || value === "human") {
        format = value;
      }
    } else if (arg.startsWith("--repo-dir=")) {
      repoDir = resolve(arg.slice("--repo-dir=".length));
    } else if (arg.startsWith("--base-ref=")) {
      baseRef = arg.slice("--base-ref=".length);
    }
  }

  return { format, repoDir, noExit, baseRef };
}

/**
 * Detecta si estamos corriendo dentro de un evento de PR a main.
 * Importa para check-vtv que solo se evalúa al apuntar a main.
 *
 * @param {string | null} baseRef
 * @returns {boolean}
 */
export function targetsMain(baseRef) {
  if (!baseRef) return false;
  return baseRef === "main" || baseRef === "refs/heads/main";
}
