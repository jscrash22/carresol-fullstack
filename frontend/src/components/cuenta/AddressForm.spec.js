import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AddressForm from '@/components/cuenta/AddressForm.vue'

const completa = {
  alias: 'Casa',
  destinatario: 'Ana Pérez',
  telefono: '0991234567',
  provincia: 'Pichincha',
  ciudad: 'Quito',
  callePrincipal: 'Av. Siempre Viva',
  numeracion: 'N12-34',
  calleSecundaria: '',
  referencia: '',
  codigoPostal: '',
  esPredeterminada: false,
}

function montar(props = {}) {
  return mount(AddressForm, { props: { prefijo: 'dir', ...props } })
}

describe('AddressForm', () => {
  it('valida los campos obligatorios antes de emitir', async () => {
    const wrapper = montar()
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('guardar')).toBeUndefined()
    expect(wrapper.text()).toContain('El alias admite entre 2 y 40 caracteres.')
    expect(wrapper.text()).toContain('El teléfono debe tener el formato 0XXXXXXXXX.')
  })

  it('emite datos normalizados cuando todo es válido', async () => {
    const wrapper = montar()
    for (const [campo, valor] of Object.entries(completa)) {
      const selector = campo === 'esPredeterminada' ? '#dir-esPredeterminada' : `#dir-${campo}`
      if (campo === 'esPredeterminada') continue
      await wrapper.find(selector).setValue(valor)
    }
    await wrapper.find('form').trigger('submit')
    const datos = wrapper.emitted('guardar')[0][0]
    expect(datos).toMatchObject({
      alias: 'Casa',
      destinatario: 'Ana Pérez',
      telefono: '0991234567',
      ciudad: 'Quito',
      calleSecundaria: null,
      esPredeterminada: false,
    })
  })

  it('precarga los datos al editar y emite cancelar', async () => {
    const wrapper = montar({ direccion: { ...completa, id: 3, esPredeterminada: true } })
    expect(wrapper.find('#dir-alias').element.value).toBe('Casa')
    expect(wrapper.find('#dir-esPredeterminada').element.checked).toBe(true)
    await wrapper.find('button[type="button"]').trigger('click')
    expect(wrapper.emitted('cancelar')).toHaveLength(1)
  })

  it('marca aria-invalid y el mensaje del campo al salir', async () => {
    const wrapper = montar()
    await wrapper.find('#dir-telefono').setValue('123')
    await wrapper.find('#dir-telefono').trigger('blur')
    expect(wrapper.find('#dir-telefono').attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('#error-dir-telefono').text()).toContain('0XXXXXXXXX')
  })
})
