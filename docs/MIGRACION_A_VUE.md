# Migración del frontend a Vue 3 — Inventario de paridad (RDA 3)

> Base: frontend MVC nativo del Reto 2 (`frontend/controllers`, `frontend/models`,
> `frontend/views`, `index.html`, `config.js`, `assets/css/styles.css`).
> Regla: **nada se pierde**. Cada funcionalidad vieja debe existir en el nuevo
> frontend Vue y, cuando aplique, tener prueba automatizada.
>
> Leyenda de la columna *test*: `U` = unitaria (Vitest), `C` = componente
> (`@vue/test-utils`), `E2E` = Playwright, `M` = verificación manual documentada.

## 1. Archivos leídos y su destino

| Archivo viejo | Qué hace | Destino nuevo |
|---|---|---|
| `index.html` | Shell, header, vistas `<section>`, paneles, footer | `frontend/index.html` + `src/layouts/*` + `src/components/*` |
| `config.js` | URL de API por hostname, IVA y envío por defecto | `VITE_API_URL` + `src/stores/config.js` + `src/utils/formato.js` |
| `models/apiClient.js` | fetch centralizado, token, ApiError, reintentos GET, aviso Render, 401 | `src/services/http.js` (Axios + interceptores) + `src/stores/auth.js` |
| `models/almacenamiento.js` | Único acceso a storage, prefijo, fallback memoria, claves | `src/utils/almacenamiento.js` + `src/utils/claves.js` |
| `models/authModel.js` | login, registro, me, sesión local | `src/services/auth.service.js` + `src/stores/auth.js` |
| `models/carritoModel.js` | carrito por variante, tope=stock, dueño/versión, sync servidor | `src/stores/carrito.js` + `src/services/carrito.service.js` + `src/utils/imagenes.js` |
| `models/favoritosModel.js` | favoritos híbridos local/servidor | `src/stores/favoritos.js` + `src/services/favoritos.service.js` |
| `models/productoModel.js` | catálogo API, categorías, formato de precio/rango | `src/services/productos.service.js` + `src/stores/catalogo.js` + `src/utils/formato.js` |
| `models/adminModel.js` | todas las llamadas del panel admin | `src/services/admin.service.js` + stores de admin |
| `models/configModel.js` | IVA/envío/moneda pública con fallback | `src/stores/config.js` |
| `models/contactoModel.js` | POST contacto | `src/services/contacto.service.js` |
| `models/direccionModel.js` | CRUD direcciones | `src/services/direcciones.service.js` |
| `models/pedidoModel.js` | confirmar, mis pedidos, detalle, cancelar | `src/services/pedidos.service.js` + `src/stores/checkout.js` |
| `models/stockModel.js` | etiqueta de stock (Quedan N / Agotado) | `src/utils/stock.js` |
| `controllers/appController.js` | arranque, router hash, header, menú, contacto, sesión, expiración | `src/main.js` + `src/router/*` + `src/App.vue` + `src/composables/useSesionExpirada.js` |
| `controllers/authController.js` | login, registro, tabs, borrador email, logout | `src/views/auth/LoginView.vue`, `RegistroView.vue` + `src/stores/auth.js` |
| `controllers/catalogoController.js` | carga catálogo, filtros, paginación, caché SWR, invalidación | `src/stores/catalogo.js` + `src/views/CatalogoView.vue` |
| `controllers/carritoController.js` | carrito, favoritos, detalle, paneles, sync login/logout | `src/stores/carrito.js`, `src/stores/favoritos.js`, `src/components/carrito/CartPanel.vue`, `src/components/carrito/FavoritesPanel.vue` |
| `controllers/checkoutController.js` | checkout, dirección nueva, borrador, pedido, éxito | `src/views/CheckoutView.vue` + `src/stores/checkout.js` |
| `controllers/cuentaController.js` | cuenta, direcciones CRUD, pedidos, cancelar | `src/views/cuenta/CuentaView.vue` + `src/stores/direcciones.js` + `src/stores/pedidos.js` |
| `controllers/adminController.js` | orquesta 11 pestañas y acciones admin | `src/views/admin/**` + `src/stores/admin.js` + servicios |
| `views/adminView.js` | pinta 11 pestañas, tabla, modales de producto/categoría/material/pedido/compra/proveedor/usuario/auditoría | `src/views/admin/**` + `src/components/admin/**` |
| `views/carritoView.js` | panel carrito, totales, contadores, lista favoritos | `src/components/carrito/*` + `src/components/base/BaseBadge.vue` |
| `views/catalogoView.js` | filtros, grid, paginación 8, esqueletos, error/vacío | `src/views/CatalogoView.vue` + `src/components/catalogo/*` + `src/components/base/BasePagination.vue` |
| `views/checkoutView.js` | checkout completo y pantalla de éxito | `src/views/CheckoutView.vue` + `src/components/checkout/*` |
| `views/cuentaView.js` | pestañas cuenta, direcciones, modal dirección | `src/views/cuenta/*` + `src/components/cuenta/*` |
| `views/direccionFormView.js` | formulario de dirección reutilizable | `src/components/cuenta/AddressForm.vue` + `src/utils/validadores.js` |
| `views/loginView.js` | tabs, reglas de contraseña, marcas de error, errores backend | `src/views/auth/*` + `src/utils/validadores.js` + `src/components/base/FormField.vue` |
| `views/pedidosView.js` | mis pedidos expandibles, tablas, fichas, historial | `src/components/pedidos/PedidoCard.vue` + `src/components/pedidos/PedidoDetalle.vue` |
| `views/productoCard.js` | tarjeta reutilizable catálogo/favoritos | `src/components/catalogo/ProductCard.vue` |
| `views/productoDetalleView.js` | modal detalle, material×medida, stock, cantidad, máximo, favoritos, galería | `src/views/ProductoDetalleView.vue` + `src/components/catalogo/VariantSelector.vue` |
| `views/uiComponents.js` | toasts, avisos, modales accesibles, confirmación, spinner, esqueletos | `src/components/base/{BaseModal,ConfirmDialog,ToastHost,AlertBanner,LoadingSpinner,EmptyState,ErrorState,SkeletonGrid}.vue` + `src/composables/{useModal,useToast,useConfirm}.js` |
| `assets/css/styles.css` | tema blanco/dorado, componentes | `src/assets/styles/theme.css` + Bootstrap 5 |
| `data/productos.json` | datos de ejemplo **sin uso** (no referenciado) | `docs/legacy/frontend-reto2/data/productos.json` (referencia) |

