<script setup>
// Tarjeta de pedido con detalle EXPANDIBLE: items, pago, envío, factura e
// historial de estados. El cliente puede cancelar mientras no esté en camino.
import { computed, ref } from 'vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import { formatearFecha, formatearPrecio } from '@/utils/formato'

const props = defineProps({
  pedido: { type: Object, required: true },
})
defineEmits(['cancelar'])

const abierto = ref(false)

const ETIQUETAS_ESTADO = {
  pendiente: 'Pendiente',
  pagado: 'Pagado',
  preparando: 'En preparación',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  devuelto: 'Devuelto',
}
const etiquetaEstado = (estado) => ETIQUETAS_ESTADO[estado] ?? estado

const cancelable = computed(() => ['pendiente', 'pagado', 'preparando'].includes(props.pedido.estado))
</script>

<template>
  <article
    class="pedido"
    :aria-labelledby="`pedido-${pedido.id}`"
  >
    <h3 :id="`pedido-${pedido.id}`">
      Pedido n.º {{ pedido.numeroPedido ?? pedido.id }}
    </h3>
    <p class="pedido__meta">
      Fecha: {{ formatearFecha(pedido.createdAt) }} — Total: {{ formatearPrecio(pedido.total) }}
      <StatusBadge
        :valor="pedido.estado"
        :texto="etiquetaEstado(pedido.estado)"
      />
      <template v-if="cancelable">
        <button
          type="button"
          class="btn btn-mini btn-rojo"
          :aria-label="`Cancelar el pedido n.º ${pedido.numeroPedido ?? pedido.id}`"
          @click="$emit('cancelar', pedido)"
        >
          Cancelar pedido
        </button>
      </template>
    </p>

    <button
      type="button"
      class="btn btn-mini"
      :aria-expanded="abierto"
      :aria-controls="`detalle-pedido-${pedido.id}`"
      @click="abierto = !abierto"
    >
      {{ abierto ? 'Ocultar detalle' : 'Ver detalle' }}
    </button>

    <div
      v-show="abierto"
      :id="`detalle-pedido-${pedido.id}`"
      class="detalle-pedido"
    >
      <table>
        <caption>Productos del pedido</caption>
        <thead>
          <tr>
            <th scope="col">
              Producto
            </th>
            <th scope="col">
              Cantidad
            </th>
            <th scope="col">
              Precio unitario
            </th>
            <th scope="col">
              Subtotal
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(d, i) in pedido.items ?? []"
            :key="i"
          >
            <td>
              {{ d.nombreProducto }}
              <template v-if="[d.material, d.medida].filter(Boolean).length">
                ({{ [d.material, d.medida].filter(Boolean).join(' · ') }})
              </template>
            </td>
            <td>{{ d.cantidad }}</td>
            <td>{{ formatearPrecio(d.precioUnitario) }}</td>
            <td>{{ formatearPrecio(d.subtotal ?? d.precioUnitario * d.cantidad) }}</td>
          </tr>
        </tbody>
      </table>

      <div class="grid-fichas">
        <div class="ficha-pedido">
          <h4>Pago</h4>
          <dl>
            <dt>Método</dt>
            <dd>{{ pedido.pago?.metodo ?? '—' }}</dd>
            <dt>Estado</dt>
            <dd>{{ pedido.pago?.estado ?? '—' }}</dd>
            <dt>Referencia</dt>
            <dd>{{ pedido.pago?.referenciaExterna ?? '—' }}</dd>
            <dt>Monto</dt>
            <dd>{{ pedido.pago ? formatearPrecio(pedido.pago.monto) : '—' }}</dd>
          </dl>
        </div>

        <div class="ficha-pedido">
          <h4>Envío</h4>
          <dl>
            <dt>Estado</dt>
            <dd>{{ pedido.envio ? etiquetaEstado(pedido.envio.estado) : '—' }}</dd>
            <dt>Transportista</dt>
            <dd>{{ pedido.envio?.transportista ?? '—' }}</dd>
            <dt>Número de guía</dt>
            <dd>{{ pedido.envio?.numeroGuia ?? '—' }}</dd>
            <dt>Costo</dt>
            <dd>{{ pedido.envio ? formatearPrecio(pedido.envio.costo) : '—' }}</dd>
            <dt>Dirección</dt>
            <dd>
              {{
                pedido.envio?.direccion
                  ? `${pedido.envio.direccion.alias}: ${pedido.envio.direccion.callePrincipal} ${pedido.envio.direccion.numeracion}, ${pedido.envio.direccion.ciudad}`
                  : 'Sin dirección (retiro en tienda)'
              }}
            </dd>
          </dl>
        </div>

        <div class="ficha-pedido">
          <h4>Factura</h4>
          <dl>
            <dt>Número</dt>
            <dd>{{ pedido.factura?.numero ?? '—' }}</dd>
            <dt>Clave de acceso</dt>
            <dd>{{ pedido.factura?.claveAcceso ?? '—' }}</dd>
            <dt>Razón social</dt>
            <dd>{{ pedido.factura?.razonSocial ?? '—' }}</dd>
            <dt>Total</dt>
            <dd>{{ pedido.factura ? formatearPrecio(pedido.factura.total) : '—' }}</dd>
          </dl>
        </div>
      </div>

      <div class="ficha-pedido">
        <h4>Historial de estados</h4>
        <ol class="historial-estados">
          <li
            v-for="(h, i) in pedido.historial ?? []"
            :key="i"
          >
            <strong>
              {{ h.estadoAnterior ? `${etiquetaEstado(h.estadoAnterior)} → ` : ''
              }}{{ etiquetaEstado(h.estadoNuevo) }}
            </strong>
            <span>
              {{
                [h.comentario, h.usuario?.nombre, formatearFecha(h.createdAt)]
                  .filter(Boolean)
                  .join(' — ')
              }}
            </span>
          </li>
        </ol>
      </div>
    </div>
  </article>
</template>
