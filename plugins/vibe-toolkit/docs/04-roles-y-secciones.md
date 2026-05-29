# 04 · Roles y secciones — cómo organizar tu app

> Tu app puede tener páginas para distintos tipos de usuarios. Acá te explicamos los 4 roles y cómo decidir dónde va cada página.

## Los 4 roles

| Rol            | Quién es                                  | Cómo se identifica |
|----------------|-------------------------------------------|--------------------|
| `anonymous`    | Cualquier persona que entra sin login     | No tiene sesión activa |
| `internal`     | Empleados de Olé Life                     | Email termina en `@olelife.com` |
| `sales_agent`  | Agentes de venta externos                 | Email está en la tabla `sales_agents` de Supabase |
| `client`       | Usuarios finales (clientes de Olé)        | Está logueado pero no califica como internal ni agent |

## Cómo se aplican los roles a las páginas

Tu app tiene 4 **route groups** (carpetas dentro de `src/app/`):

```
src/app/
├── (public)/    ← cualquiera (incluso sin login) puede ver
├── (internal)/  ← solo empleados de Olé
├── (agents)/    ← solo agentes de venta (+ internal para QA)
└── (client)/    ← solo clientes finales (+ internal para QA)
```

Los paréntesis en el nombre son una convención de Next.js — significan "esto es un grupo, no aparece en la URL".

Por ejemplo, una página en `src/app/(client)/perfil/page.tsx` se ve en `http://tu-app/perfil` (sin "(client)" en la URL).

## ¿Dónde pongo mi página?

Hacete esta pregunta: **¿quién puede ver esto?**

| Si la página es...                                          | Va en           |
|-------------------------------------------------------------|-----------------|
| Landing, "sobre nosotros", FAQ, contacto, blog              | `(public)/`     |
| Dashboard interno, panel de admin, herramientas de empleados | `(internal)/`   |
| Lista de leads del agente, calculadora de comisiones        | `(agents)/`     |
| Perfil del cliente, historial de compras, portal de cliente | `(client)/`     |

Si dudás entre dos: **elegí la más restrictiva** (de menos a más restrictiva: `public < client/agents < internal`). Siempre podés relajar después.

## Cómo creo una página nueva

En Claude Code:

```
/add-page <ruta> <rol>
```

Ejemplos:

- `/add-page dashboard internal` → crea `src/app/(internal)/dashboard/page.tsx`
- `/add-page mi-perfil client` → crea `src/app/(client)/mi-perfil/page.tsx`
- `/add-page leads agents` → crea `src/app/(agents)/leads/page.tsx`
- `/add-page about public` → crea `src/app/(public)/about/page.tsx`

El comando ya pone el chequeo de auth correcto en el archivo.

## ¿Cómo cambio quién puede ver qué?

Las reglas viven en `src/config/access.ts`:

```ts
export const accessRules = {
  "(public)":   ["anonymous", "internal", "sales_agent", "client"],
  "(internal)": ["internal"],
  "(agents)":   ["sales_agent", "internal"],
  "(client)":   ["client", "internal"],
};
```

Notá que `internal` aparece en todas las restringidas — esto es a propósito. Permite que un empleado de Olé entre a `(agents)/` y `(client)/` para hacer soporte o QA. Si querés que `internal` NO acceda a `(agents)/`, sacalo de esa lista:

```ts
"(agents)": ["sales_agent"],   // solo agents, ni siquiera internal
```

**⚠️ Si cambiás `accessRules`, Claude te va a advertir.** Es un archivo crítico — modificalo solo si entendés qué hacés.

## ¿Cómo agrego un agente de venta?

Los agentes viven en la tabla `vibe_<APP_NAME>.sales_agents` en Supabase. Para agregar uno:

1. Andá al Dashboard de Supabase (link te lo da tu líder técnico).
2. Navegá a `Table Editor` → seleccioná el schema `vibe_<APP_NAME>` arriba → tabla `sales_agents`.
3. Click en `Insert row` y agregá:
   - `email`: el email del agente (en minúsculas).
   - `full_name`: nombre completo.
   - `added_by`: tu nombre o email.

El agente puede entrar la próxima vez que loguee.

## Ejemplo completo: una app mixta

Imaginá que tu app es un portal para vender seguros. Podría tener:

```
src/app/
├── (public)/
│   ├── page.tsx              ← landing (URL: /) — todos pueden ver
│   ├── productos/page.tsx    ← catálogo público (/productos)
│   └── contacto/page.tsx     ← form de contacto (/contacto)
├── (internal)/
│   ├── dashboard/page.tsx    ← métricas para empleados (/dashboard)
│   └── admin/page.tsx        ← config interna (/admin)
├── (agents)/
│   ├── agentes/page.tsx      ← lista de prospects (/agentes)
│   └── cotizar/page.tsx      ← herramienta de cotización (/cotizar)
└── (client)/
    ├── portal/page.tsx       ← mis pólizas (/portal)
    └── pagos/page.tsx        ← historial de pagos (/pagos)
```

Un agente que loguea va a poder ver: páginas públicas, `(agents)/`. NO va a ver dashboard interno ni el portal del cliente.

### ⚠️ Una regla importante de Next.js

Solo **un** route group puede tener un `page.tsx` directamente en la raíz (que mapea a `/`). En vibe-starter ese es `(public)/page.tsx` — la landing pública.

Si querés una "home" para empleados o agentes, va a una sub-ruta: `(internal)/dashboard/page.tsx` (URL: `/dashboard`), `(agents)/agentes/page.tsx` (URL: `/agentes`), etc. NUNCA pongas `page.tsx` directo en `(internal)/`, `(agents)/` o `(client)/` — el build va a fallar con "two parallel pages that resolve to the same path".

## ¿Qué hago ahora?

- Si no tenés páginas todavía: pensá qué páginas necesitás y a quién le sirve cada una. Después usá `/add-page` para crearlas.
- Si querés ver qué reglas tenés activas: corré `/check-access`.
- Si necesitás agregar agentes: ver sección "¿Cómo agrego un agente?" arriba.
