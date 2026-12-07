# Reporte final RDA 3 — Carresol con Vue 3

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
- No se hizo `push` ni `push --force` (no autorizado en la sesión).
- Despliegue manual del `dist` en Netlify vía API; `CORS_ORIGIN` de Render actualizado con el origen real.

## 6. Bloqueos y lo que queda para el estudiante

1. **Datos personales del PDF**: la portada tiene placeholders. Editarlos en
   `docs/RDA3/fuente.html` y regenerar con `cd frontend; npm.cmd run pdf`.
2. **Push**: el trabajo está en la rama local `rda3-vue` (y fusionado a `main`
   localmente). Falta `git push origin rda3-vue main` cuando lo autorice.
3. **Despliegue continuo**: el sitio de Netlify se desplegó manualmente. Para que
   cada push despliegue solo, conectar el repo en Netlify (base `frontend`) o
   seguir usando `netlify-cli deploy`.
4. **Rotar credenciales** si el documento privado de accesos se comparte o si se
   entrega el ZIP a terceros (los tokens de Netlify/Render no están en el repo ni
   en el ZIP).
5. **Lighthouse de producción** pendiente (ver arriba).
6. **Carpeta duplicada anidada** `carresol-fullstack-main.1 - copia/` dentro del
   repo: es una copia completa sin seguimiento; no se tocó. Revisarla y borrarla
   si es accidental.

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
