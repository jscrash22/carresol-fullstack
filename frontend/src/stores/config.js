// Configuración pública del negocio (IVA, envío, moneda).
// La UI la usa solo para ESTIMADOS: el servidor siempre recalcula el pedido.
import { defineStore } from 'pinia'
import * as configApi from '@/services/config.service'

export const IVA_FALLBACK = 0.15
export const ENVIO_FALLBACK = 10

export const useConfigStore = defineStore('config', {
  state: () => ({
    iva: IVA_FALLBACK,
    envio: ENVIO_FALLBACK,
    moneda: 'USD',
    cargada: false,
  }),
  actions: {
    async cargar() {
      try {
        const datos = await configApi.publica()
        const iva = Number(datos?.ivaPorcentaje)
        const envio = Number(datos?.costoEnvioDefault)
        if (Number.isFinite(iva)) this.iva = iva / 100
        if (Number.isFinite(envio)) this.envio = envio
        this.moneda = datos?.moneda || 'USD'
      } catch {
        // Sin conexión: se conservan los valores por defecto (la demo no se rompe).
      }
      this.cargada = true
      return this
    },
  },
})
