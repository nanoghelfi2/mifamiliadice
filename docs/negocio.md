# Negocio y producto

## Visión

Mi Familia Dice es una web donde cada familia puede compartir las frases y palabras que solo ellos (o muy pocos) usan. La gente visita el sitio, se reconoce en lo que lee, vota y comenta si en su familia también se dice.

## Usuarios

- **Visitante (sin login)**: puede buscar, explorar frases y **votar**.
- **Usuario logueado**: además de lo anterior, puede **aportar nuevas frases**, **comentar** y **sumar ubicaciones** a frases existentes. No hay pantalla de registro separada: la cuenta se crea automáticamente al iniciar sesión por primera vez con Google o con código por email.

## Flujos principales

### Explorar frases

Página principal con las frases aportadas por la comunidad. Cada frase muestra su texto, sus votos, sus comentarios y las ubicaciones (país y provincia) en las que se usa.

### Aportar una frase

- **Requisito:** solo usuarios autenticados (Google OAuth o Email OTP).
- **Campos del formulario:**
  1. **Frase** *(obligatorio)*: texto corto, máximo 80 caracteres. Al escribir, sugiere coincidencias existentes en la base de datos para evitar duplicados (ej. *"Esta frase ya existe, ¿querés sumar tu voto o comentario ahí?"*).
  2. **Significado** *(obligatorio)*: texto corto, máximo 160 caracteres (mantiene las tarjetas del feed uniformes y escaneables).
  3. **Ejemplo de uso** *(opcional)*: texto corto, máximo 160 caracteres.
  4. **País** *(obligatorio)*: selector con buscador (`Combobox` de shadcn/ui).
  5. **¿Quién lo decía?** *(opcional)*: selección múltiple mediante chips tocables (`ToggleGroup` de shadcn/ui). Opciones: `Abuelo`, `Abuela`, `Mamá`, `Papá`, `Hermano`, `Hermana`, `Tío`, `Tía`, `Toda la familia`.
  6. **Comentario inicial / Anécdota** *(opcional)*: textarea libre. Texto de ayuda en UI: *"Tus comentarios en esta frase van a verse resaltados"*.
- **Reglas de backend:**
  - Todos los campos se validan con **Zod** en la Server Action antes de escribir en Neon.
  - **Transacción atómica:** si el comentario inicial tiene contenido, la Server Action crea la frase y guarda ese primer comentario asociado al `authorId` dentro de la misma transacción en Drizzle.

### Votar

- **No requiere login**: cualquier visitante puede votar una frase.
- Estrategia para limitar votos repetidos de un mismo visitante pendiente (ver [mvp.md](mvp.md)).

### Comentar

- **Requiere login**.
- Los usuarios pueden comentar una frase para decir si en su familia también se dice, entre otras cosas.
- **Comentarios del autor:** en el detalle de la frase, los comentarios donde `comment.userId === phrase.authorId` se muestran primero, con un borde distintivo y una etiqueta de **"Autor"**.
- Reglas de moderación pendientes.

### Sumar ubicación a una frase

- Cualquier usuario logueado puede agregar un país o provincia a una frase existente.
- Ejemplo: alguien que vive en otro país puede agregar ese país a una frase que ya dice su familia.

## Qué queda fuera (por ahora)

- Perfiles de usuario públicos y seguidores.
- Mensajería privada.
- Aplicaciones móviles nativas.

> Lista a confirmar con el usuario. Agregar o quitar elementos aquí cuando se decida.
