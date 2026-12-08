import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as productosApi from '@/services/productos.service'
import { FRESCO_MS, POR_PAGINA, useCatalogoStore } from '@/stores/catalogo'

vi.mock('@/services/productos.service', () => ({
  listar: vi.fn(),
  obtener: vi.fn(),
}))

const productos = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  nombre: `Producto ${i + 1}`,
  categoria: i < 5 ? 'anillos' : 'collares',
  destacado: i % 2 === 0,
  variantes: [{ id: i + 1, stock: 5, precio: 100 }],
}))

describe('store catálogo', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('carga productos y guarda copia pública en localStorage', async () => {
    vi.mocked(productosApi.listar).mockResolvedValue(productos)
    const catalogo = useCatalogoStore()
    await expect(catalogo.cargar()).resolves.toBe(true)
    expect(catalogo.productos).toHaveLength(10)
    const copia = JSON.parse(localStorage.getItem('carresol_catalogo_cache'))
    expect(copia.version).toBe(1)
    expect(copia.productos).toHaveLength(10)
  })

  it('pinta la copia cacheada al inicializar (stale-while-revalidate)', () => {
    localStorage.setItem(
      'carresol_catalogo_cache',
      JSON.stringify({ version: 1, fecha: 123, productos }),
    )
    const catalogo = useCatalogoStore()
    expect(catalogo.inicializar()).toBe(true)
    expect(catalogo.productos).toHaveLength(10)
    expect(catalogo.cargadoEn).toBe(123)
    expect(catalogo.datosAntiguos).toBe(true)
  })

  it('marca datos frescos si se cargaron hace menos de 30 s', async () => {
    vi.mocked(productosApi.listar).mockResolvedValue(productos)
    const catalogo = useCatalogoStore()
    await catalogo.cargar()
    expect(catalogo.datosAntiguos).toBe(false)
    expect(catalogo.cargadoEn).toBeGreaterThan(Date.now() - FRESCO_MS)
  })

  it('filtra por categoría, búsqueda y destacados', () => {
    const catalogo = useCatalogoStore()
    catalogo.productos = productos
    catalogo.setFiltro('collares')
    expect(catalogo.filtrados).toHaveLength(5)
    catalogo.setBusqueda('Producto 7')
    expect(catalogo.filtrados).toHaveLength(1)
    catalogo.setFiltro('todos')
    catalogo.setBusqueda('')
    catalogo.setSoloDestacados(true)
    expect(catalogo.filtrados.every((p) => p.destacado)).toBe(true)
  })

  it('encuentra por material aunque no esté en la descripción', () => {
    const catalogo = useCatalogoStore()
    catalogo.productos = [
      { id: 1, nombre: 'Anillo Aurora', descripcion: 'Pieza elegante', categoria: 'anillos', materiales: [{ nombre: 'Oro 18k' }], variantes: [] },
      { id: 2, nombre: 'Collar Luna', descripcion: 'Baño de plata', categoria: 'collares', materiales: [{ nombre: 'Plata 925' }], variantes: [] },
      { id: 3, nombre: 'Aretes Sol', descripcion: 'Brillo intenso', categoria: 'aretes', materiales: [], variantes: [{ material: 'Diamante' }] },
    ]
    catalogo.setBusqueda('oro 18k')
    expect(catalogo.filtrados.map((p) => p.id)).toEqual([1])
    catalogo.setBusqueda('diamante')
    expect(catalogo.filtrados.map((p) => p.id)).toEqual([3])
    catalogo.setBusqueda('plata')
    expect(catalogo.filtrados.map((p) => p.id)).toEqual([2])
  })

  it('pagina de 8 en 8 y recuerda filtro/página en sesión', () => {
    const catalogo = useCatalogoStore()
    catalogo.productos = productos
    expect(catalogo.totalPaginas).toBe(Math.ceil(10 / POR_PAGINA))
    expect(catalogo.paginaVisible).toHaveLength(8)
    catalogo.setPagina(2)
    expect(catalogo.paginaVisible).toHaveLength(2)
    catalogo.setFiltro('anillos')
    expect(sessionStorage.getItem('carresol_filtro_catalogo')).toBe('"anillos"')
    expect(sessionStorage.getItem('carresol_pagina_catalogo')).toBe('1')
  })

  it('mantiene la copia si la recarga falla', async () => {
    vi.mocked(productosApi.listar).mockRejectedValueOnce(new Error('sin red'))
    const catalogo = useCatalogoStore()
    catalogo.productos = productos
    await expect(catalogo.cargar({ silencioso: true })).resolves.toBe(false)
    expect(catalogo.productos).toHaveLength(10)
    expect(catalogo.error).toBeTruthy()
  })
})
