# 07 · Errores comunes y cómo resolverlos

> La gran mayoría de los problemas en una app vibe-starter caen en 5 o 6 categorías. Buscá tu error acá antes de gastarte una hora.

## Login no funciona

### "Me redirige a /login en loop"

- Tu `.env.local` no tiene `NEXT_PUBLIC_SUPABASE_URL` o `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Verificá con `cat .env.local` que estén completas y sin espacios al final.
- Si las cambiaste recién, **reiniciá el dev server** (`Ctrl+C` y `npm run dev` de nuevo).

### "Loguee y me dice 'forbidden' o 'access denied'"

- Tu email no entra en la regla del route group que estás visitando.
- Si entraste a `/dashboard` (que es `(internal)/`), necesitás email `@olelife.com`.
- Si entraste a una página de `(agents)/`, tu email tiene que estar en la tabla `vibe_<app>.sales_agents`.
- Si no estás seguro qué rol tenés: corré la app, logueate, y andá a la home (`/`) — debería mostrarte tu rol si tu app lo expone.

### "El login con Google no abre"

- Falta configurar el OAuth provider en Supabase. Pedile a tu líder técnico que verifique que Google está habilitado y la redirect URL apunta a `https://<tu-app>.vercel.app/auth/callback`.

## Mi página no aparece

### "Le pego la URL y me da 404"

- 99% de las veces es que la pusiste en el route group equivocado, o la carpeta tiene un typo.
- Verificá que el archivo se llama exactamente `page.tsx` (no `Page.tsx`, no `index.tsx`).
- Verificá que la ruta no tenga el nombre del route group en la URL: si la página está en `src/app/(client)/perfil/page.tsx`, la URL es `/perfil` (NO `/client/perfil`).

### "Aparece en local pero no en producción"

- ¿Hiciste `git commit` y `git push`?
- ¿Vercel terminó de deployar? Mirá `vercel.com/olelife/<tu-app>/deployments`.

## El deploy falla

### "Build failed: Cannot find module 'X'"

- Te faltó `npm install` o un paquete no está en `package.json`.
- Local corré `npm install` y commiteá `package-lock.json` si cambió.

### "Build failed: 'X' is not defined"

- Probablemente una env var falta en Vercel.
- Andá a Settings → Environment Variables y verificá que estén todas las que usás.
- Las env vars con prefix `NEXT_PUBLIC_` se exponen al browser; el resto solo al server.

### "Build pasa, deploy falla con 500"

- Tu app crashea al arrancar. Mirá los logs en Vercel → Deployments → click en el deploy → Logs.
- 90% de las veces: env var faltante o mal escrita en runtime.

## Supabase me dice "permission denied"

- La migración todavía no se aplicó. Pediselá al líder técnico.
- O tenés RLS habilitado pero no creaste policy. Mirá [05-supabase.md](05-supabase.md) sección "Cómo escribo una migración".
- O estás intentando leer del schema `public` desde tu app vibe (NO). Tus tablas viven en `vibe_<APP_NAME>`.

## Cambié algo y no quiero los cambios

### "Quiero deshacer cambios SIN commitear"

```bash
git status         # ver qué cambió
git diff           # ver el detalle
git checkout -- <archivo>   # descartar cambios de un archivo
```

⚠️ **Esto borra tus cambios para siempre**. Si dudás, primero copiá el archivo a otro lado.

### "Quiero deshacer un commit ya hecho (todavía no pusheé)"

```bash
git reset --soft HEAD~1   # deshace el commit pero te deja los cambios listos para re-commitear
```

### "Ya pusheé y quiero deshacerlo"

PARÁ. Pedile ayuda a un líder técnico — esto puede romper cosas si lo hacés mal. No uses `git push --force` salvo que alguien con experiencia te lo indique.

## El dev server no arranca

### "Error: Cannot find module 'next'"

- Te falta `npm install`. Corré `npm install` en la carpeta del proyecto.

### "Port 3000 is already in use"

- Otra app está usando el puerto. Cerrala, o arrancá con otro puerto: `npm run dev -- -p 3001`.

### "Errores raros después de cambiar de branch"

- Borrá la carpeta de cache: `rm -rf .next` y arrancá de nuevo con `npm run dev`.

## Claude Code se comporta raro

### "Cada vez que escribo me sale una advertencia gigante"

- Es el hook `pre-tool-warn.sh` haciéndo su trabajo. Releé la advertencia — está marcándote algo importante.
- Si estás 100% seguro que está bien lo que vas a hacer, decíselo a Claude explícitamente y procedé.

### "Los slash commands no aparecen"

- Verificá que estás en la carpeta del proyecto (no en otra).
- Verificá que existe `.claude/commands/` con los `.md` adentro.

## Nada de esto resuelve mi problema

1. Buscá el error completo en Google. La mayoría de errores de Next.js o Supabase tienen Stack Overflow / GitHub Issues con la solución.
2. Pedíselo a Claude pegándole el error completo (no resumido).
3. Si nada funciona: postea en `#vibecoding` con:
   - El error completo (copiado, no captura).
   - Qué estabas intentando hacer.
   - Qué probaste.

## ¿Qué hago ahora?

- Si encontraste tu error acá: aplicá la solución.
- Si no lo encontraste: pasá al paso 3 de "Nada de esto resuelve mi problema".
