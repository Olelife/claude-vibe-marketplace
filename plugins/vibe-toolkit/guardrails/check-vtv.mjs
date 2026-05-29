#!/usr/bin/env node
// Check: VTV gate.
//
// Valida que VTV.md tenga un Status que permita push cuando estamos en un
// PR contra `main`. En feature branches sin target main, pasa silencioso.
//
// Severidad: HARD (regla #1 innegociable).

import { readStatus, explainStatus } from "./_lib/vtv.mjs";
import { parseArgs, targetsMain } from "./_lib/runner.mjs";
import { emit } from "./_lib/report.mjs";

const { format, repoDir, noExit, baseRef } = parseArgs();
const onMainPR = targetsMain(baseRef);
const { status, rfc, exists } = readStatus(repoDir);

const checkId = "vtv";
const label = "VTV gate (status >= Building)";
const severity = "hard";
const docLink = "docs/00-vtv.md";
const contact = "#vibecoding";

// Caso 1: no estamos apuntando a main → no se evalúa.
// El vibecoder puede estar en una feature branch experimentando.
if (!onMainPR && !process.env.FORCE_CHECK_VTV) {
  emit(
    {
      checkId,
      label,
      severity,
      passed: true,
      findings: [],
      humanMessage: `✅ **${label}** · OK\n\nNo estás apuntando a \`main\`${baseRef ? ` (target: \`${baseRef}\`)` : ""}, así que el VTV gate no se evalúa.\n\nCuando abras un PR a \`main\`, asegurate de que \`VTV.md\` tenga \`Status: Building\` o superior. Si dudás, corré \`/vtv\`.`,
      docLink,
      contact,
    },
    { format, repoDir, noExit },
  );
} else {
  // Caso 2: apuntando a main (o forzado). Validamos.
  const reason = explainStatus(status, "push");
  if (reason === null) {
    emit(
      {
        checkId,
        label,
        severity,
        passed: true,
        findings: [],
        humanMessage: `✅ **${label}** · OK\n\nTu \`VTV.md\` está en \`Status: ${status}\`${rfc ? ` ([RFC](${rfc}))` : ""}. Push permitido.`,
        docLink,
        contact,
      },
      { format, repoDir, noExit },
    );
  } else {
    // Falla: armamos el mensaje educativo en español.
    const humanMessage = [
      `### 🚦 ${label} · ❌ Falla`,
      "",
      `**Qué pasó:** ${reason}`,
      "",
      `**Por qué importa:** La **regla #1** de \`AGENTS.md\` dice "VTV es ley". Sin un RFC en \`Building\` o superior, nadie en Olé sabe oficialmente que estás construyendo esto.`,
      "",
      `**Cómo arreglarlo:**`,
      "",
      `1. Asegurate de que tu repo está en \`github.com/Olelife/*\`. Si no, pediselo a Ingeniería (\`docs/02-github-vercel.md\`).`,
      `2. En Claude Code, corré \`/vtv\`. El comando detecta el estado actual y te guía para moverlo a \`Building\`.`,
      `3. Hacé un commit (o un \`git commit --allow-empty -m "chore: VTV building"\`) y volvé a pushear.`,
      "",
      `**Estado actual:**`,
      `- \`Status: ${status}\``,
      rfc ? `- RFC: ${rfc}` : `- RFC: (todavía no creado)`,
      exists ? `- \`VTV.md\` existe` : `- ⚠️ \`VTV.md\` NO existe — corré \`/setup\``,
      "",
      `**Si dudás:** leé [\`${docLink}\`](${docLink}) o preguntá en \`${contact}\`.`,
    ].join("\n");

    const findings = [
      {
        file: "VTV.md",
        line: 1,
        message: `Status "${status}" no permite push a main (mínimo: Building).`,
      },
    ];

    emit(
      {
        checkId,
        label,
        severity,
        passed: false,
        findings,
        humanMessage,
        docLink,
        contact,
      },
      { format, repoDir, noExit },
    );
  }
}
