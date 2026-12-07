import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BasePagination from '@/components/base/BasePagination.vue'

describe('BasePagination', () => {
  it('no se muestra si solo hay una página', () => {
    const wrapper = mount(BasePagination, { props: { pagina: 1, totalPaginas: 1 } })
    expect(wrapper.find('nav').exists()).toBe(false)
  })

  it('marca la página activa con aria-current', () => {
    const wrapper = mount(BasePagination, { props: { pagina: 2, totalPaginas: 3 } })
    const activo = wrapper.find('button[aria-current="page"]')
    expect(activo.text()).toBe('2')
  })

  it('deshabilita anterior en la primera página y siguiente en la última', async () => {
    const wrapper = mount(BasePagination, { props: { pagina: 1, totalPaginas: 3 } })
    const botones = wrapper.findAll('button')
    expect(botones[0].attributes('disabled')).toBeDefined()
    expect(botones[botones.length - 1].attributes('disabled')).toBeUndefined()
    await wrapper.setProps({ pagina: 3 })
    const botones2 = wrapper.findAll('button')
    expect(botones2[botones2.length - 1].attributes('disabled')).toBeDefined()
  })

  it('emite cambiar con la página destino', async () => {
    const wrapper = mount(BasePagination, { props: { pagina: 1, totalPaginas: 3 } })
    await wrapper.findAll('button')[2].trigger('click') // página 2
    expect(wrapper.emitted('cambiar')[0]).toEqual([2])
    const botones = wrapper.findAll('button')
    await botones[botones.length - 1].trigger('click') // siguiente
    expect(wrapper.emitted('cambiar')[1]).toEqual([2])
  })
})
