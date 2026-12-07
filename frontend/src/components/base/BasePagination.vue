<script setup>
// Paginación accesible: aria-current en la página activa y botones deshabilitados
// en los extremos.
import { computed } from 'vue'

const props = defineProps({
  pagina: { type: Number, required: true },
  totalPaginas: { type: Number, required: true },
})
const emit = defineEmits(['cambiar'])

const paginas = computed(() => Array.from({ length: props.totalPaginas }, (_, i) => i + 1))

function ir(n) {
  if (n < 1 || n > props.totalPaginas || n === props.pagina) return
  emit('cambiar', n)
}
</script>

<template>
  <nav
    v-if="totalPaginas > 1"
    class="paginacion"
    aria-label="Navegación de páginas del catálogo"
  >
    <button
      type="button"
      :disabled="pagina === 1"
      aria-label="Página anterior"
      @click="ir(pagina - 1)"
    >
      « Anterior
    </button>
    <button
      v-for="n in paginas"
      :key="n"
      type="button"
      :class="{ activo: n === pagina }"
      :aria-current="n === pagina ? 'page' : 'false'"
      :aria-label="`Página ${n}`"
      @click="ir(n)"
    >
      {{ n }}
    </button>
    <button
      type="button"
      :disabled="pagina === totalPaginas"
      aria-label="Página siguiente"
      @click="ir(pagina + 1)"
    >
      Siguiente »
    </button>
  </nav>
</template>
