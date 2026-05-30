# Setup org-wide de Claude Code — para el Admin

Este directorio tiene lo que el **Admin de Claude** y el **Admin de GitHub** de Olé tienen que aplicar **una vez** para que la plataforma de vibecoding funcione en toda la organización.

En la práctica es **una sola cosa**: publicar [`managed-settings.json`](./managed-settings.json) en la consola de admin de Claude (sección 1). El repo del marketplace es **público**, así que **no hay que gestionar accesos ni tokens** en GitHub (sección 2).

---

## 1. Claude — `managed-settings.json`

[`managed-settings.json`](./managed-settings.json) hace 3 cosas en el Claude Code de toda la gente de Olé (managed = el usuario no lo puede sobreescribir):

| Clave | Qué hace |
|------|----------|
| `extraKnownMarketplaces` | Registra el marketplace `claude-vibe-marketplace` en todas las máquinas. |
| `enabledPlugins` | Force-enable de `vibe-toolkit` (el usuario no lo puede desactivar). |
| `autoInstallEnabledPlugins: true` | Pide que el plugin se **instale solo** si todavía no está. Como el repo es público, no necesita token. |
| `hooks.UserPromptSubmit` | Guardrail org-wide: si alguien escribe que va a "crear algo nuevo", Claude pausa y pregunta si ya tiene RFC/VTV. Solo actúa ante intención de proyecto nuevo; en cualquier otro prompt es un no-op. |

### Cómo desplegarlo (elegí una)
- **A — Consola de admin de Claude (recomendada):** publicar estos managed settings desde la consola de administración de la cuenta de Olé. Se aplican a toda la flota.
- **B — Archivo por máquina (MDM/Jamf):**
  - macOS: `/Library/Application Support/ClaudeCode/managed-settings.json`
  - Linux: `/etc/claude-code/managed-settings.json`
  - Windows: `C:\ProgramData\ClaudeCode\managed-settings.json`

> `autoInstallEnabledPlugins` es relativamente nuevo. Si tu versión de Claude Code lo ignora, no rompe nada — pero conviene **probar en una máquina real** que el plugin efectivamente se instale solo.

---

## 2. GitHub — el repo `claude-vibe-marketplace` es PÚBLICO

**No hay nada que gestionar.** Al ser público, cualquier persona de Olé (y sus máquinas / el CI) puede leer el repo sin permisos ni tokens:

- ✅ `/plugin install` y el auto-install: funcionan **sin auth**.
- ✅ Auto-update de fondo: funciona **sin token**.
- ✅ CI de las apps (workflow reusable + composite action): funciona **sin token**.
- ✅ Nuevos ingresos: acceso automático (es público) — escala sin tocar nada.

> El repo **no contiene secretos** (comandos, skills, hooks, guardrails y docs — tooling genérico). Por eso es seguro tenerlo público. Si algún día se vuelve a privado, habría que reintroducir acceso (org base permission = Read, o un Team con Read) **y** un token (`GITHUB_TOKEN`/`GH_TOKEN`) en cada máquina para el install/auto-update headless.

---

## 3. Verificar que quedó todo

En una máquina de Olé, abrir Claude Code y correr:
```
/plugin marketplace list      # debe aparecer claude-vibe-marketplace
/help                          # deben aparecer los comandos de vibe-toolkit (/setup, /vtv, ...)
```
Y probar el hook: escribir *"quiero crear una app nueva"* → Claude debería pausar y preguntar por la VTV.

---

## 4. Cómo se actualiza esto a futuro

- **El plugin** (comandos, skills, guardrails): se versiona en este repo. Release = bump `plugins/vibe-toolkit/.claude-plugin/plugin.json` + mover el tag `v1`. Las apps lo reciben (no propaga commits sin bump, por el version-pin).
- **Estos managed settings**: los cambia el Admin de Claude (no se versiona con el plugin). Mantenerlos estables.

## 5. Endurecer más adelante (opcional)
Si en el futuro se quiere un candado más fuerte, sumar a `managed-settings.json`:
- `"strictKnownMarketplaces"`: permitir **solo** este marketplace.
- `"permissions": { "disableBypassPermissionsMode": true }`: impedir el modo que saltea protecciones.

Hoy se deja **liviano** por decisión de producto: garantizar presencia + nudge de VTV, sin restringir.
