<script setup>
// Listado de pedidos del usuario con detalle expandible y cancelación.
import { onMounted } from 'vue'
import EmptyState from '@/components/base/EmptyState.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import PedidoCard from '@/components/pedidos/PedidoCard.vue'
import { useConfirm } from '@/composables/useConfirm'
import { usePedidosStore } from '@/stores/pedidos'
import { useUiStore } from '@/stores/ui'

const pedidos = usePedidosStore()
const ui = useUiStore()
const { confirmar } = useConfirm()

onMounted(() => cargar())

async function cargar() {
  try {
    await pedidos.cargarMios()
  } catch {
    /* el error queda en el store */
  }
}

async function cancelar(pedido) {
  const numero = pedido.numeroPedido ?? pedido.id
  const ok = await confirmar({
    titulo: 'Cancelar pedido',
    mensaje: `¿Cancelar tu pedido n.º ${numero} por un total de $${Number(pedido.total).toFixed(2)}?`,
    textoOk: 'Cancelar pedido',
    peligro: true,
  })
  if (!ok) return
  try {
    await pedidos.cancelar(pedido.id)
    ui.toast(`Pedido n.º ${numero} cancelado.`, 'ok')
  } catch (error) {
    ui.toast(
      error?.esRed ? 'No se pudo conectar con el servidor.' : error?.message || 'No se pudo cancelar.',
      'error',
    )
  }
}
</script>

<template>
  <div>
    <h2>Mis pedidos</h2>

    <LoadingSpinner
      v-if="pedidos.cargando && !pedidos.mios.length"
      texto="Buscando tus pedidos…"
    />
    <ErrorState
      v-else-if="pedidos.error && !pedidos.mios.length"
      :mensaje="
        pedidos.error?.esRed
          ? 'No se pudo conectar con el servidor. Revisa que la API esté en marcha.'
          : pedidos.error?.message
      "
      @reintentar="cargar"
    />
    <EmptyState
      v-else-if="!pedidos.mios.length"
      mensaje="Todavía no tienes pedidos. Explora el catálogo y realiza tu primera compra."
    />

    <div v-else>
      <PedidoCard
        v-for="pedido in pedidos.mios"
        :key="pedido.id"
        :pedido="pedido"
        @cancelar="cancelar"
      />
    </div>
  </div>
</template>
