# Mi Familia Dice

Mi Familia Dice es una web donde las familias comparten frases y palabras únicas que usan en casa. Cualquier persona puede explorar esas frases, reconocerse en ellas, votarlas y comentar si en su familia también se dicen.

Cada frase puede indicar en qué país o provincia se usa. Otros usuarios pueden sumar ubicaciones a una frase existente.

La documentación completa del producto y de la arquitectura está en la carpeta [docs/](docs/README.md).

## Stack

- Next.js (App Router) para frontend y backend
- Neon (PostgreSQL) como base de datos
- Vercel como hosting

## Requisitos

- Node.js 22+ (recomendado LTS)
- Cuenta en Neon con una base de datos creada

## Puesta en marcha en local

1. Clonar el repositorio.
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Copiar `.env.example` a `.env.local` y completar los valores.
4. Ejecutar las migraciones de Drizzle:
   ```bash
   npm run db:migrate
   ```
5. Levantar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Variables de entorno

Las variables de ejemplo están en [.env.example](.env.example). Nunca se commitean valores reales. En producción se configuran en el panel de Vercel.

## Cómo verificar que funciona

```bash
npm run check
```

Ejecuta en orden: verificación de tipos (`npm run typecheck`), lint (`npm run lint`) y build de producción (`npm run build`).

## Documentación

- [docs/README.md](docs/README.md): índice de la documentación.
- [AGENTS.md](AGENTS.md): instrucciones para agentes de IA que trabajan en el repo.
