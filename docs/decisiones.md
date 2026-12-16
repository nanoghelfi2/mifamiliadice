# Decisiones

Registro de decisiones confirmadas. Cada decisión aparece una sola vez. Las preguntas abiertas van en [mvp.md](mvp.md).

Formato: fecha, decisión y motivo. Para cambiar una decisión, agregar una nueva entrada que la reemplace y referenciar la anterior.

## 2026-12-08: Stack del proyecto

- **Decisión**: Next.js (App Router) para frontend y backend, Neon (PostgreSQL) como base de datos, Vercel como hosting.
- **Motivo**: stack elegido por el usuario. Next.js y Vercel se integran directamente. Neon ofrece PostgreSQL serverless.

## 2026-12-08: Idioma de la documentación y del código

- **Decisión**: documentación y reglas en español. Código, nombres técnicos y mensajes de commit en inglés.
- **Motivo**: el equipo trabaja en español, y el código en inglés facilita el uso de librerías y herramientas.

## 2026-12-08: Login obligatorio para aportar

- **Decisión**: para aportar frases y sumar ubicaciones es obligatorio estar logueado. La autenticación usa JWT.
- **Motivo**: reducir spam y tener autoría de cada frase. El login con JWT es simple de implementar sobre Next.js.

## 2026-12-08: Ubicaciones en frases

- **Decisión**: cada frase puede tener país y provincia. Cualquier usuario logueado puede sumar ubicaciones a una frase existente.
- **Motivo**: una misma frase puede usarse en varios países. Permitir sumar ubicaciones evita que cada frase se duplique.

## 2026-12-08: Arquitectura modular

- **Decisión**: organizar tanto el frontend como el backend por módulos, con `src/app/` fino solo para rutas, componentes generales en `src/components/`, y cada módulo separado internamente por responsabilidad (`components`, `application`, `screens`/`mains`, `services` y `domain` liviano cuando haga falta).
- **Motivo**: mantener el código desacoplado de las rutas de Next.js y fácil de escalar por funcionalidad o pantalla, evitando sobre-ingeniería en `domain`. La ubicación exacta front/back y el patrón de conexión en Next.js quedan pendientes de investigación en [mvp.md](mvp.md).

## 2026-12-08: ORM y migraciones (Drizzle ORM)

- **Decisión**: usar Drizzle ORM con el driver `@neondatabase/serverless` para acceso a datos y migraciones sobre Neon (PostgreSQL).
- **Motivo**: es liviano para entorno serverless (Vercel + Neon, menores cold starts), ofrece control cercano a SQL (útil para índices de búsqueda de texto y actualizaciones atómicas como `votes + 1`), define el esquema en TypeScript puro sin paso extra de compilación y trae Drizzle Studio para inspeccionar datos en local.

## 2026-12-08: Estructura modular y conexión front-back (Server Components + Server Actions)

- **Decisión**: completa la decisión de *Arquitectura modular*. Cada módulo vive en `src/modules/<modulo>/` con `components/`, `hooks/`, `actions/` (`"use server"`) y `queries/` (lecturas a Neon con Drizzle). La infraestructura compartida va en `src/components/`, `src/db/` y `src/lib/`. Las lecturas se hacen desde Server Components vía `queries/` y las mutaciones desde Client Components vía `actions/`. `src/app/` queda solo para ruteo fino (~10–15 líneas por `page.tsx`), `"use client"` se empuja a las hojas y los Client Components nunca importan `db/` ni `queries/`.
- **Motivo**: aprovecha el modelo nativo de Next.js App Router sin duplicar una capa REST manual, mantiene cada funcionalidad autocontenida y marca una frontera clara entre código de servidor y cliente.

## 2026-12-08: Lint y formato (ESLint + Prettier)

- **Decisión**: usar la configuración de Prettier en [.prettierrc](../.prettierrc) y ESLint flat config en [eslint.config.mjs](../eslint.config.mjs) (con `typescript-eslint`, `react-hooks`, `eslint-plugin-import` y `eslint-config-prettier`), adaptada a Next.js.
- **Motivo**: mantener consistencia de estilo y reglas entre proyectos del usuario y evitar que distintos agentes (Cursor y Codex) introduzcan estilos diferentes.

## 2026-12-08: Validación de entrada con Zod

- **Decisión**: validar toda entrada de escritura con Zod dentro de las Server Actions (`actions/`) antes de tocar la base de datos. Los schemas viven en el módulo que los usa. La validación en el cliente es opcional y nunca reemplaza la del servidor.
- **Motivo**: las Server Actions son endpoints públicos y no se pueden confiar en los datos que llegan del navegador. Zod permite compartir los tipos con `z.infer` entre formularios y servidor sin duplicarlos.

