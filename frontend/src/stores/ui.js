// Estado de interfaz: toasts, aviso global persistente y aviso de servidor
// despertando (Render free). Los componentes solo lo consumen.
import { defineStore } from 'pinia'
import { CLAVES, sesion } from '@/utils/almacenamiento'

let contador = 0

export const useUiStore = defineStore('ui', {
  state: () => ({
    toasts: [],
    avisoGlobal: null,
    servidorDespertando: null,
  }),
  actions: {
    toast(mensaje, tipo = 'info', ms = 3800) {
      const id = ++contador
      this.toasts.push({ id, mensaje, tipo })
      if (ms > 0) setTimeout(() => this.cerrarToast(id), ms)
      return id
    },
    cerrarToast(id) {
      this.toasts = this.toasts.filter((t) => t.id !== id)
    },
    guardarAvisoGlobal(texto, tipo = 'exito') {
      this.avisoGlobal = { texto, tipo, creadoEn: Date.now() }
      sesion.set(CLAVES.AVISO_GLOBAL, this.avisoGlobal)
    },
    leerAvisoGlobal() {
      this.avisoGlobal = sesion.json(CLAVES.AVISO_GLOBAL, null)
      return this.avisoGlobal
    },
    limpiarAvisoGlobal() {
      this.avisoGlobal = null
      sesion.remove(CLAVES.AVISO_GLOBAL)
    },
    mostrarDespertar(texto = 'El servidor está despertando…') {
      this.servidorDespertando = texto
    },
    ocultarDespertar() {
      this.servidorDespertando = null
    },
  },
})
