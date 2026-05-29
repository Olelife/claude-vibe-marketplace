# 05 · Supabase — la regla más importante

> Hay UN solo Supabase en Olé: el de PRODUCTO. Tu app vive en un rincón aislado de esa misma base. Leé este doc completo antes de tocar nada.

## Por qué este doc importa tanto

Olé tiene **un único proyecto Supabase**, y ese proyecto contiene datos reales de clientes reales. Si tu app vibecodeada hace algo raro ahí, podés:

- Romper consultas que sistemas productivos están usando.
- Exponer datos personales.
- Borrar (o corromper) registros que no se pueden recuperar.

Por eso: si tu app necesita base de datos, **vive en un schema separado, propio**, y vos NO aplicás migraciones manualmente — las aplica un líder técnico.

## ¿Realmente necesitás base de datos?

Antes de activar Supabase, preguntate: ¿qué quiero guardar?

### NO necesitás DB si...

- Los datos los obtenés de una API externa cada vez.
- Es contenido estático (textos, productos hardcodeados, FAQs).
- Es estado temporal solo del usuario que está logueado (eso se guarda en cookies o local storage).
- Es algo que cabe en un archivo JSON commiteado al repo.
- Querés algo simple tipo "guardar respuestas de un form" → un Google Sheet con webhook puede alcanzar.

### Sí necesitás DB si...

- Querés guardar datos persistentes entre usuarios y sesiones (ej. una lista de tareas compartida).
- Necesitás búsqueda, filtros, ordenamiento sobre muchos registros.
- Necesitás permisos finos por usuario (ej. cada cliente ve solo sus datos).
- Necesitás un historial / log de eventos.

Si dudás, hablalo con tu líder técnico antes de correr `/enable-supabase`.

## Las 5 reglas duras

1. **Tu schema se llama `vibe_<APP_NAME>`**. Ejemplo: si tu app es `calculadora_comisiones`, tu schema es `vibe_calculadora_comisiones`.
2. **NUNCA crees ni leas tablas del schema `public`** desde tu app. Ese schema es de PRODUCTO.
3. **Toda tabla nueva tiene RLS habilitado** (Row Level Security). Es la red de seguridad de Supabase.
4. **Las migraciones las aplica un ingeniero senior**. Vos las escribís en `supabase/migrations/`, pero NO las corrés contra el proyecto productivo. Eso lo hace alguien con permisos.
5. **Tu RFC tiene que estar en `Building` o `Built`** antes de pedir que apliquen tu migración. Si toca datos sensibles, además tiene que ser **Red Zone (1.2)** con la conversación con Engineering ya resuelta. Mirá [`VTV.md`](../VTV.md) y [00-vtv.md](00-vtv.md).

## Cómo activo Supabase

En Claude Code:

```
/enable-supabase
```

El comando va a:

1. Mostrarte una advertencia grande sobre PROD. Tenés que confirmar.
2. Crear `supabase/migrations/0001_init.sql` con el schema y tu primera tabla (`sales_agents`).
3. Darte un mensaje listo para pegar y mandárselo al líder técnico.

## ¿Cómo escribo una migración?

Una migración es un archivo `.sql` que crea/modifica tablas. Va en `supabase/migrations/`. El nombre tiene formato `NNNN_descripcion.sql` (ej. `0002_add_comisiones_table.sql`).

### Ejemplo: agregar una tabla de comisiones

`supabase/migrations/0002_comisiones.sql`:

```sql
-- IMPORTANTE: schema vibe_calculadora_comisiones, NO public.
create table vibe_calculadora_comisiones.comisiones (
  id uuid primary key default gen_random_uuid(),
  agente_email text not null,
  monto numeric(12, 2) not null,
  producto text not null,
  creado_en timestamptz default now()
);

-- RLS obligatorio.
alter table vibe_calculadora_comisiones.comisiones enable row level security;

-- Policy: cada agente ve solo sus propias comisiones.
create policy "agente_ve_lo_suyo"
  on vibe_calculadora_comisiones.comisiones
  for select
  using (agente_email = auth.email());
```

### Cómo pedir que apliquen la migración

Mandale este mensaje al líder técnico (o a `#ingenieria`):

```
Hola! Tengo una migración nueva para mi app vibe.
- App: <APP_NAME>
- Schema: vibe_<APP_NAME>
- Archivo: supabase/migrations/0002_comisiones.sql
- RFC: <link>

¿La podés aplicar al proyecto productivo cuando puedas?
```

## ¿Cómo uso Supabase desde mi código?

Después de `/enable-supabase`, podés importar el cliente:

### Desde un Server Component o Server Action

```tsx
import { createServerClient } from "@/lib/supabase/server";

export default async function MiPagina() {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("comisiones")  // sin schema — el cliente ya está scopeado a vibe_<APP_NAME>
    .select("*");

  return <div>{JSON.stringify(data)}</div>;
}
```

### Desde un Client Component

```tsx
"use client";
import { createBrowserClient } from "@/lib/supabase/client";

export function MiBoton() {
  const supabase = createBrowserClient();
  // ... usar el cliente
}
```

**Nunca uses `SUPABASE_SERVICE_ROLE_KEY` en código del browser.** Ese key da acceso total. Solo en server-side.

## Errores comunes

### "permission denied for schema vibe_xxx"

El ing senior todavía no aplicó la migración, o RLS está bloqueando la query. Verificá tus policies.

### "relation 'comisiones' does not exist"

Tu cliente está apuntando al schema wrong, o la tabla todavía no se creó. Verificá `SUPABASE_SCHEMA` en `.env.local`.

### "Quiero leer una tabla del schema public"

PARÁ. Eso es exactamente lo que NO debés hacer. Hablalo con tu líder técnico — la solución no es darte permisos sobre `public`, es crear un view o RPC controlado en tu schema.

## ¿Qué hago ahora?

- Si NO necesitás DB: dejá Supabase apagado y seguí con `/add-page`. No tenés nada que hacer acá.
- Si SÍ necesitás DB:
  1. Pasá por `/vtv` y registrá tu RFC.
  2. Esperá aprobación del líder técnico.
  3. Corré `/enable-supabase`.
  4. Escribí tu migración inicial.
  5. Pedí que la apliquen.
