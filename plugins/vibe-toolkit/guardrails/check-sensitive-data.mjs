#!/usr/bin/env node
// Check: datos sensibles en src/app/(public)/.
//
// Glob src/app/(public)/**/*.{ts,tsx}, busca:
//   - .from('users') y variantes (tablas sensibles)
//   - .email, .phone, .document, .dni, .passport (campos sensibles)
//
// Severidad: SOFT (warning) — puede haber falsos positivos legítimos.

import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { resolve, join, relative } from "node:path";
import {
  buildFromTableRegex,
  buildFieldAccessRegex,
} from "./_lib/patterns.mjs";
import { parseArgs } from "./_lib/runner.mjs";
import { emit } from "./_lib/report.mjs";

const { format, repoDir, noExit } = parseArgs();

const checkId = "sensitive";
const label = "Datos sensibles en (public)/";
const severity = "soft";
const docLink = "docs/03-datos-sensibles.md";
const contact = "#vibecoding";

const publicDir = resolve(repoDir, "src/app/(public)");

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      out.push(...walk(full));
    } else if (/\.(ts|tsx)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

const files = walk(publicDir);
const findings = [];

const tableRegex = buildFromTableRegex();
const fieldRegex = buildFieldAccessRegex();

for (const file of files) {
  const content = readFileSync(file, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((line, idx) => {
    // Saltear comentarios obvios (línea entera de comment).
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;

    // Reset lastIndex porque los regex son /g.
    tableRegex.lastIndex = 0;
    fieldRegex.lastIndex = 0;

    let m;
    while ((m = tableRegex.exec(line)) !== null) {
      findings.push({
        file: relative(repoDir, file),
        line: idx + 1,
        message: `Acceso a tabla sensible "${m[1]}" desde código público.`,
        kind: "table",
      });
    }

    // Para campos, somos más conservadores: solo flagueamos si la línea
    // también tiene un símbolo de "datos crudos" (probable acceso a row).
    // Heurística simple: si hay `.email` o similar Y `from(` en alguna línea
    // del archivo, hay riesgo. Acá lo simplificamos: flagueamos cualquier acceso.
    while ((m = fieldRegex.exec(line)) !== null) {
      // Evitar matches en imports o nombres de prop sin contexto.
      // No flagueamos si está en una string ("placeholder.email") o en JSX
      // attribute name (`email=`).
      const before = line.slice(0, m.index);
      if (/["'`]/.test(before.slice(-1))) continue; // dentro de string
      findings.push({
        file: relative(repoDir, file),
        line: idx + 1,
        message: `Acceso a campo sensible \`.${m[1]}\` desde código público.`,
        kind: "field",
      });
    }
  });
}

const passed = findings.length === 0;

const humanMessage = passed
  ? `✅ **${label}** · OK\n\nRevisé ${files.length} archivo${files.length === 1 ? "" : "s"} en \`src/app/(public)/\`. No encontré referencias sospechosas.\n\n_Esto NO garantiza que sea seguro — revisá visualmente si manejás datos personales._`
  : [
      `### 🔒 ${label} · ⚠️ Warning`,
      "",
      `**Qué pasó:** Encontré ${findings.length} referencia${findings.length === 1 ? "" : "s"} a tablas/campos con datos personales o sensibles en \`src/app/(public)/\` — el route group accesible SIN login.`,
      "",
      `**Por qué importa:** Cualquier cosa en \`(public)/\` lo ven usuarios anónimos. La **regla #6** de \`AGENTS.md\` dice que datos personales (emails, teléfonos, DNI, etc.) no van ahí. Esto **no es bloqueante** porque puede ser un falso positivo (ej. tabla \`emails\` que solo guarda templates, no destinatarios), pero queremos que lo revises.`,
      "",
      `**Tres opciones:**`,
      "",
      `1. **Mover la página** a \`(internal)/\`, \`(agents)/\` o \`(client)/\` según corresponda. La más común.`,
      `2. **Cambiar la consulta**: usar otra tabla/campo que no contenga datos personales (ej. un view agregado en \`vibe_<app>\`).`,
      `3. **Confirmar que es a propósito**: si efectivamente querés exponer estos datos públicamente, documentalo explícitamente en tu RFC (en la sección "Riesgos") corriendo \`/vtv\`.`,
      "",
      `**Referencias encontradas:**`,
      ...findings.slice(0, 20).map((f) => `- \`${f.file}:${f.line}\` — ${f.message}`),
      findings.length > 20 ? `- ...y ${findings.length - 20} más.` : "",
      "",
      `**Si dudás:** leé [\`${docLink}\`](${docLink}) o preguntá en \`${contact}\`.`,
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
