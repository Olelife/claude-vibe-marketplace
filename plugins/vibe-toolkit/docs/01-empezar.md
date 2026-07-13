# 01 · Empezar

> Esta es tu guía de bienvenida. Si recién clonaste el repo y no sabés por dónde arrancar, leé esto.

## ¿Qué es vibe-starter?

Es un proyecto base — un "boilerplate" — para que cualquier persona de Olé Life pueda construir su propia app vibecodeada (creada con la ayuda de Claude Code) sin tener que arrancar desde cero ni preocuparse por cosas como login, deploy o seguridad. Ya viene todo armado: vos solo agregás las páginas que tu app necesita.

## ⚠️ Antes que nada: ¿app propia o módulo de Octopus?

Hay dos caminos para vibecodear en Olé, y elegir bien te ahorra días:

> **¿Quién va a usar esto que querés construir?**
> - 🏢 *Solo gente de Olé, logueada con su mail `@olelife.com`* → probablemente **no necesitás una app nueva**: tu idea es un **módulo de Octopus** (el portal interno, repo `ole-launcher`). No sigas con esta guía — corré **`/octopus-nuevo-modulo`** en cualquier sesión de Claude Code y te deja todo listo.
> - 🌎 *Clientes, agentes de ventas u otra gente de afuera* → sí, va como **app propia** con vibe-starter. Seguí leyendo. ✅

Desempates si dudás (síntomas de app propia, aunque sea 100% interna): necesita su **propia base de datos**, muchas pantallas con **roles propios**, o **dominio propio**. Regla de oro: *un módulo es "una sección más dentro del portal Octopus"* — si tu idea no cabe en esa frase, es una app.

## 🔴 Paso 0 — antes de tocar este repo: tu RFC en Drive

Antes de clonar este repo, lo ideal es que ya tengas un **RFC en Google Drive** describiendo tu app. Es el documento de verificación técnica (VTV) que mantiene visible y segura tu app dentro de Olé Life.

Si no lo tenés todavía, hay dos opciones:

- **Opción A (recomendada)**: abrí Claude Code (o claude.ai) en cualquier sesión sin estar dentro de este repo, y decile *"tengo una idea de vibecoding"*. El skill de Demian te guía a crear el RFC en `Status: Draft`. Después volvés acá.
- **Opción B**: corré `/setup` directamente — el comando va a detectar que no tenés RFC y disparar `/vtv` para crearlo en el acto.

Cualquiera de las dos opciones funciona. La A es más limpia (no mezclás conversación sobre la idea con setup técnico), la B es más rápida si ya sabés qué querés hacer.

**Sin RFC en Drive, no se construye ni se deploya.** No es opcional — el comando `/setup` y `/deploy` lo enforzan. Más detalle en [00-vtv.md](00-vtv.md).

## ¿Qué necesitás antes de empezar?

1. **Cuenta de GitHub en la organización Olelife**.
   - ¿No la tenés? Pedila en `#ingenieria` (o a tu líder técnico) mandando: *"Hola, necesito acceso a la org Olelife en GitHub. Mi usuario es <tu-user>."*

2. **Claude Code instalado**. Si llegaste hasta acá, ya lo tenés.

3. **Acceso a Vercel del equipo Olelife**.
   - Lo gestionás después, no ahora. Ver [02-github-vercel.md](02-github-vercel.md).

4. **RFC de tu app en Drive** (ver Paso 0 arriba). Si no lo tenés, `/setup` lo crea.

5. **Si vas a usar base de datos (Supabase)**: necesitás que un líder técnico apruebe tu RFC antes. Ver [05-supabase.md](05-supabase.md).

## Mini-glosario rápido

Si alguna de estas palabras te suena extraña, no te preocupes — está bien explicada en [08-glosario.md](08-glosario.md):

- **Repo (repositorio)**: la carpeta de tu app, versionada en GitHub.
- **Deploy**: subir tu app a internet para que otros la usen.
- **Env var (variable de entorno)**: un valor secreto (como una API key) que la app necesita pero no se sube a GitHub.
- **Route group**: una carpeta dentro de `src/app/` que agrupa páginas con el mismo nivel de acceso.

## Tu primer paso

Abrí Claude Code dentro de esta carpeta y escribí:

```
/setup
```

Claude te va a guiar paso a paso para configurar todo lo que falta — incluido el RFC (`/vtv`) si todavía no lo tenés.

## Después de `/setup`, ¿qué sigue?

1. Empezar a construir. Para agregar una página nueva, escribí `/add-page <ruta> <rol>` (ej: `/add-page perfil client`).
2. Cuando quieras agregar un componente (botón, card, modal, etc.), usá `/add-component <nombre>` (ej: `/add-component dialog`).
3. Cuando quieras probar tu app, corré `npm run dev` y abrí `http://localhost:3000`.
4. Cuando estés listo para que otros la usen, corré `/vtv` y después `/deploy`.

## ¿Algo no entiendo, qué hago?

- Si Claude dice una palabra rara: abrí [08-glosario.md](08-glosario.md).
- Si tenés un error que no entendés: abrí [07-troubleshooting.md](07-troubleshooting.md).
- Si nada de eso ayuda: preguntá en `#vibecoding` en Slack. **Preguntar es siempre más barato que arreglar después.**

## ¿Qué hago ahora?

Andá a Claude Code y escribí `/setup`.
