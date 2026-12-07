import { describe, expect, it } from 'vitest'
import { calcularTotales } from '../utils/calcularTotales.js'

describe('calcularTotales', () => {
  it('suma envío antes del IVA: 100 + 10 → IVA 15% = 16.5, total 126.5', () => {
    const t = calcularTotales({ subtotal: 100, costoEnvio: 10, ivaPorcentaje: 15 })
    expect(Number(t.baseImponible)).toBe(110)
    expect(Number(t.ivaValor)).toBe(16.5)
    expect(Number(t.total)).toBe(126.5)
  })

  it('con todo en cero devuelve cero', () => {
    const t = calcularTotales({})
    expect(Number(t.total)).toBe(0)
    expect(Number(t.ivaValor)).toBe(0)
  })

  it('acepta strings (valores de la BD) y conserva precisión decimal', () => {
    const t = calcularTotales({ subtotal: '100.50', costoEnvio: '10', ivaPorcentaje: '15' })
    expect(Number(t.total)).toBeCloseTo(127.075, 5)
  })

  it('aplica el IVA por defecto del 15% si no se indica', () => {
    const t = calcularTotales({ subtotal: 200 })
    expect(Number(t.ivaValor)).toBe(30)
    expect(Number(t.total)).toBe(230)
  })
})
