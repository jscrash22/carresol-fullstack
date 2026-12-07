import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import { crearRouter } from '@/router'
import { useAuthStore } from '@/stores/auth'
import { guardarSesion } from '@/utils/sesion'

function tokenConExp(exp) {
  const codificar = (o) => btoa(JSON.stringify(o)).replace(/=+$/, '')
  return `${codificar({ alg: 'HS256' })}.${codificar({ exp, sub: 1 })}.firma`
}
const tokenFuturo = () => tokenConExp(Math.floor(Date.now() / 1000) + 3600)

async function navegar(ruta) {
  const router = crearRouter(createMemoryHistory())
  await router.push(ruta)
  await router.isReady()
  return router
}

describe('guards del router', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('sin sesión, una ruta protegida redirige a login con redirect', async () => {
    const router = await navegar('/cuenta')
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/cuenta')
  })

  it('con sesión, permite la ruta protegida', async () => {
    guardarSesion(tokenFuturo(), { id: 1, nombre: 'Ana', role: 'user' })
    const router = await navegar('/checkout')
    expect(router.currentRoute.value.name).toBe('checkout')
  })

  it('guestOnly redirige al inicio si ya hay sesión', async () => {
    guardarSesion(tokenFuturo(), { id: 1, nombre: 'Ana', role: 'user' })
    const router = await navegar('/login')
    expect(router.currentRoute.value.name).toBe('inicio')
  })

  it('un user sin rol admin cae en no-autorizado al entrar a /admin', async () => {
    guardarSesion(tokenFuturo(), { id: 1, nombre: 'Ana', role: 'user' })
    const router = await navegar('/admin/productos')
    expect(router.currentRoute.value.name).toBe('no-autorizado')
  })

  it('un admin entra al panel y /admin redirige a resumen', async () => {
    guardarSesion(tokenFuturo(), { id: 2, nombre: 'Admin', role: 'admin' })
    const router = await navegar('/admin')
    expect(router.currentRoute.value.name).toBe('admin-resumen')
    await router.push('/admin/productos')
    expect(router.currentRoute.value.name).toBe('admin-productos')
  })

  it('un token vencido se limpia y exige login de nuevo', async () => {
    guardarSesion(tokenConExp(Math.floor(Date.now() / 1000) - 60), { id: 3, rol: 'user' })
    const router = await navegar('/cuenta')
    expect(router.currentRoute.value.name).toBe('login')
    expect(useAuthStore().estaAutenticado).toBe(false)
  })

  it('/pedidos (alias viejo) redirige a /cuenta', async () => {
    guardarSesion(tokenFuturo(), { id: 1, nombre: 'Ana', role: 'user' })
    const router = await navegar('/pedidos')
    expect(router.currentRoute.value.path).toBe('/cuenta')
  })

  it('una ruta desconocida muestra 404', async () => {
    const router = await navegar('/no-existe')
    expect(router.currentRoute.value.name).toBe('no-encontrado')
  })
})
