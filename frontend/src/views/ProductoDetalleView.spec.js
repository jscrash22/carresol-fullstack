import { flushPromises, shallowMount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import * as productosApi from '@/services/productos.service'
import ProductoDetalleView from '@/views/ProductoDetalleView.vue'

vi.mock('@/services/productos.service', () => ({
  listar: vi.fn(),
  obtener: vi.fn(),
}))

describe('ProductoDetalleView', () => {
  let pinia
  let router

  beforeEach(async () => {
    pinia = createPinia()
    setActivePinia(pinia)
    vi.clearAllMocks()
    vi.mocked(productosApi.obtener).mockImplementation(async (id) => ({
      id: Number(id),
      nombre: `Producto ${id}`,
      variantes: [],
      imagenes: [],
    }))
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/producto/:id', name: 'producto-detalle', component: ProductoDetalleView },
        { path: '/catalogo', name: 'catalogo', component: { template: '<div />' } },
      ],
    })
    await router.push('/producto/1')
    await router.isReady()
  })

  function montar() {
    return shallowMount(ProductoDetalleView, { global: { plugins: [pinia, router] } })
  }

  it('carga el producto al entrar', async () => {
    montar()
    await flushPromises()
    expect(productosApi.obtener).toHaveBeenCalledWith('1')
  })

  it('recarga al cambiar de producto sin salir de la vista', async () => {
    const wrapper = montar()
    await flushPromises()
    expect(wrapper.text()).toContain('Producto 1')

    await router.push('/producto/2')
    await flushPromises()
    expect(productosApi.obtener).toHaveBeenLastCalledWith('2')
    expect(wrapper.text()).toContain('Producto 2')
  })
})
