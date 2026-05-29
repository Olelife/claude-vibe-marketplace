#!/usr/bin/env node
// Check: .env.example sin valores reales.
//
// Lee .env.example. Falla si encuentra valores que parecen secretos reales
// (JWT, sk-*, ghp_*, URLs supabase.co, etc).
//
// Severidad: HARD (secret leak inminente — si está acá, va al repo).

import { readFileSync, existsSync } from "node:fs";
import { resolve, relative } from "node:path";
import { looksLikeRealSecret } from "./_lib/patterns.mjs";
import { parseArgs } from "./_lib/runner.mjs";
import { emit } from "./_lib/report.mjs";

const { format, repoDir, noExit } = parseArgs();

const checkId = "env";
const label = ".env.example sin valores reales";
const severity = "hard";
const docLink = "docs/03-datos-sensibles.md";
const contact = "#vibecoding";

const envFile = resolve(repoDir, ".env.example");
const findings = [];

if (!existsSync(envFile)) {
  // No tener .env.example no es un fail catastrófico, pero sí extraño.
  // Lo marcamos como warning informativo (passed=true) para no bloquear.
  emit(
    {
      checkId,
      label,
      severity,
      passed: true,
      findings: [],
      humanMessage: `✅ **${label}** · OK\n\nNo encontré \`.env.example\` en el repo. Si tu app no necesita variables de entorno, está bien. Si sí, agregá el archivo con placeholders (\`your_supabase_url_here\`, etc.).`,
      docLink,
      contact,
    },
    { format, repoDir, noExit },
  );
} else {
  const content = readFileSync(envFile, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((line, idx) => {
    // Saltear comentarios y líneas vacías.
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;

    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) return;

    const key = line.slice(0, eqIdx).trim();
    const value = line.slice(eqIdx + 1).trim();

    // Quitar comillas si las hay.
    const unquoted = value.replace(/^["']|["']$/g, "");

    if (looksLikeRealSecret(unquoted)) {
      findings.push({
        file: relative(repoDir, envFile),
        line: idx + 1,
        message: `La variable \`${key}\` parece tener un valor real, no un placeholder.`,
      });
    }
  });

  const passed = findings.length === 0;

  const humanMessage = passed
    ? `✅ **${label}** · OK\n\n\`.env.example\` no tiene valores que parezcan secretos reales. Bien hecho.`
    : [
        `### 🔑 ${label} · ❌ Falla`,
        "",
        `**Qué pasó:** Encontré ${findings.length} variable${findings.length === 1 ? "" : "s"} en \`.env.example\` con valor${findings.length === 1 ? "" : "es"} que parece${findings.length === 1 ? "" : "n"} ser secreto${findings.length === 1 ? "" : "s"} real${findings.length === 1 ? "" : "es"}.`,
        "",
        `**Por qué importa:** \`.env.example\` está commiteado en git (por diseño — es el template). Si tiene secretos reales, **están en el historial del repo público de Olelife para siempre**, aunque los borres después. Los secretos van en \`.env.local\` (que está en \`.gitignore\`).`,
        "",
        `**Cómo arreglarlo:**`,
        "",
        `1. **Rotá el secreto YA**: ese valor probablemente está leakeado.`,
        `   - Supabase: regenerá la key en Dashboard → Settings → API.`,
        `   - OpenAI/Anthropic: revoke + regenerá.`,
        `   - GitHub PAT: settings → developer settings → tokens → revoke.`,
        `2. Reemplazá en \`.env.example\` el valor por un placeholder como \`your_supabase_anon_key_here\`.`,
        `3. Movelo el valor real a \`.env.local\` (que NO se commitea).`,
        `4. Si ya pusheaste, considerá rewrite del historial (\`git filter-repo\`) — pero primero **avisá a Ingeniería**.`,
        "",
        `**Variables sospechosas:**`,
        ...findings.map((f) => `- \`${f.file}:${f.line}\` — ${f.message}`),
        "",
        `**Si dudás:** leé [\`${docLink}\`](${docLink}) o preguntá en \`${contact}\`. Esto es urgente.`,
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
}
