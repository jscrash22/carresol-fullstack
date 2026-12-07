<script setup>
// Formulario de registro de envío de un pedido (admin).
import { reactive, ref } from 'vue'

const props = defineProps({
  pedido: { type: Object, required: true },
  guardando: { type: Boolean, default: false },
})
const emit = defineEmits(['guardar', 'cancelar'])

const ESTADOS_ENVIO = [
  { id: 'pendiente', etiqueta: 'Pendiente' },
  { id: 'preparando', etiqueta: 'En preparación' },
  { id: 'en_transito', etiqueta: 'En tránsito' },
  { id: 'entregado', etiqueta: 'Entregado' },
  { id: 'devuelto', etiqueta: 'Devuelto' },
]

const form = reactive({
  estado: props.pedido?.envio?.estado ?? 'preparando',
  transportista: props.pedido?.envio?.transportista ?? '',
  numeroGuia: props.pedido?.envio?.numeroGuia ?? '',
  costo: props.pedido?.envio?.costo ?? 0,
  fechaEstimada: '',
})
const error = ref('')

function enviar() {
  if (!form.transportista.trim() && !form.numeroGuia.trim() && !form.fechaEstimada) {
    error.value = 'Registra al menos el transportista, la guía o la fecha estimada.'
    return
  }
  error.value = ''
  emit('guardar', {
    estado: form.estado,
    transportista: form.transportista.trim() || undefined,
    numeroGuia: form.numeroGuia.trim() || undefined,
    costo: Number(form.costo) || 0,
    fechaEstimada: form.fechaEstimada ? new Date(form.fechaEstimada).toISOString() : undefined,
  })
}
</script>

<template>
  <form
    novalidate
    @submit.prevent="enviar"
  >
    <div class="campo">
      <label for="env-transportista">Transportista</label>
      <input
        id="env-transportista"
        v-model="form.transportista"
        maxlength="80"
        placeholder="Ej: Servientrega"
      >
    </div>
    <div class="campo">
      <label for="env-guia">Número de guía</label>
      <input
        id="env-guia"
        v-model="form.numeroGuia"
        maxlength="60"
      >
    </div>
    <div class="campo">
      <label for="env-estado">Estado del envío *</label>
      <select
        id="env-estado"
        v-model="form.estado"
      >
        <option
          v-for="e in ESTADOS_ENVIO"
          :key="e.id"
          :value="e.id"
        >
          {{ e.etiqueta }}
        </option>
      </select>
    </div>
    <div class="campo">
      <label for="env-costo">Costo de envío (USD)</label>
      <input
        id="env-costo"
        v-model="form.costo"
        type="number"
        min="0"
        step="0.01"
      >
    </div>
    <div class="campo">
      <label for="env-fecha">Fecha estimada de entrega</label>
      <input
        id="env-fecha"
        v-model="form.fechaEstimada"
        type="date"
      >
    </div>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <div class="acciones-modal">
      <button
        type="button"
        class="btn btn-rojo"
        @click="$emit('cancelar')"
      >
        Cancelar
      </button>
      <button
        type="submit"
        class="btn btn-dorado"
        :disabled="guardando"
        data-foco
      >
        {{ guardando ? 'Guardando…' : 'Registrar envío' }}
      </button>
    </div>
  </form>
</template>
