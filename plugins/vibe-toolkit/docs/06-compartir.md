# 06 · Compartir tu app

> Cuando tu app está lista, no la compartas con cualquier mensaje suelto. Usá este formato estándar para que quien la reciba entienda qué hace, quién accede, y qué riesgos tiene.

## El template

Copialo, completalo, y pegalo en el canal de Slack que corresponda (ver más abajo).

```
🚀 *Compartiendo mi app vibecodeada*

*Nombre:* <Nombre de la app>
*Qué hace:* <una sola oración>
*URL:* <link de Vercel>

*Acceso:*
- Público: <sí/no — qué se ve sin login>
- Interno (@olelife.com): <qué pueden hacer / "n/a" si no aplica>
- Agentes de venta: <qué pueden hacer / "n/a" si no aplica>
- Clientes: <qué pueden hacer / "n/a" si no aplica>

*¿Maneja datos sensibles?* <sí/no — si sí, cuáles y por qué>

*Stack:* vibe-starter (Next.js + Tailwind + shadcn/ui + Supabase)
*RFC:* <link al RFC de Drive>
*Repo:* github.com/Olelife/<repo>

*Si encontrás un bug o algo raro:* <tu nombre / canal de Slack>
```

## Ejemplo completo

```
🚀 *Compartiendo mi app vibecodeada*

*Nombre:* Calculadora de Comisiones
*Qué hace:* Calcula comisiones de agentes según producto vendido y mes.
*URL:* https://calculadora-comisiones.vercel.app

*Acceso:*
- Público: no (todo requiere login)
- Interno (@olelife.com): pueden ver todas las comisiones de todos los agentes
- Agentes de venta: pueden ver solo sus propias comisiones
- Clientes: n/a

*¿Maneja datos sensibles?* Sí — emails de agentes y montos de comisiones. Datos viven en schema vibe_calculadora_comisiones con RLS.

*Stack:* vibe-starter (Next.js + Tailwind + shadcn/ui + Supabase)
*RFC:* https://docs.google.com/document/d/abc123
*Repo:* github.com/Olelife/calculadora-comisiones

*Si encontrás un bug o algo raro:* @maria.lopez en Slack
```

## Dónde compartir

- **Canal general de vibecoding**: `#vibecoding`. Para que cualquier persona de Olé pueda enterarse y dar feedback.
- **Canal de tu vertical**: si tu app es solo de un equipo (ej. ventas, marketing, operaciones), compartí también en ese canal.
- **Líder técnico**: mencionalo directo si la app maneja datos sensibles o críticos.

## Cuándo NO compartir todavía

Frená si:

1. **Tu RFC no está en `Status: Built` o `Shipped`.** Si estás en `Building`, todavía no terminaste. Si estás en `Draft`, todavía no empezaste a construir. Mirá [`VTV.md`](../VTV.md) en la raíz del repo para ver tu status actual. Más sobre estados en [00-vtv.md](00-vtv.md).
2. **Maneja datos sensibles y no fue revisada por un líder técnico**.
3. **No corriste `/check-sensitive`** — podés tener datos expuestos sin darte cuenta.
4. **La app está rota o incompleta** — primero arreglala, después compartila. Las primeras impresiones cuentan.

Si tenés ganas de mostrar avances pero no está lista, decí explícitamente *"WIP — no usar todavía"* en el mensaje.

## Cuando confirmes que la app está en uso real

Cuando la gente ya esté usándola en serio, movela a `Status: Shipped` corriendo `/vtv`. Esto cierra el ciclo del RFC.

## Después de compartir

- Estate atento a feedback en el thread. Las primeras 24h suelen aparecer la mayoría de los bugs.
- Si alguien encuentra un bug serio (datos expuestos, login roto, deploy caído), **pausá la app** apagando el deploy en Vercel y avisá al canal antes de seguir.
- Cuando hagas cambios grandes después de compartir, actualizá el RFC con `/vtv` (sub-acción "update notes").

## ¿Qué hago ahora?

- Si tu app está lista y querés compartirla: copiá el template arriba, completalo, posteá en `#vibecoding`.
- Si todavía no: terminá lo que falta y revisá [07-troubleshooting.md](07-troubleshooting.md) si hay algo raro.
