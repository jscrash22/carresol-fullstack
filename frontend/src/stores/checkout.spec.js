import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as pedidosApi from '@/services/pedidos.service'
import { useCarritoStore } from '@/stores/carrito'
import { useCheckoutStore } from '@/stores/checkout'

vi.mock('@/services/pedidos.service', () => ({
  confirmar: vi.fn(),
  misPedidos: vi.fn(),
  detalle: vi.fn(),
  cancelar: vi.fn(),
}))

const variante = { id: 5, material: 'Oro', medida: '7', precio: 100, stock: 3 }

describe('store checkout', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('guarda, restaura y limpia el borrador en sessionStorage', () => {
    const checkout = useCheckoutStore()
    checkout.inicializar()
    checkout.guardarBorrador({ direccionId: 2, metodoPago: 'tarjeta' })
    checkout.irA(2)
    expect(sessionStorage.getItem('carresol_borrador_checkout')).toContain('"direccionId":2')
    expect(sessionStorage.getItem('carresol_paso_checkout')).toBe('2')

    setActivePinia(createPinia())
    const otro = useCheckoutStore()
    otro.inicializar()
    expect(otro.borrador.direccionId).toBe(2)
    expect(otro.paso).toBe(2)
    otro.limpiar()
    expect(sessionStorage.getItem('carresol_borrador_checkout')).toBeNull()
    expect(sessionStorage.getItem('carresol_paso_checkout')).toBeNull()
  })

  it('al confirmar: crea el pedido, vacía el carrito, limpia borrador y pasa al paso 4', async () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    carrito.agregar(variante, { producto: { id: 1, nombre: 'Anillo' } })
    const checkout = useCheckoutStore()
    checkout.inicializar()
    checkout.guardarBorrador({ direccionId: 1 })
    vi.mocked(pedidosApi.confirmar).mockResolvedValue({ id: 9, numeroPedido: 'P-9', total: 115 })

    const pedido = await checkout.confirmar({ direccionId: 1, metodoPago: 'tarjeta' })

    expect(pedidosApi.confirmar).toHaveBeenCalledWith([{ varianteId: 5, cantidad: 1 }], {
      direccionId: 1,
      metodoPago: 'tarjeta',
    })
    expect(pedido.numeroPedido).toBe('P-9')
    expect(carrito.items).toHaveLength(0)
    expect(checkout.paso).toBe(4)
    expect(checkout.pedido.numeroPedido).toBe('P-9')
    expect(sessionStorage.getItem('carresol_borrador_checkout')).toBeNull()
  })

  it('si el servidor rechaza, conserva carrito y borrador para reintentar', async () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    carrito.agregar(variante, { producto: { id: 1, nombre: 'Anillo' } })
    const checkout = useCheckoutStore()
    checkout.inicializar()
    checkout.guardarBorrador({ direccionId: 1 })
    vi.mocked(pedidosApi.confirmar).mockRejectedValue(new Error('Stock insuficiente'))

    await expect(checkout.confirmar({ direccionId: 1 })).rejects.toThrow('Stock insuficiente')
    expect(carrito.items).toHaveLength(1)
    expect(checkout.borrador.direccionId).toBe(1)
    expect(checkout.error.message).toBe('Stock insuficiente')
    expect(checkout.procesando).toBe(false)
  })
})
