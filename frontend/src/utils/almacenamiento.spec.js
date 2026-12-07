import { describe, expect, it } from 'vitest'
import { CLAVES, crearApi, esClaveCarresol, local, sesion } from '@/utils/almacenamiento'

describe('almacenamiento', () => {
  it('guarda y lee valores JSON con prefijo carresol_', () => {
    local.set('prueba', { a: 1 })
    expect(local.get('prueba')).toEqual({ a: 1 })
    expect(localStorage.getItem('carresol_prueba')).toBe('{"a":1}')
    local.remove('prueba')
    expect(local.get('prueba', 'defecto')).toBe('defecto')
  })

  it('acepta JSON inválido heredado y devuelve el texto plano', () => {
    localStorage.setItem('carresol_legacy', 'texto-sin-json')
    expect(local.get('legacy')).toBe('texto-sin-json')
  })

  it('tolera un storage roto usando memoria (no lanza)', () => {
    const roto = {
      getItem: () => {
        throw new Error('bloqueado')
      },
      setItem: () => {
        throw new Error('bloqueado')
      },
      removeItem: () => {
        throw new Error('bloqueado')
      },
    }
    const api = crearApi('local', roto)
    expect(() => api.set('x', 1)).not.toThrow()
    expect(api.get('x')).toBe(1)
  })

  it('usa memoria cuando no hay storage disponible', () => {
    const api = crearApi('sesion', null)
    expect(api.disponible).toBe(false)
    api.set('borrador', { email: 'a@b.c' })
    expect(api.json('borrador', null)).toEqual({ email: 'a@b.c' })
  })

  it('detecta claves propias y expone claves canónicas', () => {
    expect(esClaveCarresol('carresol_token')).toBe(true)
    expect(esClaveCarresol('otra')).toBe(false)
    expect(CLAVES.TOKEN).toBe('token')
  })

  it('sesion y local son almacenes independientes', () => {
    local.set('misma', 'local')
    sesion.set('misma', 'sesion')
    expect(local.get('misma')).toBe('local')
    expect(sesion.get('misma')).toBe('sesion')
  })
})
