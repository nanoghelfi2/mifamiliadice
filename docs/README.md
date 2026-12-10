# Documentación de Mi Familia Dice

Índice de la documentación del proyecto. Los agentes de IA y las personas del equipo deben empezar por aquí.

## Archivos

| Archivo | Qué contiene | Cuándo leerlo |
|---|---|---|
| [mvp.md](mvp.md) | Alcance de la primera versión, preguntas pendientes y próximo paso | Al empezar cualquier bloque de trabajo |
| [negocio.md](negocio.md) | Visión, usuarios, flujos del producto y qué queda fuera | Antes de diseñar o cambiar una funcionalidad |
| [arquitectura.md](arquitectura.md) | Stack, modelo de datos, autenticación, despliegue | Antes de tocar base de datos, auth o infraestructura |
| [moderation.md](moderation.md) | Moderación de contenido con IA (Fallback Chain), anti-spam y prevención de duplicados | Antes de implementar alta de frases, moderación o búsqueda de similares |
| [convenciones.md](convenciones.md) | Estilo de código, nombres, commits, ramas, tests | Antes de escribir código o hacer un commit |
| [decisiones.md](decisiones.md) | Registro de decisiones confirmadas con fecha y motivo | Antes de proponer un cambio que contradiga algo ya decidido |

## Reglas de mantenimiento

- Cada tema vive en un solo archivo. Si algo aparece en dos lugares, dejar uno y enlazar desde el otro.
- Las decisiones confirmadas van a [decisiones.md](decisiones.md). Las preguntas abiertas van a [mvp.md](mvp.md).
- Al cerrar un bloque de trabajo, actualizar [mvp.md](mvp.md).
- Las reglas para agentes de IA están en [../AGENTS.md](../AGENTS.md).
