import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AddressForm from '@/components/cuenta/AddressForm.vue'

function opciones(wrapper, id) {
  return wrapper.findAll(`datalist#${id} option`).map((o) => o.attributes('value'))
}

describe('AddressForm · provincias y ciudades', () => {
  it('ofrece el listado de provincias del Ecuador', () => {
    const wrapper = mount(AddressForm)
    const provincias = opciones(wrapper, 'dir-lista-provincias')
    expect(provincias).toHaveLength(24)
    expect(provincias).toContain('Pichincha')
    expect(provincias).toContain('Azuay')
    expect(wrapper.get('#dir-provincia').attributes('list')).toBe('dir-lista-provincias')
    expect(wrapper.get('#dir-ciudad').attributes('list')).toBe('dir-lista-ciudades')
  })

  it('filtra las ciudades según la provincia escrita', async () => {
    const wrapper = mount(AddressForm)
    expect(opciones(wrapper, 'dir-lista-ciudades')).toContain('Quito')

    await wrapper.get('#dir-provincia').setValue('Azuay')
    const deAzuay = opciones(wrapper, 'dir-lista-ciudades')
    expect(deAzuay).toContain('Cuenca')
    expect(deAzuay).not.toContain('Quito')

    // También con minúsculas y sin tildes.
    await wrapper.get('#dir-provincia').setValue('pichincha')
    expect(opciones(wrapper, 'dir-lista-ciudades')).toContain('Quito')
  })
})
