import { describe, expect, it, vi } from 'vitest'
import { requestId } from '../middleware/requestId.js'

function reqCon(valor) {
  return { get: () => valor }
}
function resFalso() {
  return { setHeader: vi.fn() }
}

describe('requestId', () => {
  it('genera un id cuando no viene en la petición', () => {
    const req = reqCon(undefined)
    const res = resFalso()
    const next = vi.fn()
    requestId(req, res, next)
    expect(req.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(res.setHeader).toHaveBeenCalledWith('X-Request-Id', req.id)
    expect(next).toHaveBeenCalledOnce()
  })

  it('respeta un X-Request-Id válido del cliente', () => {
    const req = reqCon('smoke-123')
    const res = resFalso()
    requestId(req, res, vi.fn())
    expect(req.id).toBe('smoke-123')
  })

  it('descarta ids inválidos o demasiado largos', () => {
    const req = reqCon('x'.repeat(65))
    requestId(req, resFalso(), vi.fn())
    expect(req.id).not.toBe('x'.repeat(65))
    expect(req.id).toHaveLength(36)
  })
})
