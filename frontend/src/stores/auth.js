// Sesión del usuario: token + usuario en sessionStorage.
// El token NUNCA va a localStorage. La comprobación de `exp` evita llamar a la
// API con un token ya vencido; la validación real de la firma es del servidor.
import { defineStore } from 'pinia'
import * as authApi from '@/services/auth.service'
import { borrarSesion, guardarSesion, leerSesion } from '@/utils/sesion'
import { tokenExpirado as jwtExpirado } from '@/utils/jwt'

export const useAuthStore = defineStore('auth', {
  state: () => {
    const guardada = leerSesion()
    return {
      token: guardada?.token ?? null,
      usuario: guardada?.usuario ?? null,
    }
  },
  getters: {
    estaAutenticado: (state) => Boolean(state.token && state.usuario),
    esAdmin: (state) => state.usuario?.role === 'admin',
    tokenExpirado: (state) => jwtExpirado(state.token),
  },
  actions: {
    establecer({ token, usuario }) {
      this.token = token ?? null
      this.usuario = usuario ?? null
      if (this.token) guardarSesion(this.token, this.usuario)
    },

    async iniciarSesion(email, password) {
      const datos = await authApi.login(email, password)
      this.establecer(datos)
      return datos.usuario
    },

    async registrar({ nombre, email, password }) {
      const datos = await authApi.registro(nombre, email, password)
      if (datos?.token) this.establecer(datos)
      return datos?.usuario
    },

    // Revalida el token contra /auth/me. Un fallo de RED no cierra la sesión;
    // un 401 real sí (http.js ya limpió el token y avisó).
    async revalidar() {
      if (!this.token) return null
      try {
        const usuario = await authApi.me()
        this.usuario = usuario
        guardarSesion(this.token, usuario)
        return usuario
      } catch (error) {
        if (error?.esRed) return this.usuario
        this.cerrarSesion()
        return null
      }
    },

    cerrarSesion() {
      this.token = null
      this.usuario = null
      borrarSesion()
    },
  },
})
