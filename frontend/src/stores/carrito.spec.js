import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as carritoApi from '@/services/carrito.service'
import * as favoritosApi from '@/services/favoritos.service'
import { useCarritoStore } from '@/stores/carrito'
import { useFavoritosStore } from '@/stores/favoritos'
import { guardarSesion } from '@/utils/sesion'

vi.mock('@/services/carrito.service', () => ({
  obtener: vi.fn(),
  sincronizar: vi.fn(),
  agregar: vi.fn(),
  quitar: vi.fn(),
  vaciar: vi.fn(),
}))
vi.mock('@/services/favoritos.service', () => ({
  listar: vi.fn().mockResolvedValue([]),
  agregar: vi.fn().mockResolvedValue({}),
  quitar: vi.fn().mockResolvedValue({}),
}))

const variante = (extra = {}) => ({
  id: 10,
  sku: 'ANL-ORO-7',
  material: 'Oro 18k',
  medida: '7',
  precio: 100,
  stock: 3,
  ...extra,
})
const producto = { id: 1, nombre: 'Anillo Aurora', imagenes: [{ url: 'a.jpg', altText: 'Anillo', esPrincipal: true }] }

describe('store carrito', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('agrega por variante y respeta el tope = stock', () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    expect(carrito.agregar(variante(), { producto, cantidad: 2 }).ok).toBe(true)
    expect(carrito.totalUnidades).toBe(2)
    const rechazo = carrito.agregar(variante(), { producto, cantidad: 2 })
    expect(rechazo.ok).toBe(false)
    expect(rechazo.mensaje).toMatch(/hasta 1 más/)
  })

  it('rechaza variantes sin stock o con precio inválido', () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    expect(carrito.agregar(variante({ stock: 0 }), { producto }).ok).toBe(false)
    expect(carrito.agregar(variante({ precio: 0 }), { producto }).ok).toBe(false)
    expect(carrito.agregar(variante(), { producto, cantidad: 1.5 }).ok).toBe(false)
  })

  it('cambia cantidad sin superar el stock y calcula totales', () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    carrito.agregar(variante(), { producto, cantidad: 1 })
    expect(carrito.cambiarCantidad(10, 3).ok).toBe(false)
    expect(carrito.cambiarCantidad(10, 1).ok).toBe(true)
    const totales = carrito.calcularTotales(0.15)
    expect(totales.subtotal).toBe(200)
    expect(totales.total).toBeCloseTo(230)
    expect(carrito.cambiarCantidad(10, -2).ok).toBe(true)
    expect(carrito.items).toHaveLength(0)
  })

  it('persiste items, dueño, versión y fecha', () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    carrito.agregar(variante(), { producto })
    expect(JSON.parse(localStorage.getItem('carresol_carrito'))).toHaveLength(1)
    expect(localStorage.getItem('carresol_carrito_dueno')).toBe('"invitado"')
    expect(localStorage.getItem('carresol_carrito_v')).toBe('2')
    expect(localStorage.getItem('carresol_carrito_fecha')).toBeTruthy()
  })

  it('sincroniza con el catálogo: ajusta stock, precio y quita agotados', () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    carrito.agregar(variante(), { producto, cantidad: 2 })
    const { avisos } = carrito.sincronizarConCatalogo([
      { ...producto, variantes: [variante({ precio: 120, stock: 1 })] },
    ])
    expect(carrito.items[0].precio).toBe(120)
    expect(carrito.items[0].cantidad).toBe(1)
    expect(avisos.length).toBeGreaterThanOrEqual(2)

    const { avisos: avisos2 } = carrito.sincronizarConCatalogo([
      { ...producto, variantes: [variante({ stock: 0 })] },
    ])
    expect(carrito.items).toHaveLength(0)
    expect(avisos2.some((a) => /agotado/.test(a))).toBe(true)
  })

  it('invitado al iniciar sesión: fusiona con el servidor (PUT)', async () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    carrito.agregar(variante(), { producto })
    vi.mocked(carritoApi.sincronizar).mockResolvedValue({
      items: [{ varianteId: 10, cantidad: 2, stockDisponible: 3, precioUnitario: 100, nombreProducto: 'Anillo Aurora' }],
    })
    guardarSesion('token', { id: 7, nombre: 'Ana' })
    await carrito.sincronizarTrasLogin([{ ...producto, variantes: [variante()] }])
    expect(carritoApi.sincronizar).toHaveBeenCalledWith([{ varianteId: 10, cantidad: 1 }])
    expect(carrito.dueno).toBe('7')
    expect(carrito.items[0].cantidad).toBe(2)
  })

  it('otro dueño previo: descarta su espejo y carga el del servidor (GET)', async () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    carrito.agregar(variante(), { producto })
    carrito.dueno = '99'
    carrito.persistir()
    vi.mocked(carritoApi.obtener).mockResolvedValue({ items: [] })
    guardarSesion('token', { id: 7, nombre: 'Ana' })
    await carrito.sincronizarTrasLogin([])
    expect(carritoApi.sincronizar).not.toHaveBeenCalled()
    expect(carritoApi.obtener).toHaveBeenCalledOnce()
    expect(carrito.items).toHaveLength(0)
    expect(carrito.dueno).toBe('7')
  })

  it('al cerrar sesión vacía el espejo local si era de un usuario', () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    carrito.agregar(variante(), { producto })
    carrito.dueno = '7'
    carrito.limpiarPorCierreSesion()
    expect(carrito.items).toHaveLength(0)
    expect(carrito.dueno).toBe('invitado')
  })

  it('al recargar (invitado) el carrito sobrevive aunque el catálogo no esté disponible', () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    carrito.agregar(variante(), { producto })

    // Recarga: nueva instancia de Pinia que hidrata desde localStorage.
    setActivePinia(createPinia())
    const recargado = useCarritoStore()
    recargado.inicializar()
    expect(recargado.items).toHaveLength(1)

    // La API del catálogo no respondió: sin productos no se puede validar nada.
    recargado.sincronizarConCatalogo([])
    expect(recargado.items).toHaveLength(1)
  })

  it('al recargar con la misma sesión no pisa el carrito local con la copia del servidor', async () => {
    const carrito = useCarritoStore()
    carrito.inicializar()
    carrito.agregar(variante(), { producto })
    carrito.dueno = '7'
    carrito.persistir()

    // Recarga en la misma pestaña: la sesión sigue viva y el servidor tiene una copia vieja.
    setActivePinia(createPinia())
    guardarSesion('token', { id: 7, nombre: 'Ana' })
    vi.mocked(carritoApi.obtener).mockResolvedValue({ items: [] })
    vi.mocked(carritoApi.sincronizar).mockResolvedValue({
      items: [{ varianteId: 10, cantidad: 1, stockDisponible: 3, precioUnitario: 100, nombreProducto: 'Anillo Aurora' }],
    })
    const recargado = useCarritoStore()
    recargado.inicializar()
    await recargado.sincronizarTrasLogin([{ ...producto, variantes: [variante()] }])

    expect(recargado.items).toHaveLength(1)
    expect(carritoApi.obtener).not.toHaveBeenCalled()
  })
})

