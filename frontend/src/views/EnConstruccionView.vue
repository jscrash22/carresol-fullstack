<script setup>
// Marcador de una vista que se migrará en una fase posterior del RDA 3.
defineProps({
  seccion: { type: String, default: 'Esta sección' },
})
</script>

<template>
  <section class="seccion">
    <h1>{{ seccion }}</h1>
    <p class="ayuda-password">
      En construcción: esta vista se migra en una fase posterior del RDA 3.
    </p>
  </section>
</template>
