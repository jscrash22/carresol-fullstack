import { describe, expect, it, vi } from 'vitest'
import { cacheControl } from '../middleware/cacheControl.js'

function resFalso() {
  return { setHeader: vi.fn() }
}

describe('cacheControl', () => {
  it('marca no-store cuando hay Authorization', () => {
    const res = resFalso()
    cacheControl({ headers: { authorization: 'Bearer x' } }, res, vi.fn())
    expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'no-store')
  })

  it('no toca la caché de respuestas públicas', () => {
    const res = resFalso()
    const next = vi.fn()
    cacheControl({ headers: {} }, res, next)
    expect(res.setHeader).not.toHaveBeenCalled()
    expect(next).toHaveBeenCalledOnce()
  })
})
