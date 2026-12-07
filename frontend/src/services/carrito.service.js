// Carrito persistido en el servidor (usuario autenticado).
import { api } from './http'

export function obtener() {
  return api.get('/carrito')
}

export function sincronizar(items) {
  return api.put('/carrito', { items })
}

export function agregar(varianteId, cantidad = 1) {
  return api.post('/carrito/items', { varianteId, cantidad })
}

export function quitar(varianteId) {
  return api.delete(`/carrito/items/${varianteId}`)
}

export function vaciar() {
  return api.delete('/carrito')
}
