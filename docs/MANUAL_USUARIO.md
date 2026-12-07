# Manual de usuario — Carresol RDA 3

> Sitio: **https://carresol.netlify.app** · Capturas en
> `docs/evidencias/rda3/capturas/` (`prod-*.png` del sitio real y `e2e-*.png` del flujo).

## 1. Cliente

### Explorar el catálogo
1. Entra al sitio y pulsa **Explorar catálogo** (o el enlace **Catálogo**).
2. Filtra por categoría (Todos, Relojes, Collares, Pulseras, Anillos, Aretes),
   busca por nombre/descripción o marca **Solo destacados**.
3. Se muestran **8 productos por página**; usa la paginación para avanzar.

### Ver un producto
- Pulsa la imagen o **Ver detalle** de una tarjeta.
- Elige **material** y **medida/talla**: se muestra el precio, el stock real y el SKU.
- Ajusta la **cantidad** (máximo = stock disponible; botón *Usar el máximo*).
- Pulsa **Agregar al carrito**.

### Carrito y favoritos
- El icono 🛒 del encabezado abre el **carrito** (cantidades, quitar, vaciar, totales
  estimados con IVA). El corazón ♥ abre **favoritos**.
- Sin sesión, carrito y favoritos se guardan en el navegador. Al entrar a tu cuenta
  se sincronizan con el servidor (el local nunca se mezcla con otra cuenta).
- **Finalizar compra** exige iniciar sesión.

### Cuenta
- **Registro**: nombre, correo y contraseña fuerte (8+, mayúscula, minúscula y número).
- **Login**: si venías de una ruta protegida, vuelves ahí automáticamente.
- **Recuperar contraseña**: en la demo no hay correo real; en desarrollo se muestra un
  enlace de prueba. En producción llegaría al correo registrado.
- **Mi cuenta → Direcciones**: crear, editar, eliminar y marcar predeterminada.
- **Mi cuenta → Mis pedidos**: detalle expandible (items, pago, envío, factura e historial)
  y cancelación mientras el pedido no esté en camino.

### Checkout
1. **Dirección**: elige una guardada o crea una nueva.
2. **Pago y facturación**: método simulado (no se piden datos de tarjeta) y tipo de
   identificación (consumidor final, cédula o RUC + razón social).
3. **Confirmación**: revisa y pulsa **Confirmar pedido**. El servidor valida stock y
   calcula los totales reales; verás el número de pedido y la factura simulada.
- Si recargas, el borrador se conserva en la misma pestaña.

### Contacto
- Completa nombre, correo, teléfono opcional y mensaje (10-500 caracteres) → **Enviar**.

## 2. Administrador

Entra con una cuenta de rol **admin** y abre **Administración**. Cada pestaña es una ruta
(`/admin/productos`, `/admin/pedidos`…) y se carga solo al usarla.

| Pestaña | Para qué sirve |
|---|---|
| **Resumen** | Conteo por tabla, ventas totales y pedidos por estado |
| **Productos** | CRUD completo: crear/editar producto, variantes (material, medida, precio, stock, mínimo), imágenes múltiples (URL, alt, principal, orden), destacado/activo, eliminar |
| **Categorías y materiales** | Crear/editar/activar categorías y materiales |
| **Pedidos** | Filtrar por estado, cambiar estado, confirmar pago, registrar envío, ver detalle |
| **Usuarios** | Cambiar rol y activar/desactivar (no puede quedarse sin admin) |
| **Proveedores** | CRUD de proveedores |
| **Compras** | Crear borrador, editarlo, ordenar, recibir (repone stock) o cancelar |
| **Inventario** | Variantes en stock mínimo y kardex con filtros |
| **Mensajes** | Bandeja de contacto, filtrar y marcar leído |
| **Parámetros** | Editar IVA, envío, moneda… (aplican a los próximos pedidos) |
| **Auditoría** | Filtrar por tabla/acción y ver datos anteriores/nuevos |

### Crear un producto (CRUD estrella)
1. **Productos → + Nuevo producto**.
2. Nombre, descripción, categoría, precio base, destacado/activo.
3. **Imágenes**: añade la URL (`assets/img/...` o `https://...`), texto alternativo
   obligatorio, marca una como principal y ordena.
4. **Variantes**: material, tipo de medida, medida, precio, stock y stock mínimo.
5. **Guardar**. El producto aparece en la tabla y en el catálogo público.
6. Para editar o eliminar usa los botones de la fila (el borrado es lógico si tuvo ventas).

## 3. Errores frecuentes y qué significan

| Mensaje | Causa / solución |
|---|---|
| "El servidor está despertando…" | Render free dormido; espera hasta ~1 min, se reintenta solo |
| "Credenciales inválidas" | Correo o contraseña incorrectos (no se revela cuál) |
| "Ya existe una cuenta con ese correo" | Usa otro correo o inicia sesión |
| "Solo hay N unidades…" | El stock cambió; el carrito se ajusta al real |
| "Tu sesión expiró" | Vuelve a iniciar sesión; en checkout se conserva tu borrador |
| "Demasiados intentos…" | Rate limit: espera unos minutos |
