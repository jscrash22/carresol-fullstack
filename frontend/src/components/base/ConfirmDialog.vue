<script setup>
// Diálogo de confirmación global (pinta el estado de useConfirm).
import BaseModal from '@/components/base/BaseModal.vue'
import { useConfirm } from '@/composables/useConfirm'

const { estado, responder } = useConfirm()

function cancelar() {
  responder(false)
}
function aceptar() {
  responder(true)
}
</script>

<template>
  <BaseModal
    :abierto="estado.abierto"
    :etiqueta="estado.titulo"
    @cerrar="cancelar"
  >
    <h2>{{ estado.titulo }}</h2>
    <p>{{ estado.mensaje }}</p>
    <div class="acciones-modal">
      <button
        type="button"
        class="btn btn-rojo"
        @click="cancelar"
      >
        {{ estado.textoCancelar }}
      </button>
      <button
        type="button"
        class="btn"
        :class="estado.peligro ? 'btn-rojo' : 'btn-dorado'"
        data-foco
        @click="aceptar"
      >
        {{ estado.textoOk }}
      </button>
    </div>
  </BaseModal>
</template>
