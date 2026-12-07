import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CartPanel from '@/components/carrito/CartPanel.vue'
import { useCarritoStore } from '@/stores/carrito'
import { useUiStore } from '@/stores/ui'

const { push } = vi.hoisted(() => ({ push: vi.fn() }))

vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }))

describe('CartPanel', () => {
  let pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    vi.clearAllMocks()
  })

  function montar() {
    return mount(CartPanel, {
      props: { abierto: true },
      global: { plugins: [pinia], stubs: { teleport: true } },
    })
  }

  function conItem() {
    useCarritoStore().items.push({
      varianteId: 1,
      productoId: 7,
      nombre: 'Anillo de prueba',
      precio: 10,
      cantidad: 1,
      stock: 5,
      material: 'Oro',
      medida: '7',
    })
  }

  it('con el carrito vacío avisa y no navega a login ni a checkout', async () => {
    const wrapper = montar()
    const toast = vi.spyOn(useUiStore(), 'toast')
    await wrapper.get('.panel-carrito__acciones .btn-dorado').trigger('click')
    expect(toast).toHaveBeenCalledWith(
      'Tu carrito está vacío: agrega productos antes de finalizar la compra.',
      'info',
    )
    expect(push).not.toHaveBeenCalled()
  })

  it('al pulsar un producto del carrito navega a su detalle', async () => {
    conItem()
    const wrapper = montar()
    await wrapper.get('.enlace-producto').trigger('click')
    expect(push).toHaveBeenCalledWith({ name: 'producto-detalle', params: { id: 7 } })
    expect(wrapper.emitted('cerrar')).toHaveLength(1)
  })
})
