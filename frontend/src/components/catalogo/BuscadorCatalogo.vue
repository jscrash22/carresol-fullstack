<script setup>
// Buscador con debounce de 300 ms: el padre solo recibe el texto estabilizado.
import { ref, watch } from 'vue'
import { useDebounce } from '@/composables/useDebounce'

const props = defineProps({
  modelo: { type: String, default: '' },
})
const emit = defineEmits(['buscar'])

const texto = ref(props.modelo)
const textoRetrasado = useDebounce(texto, 300)
watch(textoRetrasado, (valor) => emit('buscar', valor))
watch(
  () => props.modelo,
  (valor) => {
    if (valor !== texto.value) texto.value = valor ?? ''
  },
)
</script>

<template>
  <div class="campo buscador">
    <label for="buscador-catalogo">Buscar productos</label>
    <input
      id="buscador-catalogo"
      v-model="texto"
      type="search"
      placeholder="Nombre o descripción…"
      maxlength="80"
      autocomplete="off"
    >
  </div>
</template>
