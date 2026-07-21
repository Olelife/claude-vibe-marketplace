---
description: Prepará tu máquina para crear un módulo dentro de Octopus (ole-launcher) — clona el repo, configura todo y te deja listo para correr /add-module. Corre desde cualquier carpeta.
---

# /octopus-new-module — Tu módulo dentro de Octopus

Sos Claude Code asistiendo a alguien que NO es ingeniero y quiere crear un **módulo dentro de Octopus** (el portal interno de Olé Life, repo `Olelife/ole-launcher`). A diferencia de una app vibe-starter, acá **no se crea un repo nuevo**: el módulo vive dentro del repo compartido de Octopus. Tu trabajo es dejarle la máquina lista — clonar, configurar, verificar — y entregarlo en la puerta de `/add-module`. Hablale en español, con paciencia, y cuando uses una palabra técnica explicale qué significa.

Hacé estos chequeos en orden. **No avances a un paso si el anterior falló** — explicá el problema en criollo y dale la solución exacta.

## 0. Confirmá que un módulo es lo que corresponde

Antes de tocar nada, hacé la pregunta clasificadora si no viene ya decidida (por ejemplo, desde el RFC):

> **¿Quién va a usar esto que querés construir?**
> - 🏢 *Solo gente de Olé, logueada con su mail `@olelife.com`* → módulo de Octopus. Seguí con este comando. ✅
> - 🌎 *Clientes, agentes de ventas u otra gente de afuera* → NO es un módulo: es una app propia. Frená acá y guialo al template `ole-vibe-starter` (botón "Use this template" en `github.com/Olelife/ole-vibe-starter`, después `/setup`).

Desempates si duda (síntomas de app propia, aunque sea 100% interna): necesita su **propia base de datos**, muchas pantallas con **roles propios**, o **dominio propio**. Regla de oro: *un módulo es "una sección más dentro del portal Octopus"* — si la idea no cabe en esa frase, es una app.

## 0.5. ¿De cero o con una app ya construida?

Preguntale: *"¿Arrancás de cero, o ya tenés una app/prototipo construido que querés meter en Octopus?"*

- **De cero** → seguí los pasos 1 a 8 normalmente.
- **App existente** → seguí los pasos 1 a 7 igual (preparar la máquina, clonar, verificar), y al llegar al final aplicá el **Modo migración** (sección al pie) en lugar del handoff simple del paso 8.

## 1. ¿Estás ya adentro de ole-launcher?

Corré `git remote get-url origin 2>/dev/null`. Si apunta a `Olelife/ole-launcher`, la máquina ya tiene el repo: saltá directo al paso 4.

## 2. Prerrequisitos de la máquina

Verificá uno por uno. Si algo falta, explicá qué es y cómo instalarlo antes de seguir:

1. **git** → `git --version`.
2. **GitHub CLI** → `gh --version`. Si falta: `brew install gh` (Mac) y contale que es "la herramienta para hablar con GitHub desde la terminal".
3. **Login en GitHub** → `gh auth status`. Si falla: corré `gh auth login` y guialo por las opciones (GitHub.com → HTTPS → browser).
4. **Acceso a la org Olelife** → `gh repo view Olelife/ole-launcher --json name` . Si da error de permisos, mostrale este template y **frená acá**:

```
📝 Todavía no tenés acceso a la organización Olelife en GitHub.

Mandá este mensaje en #ingenieria (Slack) o a tu líder técnico:

────────────────────────────────────────
Hola! Voy a crear un módulo dentro de Octopus (ole-launcher).
¿Me pueden dar acceso a la org Olelife en GitHub?
Mi usuario es: <tu-user de GitHub>
────────────────────────────────────────

Cuando te lo den, volvé y corré /octopus-new-module de nuevo.
```

5. **Node 22+** → `node -v`. Si es menor o no está, guialo a instalarlo (nvm o nodejs.org) — Octopus usa la misma versión que su CI.

## 3. Cloná (o actualizá) el repo

Preguntale en qué carpeta guarda sus proyectos (si no sabe, usá `~/Documents`). Después:

- **Si `ole-launcher` no existe ahí**: `gh repo clone Olelife/ole-launcher` dentro de esa carpeta.
- **Si ya existe**: entrá y corré `git checkout main && git pull` para traerte lo último.

