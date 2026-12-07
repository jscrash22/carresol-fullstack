// Estado del checkout: paso actual, borrador reanudable y confirmación.
// El borrador vive en sessionStorage y NUNCA guarda contraseñas ni datos de tarjeta
// (el pago es simulado).
import { defineStore } from 'pinia'
import * as pedidosApi from '@/services/pedidos.service'
import { useCarritoStore } from './carrito'
import { CLAVES, sesion } from '@/utils/almacenamiento'

export const useCheckoutStore = defineStore('checkout', {
  state: () => ({
    paso: 1,
    borrador: {},
    pedido: null,
    procesando: false,
    error: null,
  }),
  actions: {
    inicializar() {
      this.borrador = sesion.json(CLAVES.BORRADOR_CHECKOUT, null) ?? {}
      const pasoGuardado = Number(sesion.get(CLAVES.PASO_CHECKOUT, 1)) || 1
      this.paso = Math.min(3, Math.max(1, pasoGuardado))
      this.pedido = null
      this.error = null
    },
    guardarBorrador(parcial) {
      this.borrador = { ...this.borrador, ...parcial }
      sesion.set(CLAVES.BORRADOR_CHECKOUT, this.borrador)
    },
    irA(paso) {
      this.paso = Math.min(4, Math.max(1, Number(paso) || 1))
      if (this.paso <= 3) sesion.set(CLAVES.PASO_CHECKOUT, this.paso)
    },
    limpiar() {
      this.borrador = {}
      sesion.remove(CLAVES.BORRADOR_CHECKOUT)
      sesion.remove(CLAVES.PASO_CHECKOUT)
      this.paso = 1
    },
    // Confirma el pedido. El servidor recalcula precios, stock, IVA y envío.
    async confirmar(extras) {
      const carrito = useCarritoStore()
      this.procesando = true
      this.error = null
      try {
        const pedido = await pedidosApi.confirmar(carrito.itemsParaServidor(), extras)
        carrito.vaciar()
        this.limpiar()
        this.pedido = pedido
        this.paso = 4
        return pedido
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.procesando = false
      }
    },
  },
})
