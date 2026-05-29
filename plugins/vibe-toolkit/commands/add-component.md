---
description: Instalá un componente de shadcn/ui en tu app
---

# /add-component — Agregá un componente

Argumento esperado: `<nombre>` (ej: `button`, `card`, `dialog`, `input`, `dropdown-menu`).

## Qué hacer

1. Validá que `<nombre>` no esté vacío.
2. Corré `npx shadcn@latest add <nombre>` (acepta los defaults — el `components.json` ya está configurado).
3. Si el comando falla por algo que no entendés, copiá el error tal cual y mostraselo al usuario.

## Después

Decile al usuario dónde quedó el componente:

```
✅ Instalé el componente "<nombre>".

Lo podés importar así:
   import { <NombrePascalCase> } from "@/components/ui/<nombre>";

Lista de componentes shadcn disponibles: https://ui.shadcn.com/docs/components
```

## Reglas

- Solo componentes de shadcn/ui via su CLI. No instales otras librerías de UI desde acá.
- Si el usuario pide un componente que ya existe en `src/components/ui/`, avisale (no lo reinstales).
