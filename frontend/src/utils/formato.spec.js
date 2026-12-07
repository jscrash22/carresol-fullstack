import { describe, expect, it } from 'vitest'
import { formatearFecha, formatearPrecio } from '@/utils/formato'

describe('formato', () => {
  it('formatea precios válidos con dos decimales', () => {
    expect(formatearPrecio(480)).toBe('$480.00')
    expect(formatearPrecio('12.5')).toBe('$12.50')
  })

  it('devuelve $0.00 para valores inválidos o no positivos', () => {
    expect(formatearPrecio(0)).toBe('$0.00')
    expect(formatearPrecio(-3)).toBe('$0.00')
    expect(formatearPrecio('abc')).toBe('$0.00')
  })

  it('formatea fechas y tolera valores vacíos o inválidos', () => {
    expect(formatearFecha(null)).toBe('—')
    expect(formatearFecha('no-es-fecha')).toBe('—')
    expect(formatearFecha('2026-12-07T10:00:00.000Z')).not.toBe('—')
  })
})
