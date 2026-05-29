# 08 · Glosario — qué significa cada palabra rara

> Cuando Claude (o cualquier ingeniero) use una palabra que no entendés, buscala acá.

## Git y GitHub

**Repo (repositorio)**
La carpeta de tu app con todo su historial de cambios. Vive en GitHub bajo la org Olelife.
Ej: `github.com/Olelife/calculadora-comisiones`.

**Commit**
Una foto de tu código en un momento dado. Cada cambio importante = un commit nuevo.
Ej: `git commit -m "agregar página de perfil"`.

**Push**
Subir tus commits a GitHub. Hasta que no pusheás, los cambios solo viven en tu compu.
Ej: `git push origin main`.

**Branch (rama)**
Una línea paralela de desarrollo. La rama principal se llama `main`. Para apps simples, podés trabajar siempre en `main`.

**Remote**
La dirección del repo en GitHub. Tu carpeta local "apunta" al remote.

## Deploy y Vercel

**Deploy**
Publicar tu app en internet para que otros la usen. Vercel deploya automático cuando hacés `git push`.

**Build**
El proceso de compilar tu código a algo que el navegador entiende. Si el build falla, no hay deploy.

**Preview deploy**
Cada vez que pusheás a una rama que NO es `main`, Vercel crea un deploy temporal con una URL única para probar antes de mergear.

**Production deploy**
El deploy "real" — el que sirve la URL principal de tu app. Sale de pushear a `main`.

## Variables de entorno

**Env var (variable de entorno)**
Un valor que tu app necesita pero NO va en el código (por seguridad o porque cambia entre local y producción). Ej: `NEXT_PUBLIC_SUPABASE_URL`.

**`.env.local`**
El archivo donde tenés tus env vars en local. NUNCA se sube a GitHub.

**`.env.example`**
Plantilla con los nombres de las env vars (sin valores) que se sube a GitHub para que otros sepan qué necesitan.

**`NEXT_PUBLIC_` prefix**
Las env vars que empiezan así se exponen al browser. Solo poné cosas que pueden ser públicas (URLs, IDs no-secretos). NUNCA pongas un secret token con este prefix.

## Next.js específicos

**App Router**
La forma moderna de organizar páginas en Next.js. Cada carpeta dentro de `src/app/` es una ruta.

**`page.tsx`**
El archivo que define el contenido de una ruta. La ruta es la carpeta donde vive: `src/app/perfil/page.tsx` → `/perfil`.

**`layout.tsx`**
Un "envoltorio" que se aplica a todas las páginas de una carpeta. Útil para headers, footers, sidebars, y chequeos de auth.

**Route group**
Una carpeta con paréntesis en el nombre: `(public)`, `(internal)`, etc. Sirve para organizar páginas sin cambiar la URL. En vibe-starter usamos esto para agrupar por rol.

**Server Component**
Una página/componente que se ejecuta solo en el servidor. Por default todo en Next.js App Router es así. Puede hacer queries a la DB directamente.

**Client Component**
Una página/componente que se ejecuta en el browser. Lleva `"use client"` al inicio. Necesario para cosas con interactividad (estado, eventos, formularios complejos).

**Server Action**
Una función que se ejecuta en el servidor pero la llamás desde un componente cliente. Lleva `"use server"`. Sirve para forms y mutaciones.

**Middleware**
Código que corre antes de cada request. En vibe-starter lo usamos solo para refrescar la sesión de Supabase, NO para autorizar.

## Supabase

**Schema**
Como una "subcarpeta" dentro de la base de datos que agrupa tablas relacionadas. Tu app vibe-starter tiene su schema dedicado: `vibe_<APP_NAME>`.

**Tabla**
Una colección de filas con columnas. Ej: tabla `comisiones` con columnas `id`, `agente_email`, `monto`.

**RLS (Row Level Security)**
La regla de Supabase que define quién puede leer/escribir cada fila. Obligatorio en toda tabla nueva. Sin RLS, cualquier usuario logueado lee todo.

**Policy**
Una regla específica de RLS. Ej: "los agentes pueden ver solo sus propias filas".

**Migration**
Un archivo `.sql` que cambia la estructura de la DB (crear tabla, agregar columna, etc.). En vibe-starter las migraciones las aplica un ingeniero senior, no vos.

**Anon key / Public key**
La key pública de Supabase. Se expone al browser. Tiene permisos limitados.

**Service role key**
La key administrativa de Supabase. NUNCA se expone al browser. Solo en código server.

## Auth

**OAuth**
Un protocolo donde una app te autentica usando una cuenta de otro servicio (Google, GitHub, etc.). Vibe-starter usa OAuth con Google.

**Sesión (session)**
La forma en que la app "recuerda" que estás logueado entre páginas. Vive en una cookie.

**Callback URL**
La URL a la que Google te redirige después de loguear. Es `https://<tu-app>/auth/callback`.

**JWT**
Un token de auth firmado. Supabase usa esto internamente, no vas a tocar JWTs directamente.

## TypeScript / React

**TypeScript**
JavaScript con tipos. Te ayuda a detectar errores antes de correr el código.

**Type / Interface**
La forma de describir qué shape tiene un valor. Ej: `type User = { email: string; role: string }`.

**Props**
Los parámetros que recibe un componente React. Ej: `<Button label="Aceptar" />` — `label` es una prop.

**Hook**
Una función React que empieza con `use` (ej. `useState`, `useEffect`). Solo se usan en client components.

**JSX / TSX**
El "HTML dentro de JavaScript" que React usa. `.tsx` = TypeScript + JSX.

## Tailwind y shadcn

**Tailwind**
Una forma de dar estilo escribiendo clases en lugar de CSS separado. Ej: `className="text-2xl font-bold"`.

**shadcn/ui**
Una colección de componentes pre-armados (botones, cards, modales). Se "agregan" con `/add-component <nombre>`.

## Otros

**RFC**
Request For Comments. En vibe-starter es el doc en Drive que describe tu app. Se crea con `/vtv`.

**VTV**
Verificación Técnica de Vibecoding. El proceso de revisión de tu app antes de deployar. Se gatilla con `/vtv`.

**Hook (de Claude Code)**
Un script que corre automáticamente en eventos de Claude Code (antes de un tool, al inicio de una sesión, etc). Vibe-starter los usa para advertirte.

**Allowlist**
Lista de cosas permitidas. Vibe-starter tiene `.claude/allowed-deps.json` con paquetes de npm pre-aprobados.

## ¿No está acá la palabra que buscaba?

- Pegasela a Claude y pedile explicación corta.
- Si te parece importante, agregala a este archivo (ediltalo vos mismo, es Markdown simple).
- Si querés feedback de un humano: postea en `#vibecoding`.
