<script setup>
// Parámetros del sistema: cada fila es editable y se guarda por clave.
import { onMounted, reactive } from 'vue'
import DataTable from '@/components/admin/DataTable.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import { useAsync } from '@/composables/useAsync'
import * as adminApi from '@/services/admin.service'
import { useUiStore } from '@/stores/ui'
import { formatearFecha } from '@/utils/formato'

const ui = useUiStore()
const valores = reactive({})
const { datos: parametros, cargando, error, ejecutar: cargar } = useAsync(adminApi.listarParametros)

onMounted(async () => {
  await cargar()
  for (const p of parametros.value ?? []) valores[p.clave] = p.valor
})

async function guardar(parametro) {
  const valor = String(valores[parametro.clave] ?? '').trim()
  if (!valor) {
    ui.toast('El valor no puede estar vacío.', 'error')
    return
  }
  try {
    await adminApi.actualizarParametro(parametro.clave, valor)
    ui.toast(`Parámetro "${parametro.clave}" actualizado a "${valor}".`, 'ok')
    await cargar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  }
}
</script>

<template>
  <div>
    <LoadingSpinner
      v-if="cargando && !parametros"
      texto="Cargando parámetros…"
    />
    <ErrorState
      v-else-if="error"
      :mensaje="error.esRed ? 'No se pudo conectar con el servidor.' : error.message"
      @reintentar="cargar"
    />
    <template v-else-if="parametros">
      <div class="cabecera-tabla">
        <h2>Parámetros del sistema ({{ parametros.length }})</h2>
      </div>
      <p class="ayuda-password">
        Los cambios se aplican a los próximos pedidos (IVA, envío, moneda…).
      </p>
      <DataTable :columnas="['Clave', 'Descripción', 'Valor', 'Actualizado', 'Acción']">
        <tr
          v-for="p in parametros"
          :key="p.clave"
        >
          <td>{{ p.clave }}</td>
          <td>{{ p.descripcion ?? '—' }}</td>
          <td>
            <input
              v-model="valores[p.clave]"
              type="text"
              maxlength="120"
              :aria-label="`Valor del parámetro ${p.clave}`"
            >
          </td>
          <td>{{ formatearFecha(p.updatedAt) }}</td>
          <td>
            <button
              type="button"
              class="btn btn-mini"
              :aria-label="`Guardar el parámetro ${p.clave}`"
              @click="guardar(p)"
            >
              Guardar
            </button>
          </td>
        </tr>
      </DataTable>
    </template>
  </div>
</template>
