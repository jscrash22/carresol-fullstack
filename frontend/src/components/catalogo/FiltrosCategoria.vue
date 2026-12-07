<script setup>
// Filtros por categoría con estado accesible (aria-pressed).
import { CATEGORIAS } from '@/stores/catalogo'

defineProps({
  modelo: { type: String, default: 'todos' },
})
defineEmits(['cambiar'])
</script>

<template>
  <div
    class="filtros"
    role="group"
    aria-label="Filtrar por categoría"
  >
    <button
      v-for="cat in CATEGORIAS"
      :key="cat.id"
      type="button"
      class="filtro"
      :class="{ activo: cat.id === modelo }"
      :aria-pressed="cat.id === modelo"
      :data-categoria="cat.id"
      @click="$emit('cambiar', cat.id)"
    >
      {{ cat.etiqueta }}
    </button>
  </div>
</template>
