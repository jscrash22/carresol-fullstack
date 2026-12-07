<script setup>
// Pantalla de éxito del checkout con el resumen real devuelto por el servidor.
import { formatearPrecio } from '@/utils/formato'

defineProps({
  pedido: { type: Object, required: true },
})
</script>

<template>
  <div
    class="pedido exito-pedido"
    role="status"
    aria-live="polite"
    tabindex="-1"
  >
    <h2>¡Pedido confirmado!</h2>
    <p class="pedido__meta">
      Gracias por tu compra. <strong>Pedido n.º {{ pedido.numeroPedido }}</strong>
    </p>
    <table>
      <caption>Resumen del pedido confirmado</caption>
      <tbody>
        <tr>
          <th scope="row">
            Estado
          </th>
          <td>{{ pedido.estado }}</td>
        </tr>
        <tr>
          <th scope="row">
            Subtotal
          </th>
          <td>{{ formatearPrecio(pedido.subtotal) }}</td>
        </tr>
        <tr>
          <th scope="row">
            Envío
          </th>
          <td>{{ formatearPrecio(pedido.costoEnvio) }}</td>
        </tr>
        <tr>
          <th scope="row">
            IVA ({{ pedido.ivaPorcentaje }}%)
          </th>
          <td>{{ formatearPrecio(pedido.ivaValor) }}</td>
        </tr>
        <tr>
          <th scope="row">
            Total pagado
          </th>
          <td>{{ formatearPrecio(pedido.total) }}</td>
        </tr>
        <tr>
          <th scope="row">
            Método de pago
          </th>
          <td>{{ pedido.pago ? `${pedido.pago.metodo} (${pedido.pago.estado})` : '—' }}</td>
        </tr>
        <tr>
          <th scope="row">
            Número de factura
          </th>
          <td>{{ pedido.factura?.numero ?? '—' }}</td>
        </tr>
        <tr>
          <th scope="row">
            Clave de acceso
          </th>
          <td>{{ pedido.factura?.claveAcceso ?? '—' }}</td>
        </tr>
        <tr v-if="pedido.envio?.direccion">
          <th scope="row">
            Envío a
          </th>
          <td>
            {{ pedido.envio.direccion.alias }}: {{ pedido.envio.direccion.callePrincipal }}
            {{ pedido.envio.direccion.numeracion }}, {{ pedido.envio.direccion.ciudad }}
          </td>
        </tr>
      </tbody>
    </table>
    <div class="panel-carrito__acciones">
      <RouterLink
        class="btn btn-dorado"
        to="/cuenta"
      >Ver mis pedidos</RouterLink>
      <RouterLink
        class="btn"
        to="/catalogo"
      >Seguir comprando</RouterLink>
    </div>
  </div>
</template>
