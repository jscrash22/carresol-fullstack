// Direcciones del usuario autenticado (CRUD contra la API).
import { defineStore } from 'pinia'
import * as direccionesApi from '@/services/direcciones.service'

export const useDireccionesStore = defineStore('direcciones', {
  state: () => ({
    lista: [],
    cargando: false,
    error: null,
  }),
  actions: {
    async cargar() {
      this.cargando = true
      this.error = null
      try {
        this.lista = await direccionesApi.listar()
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.cargando = false
      }
    },
    async crear(datos) {
      const creada = await direccionesApi.crear(datos)
      await this.cargar()
      return creada
    },
    async actualizar(id, datos) {
      const actualizada = await direccionesApi.actualizar(id, datos)
      await this.cargar()
      return actualizada
    },
    async eliminar(id) {
      await direccionesApi.eliminar(id)
      this.lista = this.lista.filter((d) => Number(d.id) !== Number(id))
    },
    async predeterminar(direccion) {
      return this.actualizar(direccion.id, { esPredeterminada: true })
    },
  },
})
