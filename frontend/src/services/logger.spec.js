import { describe, expect, it, vi } from 'vitest'
import { crearLogger, sanearTexto } from '@/services/logger'

describe('logger', () => {
  it('redacta tokens y contraseñas del texto', () => {
    const texto = sanearTexto('Authorization: Bearer abc.def.ghi password="secreta" token: 12345')
    expect(texto).not.toContain('abc.def.ghi')
    expect(texto).not.toContain('secreta')
    expect(texto).not.toContain('12345')
    expect(texto).toContain('[REDACTADO]')
  })

  it('recorta textos largos', () => {
    expect(sanearTexto('x'.repeat(900), 100)).toHaveLength(100)
  })

  it('solo envía warn/error al backend', () => {
    const enviar = vi.fn()
    const logger = crearLogger({ enviar, nivelMinimo: 'debug' })
    logger.debug('depuración')
    logger.info('información')
    logger.warn('aviso')
    logger.error('error')
    expect(enviar).toHaveBeenCalledTimes(2)
    expect(enviar.mock.calls.map(([d]) => d.nivel)).toEqual(['warn', 'error'])
  })

  it('en producción ignora debug/info', () => {
    const enviar = vi.fn()
    const logger = crearLogger({ enviar, nivelMinimo: 'warn', produccion: true })
    logger.info('no debe salir')
    logger.warn('sí debe salir')
    expect(enviar).toHaveBeenCalledOnce()
  })

  it('deduplica el mismo mensaje dentro de la ventana', () => {
    const enviar = vi.fn()
    const logger = crearLogger({ enviar, ahora: () => 1000, dedupeMs: 60000 })
    logger.error('mismo error')
    logger.error('mismo error')
    logger.error('mismo error')
    expect(enviar).toHaveBeenCalledOnce()
  })

  it('aplica el límite de 5 envíos por minuto', () => {
    const enviar = vi.fn()
    let t = 0
    const logger = crearLogger({ enviar, ahora: () => t, dedupeMs: 0, maxPorMinuto: 5 })
    for (let i = 0; i < 8; i += 1) {
      t += 100
      logger.error(`error ${i}`)
    }
    expect(enviar).toHaveBeenCalledTimes(5)
  })

  it('solo adjunta origen y ruta saneados, nunca datos personales', () => {
    const enviar = vi.fn()
    const logger = crearLogger({ enviar, ahora: () => 1 })
    logger.error('falló', { origen: 'vue:render', ruta: '/cuenta', email: 'x@y.z', token: 'abc' })
    const datos = enviar.mock.calls[0][0]
    expect(datos).toEqual({ nivel: 'error', mensaje: 'falló', origen: 'vue:render', ruta: '/cuenta' })
  })
})
