<script setup>
// Indicador accesible del paso actual del checkout.
defineProps({
  paso: { type: Number, default: 1 },
})

const PASOS = [
  { n: 1, etiqueta: 'Dirección' },
  { n: 2, etiqueta: 'Pago y facturación' },
  { n: 3, etiqueta: 'Confirmación' },
]
</script>

<template>
  <ol
    class="indicador-pasos"
    aria-label="Pasos del checkout"
  >
    <li
      v-for="p in PASOS"
      :key="p.n"
      :class="{ activo: p.n === paso, completado: p.n < paso }"
      :aria-current="p.n === paso ? 'step' : undefined"
    >
      <span
        class="indicador-pasos__numero"
        aria-hidden="true"
      >{{ p.n }}</span>
      {{ p.etiqueta }}
    </li>
  </ol>
</template>
