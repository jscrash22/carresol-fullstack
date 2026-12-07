# Decisiones técnicas RDA 3 — Carresol

> Registro de porqués para la defensa oral. Cada decisión indica contexto,
> alternativa descartada y consecuencia. Se actualiza durante todo el reto.

## 0. Fase 0 — cuestionario

No hubo respuestas nuevas del estudiante en esta sesión, así que se aplican los
valores por defecto de `instrucciones.md` §2 y se dejan anotados aquí:

| Pregunta | Respuesta aplicada |
|---|---|
| Nombre del ZIP | `RDA3_Carresol.zip` por defecto (se renombrará si el estudiante da su nombre) |
| Despliegue del frontend | **Netlify** (default) con `netlify.toml` listo |
| Token de despliegue | Hay token de Netlify en el documento privado del estudiante; se usará si el despliegue es posible, sin imprimirlo ni escribirlo en el repo |
| Nombre del sitio | `carresol` (si está ocupado, el que asigne Netlify) |
| `git push` | Autorizado y realizado: `main` y `rda3-vue` publicados (sin `--force`) |
| API real | Uso de solo lectura permitido; escrituras en backend local / esquema aislado |
| PostgreSQL | Se detecta el entorno local; si no hay, se usa el esquema aislado existente |
| Presentación | Guion de 10 min |
| Datos personales para portada | Juan Solórzano · Paola Sánchez · Docente: Damian Nicolalde |

> Regla aplicada: §0.1 de `instrucciones.md` — preguntar solo si falta un dato
> imprescindible; en caso contrario decidir con criterio y documentarlo.

## 1. Arquitectura del frontend

1. **Vue 3 + Vite, JavaScript con ES modules** (no TypeScript).
   - *Por qué*: el reto exige Vue 3; JavaScript mantiene consistencia con el
     backend ES Modules y evita fricción en la defensa.
2. **Composition API con `<script setup>`**.
   - *Por qué*: menos ceremonia, mejor reutilización mediante composables y
     tipado implícito en templates.
3. **Vue Router 4 en modo history**.
   - *Por qué*: URLs limpias y deep links (`/admin/productos`); requiere SPA
     fallback en Netlify (`/* → /index.html 200`), configurado en `netlify.toml`.
   - *Alternativa descartada*: hash routing del Reto 2; no es moderno y penaliza SEO.
4. **Pinia como estado global** con un store por dominio.
   - *Por qué*: el reto lo asigna; stores pequeños y testeables. La lógica
     reutilizable no estatal vive en composables.
5. **Capas estrictas**: componentes → stores → servicios → `http.js` (Axios).
   - *Regla*: un componente nunca llama a Axios; un servicio nunca toca un store.
6. **Axios con instancia única**.
   - *Por qué*: interceptores centralizados para token, normalización de errores,
     401 y reintentos GET durante el arranque en frío de Render.
7. **Bootstrap 5 + tema Carresol** (`theme.css` sobre variables CSS).
   - *Por qué*: el reto exige Bootstrap; se personaliza para que no se vea por defecto
     (blanco/dorado, Playfair Display + Poppins, radios y sombras propias).
8. **Vitest + @vue/test-utils + jsdom**.
   - *Por qué*: equivalente directo de Jest en Vite; comparte transformación y
     aliases con el build. Se documenta la equivalencia en el PDF.
9. **ESLint 9 flat config** con `eslint-plugin-vue` y `vue/no-v-html: error`.
10. **Estructura**:
    ```
    frontend/src/
      assets/ components/{base,catalogo,carrito,checkout,cuenta,admin,pedidos}
      composables/ layouts/ router/ services/ stores/ utils/ views/
    ```
11. **Rutas del carrito y favoritos**: se conservan como **paneles laterales
    accesibles** (paridad con el Reto 2), permitido por §4.1 ("/carrito (o panel
    lateral)"). No se duplican como páginas.

## 2. Seguridad

1. **Token JWT en `sessionStorage`**, no en `localStorage`.
   - *Por qué*: se borra al cerrar la pestaña y no queda persistido.
   - *Riesgo aceptado y documentado*: ante XSS un token en sessionStorage es
     robable. Mitigación: Vue escapa por defecto, `v-html` prohibido por ESLint,
     CSP estricta en Netlify y validación de URLs (`javascript:` bloqueado).
   - *Alternativa considerada*: cookie `httpOnly`; requeriría cambiar el contrato
     del backend (hoy devuelve el token en el cuerpo) y CSRF; fuera del alcance.
2. **Sin secretos en el cliente**: solo `VITE_API_URL` (pública por diseño).
3. **Validación en cliente = UX; la autoridad es el servidor.**
4. **Sin `v-html`**: todo texto de API/usuarios se interpola (Vue escapa).
5. **CSP y cabeceras** en `netlify.toml`, ajustadas a lo que la app carga de verdad.
6. **Guardas de ruta son UX, no seguridad**: el backend autoriza cada endpoint.

## 3. Backend

