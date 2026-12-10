# AGENTS.md

Instrucciones para cualquier agente de IA (Cursor, Codex u otro) que trabaje en este repositorio.

## Proyecto

Mi Familia Dice: web donde las familias comparten frases y palabras propias, con votos, comentarios y ubicaciones (país y provincia). Stack: Next.js (App Router), Neon (PostgreSQL), Vercel.

## Antes de empezar

1. Leer [docs/README.md](docs/README.md) para ubicar la documentación.
2. Leer [docs/mvp.md](docs/mvp.md) para conocer el alcance actual, las pendientes y el próximo paso.
3. Consultar [docs/decisiones.md](docs/decisiones.md) antes de proponer cambios que afecten el stack, la autenticación o el modelo de datos.

## Mapa de la documentación

| Tema | Archivo |
|---|---|
| Índice | [docs/README.md](docs/README.md) |
| Negocio y alcance del producto | [docs/negocio.md](docs/negocio.md) |
| Arquitectura, modelo de datos, auth, despliegue | [docs/arquitectura.md](docs/arquitectura.md) |
| Convenciones de código, commits y ramas | [docs/convenciones.md](docs/convenciones.md) |
| Decisiones confirmadas | [docs/decisiones.md](docs/decisiones.md) |
| Alcance del MVP, pendientes y próximo paso | [docs/mvp.md](docs/mvp.md) |

No duplicar contenido de `docs/` aquí. Si una regla ya está en un archivo de `docs/`, enlazarla.

## Verificación antes de cerrar un cambio

Ejecutar `npm run check` (`typecheck`, `lint` y `build`) antes de cerrar cualquier cambio de código. El comando también está documentado en [README.md](README.md).

## Reglas de trabajo

- Toda la documentación va en español. El código, los nombres de variables y funciones, y los mensajes de commit van en inglés.
- No commitear secretos. Los archivos `.env` y `.env*.local` nunca entran al repo. Solo se versiona [.env.example](.env.example), sin valores reales.
- No hacer `push`, crear ramas remotas ni cambiar la rama principal sin pedirlo explícitamente.
- No ejecutar migraciones ni escrituras contra la base de producción sin confirmación del usuario.
- Si falta una decisión que afecta el producto o la arquitectura, preguntar. No decidirla en silencio.
- Al cerrar un bloque de trabajo:
  - Actualizar el próximo paso y las pendientes en [docs/mvp.md](docs/mvp.md).
  - Registrar cada decisión confirmada en [docs/decisiones.md](docs/decisiones.md). Una decisión aparece en un solo lugar.
- No crear `AGENTS.md` anidados en módulos sin acordarlo antes con el usuario.

## Estilo de trabajo

- Hacer cambios pequeños y enfocados. Evitar refactors no pedidos.
- Antes de crear archivos o dependencias nuevas, verificar que no existan ya.
- Mencionar en el resumen final qué se cambió, qué se verificó y qué quedó pendiente.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
