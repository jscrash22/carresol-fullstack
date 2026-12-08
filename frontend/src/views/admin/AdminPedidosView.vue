<script setup>
// Pedidos (admin): filtro por estado, cambio de estado, confirmar pago,
// registrar envío y detalle expandible con fichas.
import { onMounted, reactive, ref } from 'vue'
import BaseModal from '@/components/base/BaseModal.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import EnvioForm from '@/components/admin/EnvioForm.vue'
import MiniaturaProducto from '@/components/admin/MiniaturaProducto.vue'
import { useAsync } from '@/composables/useAsync'
import { useConfirm } from '@/composables/useConfirm'
import * as adminApi from '@/services/admin.service'
import { useCatalogoStore } from '@/stores/catalogo'
import { useUiStore } from '@/stores/ui'
import { formatearFecha, formatearPrecio } from '@/utils/formato'

const ui = useUiStore()
const catalogo = useCatalogoStore()
const { confirmar } = useConfirm()

const ESTADOS_PEDIDO = ['pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado']
const ETIQUETAS = {
  pendiente: 'Pendiente',
  pagado: 'Pagado',
  preparando: 'En preparación',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  devuelto: 'Devuelto',
}
const etiqueta = (k) => ETIQUETAS[k] ?? k

const filtro = ref('todos')
const abiertos = reactive({})
const modalEnvio = ref(false)
const pedidoEnvio = ref(null)
const guardandoEnvio = ref(false)

const { datos: pedidos, cargando, error, ejecutar: cargar } = useAsync(() => adminApi.listarPedidos(filtro.value))

onMounted(async () => {
  if (!catalogo.productos.length) await catalogo.cargar({ silencioso: true })
  await cargar()
})

function productoDeItem(item) {
  return catalogo.productos.find(
    (p) =>
      Number(p.id) === Number(item.productoId) ||
      (p.variantes ?? []).some((v) => Number(v.id) === Number(item.varianteId)),
  )
}

async function cambiarEstado(pedido, estado) {
  if (!estado || estado === pedido.estado) return
  const ok = await confirmar({
    titulo: 'Cambiar estado del pedido',
    mensaje: `¿Pasar el pedido #${pedido.numeroPedido} de "${etiqueta(pedido.estado)}" a "${etiqueta(estado)}"?`,
    textoOk: 'Cambiar estado',
  })
  if (!ok) {
    await cargar() // restaura el select a su valor real
    return
  }
  try {
    await adminApi.cambiarEstadoPedido(pedido.id, estado)
    ui.toast(`Pedido #${pedido.numeroPedido}: ${etiqueta(estado)}.`, 'ok')
    if (estado === 'cancelado') catalogo.invalidar() // el servidor repone stock
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  } finally {
    await cargar()
  }
}

async function confirmarPago(pedido) {
  const ok = await confirmar({
    titulo: 'Confirmar pago',
    mensaje: `¿Registrar el pago del pedido #${pedido.numeroPedido} (${pedido.usuario?.email}) por ${Number(pedido.total).toFixed(2)} USD?`,
    textoOk: 'Confirmar pago',
  })
  if (!ok) return
  try {
    await adminApi.confirmarPagoPedido(pedido.id)
    ui.toast(`Pago del pedido #${pedido.numeroPedido} confirmado.`, 'ok')
    await cargar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  }
}

function abrirEnvio(pedido) {
  pedidoEnvio.value = pedido
  modalEnvio.value = true
}

async function guardarEnvio(datos) {
  guardandoEnvio.value = true
  try {
    await adminApi.registrarEnvio(pedidoEnvio.value.id, datos)
    ui.toast(`Envío del pedido #${pedidoEnvio.value.numeroPedido} registrado.`, 'ok')
    modalEnvio.value = false
    await cargar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  } finally {
    guardandoEnvio.value = false
  }
}
</script>