## 2026-12-08: Convenciones de nombres (Next.js + TypeScript + Drizzle)

- **Decisión**: adoptar la tabla de nombres y reglas de [convenciones.md](convenciones.md) (`kebab-case` en carpetas/rutas, `*.actions.ts` y `*.queries.ts` con prefijo del módulo, `get...`/`list...` en queries, verbos de mutación en actions, `snake_case` en PostgreSQL mapeado a `camelCase` en Drizzle, código en inglés y UI/URLs públicas en español).
- **Motivo**: evitar errores de mayúsculas/minúsculas al desplegar en Vercel (Linux), facilitar la navegación entre archivos de distintos módulos y mantener coherencia entre Drizzle, TypeScript y Next.js.

## 2026-12-08: Estilos y componentes UI (Tailwind CSS + shadcn/ui)

- **Decisión**: usar Tailwind CSS como sistema principal de estilos y shadcn/ui para componentes base (`src/components/ui/`). CSS puro queda reservado solo para configuraciones base (variables CSS, reset y fuentes). CSS Modules (`.module.css`) se permiten únicamente en casos extremos donde Tailwind ensucie demasiado.
- **Motivo**: agilizar el desarrollo de UI consistente con componentes editables en el repo y mantener una regla clara para evitar mezclar enfoques de estilos sin criterio.

## 2026-12-08: Modo claro y modo oscuro desde el inicio

- **Decisión**: diseñar toda la interfaz pensando desde el principio en modo claro y modo oscuro. Por defecto se respeta la configuración del sistema del usuario, con opción de cambiar el tema manualmente.
- **Motivo**: evitar rehacer estilos más adelante; integrándolo desde el inicio con variables CSS, Tailwind y shadcn/ui se mantiene contraste y consistencia en ambos temas.

## 2026-12-08: Permisos por acción y métodos de login

- **Decisión**: completa la decisión de *Login obligatorio para aportar*.
  - **Sin login**: buscar, ver frases y votar.
  - **Con login obligatorio**: crear frases, comentar y sumar ubicaciones.
  - **Métodos de login**: Google y email con código de un solo uso (OTP). No existe pantalla de registro separada: la cuenta se crea automáticamente al iniciar sesión por primera vez.
- **Motivo**: bajar la fricción para interactuar (votar y explorar sin cuenta, y entrar sin contraseñas ni formulario de registro) manteniendo autoría y control de spam en aportes y comentarios.

## 2026-12-08: Autenticación con Better Auth y emails con Resend

- **Decisión**: usar **Better Auth** (conectado a Drizzle + Neon, con plugins de Google y Email OTP) para autenticación y gestión de sesiones, y **Resend** para enviar los emails con el código de 6 dígitos. Reemplaza la decisión inicial de implementar sesiones con JWT manual (`2026-12-08: Login obligatorio para aportar`).
- **Motivo**: Better Auth es open-source, gratuito, guarda usuarios y sesiones en nuestras propias tablas con Drizzle y ya trae listos los plugins de Google y Email OTP; Resend ofrece un plan gratuito amplio (3.000 mails/mes, 100/día) y una integración muy simple.

## 2026-12-08: Especificación del formulario de creación de frase

- **Decisión**: definir los campos, límites y comportamiento del alta de frases en [negocio.md](negocio.md): frase (obligatorio, máx. 80, con sugerencia de duplicados al escribir), significado (obligatorio, máx. 160), ejemplo de uso (opcional, máx. 160), país (obligatorio, `Combobox` de shadcn/ui), "¿quién lo decía?" (opcional, selección múltiple con `ToggleGroup`) y comentario inicial opcional guardado en la misma transacción atómica de Drizzle. Los comentarios del autor se muestran primero y resaltados con etiqueta "Autor".
- **Motivo**: mantener tarjetas uniformes y escaneables en el feed, reducir duplicados desde la UX y dar contexto/anécdota del autor sin sobrecargar la tarjeta principal.

## 2026-12-09: Moderación con cadena de proveedores de IA

- **Decisión**: implementar la moderación según [moderation.md](moderation.md). Antes de la IA se aplican validaciones Zod anti-spam (links, texto repetido o sin palabras reales) y rate limit por usuario (3 frases cada 5 minutos y 15 cada 24 horas). Luego la cadena Groq → Gemini → OpenRouter → OpenAI Moderation, con timeout de 3 segundos por proveedor. Si ninguno responde o no hay keys, la frase queda en `pending`. Las frases rechazadas no se guardan.
- **Trazabilidad**: el proveedor y la razón se guardan en `moderation_reason` (formato `proveedor: razón`), sin agregar columna `moderation_provider`, para no requerir migración en Neon.
- **Motivo**: filtrar contenido dañino y basura sin bloquear dichos familiares ni depender de un solo proveedor. Usar proveedores con capa gratuita y el fallback a revisión manual evita que el alta dependa de la disponibilidad de la IA.

