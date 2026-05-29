#!/usr/bin/env node
// Check: src/config/access.ts vs route groups en src/app/.
//
// Detecta:
//   - Route groups (carpetas que arrancan con paréntesis) sin entrada en accessRules.
//   - Entradas en accessRules sin carpeta correspondiente (reglas muertas).
//
// Severidad: SOFT (warning) — drift menor, no bloqueante.

import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { parseArgs } from "./_lib/runner.mjs";
import { emit } from "./_lib/report.mjs";

const { format, repoDir, noExit } = parseArgs();

const checkId = "access";
const label = "Reglas de acceso vs route groups";
const severity = "soft";
const docLink = "docs/04-roles-y-secciones.md";
const contact = "#vibecoding";

const accessFile = resolve(repoDir, "src/config/access.ts");
const appDir = resolve(repoDir, "src/app");

const findings = [];

// Si no existe access.ts, el check no aplica (la app no está estructurada).
if (!existsSync(accessFile)) {
  emit(
    {
      checkId,
      label,
      severity,
      passed: true,
      findings: [],
      humanMessage: `✅ **${label}** · OK\n\nNo encontré \`src/config/access.ts\`. Si tu app no usa route groups por rol, está bien. Si sí, restaurá el archivo del vibe-starter base.`,
      docLink,
      contact,
    },
    { format, repoDir, noExit },
  );
} else {
  // Parser simple: buscamos las claves de accessRules.
  // Match `"(<algo>)":` dentro del objeto.
  const content = readFileSync(accessFile, "utf8");
  const ruleKeys = new Set();
  const ruleRegex = /["']\((\w+)\)["']\s*:/g;
  let m;
  while ((m = ruleRegex.exec(content)) !== null) {
    ruleKeys.add(`(${m[1]})`);
  }

  // Listamos directorios de route groups en src/app/.
  const groupDirs = new Set();
  if (existsSync(appDir)) {
    for (const entry of readdirSync(appDir)) {
      const full = join(appDir, entry);
      if (statSync(full).isDirectory() && /^\(.+\)$/.test(entry)) {
        groupDirs.add(entry);
      }
    }
  }

  // Compute differences.
  const groupsWithoutRule = [...groupDirs].filter((g) => !ruleKeys.has(g));
  const rulesWithoutGroup = [...ruleKeys].filter((r) => !groupDirs.has(r));

  for (const g of groupsWithoutRule) {
    findings.push({
      file: "src/config/access.ts",
      line: 1,
      message: `Route group \`${g}\` existe en src/app/ pero no tiene regla en accessRules — está SIN proteger.`,
      kind: "unprotected",
    });
  }
  for (const r of rulesWithoutGroup) {
    findings.push({
      file: "src/config/access.ts",
      line: 1,
      message: `Regla \`${r}\` está en accessRules pero no hay carpeta correspondiente — regla muerta.`,
      kind: "dead",
    });
  }

  const passed = findings.length === 0;

  const humanMessage = passed
    ? `✅ **${label}** · OK\n\nLos ${ruleKeys.size} route group${ruleKeys.size === 1 ? "" : "s"} en \`src/app/\` tienen su regla de acceso correspondiente. Sin drift.`
    : [
        `### 🔐 ${label} · ⚠️ Warning`,
        "",
        `**Qué pasó:** Hay ${findings.length} desalineación${findings.length === 1 ? "" : "es"} entre tus reglas de acceso (\`src/config/access.ts\`) y los route groups que existen en \`src/app/\`.`,
        "",
        `**Por qué importa:** Si un route group no tiene regla, **no está protegido** — cualquier rol puede entrar. Si una regla apunta a un grupo que no existe, es código muerto que confunde.`,
        "",
        `**Cómo arreglarlo:**`,
        "",
        groupsWithoutRule.length > 0
          ? `**Route groups SIN protección (importante):**\n${groupsWithoutRule.map((g) => `- \`src/app/${g}/\` — agregá una entrada \`"${g}": [...roles]\` en \`accessRules\`.`).join("\n")}`
          : "",
        rulesWithoutGroup.length > 0
          ? `**Reglas muertas (limpieza):**\n${rulesWithoutGroup.map((r) => `- Regla \`"${r}"\` en \`accessRules\` no tiene carpeta. Borrala o creá \`src/app/${r}/\`.`).join("\n")}`
          : "",
        "",
        `**Si dudás:** leé [\`${docLink}\`](${docLink}) o preguntá en \`${contact}\`. También podés correr \`/check-access\` en Claude Code para una explicación más larga.`,
      ]
        .filter(Boolean)
        .join("\n");

  emit(
    {
      checkId,
      label,
      severity,
      passed,
      findings,
      humanMessage,
      docLink,
      contact,
    },
    { format, repoDir, noExit },
  );
}
