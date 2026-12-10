# Convenciones

Las convenciones marcadas como **propuesta** todavía no fueron confirmadas por el usuario. Confirmarlas o ajustarlas antes de aplicarlas.

## Idioma

- Documentación y reglas: español.
- Código, nombres de variables, funciones, tablas y columnas: inglés.
- Textos visibles para el usuario de la web y URLs públicas (ej. `/frase/[slug]`, `/nueva-frase`): español.

## Código y convenciones de nombres

- Lenguaje: TypeScript en todo el proyecto.
- Constantes globales y variables de entorno: `UPPER_SNAKE_CASE`.

| Elemento | Estilo | Ejemplo |
|---|---|---|
| Carpetas y rutas (`app/`) | `kebab-case` | `src/modules/phrases/`, `app/nueva-frase/page.tsx` |
| Componentes (archivos) | `PascalCase` o `kebab-case` (ser consistente) | `PhraseCard.tsx` (o `phrase-card.tsx`) |
| Componentes (función) | `PascalCase` | `export function PhraseCard() {}` |
| Hooks | `camelCase` con prefijo `use` | `useOptimisticVote.ts` |
| Server Actions | `camelCase` + `.actions.ts` | `phrases.actions.ts` → `votePhraseAction()` |
| Queries (lecturas) | `camelCase` + `.queries.ts` | `phrases.queries.ts` → `getPhraseBySlug()` |
| Tipos / Schemas (Zod) | `PascalCase` / `camelCase` | `Phrase`, `createPhraseSchema` |
| Tablas y columnas (Neon) | `snake_case` (plural en tablas) | `phrases`, `origin_country`, `votes_count` |
| Variables en TypeScript | `camelCase` | `originCountry`, `votesCount` |

### Reglas prácticas

- **Verbos claros para lecturas y escrituras:**
  - En `queries/`: usar siempre `get...` o `list...` (ej. `getPhraseBySlug`, `listTrendingPhrases`).
  - En `actions/`: usar verbos de mutación (ej. `createPhrase`, `votePhrase`, `addComment`, `approvePhrase`).
- **Mapeo en Drizzle (`snake_case` → `camelCase`):** definir columnas en `snake_case` en PostgreSQL y propiedades en `camelCase` en TypeScript (ej. `votesCount: integer('votes_count').default(0).notNull()`).
- **Evitar archivos genéricos repetidos:** usar el prefijo del módulo (`phrases.actions.ts`, `admin.actions.ts`, `phrases.queries.ts`) en lugar de `actions.ts` o `queries.ts` genéricos.

## Lint y formato

Configuración confirmada en [.prettierrc](../.prettierrc) y [eslint.config.mjs](../eslint.config.mjs):

- **Prettier**: punto y coma (`semi: true`), comillas simples en JS/TS (`singleQuote: true`), comillas dobles en JSX (`jsxSingleQuote: false`), 4 espacios (`tabWidth: 4`), ancho máximo 100 (`printWidth: 100`), `trailingComma: "all"`, `arrowParens: "always"`.
- **ESLint**: `typescript-eslint` (recommended) + `@typescript-eslint/consistent-type-imports: error`, `react-hooks`, `import/no-duplicates` e `import/order` (grupos `builtin`, `external`, `internal`, relativos, orden alfabético y línea en blanco entre grupos), `no-console: warn`, `no-var: error`, `prefer-const: error`, integrado con `eslint-config-prettier`.

## Estilos y UI

- **Tailwind CSS** es la forma principal de estilizar componentes.
- **CSS Modules** (`.module.css`) están permitidos **solo en casos extremos** donde Tailwind vuelva el JSX difícil de leer o requiera estilos muy complejos.
- **CSS puro** (por ejemplo `globals.css`) se usa únicamente para configuraciones base: variables CSS, reset y configuración de fuentes.
- **shadcn/ui** se usa para los componentes base reutilizables (ubicados en `src/components/ui/`).
- **Modo claro y modo oscuro desde el inicio:** todos los componentes y vistas se diseñan para ambos temas usando tokens/variables CSS (evitar colores fijos hardcodeados que rompan contraste en uno de los modos). Por defecto se toma la preferencia del sistema y el usuario puede cambiar manualmente de tema.
- **Tipografías** (cargadas vía `next/font/google` en `src/app/layout.tsx`):
  - Principal (`font-sans`): **Geist**.
  - Títulos y frases (`font-display`): **Plus Jakarta Sans**.

## Commits

- Formato Conventional Commits en inglés, por ejemplo `feat: add phrase voting` o `docs: add architecture notes` (propuesta).
- Commits chicos y con un solo propósito.

## Ramas

- La rama principal es `main`.
- Trabajar en ramas cortas con prefijo, por ejemplo `feat/`, `fix/`, `docs/` (propuesta).
- No hacer `push` sin pedirlo explícitamente (ver [AGENTS.md](../AGENTS.md)).

## Tests

- Pendiente. Se define la herramienta y el alcance cuando exista el proyecto Next.js.

## Secretos

- Nunca commitear valores reales de `.env` ni de claves.
- Usar siempre [.env.example](../.env.example) como referencia de variables.
