<script setup>
// Badge de estado (pedido, compra, movimiento, usuario…).
defineProps({
  valor: { type: String, default: '' },
  texto: { type: String, default: '' },
})
</script>

<template>
  <span
    class="badge"
    :class="`badge-${valor}`"
  >{{ texto || valor }}</span>
</template>
