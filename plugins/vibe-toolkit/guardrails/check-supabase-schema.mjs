#!/usr/bin/env node
// Check: Supabase schema "public" prohibido.
//
// Glob supabase/migrations/*.sql, busca CREATE/ALTER/DROP TABLE public.*
// Severidad: HARD (regla #4 — sin override válido).

import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { resolve, join, relative } from "node:path";
import { PUBLIC_SCHEMA_FORBIDDEN } from "./_lib/patterns.mjs";
import { parseArgs } from "./_lib/runner.mjs";
import { emit } from "./_lib/report.mjs";

const { format, repoDir, noExit } = parseArgs();

const checkId = "schema";
const label = "Supabase schema (no public.*)";
const severity = "hard";
const docLink = "docs/05-supabase.md";
const contact = "#vibecoding";

const migrationsDir = resolve(repoDir, "supabase/migrations");
const findings = [];

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      out.push(...walk(full));
    } else if (entry.endsWith(".sql")) {
      out.push(full);
    }
  }
  return out;
}

const files = walk(migrationsDir);

for (const file of files) {
  const content = readFileSync(file, "utf8");
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (PUBLIC_SCHEMA_FORBIDDEN.test(line)) {
      findings.push({
        file: relative(repoDir, file),
        line: idx + 1,
        message: `Migración crea/altera/borra tabla en schema 'public': "${line.trim()}"`,
      });
    }
  });
}

const passed = findings.length === 0;

const humanMessage = passed
  ? `✅ **${label}** · OK\n\nRevisé ${files.length} archivo${files.length === 1 ? "" : "s"} en \`supabase/migrations/\`. Ninguna toca el schema \`public\`.`
  : [
      `### 🗄️ ${label} · ❌ Falla`,
      "",
      `**Qué pasó:** Encontré ${findings.length === 1 ? "1 migración que crea o modifica tablas" : `${findings.length} migraciones que crean o modifican tablas`} en el schema \`public\`.`,
      "",
      `**Por qué importa:** La **regla #4** de \`AGENTS.md\` es absoluta: en Olé, el schema \`public\` lo comparte TODO el ecosistema (apps de producto, automations, ETL). Tocar \`public\` desde un vibe-app puede romper sistemas críticos a 3000km de tu app. **No hay override válido.**`,
      "",
      `**Cómo arreglarlo:**`,
      "",
      `1. Cambiá \`public.<tabla>\` por \`vibe_<APP_NAME>.<tabla>\` en cada migración.`,
      `2. Verificá que \`src/config/app.ts\` tenga el \`SUPABASE_SCHEMA\` correcto (\`vibe_<app_name>\`).`,
      `3. Si la migración ya se aplicó en producción, **parate y avisá a tu líder técnico** — hay que revertir antes de seguir.`,
      "",
      `**Archivos afectados:**`,
      ...findings.map((f) => `- \`${f.file}:${f.line}\` — \`${f.message.replace(/^Migración crea\/altera\/borra tabla en schema 'public': "/, "").replace(/"$/, "")}\``),
      "",
      `**Si dudás:** leé [\`${docLink}\`](${docLink}) o preguntá en \`${contact}\`.`,
    ].join("\n");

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
