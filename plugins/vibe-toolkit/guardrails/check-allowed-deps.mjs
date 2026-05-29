#!/usr/bin/env node
// Check: dependencies en package.json vs .claude/allowed-deps.json.
//
// Severidad: SOFT (warning) — override existe vía /vtv.

import { diff } from "./_lib/deps.mjs";
import { parseArgs } from "./_lib/runner.mjs";
import { emit } from "./_lib/report.mjs";

const { format, repoDir, noExit } = parseArgs();

const checkId = "deps";
const label = "Dependencias en allowlist";
const severity = "soft";
const docLink = ".claude/allowed-deps.json";
const contact = "#vibecoding";

const result = diff(repoDir);
const findings = [];

if (!result.packageExists) {
  emit(
    {
      checkId,
      label,
      severity,
      passed: true,
      findings: [],
      humanMessage: `✅ **${label}** · OK\n\nNo encontré \`package.json\`. Skipping.`,
      docLink,
      contact,
    },
    { format, repoDir, noExit },
  );
} else if (!result.allowlistExists) {
  emit(
    {
      checkId,
      label,
      severity,
      passed: true,
      findings: [],
      humanMessage: `✅ **${label}** · OK\n\nNo encontré \`.claude/allowed-deps.json\`. Si querés activar esta validación, copialo del vibe-starter base.`,
      docLink,
      contact,
    },
    { format, repoDir, noExit },
  );
} else {
  for (const name of result.extraProd) {
    findings.push({
      file: "package.json",
      line: 1,
      message: `dependency "${name}" no está en el allowlist (production).`,
    });
  }
  for (const name of result.extraDev) {
    findings.push({
      file: "package.json",
      line: 1,
      message: `devDependency "${name}" no está en el allowlist (development).`,
    });
  }

  const passed = findings.length === 0;

  const humanMessage = passed
    ? `✅ **${label}** · OK\n\nTodas tus dependencias están en \`.claude/allowed-deps.json\`. 👌`
    : [
        `### 📦 ${label} · ⚠️ Warning`,
        "",
        `**Qué pasó:** Tu \`package.json\` tiene ${findings.length} paquete${findings.length === 1 ? "" : "s"} que no está${findings.length === 1 ? "" : "n"} en el allowlist \`.claude/allowed-deps.json\`.`,
        "",
        `**Por qué importa:** La **regla #7** de \`AGENTS.md\` pide que las dependencias estén pre-aprobadas. Esto es para evitar que pulemos el stack sin querer (ej. agregar otra librería de UI cuando ya tenemos shadcn). **No es bloqueante** — hay overrides legítimos, pero querés que pase por VTV.`,
        "",
        `**Tres opciones:**`,
        "",
        `1. **Sacar la dependencia**: si fue accidental o no la necesitás, \`npm uninstall <paquete>\`.`,
        `2. **Agregarla al allowlist via VTV**: corré \`/vtv\` y documentá por qué la necesitás. Después, agregá el nombre a \`.claude/allowed-deps.json\` (\`production\` o \`development\` según corresponda).`,
        `3. **Reemplazarla**: a veces hay un equivalente en stack base que sirve (ej. \`date-fns\` ya está aprobado para fechas).`,
        "",
        result.extraProd.length > 0
          ? `**Production deps fuera del allowlist:**\n${result.extraProd.map((n) => `- \`${n}\``).join("\n")}`
          : "",
        result.extraDev.length > 0
          ? `**Dev deps fuera del allowlist:**\n${result.extraDev.map((n) => `- \`${n}\``).join("\n")}`
          : "",
        "",
        `**Si dudás:** leé [\`${docLink}\`](${docLink}) (la lista actual) o preguntá en \`${contact}\`.`,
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
