# Reporte final RDA 3 — Carresol con Vue 3

> Autores: **Juan Solórzano** y **Paola Sánchez** · Docente: **Damian Nicolalde** ·
> Materia: Desarrollo de Plataformas.
>
> Documento honesto de cierre. Cada cifra fue ejecutada en este repositorio;
> la evidencia cruda vive en `docs/evidencias/rda3/`.

## 1. Resumen por fase

| Fase | Estado | Entregable |
|---|---|---|
| 1. Inspección, tag y línea base | ✅ | `antes-rda3`, rama `rda3-vue`, smoke 81 PASS, `MIGRACION_A_VUE.md` |
| 2. Scaffold Vue + tema | ✅ | Vite + Router + Pinia + Vitest + ESLint + Bootstrap, tema Carresol |
| 3. Capa HTTP | ✅ | Axios con interceptores, `almacenamiento`, logger, servicios |
| 4. Stores + guards | ✅ | 9 stores Pinia, router con `requiresAuth`/`roles`/`guestOnly` |
| 5. Vistas públicas | ✅ | Inicio, catálogo, detalle, carrito, favoritos, contacto |
| 6. Autenticación | ✅ | Login, registro, recuperar, restablecer, 403/404 |
| 7. Checkout y cuenta | ✅ | Checkout por pasos, direcciones CRUD, mis pedidos |
| 8. Panel admin | ✅ | 11 rutas hijas, CRUD de productos con variantes e imágenes |
| 9. Seguridad | ✅ | OWASP doc, CSP, logs de cliente, Request-Id, hardening, pruebas |
| 10. Pruebas | ✅ | 142 Vitest front, 35 back, 6 E2E, ESLint 0/0, cobertura |
| 11. Optimización | ✅ (con nota) | Lazy routes, chunks, imágenes, Lighthouse antes/después documentado |
| 12. Despliegue | ✅ | https://carresol.netlify.app + CORS en Render + CI + retiro de Pages |
| 13. Documentación | ✅ | README, arquitectura, manual, guion, reflexión y PDF |
| 14. Verificación final | ✅ | Escaneo de secretos 0 fugas, ZIP preparado, este reporte |

## 2. URLs

- Repositorio: https://github.com/jscrash22/carresol-fullstack
- Frontend desplegado: **https://carresol.netlify.app**
- API: https://carresol-api.onrender.com · Health: `/api/health`

## 3. Cómo correr todo (PowerShell)

```powershell
# Backend
cd server
Copy-Item .env.example .env   # solo la primera vez; completar valores reales
npm.cmd install
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd start                 # http://localhost:3000

# En otra terminal: frontend
cd frontend
Copy-Item .env.example .env   # VITE_API_URL=http://localhost:3000/api
npm.cmd install
npm.cmd run dev               # http://localhost:5173
```

Calidad:

```powershell
cd frontend; npm.cmd run lint; npm.cmd test; npm.cmd run coverage; npm.cmd run build
cd ..\server; npm.cmd run lint; npm.cmd run test:unit; npm.cmd test   # smoke E2E (API arriba)
cd ..\frontend; npx.cmd playwright test                              # E2E (API arriba)
```

## 4. Resultados reales

| Métrica | Resultado | Evidencia |
|---|---|---|
| Smoke backend | **84 PASS / 0 FAIL** (81 previas + logs de cliente + Request-Id) | `fase9-smoke.txt` |
| Vitest frontend | **142 pruebas / 29 archivos** | `fase14-test-frontend.txt` |
| Vitest backend | **35 pruebas / 7 archivos** | `fase14-test-backend.txt` |
| E2E Playwright | **6/6** (catálogo, 403, CRUD admin, compra, sesión, observabilidad) | `e2e-vue.txt` |
| ESLint frontend | **0 errores / 0 advertencias** | `fase14-lint-frontend.txt` |
| ESLint backend | **0 errores / 0 advertencias** | `fase14-lint-backend.txt` |
| Cobertura frontend | 43,7 % global (94 % en utils; stores y servicios prioritarios cubiertos) | `cobertura.txt` |
| Cobertura backend | 64,1 % del alcance medido | `cobertura-backend.txt` |
| Seguridad | **14 PASS / 0 FAIL** | `seguridad.txt` |
| Escaneo de secretos | **0 fugas** en 281 archivos versionados | `fase14-escaneo-secretos.txt` |
| Build | JS inicial ≈ 74,5 kB gzip (< 200 kB objetivo) | `build-produccion*.txt` |
| Lighthouse móvil | 100 accesibilidad / 100 buenas prácticas / 100 SEO; rendimiento no alcanzó 85 en esta VM | `lighthouse-*.report.json` |