## 2. Paridad por funcionalidad

### 2.1 Navegación, layout y sesión

| Funcionalidad del Reto 2 | Estado nuevo | Componente / ruta / store | Test |
|---|---|---|---|
| Skip-link "Saltar al contenido" | mantener | `AppSkipLink.vue` + `layouts/MainLayout.vue` | M |
| Header con logo, nav, contadores carrito/favoritos, saludo, salir, botón cuenta | mantener | `AppHeader.vue` + `useAuthStore` | C |
| Menú hamburguesa responsive con `aria-expanded`, cierre con Esc y clic fuera | mantener | `AppHeader.vue` + `useFocusTrap` | C |
| Nav admin solo visible para admin, cuenta solo con sesión | mantener | `AppHeader.vue` (`auth.isAdmin`) | C |
| Router por hash `#/vista` | **mejora**: Vue Router 4 en modo history, con SPA fallback en hosting | `router/index.js` | U |
| Alias `#/pedidos` → cuenta | mantener | redirect `/pedidos` → `/cuenta` | U |
| Vista protegida recuerda destino y vuelve tras login | mantener | `guard` + `query.redirect` | U |
| Admin exige rol admin | mantener y reforzar | `meta.requiresAuth` + `meta.roles` | U + E2E |
| Foco al `h1/h2` de la vista al navegar y scroll arriba | mantener | `router.afterEach` + `useTituloRuta` | C |
| `document.title` por vista | **mejora** | `meta.titulo` + `router.afterEach` | U |
| Sesión en `sessionStorage` (token+usuario) | mantener | `useAuthStore` + `almacenamiento` | U |
| Comprobar `exp` del JWT antes de llamar a la API | mantener | `utils/jwt.js` + `stores/auth` | U |
| Evento de sesión expirada (401) con aviso y redirección | mantener | `http.js` + `useSesionExpirada` | U |
| Revalidar sesión con `/auth/me` sin cerrar en error de red | mantener | `stores/auth.revalidar()` | U |
| Logout limpia token, carrito propio, favoritos espejo y borradores | mantener | `stores/auth.logout()` + `stores/carrito.limpiarPorCierreSesion()` | U |
| Redirigir login → catálogo si ya hay sesión | mantener | `meta.guestOnly` | U |

