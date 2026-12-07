<script setup>
// Inventario: variantes en stock mínimo + kardex de movimientos con filtros.
import { onMounted, reactive } from 'vue'
import DataTable from '@/components/admin/DataTable.vue'
import MiniaturaProducto from '@/components/admin/MiniaturaProducto.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import { useAsync } from '@/composables/useAsync'
import * as adminApi from '@/services/admin.service'
import { useCatalogoStore } from '@/stores/catalogo'
import { formatearFecha } from '@/utils/formato'

const catalogo = useCatalogoStore()
const filtros = reactive({ tipo: 'todos', varianteId: '' })

const { datos, cargando, error, ejecutar: cargar } = useAsync(async () => {
  if (!catalogo.productos.length) await catalogo.cargar({ silencioso: true })
  const [stockBajo, movimientos] = await Promise.all([
    adminApi.stockBajo(),
    adminApi.movimientos({
      tipo: filtros.tipo,
      varianteId: filtros.varianteId || undefined,
    }),
  ])
  return { stockBajo, movimientos }
})

onMounted(cargar)

function productoDeVariante(varianteId) {
  return catalogo.productos.find((p) => (p.variantes ?? []).some((v) => Number(v.id) === Number(varianteId)))
}
</script>

<template>
  <div>
    <LoadingSpinner
      v-if="cargando"
      texto="Cargando inventario…"
    />
    <ErrorState
      v-else-if="error"
      :mensaje="error.esRed ? 'No se pudo conectar con el servidor.' : error.message"
      @reintentar="cargar"
    />
    <template v-else-if="datos">
      <div class="cabecera-tabla">
        <h2>Variantes en stock mínimo ({{ datos.stockBajo.length }})</h2>
      </div>
      <p
        v-if="!datos.stockBajo.length"
        class="mensaje-vacio"
      >
        No hay variantes por debajo de su stock mínimo. ¡Inventario saludable!
      </p>
      <DataTable
        v-else
        :columnas="['Imagen', 'SKU', 'Producto', 'Variante', 'Stock', 'Mínimo', 'Sugerido']"
        caption="Sugerencia de reposición (hasta 10)"
      >
        <tr
          v-for="v in datos.stockBajo"
          :key="v.id"
        >
          <td><MiniaturaProducto :producto="productoDeVariante(v.id) ?? { nombre: v.nombreProducto }" /></td>
          <td>{{ v.sku }}</td>
          <td>{{ v.nombreProducto }}</td>
          <td>{{ [v.material, v.medida].filter(Boolean).join(' · ') }}</td>
          <td>{{ v.stock }}</td>
          <td>{{ v.stockMinimo }}</td>
          <td>{{ v.sugerido }}</td>
        </tr>
      </DataTable>

      <div class="cabecera-tabla">
        <h2>Kardex de movimientos ({{ datos.movimientos.length }})</h2>
      </div>
      <div class="fila-filtros">
        <div class="campo">
          <label for="kardex-tipo">Tipo</label>
          <select
            id="kardex-tipo"
            v-model="filtros.tipo"
            @change="cargar"
          >
            <option value="todos">
              Todos los tipos
            </option>
            <option value="venta">
              Venta
            </option>
            <option value="compra">
              Compra
            </option>
            <option value="ajuste">
              Ajuste
            </option>
            <option value="devolucion">
              Devolución
            </option>
          </select>
        </div>
        <div class="campo">
          <label for="kardex-variante">ID de variante</label>
          <input
            id="kardex-variante"
            v-model="filtros.varianteId"
            type="number"
            min="1"
            placeholder="Ej: 12"
          >
        </div>
        <button
          type="button"
          class="btn btn-dorado"
          @click="cargar"
        >
          Filtrar
        </button>
      </div>

      <p
        v-if="!datos.movimientos.length"
        class="mensaje-vacio"
      >
        No hay movimientos con ese filtro.
      </p>
      <DataTable
        v-else
        :columnas="['Fecha', 'SKU', 'Producto', 'Tipo', 'Cantidad', 'Referencia', 'Usuario']"
      >
        <tr
          v-for="m in datos.movimientos"
          :key="m.id"
        >
          <td>{{ formatearFecha(m.createdAt) }}</td>
          <td>{{ m.sku ?? '—' }}</td>
          <td>{{ m.nombreProducto ?? '—' }}</td>
          <td><StatusBadge :valor="m.tipo" /></td>
          <td>{{ m.cantidad > 0 ? '+' : '' }}{{ m.cantidad }}</td>
          <td>{{ m.referenciaTipo ?? '' }} #{{ m.referenciaId ?? '—' }}</td>
          <td>{{ m.usuario?.nombre ?? '—' }}</td>
        </tr>
      </DataTable>
    </template>
  </div>
</template>
