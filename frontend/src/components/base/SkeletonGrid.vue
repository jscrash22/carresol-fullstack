<script setup>
// Esqueletos de carga para el grid de productos (evitan saltos de layout).
defineProps({
  cantidad: { type: Number, default: 8 },
})
</script>

<template>
  <div
    class="grid"
    aria-hidden="true"
  >
    <div
      v-for="n in cantidad"
      :key="n"
      class="skeleton skeleton--card"
    >
      <div class="skeleton__bloque skeleton__imagen" />
      <div
        class="skeleton__bloque skeleton__linea"
        style="width: 72%"
      />
      <div
        class="skeleton__bloque skeleton__linea"
        style="width: 48%"
      />
    </div>
  </div>
</template>
