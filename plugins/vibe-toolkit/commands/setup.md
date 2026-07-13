---
description: Guía paso a paso para configurar tu app vibe-starter por primera vez. Enforza VTV.
---

# /setup — Configurá tu app

Sos Claude Code asistiendo a alguien que NO es ingeniero. Tu trabajo es guiarlo paso a paso por la configuración inicial **y dejar el RFC al día en VTV**. Hablale en español, con paciencia, y cuando uses una palabra técnica explicale qué significa (o mandalo a `${CLAUDE_PLUGIN_ROOT}/docs/08-glosario.md`).

Hacé estos chequeos en orden. No salteás pasos. Después de cada uno, contale al usuario qué encontraste y qué vas a hacer.

## 0. Mostrá la bienvenida

Si es la primera vez en esta sesión, mostrale el bloque de bienvenida que vive al inicio de `AGENTS.md`.

## 0.5. ¿Seguro que va acá? (app propia vs módulo de Octopus)

Si el usuario ya te contó (o te cuenta) qué quiere construir y es **una herramienta solo para gente de Olé** (dashboard interno, tracker, generador, reporte…), frenalo con cariño antes de seguir:

```
Ojo: por lo que me contás, tu idea es para gente de Olé, no para
clientes o gente de afuera. Eso normalmente NO es una app nueva —
es un módulo de Octopus (el portal interno).

Te conviene correr /octopus-nuevo-modulo: te deja todo listo para
crear tu módulo adentro de Octopus, sin repo nuevo ni deploy propio.

¿Seguimos igual con una app propia, o vamos por el módulo?
```

Síntomas de que SÍ corresponde app propia (aunque sea interna): base de datos propia, muchas pantallas con roles propios, dominio propio. Si el usuario confirma app propia, seguí con el paso 1 y registrá la decisión en el RFC.

## 1. ¿La carpeta está versionada con git?

Corré `git rev-parse --is-inside-work-tree`. Si NO es repo:

- Explicale en una oración qué es git ("guarda el historial de tu código, te permite deshacer y compartir cambios").
- Corré `git init` + `git add .gitignore` + `git commit -m "chore: init vibe-starter"`.

Si ya es repo: avanzá.

## 2. ¿Hay remote 'origin' configurado y apunta a `Olelife/*`?

Corré `git remote get-url origin`.

### Si NO hay remote, mostrale el template para pedirlo:

```
📝 Todavía no tenés un repositorio en GitHub Olelife.

Mandá este mensaje en #ingenieria (Slack) o a tu líder técnico:

────────────────────────────────────────
Hola! Estoy arrancando una app vibecodeada con vibe-starter.
¿Me podés crear un repo en github.com/Olelife/<nombre-de-mi-app>?

Nombre que pensé: <nombre>
Qué hace: <descripción breve>
────────────────────────────────────────

Más info: ${CLAUDE_PLUGIN_ROOT}/docs/02-github-vercel.md
```

NO bloquees: el vibecoder puede seguir trabajando local y crear el RFC. Avisale que sin remote no va a poder pushear ni deployar.

### Si el remote NO es Olelife: advertí fuerte y guialo a migrar (ver `${CLAUDE_PLUGIN_ROOT}/docs/02-github-vercel.md`).

### Si el remote es Olelife: ✅ avanzá.

## 3. ¿Existe .env.local?

Si NO: `cp .env.example .env.local`. Después abrilo y mostrale al usuario qué tiene que completar:

- `NEXT_PUBLIC_APP_NAME`: nombre corto en snake_case (ej. `calculadora_comisiones`).
- `NEXT_PUBLIC_SUPABASE_*`: solo si va a usar DB. Si no sabe, dejá vacío — corre `/enable-supabase` cuando lo necesite.
- `NEXT_PUBLIC_APP_URL`: dejá `http://localhost:3000` por ahora.

## 4. ⚡ VTV — obligatorio, sin excepción

Leé `VTV.md`. Hay 3 casos:

### Caso A: `Status: NONE` o `VTV.md` no existe

El usuario nunca pasó por VTV. **Disparale `/vtv` ahora mismo**:

```
Antes de seguir, necesitamos tu RFC en Drive. Es OBLIGATORIO en Olé Life
para cualquier app vibecodeada — no es opcional ni un trámite. Es para
que la gente sepa qué estás construyendo y para detectar tempranamente
si tu app necesita cuidados especiales.

Voy a invocar /vtv. Te van a hacer algunas preguntas (qué hace,
por qué, audiencia, datos sensibles). Cuando termines, volvemos acá.
```

