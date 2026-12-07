// Pedidos del usuario autenticado: historial y cancelación.
import { defineStore } from 'pinia'
import * as pedidosApi from '@/services/pedidos.service'

export const usePedidosStore = defineStore('pedidos', {
  state: () => ({
    mios: [],
    cargando: false,
    error: null,
  }),
  actions: {
    async cargarMios() {
      this.cargando = true
      this.error = null
      try {
        this.mios = await pedidosApi.misPedidos()
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.cargando = false
      }
    },
    async cancelar(id) {
      await pedidosApi.cancelar(id)
      await this.cargarMios()
    },
  },
})
