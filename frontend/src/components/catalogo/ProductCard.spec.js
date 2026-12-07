import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ProductCard from '@/components/catalogo/ProductCard.vue'

const producto = {
  id: 1,
  nombre: 'Anillo Aurora',
  descripcion: 'Anillo de oro',
  categoria: 'anillos',
  categoriaNombre: 'Anillos',
  stock: 2,
  imagen: 'assets/img/anillos/a.jpg',
  alt: 'Anillo dorado',
  variantes: [
    { id: 1, precio: 480, stock: 2 },
    { id: 2, precio: 520, stock: 1 },
  ],
}

describe('ProductCard', () => {
  it('muestra nombre, categoría, rango de precio y stock', () => {
    const wrapper = mount(ProductCard, { props: { producto } })
    expect(wrapper.text()).toContain('Anillo Aurora')
    expect(wrapper.text()).toContain('Anillos')
    expect(wrapper.text()).toContain('$480.00 – $520.00')
    expect(wrapper.text()).toContain('Quedan 2')
    expect(wrapper.text()).toContain('2 variantes')
  })

  it('emite ver al pulsar la tarjeta o el botón', async () => {
    const wrapper = mount(ProductCard, { props: { producto } })
    await wrapper.find('.card__imagen-btn').trigger('click')
    await wrapper.find('.acciones .btn-dorado').trigger('click')
    expect(wrapper.emitted('ver')).toHaveLength(2)
    expect(wrapper.emitted('ver')[0][0]).toMatchObject({ id: 1 })
  })

  it('el botón de favorito refleja aria-pressed y emite', async () => {
    const wrapper = mount(ProductCard, { props: { producto, favorito: true } })
    const boton = wrapper.find('.btn-fav')
    expect(boton.attributes('aria-pressed')).toBe('true')
    expect(boton.text()).toBe('♥')
    await boton.trigger('click')
    expect(wrapper.emitted('alternar-favorito')).toHaveLength(1)
  })

  it('en modo favoritos muestra Quitar en vez del corazón', async () => {
    const wrapper = mount(ProductCard, { props: { producto, modoFavoritos: true } })
    expect(wrapper.find('.btn-fav').exists()).toBe(false)
    await wrapper.find('.btn-mini.btn-rojo').trigger('click')
    expect(wrapper.emitted('alternar-favorito')).toHaveLength(1)
  })
})
