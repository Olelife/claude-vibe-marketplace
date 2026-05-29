---
description: Activá Supabase (DB) para tu app. Solo después de hablar con tu líder técnico.
---

# /enable-supabase — Conectá la base de datos

## ⚠️ Antes de hacer NADA

Mostrale al usuario este mensaje COMPLETO y esperá su confirmación explícita:

```
⚠️  IMPORTANTE — leé esto antes de continuar:

Olé tiene UN SOLO proyecto de Supabase: el de PRODUCTO.
Tu app va a usar esa misma base de datos.

Si rompés algo en Supabase, podés romper sistemas críticos
que dan soporte a clientes reales.

POR ESO:
1. Tus tablas van a vivir en un schema separado: vibe_<APP_NAME>.
2. NUNCA vas a tocar el schema "public".
3. Las migraciones las aplica un ingeniero senior — vos solo las escribís.
4. Antes de activar Supabase, tenés que tener tu RFC (/vtv) aprobado
   por un líder técnico.

¿Confirmás que querés activar Supabase para esta app y que ya hablaste
con tu líder técnico? (sí / no)
```

Si la respuesta NO es claramente afirmativa: PARÁ. Decile que cuando tenga el OK del líder técnico vuelva.

## Si confirmó

### 1. Tomá el nombre del schema

Leé `APP_NAME` desde `.env.local`. El schema va a ser `vibe_<APP_NAME>`.

Validá que `APP_NAME` solo tenga minúsculas, números y guiones bajos. Si no, pedile al usuario que lo corrija primero.

### 2. Setear SUPABASE_SCHEMA en .env.local

Editá `.env.local` para asegurarte que `SUPABASE_SCHEMA=vibe_<APP_NAME>`.

### 3. Generar la migración inicial

Tomá el template `supabase/migrations/0001_init.sql.template` y creá `supabase/migrations/0001_init.sql` reemplazando `<app_name>` por el `APP_NAME` real.

### 4. Mostrar el mensaje para pedirle al eng senior

Decile al usuario (literal):

```
✅ Migración generada en supabase/migrations/0001_init.sql

Para aplicarla al Supabase de PRODUCTO, mandá ESTE mensaje a tu
líder técnico (o al canal #ingenieria):

────────────────────────────────────────
Hola! Mi app vibecodeada está lista para conectar Supabase.
- App: <APP_NAME>
- Repo: github.com/Olelife/<repo>
- Schema solicitado: vibe_<APP_NAME>
- RFC aprobado: <link al RFC>

Adjunto la migración inicial: supabase/migrations/0001_init.sql
¿La podés aplicar al proyecto productivo cuando puedas?

Gracias!
────────────────────────────────────────

Hasta que el ing senior aplique la migración, tu app NO va a poder
leer/escribir en Supabase. Local podés seguir trabajando.
```

### 5. Confirmar setup del cliente

Verificá que existan estos archivos (creálos si faltan — ver Task 4 del plan):
- `src/lib/supabase/client.ts`
- `src/lib/supabase/server.ts`
- `src/lib/supabase/middleware.ts`

Si están: avisale al usuario que ya puede importar `createClient` desde estos archivos.

## Reglas

- NUNCA apliques migraciones vos mismo. Solo las genera el comando.
- Si el usuario insiste en aplicar migraciones desde la terminal local con el service role key, advertí fuerte y mandalo a hablar con su líder técnico.
- Si el `APP_NAME` tiene mayúsculas o caracteres raros, corregilo (Postgres no acepta cualquier cosa como schema).
