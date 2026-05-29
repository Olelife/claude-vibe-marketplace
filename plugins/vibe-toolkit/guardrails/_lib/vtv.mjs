// Source of truth ÚNICA para todo lo que sea estado del RFC (VTV.md).
//
// Si cambiás el formato de VTV.md (cómo se escribe `**Status:**`), lo cambiás
// acá y EN UN solo lugar más: el hook bash en .claude/hooks/pre-tool-warn.sh
// línea ~30, que tiene la misma regex en sed por motivos de velocidad
// (no queremos cold start de Node en cada tool call de Claude).
//
// Si algún día la regex bash y la JS se desalinean, ambos tests fallarán
// (scripts/test-scaffolding.sh sección hook + sección guardrails).

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

// Lista canónica de estados posibles del RFC. Cualquier otro valor leído
// se mapea a "UNKNOWN" para señalizar drift.
export const VTV_STATES = /** @type {const} */ ([
  "NONE",
  "Draft",
  "Open for Comments",
  "Building",
  "Built",
  "Shipped",
  "Abandoned",
  "Graduated to Engineering",
]);

// Estados desde los cuales se permite `git push` al repo Olelife.
// Match con .claude/hooks/pre-tool-warn.sh líneas 48-50.
export const ALLOWS_PUSH = new Set([
  "Building",
  "Built",
  "Shipped",
  "Graduated to Engineering",
]);

// Estados desde los cuales se permite `/deploy` a Vercel.
// Match con AGENTS.md regla #1 y docs/00-vtv.md tabla.
export const ALLOWS_DEPLOY = new Set([
  "Built",
  "Shipped",
  "Graduated to Engineering",
]);

/**
 * Lee `VTV.md` y devuelve el status parseado + URL del RFC si hay.
 *
 * @param {string} [repoDir] - directorio raíz del repo (default: cwd).
 * @returns {{ status: string, rfc: string | null, exists: boolean }}
 */
export function readStatus(repoDir = process.cwd()) {
  const file = resolve(repoDir, "VTV.md");
  if (!existsSync(file)) {
    return { status: "MISSING", rfc: null, exists: false };
  }
  const content = readFileSync(file, "utf8");

  // Formato esperado: **Status:** VALOR
  // Misma regex (sintaxis JS) que el sed de pre-tool-warn.sh:30.
  const statusMatch = content.match(/^\*\*Status:\*\*\s*(.+?)\s*$/m);
  const rfcMatch = content.match(/^\*\*RFC:\*\*\s*(.+?)\s*$/m);

  const status = statusMatch ? statusMatch[1].trim() : "NONE";
  const rfcRaw = rfcMatch ? rfcMatch[1].trim() : null;

  // El template tiene `_pendiente — corré /vtv para crearlo_`. Lo tratamos
  // como null para no confundirlo con un URL real.
  const rfc = rfcRaw && !/pendiente|placeholder|_.*_/i.test(rfcRaw) ? rfcRaw : null;

  return { status, rfc, exists: true };
}

/**
 * Devuelve un mensaje humano en español explicando por qué un status NO
 * permite la acción que se le pasa, o null si está OK.
 *
 * @param {string} status - el status leído de VTV.md.
 * @param {"push" | "deploy"} action - qué se quiere hacer.
 * @returns {string | null}
 */
export function explainStatus(status, action) {
  const allowed = action === "deploy" ? ALLOWS_DEPLOY : ALLOWS_PUSH;
  if (allowed.has(status)) return null;

  const accion = action === "deploy" ? "deployar" : "pushear";

  switch (status) {
    case "MISSING":
      return `No existe \`VTV.md\` en este repo. Sin RFC no se puede ${accion}. Corré \`/setup\` (te crea el RFC y guía paso a paso).`;
    case "NONE":
      return `Tu RFC todavía no está creado (\`Status: NONE\`). Para ${accion} necesitás al menos \`Status: ${action === "deploy" ? "Built" : "Building"}\`. Corré \`/vtv\`.`;
    case "Draft":
    case "Open for Comments":
      return `Tu RFC está en \`Status: ${status}\`. Para ${accion} necesitás moverlo a \`${action === "deploy" ? "Built" : "Building"}\`. Corré \`/vtv\` — el comando te guía.`;
    case "Building":
      // Solo puede llegar acá si action === "deploy".
      return `Tu RFC está en \`Building\` (push OK) pero para deployar necesitás \`Built\`. Cuando termines el housekeeping, corré \`/deploy\` que lo mueve automáticamente.`;
    case "Abandoned":
      return `Tu RFC está marcado como \`Abandoned\`. Si lo retomás, corré \`/vtv\` para volver a un estado activo antes de ${accion}.`;
    default:
      return `Tu RFC tiene un \`Status\` desconocido: \`${status}\`. Esperaba uno de: ${VTV_STATES.join(", ")}. Revisá \`VTV.md\` o corré \`/vtv\`.`;
  }
}
