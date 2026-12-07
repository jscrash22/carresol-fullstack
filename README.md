# 💎 Carresol — Joyería de lujo · RDA 3

Tienda full stack de joyería: **frontend reconstruido desde cero con Vue 3** y el
**backend Express + Prisma + PostgreSQL/Supabase** del reto anterior mantenido (contrato
solo ampliado). Incluye seguridad OWASP, pruebas unitarias y E2E, análisis estático,
optimización, logging, documentación y despliegue en la nube.

Todo el código, comentarios y textos de UI están **en español**.

**Autores:** Juan Solórzano y Paola Sánchez · **Docente:** Damian Nicolalde ·
**Materia:** Desarrollo de Plataformas.

[![CI](https://github.com/jscrash22/carresol-fullstack/actions/workflows/ci.yml/badge.svg)](https://github.com/jscrash22/carresol-fullstack/actions/workflows/ci.yml)

---

## 🌐 URLs

| Pieza | URL |
|---|---|
| Frontend Vue (Netlify) | **https://carresol.netlify.app** |
| API (Render) | https://carresol-api.onrender.com |
| Health check | https://carresol-api.onrender.com/api/health |
| Repositorio | https://github.com/jscrash22/carresol-fullstack |

> Render free duerme la API tras ~15 min: la primera petición puede tardar ~1 min.
> El frontend reintenta los GET y muestra "El servidor está despertando…".

---

## 🧱 Stack

| Capa | Tecnología |
|---|---|
| Frontend | **Vue 3** (Composition API, `<script setup>`) + **Vite** + **Vue Router 4** + **Pinia** + **Axios** + **Bootstrap 5** (tema Carresol propio) |
| Backend | Node.js + Express 5 (ES Modules) + Prisma 6 + PostgreSQL (Supabase en producción) |
| Auth | JWT HS256 con expiración, roles `admin`/`user`, bcrypt |
| Pruebas front | **Vitest** + @vue/test-utils + jsdom · **Playwright** E2E |
| Pruebas back | **Vitest** (validadores, auth, errorHandler, respuestas, totales) + smoke E2E propio |
| Calidad | **ESLint 9 flat config** (front y back) · `npm audit` · escaneo de secretos |
| Despliegue | Frontend **Netlify** (despliegue continuo con `.github/workflows/deploy-frontend.yml`) · Backend **Render** · BD **Supabase** · CI GitHub Actions |

---

## 🏛️ Arquitectura del frontend

```
componentes (solo pintan) → stores Pinia (orquestan) → servicios (hablan con la API)
                                                        → http.js (Axios + interceptores) → API
```

```
frontend/
├── public/assets/img/**        # 25 imágenes + hero (mismas rutas del seed)
├── src/
│   ├── assets/styles/          # tema Carresol (blanco/dorado, Playfair + Poppins)
│   ├── components/            # base, catálogo, carrito, checkout, cuenta, pedidos, admin
│   ├── composables/           # useDebounce, useAsync, useConfirm, useSesionExpirada…
│   ├── layouts/               # MainLayout, AdminLayout
│   ├── router/                # rutas + guards (requiresAuth, roles, guestOnly)
│   ├── services/              # http.js (Axios), logger.js y *.service.js por dominio
│   ├── stores/                # auth, config, catálogo, carrito, favoritos, checkout…
│   ├── utils/                 # almacenamiento, jwt, validadores, formato, imágenes…
│   └── views/                 # inicio, catálogo, detalle, contacto, auth, checkout,
│                              # cuenta y las 11 rutas hijas de /admin
├── e2e/                       # Playwright (flujo de compra, CRUD admin, producción)
├── tests/setup.js · vite.config.js · eslint.config.js · netlify.toml · .env.example
└── package.json
```

El **backend** conserva su estructura del Reto 2 (`server/routes`, `controllers`, `models`,
`middleware`, `prisma/`) y se le añadieron `POST /api/logs/cliente`, `X-Request-Id`,
`Cache-Control` en respuestas autenticadas y utilidades probadas.

Detalle completo: [`docs/ARQUITECTURA_FRONTEND.md`](docs/ARQUITECTURA_FRONTEND.md).

---

## 🚀 Puesta en marcha (Windows/PowerShell)

### Requisitos

- Node.js 20+ (`node -v`; el backend usa 24 en Render).
- PostgreSQL 16 (Docker, local o Supabase).

### 1. Backend

```powershell
cd server
Copy-Item .env.example .env      # completa DATABASE_URL, JWT_SECRET, CORS_ORIGIN…
npm.cmd install
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd start                   # http://localhost:3000
```

### 2. Frontend

```powershell
cd frontend
Copy-Item .env.example .env      # VITE_API_URL=http://localhost:3000/api
npm.cmd install
npm.cmd run dev                 # http://localhost:5173
```

### Variables de entorno

| Archivo | Variables | Nota |
|---|---|---|
| `server/.env` | `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `RATE_*`, seed… | Solo en el equipo; nunca se versiona. |
| `frontend/.env` | `VITE_API_URL` | Pública (se incrusta en el bundle): nunca un secreto. |

---

## 🧪 Scripts

```powershell
# Frontend
cd frontend
npm.cmd run dev        # servidor de desarrollo
npm.cmd run build      # build de producción
npm.cmd run lint       # ESLint (0 errores / 0 advertencias)
npm.cmd test           # Vitest (142 pruebas)
npm.cmd run coverage   # cobertura
npx.cmd playwright test  # E2E (requiere backend en :3000)

# Backend
cd server
npm.cmd start          # API
npm.cmd test           # smoke E2E (84 PASS)
npm.cmd run test:unit  # Vitest (35 pruebas)
npm.cmd run coverage:unit
npm.cmd run lint
```

---

## 🔐 Seguridad (resumen)

- JWT con expiración + roles en el servidor; el rol nunca viene del body.
- CORS con lista blanca exacta (nunca `*`), Helmet y límite de body.
- Validación y saneado en servidor (`express-validator` + `escape()`) y en cliente (UX).
- Anti-IDOR en pedidos y direcciones; errores sin stacktrace; rate limit en rutas sensibles.
- Token del cliente en `sessionStorage`, `v-html` prohibido por ESLint, CSP en Netlify.
- Logging con `X-Request-Id` y `POST /api/logs/cliente` (rate limit, sin datos personales).
- `npm audit` y escaneo de secretos ejecutados (ver evidencias).

Análisis OWASP completo: [`docs/SEGURIDAD_RDA3.md`](docs/SEGURIDAD_RDA3.md).

---

## ✅ Matriz RDA 3 → evidencia

| Requisito | Evidencia |
|---|---|
| Frontend exclusivamente Vue 3, sin MVC antiguo activo | `frontend/` (Vue) · `docs/legacy/frontend-reto2/` (archivado) |
| Arquitectura por componentes | `frontend/src/components/**` |
| Rutas protegidas (auth + rol) | `frontend/src/router/index.js` + `guards.spec.js` + E2E |
| CRUD completo conectado al backend | Admin productos/direcciones/etc. · E2E test 3 |
| Estado con Pinia + composables | `frontend/src/stores/**`, `composables/**` |
| Errores claros (red, 401, 403, 404, 409, 422, 429, 5xx) | `services/http.js`, `ApiError`, `AlertBanner` |
| Diseño con Bootstrap + tema Carresol accesible | `theme.css`, `docs/evidencias/rda3/lighthouse-*.report.json` |
| JWT, roles, CORS, validación, errores backend | `server/middleware/**`, `server/app.js` |
| ≥ 3 riesgos OWASP con evidencia | `docs/SEGURIDAD_RDA3.md` + `seguridad.txt` |
| Axios + formularios conectados + CRUD probado E2E | `frontend/e2e/` + `e2e-vue.txt` |
| Vitest con pruebas y cobertura · ESLint 0 errores | `cobertura.txt`, `cobertura-backend.txt`, `eslint-*.txt` |
| Depuración con herramientas del navegador | `docs/DEPURACION_RDA3.md` + traces de Playwright |
| Optimización medida y refactor | `rendimiento-antes-despues.md` |
| Despliegue con variables de entorno + logging + pruebas en producción | https://carresol.netlify.app · `produccion.txt` · `produccion-e2e.txt` |
| PDF completo | `docs/RDA3/RDA3_Carresol_Solorzano_Sanchez.pdf` |
| Commits claros y progresivos | `git log --oneline rda3-vue` |
| Guion de defensa y manual de usuario | `docs/GUION_DEFENSA.md`, `docs/MANUAL_USUARIO.md` |
| Smoke backend 81+ PASS sin regresiones | 84 PASS (`fase9-smoke.txt`) |

---

## 🔌 Endpoints principales

| Método y ruta | Rol | Descripción |
|---|---|---|
| `POST /api/auth/login` · `register` · `forgot-password` · `reset-password` | público | Autenticación y recuperación |
| `GET /api/auth/me` | autenticado | Sesión actual |
| `GET /api/productos[/:id]` | público | Catálogo y detalle |
| `POST/PUT/DELETE /api/productos/:id` | admin | CRUD de productos |
| `GET/PUT/POST/DELETE /api/carrito` | autenticado | Carrito del servidor |
| `GET/POST/DELETE /api/favoritos` | autenticado | Favoritos de la cuenta |
| `GET/POST/PUT/DELETE /api/direcciones` | autenticado | Direcciones propias |
| `POST /api/pedidos` · `GET /api/pedidos/mis-pedidos` | autenticado | Checkout e historial |
| `PATCH /api/pedidos/:id/estado` | dueño/admin | Cancelar / gestionar |
| `PATCH /api/pedidos/:id/pago` · `/envio` | admin | Pago y envío |
| `GET/POST /api/contacto` · `PATCH /api/contacto/:id/leido` | público/admin | Contacto y bandeja |
| `GET/POST/PUT /api/admin/{usuarios,pedidos,resumen,categorias,materiales,auditoria,parametros}` | admin | Panel |
| `GET/POST/PUT/DELETE /api/proveedores` · `compras` · `inventario` | admin | Compras e inventario |
| `POST /api/logs/cliente` | público (rate limit) | Logs de errores del navegador |
| `GET /api/config-publica` · `/api/health` | público | IVA/envío/moneda y salud |

---

## 📚 Documentación

- [`docs/MIGRACION_A_VUE.md`](docs/MIGRACION_A_VUE.md) · [`docs/ARQUITECTURA_FRONTEND.md`](docs/ARQUITECTURA_FRONTEND.md)
- [`docs/DECISIONES_RDA3.md`](docs/DECISIONES_RDA3.md) · [`docs/BLOQUEOS_RDA3.md`](docs/BLOQUEOS_RDA3.md)
- [`docs/SEGURIDAD_RDA3.md`](docs/SEGURIDAD_RDA3.md) · [`docs/DEPURACION_RDA3.md`](docs/DEPURACION_RDA3.md)
- [`docs/DESPLIEGUE_FRONTEND.md`](docs/DESPLIEGUE_FRONTEND.md) · [`docs/MANUAL_USUARIO.md`](docs/MANUAL_USUARIO.md)
- [`docs/GUION_DEFENSA.md`](docs/GUION_DEFENSA.md) · [`docs/REFLEXION_FINAL.md`](docs/REFLEXION_FINAL.md)
- [`docs/REPORTE_FINAL_RDA3.md`](docs/REPORTE_FINAL_RDA3.md) · [`docs/RDA3/`](docs/RDA3/)

---

## 👤 Autores

Proyecto académico de **Desarrollo de Plataformas** (RDA 3) de **Juan Solórzano** y
**Paola Sánchez** · Docente: **Damian Nicolalde**.

> Tienda de demostración académica: pedidos y pagos simulados; no se envía ningún
> producto. Evita ingresar datos personales sensibles reales.
