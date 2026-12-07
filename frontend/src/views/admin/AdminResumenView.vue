<script setup>
// Pestaña Resumen: conteos por tabla, ventas y pedidos por estado.
import { onMounted } from 'vue'
import DataTable from '@/components/admin/DataTable.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import { useAsync } from '@/composables/useAsync'
import * as adminApi from '@/services/admin.service'
import { formatearFecha, formatearPrecio } from '@/utils/formato'

const { datos, cargando, error, ejecutar } = useAsync(() => adminApi.resumen())

onMounted(ejecutar)
</script>

<template>
  <div>
    <LoadingSpinner
      v-if="cargando"
      texto="Calculando el resumen del negocio…"
    />
    <ErrorState
      v-else-if="error"
      :mensaje="error.esRed ? 'No se pudo conectar con el servidor.' : error.message"
      @reintentar="ejecutar"
    />
    <template v-else-if="datos">
      <div class="grid-resumen">
        <div
          v-for="(cantidad, nombre) in datos.tablas ?? {}"
          :key="nombre"
          class="tarjeta-resumen"
        >
          <p class="tarjeta-resumen__cifra">
            {{ cantidad }}
          </p>
          <p class="tarjeta-resumen__nombre">
            {{ nombre }}
          </p>
        </div>
      </div>

      <div class="ficha-pedido">
        <h4>Ventas</h4>
        <dl>
          <dt>Ventas totales (pedidos no cancelados)</dt>
          <dd>{{ formatearPrecio(datos.ventasTotales) }}</dd>
        </dl>
      </div>

      <div class="ficha-pedido">
        <h4>Pedidos por estado</h4>
        <DataTable :columnas="['Estado', 'Pedidos']">
          <tr
            v-for="e in datos.pedidosPorEstado ?? []"
            :key="e.estado"
          >
            <td><StatusBadge :valor="e.estado" /></td>
            <td>{{ e.total }}</td>
          </tr>
        </DataTable>
      </div>

      <p class="ayuda-password">
        Generado: {{ formatearFecha(datos.generadoEn) }}
      </p>
    </template>
  </div>
</template>
