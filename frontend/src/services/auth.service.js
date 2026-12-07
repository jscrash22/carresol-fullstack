// Autenticación: login, registro, sesión actual y recuperación de contraseña.
import { api } from './http'

export function login(email, password) {
  return api.post('/auth/login', { email, password })
}

export function registro(nombre, email, password) {
  // El backend ignora cualquier `role` enviado: siempre crea usuarios normales.
  return api.post('/auth/register', { nombre, email, password })
}

export function me() {
  return api.get('/auth/me')
}

export function solicitarReset(email) {
  return api.post('/auth/forgot-password', { email })
}

export function restablecer({ token, password }) {
  return api.post('/auth/reset-password', { token, password })
}
