<script>
// Estado compartido entre todas las instancias del modal (ámbito de módulo).
let bloqueosAbiertos = 0
</script>

<script setup>
// Modal accesible reutilizable:
//  - foco atrapado dentro del diálogo (Tab / Shift+Tab)
//  - cierra con Esc, clic en el fondo y botón ✕ (≥ 44×44 px, aria-label)
//  - devuelve el foco al disparador al cerrar
//  - el bloqueo de scroll del body se libera al cerrar Y al desmontarse
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  abierto: { type: Boolean, default: false },
  etiqueta: { type: String, default: 'Ventana' },
  variante: { type: String, default: 'centrado' }, // centrado | lateral | ancho
})
const emit = defineEmits(['cerrar'])

const contenedor = ref(null)
let disparador = null

// Bloqueo de scroll compartido entre modales: se cuenta porque puede haber más
// de uno abierto y solo se libera cuando no queda ninguno. Al desmontarse un
// modal abierto (p. ej. al navegar desde el panel de favoritos) también se libera.
let tieneBloqueo = false
let desmontado = false

function bloquearScroll() {
  bloqueosAbiertos += 1
  tieneBloqueo = true
  document.body.classList.add('modal-abierto')
}

function liberarScroll() {
  bloqueosAbiertos = Math.max(0, bloqueosAbiertos - 1)
  tieneBloqueo = false
  if (bloqueosAbiertos === 0) document.body.classList.remove('modal-abierto')
}

function enfocables() {
  if (!contenedor.value) return []
  return [
    ...contenedor.value.querySelectorAll(
      'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((el) => !el.disabled && el.offsetParent !== null)
}

function alTabular(evento) {
  if (evento.key !== 'Tab') return
  const lista = enfocables()
  if (!lista.length) {
    evento.preventDefault()
    return
  }
  const primero = lista[0]
  const ultimo = lista[lista.length - 1]
  if (evento.shiftKey && document.activeElement === primero) {
    ultimo.focus()
    evento.preventDefault()
  } else if (!evento.shiftKey && document.activeElement === ultimo) {
    primero.focus()
    evento.preventDefault()
  }
}

function alEscape(evento) {
  if (evento.key === 'Escape') {
    evento.stopPropagation()
    emit('cerrar')
  }
}

function alFondo(evento) {
  if (evento.target === contenedor.value) emit('cerrar')
}

watch(
  () => props.abierto,
  async (abierto) => {
    if (abierto) {
      disparador = document.activeElement
      // Bloqueo y listener síncronos: si el modal se desmonta antes del
      // nextTick (navegación inmediata) no queda nada colgado.
      if (!tieneBloqueo) bloquearScroll()
      document.addEventListener('keydown', alEscape, true)
      await nextTick()
      if (desmontado || !props.abierto) return
      const foco = contenedor.value?.querySelector('[data-foco]') ?? enfocables()[0] ?? contenedor.value
      foco?.focus()
    } else {
      document.removeEventListener('keydown', alEscape, true)
      if (tieneBloqueo) liberarScroll()
      if (disparador?.isConnected) disparador.focus()
      disparador = null
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  desmontado = true
  document.removeEventListener('keydown', alEscape, true)
  if (tieneBloqueo) liberarScroll()
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="abierto"
      ref="contenedor"
      class="modal-carresol"
      :class="`modal-carresol--${variante}`"
      role="dialog"
      aria-modal="true"
      :aria-label="etiqueta"
      tabindex="-1"
      @keydown.tab="alTabular"
      @click="alFondo"
    >
      <div class="modal-carresol__panel">
        <div class="modal-carresol__barra">
          <button
            type="button"
            class="btn-cerrar"
            aria-label="Cerrar ventana"
            @click="emit('cerrar')"
          >
            ✕
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
