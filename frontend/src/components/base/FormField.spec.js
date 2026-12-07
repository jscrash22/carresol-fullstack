import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import FormField from '@/components/base/FormField.vue'

describe('FormField', () => {
  it('asocia label, input y mensaje de error con aria-describedby', () => {
    const wrapper = mount(FormField, {
      props: { id: 'email', label: 'Correo', modeloValue: 'a@b.c', error: 'Correo inválido' },
    })
    const input = wrapper.find('#email')
    expect(wrapper.find('label').attributes('for')).toBe('email')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe('email-error')
    expect(wrapper.find('#email-error').text()).toBe('Correo inválido')
  })

  it('incluye la ayuda en aria-describedby y no marca inválido sin error', () => {
    const wrapper = mount(FormField, {
      props: { id: 'pass', label: 'Contraseña', ayuda: 'Mínimo 8', modeloValue: '' },
    })
    const input = wrapper.find('#pass')
    expect(input.attributes('aria-invalid')).toBe('false')
    expect(input.attributes('aria-describedby')).toBe('pass-ayuda pass-error')
  })

  it('emite update:modeloValue al escribir', async () => {
    const wrapper = mount(FormField, { props: { id: 'nombre', label: 'Nombre' } })
    await wrapper.find('#nombre').setValue('Ana')
    expect(wrapper.emitted('update:modeloValue')[0]).toEqual(['Ana'])
  })

  it('respeta tipo, maxlength, autocomplete y required', () => {
    const wrapper = mount(FormField, {
      props: {
        id: 'email',
        label: 'Correo',
        tipo: 'email',
        maxlength: 150,
        autocomplete: 'email',
        requerido: true,
      },
    })
    const input = wrapper.find('#email')
    expect(input.attributes('type')).toBe('email')
    expect(input.attributes('maxlength')).toBe('150')
    expect(input.attributes('autocomplete')).toBe('email')
    expect(input.attributes('required')).toBeDefined()
  })
})
