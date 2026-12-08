// Catálogo público con caché stale-while-revalidate.
// La copia vive en localStorage y contiene SOLO datos públicos del catálogo.
// Se pinta al instante la copia y se revalida en segundo plano contra la API.
import { defineStore } from 'pinia'
import * as productosApi from '@/services/productos.service'
import { CLAVES, local, sesion } from '@/utils/almacenamiento'

export const FRESCO_MS = 30 * 1000
const CACHE_VERSION = 1
export const POR_PAGINA = 8

export const CATEGORIAS = [
  { id: 'todos', etiqueta: 'Todos' },
  { id: 'relojes', etiqueta: 'Relojes' },
  { id: 'collares', etiqueta: 'Collares' },
  { id: 'pulseras', etiqueta: 'Pulseras' },
  { id: 'anillos', etiqueta: 'Anillos' },
  { id: 'aretes', etiqueta: 'Aretes' },
]

// Texto sobre el que busca el buscador: nombre, descripción, categoría, materiales y variantes.
function textoBuscable(producto) {
  return [
    producto.nombre,
    producto.descripcion ?? '',
    producto.categoria ?? '',
    ...(producto.materiales ?? []).map((m) => m.nombre ?? ''),
    ...(producto.variantes ?? []).map((v) => v.material ?? ''),
  ]
    .join(' ')
    .toLowerCase()
}

export const useCatalogoStore = defineStore('catalogo', {
  state: () => ({
    productos: [],
    cargadoEn: 0,
    filtro: 'todos',
    busqueda: '',
    soloDestacados: false,
    pagina: 1,
    cargando: false,
    actualizando: false,
    error: null,
  }),
  getters: {
    filtrados(state) {
      const termino = state.busqueda.trim().toLowerCase()
      return state.productos.filter(
        (p) =>
          (state.filtro === 'todos' || p.categoria === state.filtro) &&
          (!state.soloDestacados || p.destacado) &&
          (!termino || textoBuscable(p).includes(termino)),
      )
    },
    totalPaginas() {
      return Math.max(1, Math.ceil(this.filtrados.length / POR_PAGINA))
    },
    paginaVisible() {
      const inicio = (this.pagina - 1) * POR_PAGINA
      return this.filtrados.slice(inicio, inicio + POR_PAGINA)
    },
    datosAntiguos(state) {
      return !state.cargadoEn || Date.now() - state.cargadoEn > FRESCO_MS
    },
  },
  actions: {
    leerCopia() {
      const copia = local.json(CLAVES.CATALOGO_CACHE, null)
      if (!copia || copia.version !== CACHE_VERSION || !Array.isArray(copia.productos)) return null
      return copia
    },
    guardarCopia() {
      local.set(CLAVES.CATALOGO_CACHE, {
        version: CACHE_VERSION,
        fecha: this.cargadoEn,
        productos: this.productos,
      })
    },
    // Restaura filtro/página de la sesión y pinta la copia si existe.
    inicializar() {
      this.filtro = sesion.get(CLAVES.FILTRO_CATALOGO, 'todos') || 'todos'
      this.pagina = Number(sesion.get(CLAVES.PAGINA_CATALOGO, 1)) || 1
      const copia = this.leerCopia()
      if (copia) {
        this.productos = copia.productos
        this.cargadoEn = copia.fecha || 0
      }
      return Boolean(copia)
    },
    async cargar({ silencioso = false } = {}) {
      if (!silencioso) this.cargando = !this.productos.length
      this.actualizando = true
      this.error = null
      try {
        this.productos = await productosApi.listar()
        this.cargadoEn = Date.now()
        this.guardarCopia()
        return true
      } catch (error) {
        this.error = error
        return false
      } finally {
        this.cargando = false
        this.actualizando = false
      }
    },
    async recargarSiViejo() {
      if (!this.datosAntiguos) return true
      return this.cargar({ silencioso: true })
    },
    // Fuerza la revalidación (tras un pedido, cambio de stock o edición admin).
    invalidar() {
      this.cargadoEn = 0
      return this.cargar({ silencioso: true })
    },
    setFiltro(categoria) {
      this.filtro = categoria
      this.pagina = 1
      sesion.set(CLAVES.FILTRO_CATALOGO, categoria)
      sesion.set(CLAVES.PAGINA_CATALOGO, 1)
    },
    setBusqueda(texto) {
      this.busqueda = texto
      this.pagina = 1
    },
    setSoloDestacados(valor) {
      this.soloDestacados = Boolean(valor)
      this.pagina = 1
    },
    setPagina(n) {
      this.pagina = Math.min(Math.max(1, Number(n) || 1), this.totalPaginas)
      sesion.set(CLAVES.PAGINA_CATALOGO, this.pagina)
    },
  },
})
