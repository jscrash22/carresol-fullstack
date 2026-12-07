import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, crearApiHttp, getDeduplicado, http } from '@/services/http'

// Token de prueba con exp futuro (no es un secreto: firma falsa).
function tokenFuturo(expSegundos = Math.floor(Date.now() / 1000) + 3600) {
  const codificar = (o) => btoa(JSON.stringify(o)).replace(/=+$/, '')
  return `${codificar({ alg: 'HS256' })}.${codificar({ exp: expSegundos, sub: 1 })}.firma`
}
function tokenVencido() {
  return tokenFuturo(Math.floor(Date.now() / 1000) - 10)
}

function respuestaOk(data) {
  return (config) => {
    config.ultimaConfig = config
    return Promise.resolve({
      data: { ok: true, data },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })
  }
}

function errorHttp(status, cuerpo = {}) {
  return (config) =>
    Promise.reject(
      Object.assign(new Error(`HTTP ${status}`), {
        config,
        response: { status, data: cuerpo, headers: {}, config },
      }),
    )
}

describe('http', () => {
  let cliente

  beforeEach(() => {
    cliente = crearApiHttp({
      baseURL: 'http://api.test',
      esperas: [0, 0],
      obtenerToken: () => null,
      limpiarSesion: vi.fn(),
      onSesionExpirada: vi.fn(),
      onDespertar: vi.fn(),
    })
  })

  it('adjunta Authorization si el token es válido y no expirado', async () => {
    let cabecera
    cliente = crearApiHttp({
      baseURL: 'http://api.test',
      obtenerToken: () => tokenFuturo(),
      onSesionExpirada: vi.fn(),
    })
    cliente.defaults.adapter = (config) => {
      cabecera = config.headers.Authorization
      return Promise.resolve({ data: { ok: true, data: null }, status: 200, headers: {}, config })
    }
    await cliente.get('/productos')
    expect(cabecera).toMatch(/^Bearer /)
  })

  it('no adjunta Authorization si el token está vencido', async () => {
    let cabecera = 'sin-peticion'
    cliente = crearApiHttp({ baseURL: 'http://api.test', obtenerToken: () => tokenVencido() })
    cliente.defaults.adapter = (config) => {
      cabecera = config.headers.Authorization
      return Promise.resolve({ data: { ok: true, data: null }, status: 200, headers: {}, config })
    }
    await cliente.get('/productos')
    expect(cabecera).toBeUndefined()
  })

  it('normaliza { ok: true, data } al payload útil', async () => {
    cliente.defaults.adapter = respuestaOk({ id: 3, nombre: 'Anillo' })
    await expect(cliente.get('/productos/3')).resolves.toEqual({ id: 3, nombre: 'Anillo' })
  })

  it('convierte un 422 en ApiError con codigo y detalles', async () => {
    cliente.defaults.adapter = errorHttp(422, {
      ok: false,
      error: { codigo: 'VALIDACION', mensaje: 'Datos inválidos', detalles: [{ campo: 'email', mensaje: 'Correo inválido' }] },
    })
    const error = await cliente.post('/auth/login', {}).catch((e) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(422)
    expect(error.codigo).toBe('VALIDACION')
    expect(error.detalles).toHaveLength(1)
    expect(error.esRed).toBe(false)
  })

  it('en 401 limpia la sesión y avisa (evento de sesión expirada)', async () => {
    const limpiarSesion = vi.fn()
    const onSesionExpirada = vi.fn()
    cliente = crearApiHttp({ baseURL: 'http://api.test', limpiarSesion, onSesionExpirada })
    cliente.defaults.adapter = errorHttp(401, { ok: false, error: { codigo: 'NO_AUTORIZADO', mensaje: 'Token expirado' } })
    await expect(cliente.get('/auth/me')).rejects.toMatchObject({ status: 401 })
    expect(limpiarSesion).toHaveBeenCalledOnce()
    expect(onSesionExpirada).toHaveBeenCalledOnce()
  })

  it('reintenta GET ante caída de red con espera creciente y termina en ApiError RED', async () => {
    const onDespertar = vi.fn()
    let llamadas = 0
    cliente = crearApiHttp({ baseURL: 'http://api.test', esperas: [0, 0], onDespertar })
    cliente.defaults.adapter = (config) => {
      llamadas += 1
      return Promise.reject(Object.assign(new Error('sin red'), { config }))
    }
    const error = await cliente.get('/productos').catch((e) => e)
    expect(llamadas).toBe(3)
    expect(onDespertar).toHaveBeenCalledTimes(2)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.esRed).toBe(true)
    expect(error.codigo).toBe('RED')
  })

  it('no reintenta un POST', async () => {
    let llamadas = 0
    cliente.defaults.adapter = (config) => {
      llamadas += 1
      return Promise.reject(Object.assign(new Error('sin red'), { config }))
    }
    await expect(cliente.post('/pedidos', {})).rejects.toMatchObject({ esRed: true })
    expect(llamadas).toBe(1)
  })

  it('deduplica GET en vuelo con la misma url y params', async () => {
    let llamadas = 0
    http.defaults.adapter = (config) => {
      llamadas += 1
      return new Promise((resolver) =>
        setTimeout(() => resolver({ data: { ok: true, data: [] }, status: 200, headers: {}, config }), 10),
      )
    }
    await Promise.all([getDeduplicado('/productos'), getDeduplicado('/productos')])
    expect(llamadas).toBe(1)
    await getDeduplicado('/productos')
    expect(llamadas).toBe(2)
  })
})