- Se mantiene el contrato. Los cambios permitidos (§8) se documentarán aquí con
  su justificación y evidencia: CORS del frontend desplegado, `POST /api/logs/cliente`,
  `X-Request-Id`, logging de errores con requestId y hardening mínimo.
- El smoke test debe seguir en **81+ PASS**; no se usa `db:reset` sobre datos reales.

### 3.1 Cambios aplicados en la Fase 9 (todos aditivos y probados)

| Cambio | Archivo | Por qué | Evidencia |
|---|---|---|---|
| `POST /api/logs/cliente` (público con rate limit) | `server/routes/logs.js`, `server/controllers/logsController.js` | El reto exige logging de errores del cliente; se escribe en los logs de Render sin tocar la BD | `seguridad.txt`, smoke 71-72 |
| Validación estricta y saneado del log | `server/middleware/validators.js` | Evita log injection (`\r\n`), payloads enormes y datos innecesarios | `tests/` + smoke |
| `X-Request-Id` por petición | `server/middleware/requestId.js`, `server/app.js` | Correlaciona el error del navegador con la línea exacta del servidor | smoke 73 |
| Error handler con requestId, método, ruta y status | `server/middleware/errorHandler.js` | Diagnóstico real sin exponer detalles al cliente | `tests/errorHandler.spec.js` |
| `Cache-Control: no-store` en respuestas autenticadas | `server/middleware/cacheControl.js` | Evita que un proxy/navegador cachee datos del usuario | `seguridad.txt` (12) |
| Helmet explícito (sin CSP de API, CORP cross-origin, referrer, frame DENY) | `server/app.js` | La API solo devuelve JSON; el CSP de la app va en Netlify | `seguridad.txt` (11) |
| CORS por defecto con `localhost:5173` (Vite) además de 5500 | `server/app.js` | El nuevo frontend corre en otro puerto; nunca se usa `*` | `seguridad.txt` (6-7) |
| `RATE_LOGS_MAX` en `.env.example` | `server/.env.example` | Límite configurable del nuevo endpoint | repo |
| `calcularTotales` extraído a utilidad pura | `server/utils/calcularTotales.js`, `server/models/pedidoModel.js` | Poder probar la regla de negocio sin BD; el cálculo es idéntico | `tests/calcularTotales.spec.js`, smoke 21c |
| Smoke ampliado a 84 comprobaciones | `server/scripts/smoke-test.js` | 81 previas + logs válido/inválido + X-Request-Id | `fase9-smoke.txt` |

> CORS del frontend desplegado: el origen real de Netlify se añade en Render
> (`CORS_ORIGIN`) al desplegar; `server/.env.example` solo lleva ejemplos falsos.
> `server/.env` NO se modifica.

### 3.2 Scripts de pruebas

- `npm test` (server) = smoke E2E (se conserva para no romper la documentación).
- `npm run test:unit` = Vitest del backend (35 pruebas).
- `npm run coverage:unit` = cobertura.
- `npm run lint` = ESLint 9 flat config.

## 4. Dependencias y `npm audit`

- **Frontend**: 5 vulnerabilidades moderadas en dependencias de DESARROLLO
  transitivas de `@vue/test-utils` (`glob`, `minimatch`, `editorconfig`). No viajan
  al bundle de producción y el "fix" degradaría `@vue/test-utils` a una versión
  incompatible: se acepta y se documenta. Evidencia: `npm-audit-frontend.txt`.
- **Backend**: 4 vulnerabilidades altas en el CLI de Prisma (`@prisma/config` →
  `deepmerge-ts`, `effect`), herramienta de migraciones/seed, no del runtime de la
  API. El fix exige Prisma 7 (cambio mayor): se pospone y se documenta.
  Evidencia: `npm-audit-backend.txt`.

## 5. Pruebas y calidad

1. Un test debe probar comportamiento real (entradas/salidas), no cobertura vacía.
2. Meta: ≥ 40 pruebas frontend y ≥ 15 backend.
3. ESLint debe quedar en **0 errores y 0 advertencias** o justificar excepciones.
4. Toda evidencia se guarda en `docs/evidencias/rda3/` con la salida real.

## 6. Git y proceso

1. Rama de trabajo `rda3-vue`; tag `antes-rda3`; `main` intacta hasta el final.
2. Commits en español, convencionales y pequeños: uno por unidad lógica.
3. Sin `push` ni `push --force` sin autorización del estudiante.
4. No se commitean `server/.env`, `accesos.md`, `instrucciones.md` ni artefactos.

## 7. Despliegue del frontend

1. **Despliegue con GitHub Actions + `netlify-cli`**
   (`.github/workflows/deploy-frontend.yml`).
   - *Por qué*: enlazar el repositorio desde Netlify exige autorizar su aplicación
     en GitHub desde la interfaz (un clic manual que no se puede automatizar); con
     el workflow cada push a `main` compila y publica el frontend usando el secreto
     `NETLIFY_AUTH_TOKEN`.
   - *Alternativa descartada*: enlace nativo del repositorio en Netlify (Link
     repository), que además despliega cualquier push sin depender del token.
   - *Consecuencia*: si se enlaza el repositorio en Netlify, el workflow se borra.
