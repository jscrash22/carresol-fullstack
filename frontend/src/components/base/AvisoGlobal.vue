<script setup>
// Aviso persistente que sobrevive a la navegación (p. ej. tras registrarse).
import { watch } from 'vue'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()

// Se limpia solo a los 6 s, igual que en el Reto 2.
watch(
  () => ui.avisoGlobal,
  (aviso) => {
    if (!aviso) return
    setTimeout(() => ui.limpiarAvisoGlobal(), 6000)
  },
)
</script>

<template>
  <div
    v-if="ui.avisoGlobal"
    class="avisos-globales"
  >
    <div
      class="aviso"
      :class="`aviso--${ui.avisoGlobal.tipo}`"
      :role="ui.avisoGlobal.tipo === 'error' ? 'alert' : 'status'"
      :aria-live="ui.avisoGlobal.tipo === 'error' ? 'assertive' : 'polite'"
    >
      <span
        class="aviso__icono"
        aria-hidden="true"
      >
        {{ ui.avisoGlobal.tipo === 'exito' ? '✅' : ui.avisoGlobal.tipo === 'error' ? '⚠️' : 'ℹ️' }}
      </span>
      <span class="aviso__texto">{{ ui.avisoGlobal.texto }}</span>
      <button
        type="button"
        class="btn-cerrar-mini"
        aria-label="Cerrar aviso"
        @click="ui.limpiarAvisoGlobal()"
      >
        ✕
      </button>
    </div>
  </div>
</template>