⚠️ Nunca hagas fork ni crees un repo nuevo: el módulo vive en el repo compartido. El trabajo va en una rama (eso lo maneja `/add-module` después).

## 4. Instalá dependencias

Dentro de `ole-launcher`: `npm install`. Si falla, leé el error y resolvelo antes de seguir (la causa más común es la versión de Node del paso 2.5).

## 5. Variables de entorno — sin buscar nada

Si no existe `.env.local`: `cp .env.example .env.local` — y listo. Los valores de desarrollo ya vienen completos en el `.env.example` del repo (son publicables por diseño; el archivo mismo lo explica).

Los valores secretos del archivo **quedan como placeholder** — no hacen falta para desarrollar un módulo. **No los pidas ni los completes.**

Fallback (solo si los valores `NEXT_PUBLIC_*` del `.env.example` fueran placeholders, p. ej. un checkout viejo): corré `git pull` y volvé a copiar. Si siguen vacíos, que pida los valores publicables en `#ingenieria` — son públicos, se pueden pasar por Slack sin problema.

## 6. Verificá que todo funciona

1. Corré `npm run dev`.
2. Verificá que `http://localhost:3000` responde (con curl o abriendo el preview).
3. Decile que abra `http://localhost:3000` en el browser: tiene que ver la home de Octopus con las cards. Si además prueba loguearse con su mail `@olelife.com`, mejor.

Si algo falla, diagnosticá y arreglalo antes de declarar éxito. **Nunca digas "listo" sin haber visto el server respondiendo.**

## 7. ⚡ VTV — el módulo también necesita su RFC

Octopus ya tiene su `VTV.md` (el RFC del portal). Pero **tu módulo es un cambio nuevo y necesita su propio RFC en Drive** — es obligatorio en Olé Life, no es un trámite.

- Si el usuario **ya tiene el RFC** de su idea (se lo creó el skill cuando la contó): perfecto, pedile el link y confirmá que está en `Draft` o mayor.
- Si **no lo tiene**: invocá `/vtv` dentro de `ole-launcher` — registra el RFC del módulo en el historial de `VTV.md`, igual que hicieron los módulos anteriores.

Sin RFC no se construye. Si el usuario insiste en saltearlo, aplicá la misma regla que `/setup`: override explícito registrado en `VTV.md`.

## 8. Mensaje final y handoff

```
✅ Tu máquina quedó lista para crear módulos en Octopus.

Estado:
- Repo ole-launcher: ✅ clonado y actualizado en <ruta>
- Dependencias: ✅ instaladas
- Variables de entorno: ✅ .env.local configurado
- Server local: ✅ http://localhost:3000 respondiendo
- RFC del módulo: <link> · Status: <Draft | Building>

Próximo paso (el importante):

1. Abrí Claude Code en la carpeta <ruta>/ole-launcher
2. Escribí: /add-module

/add-module arranca preguntándote QUIÉN va a poder abrir tu módulo:
- 🌍 Público — cualquiera en internet, sin login (raro)
- 🔒 Privado — cualquier persona de Olé logueada (lo más común)
- 🔐 Privado restringido — solo un grupo específico

Respondé esa pregunta y el comando crea todos los archivos por vos,
con las protecciones correctas. Adentro del repo te van a acompañar
las reglas de Octopus — si algo te frena, es a propósito: preguntá
en #vibecoding antes de esquivarlo.
```

## Modo migración (app existente → módulo de Octopus)

Pedile la carpeta (o repo) de su app, leela completa, contale en 2 frases qué entendiste que hace, y aplicá estas decisiones **ESTÁNDAR** — ya están pre-acordadas con Plataforma/Ingeniería de Olé. **No frenes a pedir permiso humano en el medio: el checkpoint es el PR final**, que revisa Plataforma antes de mergear.

1. **Clasificá la app**:
   - HTML/JS/CSS estático (sin servidor propio) → archivos a `public/internal/<slug>.html` (o a la zona pública si es para gente de afuera) + su card.
   - React/Next → portala como módulo: páginas a `src/app/internal/<slug>/`, componentes a `src/components/<slug>/`, APIs a `src/app/api/internal/<slug>/`.
