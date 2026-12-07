import { describe, expect, it, vi } from 'vitest'
import { ApiError, CODIGOS, fallo, ok } from '../utils/respuestas.js'

function resFalso() {
  const res = { status: vi.fn(), json: vi.fn() }
  res.status.mockReturnValue(res)
  res.json.mockReturnValue(res)
  return res
}

describe('respuestas', () => {
  it('ok() responde { ok: true, data } con 200 por defecto', () => {
    const res = resFalso()
    ok(res, { id: 1 })
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({ ok: true, data: { id: 1 } })
  })

  it('ok() respeta el status indicado (201)', () => {
    const res = resFalso()
    ok(res, { id: 2 }, 201)
    expect(res.status).toHaveBeenCalledWith(201)
  })

  it('fallo() responde { ok: false, error } e incluye detalles si existen', () => {
    const res = resFalso()
    fallo(res, 422, 'VALIDACION', 'Datos inválidos', [{ campo: 'email' }])
    expect(res.status).toHaveBeenCalledWith(422)
    expect(res.json).toHaveBeenCalledWith({
      ok: false,
      error: { codigo: 'VALIDACION', mensaje: 'Datos inválidos', detalles: [{ campo: 'email' }] },
    })
  })

  it('fallo() omite detalles cuando no se pasan', () => {
    const res = resFalso()
    fallo(res, 404, 'NO_ENCONTRADO', 'No existe')
    expect(res.json.mock.calls[0][0].error).not.toHaveProperty('detalles')
  })

  it('ApiError conserva status, codigo y detalles', () => {
    const error = new ApiError(CODIGOS.CONFLICTO, 'Duplicado', [{ campo: 'email' }])
    expect(error).toBeInstanceOf(Error)
    expect(error.status).toBe(409)
    expect(error.codigo).toBe('CONFLICTO')
    expect(error.detalles).toHaveLength(1)
  })

  it('los códigos estándar tienen el status HTTP correcto', () => {
    expect(CODIGOS.VALIDACION.status).toBe(422)
    expect(CODIGOS.NO_AUTORIZADO.status).toBe(401)
    expect(CODIGOS.PROHIBIDO.status).toBe(403)
    expect(CODIGOS.NO_ENCONTRADO.status).toBe(404)
    expect(CODIGOS.LIMITE.status).toBe(429)
    expect(CODIGOS.LIMITE_BODY.status).toBe(413)
    expect(CODIGOS.INTERNO.status).toBe(500)
    expect(CODIGOS.NO_DISPONIBLE.status).toBe(503)
  })
})
