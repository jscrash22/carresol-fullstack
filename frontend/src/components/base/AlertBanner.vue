<script setup>
// Aviso visible con nivel de urgencia accesible y cierre opcional.
defineProps({
  tipo: { type: String, default: 'info' }, // info | exito | error
  cerrable: { type: Boolean, default: false },
})
defineEmits(['cerrar'])
</script>

<template>
  <div
    class="aviso"
    :class="`aviso--${tipo}`"
    :role="tipo === 'error' ? 'alert' : 'status'"
    :aria-live="tipo === 'error' ? 'assertive' : 'polite'"
  >
    <span
      class="aviso__icono"
      aria-hidden="true"
    >
      {{ tipo === 'exito' ? '✅' : tipo === 'error' ? '⚠️' : 'ℹ️' }}
    </span>
    <span class="aviso__texto"><slot /></span>
    <button
      v-if="cerrable"
      type="button"
      class="btn-cerrar-mini"
      aria-label="Cerrar aviso"
      @click="$emit('cerrar')"
    >
      ✕
    </button>
  </div>
</template>
