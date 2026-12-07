<script setup>
// Indicador de carga accesible (región aria-live cortés).
defineProps({
  texto: { type: String, default: 'Cargando…' },
})
</script>

<template>
  <div
    class="cargando"
    role="status"
    aria-live="polite"
  >
    <span
      class="spinner-carresol"
      aria-hidden="true"
    />
    <span>{{ texto }}</span>
  </div>
</template>
