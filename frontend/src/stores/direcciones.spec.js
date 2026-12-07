import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as direccionesApi from '@/services/direcciones.service'
import { useDireccionesStore } from '@/stores/direcciones'

vi.mock('@/services/direcciones.service', () => ({
  listar: vi.fn(),
  crear: vi.fn(),
  actualizar: vi.fn(),
  eliminar: vi.fn(),
}))

const direccion = { id: 1, alias: 'Casa', ciudad: 'Quito', esPredeterminada: false }

describe('store direcciones', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('carga, crea y recarga la lista', async () => {
    vi.mocked(direccionesApi.listar).mockResolvedValue([direccion])
    const store = useDireccionesStore()
    await store.cargar()
    expect(store.lista).toHaveLength(1)

    vi.mocked(direccionesApi.crear).mockResolvedValue({ id: 2, alias: 'Oficina' })
    vi.mocked(direccionesApi.listar).mockResolvedValue([direccion, { id: 2, alias: 'Oficina' }])
    const creada = await store.crear({ alias: 'Oficina' })
    expect(creada.id).toBe(2)
    expect(store.lista).toHaveLength(2)
  })

  it('elimina de la lista tras borrar en la API', async () => {
    vi.mocked(direccionesApi.listar).mockResolvedValue([direccion])
    vi.mocked(direccionesApi.eliminar).mockResolvedValue({})
    const store = useDireccionesStore()
    await store.cargar()
    await store.eliminar(1)
    expect(direccionesApi.eliminar).toHaveBeenCalledWith(1)
    expect(store.lista).toHaveLength(0)
  })

  it('marca una dirección como predeterminada', async () => {
    vi.mocked(direccionesApi.actualizar).mockResolvedValue({})
    vi.mocked(direccionesApi.listar).mockResolvedValue([{ ...direccion, esPredeterminada: true }])
    const store = useDireccionesStore()
    await store.predeterminar(direccion)
    expect(direccionesApi.actualizar).toHaveBeenCalledWith(1, { esPredeterminada: true })
  })

  it('guarda el error de carga en el estado', async () => {
    vi.mocked(direccionesApi.listar).mockRejectedValue(new Error('sin red'))
    const store = useDireccionesStore()
    await expect(store.cargar()).rejects.toThrow('sin red')
    expect(store.error.message).toBe('sin red')
    expect(store.cargando).toBe(false)
  })
})
