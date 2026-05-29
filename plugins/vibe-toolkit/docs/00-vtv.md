# 00 · VTV — el ciclo del RFC

> Leé esto **antes** de cualquier otro doc. La VTV (Verificación Técnica de Vibecoding) no es un trámite — es la columna vertebral de cómo Olé Life construye apps vibecodeadas con seguridad.

## ¿Qué es la VTV?

Un proceso liviano (no burocrático) para asegurar que cualquier app vibecodeada en Olé:

1. Es **visible**: el resto del equipo sabe que existe y qué hace.
2. Es **segura**: no expone datos sensibles ni rompe sistemas productivos.
3. Es **rastreable**: si algo sale mal, hay un doc con la decisión y los responsables.

La VTV está construida sobre un único artefacto: un **RFC en Google Drive** que evoluciona por estados a lo largo de la vida de tu proyecto. No es un documento que escribís y archivás — está vivo.

## Los 7 estados

```
  Draft → Open for Comments → Building → Built → Shipped
                                  ↓
                          Abandoned | Graduated to Engineering
```

| Estado | Significado | Cuándo |
|--------|-------------|--------|
| **Draft** | Idea registrada, todavía sin feedback | Cuando empezás a conversar con Claude sobre la idea |
| **Open for Comments** | Pediste feedback al equipo en `#vibecoding` | Cuando estás listo para mostrarla |
| **Building** | Aprobado para construir, repo creado en Olelife | Cuando tu repo está en `Olelife/*` y empezás a codear |
| **Built** | App terminada, deployada, housekeeping OK | Cuando vas a deployar — `/deploy` lo dispara |
| **Shipped** | En uso real por usuarios | Cuando confirmás que la gente la está usando |
| **Abandoned** | No se siguió | Si decidís parar |
| **Graduated to Engineering** | Pasó a un equipo de ingeniería formal | Si la app crece más allá de vibecoding |

## ¿Cuándo se crea el RFC? **Antes del código.**

El error más común: clonar `vibe-starter`, empezar a programar, y dejar el VTV "para después". **Eso está mal.**

El flujo correcto:

1. **Tenés una idea.**
2. **Abrís Claude (cualquier sesión)** y le decís: *"Tengo una idea de vibecoding"* o *"quiero hacer un tool"*. Claude activa el skill `vibecoding-rfc` de Demian.
3. **El skill te hace preguntas** sobre qué hace, por qué, audiencia, datos sensibles.
4. **Se crea el RFC en Drive** con `Status: Draft`. Posta automáticamente en `#vibecoding`.
5. **Pedís feedback** (opcional pero recomendado) moviendo el status a `Open for Comments`.
6. **Cuando estás listo, clonás `vibe-starter`** y corrés `/setup`.

`/setup` detecta el RFC existente (te pide el link), valida que tu repo está en `Olelife/*`, y mueve el RFC a `Status: Building`. Recién ahí podés empezar a construir.

## Categoría VTV: 1.1 vs 1.2

Cada RFC tiene una categoría:

| Categoría | Significado | Qué necesita |
|-----------|-------------|--------------|
| **1.1 Safe Zone** | Tool interno, prototipo, automation, análisis. Sin PII, sin auth, sin pagos | Nada especial — avanzás solo |
| **1.2 Red Zone** | Toca PII, datos de clientes, pagos, auth, sistemas productivos. **O** la app es para clientes externos | **Conversación con Engineering antes de pasar a Building** |

Red Zone NO es un "no". Es un "no avances solo en esto". Hablás con un líder técnico, acordás el enfoque, y seguís.

## Reglas duras (las que `vibe-starter` enforza)

1. **Sin RFC en Drive (`Status: NONE`), no se construye.** `/setup` te crea uno si no tenés.
2. **Sin remote `Olelife/*`, no se pasa a `Building`.** Pedile el repo a Ingeniería.
3. **Sin `Status: Built`, no se deploya.** `/deploy` lo dispara automáticamente.
4. **Red Zone sin conversación con Engineering, no avanza a `Building`.** El RFC tiene un check específico que tenés que marcar resuelto.

El archivo `VTV.md` en la raíz de tu repo guarda el link al RFC y el status actual. **No lo edites a mano** — lo mantiene `/vtv`.

## Comandos relacionados

| Comando | Para qué |
|---------|----------|
| `/vtv` | Crea o actualiza tu RFC. Stage-aware: detecta en qué fase está y hace lo correcto |
| `/setup` | Dispara `/vtv` automáticamente al inicio |
| `/deploy` | Dispara `/vtv` automáticamente para mover a `Built` antes del push |

## ¿Qué hago ahora?

- **Si todavía no tenés idea aterrizada**: abrí Claude en cualquier sesión (NO acá adentro del repo todavía) y decile "tengo una idea de vibecoding". Dejá que el skill te guíe.
- **Si ya tenés tu RFC en Drive y el repo en Olelife**: corré `/setup` en este repo.
- **Si arrancaste sin RFC**: corré `/setup` igual — te va a crear el RFC sobre la marcha.