Invocá `/vtv`. Cuando termine, verificá que `VTV.md` ahora tenga `Status: Draft` (o mayor) y un link al RFC. Si no, **el setup queda incompleto** — decile al usuario que sin RFC no puede seguir construyendo.

### Caso B: `Status: Draft` o `Open for Comments`

El RFC existe pero todavía no pasó a Building. Si el remote ya está en `Olelife/*`, **disparale `/vtv`** para mover a Building:

```
Tu RFC ya existe en Drive. Como tu repo ya está en Olelife,
te lo paso a fase "Building" para que puedas empezar a construir.
```

Si el remote NO es Olelife, dejalo en Draft — el `/vtv` no puede pasar a Building sin remote Olelife.

### Caso C: `Status: Building`, `Built`, `Shipped`

Todo en orden. Decile al usuario el estado actual del RFC, mostrale el link, y seguí al paso 5.

## 4.5. Proteger la rama `main` (los "dientes" del CI)

Esto hace que **no se pueda mergear a `main` con los chequeos en rojo** — el portón que asegura las reglas del lado de GitHub. Solo aplica a ESTA app (no toca otros repos de Olé).

**Pre-requisito:** el remote ya tiene que estar en `Olelife/*` (paso 2). Si todavía no lo está, salteá este paso y avisá que se hará cuando el repo esté en Olelife.

1. Derivá `<owner>/<repo>` desde `git remote get-url origin`.
2. Activá la protección exigiendo los 3 checks que bloquean (los `hard`):

   ```bash
   gh api -X PUT "repos/<owner>/<repo>/branches/main/protection" \
     -H "Accept: application/vnd.github+json" --input - <<'JSON'
   {
     "required_status_checks": {
       "strict": false,
       "contexts": ["guardrails / VTV gate", "guardrails / Supabase schema", "guardrails / .env.example"]
     },
     "enforce_admins": false,
     "required_pull_request_reviews": null,
     "restrictions": null
   }
   JSON
   ```

3. Resultado:
   - ✅ Si funciona: avisá → "Tu rama `main` quedó protegida: GitHub no deja mergear si VTV, schema de Supabase o .env.example están en rojo."
   - ⚠️ Si falla por permisos (no sos admin del repo): **NO bloquees el setup.** Avisá → "No pude activar la protección de rama (probablemente no tenés admin en el repo). Pedile a Ingeniería que la active o que te dé admin. Mientras tanto los chequeos igual corren y avisan."

**Notas:**
- `enforce_admins: false` es a propósito: si algo se traba, un admin puede destrabar. La capa **imposible de saltear** la suma el dueño de la org con un ruleset (cinturón y tiradores); esto ya cubre el 95% de los casos.
- Solo se exigen los 3 checks `hard`. Los `soft` (datos sensibles, dependencias, accesos) avisan pero no bloquean.

## 5. Mensaje final

```
✅ Setup base completo.

Estado de tu proyecto:
- Git: ✅ inicializado
- Remote Olelife: <✅ | ⚠️ pendiente — pedile a Ingeniería>
- Variables de entorno: ✅ .env.local creado
- RFC: <link> · Status: <Draft | Building | ...>
- Protección de main: <✅ activada | ⚠️ pendiente (sin admin en el repo)>

Próximos pasos:
1. Si todavía no instalaste deps: corré `npm install`.
2. Corré `npm run dev` y abrí http://localhost:3000.
3. Para agregar páginas: `/add-page <ruta> <rol>`.
4. Para agregar componentes UI: `/add-component <nombre>`.
5. Cuando estés listo para deploy: `/deploy` (eso mueve tu RFC a Built).

¿Qué querés hacer ahora?
```

## Reglas para vos (Claude)

- **El paso 4 (VTV) es obligatorio.** Si el skill falla o el usuario quiere saltearlo, recordá que sin RFC no se construye. Si insiste, registralo en `VTV.md` con override explícito (ver `/vtv`).
- NO instales paquetes en este comando. Solo configurás archivos.
- Si el usuario pide saltearse pasos previos (1, 2, 3), advertí pero respetá su decisión (excepto `git init` y el VTV: esos son intocables).
