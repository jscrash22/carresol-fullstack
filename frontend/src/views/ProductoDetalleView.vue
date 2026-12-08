<script setup>
// Vista de detalle de producto (/producto/:id): galería, variantes, stock,
// favoritos y alta en el carrito. Sustituye al modal del Reto 2.
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import GaleriaProducto from '@/components/catalogo/GaleriaProducto.vue'
import VariantSelector from '@/components/catalogo/VariantSelector.vue'
import { useAlternarFavorito } from '@/composables/useAlternarFavorito'
import * as productosApi from '@/services/productos.service'
import { useCarritoStore } from '@/stores/carrito'
import { useFavoritosStore } from '@/stores/favoritos'
import { useUiStore } from '@/stores/ui'

const route = useRoute()
const carrito = useCarritoStore()
const favoritos = useFavoritosStore()
const ui = useUiStore()
const alternarFavorito = useAlternarFavorito()

const producto = ref(null)
const cargando = ref(true)
const error = ref('')
const errorCarrito = ref('')

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    producto.value = await productosApi.obtener(route.params.id)
  } catch (e) {
    error.value = e?.esRed
      ? 'No se pudo conectar con el servidor. Intenta de nuevo.'
      : e?.message || 'No se pudo cargar el producto.'
  } finally {
    cargando.value = false
  }
}

onMounted(cargar)

// Ir de un producto a otro reutiliza la misma vista: hay que recargar al cambiar el id.
watch(
  () => route.params.id,
  (id, anterior) => {
    if (id && id !== anterior) cargar()
  },
)

function agregar(variante, cantidad) {
  const resultado = carrito.agregar(variante, { producto: producto.value, cantidad })
  if (!resultado.ok) {
    errorCarrito.value = resultado.mensaje
    return
  }
  errorCarrito.value = ''
  const partes = [variante.material, variante.medida].filter(Boolean).join(' ')
  ui.toast(`"${producto.value.nombre}"${partes ? ` (${partes})` : ''} agregado al carrito.`, 'ok', 2200)
}

async function alternarFavoritoProducto() {
  try {
    await alternarFavorito(producto.value)
  } catch {
    /* el aviso ya se mostró */
  }
}
</script>

<template>
  <section class="seccion">
    <RouterLink
      class="btn btn-volver"
      to="/catalogo"
    >← Volver al catálogo</RouterLink>

    <div
      v-if="cargando"
      class="cargando"
      role="status"
      aria-live="polite"
    >
      <span
        class="spinner-carresol"
        aria-hidden="true"
      /> Cargando producto…
    </div>

    <div
      v-else-if="error"
      class="estado-error"
      role="alert"
    >
      <p>{{ error }}</p>
      <button
        type="button"
        class="btn btn-dorado"
        @click="cargar"
      >
        Reintentar
      </button>
    </div>

    <template v-else-if="producto">
      <h1>{{ producto.nombre }}</h1>
      <div class="detalle-layout detalle-pagina">
        <GaleriaProducto :producto="producto" />
        <div>
          <p class="card__categoria">
            {{ producto.categoriaNombre || producto.categoria }}
          </p>
          <p>{{ producto.descripcion }}</p>

          <VariantSelector
            :variantes="producto.variantes ?? []"
            :items-carrito="carrito.items"
            :error-servidor="errorCarrito"
            @agregar="agregar"
          />

          <button
            type="button"
            class="btn-fav btn-fav--grande"
            :class="{ activo: favoritos.esFavorito(producto.id) }"
            :aria-pressed="favoritos.esFavorito(producto.id)"
            :aria-label="`Marcar ${producto.nombre} como favorito`"
            @click="alternarFavoritoProducto"
          >
            {{ favoritos.esFavorito(producto.id) ? '♥' : '♡' }}
          </button>
        </div>
      </div>
    </template>
  </section>
</template>
