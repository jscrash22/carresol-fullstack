<script setup>
// Estado vacío con mensaje y acción opcional.
defineProps({
  mensaje: { type: String, default: 'No hay nada que mostrar.' },
  accion: { type: String, default: '' },
})
defineEmits(['accionar'])
</script>

<template>
  <div class="estado-vacio">
    <p class="mensaje-vacio">
      {{ mensaje }}
    </p>
    <button
      v-if="accion"
      type="button"
      class="btn btn-dorado"
      @click="$emit('accionar')"
    >
      {{ accion }}
    </button>
  </div>
</template>
