import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import EditorVariantes from '@/components/admin/EditorVariantes.vue'

const materiales = [
  { id: 1, nombre: 'Oro 18k' },
  { id: 2, nombre: 'Plata' },
]

describe('EditorVariantes', () => {
  it('arranca con una fila vacía si no hay variantes', () => {
    const wrapper = mount(EditorVariantes, { props: { materiales } })
    expect(wrapper.findAll('.fila-variante:not(.fila-variante--cabecera)')).toHaveLength(1)
  })

  it('devuelve valores numéricos normalizados', () => {
    const wrapper = mount(EditorVariantes, {
      props: {
        materiales,
        iniciales: [
          { id: 5, materialId: 2, tipoMedida: 'talla', medida: ' 8 ', precio: '120.5', stock: '2', stockMinimo: '1' },
        ],
      },
    })
    expect(wrapper.vm.valores()).toEqual([
      { id: 5, materialId: 2, tipoMedida: 'talla', medida: '8', precio: 120.5, stock: 2, stockMinimo: 1 },
    ])
  })

  it('valida medida, precio y stock', async () => {
    const wrapper = mount(EditorVariantes, { props: { materiales } })
    expect(wrapper.vm.validar()).toMatch(/medida/)
    await wrapper.find('input[aria-label="Medida o talla de la variante"]').setValue('7')
    expect(wrapper.vm.validar()).toMatch(/precio/)
    await wrapper.find('input[aria-label="Precio de la variante"]').setValue('100')
    expect(wrapper.vm.validar()).toBeNull()
  })

  it('añade y quita filas', async () => {
    const wrapper = mount(EditorVariantes, { props: { materiales } })
    await wrapper.find('button[aria-label="Añadir otra variante al producto"]').trigger('click')
    expect(wrapper.findAll('.fila-variante:not(.fila-variante--cabecera)')).toHaveLength(2)
    await wrapper.find('button[aria-label="Quitar esta variante"]').trigger('click')
    expect(wrapper.findAll('.fila-variante:not(.fila-variante--cabecera)')).toHaveLength(1)
  })
})