### 2.2 Inicio y catálogo

| Funcionalidad | Estado | Componente / ruta / store | Test |
|---|---|---|---|
| Hero con `hero.jpg`, título y CTA a catálogo | mantener | `views/InicioView.vue` + `HeroInicio.vue` | C |
| Filtros por categoría (todos, relojes, collares, pulseras, anillos, aretes) con `aria-pressed` | mantener | `CatalogoView.vue` + `FiltrosCategoria.vue` + `stores/catalogo` | C |
| Filtro de destacados | **ampliación** (§4.1 pide destacados) | `FiltrosCategoria.vue` | U |
| Buscador con debounce 300 ms | **mejora** (§5) | `BuscadorCatalogo.vue` + `useDebounce` | U |
| Grid de productos con tarjeta (imagen lazy, categoría, nombre, descripción, rango de precios, stock, variantes) | mantener | `ProductCard.vue` | C |
| Fallback de imagen con error | mantener | `ProductCard.vue` + `utils/imagenes.js` | C |
| Paginación de 8 por página con `aria-current` | mantener | `BasePagination.vue` + `stores/catalogo` | U |
| Persistir filtro y página en `sessionStorage` | mantener | `stores/catalogo` + `almacenamiento` | U |
| Esqueletos de carga | mantener | `SkeletonGrid.vue` | C |
| Estado vacío y estado error con "Reintentar" | mantener | `EmptyState.vue`, `ErrorState.vue` | C |
| Caché pública del catálogo en localStorage + stale-while-revalidate (30 s) | mantener | `stores/catalogo` (`cargar`, `recargarSiViejo`) | U |
| Evento de invalidación del catálogo desde admin/checkout | mantener | `stores/catalogo.invalidar()` | U |
| Aviso "Actualizando catálogo…" en región viva | mantener | `CatalogoView.vue` + `AlertBanner.vue` | C |

### 2.3 Detalle de producto

| Funcionalidad | Estado | Componente / ruta / store | Test |
|---|---|---|---|
| Modal accesible de detalle | mantener (mejora: ruta `/producto/:id` con deep link) | `ProductoDetalleView.vue` + `BaseModal` | C |
| Galería con miniaturas y fallback | mantener | `GaleriaProducto.vue` | C |
| Selector material × medida/talla | mantener | `VariantSelector.vue` | C |
| Stock por variante, "Quedan N"/"Agotado" | mantener | `utils/stock.js` + `StatusBadge.vue` | U |
| Cantidad con tope = stock − ya en carrito, botón máximo | mantener | `VariantSelector.vue` + `stores/carrito` | U |
| Botón agregar deshabilitado sin stock / máximo alcanzado | mantener | `VariantSelector.vue` | C |
| Alternar favorito desde detalle con `aria-pressed` | mantener | `stores/favoritos` + `BotonFavorito.vue` | U |
| Error de cantidad mostrado dentro del formulario sin cerrar modal | mantener | `VariantSelector.vue` | C |

### 2.4 Carrito y favoritos

