// Source of truth para comparar package.json vs .claude/allowed-deps.json.
//
// El hook bash en .claude/hooks/pre-tool-warn.sh líneas 75-86 hace una
// versión simplificada de este check al detectar `npm install <pkg>`.
// Acá lo hacemos completo: barremos TODO el package.json para detectar
// drift histórico (alguien instaló algo sin pasar por Claude).

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Lee .claude/allowed-deps.json y devuelve sets para lookup O(1).
 *
 * @param {string} [repoDir]
 * @returns {{ production: Set<string>, development: Set<string>, exists: boolean }}
 */
export function readAllowlist(repoDir = process.cwd()) {
  const file = resolve(repoDir, ".claude/allowed-deps.json");
  if (!existsSync(file)) {
    return { production: new Set(), development: new Set(), exists: false };
  }
  const data = JSON.parse(readFileSync(file, "utf8"));
  return {
    production: new Set(data.production || []),
    development: new Set(data.development || []),
    exists: true,
  };
}

/**
 * Lee package.json del repo.
 *
 * @param {string} [repoDir]
 * @returns {{ dependencies: Record<string,string>, devDependencies: Record<string,string>, exists: boolean }}
 */
export function readPackageJson(repoDir = process.cwd()) {
  const file = resolve(repoDir, "package.json");
  if (!existsSync(file)) {
    return { dependencies: {}, devDependencies: {}, exists: false };
  }
  const data = JSON.parse(readFileSync(file, "utf8"));
  return {
    dependencies: data.dependencies || {},
    devDependencies: data.devDependencies || {},
    exists: true,
  };
}

/**
 * Compara package.json contra el allowlist. Devuelve los paquetes que están
 * en package.json pero NO en el allowlist, agrupados por tipo.
 *
 * @param {string} [repoDir]
 * @returns {{ extraProd: string[], extraDev: string[], allowlistExists: boolean, packageExists: boolean }}
 */
export function diff(repoDir = process.cwd()) {
  const allow = readAllowlist(repoDir);
  const pkg = readPackageJson(repoDir);

  const extraProd = Object.keys(pkg.dependencies).filter(
    (name) => !allow.production.has(name),
  );
  const extraDev = Object.keys(pkg.devDependencies).filter(
    (name) => !allow.development.has(name),
  );

  return {
    extraProd,
    extraDev,
    allowlistExists: allow.exists,
    packageExists: pkg.exists,
  };
}
