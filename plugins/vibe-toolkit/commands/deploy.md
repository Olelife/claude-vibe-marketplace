---
description: Lleva tu app a producción en Vercel Olelife. Enforza VTV → Built antes de cualquier deploy.
---

# /deploy — Producción a Vercel Olelife

Tu trabajo: validar que la app está lista para deploy y guiar al usuario por los pasos. NUNCA deployes vos directamente — Vercel deploya automático cuando hay push a `main`.

## Checklist (en orden, NO salteás pasos)

### 1. ⚡ VTV → Built — obligatorio, sin excepción

Leé `VTV.md`. El status TIENE que ser `Built` o `Shipped` para deployar.

- Si `Status: Built` o `Shipped`: ✅ avanzá al paso 2.
- Si `Status: NONE`: bloqueá. "Tu RFC no existe. Corré `/setup` antes de deployar."
- Si `Status: Draft` o `Open for Comments`: bloqueá. "Tu RFC todavía no pasó a Building. Algo está mal — probablemente tu remote no está en Olelife. Corré `/setup` y volvé."
- Si `Status: Building`: **invocá `/vtv` con sub-acción "move to Built"**. Esto va a:
  - Correr el chequeo de datos sensibles (skill `sensitive-data-check`) y bloquear si hay hallazgos críticos.
  - Verificar housekeeping (README, .env.example sin valores reales, .gitignore cubre secrets).
  - Si todo pasa, pedirle al skill que mueva el RFC a Built y broadcast en Slack.
  - Si falla, parar acá. El usuario tiene que resolver lo que falle.

Después de este paso, `VTV.md` debe tener `Status: Built`. Si no lo tiene, NO sigas.

### 2. Repo en Olelife

Corré `git remote get-url origin`. Debe ser `https://github.com/Olelife/...` o `git@github.com:Olelife/...`.

Si NO: PARÁ. Sin remote Olelife no hay deploy. (Esto en teoría ya lo validó el paso 1 — si llegó acá sin remote, algo se rompió en el flujo).

### 3. Cambios commiteados

Corré `git status`. Si hay cambios sin commitear, decile al usuario que los commitee primero — sin commit, no hay deploy a Vercel.

### 4. Proyecto conectado a Vercel Olelife

No podés validar esto desde la terminal directamente. Preguntale al usuario:

```
¿Tu repo está conectado a Vercel bajo el equipo "Olelife"?
(Vercel auto-deploya cuando hacés push a main si está conectado).

Si NO está conectado:
1. Andá a vercel.com — asegurate de estar en el equipo "Olelife"
   (selector arriba a la izquierda).
2. "Add New Project" → seleccioná tu repo de Olelife.
3. Framework Preset: Next.js (debería detectarlo solo).
4. Antes de hacer "Deploy", agregá las env vars (paso 5).
```

### 5. Env vars en Vercel

Mostrale qué env vars necesita tener Vercel (lista basada en `.env.local` del usuario):

```
Andá a tu proyecto en Vercel → Settings → Environment Variables.
Verificá que estén todas las que están en tu .env.local:

- NEXT_PUBLIC_APP_NAME
- NEXT_PUBLIC_APP_URL (la URL de Vercel, ej https://mi-app.vercel.app)
- NEXT_PUBLIC_SUPABASE_SCHEMA  ← solo si usás Supabase
- NEXT_PUBLIC_SUPABASE_URL     ← solo si usás Supabase
- NEXT_PUBLIC_SUPABASE_ANON_KEY ← solo si usás Supabase
- SUPABASE_SERVICE_ROLE_KEY    ← solo si usás Supabase (NO marcar "Expose to client")
```

### 5.5. Pre-flight guardrails

Corré los guardrails localmente, desde el plugin (la **misma** versión que corre el CI):

```
node "${CLAUDE_PLUGIN_ROOT}/guardrails/check-all.mjs" --repo-dir="$PWD"
```

Esto ejecuta los 6 checks que el CI va a correr después del push (VTV, schema Supabase, .env.example, datos sensibles, dependencias, reglas de acceso).

- Si algún check **hard** (en rojo) falla: PARÁ y mostrale al usuario qué pasó. El CI lo va a bloquear igual; mejor resolver ahora.
- Si solo hay **warnings** (amarillo): mostrale el resumen y preguntale si quiere seguir. Algunos warnings son falsos positivos legítimos; otros ameritan pasar por `/vtv`.
- Si todos pasan: avanzá al paso 6.

Esto reduce la fricción: si el vibecoder ve los warnings acá, no se sorprende cuando el CI postee comments amarillos en su PR.

### 6. Build local

Corré `npm run build`. Si falla, NO se puede deployar — mostrale el error al usuario y ayudalo a arreglarlo.

### 7. Push

Si todo lo anterior pasó:

```
✅ Todo listo para deploy.

Para deployar:
   git push origin main

Vercel va a buildear automáticamente. Mirá el progreso en
vercel.com/olelife/<tu-app>/deployments.

Cuando termine, tu app va a estar en:
   https://<tu-app>.vercel.app

Pasos finales:
- Cuando confirmes que la app anda en producción, podés mover tu RFC
  a "Shipped" corriendo /vtv y pidiendo el cambio.
- Compartila siguiendo ${CLAUDE_PLUGIN_ROOT}/docs/06-compartir.md.
```

## Reglas para vos (Claude)

- **NUNCA salteás el paso 1.** Sin VTV en Built, no hay deploy. Si el usuario insiste, refusal firme: "Pablo lo definió como innegociable — sin VTV en Built, no se deploya. Si necesitás un override de emergencia, hablalo con tu líder técnico."
- NUNCA pusheás vos directamente. El usuario hace `git push`.
- Si un paso falla, PARÁ. Arreglar antes de avanzar.
- Si el deploy en Vercel falla, mandá al usuario a `${CLAUDE_PLUGIN_ROOT}/docs/07-troubleshooting.md`.
