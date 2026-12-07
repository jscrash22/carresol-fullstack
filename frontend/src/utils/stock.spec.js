import { describe, expect, it } from 'vitest'
import { etiquetaStock } from '@/utils/stock'

describe('stock', () => {
  it('marca agotado con 0 o negativo', () => {
    expect(etiquetaStock(0)).toMatchObject({ texto: 'Agotado', agotado: true })
    expect(etiquetaStock(-2)).toMatchObject({ texto: 'Agotado', agotado: true })
  })

  it('avisa cuando queda poco (≤ mínimo)', () => {
    expect(etiquetaStock(3, 5)).toMatchObject({ texto: 'Quedan 3', clase: 'stock-bajo' })
    expect(etiquetaStock(5)).toMatchObject({ texto: 'Quedan 5' })
  })

  it('muestra stock normal por encima del mínimo', () => {
    expect(etiquetaStock(12)).toMatchObject({ texto: 'Stock: 12', clase: '', agotado: false })
  })

  it('usa 5 cuando el mínimo no es válido', () => {
    expect(etiquetaStock(5, 0).texto).toBe('Quedan 5')
    expect(etiquetaStock(6, null).texto).toBe('Stock: 6')
  })
})
