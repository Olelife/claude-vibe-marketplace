# 03 · Datos sensibles — lo que NUNCA va en páginas públicas

> Si tu app maneja datos de personas, leé esto antes de escribir una sola línea de código.

## La regla en una oración

**Cualquier dato que pueda identificar a una persona, o que sea información privada de un cliente, NO puede aparecer en una página pública.**

"Página pública" = cualquier página dentro de `src/app/(public)/`. Esas las puede ver cualquiera, sin login, sin restricción.

## Datos que NUNCA van en `(public)/`

- **Emails personales** (`maria@gmail.com`, `juan@empresa.com`, etc.)
- **Teléfonos** (de clientes, agentes, empleados — cualquiera)
- **Números de documento**: DNI, CUIT, RUT, pasaporte, CPF
- **Datos médicos**: diagnósticos, recetas, historiales
- **Datos financieros personales**: deudas, ingresos, pagos, saldos, transacciones
- **Contraseñas o tokens** (esto NUNCA va en código, ni público ni privado — siempre como env var)
- **Direcciones físicas** (calle + número + ciudad de una persona específica)
- **Fechas de nacimiento**
- **Geolocalización** de personas (lat/lon de dónde está alguien)
- **Resultados de evaluaciones** (scoring crediticio, evaluaciones médicas, etc.)

## Datos que SÍ pueden ir en `(public)/`

- Textos de marketing y landing pages.
- Imágenes y logos de productos.
- Información pública de Olé (oficinas, contacto general).
- Posts de blog, FAQs, términos y condiciones.
- Productos y precios públicos.

## Regla simple cuando dudás

Si te tenés que preguntar *"¿esto está OK mostrarlo público?"*, **la respuesta es no**. Ponelo en `(internal)/`, `(agents)/` o `(client)/` según corresponda, y consultá con tu líder técnico.

## Tablas peligrosas del Supabase de PRODUCTO

El Supabase de Olé tiene tablas en el schema `public` con datos de clientes reales. **NO leas de esas tablas desde tu app vibecodeada**, ni siquiera desde páginas privadas — si necesitás datos productivos, hablalo con tu líder técnico para que te dé un view o RPC controlado.

Patrones que el comando `/check-sensitive` busca:

- `from('users')`, `from('user_...')`
- `from('emails')`, `from('phones')`
- `from('clients')`, `from('customers')`
- `from('leads')`
- `from('payments')`
- Campos con nombres tipo `.email`, `.phone`, `.dni`, `.document`, `.passport`

Si encontrás cualquiera de estos en tu código de `(public)/`, **es bandera roja**.

## ¿Cómo uso el comando `/check-sensitive`?

En Claude Code, escribí:

```
/check-sensitive
```

El comando escanea todo lo que hay en `src/app/(public)/` y te muestra cada referencia sospechosa con su línea exacta. Después decidís si:
- Es un falso positivo (el código no usa el dato realmente) → seguís.
- Es un dato sensible expuesto → lo movés a `(internal)/`, `(agents)/` o `(client)/`.

**Corré `/check-sensitive` siempre antes de `/deploy`.**

## ¿Encontraste datos sensibles ya expuestos?

Si vas mirando código existente y ves que ya hay datos sensibles en una página pública:

1. **No los borres sin hablar primero**. Tal vez hay un caso específico que se decidió a propósito.
2. Avisá en `#vibecoding` y a tu líder técnico, copiando el archivo y la línea.
3. Mientras se decide, podés mover el archivo a `(internal)/` (es un movimiento reversible).

## ¿Y si necesito MOSTRAR datos personales en mi app?

Eso es totalmente válido — muchas apps lo hacen. Solo:

1. Decidí qué rol puede ver esos datos: `internal` (empleados), `agents` (agentes de venta), `client` (el usuario ve solo lo suyo).
2. Poné la página en el route group correcto.
3. Si filtrás por usuario (ej. "el cliente solo ve su perfil"), usá `getCurrentUser()` en el server y filtrá en la query — nunca confíes en filtros del cliente.
4. Documentá en el RFC qué datos se exponen y a qué rol.

## ¿Qué hago ahora?

- Si recién arrancás: tenelo en mente cuando armes tus primeras páginas.
- Si ya tenés código: corré `/check-sensitive` y revisá los hallazgos.
- Si tu app va a manejar datos sensibles: asegurate de tener `/vtv` aprobado antes de `/deploy`.
