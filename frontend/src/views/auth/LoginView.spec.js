import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '@/services/auth.service'
import { useCarritoStore } from '@/stores/carrito'
import LoginView from '@/views/auth/LoginView.vue'

const { push } = vi.hoisted(() => ({ push: vi.fn() }))

vi.mock('vue-router', () => ({
  useRoute: () => ({ query: { redirect: '/checkout' } }),
  useRouter: () => ({ push }),
}))
vi.mock('@/services/auth.service', () => ({
  login: vi.fn(),
  registro: vi.fn(),
  me: vi.fn(),
  solicitarReset: vi.fn(),
  restablecer: vi.fn(),
}))

describe('LoginView', () => {
  let pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    vi.clearAllMocks()
  })

  function montar() {
    return mount(LoginView, {
      global: {
        plugins: [pinia],
        stubs: { RouterLink: { template: '<a><slot /></a>' } },
      },
    })
  }

  it('muestra errores de validación dentro del formulario', async () => {
    const wrapper = montar()
    await wrapper.find('form').trigger('submit')
    expect(wrapper.text()).toContain('Correo electrónico inválido.')
    expect(wrapper.text()).toContain('Ingresa tu contraseña.')
    expect(authApi.login).not.toHaveBeenCalled()
  })

  it('muestra el error del backend (401) sin romper el formulario', async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      Object.assign(new Error('Credenciales inválidas.'), { status: 401 }),
    )
    const wrapper = montar()
    await wrapper.find('#login-email').setValue('ana@carresol.com')
    await wrapper.find('#login-password').setValue('mala')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.text()).toContain('Credenciales inválidas.')
    expect(push).not.toHaveBeenCalled()
  })

  it('mapea los detalles 422 a cada campo', async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      Object.assign(new Error('Revisa los campos'), {
        status: 422,
        detalles: [{ campo: 'email', mensaje: 'El correo no existe.' }],
      }),
    )
    const wrapper = montar()
    await wrapper.find('#login-email').setValue('ana@carresol.com')
    await wrapper.find('#login-password').setValue('Segura123')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('#login-email-error').text()).toBe('El correo no existe.')
  })

  it('al iniciar sesión sincroniza carrito y navega al destino', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      token: 'token',
      usuario: { id: 1, nombre: 'Ana', role: 'user' },
    })
    const wrapper = montar()
    const sincronizar = vi.spyOn(useCarritoStore(), 'sincronizarTrasLogin').mockResolvedValue([])
    await wrapper.find('#login-email').setValue('ana@carresol.com')
    await wrapper.find('#login-password').setValue('Segura123')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(sincronizar).toHaveBeenCalledOnce()
    expect(push).toHaveBeenCalledWith('/checkout')
  })

  it('guarda solo el correo como borrador de login', async () => {
    vi.mocked(authApi.login).mockRejectedValue(Object.assign(new Error('x'), { status: 401 }))
    const wrapper = montar()
    await wrapper.find('#login-email').setValue('ana@carresol.com')
    await wrapper.find('#login-password').setValue('secreta')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    const borrador = JSON.parse(sessionStorage.getItem('carresol_borrador_login'))
    expect(borrador).toEqual({ email: 'ana@carresol.com' })
    expect(JSON.stringify(borrador)).not.toContain('secreta')
  })
})
