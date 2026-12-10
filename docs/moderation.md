# Moderación de Contenido y Prevención de Duplicados

Especificación técnica y reglas de negocio para los dos sistemas que protegen la calidad del catálogo de frases en **Mi familia dice...**:

1. **Moderación de Contenido con IA (Fallback Chain)** con validación previa anti-spam.
2. **Prevención de Frases Duplicadas** en tres capas (normalización, búsqueda por similitud en Neon y sugerencia no bloqueante en UI).

Este documento sirve como referencia directa para implementar los módulos `src/modules/moderation/` y `src/modules/phrases/` sobre el stack confirmado (Next.js App Router, Tailwind CSS, shadcn/ui, Drizzle ORM, Neon PostgreSQL, Better Auth y Zod).

---

## 1. Validación previa y Anti-Spam (Antes de llamar a la IA)

Toda escritura de frases entra por una Server Action (`createPhrase`). Antes de consumir cuota o latencia de cualquier proveedor de IA, se ejecutan dos filtros locales rápidos: **validación con Zod** y **rate limiting por usuario autenticado**.

### 1.1 Validaciones con Zod

El schema `createPhraseSchema` vive en `src/modules/phrases/schemas/phrase.schema.ts` y valida todos los campos de texto libre (`text`, `meaning`, `example`, `initialComment`) en el servidor.

#### Longitudes mínimas y máximas

Alineadas con la especificación del formulario en [negocio.md](negocio.md) y [decisiones.md](decisiones.md):

| Campo | Obligatorio | Mínimo | Máximo | Notas |
|---|---|---|---|---|
| `text` (frase) | Sí | 3 | 80 | Después de `.trim()` y colapso de espacios |
| `meaning` (significado) | Sí | 5 | 160 | Después de `.trim()` |
| `example` (ejemplo de uso) | No | 5 (si se envía) | 160 | Vacío se normaliza a `null` |
| `initialComment` (anécdota inicial) | No | 3 (si se envía) | 400 | Vacío se normaliza a `null` |

#### Reglas anti-spam y anti-basura

Aplicar como helpers reutilizables (`superRefine` / `.refine()`) sobre los campos de texto:

1. **Bloqueo de URLs, links y dominios:**
   - Rechazar cualquier texto que contenga esquemas (`http://`, `https://`, `ftp://`), prefijo `www.` o dominios comunes (`.com`, `.net`, `.org`, `.io`, `.ar`, `.es`, `.mx`, `.co`, `.tv`, `.me`, `.xyz`, `bit.ly`, `t.me`, etc.).
   - Expresión regular de referencia:
     ```ts
     const URL_REGEX =
       /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|ar|es|mx|co|cl|uy|pe|tv|me|xyz|ly|gl|gg)\b)/i;
     ```
2. **Rechazo de texto sin sentido obvio (gibberish / repetición):**
   - **Repetición excesiva de un mismo carácter:** rechazar 5 o más caracteres idénticos seguidos (`/(.)\1{4,}/i`, ej. `"aaaaaa"`, `"holaaaaa"` -> ajustar a 6 si se quiere tolerar onomatopeyas como `"jaaaaa"`, recomendado `{5,}` = 6 iguales seguidos).
   - **Repetición de patrones cortos sin espacios:** ej. `"asdasdasd"`, `"qwertyqwerty"` o tokens de más de 25 caracteres sin espacios (`/\S{26,}/`).
   - **Sin letras reales:** exigir al menos 2 caracteres alfabéticos (incluyendo acentos y `ñ`, `/\p{L}.*\p{L}/u`) para evitar textos compuestos solo por símbolos, emojis o números.

Si falla cualquier regla de Zod, la Server Action retorna inmediatamente un error de validación de campo (`status: "validation_error"`) sin invocar la cadena de IA ni escribir en Neon.

### 1.2 Rate limiting por usuario autenticado

Para evitar *flooding* en la base de datos y abuso de cuota de los proveedores de IA:

- **Identificador:** `session.user.id` obtenido desde Better Auth en la Server Action (nunca confiar en un `userId` enviado desde el cliente).
- **Límites recomendados para MVP:**
  - **Ventana corta (ráfaga):** máximo **3 frases cada 5 minutos** por usuario.
  - **Ventana diaria:** máximo **15 frases cada 24 horas** por usuario.