| Funcionalidad | Estado | Componente / ruta / store | Test |
|---|---|---|---|
| Carrito por `varianteId` | mantener | `stores/carrito.js` | U |
| Tope por variante = stock real | mantener | `stores/carrito.js` | U |
| Versión de formato + descarte con aviso si es antigua | mantener | `stores/carrito.js` (`VERSION`) | U |
| Dueño del carrito (`invitado` / id de usuario) y fecha | mantener | `stores/carrito.js` | U |
| Fusión invitado→cuenta con `PUT /carrito`; otro dueño se descarta y se carga del servidor | mantener | `stores/carrito.sincronizarTrasLogin()` | U |
| Al cerrar sesión se vacía el carrito si era del usuario (nunca el del servidor) | mantener | `stores/carrito.limpiarPorCierreSesion()` | U |
| Revalidar precios/stock contra catálogo con avisos | mantener | `stores/carrito.sincronizarConCatalogo()` | U |
| Totales subtotal/IVA/total con formato | mantener | `stores/carrito` + `utils/formato.js` | U |
| Items al servidor: solo `{varianteId, cantidad}` | mantener | `stores/carrito.itemsParaServidor()` | U |
| Panel carrito accesible (foco atrapado, Esc, fondo, retorno de foco) | mantener | `CartPanel.vue` + `BaseModal` | C |
| Cambiar cantidad ±, quitar, vaciar, fecha de actualización | mantener | `CartPanel.vue` | C |
| Finalizar compra: exige sesión, guarda destino checkout, abre login | mantener | `CartPanel.vue` + `router` | E2E |
| Contadores de header en dos ubicaciones + FAB móvil | mantener | `AppHeader.vue` + `BotonCarritoFlotante.vue` | C |
| Sincronización entre pestañas vía evento `storage` | mantener | `almacenamiento` + `useAlmacenamientoReactivo` | U |
| Favoritos invitado en localStorage con dueño | mantener | `stores/favoritos.js` | U |
| Favoritos de cuenta en servidor; subir locales al entrar solo si dueño `invitado` | mantener | `stores/favoritos.ligarAServidor()` | U |
| Si el dueño era otro usuario: descartar espejo y adoptar servidor | mantener | `stores/favoritos.adoptarDelServidor()` | U |
| Panel de favoritos con quitar y ver detalle | mantener | `FavoritesPanel.vue` | C |

### 2.5 Autenticación

| Funcionalidad | Estado | Componente / ruta / store | Test |
|---|---|---|---|
| Login con validación email/contraseña y `aria-invalid` | mantener | `LoginView.vue` + `FormField.vue` | C |
| Mensajes de error **dentro del formulario** (red, 401, 422, 429) | mantener | `AlertBanner.vue` + `useForm` | C |
| Registro con nombre/email/contraseña y medidor de requisitos en vivo | mantener | `RegistroView.vue` | C |
| Mapear `detalles` 422 del backend a cada campo | mantener | `utils/errores.js` + `useForm` | U |
| Borrador del correo (nunca contraseña) en sessionStorage | mantener | `LoginView.vue` + `almacenamiento` | U |
| Aviso de éxito del registro persistente entre rutas | mantener | `stores/ui.avisoGlobal` | C |
| Redirección al destino tras login/registro | mantener | `useRedireccionTrasLogin` | U |
| Recuperar contraseña (olvidé) con explicación de limitación de correo | **nuevo** (§4.1) | `RecuperarView.vue` + `services/auth` | C |
| Restablecer con token | **nuevo** (§4.1) | `RestablecerView.vue` + `services/auth` | C |
| Páginas 403 y 404 amigables | **nuevo** (§4.1) | `NoAutorizadoView.vue`, `NoEncontradoView.vue` | U |

### 2.6 Checkout y cuenta

