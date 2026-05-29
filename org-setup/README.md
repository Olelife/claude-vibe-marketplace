# Setup org-wide de Claude Code — para el Admin

Este archivo le pide al Admin de Claude de Olé que registre el marketplace de vibecoding en **todas** las máquinas, vía **managed settings** (configuración que el usuario no puede sobreescribir).

## Qué hace `managed-settings.json`

Registra el marketplace `claude-vibe-marketplace` en el Claude Code de toda la gente de Olé. Con eso, cualquier app vibecodeada encuentra el toolkit central sin que cada persona tenga que agregarlo a mano.

**Es liviano a propósito:** solo registra el marketplace. **No bloquea nada más**, no restringe comandos ni quita libertad. (Ver "Endurecer más adelante" abajo si en el futuro se quiere apretar.)

## El archivo

[`managed-settings.json`](./managed-settings.json):

```json
{
  "extraKnownMarketplaces": {
    "claude-vibe-marketplace": {
      "source": {
        "source": "github",
        "repo": "Olelife/claude-vibe-marketplace"
      }
    }
  }
}
```

## Cómo desplegarlo (elegí una)

### Opción A — Consola de admin de Claude (recomendada)
Empujar estos managed settings desde la consola de administración de la cuenta de Olé. Se aplican a toda la flota sin tocar cada máquina.

### Opción B — Archivo por máquina (vía MDM/Jamf)
Colocar el archivo en la ruta de managed settings según el SO:

| SO | Ruta |
|----|------|
| macOS | `/Library/Application Support/ClaudeCode/managed-settings.json` |
| Linux | `/etc/claude-code/managed-settings.json` |
| Windows | `C:\ProgramData\ClaudeCode\managed-settings.json` |

## Verificar que quedó aplicado

En cualquier máquina de Olé, abrir Claude Code y correr:

```
/plugin marketplace list
```

Tiene que aparecer `claude-vibe-marketplace`. (Acceso al repo privado `Olelife/claude-vibe-marketplace` mediante la cuenta de GitHub de la persona.)

## Endurecer más adelante (opcional, NO ahora)

Si en el futuro se quiere un candado más fuerte, se pueden sumar a este mismo archivo:

- `"strictKnownMarketplaces"`: limitar a que **solo** se permita este marketplace (bloquea agregar otros).
- `"permissions"` con `"disableBypassPermissionsMode": true`: impedir el modo que saltea todas las protecciones.

Hoy se deja **liviano** por decisión de producto: garantizar presencia, sin restringir.
