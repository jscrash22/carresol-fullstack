import { describe, expect, it } from 'vitest'
import { decodificarJwt, tokenExpirado } from '@/utils/jwt'

function crearToken(payload) {
  const codificar = (objeto) =>
    btoa(JSON.stringify(objeto)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `${codificar({ alg: 'HS256', typ: 'JWT' })}.${codificar(payload)}.firma`
}

describe('jwt', () => {
  it('decodifica el payload sin verificar la firma', () => {
    const token = crearToken({ sub: 7, rol: 'admin' })
    expect(decodificarJwt(token)).toMatchObject({ sub: 7, rol: 'admin' })
  })

  it('devuelve null para tokens inválidos', () => {
    expect(decodificarJwt('sin-puntos')).toBeNull()
    expect(decodificarJwt(null)).toBeNull()
    expect(decodificarJwt('a.%%%.c')).toBeNull()
  })

  it('detecta un token expirado comparando exp con ahora', () => {
    const exp = Math.floor(Date.now() / 1000) + 3600
    const token = crearToken({ exp })
    expect(tokenExpirado(token)).toBe(false)
    expect(tokenExpirado(token, Date.now() + 7200 * 1000)).toBe(true)
  })

  it('no marca expirado si no hay exp o el token es opaco', () => {
    expect(tokenExpirado(crearToken({ sub: 1 }))).toBe(false)
    expect(tokenExpirado('opaco')).toBe(false)
    expect(tokenExpirado(null)).toBe(false)
  })
})
