// Configuración pública (IVA, envío, moneda) de solo lectura.
import { api } from './http'

export function publica() {
  return api.get('/config-publica')
}
