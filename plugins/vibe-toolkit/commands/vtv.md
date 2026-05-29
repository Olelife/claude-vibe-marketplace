---
description: Maneja el RFC del proyecto en el ciclo VTV (Draft → Building → Built). Invocá esto al iniciar, en cambios grandes, y antes de deployar.
---

# /vtv — Verificación Técnica de Vibecoding

Tu trabajo: mantener el RFC del proyecto al día en cada fase. El RFC vive en un Google Doc gestionado por el skill `anthropic-skills:vibecoding-rfc` (creado por Demian). Vos sos el dispatcher que decide qué acción pedirle al skill según el estado actual.

## ⚠️ Importante

Este comando **NO conversa con el usuario sobre la idea** — esa conversación la hace el skill. Vos:

1. Leés `VTV.md` para saber en qué fase estamos.
2. Llamás al skill `anthropic-skills:vibecoding-rfc` con el verbo correcto (crear / mover a Building / mover a Built / agregar notas).
3. Después de que el skill termine, **actualizás `VTV.md`** con el link al RFC, el nuevo status, la fecha, y la categoría.

## Detectar fase actual

Leé `VTV.md` en la raíz del proyecto.

- Si **no existe** → tratá como `NONE` y avisá al usuario (probablemente clonó el repo sin correr `/setup` antes).
- Si **existe**, parseá el campo `Status:`. Valores posibles: `NONE`, `Draft`, `Open for Comments`, `Building`, `Built`, `Shipped`, `Abandoned`, `Graduated to Engineering`.

## Cuál acción tomar según fase

### Si Status = `NONE` (sin RFC todavía)

Acción: **crear RFC nuevo en Draft**.

1. Anunciá al usuario:
   ```
   Voy a crear tu RFC. El skill te va a hacer algunas preguntas
   (qué hace, por qué, audiencia, datos sensibles). Después de
   crearlo, lo voy a registrar acá en VTV.md.
   ```
2. Invocá el skill `anthropic-skills:vibecoding-rfc` con la intención clara de **crear nuevo RFC**. Si el usuario te pasó info en el prompt, pasala al skill como contexto para que no la repregunte (nombre del repo, APP_NAME de `.env.local`, etc.).
3. Esperá a que el skill termine: tiene que devolver el **link al Google Doc**, la **categoría (1.1 o 1.2)**, y confirmación del Slack broadcast.
4. Actualizá `VTV.md` con esos datos. Setear `Status: Draft`.

### Si Status = `Draft` o `Open for Comments`

Acción: **mover a `Building`** (el usuario está arrancando a construir).

1. Verificá que el remote `origin` apunte a `github.com/Olelife/*`. Si no, **rechazá**: "Antes de pasar a Building, tu repo tiene que estar en Olelife. Pediselo a Ingeniería (ver `${CLAUDE_PLUGIN_ROOT}/docs/02-github-vercel.md`)."
2. Si el RFC es **1.2 Red Zone**, advertí: "Tu RFC es Red Zone. ¿Ya hablaste con Engineering y resolviste la check? Si no, parate acá."
3. Invocá el skill `anthropic-skills:vibecoding-rfc` con la intención de **mover a Building**. Pasale el link del RFC (lo tenés en `VTV.md`) y la URL del repo.
4. Esperá confirmación del skill (status actualizado + Building VTV checks insertados).
5. Actualizá `VTV.md`: `Status: Building`, fecha de hoy.

### Si Status = `Building`

Acción depende del subargumento. Si el usuario dijo `/vtv` solo (sin más contexto): asumí **actualizar notas**. Si lo invocó `/deploy`, asumí **mover a Built**.

#### Sub-acción "update notes" (default si solo `/vtv`)

1. Preguntá al usuario qué quiere registrar (decisión, pivot, nueva dependencia, etc.).
2. Invocá el skill para agregar al campo `Notas` del RFC.
3. NO cambies el status. Actualizá solo la fecha en `VTV.md`.

#### Sub-acción "move to Built" (si viene de `/deploy`)

1. Corré el chequeo de datos sensibles (skill `sensitive-data-check`, o directamente `node "${CLAUDE_PLUGIN_ROOT}/guardrails/check-sensitive-data.mjs" --format=human --no-exit`) y verificá que no haya hallazgos críticos en `src/app/(public)/`.
2. Verificá housekeeping:
   - README.md existe y no está vacío.
   - .env.example existe y no contiene valores reales (debe tener placeholders).
   - .gitignore cubre `.env*`.
3. Si **alguno falla**, rechazá: "No puedo pasar el RFC a Built porque falla [X]. Resolvelo primero y volvé a correr `/deploy`."
4. Invocá el skill con la intención de **mover a Built**. Pasale la URL de Vercel (preguntala al usuario si no la sabés). El skill va a resolver los housekeeping VTV checks y broadcast en Slack.
5. Actualizá `VTV.md`: `Status: Built`, fecha, agregá la URL al campo de Build info.

### Si Status = `Built` o `Shipped`

Acción default: **actualizar notas** (mismo flujo que "update notes" arriba).

Si el usuario explícitamente pide "abandonado" o "graduate to engineering":
- Invocá el skill con esa intención.
- Actualizá `VTV.md` con el nuevo status.

## Plantilla de VTV.md después de cada acción

Reemplazá el archivo completo con este formato:

```markdown
# VTV — Verificación Técnica de Vibecoding

> Este archivo es la fuente de verdad del estado del RFC de esta app.
> Lo mantiene actualizado el comando `/vtv` automáticamente — no lo edites a mano.

**RFC:** <link-al-google-doc>
**Status:** <nuevo-status>
**Categoría VTV:** <1.1 Safe Zone | 1.2 Red Zone>
**Última actualización:** <YYYY-MM-DD>

---

## Historial

- <YYYY-MM-DD>: <status anterior> → <status nuevo>. <breve descripción>
- (entradas anteriores se preservan)

---

Más contexto y reglas de cada estado: [${CLAUDE_PLUGIN_ROOT}/docs/00-vtv.md](${CLAUDE_PLUGIN_ROOT}/docs/00-vtv.md).
```

Cuando actualices, **preservá el historial anterior** y agregá una línea nueva al inicio. NO borres líneas históricas.

## Si el skill falla

Si `anthropic-skills:vibecoding-rfc` no está disponible (no instalado, conector de Drive/Slack inactivo, error de auth):

1. Avisá al usuario claramente: "El skill de Demian no está respondiendo. Probá [instalarlo / activar el conector de Drive / Slack]."
2. **No avances** con la fase pendiente — el RFC en Drive es obligatorio. El status en `VTV.md` queda como estaba.
3. Si el usuario insiste en seguir sin RFC, advertí fuerte pero permitilo (es decisión suya): actualizá `VTV.md` con `Status: <whatever-corresponde> (sin RFC en Drive, override del usuario)`. Esto va a hacer que los hooks lo molesten en cada acción posterior — el costo correcto del shortcut.

## Reglas para vos (Claude)

- NUNCA edites `VTV.md` antes de que el skill confirme el cambio en el Drive doc. Si el skill falla, `VTV.md` no se actualiza.
- NUNCA borres el historial de `VTV.md`.
- NUNCA crees un RFC paralelo si ya hay uno en `VTV.md`. Actualizá el existente.
- Si el usuario te pide "saltearse" el VTV, recordale las reglas innegociables (`AGENTS.md` rule 4): sin RFC en Drive, no se construye ni se deploya.
