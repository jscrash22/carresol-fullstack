// Catálogo público de productos.
import { api } from './http'

export function listar({ categoria, inactivos } = {}) {
  const params = {}
  if (categoria && categoria !== 'todos') params.categoria = categoria
  if (inactivos) params.inactivos = 'true'
  return api.get('/productos', { params })
}

export function obtener(id) {
  return api.get(`/productos/${id}`)
}
