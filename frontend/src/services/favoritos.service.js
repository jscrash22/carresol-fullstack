// Favoritos de la cuenta autenticada.
import { api } from './http'

export function listar() {
  return api.get('/favoritos')
}

export function agregar(productoId) {
  return api.post('/favoritos', { productoId })
}

export function quitar(productoId) {
  return api.delete(`/favoritos/${productoId}`)
}
