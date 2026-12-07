<script setup>
// Estado de error con mensaje y acción opcional de reintento.
defineProps({
  mensaje: { type: String, default: 'Ocurrió un error.' },
  textoReintentar: { type: String, default: 'Reintentar' },
})
defineEmits(['reintentar'])
</script>

<template>
  <div
    class="estado-error"
    role="alert"
  >
    <p>{{ mensaje }}</p>
    <button
      type="button"
      class="btn btn-dorado"
      @click="$emit('reintentar')"
    >
      {{ textoReintentar }}
    </button>
  </div>
</template>
