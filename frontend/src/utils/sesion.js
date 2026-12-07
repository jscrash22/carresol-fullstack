// Acceso a la sesión guardada (token + usuario) en sessionStorage.
// Centralizado aquí para que http.js y los stores no dupliquen claves.
import { sesion, CLAVES } from './almacenamiento.js'

export function guardarSesion(token, usuario) {
  sesion.set(CLAVES.TOKEN, token)
  sesion.set(CLAVES.USUARIO, usuario ?? null)
}

export function leerSesion() {
  const token = sesion.get(CLAVES.TOKEN)
  if (!token || typeof token !== 'string') return null
  const usuario = sesion.json(CLAVES.USUARIO, null)
  return { token, usuario }
}

export function borrarSesion() {
  sesion.remove(CLAVES.TOKEN)
  sesion.remove(CLAVES.USUARIO)
}

export function getToken() {
  const token = sesion.get(CLAVES.TOKEN)
  return typeof token === 'string' ? token : null
}
