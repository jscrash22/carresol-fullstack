// Pedidos: confirmar compra, historial del cliente y detalle.
import { api } from './http'

// El servidor recalcula precios y valida stock; solo se envían ids y cantidades.
// extras: { direccionId, metodoPago, notas, facturacion }
export function confirmar(items, extras = {}) {
  return api.post('/pedidos', { items, ...extras })
}

export function misPedidos() {
  return api.get('/pedidos/mis-pedidos')
}

export function detalle(id) {
  return api.get(`/pedidos/${id}`)
}

export function cancelar(id) {
  return api.patch(`/pedidos/${id}/estado`, {
    estado: 'cancelado',
    comentario: 'Cancelado por el cliente desde la web.',
  })
}
