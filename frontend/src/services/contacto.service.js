// Formulario de contacto público.
import { api } from './http'

// Si hay sesión, el backend asocia el mensaje a la cuenta desde el token.
export function enviar(datos) {
  return api.post('/contacto', datos)
}
