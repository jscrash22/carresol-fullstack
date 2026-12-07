# Despliegue del frontend Vue (RDA 3)

## Estado real

| Pieza | URL | Cómo |
|---|---|---|
| Frontend Vue | **https://carresol.netlify.app** | Netlify (sitio `carresol`) con despliegue continuo por GitHub Actions |
| Backend API | https://carresol-api.onrender.com | Render (`carresol-api`, ya existente) |
| Base de datos | Supabase | Ya existente |

- Se retiró GitHub Pages: `.github/workflows/pages.yml` está archivado en
  `docs/legacy/pages.yml` y ya no despliega nada.
- El backend de Render tiene ahora
  `CORS_ORIGIN=https://carresol.netlify.app,https://jscrash22.github.io,http://localhost:5173,http://localhost:5500`
  (se conserva el origen antiguo para no romper la versión anterior hasta que se apague).

## Variables de entorno

### Frontend (`frontend/.env.example`)

```env
VITE_API_URL=http://localhost:3000/api
```

- En desarrollo: `http://localhost:3000/api`.
- En producción (Netlify): `https://carresol-api.onrender.com/api`.
- **Las variables `VITE_*` son públicas** (se incrustan en el bundle). Nunca
  pongas ahí `JWT_SECRET`, claves de Supabase ni tokens.

### Backend (Render → Environment)

Las existentes (`DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `RATE_*`…).
`CORS_ORIGIN` debe contener el origen exacto del frontend **sin barra final**.

## Cómo se desplegó (reproducible)

1. Build con la URL real de la API:

   ```powershell
   cd frontend
   $env:VITE_API_URL = 'https://carresol-api.onrender.com/api'
   npm.cmd run build
   ```

2. El `dist` debe incluir `_redirects` (SPA) y `_headers` (seguridad y caché).
   `netlify.toml` documenta la misma configuración para cuando el sitio se
   conecte al repositorio.

   ```
   /*  /index.html  200
   ```

   > `frontend/public/_headers`, `frontend/public/_redirects` y
   > `frontend/netlify.toml` están idénticos entre sí (una sola política CSP):
   > los archivos de `public/` son los que viajan en el `dist` y `netlify.toml`
   > la documenta para el despliegue desde el repositorio.

3. Subir el `dist` al sitio de Netlify. Con token (nunca se imprime):

   ```powershell
   $env:NETLIFY_AUTH_TOKEN = '<token del documento privado>'
   npx.cmd netlify-cli deploy --prod --dir=dist --site=carresol
   ```

   También se puede conectar el repo desde la interfaz de Netlify:
   *Add new site → Import an existing project → GitHub →
   `jscrash22/carresol-fullstack`*, con **base = `frontend`**,
   **build = `npm run build`**, **publish = `dist`** y la variable `VITE_API_URL`.
   Después, cada push a `main`/`rda3-vue` puede desplegar solo.

4. Actualizar `CORS_ORIGIN` en Render con el dominio real y redesplegar
   (ya hecho con `https://carresol.netlify.app`).

## Despliegue continuo con GitHub Actions

El despliegue de producción ya no es manual: `.github/workflows/deploy-frontend.yml`
se ejecuta en cada push a `main` (y **solo** a `main`), compila el frontend con
`VITE_API_URL=https://carresol-api.onrender.com/api` y publica `dist` en el sitio
`carresol` con `netlify-cli`.

- **Secreto requerido**: `NETLIFY_AUTH_TOKEN` en GitHub (Settings → Secrets and
  variables → Actions). Nunca se imprime ni se escribe en el repositorio.
- **Qué hace el workflow**: checkout, Node 20, `npm ci` en `frontend/`, build con la
  variable de entorno y `netlify deploy --prod --dir=dist --site=carresol`.
- **Cómo relanzarlo**: Actions → *Despliega el frontend en Netlify* → *Run workflow*
  (`workflow_dispatch`), o simplemente un `git push` a `main`.

> Alternativa: enlazar el repositorio en Netlify (Link repository) y borrar el
> workflow; exige autorizar la app de Netlify en GitHub desde la interfaz.

## Alternativa Vercel (referencia)

Si se prefiere Vercel: importar el repo, *Root directory* `frontend`,
framework Vite, build `npm run build`, output `dist`, variable `VITE_API_URL`.
El `rewrite` SPA equivalente está documentado en `netlify.toml` y en el README.

## Verificación en producción

Evidencia: `docs/evidencias/rda3/produccion.txt` y
`docs/evidencias/rda3/produccion-e2e.txt` + capturas `prod-*.png`.

- Carga del sitio y de una ruta profunda (`/catalogo`) → 200 (SPA fallback).
- Cabeceras: CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy` y caché de assets.
- Catálogo leído de la API real y CORS permitido desde el sitio / rechazado
  desde otro origen.
- Arranque en frío de Render: la primera petición puede tardar ~23 s; el
  interceptor reintenta GET y avisa "El servidor está despertando…".
