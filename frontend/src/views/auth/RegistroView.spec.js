import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '@/services/auth.service'
import { useCarritoStore } from '@/stores/carrito'
import RegistroView from '@/views/auth/RegistroView.vue'

const { push } = vi.hoisted(() => ({ push: vi.fn() }))

vi.mock('vue-router', () => ({
  useRoute: () => ({ query: {} }),
  useRouter: () => ({ push }),
}))
vi.mock('@/services/auth.service', () => ({
  login: vi.fn(),
  registro: vi.fn(),
  me: vi.fn(),
  solicitarReset: vi.fn(),
  restablecer: vi.fn(),
}))

describe('RegistroView', () => {
  let pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    vi.clearAllMocks()
  })

  function montar() {
    return mount(RegistroView, {
      global: {
        plugins: [pinia],
        stubs: { RouterLink: { template: '<a><slot /></a>' } },
      },
    })
  }

  it('valida nombre, correo y contraseña fuerte', async () => {
    const wrapper = montar()
    await wrapper.find('#reg-nombre').setValue('Al')
    await wrapper.find('#reg-email').setValue('mal')
    await wrapper.find('#reg-password').setValue('debil')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.text()).toContain('al menos 3 caracteres')
    expect(wrapper.text()).toContain('Correo electrónico inválido.')
    expect(wrapper.text()).toContain('Contraseña débil')
    expect(authApi.registro).not.toHaveBeenCalled()
  })

  it('muestra el 409 de correo duplicado en el campo email', async () => {
    vi.mocked(authApi.registro).mockRejectedValue(
      Object.assign(new Error('Ya existe una cuenta con ese correo electrónico.'), { status: 409 }),
    )
    const wrapper = montar()
    await wrapper.find('#reg-nombre').setValue('Ana Pérez')
    await wrapper.find('#reg-email').setValue('ana@carresol.com')
    await wrapper.find('#reg-password').setValue('Segura123')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('#reg-email-error').text()).toContain('Ya existe una cuenta')
    expect(push).not.toHaveBeenCalled()
  })

  it('al registrar guarda aviso global, sincroniza y navega', async () => {
    vi.mocked(authApi.registro).mockResolvedValue({
      token: 'token',
      usuario: { id: 2, nombre: 'Luis', role: 'user' },
    })
    const wrapper = montar()
    const sincronizar = vi.spyOn(useCarritoStore(), 'sincronizarTrasLogin').mockResolvedValue([])
    await wrapper.find('#reg-nombre').setValue('Luis Gómez')
    await wrapper.find('#reg-email').setValue('luis@carresol.com')
    await wrapper.find('#reg-password').setValue('Segura123')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(sincronizar).toHaveBeenCalledOnce()
    expect(push).toHaveBeenCalledWith('/catalogo')
    expect(sessionStorage.getItem('carresol_aviso_global')).toContain('Usuario creado')
  })

  it('el medidor muestra los requisitos cumplidos', async () => {
    const wrapper = montar()
    await wrapper.find('#reg-password').setValue('Segura123')
    expect(wrapper.text()).toContain('✓ Al menos 8 caracteres')
    expect(wrapper.text()).toContain('✓ Un número')
  })
})