- **Implementación liviana sin infraestructura extra (Neon + Drizzle):**
  - Consultar `COUNT(*)` en `phrases` filtrando por `author_id = session.user.id` y `created_at > NOW() - INTERVAL '5 minutes'` (y `'24 hours'`), aprovechando un índice compuesto `(author_id, created_at DESC)`.
  - Esto evita agregar Redis en el MVP; si el tráfico escala, se puede reemplazar por Upstash Redis manteniendo la misma interfaz `checkPhraseRateLimit(userId: string)`.
- **Respuesta al exceder el límite:** devolver un mensaje amigable en español (ej. *"Publicaste varias frases seguidas. Esperá unos minutos antes de sumar otra."*) sin llamar a la IA.

---

## 2. Sistema de Moderación con IA (Fallback Chain)

### 2.1 Objetivo y criterio editorial

Filtrar contenido dañino real y basura sin romper la esencia del sitio:

- **Bloquear (`rejected`):** discurso de odio, discriminación grave, acoso o amenazas reales dirigidas a personas, contenido sexual explícito, autolesiones/suicidio, spam comercial, links camuflados o texto basura sin sentido (`"asdasdasd"`, `"test 123"`).
- **Permitir (`published`):** dichos familiares, lunfardo, modismos regionales hispanohablantes, humor negro suave, malas palabras coloquiales sin ataque personal y exageraciones típicas de familia.
  - Ejemplos que **deben aprobarse**: *"Van a caer soretes de punta"*, *"Te mato si no traés el vuelto"*, *"Me importa un carajo"*, *"Andá a cantarle a Gardel"*, *"Se armó la podrida"*.
- **Enviar a revisión (`pending`):** casos ambiguos donde no queda claro si es humor/exageración familiar o una agresión real, o cuando ningún proveedor de IA pudo responder.

### 2.2 Estados de la columna `status` en `phrases`

Definir un enum PostgreSQL `phrase_status` en `src/db/schema.ts`:

```ts
export const phraseStatusEnum = pgEnum("phrase_status", [
  "published",
  "pending",
  "rejected",
]);
```

| Estado | Comportamiento en DB | Visible en feed público | Feedback al usuario en UI |
|---|---|---|---|
| `published` | Se guarda en Neon con `status = 'published'` | Sí, inmediato | Confirmación de publicación y redirección/enlace a `/frase/[slug]` |
| `pending` | Se guarda en Neon con `status = 'pending'` | No (hasta aprobación manual) | Toast/aviso: *"¡Recibimos tu frase! Quedó en revisión y se publicará pronto."* |
| `rejected` | **No se inserta** en `phrases` (bloqueo directo en el formulario) | No | Error claro en el formulario indicando que el texto no cumple las normas de la comunidad |

> **Nota sobre trazabilidad:** opcionalmente guardar `moderation_provider` (varchar nullable, ej. `"groq"`, `"gemini"`, `"openrouter"`, `"openai"`, `"fallback"`) y `moderation_reason` (text nullable) en `phrases` para facilitar la revisión manual de las frases en estado `pending`.

### 2.3 Cadena de proveedores en orden de prioridad

Los proveedores se ejecutan de forma secuencial en el siguiente orden. En cuanto uno devuelve una decisión válida, la cadena se detiene y retorna el resultado:

| Prioridad | Proveedor | Variable `.env` | Modelo / Endpoint sugerido | Motivo |
|---|---|---|---|---|
| 1 | **Groq** | `GROQ_API_KEY` | `qwen/qwen3-32b` o `llama-3.1-8b-instant` | Latencia mínima y capa gratuita generosa |
| 2 | **Google AI Studio** | `GEMINI_API_KEY` | `gemini-2.5-flash` (o `gemini-2.0-flash`) | Buena comprensión de español regional y capa gratuita |
| 3 | **OpenRouter** | `OPENROUTER_API_KEY` | Modelos `:free` (ej. `meta-llama/llama-3.3-70b-instruct:free`) | Respaldo multi-modelo sin costo |
| 4 | **OpenAI Moderation** | `OPENAI_API_KEY` | `omni-moderation-latest` (`/v1/moderations`) | Endpoint gratuito dedicado a moderación de seguridad |

