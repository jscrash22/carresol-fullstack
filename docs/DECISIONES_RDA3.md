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
| `git push` | **No** autorizado: todo queda commiteado en `rda3-vue` |
| API real | Uso de solo lectura permitido; escrituras en backend local / esquema aislado |
| PostgreSQL | Se detecta el entorno local; si no hay, se usa el esquema aislado existente |
| Presentación | Guion de 10 min |
| Datos personales para portada | Placeholders `[COMPLETAR]` |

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

## 4. Pruebas y calidad

1. Un test debe probar comportamiento real (entradas/salidas), no cobertura vacía.
2. Meta: ≥ 40 pruebas frontend y ≥ 15 backend.
3. ESLint debe quedar en **0 errores y 0 advertencias** o justificar excepciones.
4. Toda evidencia se guarda en `docs/evidencias/rda3/` con la salida real.

## 5. Git y proceso

1. Rama de trabajo `rda3-vue`; tag `antes-rda3`; `main` intacta hasta el final.
2. Commits en español, convencionales y pequeños: uno por unidad lógica.
3. Sin `push` ni `push --force` sin autorización del estudiante.
4. No se commitean `server/.env`, `accesos.md`, `instrucciones.md` ni artefactos.
