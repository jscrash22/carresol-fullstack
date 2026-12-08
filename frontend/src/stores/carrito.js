// Carrito por VARIANTE con persistencia de invitado en localStorage.
//
// Reglas conservadas del Reto 2:
//  - Tope por variante = stock real (no hay tope fijo de 10).
//  - El precio mostrado es un estimado: el servidor recalcula al confirmar.
//  - El carrito tiene DUEÑO (`invitado` o id de usuario) + versión + fecha.
//  - Al iniciar sesión: si era de invitado se fusiona con el servidor;
//    si era de OTRO usuario se descarta y se adopta el del servidor.
//  - Al cerrar sesión se vacía el espejo local si era de un usuario; el
//    carrito del servidor no se toca.
import { defineStore } from 'pinia'
import * as carritoApi from '@/services/carrito.service'
import { CLAVES, local } from '@/utils/almacenamiento'
import { altImagenPrincipal, urlImagenPrincipal } from '@/utils/imagenes'
import { leerSesion } from '@/utils/sesion'
import { useFavoritosStore } from './favoritos'

export const CARRITO_VERSION = 2

export const useCarritoStore = defineStore('carrito', {
  state: () => ({
    items: [],
    dueno: 'invitado',
    fecha: null,
    avisos: [],
  }),
  getters: {
    totalUnidades: (state) => state.items.reduce((acc, i) => acc + Number(i.cantidad || 0), 0),
    subtotal: (state) => state.items.reduce((acc, i) => acc + Number(i.precio) * Number(i.cantidad), 0),
    estaVacio: (state) => state.items.length === 0,
  },
  actions: {
    topePorVariante(item) {
      return Math.max(0, Math.floor(Number(item?.stock ?? 0)) || 0)
    },
    persistir() {
      this.fecha = new Date().toISOString()
      local.set(CLAVES.CARRITO, this.items)
      local.set(CLAVES.CARRITO_FECHA, this.fecha)
      local.set(CLAVES.CARRITO_VERSION, CARRITO_VERSION)
      local.set(CLAVES.CARRITO_DUENO, this.dueno || 'invitado')
    },
    inicializar() {
      this.avisos = []
      const version = Number(local.get(CLAVES.CARRITO_VERSION, 1))
      const datos = local.json(CLAVES.CARRITO, [])
      if (version !== CARRITO_VERSION) {
        const teniaDatos = Array.isArray(datos) && datos.length > 0
        this.items = []
        this.persistir()
        if (teniaDatos) {
          this.avisos.push('Se descartó un carrito guardado con un formato antiguo. Vuelve a agregar tus productos.')
        }
      } else {
        this.items = Array.isArray(datos) ? datos.filter((i) => i && i.varianteId) : []
        this.fecha = local.get(CLAVES.CARRITO_FECHA, null)
      }
      this.dueno = local.get(CLAVES.CARRITO_DUENO, 'invitado') || 'invitado'
      return [...this.avisos]
    },
    adoptarDelServidor(servidor, productosCatalogo = [], dueno = null) {
      const porVariante = new Map()
      for (const p of productosCatalogo) {
        for (const v of p.variantes ?? []) porVariante.set(Number(v.id), { producto: p, variante: v })
      }
      this.items = (servidor?.items ?? []).map((i) => {
        const conocido = porVariante.get(Number(i.varianteId))
        const stock = Number(i.stockDisponible ?? conocido?.variante?.stock ?? 0)
        return {
          varianteId: Number(i.varianteId),
          productoId: conocido?.producto?.id ?? null,
          nombre: i.nombreProducto ?? conocido?.producto?.nombre ?? 'Producto',
          sku: i.sku ?? conocido?.variante?.sku ?? null,
          material: i.material ?? conocido?.variante?.material ?? null,
          medida: i.medida ?? conocido?.variante?.medida ?? null,
          precio: Number(i.precioUnitario ?? conocido?.variante?.precio ?? 0),
          stock,
          imagen: urlImagenPrincipal(conocido?.producto),
          alt: altImagenPrincipal(conocido?.producto) || i.nombreProducto || 'Producto',
          // Nunca adoptar más unidades de las que hay: el servidor lo rechazaría.
          cantidad: Math.max(1, Math.min(Number(i.cantidad) || 1, Math.max(0, Math.floor(stock)))),
        }
      })
      if (dueno) this.dueno = dueno
      this.persistir()
      return this.items
    },
    agregar(variante, { producto, cantidad = 1 } = {}) {
      if (!variante || !(Number(variante.precio) > 0)) {
        return { ok: false, mensaje: 'Variante con precio inválido. Operación rechazada.' }
      }
      const stock = this.topePorVariante({ stock: variante.stock })
      const nombreProducto = producto?.nombre ?? variante.nombreProducto ?? 'Producto'
      if (stock <= 0) {
        return {
          ok: false,
          mensaje: `"${nombreProducto}" (${variante.material ?? ''} ${variante.medida ?? ''}) está agotado.`,
        }
      }
      const cantidadSolicitada = Number(cantidad)
      if (!Number.isInteger(cantidadSolicitada) || cantidadSolicitada < 1) {
        return { ok: false, mensaje: 'Ingresa una cantidad válida (entero mayor que 0).' }
      }
      const existente = this.items.find((i) => Number(i.varianteId) === Number(variante.id))
      const yaEnCarrito = existente ? Number(existente.cantidad) || 0 : 0
      const restantes = Math.max(0, stock - yaEnCarrito)
      if (cantidadSolicitada > restantes) {
        const mensaje =
          yaEnCarrito > 0
            ? `Ya tienes ${yaEnCarrito} en tu carrito; puedes agregar hasta ${restantes} más.`
            : `Solo hay ${stock} unidades disponibles${variante.sku ? ` de ${variante.sku}` : ''} de ${nombreProducto}. Elige una cantidad entre 1 y ${stock}.`
        return { ok: false, mensaje }
      }
      if (existente) {
        existente.cantidad = yaEnCarrito + cantidadSolicitada
        existente.stock = stock
      } else {
        this.items.push({
          varianteId: Number(variante.id),
          productoId: producto?.id ?? variante.productoId ?? null,
          nombre: nombreProducto,
          sku: variante.sku ?? null,
          material: variante.material ?? null,
          medida: variante.medida ?? null,
          precio: Number(variante.precio),
          stock,
          imagen: urlImagenPrincipal(producto),
          alt: altImagenPrincipal(producto) || nombreProducto,
          cantidad: cantidadSolicitada,
        })
      }
      this.persistir()
      return { ok: true }
    },
    cambiarCantidad(varianteId, delta) {
      const item = this.items.find((i) => Number(i.varianteId) === Number(varianteId))
      if (!item) return { ok: false }
      const nueva = Number(item.cantidad) + Number(delta)
      if (nueva <= 0) return this.eliminar(varianteId)
      const tope = this.topePorVariante(item)
      if (!Number.isInteger(nueva) || nueva > tope) {
        return {
          ok: false,
          mensaje: `Solo hay ${tope} unidades disponibles de ${item.nombre}. Elige una cantidad entre 1 y ${tope}.`,
        }
      }
      item.cantidad = nueva
      this.persistir()
      return { ok: true }
    },
    eliminar(varianteId) {
      this.items = this.items.filter((i) => Number(i.varianteId) !== Number(varianteId))
      this.persistir()
      return { ok: true }
    },
    vaciar() {
      this.items = []
      this.persistir()
      return { ok: true }
    },
    calcularTotales(iva = 0.15) {
      const subtotal = this.subtotal
      const impuesto = subtotal * Number(iva)
      return { subtotal, iva: impuesto, total: subtotal + impuesto }
    },
    // Items para el servidor: SOLO ids y cantidades (el backend recalcula).
    itemsParaServidor() {
      return this.items.map((i) => ({ varianteId: i.varianteId, cantidad: i.cantidad }))
    },
    // Revalida precios/stock con el catálogo actual. Devuelve avisos legibles.
    sincronizarConCatalogo(productosApi) {
      const avisos = []
      // Sin catálogo (API caída, sin caché) no se puede validar nada: se conserva
      // el carrito tal cual en lugar de vaciarlo por error.
      if (!Array.isArray(productosApi) || productosApi.length === 0) return { avisos, cambios: false }
      const porVariante = new Map()
      const porProducto = new Map()
      for (const p of productosApi) {
        porProducto.set(p.id, p)
        for (const v of p.variantes ?? []) porVariante.set(Number(v.id), { variante: v, producto: p })
      }
      const sincronizado = []
      for (const item of this.items) {
        const actual = porVariante.get(Number(item.varianteId))
        const producto = actual?.producto ?? porProducto.get(item.productoId)
        if (!actual) {
          avisos.push(`"${item.nombre}" (${item.material ?? ''} ${item.medida ?? ''}) ya no está disponible y se quitó de tu carrito.`)
          continue
        }
        const precio = Number(actual.variante.precio)
        const stock = Number(actual.variante.stock)
        if (precio !== Number(item.precio)) {
          avisos.push(`El precio de "${item.nombre}" (${actual.variante.material}) cambió de $${Number(item.precio).toFixed(2)} a $${precio.toFixed(2)}.`)
          item.precio = precio
        }
        if (stock <= 0) {
          avisos.push(`"${item.nombre}" (${actual.variante.material}) está agotado y se quitó de tu carrito.`)
          continue
        }
        if (Number(item.cantidad) > this.topePorVariante({ stock })) {
          avisos.push(`"${item.nombre}" (${actual.variante.material}) solo tiene ${stock} unidades; ajustamos tu carrito.`)
          item.cantidad = this.topePorVariante({ stock })
        }
        item.stock = stock
        item.nombre = producto?.nombre ?? item.nombre
        item.sku = actual.variante.sku
        item.material = actual.variante.material
        item.medida = actual.variante.medida
        item.imagen = urlImagenPrincipal(producto) ?? item.imagen
        item.alt = altImagenPrincipal(producto) || item.alt
        sincronizado.push(item)
      }
      if (JSON.stringify(this.items) !== JSON.stringify(sincronizado)) {
        this.items = sincronizado
        this.persistir()
      }
      return { avisos, cambios: avisos.length > 0 }
    },
    // Fusión al iniciar sesión. Debe llamarse DESPUÉS de guardar la sesión nueva.
    async sincronizarTrasLogin(productosCatalogo = []) {
      const id = String(leerSesion()?.usuario?.id ?? '')
      const duenoAnterior = this.dueno || 'invitado'
      const esInvitado = duenoAnterior === 'invitado'
      const esOtro = !esInvitado && duenoAnterior !== id
      // Mismo dueño = recarga de la página, no un inicio de sesión nuevo.
      const esMismoDueno = !esInvitado && duenoAnterior === id
      const favoritos = useFavoritosStore()

      if (esOtro) {
        this.limpiarPorCierreSesion()
        favoritos.descartarPorCierreDeSesion()
      }

      try {
        if (esInvitado && this.items.length) {
          const servidor = await carritoApi.sincronizar(this.itemsParaServidor())
          this.adoptarDelServidor(servidor, productosCatalogo, id)
        } else if (esMismoDueno) {
          // El espejo local es el más reciente (el servidor solo se actualiza al
          // iniciar sesión o al pagar): NO se pisa con la copia del servidor.
          // Se sube al servidor para mantenerlo al día.
          if (this.items.length) await carritoApi.sincronizar(this.itemsParaServidor())
        } else if (!esInvitado) {
          const servidor = await carritoApi.obtener()
          this.adoptarDelServidor(servidor, productosCatalogo, id)
        }
      } catch {
        // Sin conexión: se mantiene el espejo local del usuario.
      }

      this.dueno = id
      favoritos.dueno = id

      if (esInvitado) await favoritos.ligarAServidor()
      else if (esOtro) await favoritos.adoptarDelServidor()
      return this.items
    },
    // Cierre de sesión: se borra el espejo local si era de un usuario.
    limpiarPorCierreSesion() {
      if (this.dueno !== 'invitado') {
        this.items = []
        this.dueno = 'invitado'
        this.persistir()
      }
    },
  },
})
