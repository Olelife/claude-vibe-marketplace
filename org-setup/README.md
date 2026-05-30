# Setup org-wide de Claude Code — para el Admin

Este directorio tiene lo que el **Admin de Claude** y el **Admin de GitHub** de Olé tienen que aplicar **una vez** para que la plataforma de vibecoding funcione en toda la organización.

Son dos cosas, en dos lugares distintos:
1. **Claude** → publicar [`managed-settings.json`](./managed-settings.json) (sección 1).
2. **GitHub** → dar acceso de lectura al repo privado (sección 2). **Esto es obligatorio porque el repo es privado.**

---

## 1. Claude — `managed-settings.json`

[`managed-settings.json`](./managed-settings.json) hace 3 cosas en el Claude Code de toda la gente de Olé (managed = el usuario no lo puede sobreescribir):

| Clave | Qué hace |
|------|----------|
| `extraKnownMarketplaces` | Registra el marketplace `claude-vibe-marketplace` en todas las máquinas. |
| `enabledPlugins` | Force-enable de `vibe-toolkit` (el usuario no lo puede desactivar). |
| `autoInstallEnabledPlugins: true` | Pide que el plugin se **instale solo** si todavía no está (ver caveat de token en la sección 2.C). |
| `hooks.UserPromptSubmit` | Guardrail org-wide: si alguien escribe que va a "crear algo nuevo", Claude pausa y pregunta si ya tiene RFC/VTV. Solo actúa ante intención de proyecto nuevo; en cualquier otro prompt es un no-op. |

### Cómo desplegarlo (elegí una)
- **A — Consola de admin de Claude (recomendada):** publicar estos managed settings desde la consola de administración de la cuenta de Olé. Se aplican a toda la flota.
- **B — Archivo por máquina (MDM/Jamf):**
  - macOS: `/Library/Application Support/ClaudeCode/managed-settings.json`
  - Linux: `/etc/claude-code/managed-settings.json`
  - Windows: `C:\ProgramData\ClaudeCode\managed-settings.json`

> `autoInstallEnabledPlugins` es relativamente nuevo. Si tu versión de Claude Code lo ignora, no rompe nada — pero conviene **probar en una máquina real** que el plugin efectivamente se instale solo.

---

## 2. GitHub — el repo `claude-vibe-marketplace` es PRIVADO

Como es privado, hay que asegurar **acceso de lectura** a quien lo necesita. Son 3 puntos (A y B obligatorios; C solo si querés instalación 100% sin intervención).

### A. 🔴 Dar lectura del repo a toda la gente que vibecodea — OBLIGATORIO
Sin esto, `/plugin install` falla con *"Repository not found"*. Dos formas:

- **Opción simple (si Olé tiene GitHub Enterprise):** cambiar la visibilidad del repo de **Private** a **Internal**. "Internal" = visible para **todos los miembros de la organización**, sin grants individuales. Sigue sin ser público.
  `Settings` del repo → *Danger Zone / Change visibility* → **Internal**.
- **Opción con Team (si no hay Enterprise / querés acotar):** crear (o usar) un Team de la org con los vibecoders y darle **Read** sobre el repo.
  `Settings` del repo → **Collaborators and teams** → *Add team* → rol **Read**.

### B. 🔴 Cada dev autenticado a GitHub — OBLIGATORIO (normalmente ya está)
La instalación/actualización manual del plugin usa el credential helper de git del dev. Cada persona necesita estar logueada (`gh auth login`, o keychain). Con eso, `/plugin marketplace add` + `/plugin install` funcionan. **La mayoría ya lo tiene.**

### C. 🟡 Token en el entorno — SOLO para instalación/auto-update 100% headless
El auto-install (`autoInstallEnabledPlugins`) y el auto-update de fondo corren **sin** el credential helper, así que para un repo **privado** necesitan un token en el entorno de cada máquina:

| Variable | Notas |
|----------|-------|
| `GITHUB_TOKEN` o `GH_TOKEN` | PAT o GitHub App token, con scope `repo` (lectura del repo privado) |

Se setea por MDM o en `.zshrc`/`.bashrc`: `export GITHUB_TOKEN=...`

- **Si lo ponés:** el plugin se instala/actualiza solo, sin que el dev toque nada.
- **Si NO lo ponés:** el dev hace un `/plugin install vibe-toolkit@claude-vibe-marketplace` una sola vez (funciona con su login). Es 1 clic, low-friction. **Recomendado arrancar así** y sumar el token después si querés full hands-off.

### D. ✅ CI de las apps — YA RESUELTO (no hay que hacer nada)
El workflow reusable y la composite action se sirven con el setting *Actions → Access: organization* del repo central (ya aplicado) + la política de Actions de la org (ya lo permite). No requiere token. Verificado en PRs reales.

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