## 2026-12-10: Rastreadores de IA permitidos y visibilidad en asistentes

- **Decisión**: permitir a todos los rastreadores (buscadores y bots de IA) en `src/app/robots.ts`, publicar `/llms.txt` con resumen del sitio y frases más votadas, emitir JSON-LD `Organization` en el layout y avisar cambios de frases publicadas a IndexNow (Bing y otros) con `INDEXNOW_KEY`.
- **Motivo**: las respuestas de ChatGPT, Perplexity y Gemini citan páginas indexadas y con contenido legible. Permitir todos los bots maximiza la visibilidad, y IndexNow reduce el tiempo hasta que Bing indexa una frase nueva.

## 2026-12-10: Emojis con Twemoji (SVG)

- **Decisión**: los emojis de banderas y de los chips de filtro se muestran como imagen SVG de Twemoji (`twitter/twemoji@14.0.2` desde jsdelivr) mediante el componente `src/components/twemoji.tsx`.
- **Motivo**: Windows no dibuja las banderas como emoji a color y las muestra como letras (`AR`, `UY`). Con SVG el diseño es el mismo en todos los sistemas sin agregar dependencias. Las gráficas de Twemoji tienen licencia CC-BY 4.0 y requieren atribución.

## 2026-12-09: Votos sin login con cookie `httpOnly` y toggle

- **Decisión**: permitir votar (`said_at_home` / `never_heard`) sin login, identificando al votante por `userId` si tiene sesión activa o por el hash SHA-256 de una cookie `httpOnly` (`mfd_voter_id`, `SameSite=Lax`, 1 año) si es anónimo. Se permite 1 voto por frase por navegador/usuario (garantizado por índices únicos en `votes`), con soporte para deshacer (toggle) o cambiar de opción.
- **Motivo**: evitar fricción para votar y no bloquear a múltiples usuarios detrás de una misma red Wi-Fi (a diferencia de limitar 1 voto por IP), aprovechando los índices únicos ya existentes en PostgreSQL. Si en el futuro apareciera abuso automatizado, se puede agregar rate limit por IP o Turnstile.

## 2026-12-10: Publicación anónima de frases

- **Decisión**: permitir publicar frases (incluyendo el comentario inicial opcional) sin iniciar sesión, guardando `authorId = null` y mostrando `Anónimo` en las cards y comentarios. Reemplaza parcialmente `2026-12-08: Permisos por acción y métodos de login` respecto a la creación de frases; comentar en frases existentes y sumar ubicaciones siguen requiriendo login. Cuando el visitante no está logueado, `/nueva-frase` muestra un aviso de anonimato (aclarando que sus comentarios en la frase no quedarán resaltados ni fijados arriba) y debajo la opción de iniciar sesión.
- **Motivo**: reducir la fricción para aportar frases nuevas y hacer crecer el catálogo, manteniendo el incentivo de iniciar sesión para tener autoría y comentarios destacados.

## 2026-12-10: Moderación estricta y cola separada en `/admin` para frases anónimas

- **Decisión**: aplicar un prompt de moderación más estricto únicamente a las frases creadas de forma anónima (`isAnonymous = true`), enviando a `pending` cualquier insulto a personas (incluso en broma) y malas palabras fuertes. En `/admin`, separar las frases pendientes en dos apartados independientes: **Frases anónimas pendientes de revisión** y **Frases de usuarios pendientes de revisión**.
- **Motivo**: compensar el mayor riesgo de abuso en publicaciones sin cuenta sin restringir el tono coloquial de los usuarios registrados, y permitir priorizar la revisión manual en `/admin`.

## 2026-12-10: Lista fija de insultos fuertes antes de la IA

- **Decisión**: antes de consultar la cadena de IA, las frases que contengan insultos directos o groserías fuertes (lista en `src/modules/moderation/domain/strong-insult-lexicon.ts`, por ejemplo `puto`, `puta`, `forro`, `pelotudo`, `hdp`) pasan a `pending` con `lexicon` como proveedor. Aplica a todas las frases. Dichos familiares suaves como "concha", "boludo" o "culo" no están en la lista.
- **Motivo**: en producción, las frases recientes se estaban decidiendo solo con OpenAI Moderation, que no detecta insultos ni groserías, y "sos puto nano" se publicó. La regla fija no depende de la disponibilidad de la IA.