| Funcionalidad | Estado | Componente / ruta / store | Test |
|---|---|---|---|
| Checkout exige sesión | mantener | `meta.requiresAuth` | U + E2E |
| Aviso si carrito vacío y vuelta a catálogo | mantener | `CheckoutView.vue` | C |
| Elegir dirección existente o crear nueva | mantener | `CheckoutView.vue` + `AddressForm.vue` | E2E |
| Métodos de pago simulados (tarjeta, transferencia, depósito, contra entrega) | mantener | `MetodoPago.vue` | C |
| Facturación: consumidor final / cédula (10) / RUC (13 + razón social) | mantener | `DatosFacturacion.vue` + `validadores.js` | U |
| Notas del pedido | mantener | `CheckoutView.vue` | E2E |
| Resumen con items, subtotal, IVA, envío estimado y total estimado | mantener | `ResumenPedido.vue` | C |
| Borrador del checkout en sessionStorage y reanudación | mantener | `stores/checkout.js` | U |
| Flujo por pasos | **mejora** (§4.1) | `CheckoutView.vue` (pasos 1-3) | E2E |
| Confirmar pedido (envía solo ids/cantidades; servidor recalcula) | mantener | `services/pedidos.confirmar()` | E2E |
| Éxito con número de pedido, tabla de totales, factura y enlaces | mantener | `CheckoutExito.vue` | C |
| Invalidar catálogo y limpiar carrito/borrador tras confirmar | mantener | `stores/checkout.confirmar()` | U |
| Si falla por stock: recargar catálogo y ajustar carrito | mantener | `stores/checkout.confirmar()` | U |
| Mi cuenta con pestañas Direcciones / Mis pedidos | mantener (mejora: rutas hijas `/cuenta/direcciones`, `/cuenta/pedidos`) | `CuentaView.vue` | C |
| Direcciones: listar, crear, editar, eliminar, marcar predeterminada | mantener | `DireccionesView.vue` + `stores/direcciones.js` | E2E |
| Formulario de dirección con mismas reglas del backend | mantener | `AddressForm.vue` | U |
| Mis pedidos con detalle expandible (items, pago, envío, factura, historial) | mantener | `PedidoCard.vue` + `PedidoDetalle.vue` | C |
| Cancelar pedido propio con confirmación | mantener | `PedidosView.vue` + `ConfirmDialog` | E2E |

### 2.7 Panel de administración (11 pestañas)

Cada pestaña será una **ruta hija** con carga perezosa. Los modales de edición pasan
a componentes `BaseModal` reutilizables.

| Pestaña vieja | Funcionalidad | Ruta nueva | Componente | Test |
|---|---|---|---|---|
| Resumen | Tarjetas por tabla, ventas totales, pedidos por estado, fecha | `/admin` | `AdminResumen.vue` | C |
| Productos | Listar (incl. inactivos), crear, editar, eliminar (lógico si hay ventas), variantes, imágenes múltiples, destacado/activo | `/admin/productos` | `AdminProductos.vue`, `ProductForm.vue`, `EditorVariantes.vue`, `EditorImagenes.vue` | E2E + C |
| Categorías y materiales | Listar, crear, editar, activar/inactivar | `/admin/catalogo` | `AdminCatalogo.vue`, `CategoriaForm.vue`, `MaterialForm.vue` | E2E |
| Pedidos | Filtrar por estado, cambiar estado, confirmar pago, registrar envío, detalle con fichas | `/admin/pedidos` | `AdminPedidos.vue`, `EnvioForm.vue` | E2E |
| Usuarios | Listar, cambiar rol/activo con confirmación, regla de no dejar sin admin | `/admin/usuarios` | `AdminUsuarios.vue`, `UsuarioForm.vue` | C |
| Proveedores | Listar (incl. inactivos), crear, editar, eliminar (lógico) | `/admin/proveedores` | `AdminProveedores.vue`, `ProveedorForm.vue` | E2E |
| Compras | Listar, crear/editar borrador, items por variante, ordenar, recibir (repone stock), cancelar, detalle | `/admin/compras` | `AdminCompras.vue`, `CompraForm.vue` | E2E |
| Inventario | Stock bajo con sugerencia, kardex con filtros tipo/variante | `/admin/inventario` | `AdminInventario.vue` | C |
| Mensajes | Bandeja, filtro leído/no leído, marcar leído | `/admin/mensajes` | `AdminMensajes.vue` | C |
| Parámetros | Listar y editar valor con validación | `/admin/parametros` | `AdminParametros.vue` | C |
| Auditoría | Filtrar tabla/acción, ver datos anteriores/nuevos en modal | `/admin/auditoria` | `AdminAuditoria.vue`, `AuditoriaDetalle.vue` | C |
| Pestaña activa recordada en sessionStorage | mantener | `/admin/*` + `stores/admin` | U |