**Sobre Lighthouse:** el TBT medida en este equipo virtual es anómalo (CPU
extremadamente lenta); se documentó el motivo, las métricas y la comparación en
`rendimiento-antes-despues.md`. Queda pendiente medirlo en la URL pública con
hardware normal.

## 5. Decisiones tomadas (resumen)

Todas están en `docs/DECISIONES_RDA3.md`. Las más relevantes:

- Vue 3 + Vite en JavaScript, Vue Router 4 en history mode, Pinia, Axios, Bootstrap 5 con tema propio, Vitest y ESLint flat.
- Token en `sessionStorage` (riesgo XSS aceptado y documentado; `v-html` prohibido y CSP estricta).
- Carrito y favoritos por variante/dueño conservando las reglas del Reto 2.
- El backend solo se amplió: `POST /api/logs/cliente`, `X-Request-Id`, `Cache-Control` autenticado, CORS y utilidades probadas. El contrato no se rompió.
- El `push` se hizo (sin `--force`) y el frontend se despliega con
  `.github/workflows/deploy-frontend.yml` en cada push a `main` (token como secreto
  `NETLIFY_AUTH_TOKEN`); `CORS_ORIGIN` de Render actualizado con el origen real.

## 6. Qué queda pendiente a mano para Juan y Paola

1. **Capturas de los paneles**: tomar capturas de Netlify (deploy exitoso y variables
   con valores ocultos), Render (servicio y variables ocultas) y GitHub Actions en
   verde, y añadirlas al PDF (sección 6); requieren iniciar sesión en sus cuentas.
2. **Opcional**: enlazar el repositorio en Netlify (Link repository) y borrar
   `.github/workflows/deploy-frontend.yml`.
3. **Móvil real**: abrir el sitio en su teléfono y confirmar que el menú ☰ carga
   cerrado; medir Lighthouse móvil en su propio Chrome sobre
   https://carresol.netlify.app si el resultado de esta máquina fue anómalo.
4. **Rotar los tokens** (Netlify, Render, GitHub, Supabase) y actualizar el secreto
   `NETLIFY_AUTH_TOKEN` en GitHub y las variables de Render. Cambiar `JWT_SECRET`
   cierra las sesiones activas.
5. **Aportes personales**: cada uno escribe su aporte real en
   `docs/REFLEXION_FINAL.md` y ensayan el guion de `docs/GUION_DEFENSA.md` (abrir
   `/api/health` un minuto antes de la demo por el arranque en frío de Render).

## 7. Preguntas que el docente probablemente hará y dónde está la respuesta

| Pregunta | Dónde está |
|---|---|
| ¿Por qué Vue y no otro framework? | `docs/ARQUITECTURA_FRONTEND.md` §2 y PDF §2 |
| ¿Cómo proteges las rutas? | `frontend/src/router/index.js` + `guards.spec.js` |
| ¿Dónde está la seguridad real? | `server/middleware/auth.js`, `errorHandler.js`, `docs/SEGURIDAD_RDA3.md` |
| ¿Cómo evitás XSS? | `frontend/eslint.config.js` (`vue/no-v-html`), `utils/imagenes.js`, CSP en `netlify.toml` |
| ¿Qué probaste? | `docs/evidencias/rda3/` (unitarias, E2E, smoke, seguridad) |
| ¿Cómo calculás totales? | `server/utils/calcularTotales.js` + `pedidoModel.js` (servidor recalcula) |
| ¿Cómo funciona el arranque en frío? | `frontend/src/services/http.js` (reintentos GET) |
| ¿Qué cambió en el backend? | `docs/DECISIONES_RDA3.md` §3 |
| ¿Dónde está desplegado? | https://carresol.netlify.app (Frontend) y Render (API) |
