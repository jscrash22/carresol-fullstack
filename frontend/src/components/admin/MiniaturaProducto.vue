<script setup>
// Miniatura de producto para tablas admin, con fallback accesible si falla la URL.
import { computed, ref } from 'vue'
import { altImagenPrincipal, urlImagenPrincipal } from '@/utils/imagenes'

const props = defineProps({
  producto: { type: Object, default: null },
  url: { type: String, default: '' },
  alt: { type: String, default: '' },
  clase: { type: String, default: 'mini-producto' },
})

const fallida = ref(false)
const src = computed(() => props.url || urlImagenPrincipal(props.producto) || '')
const textoAlt = computed(
  () => props.alt || altImagenPrincipal(props.producto) || `Imagen de ${props.producto?.nombre ?? 'producto'}`,
)
</script>

<template>
  <img
    v-if="src && !fallida"
    :src="src"
    :alt="textoAlt"
    :class="clase"
    loading="lazy"
    @error="fallida = true"
  >
  <span
    v-else
    :class="[clase, 'mini-producto--error']"
  >{{ src ? 'Sin imagen' : '—' }}</span>
</template>