## 2026-12-10: Comentarios anónimos con apodo opcional

- **Decisión**: permitir comentar frases sin iniciar sesión. En `comments` se agrega la columna nullable `author_nickname` para guardar el apodo opcional de visitantes sin sesión (si queda vacío se muestra `Anónimo`). Reemplaza parcialmente `2026-12-08: Permisos por acción y métodos de login` respecto a comentarios; sumar ubicaciones sigue requiriendo login.
- **Motivo**: eliminar la fricción para participar con anécdotas en las frases, ofreciendo igualmente el botón de Google (`o Iniciá sesión`) junto al campo de apodo.

## 2026-12-14: URL de producción provisoria

- **Decisión**: la URL de producción es `https://mifamiliadice.vercel.app`. Se usará mientras el producto no tenga éxito; si luego se contrata un dominio propio, se cambia la URL sin tocar el código.
- **Implementación**: el host de las imágenes Open Graph (pie de `src/app/opengraph-image.tsx` y `src/app/frase/[slug]/opengraph-image.tsx`) se obtiene de `getSiteUrl()` en lugar de estar escrito a mano.
- **Motivo**: evitar mostrar en las vistas previas un dominio (`mifamiliadice.com`) que no está contratado. Un dominio pago se configurará después con `NEXT_PUBLIC_APP_URL` en Vercel.

## 2026-12-15: Sistema de reacciones abstracto (1 reacción exclusiva por elemento)

- **Decisión**: implementar un módulo dedicado `src/modules/reactions/` con los tipos `love` ("Me encanta"), `funny` ("Me divierte"), `surprised` ("Sorprendido") y `nostalgia` ("Nostalgia", oculta en el frontend por ahora para uso futuro) renderizados con `Twemoji`. Cada usuario o visitante anónimo (usando `src/lib/voter.ts` y la cookie `mfd_voter_id`) puede dejar una sola reacción por elemento, con toggle y cambio de opción, igual que en los votos. Los contadores desnormalizados se guardan en `jsonb` (`reaction_counts`) y la tabla `reactions` usa `target_type` (`comment` | `phrase`) con FKs explícitas (`comment_id`, `phrase_id`).
- **Motivo**: reutilizar la misma infraestructura de identidad y carga en lote de los votos sin fricción de login, empezar aplicándolo a comentarios y dejar el esquema y los componentes listos para extenderlo a frases y sumar nuevos tipos de reacción sin duplicar lógica.

## 2026-12-16: Reacciones en frases en reemplazo de votos

- **Decisión**: reemplazar los botones de voto (`En mi casa se dice` / `Nunca lo escuché`) en las tarjetas y detalle de frases por `ReactionBar` (`Me encanta`, `Me divierte`, `Sorprendido`), conservando la tabla `votes` y `votes.actions.ts` sin eliminarlos. Los votos históricos se migran a `reactions` (`said_at_home` -> `love`, `never_heard` -> `surprised`) y el ordenamiento `populares` pasa a ordenarse por el total de reacciones en `phrases.reaction_counts`.
- **Motivo**: unificar la forma de interactuar en comentarios y frases sin perder el histórico de participación acumulado en los votos.

## 2026-12-16: Paginación rastreable en portada con scroll infinito

- **Decisión**: implementar paginación SSR rastreable directamente en `/` mediante `?pagina=N` (sin ruta `/frases`), con tandas de 30 frases (`PHRASES_PAGE_SIZE = 30`), desempate determinista por `phrases.id` y un enlace HTML real `<a href="…">Ver más frases</a>` que se omite en la última página. Con JavaScript activo se conserva el scroll infinito (agregando tandas debajo, actualizando el `href` del enlace y manteniéndolo como fallback si falla la carga). `/?pagina=1` se trata como la portada; páginas inválidas o fuera de rango en el listado público sin filtros responden con HTTP 404 real (se eliminó `src/app/loading.tsx` para evitar el streaming 200 previo a `notFound()`). Cada página válida sin filtros declara su propia URL canónica (`/` o `/?pagina=N`), mientras que las combinaciones con búsqueda, filtros u orden declaran `canonical: '/'` y `robots: noindex, follow`. `/sitemap.xml` se mantiene con la portada y las frases publicadas, sin URLs paginadas.
- **Motivo**: permitir que buscadores y visitantes sin JavaScript recorran todo el catálogo desde la portada sin degradar la experiencia de scroll infinito ni multiplicar URLs indexables por combinaciones de filtros.


