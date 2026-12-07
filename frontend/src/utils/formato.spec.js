import { describe, expect, it } from 'vitest'
import { formatearFecha, formatearPrecio, rangoPrecios } from '@/utils/formato'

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

  it('calcula el rango de precios de las variantes', () => {
    expect(rangoPrecios({ variantes: [{ precio: 480 }, { precio: 520 }] })).toBe('$480.00 – $520.00')
    expect(rangoPrecios({ variantes: [{ precio: 100 }, { precio: 100 }] })).toBe('$100.00')
    expect(rangoPrecios({ precio: 75 })).toBe('$75.00')
  })
})
