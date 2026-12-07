<script setup>
// Resumen lateral del checkout. Los valores son ESTIMADOS: el servidor recalcula
// subtotal, envío, IVA y total definitivos al confirmar el pedido.
import { formatearPrecio } from '@/utils/formato'

defineProps({
  items: { type: Array, default: () => [] },
  subtotal: { type: Number, default: 0 },
  iva: { type: Number, default: 0 },
  ivaPorcentaje: { type: Number, default: 0.15 },
  envio: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
})
</script>

<template>
  <aside
    class="checkout-resumen"
    aria-labelledby="titulo-resumen-checkout"
  >
    <h2 id="titulo-resumen-checkout">
      Resumen del pedido
    </h2>
    <ul class="checkout-items">
      <li
        v-for="item in items"
        :key="item.varianteId"
      >
        <strong>
          {{ item.nombre }}
          <template v-if="[item.material, item.medida].filter(Boolean).length">
            ({{ [item.material, item.medida].filter(Boolean).join(' · ') }})
          </template>
        </strong>
        <span> × {{ item.cantidad }} — {{ formatearPrecio(item.precio * item.cantidad) }}</span>
      </li>
    </ul>
    <dl>
      <dt>Subtotal</dt>
      <dd>{{ formatearPrecio(subtotal) }}</dd>
      <dt>IVA ({{ Math.round(ivaPorcentaje * 100) }}%)</dt>
      <dd>{{ formatearPrecio(iva) }}</dd>
      <dt>Envío</dt>
      <dd>{{ formatearPrecio(envio) }} (estándar)</dd>
      <dt class="total-fila">
        Total estimado
      </dt>
      <dd class="total-fila">
        {{ formatearPrecio(total) }}
      </dd>
    </dl>
    <p class="ayuda-password">
      Puedes pedir todas las unidades que haya en stock. El servidor valida el stock y calcula
      subtotal, envío, IVA y total definitivos.
    </p>
  </aside>
</template>
