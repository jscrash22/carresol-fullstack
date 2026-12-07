// Capa HTTP única del frontend (Axios + interceptores).
//
// Responsabilidades:
//  - Adjuntar el token si existe y NO ha expirado (el claim exp se revisa antes).
//  - Normalizar la respuesta del backend ({ ok, data }) al payload útil.
//  - Convertir cualquier fallo en un ApiError tipado (status, codigo, detalles, esRed).
//  - En 401: limpiar la sesión y emitir un evento global (la UI redirige al login).
//  - Reintentar SOLO GET ante caída de red, con espera creciente, porque el plan
//    gratis de Render duerme la API (~15 min) y la primera petición puede tardar.
//  - Deduplicar GET en vuelo para no repetir la misma petición.
import axios from 'axios'
import { borrarSesion, getToken } from '@/utils/sesion'
import { tokenExpirado } from '@/utils/jwt'

export class ApiError extends Error {
  constructor(mensaje, { status = 0, codigo = 'SIN_CODIGO', detalles } = {}) {
    super(mensaje)
    this.name = 'ApiError'
    this.status = status
    this.codigo = codigo
    this.detalles = detalles
    // Red caída / servidor abajo: sin respuesta HTTP o código RED.
    this.esRed = status === 0 || codigo === 'RED'
  }
}

export const EVENTO_SESION_EXPIRADA = 'carresol:sesion-expirada'
export const EVENTO_SERVIDOR_DESPERTANDO = 'carresol:servidor-despertando'

function emitir(nombre, detalle) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(nombre, detalle ? { detail: detalle } : undefined))
}

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

// Fábrica con dependencias inyectables: permite probar reintentos y 401 sin red.
export function crearApiHttp({
  baseURL,
  timeout = 25000,
  reintentosGet = 3,
  esperas = [0, 4000, 12000],
  obtenerToken = getToken,
  limpiarSesion = borrarSesion,
  onDespertar = (texto) => emitir(EVENTO_SERVIDOR_DESPERTANDO, { texto }),
  onSesionExpirada = () => emitir(EVENTO_SESION_EXPIRADA),
} = {}) {
  const cliente = axios.create({
    baseURL,
    timeout,
    headers: { 'Content-Type': 'application/json' },
  })

  cliente.interceptors.request.use((config) => {
    const token = obtenerToken()
    if (token && !tokenExpirado(token)) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  cliente.interceptors.response.use(
    (respuesta) => {
      const cuerpo = respuesta.data
      // Contrato del backend: { ok: true, data } | { ok: false, error }
      if (cuerpo && typeof cuerpo === 'object' && 'ok' in cuerpo) return cuerpo.data
      return cuerpo
    },
    async (error) => {
      const config = error.config ?? {}

      // Reintentos: solo GET, solo fallo de red (sin respuesta HTTP).
      if (!error.response && config.method?.toLowerCase() === 'get' && !config._sinReintentos) {
        const intento = config._intento ?? 0
        if (intento < reintentosGet - 1) {
          config._intento = intento + 1
          onDespertar('El servidor está despertando… reintentando petición.')
          await esperar(esperas[config._intento] ?? esperas[esperas.length - 1])
          return cliente(config)
        }
      }

      if (axios.isCancel(error)) throw error

      if (!error.response) {
        throw new ApiError(
          'No se pudo conectar con el servidor. Verifica que la API esté levantada.',
          { codigo: 'RED' },
        )
      }

      const { status, data } = error.response
      const detalle = data?.error ?? {}
      if (status === 401) {
        limpiarSesion()
        onSesionExpirada()
      }
      throw new ApiError(detalle.mensaje || `Error ${status}`, {
        status,
        codigo: detalle.codigo,
        detalles: detalle.detalles,
      })
    },
  )

  return cliente
}

const baseURL = import.meta.env.VITE_API_URL
if (!baseURL) {
  // El logger lo reporta; nunca se imprimen secretos.
  console.error('Falta VITE_API_URL: copia frontend/.env.example a frontend/.env')
}

export const http = crearApiHttp({ baseURL })

// Dedupe de GET en vuelo: dos componentes que piden lo mismo comparten promesa.
const enVuelo = new Map()

export function getDeduplicado(url, config = {}) {
  if (config.signal) return http.get(url, config)
  const clave = url + JSON.stringify(config.params ?? {})
  if (enVuelo.has(clave)) return enVuelo.get(clave)
  const promesa = http
    .get(url, config)
    .finally(() => enVuelo.delete(clave))
  enVuelo.set(clave, promesa)
  return promesa
}

export const api = {
  get: getDeduplicado,
  post: (url, datos, config) => http.post(url, datos, config),
  put: (url, datos, config) => http.put(url, datos, config),
  patch: (url, datos, config) => http.patch(url, datos, config),
  delete: (url, config) => http.delete(url, config),
}

export default http
