import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MainLayout from '@/layouts/MainLayout.vue'

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn() }),
  RouterLink: { template: '<a><slot /></a>' },
  RouterView: { template: '<div />' },
}))

describe('MainLayout · menú móvil', () => {
  let pinia
  let wrapper

  const menu = () => wrapper.find('#menu-principal')
  const boton = () => wrapper.find('.btn-hamburguesa')

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    wrapper = mount(MainLayout, { global: { plugins: [pinia] } })
  })

  afterEach(() => wrapper.unmount())

  it('carga con el menú cerrado y las ARIA correctas', () => {
    expect(menu().classes()).not.toContain('abierto')
    expect(boton().attributes('aria-expanded')).toBe('false')
    expect(boton().attributes('aria-controls')).toBe('menu-principal')
  })

  it('abre y cierra con el botón ☰', async () => {
    await boton().trigger('click')
    expect(menu().classes()).toContain('abierto')
    expect(boton().attributes('aria-expanded')).toBe('true')
    await boton().trigger('click')
    expect(menu().classes()).not.toContain('abierto')
    expect(boton().attributes('aria-expanded')).toBe('false')
  })

  it('se cierra al navegar (clic en un enlace del menú)', async () => {
    await boton().trigger('click')
    await menu().find('a').trigger('click')
    expect(menu().classes()).not.toContain('abierto')
    expect(boton().attributes('aria-expanded')).toBe('false')
  })

  it('se cierra con Escape y al tocar fuera del menú', async () => {
    await boton().trigger('click')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(menu().classes()).not.toContain('abierto')

    await boton().trigger('click')
    document.body.click()
    await wrapper.vm.$nextTick()
    expect(menu().classes()).not.toContain('abierto')
  })
})
