<script setup>
// Auditoría: filtros por tabla/acción y detalle de datos anteriores/nuevos.
import { onMounted, reactive, ref } from 'vue'
import DataTable from '@/components/admin/DataTable.vue'
import BaseModal from '@/components/base/BaseModal.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import { useAsync } from '@/composables/useAsync'
import * as adminApi from '@/services/admin.service'
import { formatearFecha } from '@/utils/formato'

const filtros = reactive({ tabla: '', accion: undefined })
const seleccionado = ref(null)

const { datos, cargando, error, ejecutar: cargar } = useAsync(() =>
  adminApi.auditoria({ tabla: filtros.tabla || undefined, accion: filtros.accion }),
)

onMounted(cargar)
</script>

<template>
  <div>
    <div class="cabecera-tabla">
      <h2>Auditoría ({{ datos?.total ?? datos?.filas?.length ?? 0 }} registros)</h2>
    </div>
    <div class="fila-filtros">
      <div class="campo">
        <label for="auditoria-tabla">Tabla</label>
        <input
          id="auditoria-tabla"
          v-model="filtros.tabla"
          type="text"
          placeholder="Ej: pedido"
        >
      </div>
      <div class="campo">
        <label for="auditoria-accion">Acción</label>
        <select
          id="auditoria-accion"
          v-model="filtros.accion"
        >
          <option :value="undefined">
            Todas las acciones
          </option>
          <option value="INSERT">
            Alta
          </option>
          <option value="UPDATE">
            Cambio
          </option>
          <option value="DELETE">
            Baja
          </option>
        </select>
      </div>
      <button
        type="button"
        class="btn btn-dorado"
        @click="cargar"
      >
        Filtrar
      </button>
    </div>

    <LoadingSpinner
      v-if="cargando"
      texto="Consultando la auditoría…"
    />
    <ErrorState
      v-else-if="error"
      :mensaje="error.esRed ? 'No se pudo conectar con el servidor.' : error.message"
      @reintentar="cargar"
    />
    <template v-else-if="datos">
      <p
        v-if="!(datos.filas ?? []).length"
        class="mensaje-vacio"
      >
        No hay registros con ese filtro.
      </p>
      <DataTable
        v-else
        :columnas="['ID', 'Fecha', 'Tabla', 'Registro', 'Acción', 'Usuario', 'Acciones']"
      >
        <tr
          v-for="a in datos.filas"
          :key="a.id"
        >
          <td>{{ a.id }}</td>
          <td>{{ formatearFecha(a.createdAt) }}</td>
          <td>{{ a.tabla }}</td>
          <td>{{ a.registroId ?? '—' }}</td>
          <td><StatusBadge :valor="a.accion" /></td>
          <td>{{ a.usuario ? `${a.usuario.nombre} (${a.usuario.email})` : '—' }}</td>
          <td>
            <button
              type="button"
              class="btn btn-mini"
              :aria-label="`Ver los datos del registro de auditoría ${a.id}`"
              @click="seleccionado = a"
            >
              Ver cambios
            </button>
          </td>
        </tr>
      </DataTable>
    </template>

    <BaseModal
      :abierto="Boolean(seleccionado)"
      :etiqueta="`Auditoría ${seleccionado?.id ?? ''}`"
      variante="ancho"
      @cerrar="seleccionado = null"
    >
      <h2 v-if="seleccionado">
        Auditoría #{{ seleccionado.id }} — {{ seleccionado.tabla }} ({{ seleccionado.accion }})
      </h2>
      <div class="ficha-pedido">
        <h4>Datos anteriores</h4>
        <pre class="codigo-auditoria">{{ seleccionado?.datosAnteriores ? JSON.stringify(seleccionado.datosAnteriores, null, 2) : '(vacío)' }}</pre>
      </div>
      <div class="ficha-pedido">
        <h4>Datos nuevos</h4>
        <pre class="codigo-auditoria">{{ seleccionado?.datosNuevos ? JSON.stringify(seleccionado.datosNuevos, null, 2) : '(vacío)' }}</pre>
      </div>
    </BaseModal>
  </div>
</template>
