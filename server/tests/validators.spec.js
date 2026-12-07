import { describe, expect, it } from 'vitest'
import { CATEGORIAS, cedulaValida, urlImagenValida } from '../middleware/validators.js'

describe('validators (funciones puras)', () => {
  it('acepta una cédula ecuatoriana válida', () => {
    expect(cedulaValida('1710034065')).toBe(true)
  })

  it('rechaza cédulas con dígito verificador incorrecto o formato inválido', () => {
    expect(cedulaValida('1710034066')).toBe(false)
    expect(cedulaValida('123')).toBe(false)
    expect(cedulaValida('9910034065')).toBe(false) // provincia inexistente
    expect(cedulaValida('1760034065')).toBe(false) // tercer dígito >= 6
    expect(cedulaValida('abcdefghij')).toBe(false)
  })

  it('permite rutas assets/img y URLs https', () => {
    expect(urlImagenValida('assets/img/anillos/a.jpg')).toBe(true)
    expect(urlImagenValida('https://cdn.ejemplo.com/a.jpg')).toBe(true)
  })

  it('bloquea javascript:, data:, http:, //, .. y textos largos', () => {
    expect(urlImagenValida('javascript:alert(1)')).toBe(false)
    expect(urlImagenValida('data:image/png;base64,xx')).toBe(false)
    expect(urlImagenValida('http://inseguro/a.jpg')).toBe(false)
    expect(urlImagenValida('//otro-origen/a.jpg')).toBe(false)
    expect(urlImagenValida('assets/img/../../secreto')).toBe(false)
    expect(urlImagenValida(`assets/img/${'x'.repeat(400)}.jpg`)).toBe(false)
    expect(urlImagenValida('')).toBe(false)
  })

  it('mantiene las 5 categorías del catálogo', () => {
    expect(CATEGORIAS).toEqual(['relojes', 'collares', 'pulseras', 'anillos', 'aretes'])
  })
})
