<script setup>
// Compras a proveedores: borrador → ordenada → recibida/cancelada.
// Recibir repone stock; se invalida el catálogo para reflejarlo.
import { onMounted, reactive, ref } from 'vue'
import BaseModal from '@/components/base/BaseModal.vue'
import CompraForm from '@/components/admin/CompraForm.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import { useAsync } from '@/composables/useAsync'
import { useConfirm } from '@/composables/useConfirm'
import * as adminApi from '@/services/admin.service'
import { useCatalogoStore } from '@/stores/catalogo'
import { useUiStore } from '@/stores/ui'
import { formatearFecha, formatearPrecio } from '@/utils/formato'

const ui = useUiStore()
const catalogo = useCatalogoStore()
const { confirmar } = useConfirm()

const abiertos = reactive({})
const modalAbierto = ref(false)
const editando = ref(null)
const guardando = ref(false)

const { datos, cargando, error, ejecutar: cargar } = useAsync(async () => {
  if (!catalogo.productos.length) await catalogo.cargar({ silencioso: true })
  const [compras, proveedores, productos] = await Promise.all([
    adminApi.listarCompras(),
    adminApi.listarProveedores(),
    adminApi.listarProductos(),
  ])
  return { compras, proveedores, productos }
})

onMounted(cargar)

function nueva() {
  editando.value = null
  modalAbierto.value = true
}

function editar(compra) {
  editando.value = compra
  modalAbierto.value = true
}

async function guardar(datosCompra) {
  guardando.value = true
  try {
    if (editando.value) await adminApi.actualizarCompra(editando.value.id, datosCompra)
    else await adminApi.crearCompra(datosCompra)
    ui.toast(editando.value ? 'Compra actualizada (borrador).' : 'Compra creada en borrador.', 'ok')
    modalAbierto.value = false
    await cargar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  } finally {
    guardando.value = false
  }
}

async function cambiarEstado(compra, estado) {
  const textos = {
    ordenada: `¿Marcar la compra #${compra.numeroCompra} como ORDENADA al proveedor ${compra.proveedor?.nombre}?`,
    recibida: `¿Registrar la RECEPCIÓN de la compra #${compra.numeroCompra}? El stock de sus variantes se repone.`,
    cancelada: `¿Cancelar la compra #${compra.numeroCompra}?`,
  }
  const ok = await confirmar({
    titulo: estado === 'recibida' ? 'Recibir compra' : estado === 'ordenada' ? 'Ordenar compra' : 'Cancelar compra',
    mensaje: textos[estado],
    textoOk: estado === 'cancelada' ? 'Cancelar compra' : 'Confirmar',
    peligro: estado === 'cancelada',
  })
  if (!ok) return
  try {
    await adminApi.cambiarEstadoCompra(compra.id, estado)
    ui.toast(
      estado === 'recibida'
        ? `Compra #${compra.numeroCompra} recibida: stock repuesto.`
        : `Compra #${compra.numeroCompra}: ${estado}.`,
      'ok',
    )
    if (estado === 'recibida' || estado === 'cancelada') catalogo.invalidar()
    await cargar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  }
}
</script>

<template>
  <div>
    <div class="cabecera-tabla">
      <h2>Compras ({{ datos?.compras?.length ?? 0 }})</h2>
      <button
        type="button"
        class="btn btn-dorado"
        aria-label="Registrar una compra a proveedor"
        @click="nueva"
      >
        + Nueva compra
      </button>
    </div>

    <LoadingSpinner
      v-if="cargando"
      texto="Cargando compras…"
    />
    <ErrorState
      v-else-if="error"
      :mensaje="error.esRed ? 'No se pudo conectar con el servidor.' : error.message"
      @reintentar="cargar"
    />
    <p
      v-else-if="!datos?.compras?.length"
      class="mensaje-vacio"
    >
      No hay compras registradas.
    </p>
    <template v-else>
      <article
        v-for="c in datos.compras"
        :key="c.id"
        class="pedido pedido-admin"
      >
        <h3>
          Compra #{{ c.numeroCompra }} — {{ c.proveedor?.nombre ?? '—' }}
          <span class="ayuda-password">RUC {{ c.proveedor?.ruc ?? '—' }}</span>
        </h3>
        <p class="pedido__meta">
          Comprada: {{ formatearFecha(c.fechaCompra ?? c.createdAt) }} — Total: {{ formatearPrecio(c.total) }}
          <StatusBadge :valor="c.estado" />
          <template v-if="c.fechaRecepcion">
            (recibida: {{ formatearFecha(c.fechaRecepcion) }})
          </template>
        </p>

        <div class="acciones acciones-pedido">
          <template v-if="c.estado === 'borrador' || c.estado === 'ordenada'">
            <button
              type="button"
              class="btn btn-mini"
              @click="editar(c)"
            >
              Editar
            </button>
            <button
              v-if="c.estado === 'borrador'"
              type="button"
              class="btn btn-mini"
              @click="cambiarEstado(c, 'ordenada')"
            >
              Ordenar
            </button>
            <button
              v-else
              type="button"
              class="btn btn-mini"
              @click="cambiarEstado(c, 'recibida')"
            >
              Recibir
            </button>
            <button
              type="button"
              class="btn btn-mini btn-rojo"
              @click="cambiarEstado(c, 'cancelada')"
            >
              Cancelar
            </button>
          </template>
          <button
            type="button"
            class="btn btn-mini"
            :aria-expanded="Boolean(abiertos[c.id])"
            :aria-controls="`admin-detalle-compra-${c.id}`"
            @click="abiertos[c.id] = !abiertos[c.id]"
          >
            {{ abiertos[c.id] ? 'Ocultar detalle' : 'Ver detalle' }}
          </button>
        </div>

        <div
          v-show="abiertos[c.id]"
          :id="`admin-detalle-compra-${c.id}`"
          class="detalle-pedido"
        >
          <table>
            <caption>Items de la compra</caption>
            <thead>
              <tr>
                <th scope="col">
                  Producto
                </th>
                <th scope="col">
                  SKU
                </th>
                <th scope="col">
                  Cantidad
                </th>
                <th scope="col">
                  Costo unitario
                </th>
                <th scope="col">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(i, idx) in c.items ?? []"
                :key="idx"
              >
                <td>{{ i.nombreProducto }} ({{ [i.material, i.medida].filter(Boolean).join(' · ') }})</td>
                <td>{{ i.sku ?? '—' }}</td>
                <td>{{ i.cantidad }}</td>
                <td>{{ formatearPrecio(i.costoUnitario) }}</td>
                <td>{{ formatearPrecio(i.subtotal) }}</td>
              </tr>
            </tbody>
          </table>
          <p
            v-if="c.notas"
            class="ayuda-password"
          >
            Notas: {{ c.notas }}
          </p>
          <p
            v-if="c.numeroFacturaProveedor"
            class="ayuda-password"
          >
            Factura del proveedor: {{ c.numeroFacturaProveedor }}
          </p>
        </div>
      </article>
    </template>

    <BaseModal
      :abierto="modalAbierto"
      :etiqueta="editando ? `Editar compra #${editando.numeroCompra}` : 'Nueva compra'"
      variante="ancho"
      @cerrar="modalAbierto = false"
    >
      <h2>{{ editando ? `Editar compra #${editando.numeroCompra}` : 'Nueva compra a proveedor' }}</h2>
      <CompraForm
        v-if="datos"
        :compra="editando"
        :proveedores="datos.proveedores"
        :productos="datos.productos"
        :guardando="guardando"
        @guardar="guardar"
        @cancelar="modalAbierto = false"
      />
    </BaseModal>
  </div>
</template>