describe('store favoritos', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('en modo invitado alterna y persiste en localStorage', async () => {
    const favoritos = useFavoritosStore()
    favoritos.inicializar()
    await favoritos.toggle(producto)
    expect(favoritos.esFavorito(1)).toBe(true)
    expect(JSON.parse(localStorage.getItem('carresol_favoritos'))).toHaveLength(1)
    await favoritos.toggle(producto)
    expect(favoritos.esFavorito(1)).toBe(false)
  })

  it('al ligar a servidor sube los locales y adopta la lista de la cuenta', async () => {
    const favoritos = useFavoritosStore()
    favoritos.inicializar()
    await favoritos.toggle(producto)
    vi.mocked(favoritosApi.listar).mockResolvedValue([{ id: 2, nombre: 'Collar' }])
    await favoritos.ligarAServidor()
    expect(favoritosApi.agregar).toHaveBeenCalledWith(1)
    expect(favoritos.lista).toEqual([{ id: 2, nombre: 'Collar' }])
  })

  it('en modo servidor usa la API para alternar', async () => {
    const favoritos = useFavoritosStore()
    favoritos.inicializar()
    favoritos.modoServidor = true
    await favoritos.toggle(producto)
    expect(favoritosApi.agregar).toHaveBeenCalledWith(1)
  })

  it('adopta la lista del servidor y descarta al cerrar sesión', async () => {
    const favoritos = useFavoritosStore()
    favoritos.inicializar()
    vi.mocked(favoritosApi.listar).mockResolvedValue([{ id: 5 }])
    await favoritos.adoptarDelServidor()
    expect(favoritos.lista).toEqual([{ id: 5 }])
    favoritos.descartarPorCierreDeSesion()
    expect(favoritos.lista).toHaveLength(0)
    expect(favoritos.modoServidor).toBe(false)
  })
})
