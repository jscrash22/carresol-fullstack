<script setup>
// Región aria-live de notificaciones breves (toasts). Nunca bloquea clics.
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
</script>

<template>
  <div
    class="toasts"
    role="status"
    aria-live="polite"
    aria-label="Notificaciones"
  >
    <p
      v-for="t in ui.toasts"
      :key="t.id"
      class="toast-carresol"
      :class="`toast-carresol--${t.tipo}`"
    >
      {{ t.mensaje }}
    </p>
  </div>
</template>