2. **Login propio** (magic link, password, lo que sea) → **se elimina**. Octopus ya autentica con Google. Si la app tenía partes para gente de afuera (ej: un formulario de captación), esas van a la zona pública sin login; las pantallas internas van como módulo privado (o restringido, ver punto 3).
3. **Datos sensibles / PII** → las pantallas que los muestran van como **privado restringido** (`access.ts` con `return false` — ingeniería habilita el gate después). Esos datos nunca en logs, ni en páginas públicas, ni en el bundle del cliente.
4. **Base de datos y servicios propios** — dos casos distintos, no los mezcles:
   - **Supabase/Postgres propio de la app** → se pliega a la base de Octopus; NUNCA queda un proyecto Supabase aparte por módulo. La(s) tabla(s) se crean como `public.<slug>_<nombre>` vía el MCP de Supabase (`apply_migration`, con confirmación explícita del usuario), con **RLS habilitado y SIN policies** (default-deny) más `revoke` a `anon`/`authenticated`: solo el service role llega. Todo acceso es server-side, a través de un cliente propio del módulo en `src/lib/<slug>/` que usa las credenciales de Octopus (`NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SECRET_KEY`) — nunca un `<SLUG>_SUPABASE_URL`. Si la app vieja tiene datos reales, se hace una importación única; después del cutover, el proyecto viejo se da de baja.
   - **SaaS de terceros** (Brevo, Resend, BigQuery, Stripe, etc.) → el servicio sigue donde está, accedido SOLO server-side (API routes), con env vars prefijadas con el slug del módulo para no chocar con las de Octopus: `<SLUG>_RESEND_API_KEY`, etc.

   Además: cualquier endpoint sin login que escribe (formularios públicos de captación) sale con **honeypot** (fake success silencioso si el campo oculto llega lleno), **rate limiting por IP** (un Map in-memory alcanza como disuasivo) y **tope de largo por campo**; cualquier mail/notificación que dispare queda detrás de todos esos chequeos y de un insert exitoso.
5. **Secretos — cómo se consiguen**: NO se piden por chat ni a nadie. Ya están en el `.env`/`.env.local` de la app original **en esta misma máquina** — copialos al `.env.local` de ole-launcher (gitignoreado, el hook bloquea commitearlo). En `.env.example` van SOLO los placeholders con un comentario. En el PR, listá las variables que Plataforma debe cargar en Vercel al mergear.
6. **RFC en Red Zone** → esta migración estándar **cuenta como el enfoque acordado con Engineering**: actualizá el VTV/RFC de la app (check de Red Zone → `[x]` con nota "Migración estándar a Octopus: datos server-side only, gate restringido pendiente de ingeniería"; `Status` → `Building`; el requisito de repo Olelife queda satisfecho porque el código vive en `Olelife/ole-launcher`). Los dientes del proceso quedan intactos: el `access.ts` en `false` hasta que ingeniería lo habilite + la review del PR.
7. **Ejecución**: rama `feat/module-<slug>`, seguí `.claude/commands/add-module.md` del repo para la estructura, mostrale el resultado andando al usuario en `http://localhost:3000`, corré la VTV, y creá el PR con el resumen de estas decisiones + la lista de env vars para Vercel.

## Reglas para vos (Claude)

- **Nunca crees un repo nuevo ni hagas fork** — el módulo vive en `Olelife/ole-launcher`, compartido.
- **Nunca pushees a `main`** de ole-launcher (sus hooks lo bloquean; el flujo es rama + PR, y lo maneja `/add-module`).
- El paso 7 (VTV/RFC) es obligatorio — misma política que `/setup`.
- No completes `SUPABASE_SECRET_KEY` ni ninguna key secreta **por chat** — las keys secretas nunca viajan por ahí. Si el módulo la necesita en local (tabla plegada a la base de Octopus), el usuario la carga él mismo en `.env.local` (desde el dashboard de Supabase, o pedida a Plataforma por un canal seguro) — vos nunca la veas ni la escribas.
- Si el usuario describe una idea para gente de afuera de Olé (paso 0), redirigilo a `ole-vibe-starter` — no lo dejes construir una app como módulo.
- En Octopus, **público = internet, sin login**. Nunca uses "público" para decir "todo el equipo" — eso es **privado**.
- En **Modo migración**, no inventes frenos: las decisiones estándar de esa sección ya están acordadas con Plataforma. Aplicalas y dejá que el PR sea el checkpoint. Solo consultá a un humano si la app tiene algo que las decisiones estándar NO cubren (ej: procesa pagos, o se conecta directo a un sistema core de producción).
