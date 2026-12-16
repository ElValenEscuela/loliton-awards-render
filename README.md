# Loliton Awards 2026 — Render

Proyecto Next.js preparado para Render + Supabase + Discord OAuth.

## 1. Base de datos
En Supabase abrí SQL Editor, pegá `supabase/schema.sql` y ejecutalo. Crea las tablas, categorías y los 29 nominados iniciales, incluidos los cuatro enlaces de Kick.

## 2. Subir a GitHub
Subí TODO el contenido de esta carpeta a la raíz de un repositorio nuevo. `package.json`, `app`, `lib`, `supabase` y `render.yaml` deben quedar al mismo nivel.

## 3. Publicar en Render
En Render elegí New → Blueprint y conectá el repositorio. Render detecta `render.yaml`. También podés crear un Web Service manual con:
- Runtime: Node
- Build Command: `npm install && npm run build`
- Start Command: `npm start`

## 4. Variables de entorno en Render
Cargá estas variables en Environment:
- `NEXT_PUBLIC_SITE_URL`: URL pública `https://...onrender.com`
- `SUPABASE_URL`: Project URL de Supabase
- `SUPABASE_SERVICE_ROLE_KEY`: service role key (secreta)
- `DISCORD_CLIENT_ID`
- `DISCORD_CLIENT_SECRET` (secreta)
- `DISCORD_GUILD_ID`: ID del servidor Discord
- `DISCORD_REDIRECT_URI`: `https://...onrender.com/api/auth/discord/callback`
- `SESSION_SECRET`: cadena aleatoria larga, mínimo 32 caracteres
- `ADMIN_DISCORD_IDS`: ID de usuario Discord del administrador (no el ID del servidor)

No publiques secretos en GitHub ni los compartas por chat.

## 5. Discord Developer Portal
En OAuth2 → Redirects agregá exactamente el valor de `DISCORD_REDIRECT_URI`. Los scopes requeridos son `identify` y `guilds`.

## Funciones
- Login Discord y validación de pertenencia al servidor configurado.
- Un voto por usuario y categoría (restricción única en la base).
- Panel `/admin` para IDs incluidos en `ADMIN_DISCORD_IDS`.
- Administración para agregar nominados y ver resultados.
- En la categoría Mejor momento, cada opción muestra su enlace de Kick.
- Las imágenes se pueden agregar mediante URL desde el panel. El almacenamiento directo de archivos no está incluido todavía.

## Importante
No se incluye ninguna clave real. La compilación debe ejecutarse en Render después de configurar variables. Revisá que el SQL se ejecute una sola vez: si lo volvés a ejecutar, los nominados iniciales podrían duplicarse. Para evitarlo, no lo ejecutes por segunda vez sin revisar la tabla `nominees`.
