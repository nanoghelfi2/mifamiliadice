# Arquitectura

## Stack

| Capa | Tecnología | Estado |
|---|---|---|
| Frontend y backend | Next.js (App Router) | Confirmado |
| Base de datos | Neon (PostgreSQL) | Confirmado |
| Hosting | Vercel | Confirmado |
| ORM y migraciones | Drizzle ORM (`@neondatabase/serverless`) | Confirmado |
| Validación de entrada | Zod (en `actions/`) | Confirmado |
| Estilos y UI | Tailwind CSS + shadcn/ui (CSS Modules solo casos extremos) | Confirmado |
| Autenticación | Better Auth (Drizzle + Neon; Google + Email OTP) | Confirmado |
| Envío de emails (OTP) | Resend | Confirmado |

## Autenticación

- **Permisos:**
  - **Sin login:** ver frases, buscar y votar.
  - **Login obligatorio:** crear nuevas frases, comentar y sumar ubicaciones.
- **Implementación:** se usa **Better Auth** conectado directo a Drizzle + Neon (usuarios y sesiones en nuestras propias tablas) con los plugins de **Google** y **Email OTP** (código de 6 dígitos enviado con **Resend**).
- **Sin pantalla de registro:** el usuario se crea automáticamente al iniciar sesión por primera vez con ese email.
- **Variables de entorno:** ver [.env.example](../.env.example) (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, credenciales de Google OAuth y `RESEND_API_KEY`).

## Modelo de datos (borrador)

Entidades previstas. Los nombres de tablas y columnas se confirman al crear el esquema.

```mermaid
erDiagram
    USERS ||--o{ PHRASES : aporta
    USERS ||--o{ VOTES : emite
    USERS ||--o{ COMMENTS : escribe
    PHRASES ||--o{ VOTES : recibe
    PHRASES ||--o{ COMMENTS : recibe
    PHRASES ||--o{ PHRASE_LOCATIONS : "se dice en"
    LOCATIONS ||--o{ PHRASE_LOCATIONS : "aparece en"
```

- **users**: cuentas para login (gestionadas por Better Auth).
- **phrases**: texto de la frase (máx. 80), significado (máx. 160), ejemplo de uso opcional (máx. 160), quién lo decía (selección múltiple opcional), autor (`author_id`) y fecha de alta.
- **votes**: voto sobre una frase (no requiere login; `user_id` opcional o contador atómico según la estrategia antispam que se defina).
- **comments**: comentario de un usuario sobre una frase (si `user_id === phrase.author_id`, se destaca como comentario del autor).
- **locations**: país (obligatorio al crear, selector con buscador) y provincia (opcional/pendiente). Catálogo de países/provincias pendiente.
- **phrase_locations**: relación muchos a muchos entre frases y ubicaciones.

## Despliegue

- Hosting en Vercel. Cada cambio en la rama principal se despliega a producción.
- Variables de entorno (ver [.env.example](../.env.example)) se cargan en el panel de Vercel, nunca en el repo.
- La base de datos de Neon se usa con su cadena de conexión con SSL.

## Arquitectura modular y estructura de carpetas

El proyecto usa una arquitectura modular tipo **vertical slice** dentro de `src/modules/`, combinada con **Server Components** para lecturas y **Server Actions** para mutaciones.

### Estructura de carpetas (referencia)

> Los módulos y componentes del árbol son ejemplos ilustrativos; el listado definitivo se cierra al definir las pantallas.

```text
src/
├── app/                         # SOLO ruteo (páginas finas que importan de modules/)
│   ├── layout.tsx
│   ├── page.tsx                 # Ej.: importa vista principal de un módulo
│   └── frase/[slug]/page.tsx    # Ej.: importa detalle desde modules/phrases
│
├── modules/                     # Módulos por funcionalidad o vista
│   ├── phrases/
│   │   ├── components/          # UI específica del módulo
│   │   ├── hooks/               # Hooks de cliente
│   │   ├── actions/             # Server Actions ("use server")
│   │   └── queries/             # Lecturas a Neon con Drizzle
│   └── admin/                   # Ej.: módulo separado para moderación
│       ├── components/
│       └── actions/
│
├── components/                  # UI general reutilizable (ui/ para shadcn/ui, buttons, inputs, modals...)
├── db/                          # Configuración de Drizzle + Neon (schema.ts, index.ts)
└── lib/                         # Utilidades globales (auth con Better Auth, email con Resend, helpers)
```

### Reglas de arquitectura

- **`src/app/` lo más limpio posible:** un `page.tsx` debería tener ~10–15 líneas: recibe los parámetros de la URL, llama a una `query` del módulo y renderiza el componente principal de ese módulo.
- **Empujar `"use client"` hacia las hojas:** páginas y contenedores son Server Components por defecto. Usar `"use client"` solo en los componentes que realmente necesitan interactividad (`useState`, `onClick`, formularios, etc.).
- **Flujo de escritura:** el Client Component llama a una Server Action en `actions/`. La action valida la entrada con Zod, luego escribe con Drizzle a través de `src/db/`. Las lecturas siguen el camino inverso: Server Component → `queries/` → `src/db/`.
- **Validación con Zod:** los schemas viven en el módulo que los usa (ej. `createPhraseSchema`) y se validan siempre en el servidor, aunque el formulario también valide en el cliente. Los tipos se obtienen con `z.infer` para no duplicarlos.
- **Frontera de imports entre servidor y cliente:** un Server Component puede importar Client Components sin problema, pero un Client Component **nunca** puede importar directamente archivos de `src/db/` ni de `queries/`. Para ejecutar acciones en el servidor desde el cliente, llama a `actions/` (`"use server"`).
- **Evitar sobre-ingeniería:** mantener las capas livianas; agregar validaciones o tipos compartidos solo donde aporten claridad.