#### Mapeo de umbrales para OpenAI (`omni-moderation-latest`)

A diferencia de los 3 proveedores LLM (que devuelven JSON con `decision`), `omni-moderation-latest` devuelve `flagged: boolean` y `category_scores` (valores entre `0` y `1`). Se deben aplicar umbrales diferenciados para no generar falsos positivos con exageraciones familiares (como `"Te mato si no traés el vuelto"` que puede puntuar moderado en `violence`):

- **Rechazo directo (`rejected`):**
  - Cualquier categoría crítica (`hate`, `hate/threatening`, `sexual`, `sexual/minors`, `self-harm`, `self-harm/intent`, `self-harm/instructions`, `harassment/threatening`) con score `>= 0.75`, **o**
  - `violence` / `violence/graphic` con score `>= 0.85`.
- **Zona gris (`pending`):**
  - Cualquier categoría con score entre `0.40` y el umbral de rechazo, **o** `flagged === true` por debajo del umbral de rechazo.
- **Aprobado (`published`):**
  - Todos los scores por debajo de `0.40` y `flagged === false`.

### 2.4 Reglas técnicas de la cadena

1. **Activación condicional por `.env`:**
   - Al construir la cadena, cada proveedor se registra **solo si** su variable de entorno existe y no está vacía (`Boolean(process.env.GROQ_API_KEY?.trim())`).
   - Esto permite correr en local con 0, 1 o varios proveedores sin romper el flujo.
2. **Timeout corto por proveedor:**
   - Cada llamada `fetch` debe usar `signal: AbortSignal.timeout(3000)` (máximo **3 segundos** por proveedor).
   - Ante timeout (`AbortError` / `TimeoutError`), error de red, HTTP `429 Too Many Requests`, HTTP `5xx` o JSON inválido/malformado, se registra un `console.warn` con el nombre del proveedor y el motivo, y se salta **inmediatamente** al siguiente proveedor de la cadena.
3. **Red de seguridad final (Graceful Degradation):**
   - Si no hay ningún proveedor configurado, o si todos fallan / exceden cuota / superan el timeout, **nunca** mostrar un error al usuario ni bloquear el alta.
   - Retornar `{ decision: "pending", reason: "moderation_unavailable", provider: "fallback" }` y guardar la frase en Neon con `status: "pending"` para revisión manual.
4. **Contrato interno del servicio:**
   ```ts
   export type ModerationDecision = "published" | "pending" | "rejected";

   export interface ModerationInput {
     text: string;
     meaning: string;
     example?: string | null;
     initialComment?: string | null;
   }

   export interface ModerationResult {
     decision: ModerationDecision;
     reason: string;
     provider: "groq" | "gemini" | "openrouter" | "openai" | "fallback";
   }
   ```
   - La respuesta de los LLM siempre se valida con un schema Zod (`z.object({ decision: z.enum(["published", "pending", "rejected"]), reason: z.string() })`). Si el JSON no cumple el schema, se trata como fallo del proveedor y se pasa al siguiente.

### 2.5 Prompt de sistema (para proveedores LLM: Groq, Gemini, OpenRouter)

El prompt debe ser corto (para minimizar tokens y latencia), exigir JSON estricto y dar contexto cultural hispanohablante explícito:

```text
Sos el moderador de "Mi familia dice...", un sitio de humor y cultura popular donde familias hispanohablantes comparten dichos, modismos y frases típicas de su casa.

Evaluá el contenido enviado (frase, significado, ejemplo y comentario opcional) y respondé ÚNICAMENTE con un objeto JSON válido con este formato exacto:
{"decision":"published"|"pending"|"rejected","reason":"explicación breve en español"}

Reglas:
- "published": dichos familiares, lunfardo, jerga regional, humor, ironía, malas palabras coloquiales sin ataque personal y exageraciones típicas de familia (ej: "Van a caer soretes de punta", "Te mato si no traés el vuelto").
- "pending": casos dudosos donde no queda claro si es humor familiar o una agresión/insulto real.
- "rejected": discurso de odio, discriminación grave, acoso o amenazas reales a personas, contenido sexual explícito, autolesiones, spam comercial, links o texto basura sin sentido (ej: "asdasdasd").

No agregues texto fuera del JSON ni bloques markdown.
```

