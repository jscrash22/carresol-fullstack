<script setup>
// Tarjeta de producto reutilizable (catálogo y favoritos).
// Solo pinta: recibe datos y emite acciones; el estado vive en los stores.
import { computed } from 'vue'
import { rangoPrecios } from '@/utils/formato'
import { altImagenPrincipal, IMAGEN_FALLBACK, urlImagenPrincipal } from '@/utils/imagenes'
import { etiquetaStock } from '@/utils/stock'

const props = defineProps({
  producto: { type: Object, required: true },
  favorito: { type: Boolean, default: false },
  modoFavoritos: { type: Boolean, default: false },
})
const emit = defineEmits(['ver', 'alternar-favorito'])

const imagen = computed(() => urlImagenPrincipal(props.producto) || IMAGEN_FALLBACK)
const textoAlt = computed(() => altImagenPrincipal(props.producto) || props.producto.nombre)
const precio = computed(() => rangoPrecios(props.producto))
const estadoStock = computed(() => etiquetaStock(props.producto.stock, 5))
const nVariantes = computed(() => (props.producto.variantes ?? []).length)

function alErrorImagen(evento) {
  evento.target.src = IMAGEN_FALLBACK
}
</script>

<template>
  <article
    class="card"
    :aria-label="producto.nombre"
  >
    <button
      type="button"
      class="card__imagen-btn"
      :aria-label="`Ver detalle de ${producto.nombre}`"
      @click="emit('ver', producto)"
    >
      <img
        :src="imagen"
        :alt="textoAlt"
        loading="lazy"
        decoding="async"
        width="500"
        height="400"
        @error="alErrorImagen"
      >
    </button>

    <div class="card__cuerpo">
      <p class="card__categoria">
        {{ producto.categoriaNombre || producto.categoria }}
      </p>
      <h3>{{ producto.nombre }}</h3>
      <p>{{ producto.descripcion }}</p>
      <p class="precio">
        {{ precio }}
      </p>
      <p
        class="stock"
        :class="estadoStock.clase"
      >
        {{ estadoStock.texto }}
        <template v-if="nVariantes > 1">
          · {{ nVariantes }} variantes
        </template>
      </p>

      <div class="acciones">
        <button
          type="button"
          class="btn btn-dorado"
          :aria-label="`Ver detalle de ${producto.nombre}`"
          :disabled="estadoStock.agotado && !nVariantes"
          @click="emit('ver', producto)"
        >
          Ver detalle
        </button>

        <button
          v-if="!modoFavoritos"
          type="button"
          class="btn-fav"
          :class="{ activo: favorito }"
          :aria-label="`Marcar ${producto.nombre} como favorito`"
          :aria-pressed="favorito"
          @click="emit('alternar-favorito', producto)"
        >
          {{ favorito ? '♥' : '♡' }}
        </button>
        <button
          v-else
          type="button"
          class="btn btn-mini btn-rojo"
          :aria-label="`Quitar ${producto.nombre} de favoritos`"
          @click="emit('alternar-favorito', producto)"
        >
          Quitar
        </button>
      </div>
    </div>
  </article>
</template>
