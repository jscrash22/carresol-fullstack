import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '@/services/auth.service'
import { useAuthStore } from '@/stores/auth'
import { guardarSesion, leerSesion } from '@/utils/sesion'

vi.mock('@/services/auth.service', () => ({
  login: vi.fn(),
  registro: vi.fn(),
  me: vi.fn(),
  solicitarReset: vi.fn(),
  restablecer: vi.fn(),
}))

function tokenConExp(exp) {
  const codificar = (o) => btoa(JSON.stringify(o)).replace(/=+$/, '')
  return `${codificar({ alg: 'HS256' })}.${codificar({ exp, sub: 1 })}.firma`
}

describe('store auth', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('inicia sesión, guarda token/usuario y marca autenticado', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      token: tokenConExp(Math.floor(Date.now() / 1000) + 3600),
      usuario: { id: 1, nombre: 'Ana', role: 'admin' },
    })
    const auth = useAuthStore()
    await auth.iniciarSesion('ana@carresol.com', 'Segura123')
    expect(auth.estaAutenticado).toBe(true)
    expect(auth.esAdmin).toBe(true)
    expect(leerSesion()?.usuario?.nombre).toBe('Ana')
  })

  it('no guarda nada si el login falla', async () => {
    vi.mocked(authApi.login).mockRejectedValue(new Error('Credenciales inválidas'))
    const auth = useAuthStore()
    await expect(auth.iniciarSesion('x@y.z', 'mala')).rejects.toThrow('Credenciales inválidas')
    expect(auth.estaAutenticado).toBe(false)
    expect(leerSesion()).toBeNull()
  })

  it('registra y adopta el token devuelto por el backend', async () => {
    vi.mocked(authApi.registro).mockResolvedValue({
      token: tokenConExp(Math.floor(Date.now() / 1000) + 3600),
      usuario: { id: 2, nombre: 'Luis', role: 'user' },
    })
    const auth = useAuthStore()
    const usuario = await auth.registrar({ nombre: 'Luis', email: 'l@u.com', password: 'Segura123' })
    expect(usuario.role).toBe('user')
    expect(auth.esAdmin).toBe(false)
  })

  it('revalida contra /auth/me y actualiza el usuario guardado', async () => {
    guardarSesion(tokenConExp(Math.floor(Date.now() / 1000) + 3600), { id: 2, nombre: 'Viejo' })
    const auth = useAuthStore()
    vi.mocked(authApi.me).mockResolvedValue({ id: 2, nombre: 'Nuevo', role: 'user' })
    await auth.revalidar()
    expect(auth.usuario?.nombre).toBe('Nuevo')
    expect(leerSesion()?.usuario?.nombre).toBe('Nuevo')
  })

  it('un fallo de red al revalidar NO cierra la sesión', async () => {
    guardarSesion(tokenConExp(Math.floor(Date.now() / 1000) + 3600), { id: 3, nombre: 'Ana' })
    const auth = useAuthStore()
    vi.mocked(authApi.me).mockRejectedValue(Object.assign(new Error('sin red'), { esRed: true }))
    await auth.revalidar()
    expect(auth.estaAutenticado).toBe(true)
  })

  it('un 401 real al revalidar cierra la sesión', async () => {
    guardarSesion(tokenConExp(Math.floor(Date.now() / 1000) + 3600), { id: 3, nombre: 'Ana' })
    const auth = useAuthStore()
    vi.mocked(authApi.me).mockRejectedValue(Object.assign(new Error('Token expirado'), { status: 401 }))
    await auth.revalidar()
    expect(auth.estaAutenticado).toBe(false)
    expect(leerSesion()).toBeNull()
  })

  it('detecta un token vencido sin llamar a la API', () => {
    guardarSesion(tokenConExp(Math.floor(Date.now() / 1000) - 60), { id: 4 })
    const auth = useAuthStore()
    expect(auth.tokenExpirado).toBe(true)
    auth.cerrarSesion()
    expect(auth.tokenExpirado).toBe(false)
    expect(leerSesion()).toBeNull()
  })
})
