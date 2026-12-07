import { describe, expect, it, vi } from 'vitest'
import { errorHandler, noEncontrado } from '../middleware/errorHandler.js'
import { ApiError, CODIGOS } from '../utils/respuestas.js'

function reqFalso(extra = {}) {
  return { id: 'req-test-1', method: 'POST', originalUrl: '/api/pedidos', ...extra }
}
function resFalso() {
  const res = { status: vi.fn(), json: vi.fn() }
  res.status.mockReturnValue(res)
  res.json.mockReturnValue(res)
  return res
}

describe('errorHandler', () => {
  it('un error interno responde 500 genérico sin stack ni detalle real', () => {
    const res = resFalso()
    errorHandler(new Error('falló postgresql://usuario:clave@host/db'), reqFalso(), res, () => {})
    const cuerpo = res.json.mock.calls[0][0]
    expect(res.status).toHaveBeenCalledWith(500)
    expect(cuerpo.error.codigo).toBe('INTERNO')
    expect(JSON.stringify(cuerpo)).not.toContain('postgresql://')
    expect(cuerpo.error).not.toHaveProperty('stack')
  })

  it('un ApiError conserva status, código, mensaje y detalles', () => {
    const res = resFalso()
    errorHandler(
      new ApiError(CODIGOS.VALIDACION, 'Datos inválidos', [{ campo: 'email', mensaje: 'inválido' }]),
      reqFalso(),
      res,
      () => {},
    )
    expect(res.status).toHaveBeenCalledWith(422)
    const cuerpo = res.json.mock.calls[0][0]
    expect(cuerpo.error.codigo).toBe('VALIDACION')
    expect(cuerpo.error.detalles).toHaveLength(1)
  })

  it('traduce P2002 de Prisma a 409 CONFLICTO', () => {
    const res = resFalso()
    errorHandler(Object.assign(new Error('unique'), { code: 'P2002' }), reqFalso(), res, () => {})
    expect(res.status).toHaveBeenCalledWith(409)
    expect(res.json.mock.calls[0][0].error.codigo).toBe('CONFLICTO')
  })

  it('traduce el body demasiado grande a 413 LIMITE_BODY', () => {
    const res = resFalso()
    errorHandler(
      Object.assign(new Error('too large'), { type: 'entity.too.large', status: 413 }),
      reqFalso(),
      res,
      () => {},
    )
    expect(res.status).toHaveBeenCalledWith(413)
    expect(res.json.mock.calls[0][0].error.codigo).toBe('LIMITE_BODY')
  })

  it('traduce P2034 (transacción) a 503 NO_DISPONIBLE', () => {
    const res = resFalso()
    errorHandler(Object.assign(new Error('tx'), { code: 'P2034' }), reqFalso(), res, () => {})
    expect(res.status).toHaveBeenCalledWith(503)
    expect(res.json.mock.calls[0][0].error.codigo).toBe('NO_DISPONIBLE')
  })

  it('noEncontrado responde 404 con la ruta pedida', () => {
    const res = resFalso()
    noEncontrado({ method: 'GET', originalUrl: '/api/nada' }, res)
    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json.mock.calls[0][0].error.mensaje).toContain('/api/nada')
  })
})
