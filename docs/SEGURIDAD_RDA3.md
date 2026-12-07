# Seguridad RDA 3 — OWASP Top 10 en Carresol

> Evidencia ejecutable: `docs/evidencias/rda3/seguridad.txt` (14 comprobaciones),
> smoke test (`fase9-smoke.txt`, 84 PASS) y `npm-audit-*.txt`.
> La validación del cliente es UX; **la autoridad es el servidor**.

## A01 — Broken Access Control (IDOR, roles, CORS)

- **Riesgo**: un usuario podría leer o modificar pedidos/direcciones de otro
  cambiando un id, o entrar al panel admin.
- **Dónde podría ocurrir**: `/api/direcciones/:id`, `/api/pedidos/:id`,
  `/api/admin/**`.
- **Mitigación**:
  - `authRequired` + `requireRole('admin')` en rutas admin
    (`server/routes/admin.js`, `server/middleware/auth.js`).
  - Anti-IDOR en los modelos: el pedido/dirección se busca por id **y** dueño
    (`server/models/pedidoModel.js`, `direccionModel.js`).
  - El rol nunca se toma del body (anti mass-assignment,
    `server/controllers/authController.js`).
  - CORS con lista blanca, nunca `*` (`server/app.js`).
  - Guardas de ruta en el frontend como comodidad, no como seguridad
    (`frontend/src/router/index.js`).
- **Prueba**: `seguridad.txt` 2, 3, 9; smoke 8, 26, 26b, 28, 29; guard de rol en
  `frontend/src/router/guards.spec.js`.

## A02/A03 — Injection y XSS (frontend + backend)

- **Riesgo**: inyectar `<script>` o atributos maliciosos mediante formularios,
  nombres de producto, mensajes de contacto o URLs de imagen.
- **Dónde podría ocurrir**: formularios de contacto/login/producto, `href`/`src`
  dinámicos, editor de imágenes del admin.
- **Mitigación**:
  - Vue interpola y escapa por defecto; **`v-html` prohibido** con
    `vue/no-v-html: error` (`frontend/eslint.config.js`); no existe ningún uso.
  - `urlSegura()` y validadores de imagen bloquean `javascript:`, `data:`, `http:`
    y `..` (`frontend/src/utils/imagenes.js`, `server/middleware/validators.js`).
  - `express-validator` con `escape()` en campos de texto del backend.
  - Prisma usa consultas parametrizadas (sin SQL concatenado).
- **Prueba**: `seguridad.txt` 8 (el `<script>` se guarda como `&lt;script&gt;`);
  `frontend/src/utils/imagenes.spec.js`, `server/tests/validators.spec.js`.

## A05 — Security Misconfiguration

- **Riesgo**: cabeceras ausentes, CORS abierto, mensajes con stacktrace, cuerpo
  sin límite.
- **Mitigación**:
  - Backend: Helmet explícito, `x-powered-by` desactivado, CORS whitelist,
    `express.json({ limit: '64kb' })`, errores sin stack (`server/app.js`,
    `server/middleware/errorHandler.js`).
  - Frontend: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`,
    `Permissions-Policy` y caché en `frontend/netlify.toml`.
  - `VITE_*` es público: nunca se pone un secreto ahí (`.env.example`).
- **Prueba**: `seguridad.txt` 6, 7, 10, 11; análisis de cabeceras tras desplegar
  (pendiente de URL pública).

## A06 — Componentes vulnerables

- **Riesgo**: dependencias con CVEs.
- **Mitigación/evidencia**: `npm audit` en front y back
  (`npm-audit-frontend.txt`, `npm-audit-backend.txt`). Lo que queda son
  dependencias **de desarrollo** (test-utils y CLI de Prisma) y el fix exige
  cambios mayores; se documenta en `DECISIONES_RDA3.md` §4.

## A07 — Fallos de identificación y autenticación

- **Riesgo**: fuerza bruta, enumeración de usuarios, tokens sin expiración,
  contraseñas débiles.
- **Mitigación**:
  - JWT HS256 con expiración (`JWT_EXPIRES_IN`, `server/middleware/auth.js`).
  - bcrypt con rondas configurables (`BCRYPT_ROUNDS`).
  - Rate limit en login/registro/recuperación/contacto
    (`server/middleware/rateLimit.js`).
  - Mensajes genéricos en login y recuperación (anti enumeración).
  - Política de contraseña visible y validada en cliente y servidor
    (`frontend/src/utils/validadores.js`, `server/middleware/validators.js`).
  - Token en `sessionStorage` (no localStorage) con comprobación de `exp`
    (`frontend/src/stores/auth.js`, `frontend/src/utils/jwt.js`).
  - Recuperación con token hash SHA-256, 30 min y un solo uso
    (`server/models/passwordResetModel.js`).
- **Prueba**: `seguridad.txt` 1, 4, 5, 13; smoke 11, 12, 64-70.

## A09 — Fallos de logging y monitoreo

- **Riesgo**: errores invisibles, imposibles de correlacionar.
- **Mitigación**:
  - `X-Request-Id` en cada petición (`server/middleware/requestId.js`) y en el
    logger y el error handler.
  - Logger del cliente con deduplicación y límite (5/min)
    (`frontend/src/services/logger.js`) que envía a `POST /api/logs/cliente`
    (rate limit + validación estricta) y aparece en los logs de Render.
  - `app.config.errorHandler`, `window.onerror` y `unhandledrejection` capturados.
  - Nunca se registran tokens, contraseñas ni datos personales: el logger
    redacta y recorta.
- **Prueba**: `frontend/src/services/logger.spec.js`; smoke 71-73; ejemplo de log
  en `fase9-server.log`.

## Cabeceras y secretos

- Escaneo de secretos: `server/scripts/escanear-secretos.js` →
  `docs/evidencias/escaneo-secretos-repo.txt` (**0 fugas**, 227 archivos).
- `server/.env` nunca se modifica, imprime ni versiona.
