# Depuración con herramientas del navegador y casos reales (RDA 3)

Sin interfaz gráfica se usaron los equivalentes de línea de comandos:
**Playwright (traces, snapshots de accesibilidad, capturas)**, **Vitest**,
**ESLint** y la salida de build de Vite. En un equipo con pantalla se abrirían las
pestañas Red / Consola / Application / Performance como se describe abajo.

## 1. Evidencia de Red, Consola y Application

- **Red**: la prueba `frontend/e2e/observabilidad.spec.js` registra cada respuesta
  de `/api/` (método, ruta y código HTTP) y se guarda en
  `docs/evidencias/rda3/e2e-vue.txt`. El detalle del CRUD está en los traces de
  los tests 3 y 4 (`test-results/**/trace.zip`, reproducibles con
  `npx playwright show-trace`). Las cabeceras `Authorization: Bearer …` las añade
  el interceptor de `frontend/src/services/http.js`.
- **Consola**: el mismo test falla si aparece un error de consola o una excepción
  no capturada (`page.on('console')` + `page.on('pageerror')`). Resultado: limpia.
- **Application**: el test imprime solo las CLAVES del almacenamiento:
  `sessionStorage` → `carresol_token`, `carresol_usuario` y estado de pantalla;
  `localStorage` → carrito/favoritos de invitado y caché pública del catálogo.
  Se comprueba que no hay token en localStorage ni contraseñas en ningún lado.
- **Performance/Lighthouse**: ver `rendimiento-antes-despues.md` (Fase 11).

## 2. Casos reales de depuración

### Caso 1 — Vite 8 no acepta `manualChunks` como objeto

- **Síntoma**: `npm run build` fallaba con
  `TypeError: manualChunks is not a function`.
- **Diagnóstico**: Vite 8 usa Rolldown y su API de chunks exige una función.
- **Arreglo**: se reescribió como función que separa `vue`, `http` y `bootstrap`
  (`frontend/vite.config.js`). Verificado con `npm run build`.

### Caso 2 — El modal no atrapaba el foco si se montaba ya abierto

- **Síntoma**: `BaseModal.spec.js` fallaba: Esc no emitía `cerrar`.
- **Diagnóstico**: el `watch` del prop `abierto` no tenía `immediate`, así que si
  el componente nacía con `abierto: true` nunca registraba el listener.
- **Arreglo**: `watch(..., { immediate: true })` en
  `frontend/src/components/base/BaseModal.vue`.

### Caso 3 — El respaldo en memoria no se usaba al leer

- **Síntoma**: un test de `almacenamiento` fallaba: tras escribir con el storage
  roto, `get` devolvía `null`.
- **Diagnóstico**: la escritura caía a memoria, pero la lectura seguía intentando
  el storage roto y devolvía el valor por defecto.
- **Arreglo**: cualquier fallo degrada la instancia a memoria para el resto de la
  sesión (`frontend/src/utils/almacenamiento.js`).

### Caso 4 — Imágenes 404 en rutas anidadas (/admin/productos)

- **Síntoma**: el trace del E2E mostraba "Sin imagen" en la tabla admin para un
  producto con `imagen = assets/img/...`.
- **Diagnóstico**: con history routing, `assets/img/...` es relativo a
  `/admin/`, resolviendo a `/admin/assets/...` (404). Con el hash routing del
  Reto 2 siempre resolvía desde la raíz.
- **Arreglo**: `resolverUrlImagen()` normaliza las rutas `assets/` a la raíz del
  sitio (`BASE_URL`) y se usa en tarjetas, galería, carrito y editor de imágenes
  (`frontend/src/utils/imagenes.js`).

### Caso 5 — Al editar un producto se perdía el texto alternativo

- **Síntoma**: el E2E mostró el error "Toda imagen necesita texto alternativo" al
  guardar una edición.
- **Diagnóstico**: la API serializa las imágenes con la clave `alt`
  (`server/models/productoModel.js`), pero el editor leía solo `altText`.
- **Arreglo**: el editor y `altImagenPrincipal()` aceptan `altText ?? alt`.

### Caso 6 — Localizador E2E que no coincidía con el nombre accesible

- **Síntoma**: `locator.isEnabled()` agotaba el tiempo en el flujo de compra.
- **Diagnóstico**: el botón de alta tiene un `aria-label` dinámico
  ("Agregar Oro 18k 7 al carrito"), no el texto visible "Agregar al carrito".
- **Arreglo**: el test usa el selector estructural
  `.selector-variante button[type="submit"]` y espera primero a la vista.

### Caso 7 — Falso timeout de cobertura

- **Síntoma**: al instrumentar cobertura, un test rápido de `PedidoCard` fallaba
  por timeout de 5 s.
- **Diagnóstico**: crear jsdom en este equipo (Windows + OneDrive) tarda varios
  segundos por archivo.
- **Arreglo**: `testTimeout: 20000` en `frontend/vite.config.js`; no era un fallo
  de la aplicación.

### Caso 8 — El menú móvil aparecía desplegado al cargar (colisión con Bootstrap)

- **Síntoma**: en el sitio desplegado, a 375 px el menú ☰ aparecía ya abierto
  (137 px de alto) aunque el botón tenía `aria-expanded="false"`; en local no se
  reproducía.
- **Diagnóstico**: el encabezado usaba la clase `.nav`, que también define
  Bootstrap (`.nav { display: flex }`). En el build de producción Bootstrap se
  carga después del tema (`index-*.css` → `bootstrap-*.css`), así que su
  `display:flex` anulaba el `display:none` del `@media (max-width: 768px)`. En
  desarrollo Vite inyecta el CSS en otro orden y el bug quedaba oculto. Además el
  breakpoint (768 px) no coincidía con `lg` (992 px) y los objetivos táctiles
  medían menos de 44 px.
- **Arreglo**: la clase propia pasó a `.nav-principal` (sin colisión), el bloque
  responsive cubre hasta 991 px, el panel abierto limita a `max-height: 80vh` con
  scroll, y los enlaces y el botón ☰ miden al menos 44×44 px. Verificado en el
  build de producción local (`vite preview`) a 375, 360 y 820 px: menú cerrado al
  cargar, sin scroll horizontal y apertura/cierre correctos
  (`docs/evidencias/rda3/movil.txt`).
- **Pruebas**: `frontend/src/layouts/MainLayout.spec.js` (cerrado al cargar,
  abre/cierra, cierra al navegar, con Escape y al tocar fuera) y el test E2E móvil
  `7` de `frontend/e2e/carresol.spec.js`.
