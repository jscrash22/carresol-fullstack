import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as configApi from '@/services/config.service'
import { IVA_FALLBACK, useConfigStore } from '@/stores/config'

vi.mock('@/services/config.service', () => ({ publica: vi.fn() }))

describe('store config', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('carga IVA, envío y moneda desde la API', async () => {
    vi.mocked(configApi.publica).mockResolvedValue({ ivaPorcentaje: 15, costoEnvioDefault: 8, moneda: 'USD' })
    const config = useConfigStore()
    await config.cargar()
    expect(config.iva).toBeCloseTo(0.15)
    expect(config.envio).toBe(8)
    expect(config.cargada).toBe(true)
  })

  it('mantiene valores por defecto si la API falla', async () => {
    vi.mocked(configApi.publica).mockRejectedValue(new Error('sin red'))
    const config = useConfigStore()
    await config.cargar()
    expect(config.iva).toBe(IVA_FALLBACK)
    expect(config.envio).toBe(10)
    expect(config.cargada).toBe(true)
  })
})
