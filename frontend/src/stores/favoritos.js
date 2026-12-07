// Favoritos híbridos:
//  - SIN sesión: modo local (localStorage con dueño).
//  - CON sesión: ligados a la cuenta (API); al entrar se suben los locales SOLO
//    si el dueño anterior era `invitado`. Si era otro usuario se descarta el
//    espejo y se adopta la lista del servidor.
import { defineStore } from 'pinia'
import * as favoritosApi from '@/services/favoritos.service'
import { CLAVES, local } from '@/utils/almacenamiento'

export const useFavoritosStore = defineStore('favoritos', {
  state: () => ({
    lista: [],
    dueno: 'invitado',
    modoServidor: false,
  }),
  getters: {
    total: (state) => state.lista.length,
    esFavorito: (state) => (id) => state.lista.some((p) => Number(p.id) === Number(id)),
  },
  actions: {
    persistir() {
      local.set(CLAVES.FAVORITOS, this.lista)
      local.set(CLAVES.FAVORITOS_DUENO, this.dueno || 'invitado')
    },
    inicializar() {
      const datos = local.json(CLAVES.FAVORITOS, [])
      this.lista = Array.isArray(datos) ? datos.filter((p) => p && p.id) : []
      this.dueno = local.get(CLAVES.FAVORITOS_DUENO, 'invitado') || 'invitado'
      this.modoServidor = false
      return [...this.lista]
    },
    recargarDesdeAlmacenamiento() {
      const datos = local.json(CLAVES.FAVORITOS, [])
      this.lista = Array.isArray(datos) ? datos.filter((p) => p && p.id) : []
      return [...this.lista]
    },
    descartarPorCierreDeSesion() {
      this.lista = []
      this.dueno = 'invitado'
      this.modoServidor = false
      this.persistir()
    },
    volverAModoLocal() {
      this.modoServidor = false
    },
    // Sube los favoritos locales a la cuenta y adopta la lista del servidor.
    async ligarAServidor() {
      this.modoServidor = true
      const locales = [...this.lista]
      for (const p of locales) {
        try {
          await favoritosApi.agregar(p.id)
        } catch {
          /* ya existe o producto inactivo */
        }
      }
      try {
        this.lista = await favoritosApi.listar()
        this.persistir()
      } catch {
        /* sin conexión: se mantiene el espejo local */
      }
      return [...this.lista]
    },
    async adoptarDelServidor() {
      this.modoServidor = true
      try {
        this.lista = await favoritosApi.listar()
      } catch {
        this.lista = []
      }
      this.persistir()
      return [...this.lista]
    },
    async toggle(producto) {
      const eraFavorito = this.esFavorito(producto.id)
      if (this.modoServidor) {
        if (eraFavorito) {
          await favoritosApi.quitar(producto.id)
          this.lista = this.lista.filter((p) => Number(p.id) !== Number(producto.id))
        } else {
          await favoritosApi.agregar(producto.id)
          this.lista.push(producto)
        }
        this.persistir()
        return !eraFavorito
      }
      if (eraFavorito) {
        this.lista = this.lista.filter((p) => Number(p.id) !== Number(producto.id))
      } else {
        this.lista.push(producto)
      }
      this.persistir()
      return !eraFavorito
    },
  },
})