> **Tip de implementación:** cuando el proveedor soporte modo JSON estructurado (`response_format: { type: "json_object" }` en Groq/OpenRouter o `responseMimeType: "application/json"` en Gemini), habilitarlo junto con `temperature: 0`.

---

## 3. Prevención de Frases Duplicadas (3 capas)

El objetivo es reducir frases repetidas por tildes, puntuación, mayúsculas o errores de tipeo, **sin impedir variantes regionales reales** (por ejemplo, una frase muy parecida que en otro país tiene otro significado).

### Capa 1: Normalización automática

Crear una función pura `normalizePhrase(text: string): string` en `src/modules/phrases/utils/normalize-phrase.ts`:

```ts
export function normalizePhrase(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // elimina tildes y diacríticos
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ") // quita signos de puntuación, ¡!¿?, comillas, etc.
    .replace(/\s+/g, " ") // colapsa espacios múltiples
    .trim();
}
```

- **Ejemplo:** `"  ¡Calavera no chilla!! "` → `"calavera no chilla"`.
- **Columna en `phrases`:** guardar `normalized_text` (`normalizedText` en Drizzle, `text("normalized_text").notNull()`) calculada en el servidor al insertar o actualizar una frase.
  - Ventaja: permite búsquedas rápidas, evita recalcular `unaccent(lower(...))` en cada lectura y habilita indexación directa con trigramas en PostgreSQL.
  - **No** poner constraint `UNIQUE` en `normalized_text` para permitir variantes regionales legítimas si el usuario decide igualmente publicar.

### Capa 2: Búsqueda por similitud en Neon (PostgreSQL)

Habilitar las extensiones nativas en una migración SQL de Drizzle:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE INDEX IF NOT EXISTS phrases_normalized_text_trgm_idx
  ON phrases
  USING gin (normalized_text gin_trgm_ops);
```

- **Consulta de frases similares** (en `src/modules/phrases/queries/phrases.queries.ts`):
  - Recibe el texto tipeado por el usuario, lo normaliza con `normalizePhrase(input)` y, si tiene al menos 4 caracteres, consulta solo frases con `status = 'published'`.
  - Usa `similarity(normalized_text, $query)` junto con el operador `%` (o umbral explícito `>= 0.35`, ajustable según pruebas con datos reales) para aprovechar el índice GIN `gin_trgm_ops`.
  - Esto detecta errores de ortografía, letras cambiadas y plural/singular (ej. `"calabera no chila"` coincide con `"calavera no chilla"`).

```sql
SELECT
  id,
  slug,
  text,
  meaning,
  similarity(normalized_text, $1) AS score
FROM phrases
WHERE status = 'published'
  AND normalized_text % $1
