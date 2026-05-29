# 02 · GitHub y Vercel — dónde vive tu app

> Tu app DEBE vivir en `github.com/Olelife/<nombre-de-tu-app>` y deployar en Vercel del equipo Olelife. No es opcional. Acá te explicamos por qué y cómo.

## ¿Por qué no puedo dejarla en mi cuenta personal?

Si tu app vive en tu GitHub personal (ej. `github.com/maria-perez/mi-app`), pasa esto:

- **Si te vas de Olé**, el código se pierde con vos. Nadie más puede arreglarlo, mantenerlo o seguir construyéndolo.
- **Nadie más en Olé puede ayudarte** porque no tienen permisos en tu cuenta.
- **No podemos auditar la seguridad**: si tu app maneja datos de Olé, esos datos quedan colgados de una cuenta personal.
- **Vercel Olelife no se puede conectar** a un repo personal.

Por eso: **todos los repos de apps vibecodeadas viven en `github.com/Olelife/<nombre>`.**

## ¿Cómo pido mi repo a Ingeniería?

Mandá este mensaje (literal, completalo con tus datos) al canal `#ingenieria` en Slack, o directamente a tu líder técnico:

```
Hola! Estoy arrancando una app vibecodeada con vibe-starter.
¿Me podés crear un repo en github.com/Olelife/<nombre-de-mi-app>?

- Nombre que pensé: <ej. calculadora-comisiones>
- Qué hace en una línea: <ej. calcula comisiones de los agentes según producto vendido>
- Quién la va a usar: <ej. empleados de Olé + agentes>
- ¿Va a usar datos sensibles? <sí/no>

Gracias!
```

**Mientras esperás la respuesta**, podés seguir trabajando local. Tu Claude Code funciona perfecto sin remote, solo NO vas a poder deployar.

## Cuando recibís el link al repo

Te van a mandar algo tipo `git@github.com:Olelife/calculadora-comisiones.git`. Para conectar tu carpeta local a ese repo:

```bash
# Si todavía no inicializaste git (`/setup` lo hace automático):
git init
git add .
git commit -m "chore: init from vibe-starter"

# Conectar al remote:
git remote add origin git@github.com:Olelife/<tu-app>.git
git push -u origin main
```

Si ya tenías otro remote (porque clonaste el vibe-starter), primero quitalo:

```bash
git remote remove origin
git remote add origin git@github.com:Olelife/<tu-app>.git
```

## Conectar Vercel

Una vez que el repo está en Olelife:

1. Andá a [vercel.com](https://vercel.com).
2. **Arriba a la izquierda, asegurate de estar en el equipo "Olelife"** (no en tu cuenta personal). Hay un selector con el avatar — clickealo y elegí "Olelife".
3. Click en **"Add New Project"**.
4. Buscá tu repo de Olelife y dale **"Import"**.
5. Framework Preset: dejá **Next.js** (debería detectarlo solo).
6. **NO hagas click en "Deploy" todavía** — primero agregá las variables de entorno (ver siguiente sección).

### Agregar las variables de entorno en Vercel

En la pantalla previa al primer deploy (o en `Settings → Environment Variables`), agregá:

- `APP_NAME` → el nombre corto de tu app (igual al de `.env.local`).
- `NEXT_PUBLIC_APP_URL` → la URL de Vercel (te la van a dar después del primer deploy, podés actualizarla).
- Si usás Supabase (corriste `/enable-supabase`):
  - `SUPABASE_SCHEMA` → `vibe_<APP_NAME>`
  - `NEXT_PUBLIC_SUPABASE_URL` → te lo pasa el líder técnico
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → te lo pasa el líder técnico
  - `SUPABASE_SERVICE_ROLE_KEY` → ⚠️ ¡NO marques "Expose to client"!

Después de agregarlas, ya podés darle "Deploy".

## Errores típicos

### "Vercel no encuentra mi repo"

Estás en tu cuenta personal de Vercel, no en el equipo Olelife. Cambialo arriba a la izquierda.

### "git push falla con 'permission denied'"

No tenés acceso al repo. Verificá con Ingeniería que te agregaron como colaborador.

### "Vercel buildea pero la app falla en runtime"

99% de las veces es una env var que falta o está mal. Andá a Vercel → Settings → Environment Variables y revisá.

### "Cambié las env vars pero la app sigue rota"

Vercel necesita un nuevo deploy para tomar env vars nuevas. Hacé `git commit --allow-empty -m "redeploy"` + `git push`.

## ¿Qué hago ahora?

- Si todavía no tenés repo: mandá el mensaje de arriba a Ingeniería.
- Si ya tenés el repo: conectalo a Vercel siguiendo los pasos.
- Si todo está listo: volvé a `01-empezar.md` y seguí con `/setup`.