<template>
  <div>
    <div class="cabecera-tabla">
      <h2>Pedidos ({{ pedidos?.length ?? 0 }})</h2>
      <div class="campo-inline">
        <label
          for="filtro-pedidos"
          class="ayuda-password"
        >Estado</label>
        <select
          id="filtro-pedidos"
          v-model="filtro"
          @change="cargar"
        >
          <option value="todos">
            Todos los estados
          </option>
          <option
            v-for="e in ESTADOS_PEDIDO"
            :key="e"
            :value="e"
          >
            {{ etiqueta(e) }}
          </option>
        </select>
      </div>
    </div>

    <LoadingSpinner
      v-if="cargando"
      texto="Cargando pedidos…"
    />
    <ErrorState
      v-else-if="error"
      :mensaje="error.esRed ? 'No se pudo conectar con el servidor.' : error.message"
      @reintentar="cargar"
    />
    <p
      v-else-if="!pedidos?.length"
      class="mensaje-vacio"
    >
      No hay pedidos con ese filtro.
    </p>
    <template v-else>
      <article
        v-for="p in pedidos"
        :key="p.id"
        class="pedido pedido-admin"
      >
        <h3>
          Pedido #{{ p.numeroPedido }} — {{ p.usuario?.nombre ?? '—' }}
          <span class="ayuda-password">{{ p.usuario?.email ?? '' }}</span>
        </h3>
        <p class="pedido__meta">
          {{ formatearFecha(p.createdAt) }} — Total: {{ formatearPrecio(p.total) }}
          <StatusBadge
            :valor="p.estado"
            :texto="etiqueta(p.estado)"
          />
        </p>

        <div class="acciones acciones-pedido">
          <select
            :value="p.estado"
            :aria-label="`Nuevo estado del pedido ${p.numeroPedido}`"
            @change="cambiarEstado(p, $event.target.value)"
          >
            <option
              v-for="e in ESTADOS_PEDIDO"
              :key="e"
              :value="e"
            >
              {{ etiqueta(e) }}
            </option>
          </select>
          <button
            v-if="p.estado !== 'cancelado' && p.pago?.estado !== 'aprobado' && p.pago?.estado !== 'reembolsado'"
            type="button"
            class="btn btn-mini"
            @click="confirmarPago(p)"
          >
            Confirmar pago
          </button>
          <button
            type="button"
            class="btn btn-mini"
            @click="abrirEnvio(p)"
          >
            Registrar envío
          </button>
          <button
            type="button"
            class="btn btn-mini"
            :aria-expanded="Boolean(abiertos[p.id])"
            :aria-controls="`admin-detalle-${p.id}`"
            @click="abiertos[p.id] = !abiertos[p.id]"
          >
            {{ abiertos[p.id] ? 'Ocultar detalle' : 'Ver detalle' }}
          </button>
        </div>

        <div
          v-show="abiertos[p.id]"
          :id="`admin-detalle-${p.id}`"
          class="detalle-pedido"
        >
          <div class="ficha-pedido">
            <h4>Items</h4>
            <table>
              <caption>Items del pedido {{ p.numeroPedido }}</caption>
              <thead>
                <tr>
                  <th scope="col">
                    Imagen
                  </th>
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
                  v-for="(d, i) in p.items ?? []"
                  :key="i"
                >
                  <td><MiniaturaProducto :producto="productoDeItem(d) ?? { nombre: d.nombreProducto }" /></td>
                  <td>{{ d.nombreProducto }} ({{ [d.material, d.medida].filter(Boolean).join(' · ') }})</td>
                  <td>{{ d.cantidad }}</td>
                  <td>{{ formatearPrecio(d.precioUnitario) }}</td>
                  <td>{{ formatearPrecio(d.subtotal) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="grid-fichas">
            <div class="ficha-pedido">
              <h4>Pago</h4>
              <dl>
                <dt>Método</dt>
                <dd>{{ p.pago?.metodo ?? '—' }}</dd>
                <dt>Estado</dt>
                <dd>{{ p.pago?.estado ?? '—' }}</dd>
                <dt>Referencia</dt>
                <dd>{{ p.pago?.referenciaExterna ?? '—' }}</dd>
                <dt>Monto</dt>
                <dd>{{ p.pago ? formatearPrecio(p.pago.monto) : '—' }}</dd>
              </dl>
            </div>
            <div class="ficha-pedido">
              <h4>Envío</h4>
              <dl>
                <dt>Estado</dt>
                <dd>{{ p.envio ? etiqueta(p.envio.estado) : '—' }}</dd>
                <dt>Transportista</dt>
                <dd>{{ p.envio?.transportista ?? '—' }}</dd>
                <dt>Guía</dt>
                <dd>{{ p.envio?.numeroGuia ?? '—' }}</dd>
                <dt>Costo</dt>
                <dd>{{ p.envio ? formatearPrecio(p.envio.costo) : '—' }}</dd>
                <dt>Dirección</dt>
                <dd>
                  {{ p.envio?.direccion ? `${p.envio.direccion.alias}: ${p.envio.direccion.callePrincipal} ${p.envio.direccion.numeracion}, ${p.envio.direccion.ciudad}` : 'Sin dirección' }}
                </dd>
              </dl>
            </div>
            <div class="ficha-pedido">
              <h4>Factura</h4>
              <dl>
                <dt>Número</dt>
                <dd>{{ p.factura?.numero ?? '—' }}</dd>
                <dt>Clave de acceso</dt>
                <dd>{{ p.factura?.claveAcceso ?? '—' }}</dd>
                <dt>Tipo</dt>
                <dd>{{ p.factura?.tipoIdentificacion ?? '—' }}</dd>
                <dt>Identificación</dt>
                <dd>{{ p.factura?.identificacion ?? '—' }}</dd>
                <dt>Razón social</dt>
                <dd>{{ p.factura?.razonSocial ?? '—' }}</dd>
                <dt>Total</dt>
                <dd>{{ p.factura ? formatearPrecio(p.factura.total) : '—' }}</dd>
              </dl>
            </div>
            <div class="ficha-pedido">
              <h4>Historial</h4>
              <ol class="historial-estados">
                <li
                  v-for="(h, i) in (p.historial ?? []).slice(0, 6)"
                  :key="i"
                >
                  <strong>
                    {{ h.estadoAnterior ? `${etiqueta(h.estadoAnterior)} → ` : '' }}{{ etiqueta(h.estadoNuevo) }}
                  </strong>
                  <span>{{ h.comentario ?? '' }} ({{ h.usuario?.nombre ?? '—' }}, {{ formatearFecha(h.createdAt) }})</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </article>
    </template>

    <BaseModal
      :abierto="modalEnvio"
      :etiqueta="`Registrar envío del pedido #${pedidoEnvio?.numeroPedido ?? ''}`"
      @cerrar="modalEnvio = false"
    >
      <h2>Registrar envío del pedido #{{ pedidoEnvio?.numeroPedido }}</h2>
      <EnvioForm
        v-if="pedidoEnvio"
        :pedido="pedidoEnvio"
        :guardando="guardandoEnvio"
        @guardar="guardarEnvio"
        @cancelar="modalEnvio = false"
      />
    </BaseModal>
  </div>
</template>
