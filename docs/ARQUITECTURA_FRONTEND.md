# Arquitectura del frontend Vue (RDA 3)

## 1. Árbol de carpetas

```
frontend/
├── public/
│   ├── assets/img/{anillos,aretes,collares,pulseras,relojes,fondo}/  # 25 + hero
│   ├── favicon.svg · robots.txt
├── src/
│   ├── main.js                 # createApp + Pinia + Router + logger global
│   ├── arranque.js             # restaura carrito/favoritos/catálogo y revalida sesión
│   ├── App.vue                 # RouterView + avisos/toasts/confirmación globales
│   ├── assets/styles/theme.css # tema Carresol sobre Bootstrap 5
│   ├── components/
│   │   ├── base/               # BaseModal, BasePagination, FormField, AlertBanner,
│   │   │                       # ToastHost, ConfirmDialog, LoadingSpinner, ErrorState,
│   │   │                       # EmptyState, SkeletonGrid, StatusBadge, AvisoGlobal
│   │   ├── catalogo/           # ProductCard, VariantSelector, GaleriaProducto,
│   │   │                       # FiltrosCategoria, BuscadorCatalogo
│   │   ├── carrito/            # CartPanel, FavoritesPanel
│   │   ├── checkout/           # IndicadorPasos, ResumenPedido, CheckoutExito
│   │   ├── cuenta/             # AddressForm, DireccionesPanel, PedidosPanel
│   │   ├── pedidos/            # PedidoCard
│   │   ├── admin/              # DataTable, MiniaturaProducto, EditorVariantes,
│   │   │                       # EditorImagenes, ProductForm, CompraForm, EnvioForm
│   │   └── auth/               # PasswordMeter
│   ├── composables/            # useDebounce, useAsync, useConfirm, useAlternarFavorito,
│   │                           # useSesionExpirada
│   ├── layouts/                # MainLayout (header/footer/paneles), AdminLayout (pestañas)
│   ├── router/index.js         # rutas, guards y título/foco por navegación
│   ├── services/
│   │   ├── http.js             # instancia única de Axios + interceptores
│   │   ├── logger.js           # logger del cliente + captura global
│   │   └── *.service.js        # auth, productos, carrito, favoritos, pedidos,
│   │                           # direcciones, contacto, config, admin
│   ├── stores/                 # auth, config, catalogo, carrito, favoritos,
│   │                           # checkout, direcciones, pedidos, ui
│   ├── utils/                  # almacenamiento, claves, sesion, jwt, validadores,
│   │                           # formato, imagenes, stock
│   └── views/                  # Inicio, Catálogo, ProductoDetalle, Contacto,
│                               # Checkout, Cuenta, auth/, admin/ (11 rutas hijas)
├── e2e/                        # carresol, observabilidad y producción (Playwright)
├── tests/setup.js
├── vite.config.js · eslint.config.js · playwright.config.js · netlify.toml
└── .env.example · package.json
```

## 2. Diagrama de capas

```
┌──────────────────────────────┐
│ views/ y components/ (Vue)   │  solo pintan y emiten eventos
└──────────────┬───────────────┘
               │ leen estado / llaman acciones
┌──────────────▼───────────────┐
│ stores/ (Pinia)              │  orquestan reglas de negocio del cliente
│  auth · carrito · favoritos   │
│  catálogo · checkout · ui…    │
└──────────────┬───────────────┘
               │ llaman funciones
┌──────────────▼───────────────┐
│ services/*.service.js        │  solo hablan con la API
└──────────────┬───────────────┘
               │ usan la instancia
┌──────────────▼───────────────┐
│ services/http.js (Axios)     │  token, errores tipados, reintentos GET,
│                              │  dedupe, cancelación, aviso de arranque
└──────────────┬───────────────┘
               │ HTTPS (VITE_API_URL)
        ┌──────▼──────┐
        │  API Express │ → Prisma → PostgreSQL/Supabase
        └─────────────┘
```

Reglas de dependencia:

1. Un componente **nunca** importa Axios ni un servicio directamente para mutar datos:
   emite eventos o llama a un store.
2. Un store **nunca** conoce el DOM; usa servicios y utilidades puras.
3. Un servicio **nunca** toca un store: recibe y devuelve datos.
4. `utils/` es puro (sin Vue salvo composables).
5. Las guardas del router son **UX**, no seguridad: el backend autoriza.

## 3. Flujo de una petición: confirmar pedido

1. `CheckoutView.vue` valida el formulario y llama a
   `checkout.confirmar({ direccionId, metodoPago, facturacion, notas })`.
2. `stores/checkout.js` obtiene los items del carrito (`solo varianteId + cantidad`)
   y llama a `services/pedidos.service.confirmar(...)`.
3. `pedidos.service.js` usa `api.post('/pedidos', cuerpo)` → `http.js`.
4. El interceptor de petición adjunta `Authorization: Bearer <token>` si existe y no
   venció; el de respuesta normaliza `{ ok, data }` o lanza `ApiError`.
5. La API valida el JWT, el rol/estado, el stock y recalcula precios, IVA y envío en
   una transacción; responde 201 con el pedido real.
6. El store vacía el carrito, borra el borrador, guarda el pedido y pasa al paso 4
   (éxito). La vista invalida el catálogo para refrescar stock.

Si el servidor responde 401, `http.js` limpia la sesión y emite
`carresol:sesion-expirada`; `useSesionExpirada` avisa y redirige al login conservando
el borrador si estaba en checkout.

## 4. Convenciones

- Nombres de componentes en PascalCase y de composables `useX`.
- Stores de dominio en singular (`auth`, `carrito`, `catalogo`).
- Servicios `<dominio>.service.js` con funciones nombradas por acción.
- Textos de UI en español, con `aria-label` cuando el texto visible no basta.
- Comentarios que explican el **porqué**, no el qué.
- Componentes de más de ~300 líneas se dividen (los editores grandes del admin son
  componentes aparte: `EditorVariantes`, `EditorImagenes`, `ProductForm`, `CompraForm`).
- Nunca `v-html` (regla ESLint en error).
- Token solo en `sessionStorage`; el almacenamiento se hace siempre por
  `utils/almacenamiento.js` (prefijo `carresol_`, fallback en memoria).
