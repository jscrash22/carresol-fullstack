import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import EditorImagenes from '@/components/admin/EditorImagenes.vue'

describe('EditorImagenes', () => {
  it('arranca con una fila principal', () => {
    const wrapper = mount(EditorImagenes)
    const valores = wrapper.vm.valores()
    expect(valores).toHaveLength(1)
    expect(valores[0].esPrincipal).toBe(true)
  })

  it('rechaza URLs peligrosas y exige texto alternativo', async () => {
    const wrapper = mount(EditorImagenes)
    await wrapper.find('input[aria-label="URL de la imagen"]').setValue('javascript:alert(1)')
    await wrapper.find('input[aria-label="Texto alternativo de la imagen"]').setValue('Anillo')
    expect(wrapper.vm.validar()).toMatch(/no permitida/)

    await wrapper.find('input[aria-label="URL de la imagen"]').setValue('assets/img/anillos/a.jpg')
    await wrapper.find('input[aria-label="Texto alternativo de la imagen"]').setValue('')
    expect(wrapper.vm.validar()).toMatch(/texto alternativo/)
  })

  it('acepta assets/img y https con alt y principal única', async () => {
    const wrapper = mount(EditorImagenes)
    await wrapper.find('input[aria-label="URL de la imagen"]').setValue('assets/img/anillos/a.jpg')
    await wrapper.find('input[aria-label="Texto alternativo de la imagen"]').setValue('Anillo dorado')
    expect(wrapper.vm.validar()).toBeNull()
  })

  it('solo permite una imagen principal', async () => {
    const wrapper = mount(EditorImagenes, {
      props: {
        producto: {
          imagenes: [
            { url: 'assets/img/a.jpg', altText: 'A', esPrincipal: true },
            { url: 'assets/img/b.jpg', altText: 'B', esPrincipal: false },
          ],
        },
      },
    })
    const radios = wrapper.findAll('input[type="radio"]')
    await radios[1].trigger('change')
    const valores = wrapper.vm.valores()
    expect(valores.filter((i) => i.esPrincipal)).toHaveLength(1)
    expect(valores[1].esPrincipal).toBe(true)
  })
})
