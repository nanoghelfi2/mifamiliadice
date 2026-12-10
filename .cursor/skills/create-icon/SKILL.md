---
name: create-icon
description: 'Crear un nuevo ícono SVG como componente React en src/icons/. Usar cuando se pide agregar un ícono, convertir un SVG a componente React, o crear un icono para el proyecto.'
---

# Create Icon

Crear íconos nuevos en TypeScript siguiendo [AGENTS.md](../../../AGENTS.md). No exigir un test trivial por SVG estático; si incorpora comportamiento o accesibilidad condicional, cubrirlo en pruebas relevantes.

## Información requerida

1. **Nombre** del ícono → `PascalCase` (ej: `Bell`, `ArrowRight`, `UserCircle`)
2. **SVG original** → el código SVG a convertir

---

## Pasos

### 1 — Analizar el SVG original

Del SVG recibido, identificar:

- El `viewBox` → **se mantiene exactamente como viene, sin modificar**
- El `width` y `height` originales del `<svg>` → serán los **valores default** de los props
- Si `stroke` o `fill` usan un único color → ícono **monocromo** (reemplazar por `{color}`)
- Si tiene múltiples colores distintos → mantener colores hardcoded (no usar el prop `color`)

### 2 — Crear el archivo

Ubicación: `src/icons/<NombreIcon>.tsx`

```tsx
import type { SVGProps } from 'react';

// El viewBox pertenece al SVG original y no se permite sobrescribirlo por props.
type BellProps = Omit<SVGProps<SVGSVGElement>, 'viewBox'>;

export const Bell = ({
    color = 'currentColor',
    width = 24, // ← valor del width original del SVG
    height = 24, // ← valor del height original del SVG
    className,
    ...props
}: BellProps) => {
    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 24 24" // ← viewBox original, sin modificar
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            {...props}
        >
            <path d="..." stroke={color} strokeWidth="1.5" />
        </svg>
    );
};
```

**Reglas:**

- Siempre `export const`, nunca `export default`.
- Nombre del archivo: `PascalCase` — mismo nombre que el componente (ej: `Bell.tsx`).
- El `viewBox` **nunca** se modifica.
- Para monócromos: reemplazar el valor de `stroke` y/o `fill` hardcodeado por `{color}`.
- `className` y `...props` siempre presentes (permiten estilos externos y atributos `aria-*`).

---

## Uso del ícono

```tsx
import { Bell } from '@/icons/Bell';

// Color heredado del texto del padre (por defecto)
<Bell />

// Sobrescribiendo tamaño y color
<Bell width={28} height={28} color="#111827" className="shrink-0" />

// Ícono decorativo (acompañado de texto)
<Bell aria-hidden="true" />

// Ícono con significado propio (sin texto acompañante)
<Bell aria-label="Notificaciones" role="img" />
```

---

## Accesibilidad

| Situación                            | Atributo                          |
| ------------------------------------ | --------------------------------- |
| Ícono decorativo (hay texto al lado) | `aria-hidden="true"`              |
| Ícono comunica información solo      | `aria-label="..."` + `role="img"` |

---

## Checklist de verificación

- [ ] Archivo en `src/icons/` con nombre `PascalCase.tsx`
- [ ] `export const`, no `export default`
- [ ] `viewBox` mantenido exactamente del SVG original
- [ ] Props presentes: `color`, `width`, `height`, `className`, `...props`
- [ ] `width` y `height` defaultean al tamaño original del SVG
- [ ] Para monócromos: `stroke` y/o `fill` reemplazados por `{color}`
- [ ] `{...props}` propagado al `<svg>` para permitir `aria-*` y eventos
- [ ] Props SVG tipadas e imports con `import type`; ejecutar `npm run check` (`typecheck`, `lint` y `build`).
