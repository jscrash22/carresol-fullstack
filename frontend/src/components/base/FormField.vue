<script setup>
// Campo de formulario accesible: label asociado, error con aria-live y
// aria-invalid/aria-describedby automáticos. v-model mediante modeloValue.
import { computed } from 'vue'

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  modeloValue: { type: [String, Number], default: '' },
  tipo: { type: String, default: 'text' },
  error: { type: String, default: '' },
  ayuda: { type: String, default: '' },
  requerido: { type: Boolean, default: false },
  autocomplete: { type: String, default: undefined },
  maxlength: { type: [String, Number], default: undefined },
  placeholder: { type: String, default: undefined },
  inputmode: { type: String, default: undefined },
})
defineEmits(['update:modeloValue'])

const descrito = computed(() => {
  const ids = []
  if (props.ayuda) ids.push(`${props.id}-ayuda`)
  ids.push(`${props.id}-error`)
  return ids.join(' ')
})
</script>

<template>
  <div class="campo">
    <label :for="id">{{ label }}<template v-if="requerido"> *</template></label>
    <input
      :id="id"
      :type="tipo"
      :value="modeloValue"
      :autocomplete="autocomplete"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :inputmode="inputmode"
      :required="requerido"
      :aria-invalid="Boolean(error)"
      :aria-describedby="descrito"
      @input="$emit('update:modeloValue', $event.target.value)"
    >
    <p
      v-if="ayuda"
      :id="`${id}-ayuda`"
      class="ayuda-password"
    >
      {{ ayuda }}
    </p>
    <span
      :id="`${id}-error`"
      class="error"
      role="alert"
      aria-live="polite"
    >{{ error }}</span>
  </div>
</template>
