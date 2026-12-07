import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import VariantSelector from '@/components/catalogo/VariantSelector.vue'

const variantes = [
  { id: 1, materialId: 1, material: 'Oro 18k', medida: '7', tipoMedida: 'talla', precio: 100, stock: 3, sku: 'A-1' },
  { id: 2, materialId: 1, material: 'Oro 18k', medida: '8', tipoMedida: 'talla', precio: 110, stock: 1, sku: 'A-2' },
  { id: 3, materialId: 2, material: 'Plata', medida: '7', tipoMedida: 'talla', precio: 50, stock: 0, sku: 'B-1' },
]

describe('VariantSelector', () => {
  it('agrupa por material y muestra la variante seleccionada', () => {
    const wrapper = mount(VariantSelector, { props: { variantes } })
    const opcionesMaterial = wrapper.findAll('#detalle-material option')
    expect(opcionesMaterial).toHaveLength(2)
    expect(wrapper.text()).toContain('$100.00')
    expect(wrapper.text()).toContain('SKU: A-1')
    expect(wrapper.text()).toContain('Quedan 3')
  })

  it('al cambiar de medida actualiza precio y stock', async () => {
    const wrapper = mount(VariantSelector, { props: { variantes } })
    await wrapper.find('#detalle-medida').setValue('2')
    expect(wrapper.text()).toContain('$110.00')
    expect(wrapper.text()).toContain('Quedan 1')
  })

  it('deshabilita el alta si la variante está agotada', async () => {
    const wrapper = mount(VariantSelector, { props: { variantes } })
    await wrapper.find('#detalle-material').setValue('2')
    expect(wrapper.find('button[type="submit"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('button[type="submit"]').text()).toBe('Agotado')
  })

  it('emite agregar con la variante y la cantidad válidas', async () => {
    const wrapper = mount(VariantSelector, { props: { variantes } })
    await wrapper.find('#detalle-cantidad').setValue(2)
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('agregar')).toHaveLength(1)
    expect(wrapper.emitted('agregar')[0][0]).toMatchObject({ id: 1 })
    expect(wrapper.emitted('agregar')[0][1]).toBe(2)
  })

  it('no emite y muestra error si la cantidad supera el stock', async () => {
    const wrapper = mount(VariantSelector, { props: { variantes } })
    await wrapper.find('#detalle-cantidad').setValue(5)
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('agregar')).toBeUndefined()
    expect(wrapper.find('#detalle-error-cantidad').text()).toMatch(/Solo hay 3 unidades/)
  })

  it('descuenta lo que ya está en el carrito del máximo agregable', () => {
    const wrapper = mount(VariantSelector, {
      props: { variantes, itemsCarrito: [{ varianteId: 1, cantidad: 2 }] },
    })
    expect(wrapper.text()).toContain('Ya tienes 2 en tu carrito')
    expect(wrapper.find('button[type="button"].btn-mini').text()).toContain('(1)')
  })
})
