<script setup>
// Galería del detalle: imagen principal + miniaturas seleccionables.
import { computed, ref, watch } from 'vue'
import { altImagenPrincipal, IMAGEN_FALLBACK, resolverUrlImagen, urlImagenPrincipal } from '@/utils/imagenes'

const props = defineProps({
  producto: { type: Object, required: true },
})

const principal = computed(() => urlImagenPrincipal(props.producto) || IMAGEN_FALLBACK)
const altPrincipal = computed(() => altImagenPrincipal(props.producto) || props.producto.nombre)
const actual = ref({ url: principal.value, alt: altPrincipal.value })

watch(
  () => props.producto,
  () => {
    actual.value = { url: principal.value, alt: altPrincipal.value }
  },
)

const miniaturas = computed(() =>
  (props.producto.imagenes ?? []).filter(
    (i) =>
      i.url &&
      !i.esPrincipal &&
      // Se resuelve igual que la principal: si no, la misma foto se repite como miniatura.
      resolverUrlImagen(i.url) !== principal.value,
  ),
)

function usar(foto) {
  // Se resuelve igual que en la miniatura: la URL relativa se rompería en rutas anidadas.
  actual.value = { url: resolverUrlImagen(foto.url), alt: foto.altText || foto.alt || props.producto.nombre }
}

function alErrorImagen(evento) {
  evento.target.src = IMAGEN_FALLBACK
}
</script>

<template>
  <div class="detalle-galeria">
    <img
      class="detalle-imagen"
      :src="actual.url"
      :alt="actual.alt"
      loading="lazy"
      decoding="async"
      @error="alErrorImagen"
    >
    <div
      v-if="miniaturas.length"
      class="detalle-miniaturas"
    >
      <img
        v-for="foto in miniaturas"
        :key="foto.url"
        :src="resolverUrlImagen(foto.url)"
        :alt="foto.altText || foto.alt || `Foto de ${producto.nombre}`"
        role="button"
        tabindex="0"
        :aria-label="`Ver ${foto.altText || foto.alt || 'otra foto'}`"
        @click="usar(foto)"
        @keydown.enter="usar(foto)"
        @error="alErrorImagen"
      >
    </div>
  </div>
</template>