### 2.8 Contacto, avisos y accesibilidad

| Funcionalidad | Estado | Componente / ruta / store | Test |
|---|---|---|---|
| Formulario de contacto con validación nombre/email/teléfono/mensaje 10-500 | mantener | `ContactoView.vue` + `validadores.js` | U + C |
| Envío a `POST /contacto`, éxito y error sin romper el formulario | mantener | `services/contacto` | E2E |
| Toasts en región `aria-live` | mantener | `ToastHost.vue` + `stores/ui` | C |
| Avisos dentro de formularios (éxito/error) | mantener | `AlertBanner.vue` | C |
| Modal accesible: foco atrapado, Esc, clic fondo, retorno de foco, ✕ ≥44×44 con aria-label | mantener | `BaseModal.vue` + `useFocusTrap` | C |
| Confirmación con promesa (peligro/ok) | mantener | `ConfirmDialog.vue` + `useConfirm` | C |
| Spinner y esqueletos | mantener | `LoadingSpinner.vue`, `SkeletonGrid.vue` | C |
| `lang="es"`, foco visible, teclado, regiones vivas, contraste AA, `prefers-reduced-motion`, responsive 375 px, tablas con `th[scope]` | mantener | Todo el frontend + `theme.css` | M + Lighthouse |

## 3. Funcionalidades nuevas exigidas por el RDA 3 (no existían en el Reto 2)

| Requisito | Implementación prevista | Evidencia |
|---|---|---|
| Vue Router con guards (`requiresAuth`, `roles`, `guestOnly`) | `src/router/index.js` | test + E2E |
| Pinia + composables | `src/stores/**`, `src/composables/**` | cobertura |
| Axios con interceptores, ApiError, reintentos GET, cancelación, debounce | `src/services/http.js` | test |
| Logger de cliente + envío a `POST /api/logs/cliente` deduplicado | `src/services/logger.js` | test |
| Error boundary global | `src/App.vue` + `ErrorBoundary.vue` | C |
| CSP y cabeceras de seguridad en hosting | `frontend/netlify.toml` | producción |
| ESLint 9 flat config con `vue/no-v-html: error` | `frontend/eslint.config.js` | `eslint-antes/despues.txt` |
| 40+ pruebas frontend con cobertura | `frontend/src/**/*.spec.js` + `tests/` | `cobertura.txt` |
| E2E Playwright del flujo completo | `frontend/e2e/**` | `e2e-vue.txt` + capturas |
| Optimización: lazy routes, manualChunks, imágenes, fuentes | `vite.config.js` + vistas | `rendimiento-antes-despues.md` |
| Metadatos por ruta (title, description, favicon, theme-color) | `router` + `index.html` | Lighthouse |
| Recuperar/restablecer contraseña | vistas + servicios | test |
| Páginas 403 / 404 | vistas | test |
| `frontend/.env.example` con `VITE_API_URL` | archivo | repo |
| Netlify (`netlify.toml`) con SPA fallback, cabeceras y caché | archivo | despliegue |

## 4. Reglas de negocio que NO se pueden perder (checklist de revisión)

- [ ] Carrito por **variante**, tope = **stock real** de la variante (no hay tope fijo de 10).
- [ ] Precio del carrito es solo estimado: el **servidor recalcula** al confirmar.
- [ ] Carrito/favoritos con **dueño**; nunca se mezclan cuentas distintas.
- [ ] Token en **sessionStorage**; nunca en localStorage.
- [ ] Comprobar `exp` antes de pedir a la API.
- [ ] Caché del catálogo es **pública** (sin datos personales) y SWR.
- [ ] Paginación de **8** productos.
- [ ] Checkout exige login y conserva borrador si la sesión caduca.
- [ ] Tras confirmar pedido: carrito vacío, borrador borrado, catálogo invalidado.
- [ ] Tras cancelar pedido o recibir compra: stock repuesto e invalidación de catálogo.
- [ ] Mensajes de recuperación: en producción no se envía correo real; la UI lo explica.
