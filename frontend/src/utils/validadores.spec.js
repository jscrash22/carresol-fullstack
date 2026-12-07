import { describe, expect, it } from 'vitest'
import {
  esCantidadValida,
  esCedulaValida,
  esEmailValido,
  esMensajeValido,
  esNombreValido,
  esPrecioValido,
  esRucValido,
  esTelefonoValido,
  fuerzaPassword,
  normalizarTexto,
  validarPassword,
} from '@/utils/validadores'

describe('validadores', () => {
  it('normaliza espacios y recorta', () => {
    expect(normalizarTexto('  Ana   María  ')).toBe('Ana María')
    expect(normalizarTexto(null)).toBe('')
  })

  it('valida correos', () => {
    expect(esEmailValido('cliente@carresol.com')).toBe(true)
    expect(esEmailValido('mal-correo')).toBe(false)
    expect(esEmailValido('a@b')).toBe(false)
  })

  it('valida nombres por longitud', () => {
    expect(esNombreValido('Ana')).toBe(true)
    expect(esNombreValido('Al')).toBe(false)
    expect(esNombreValido('x'.repeat(81))).toBe(false)
  })

  it('valida teléfono opcional/obligatorio', () => {
    expect(esTelefonoValido('')).toBe(true)
    expect(esTelefonoValido('', { obligatorio: true })).toBe(false)
    expect(esTelefonoValido('0991234567')).toBe(true)
    expect(esTelefonoValido('123')).toBe(false)
  })

  it('valida mensajes de 10 a 500', () => {
    expect(esMensajeValido('Hola, quiero información')).toBe(true)
    expect(esMensajeValido('corto')).toBe(false)
    expect(esMensajeValido('x'.repeat(501))).toBe(false)
  })

  it('valida cédula ecuatoriana con dígito verificador', () => {
    // 1710034065 es una cédula de ejemplo con checksum correcto.
    expect(esCedulaValida('1710034065')).toBe(true)
    expect(esCedulaValida('1710034066')).toBe(false)
    expect(esCedulaValida('9910034065')).toBe(false)
    expect(esCedulaValida('123')).toBe(false)
  })

  it('valida RUC de 13 dígitos', () => {
    expect(esRucValido('1710034065001')).toBe(true)
    expect(esRucValido('1791234567001')).toBe(true)
    expect(esRucValido('179123456700')).toBe(false)
    expect(esRucValido('9910034065001')).toBe(false)
  })

  it('valida contraseña fuerte y su fuerza', () => {
    expect(validarPassword('Segura123')).toBe(true)
    expect(validarPassword('debil')).toBe(false)
    expect(fuerzaPassword('Segura123')).toBe(4)
    expect(fuerzaPassword('abc')).toBe(1)
  })

  it('valida cantidades enteras y precios', () => {
    expect(esCantidadValida(2, 5)).toBe(true)
    expect(esCantidadValida(6, 5)).toBe(false)
    expect(esCantidadValida(1.5)).toBe(false)
    expect(esCantidadValida(0)).toBe(false)
    expect(esPrecioValido(0)).toBe(true)
    expect(esPrecioValido(-1)).toBe(false)
    expect(esPrecioValido('abc')).toBe(false)
  })
})
