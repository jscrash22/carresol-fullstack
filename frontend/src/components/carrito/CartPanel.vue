<script setup>
// Panel lateral del carrito: items por variante, topes de stock, totales
// estimados y entrada al checkout (login obligatorio).
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import BaseModal from '@/components/base/BaseModal.vue'
import { useCarritoStore } from '@/stores/carrito'
import { useCatalogoStore } from '@/stores/catalogo'
import { useConfigStore } from '@/stores/config'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { CLAVES, sesion } from '@/utils/almacenamiento'
import { formatearPrecio } from '@/utils/formato'
import { IMAGEN_FALLBACK, resolverUrlImagen } from '@/utils/imagenes'

const props = defineProps({
  abierto: { type: Boolean, default: false },
})
const emit = defineEmits(['cerrar'])

const router = useRouter()
const carrito = useCarritoStore()
const catalogo = useCatalogoStore()
const config = useConfigStore()
const auth = useAuthStore()
const ui = useUiStore()

const totales = computed(() => carrito.calcularTotales(config.iva))
const alerta = computed(() => carrito.avisos[0] ?? '')

watch(
  () => props.abierto,
  (abierto) => {
    if (!abierto) return
    const { avisos } = carrito.sincronizarConCatalogo(catalogo.productos)
    if (avisos.length) ui.toast(avisos[0], 'info', 5000)
    if (catalogo.datosAntiguos) catalogo.cargar({ silencioso: true })
  },
)

function cambiar(varianteId, delta) {
  const resultado = carrito.cambiarCantidad(varianteId, delta)
  if (!resultado.ok && resultado.mensaje) ui.toast(resultado.mensaje, 'error')
}

function vaciar() {
  carrito.vaciar()
  ui.toast('Carrito vaciado.', 'info')
}

function finalizar() {
  // Primero el carrito: sin productos no se va ni a login ni a checkout.
  if (carrito.estaVacio) {
    ui.toast('Tu carrito está vacío: agrega productos antes de finalizar la compra.', 'info')
    return
  }
  if (!auth.estaAutenticado) {
    // No se envía NADA al servidor: primero login y luego se vuelve al checkout.
    sesion.set(CLAVES.DESTINO_TRAS_LOGIN, '/checkout')
    ui.toast('Inicia sesión para finalizar tu compra.', 'info')
    emit('cerrar')
    router.push({ name: 'login', query: { redirect: '/checkout' } })
    return
  }
  emit('cerrar')
  router.push({ name: 'checkout' })
}

// Ver el producto desde el carrito lleva a su detalle.
function verProducto(item) {
  if (!item.productoId) return
  emit('cerrar')
  router.push({ name: 'producto-detalle', params: { id: item.productoId } })
}
</script>

<template>
  <BaseModal
    :abierto="abierto"
    etiqueta="Carrito de compras"
    variante="lateral"
    @cerrar="$emit('cerrar')"
  >
    <h2>Carrito</h2>

    <p
      v-if="carrito.estaVacio"
      class="mensaje-vacio"
    >
      Tu carrito está vacío.
    </p>

    <div class="carrito-items">
      <div
        v-for="item in carrito.items"
        :key="item.varianteId"
        class="item-carrito"
      >
        <button
          type="button"
          class="item-carrito__imagen"
          :aria-label="`Ver detalle de ${item.nombre}`"
          @click="verProducto(item)"
        >
          <img
            :src="resolverUrlImagen(item.imagen) || IMAGEN_FALLBACK"
            :alt="item.alt || item.nombre"
            loading="lazy"
          >
        </button>
        <div class="info">
          <strong>
            <button
              type="button"
              class="enlace-producto"
              @click="verProducto(item)"
            >
              {{ item.nombre }}
            </button>
          </strong>
          <p class="item-detalle">
            {{ [item.material, item.medida].filter(Boolean).join(' · ') || item.sku || '' }}
          </p>
          <p>{{ formatearPrecio(item.precio) }} c/u</p>
          <div class="cantidad">
            <button
              type="button"
              :aria-label="`Quitar una unidad de ${item.nombre}`"
              @click="cambiar(item.varianteId, -1)"
            >
              −
            </button>
            <span :aria-label="`${item.cantidad} unidades`">{{ item.cantidad }}</span>
            <button
              type="button"
              :disabled="item.cantidad >= item.stock"
              :aria-label="`Agregar una unidad de ${item.nombre}`"
              @click="cambiar(item.varianteId, 1)"
            >
              +
            </button>
          </div>
        </div>
        <button
          type="button"
          class="btn-quitar"
          :aria-label="`Eliminar ${item.nombre} del carrito`"
          @click="carrito.eliminar(item.varianteId)"
        >
          🗑
        </button>
      </div>
    </div>

    <p
      v-if="alerta"
      class="alerta"
      role="alert"
      aria-live="assertive"
    >
      {{ alerta }}
    </p>

    <div class="totales">
      <p>Subtotal: <span>{{ formatearPrecio(totales.subtotal) }}</span></p>
      <p>IVA ({{ Math.round(config.iva * 100) }}%): <span>{{ formatearPrecio(totales.iva) }}</span></p>
      <p>
        <strong>Total: {{ formatearPrecio(totales.total) }}</strong>
      </p>
      <p class="fecha">
        Última actualización: {{ carrito.fecha ? new Date(carrito.fecha).toLocaleString('es-EC') : '—' }}
      </p>
    </div>

    <div class="panel-carrito__acciones">
      <button
        type="button"
        class="btn btn-rojo"
        @click="vaciar"
      >
        Vaciar carrito
      </button>
      <button
        type="button"
        class="btn btn-dorado"
        @click="finalizar"
      >
        Finalizar compra
      </button>
    </div>
    <p class="ayuda-password">
      Para finalizar la compra debes iniciar sesión. El checkout pedirá dirección, pago y
      facturación; el servidor calcula los valores finales.
    </p>
  </BaseModal>
</template>
