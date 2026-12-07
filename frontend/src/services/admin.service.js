// Todas las llamadas del panel de administración (requiere rol admin).
import { api } from './http'

// ---------- Resumen, usuarios y pedidos ----------
export function resumen() {
  return api.get('/admin/resumen')
}

export function listarUsuarios() {
  return api.get('/admin/usuarios')
}

export function cambiarUsuario(id, datos) {
  return api.patch(`/admin/usuarios/${id}`, datos)
}

export function listarPedidos(estado) {
  return api.get('/admin/pedidos', { params: estado && estado !== 'todos' ? { estado } : {} })
}

export function cambiarEstadoPedido(id, estado, comentario) {
  return api.patch(`/pedidos/${id}/estado`, { estado, comentario })
}

export function confirmarPagoPedido(id) {
  return api.patch(`/pedidos/${id}/pago`, {})
}

export function registrarEnvio(id, datos) {
  return api.patch(`/pedidos/${id}/envio`, datos)
}

// ---------- Productos ----------
export function listarProductos() {
  // El backend solo honra ?inactivos=true para administradores.
  return api.get('/productos', { params: { inactivos: 'true' } })
}

export function crearProducto(datos) {
  return api.post('/productos', datos)
}

export function actualizarProducto(id, datos) {
  return api.put(`/productos/${id}`, datos)
}

export function eliminarProducto(id) {
  return api.delete(`/productos/${id}`)
}

// ---------- Catálogo: categorías y materiales ----------
export function listarCategorias() {
  return api.get('/admin/categorias', { params: { inactivas: 'true' } })
}

export function crearCategoria(datos) {
  return api.post('/admin/categorias', datos)
}

export function actualizarCategoria(id, datos) {
  return api.put(`/admin/categorias/${id}`, datos)
}

export function listarMateriales() {
  return api.get('/admin/materiales', { params: { inactivas: 'true' } })
}

export function crearMaterial(datos) {
  return api.post('/admin/materiales', datos)
}

export function actualizarMaterial(id, datos) {
  return api.put(`/admin/materiales/${id}`, datos)
}

// ---------- Proveedores ----------
export function listarProveedores(inactivos = false) {
  return api.get('/proveedores', { params: inactivos ? { inactivos: 'true' } : {} })
}

export function crearProveedor(datos) {
  return api.post('/proveedores', datos)
}

export function actualizarProveedor(id, datos) {
  return api.put(`/proveedores/${id}`, datos)
}

export function eliminarProveedor(id) {
  return api.delete(`/proveedores/${id}`)
}

// ---------- Compras ----------
export function listarCompras(estado) {
  return api.get('/compras', { params: estado && estado !== 'todos' ? { estado } : {} })
}

export function crearCompra(datos) {
  return api.post('/compras', datos)
}

export function actualizarCompra(id, datos) {
  return api.put(`/compras/${id}`, datos)
}

export function cambiarEstadoCompra(id, estado) {
  return api.patch(`/compras/${id}/estado`, { estado })
}

// ---------- Inventario ----------
export function stockBajo() {
  return api.get('/inventario/stock-bajo')
}

export function movimientos({ varianteId, tipo } = {}) {
  const params = {}
  if (varianteId) params.varianteId = String(varianteId)
  if (tipo && tipo !== 'todos') params.tipo = tipo
  return api.get('/inventario/movimientos', { params })
}

// ---------- Mensajes de contacto ----------
export function bandejaContacto(leido) {
  return api.get('/contacto', { params: leido === undefined ? {} : { leido: String(leido) } })
}

export function marcarMensajeLeido(id) {
  return api.patch(`/contacto/${id}/leido`, {})
}

// ---------- Parámetros y auditoría ----------
export function listarParametros() {
  return api.get('/admin/parametros')
}

export function actualizarParametro(clave, valor) {
  return api.put(`/admin/parametros/${clave}`, { valor })
}

export function auditoria({ tabla, accion } = {}) {
  const params = {}
  if (tabla) params.tabla = tabla
  if (accion) params.accion = accion
  return api.get('/admin/auditoria', { params })
}