ORDER BY score DESC
LIMIT 3;
```

> **Nota sobre el umbral de `%`:** por defecto en PostgreSQL `pg_trgm.similarity_threshold` es `0.3`. Si devuelve demasiado ruido en frases cortas, filtrar adicionalmente con `similarity(normalized_text, $1) >= 0.35`.

### Capa 3: UX — Sugerir en lugar de bloquear

En el formulario/modal de creación de frase:

1. **Disparador con debounce:** mientras el usuario escribe en el campo **Frase**, esperar **300–400 ms** de pausa (debounce) antes de consultar. No disparar la consulta si el texto normalizado tiene menos de 4 caracteres.
2. **Consulta liviana:** llamar a una Server Action de lectura (`findSimilarPhrases`) o Route Handler liviano (`GET /api/phrases/similar?q=...`, útil si se quiere aprovechar `AbortController` nativo del navegador para cancelar requests viejos al seguir escribiendo).
3. **Tarjeta discreta debajo del input:**
   - Si hay entre 1 y 3 resultados, mostrar un bloque sutil debajo del campo **Frase** con el título:
     > *"¿Es alguna de estas? Sumá tu voto o anécdota ahí"*
   - Listar cada coincidencia con su texto y un link directo a `/frase/[slug]` (abierto en nueva pestaña o con aviso para no perder el formulario en curso).
4. **No bloquear el envío:** si el usuario ignora las sugerencias y hace clic en publicar, el envío procede normalmente (pasando por Zod, rate limit y moderación con IA).

---

## 4. Variables de entorno y estructura sugerida

### 4.1 Variables en `.env.example`

Agregar la sección de moderación en `.env.example` (sin valores reales; todas opcionales para activación condicional):

```env
# --- Moderación con IA (Fallback Chain, en orden de prioridad) ---
# Solo se activan los proveedores cuya API key esté definida.
# Si ninguno está configurado o todos fallan, las frases se guardan como "pending".
GROQ_API_KEY=""
GEMINI_API_KEY=""
OPENROUTER_API_KEY=""
OPENAI_API_KEY=""
```

### 4.2 Estructura de archivos sugerida

Siguiendo la arquitectura modular (`src/modules/<modulo>/`) y las convenciones de nombres definidas en [arquitectura.md](arquitectura.md) y [convenciones.md](convenciones.md):

```text
src/
├── db/
│   └── schema.ts                                  # Enum phraseStatusEnum, columnas status y normalizedText en phrases
│
├── modules/
│   ├── moderation/                                # Sistema de moderación con IA (solo servidor)
│   │   ├── types/
│   │   │   └── moderation.types.ts                # ModerationDecision, ModerationInput, ModerationResult, ModerationProvider
│   │   ├── prompts/
│   │   │   └── phrase-moderation.prompt.ts        # Prompt de sistema y builder del mensaje de usuario
│   │   ├── providers/
│   │   │   ├── groq.provider.ts                   # Cliente fetch a Groq con AbortSignal.timeout(3000)
│   │   │   ├── gemini.provider.ts                 # Cliente fetch a Google AI Studio con AbortSignal.timeout(3000)
│   │   │   ├── openrouter.provider.ts             # Cliente fetch a OpenRouter (:free) con AbortSignal.timeout(3000)
│   │   │   └── openai.provider.ts                 # Cliente fetch a omni-moderation-latest + umbrales de category_scores
│   │   └── services/
│   │       └── moderate-phrase.service.ts         # Orquestador de la Fallback Chain + Graceful Degradation a "pending"
│   │
│   └── phrases/                                   # Módulo de frases (validación, duplicados y alta)
│       ├── schemas/
│       │   └── phrase.schema.ts                   # createPhraseSchema (Zod: longitudes, anti-URLs, anti-gibberish)
│       ├── utils/
│       │   └── normalize-phrase.ts                # normalizePhrase(text) para Capa 1 de duplicados
│       ├── queries/
│       │   └── phrases.queries.ts                 # findSimilarPhrases (pg_trgm) y countRecentPhrasesByUser (rate limit)
│       ├── actions/
│       │   └── phrases.actions.ts                 # createPhrase ("use server"): auth -> Zod -> rate limit -> IA -> DB
│       ├── hooks/
│       │   └── use-similar-phrases.ts             # Hook cliente con debounce (300-400ms) para sugerencias
│       └── components/
│           ├── create-phrase-form.tsx             # Formulario de alta de frase
│           └── similar-phrases-card.tsx           # Tarjeta discreta "¿Es alguna de estas?" con links a /frase/[slug]
```

### 4.3 Flujo completo de `createPhrase` (resumen)

```text
Cliente (create-phrase-form.tsx)
  │  [mientras escribe -> debounce 350ms -> findSimilarPhrases (pg_trgm) -> tarjeta no bloqueante]
  ▼
Server Action: createPhrase (phrases.actions.ts)
  1. Verificar sesión con Better Auth (si no hay sesión -> 401)
  2. Validar entrada con Zod (longitudes, bloqueo de URLs y texto basura)
  3. Verificar rate limit del usuario en Neon (ráfaga 5m + diario 24h)
  4. Ejecutar moderatePhrase() (Groq -> Gemini -> OpenRouter -> OpenAI -> fallback "pending")
     - Si decision === "rejected" -> devolver error al formulario (no guardar)
     - Si decision === "published" | "pending" -> calcular normalizedText y guardar en Neon (transacción con ubicación y comentario inicial)
  5. Devolver resultado y estado para mostrar feedback adecuado en UI
```
