# MVP

Estado actual de la primera versión. Actualizar este archivo al cerrar cada bloque de trabajo.

## Alcance del MVP (propuesta, por confirmar)

- Página principal con listado paginado rastreable (`?pagina=N`, 30 frases por tanda + scroll infinito) y búsqueda/filtros de frases.
- Inicio de sesión con Google o con código enviado por email (sin registro separado).
- Aportar una frase (con o sin login; sin sesión se publica como `Anónimo`): frase, significado, ejemplo opcional, país obligatorio, quién lo decía opcional y comentario inicial opcional (ver [negocio.md](negocio.md)).
- Reaccionar a una frase (`Me encanta`, `Me divierte`, `Sorprendido`, sin login; reemplaza los botones de voto migrando el histórico).
- Comentar una frase (con o sin login; sin sesión permite elegir un apodo opcional o quedar como `Anónimo`) y reaccionar a comentarios (`Me encanta`, `Me divierte`, `Sorprendido`, sin login).
- Sumar ubicaciones a una frase existente (requiere login).
- SEO técnico y Open Graph dinámico por frase (metadatos, tarjetas OG con `next/og`, canonicals, JSON-LD, `robots.txt` y `sitemap.xml`).
- Panel de administración (`/admin`, solo para `role = 'admin'`) con moderación de frases `pending`, gestión de reportes de usuarios, métricas de Neon y Vercel Analytics.
- Visibilidad en asistentes de IA: `/llms.txt`, JSON-LD `Organization` e IndexNow para frases publicadas o aprobadas.

## Decisiones confirmadas

Ver [decisiones.md](decisiones.md).

## Pendientes

- SEO en producción. Después de publicar el título y la descripción de la portada, revisar su indexación y el rendimiento de la consulta «mi familia dice» en Google Search Console. Enviar `/sitemap.xml` si todavía no está registrado.
- Modelo de países y provincias: catálogo cerrado o texto libre.
- Reportes de frases y comentarios por parte de usuarios (la moderación automática ya está implementada, ver [moderation.md](moderation.md)).
- Arquitectura — listado concreto de módulos (por feature y/o por screen) una vez definidas las pantallas.
- Confirmar las convenciones marcadas como propuesta en [convenciones.md](convenciones.md).

## Próximo paso

Desplegar la paginación rastreable en `/` y hacer pruebas de extremo a extremo del flujo completo del MVP (incluidas reacciones en comentarios y la indexación/rastreo del listado paginado en Google Search Console).
