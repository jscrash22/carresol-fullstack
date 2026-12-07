<script setup>
// Usuarios: listado y cambio de rol/estado con confirmación.
import { onMounted, reactive, ref } from 'vue'
import DataTable from '@/components/admin/DataTable.vue'
import BaseModal from '@/components/base/BaseModal.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import { useAsync } from '@/composables/useAsync'
import { useConfirm } from '@/composables/useConfirm'
import * as adminApi from '@/services/admin.service'
import { useUiStore } from '@/stores/ui'
import { formatearFecha } from '@/utils/formato'

const ui = useUiStore()
const { confirmar } = useConfirm()
const { datos: usuarios, cargando, error, ejecutar: cargar } = useAsync(adminApi.listarUsuarios)

const modalAbierto = ref(false)
const seleccionado = ref(null)
const guardando = ref(false)
const datos = reactive({ role: 'user', activo: true })

onMounted(cargar)

function abrir(usuario) {
  seleccionado.value = usuario
  datos.role = usuario.role
  datos.activo = usuario.activo
  modalAbierto.value = true
}

async function guardar() {
  const u = seleccionado.value
  const cambios = []
  if (datos.role !== u.role) cambios.push(`rol: ${u.role} → ${datos.role}`)
  if (datos.activo !== u.activo) cambios.push(`estado: ${u.activo ? 'activo' : 'inactivo'} → ${datos.activo ? 'activo' : 'inactivo'}`)
  if (!cambios.length) {
    ui.toast('No se solicitó ningún cambio.', 'info')
    modalAbierto.value = false
    return
  }
  const ok = await confirmar({
    titulo: 'Confirmar cambio de usuario',
    mensaje: `¿Aplicar en ${u.nombre} (${u.email}) los cambios: ${cambios.join(', ')}?`,
    textoOk: 'Aplicar cambios',
    peligro: datos.activo === false || datos.role !== 'admin',
  })
  if (!ok) return
  guardando.value = true
  try {
    await adminApi.cambiarUsuario(u.id, { role: datos.role, activo: datos.activo })
    ui.toast(`Usuario ${u.nombre} actualizado.`, 'ok')
    modalAbierto.value = false
    await cargar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <div>
    <LoadingSpinner
      v-if="cargando"
      texto="Cargando usuarios…"
    />
    <ErrorState
      v-else-if="error"
      :mensaje="error.esRed ? 'No se pudo conectar con el servidor.' : error.message"
      @reintentar="cargar"
    />
    <template v-else-if="usuarios">
      <div class="cabecera-tabla">
        <h2>Usuarios ({{ usuarios.length }})</h2>
      </div>
      <DataTable
        :columnas="['ID', 'Nombre', 'Email', 'Cédula', 'Rol', 'Pedidos', 'Estado', 'Último acceso', 'Creado', 'Acciones']"
      >
        <tr
          v-for="u in usuarios"
          :key="u.id"
        >
          <td>{{ u.id }}</td>
          <td>{{ u.nombre }}</td>
          <td>{{ u.email }}</td>
          <td>{{ u.cedula ?? '—' }}</td>
          <td>
            <StatusBadge
              :valor="u.role === 'admin' ? 'preparando' : 'pendiente'"
              :texto="u.role === 'admin' ? 'Administrador' : 'Cliente'"
            />
          </td>
          <td>{{ u.totalPedidos ?? 0 }}</td>
          <td>
            <StatusBadge
              :valor="u.activo ? 'activo' : 'inactivo'"
              :texto="u.activo ? 'Activo' : 'Inactivo'"
            />
          </td>
          <td>{{ formatearFecha(u.ultimoLogin) }}</td>
          <td>{{ formatearFecha(u.createdAt) }}</td>
          <td>
            <button
              type="button"
              class="btn btn-mini"
              :aria-label="`Cambiar rol o estado de ${u.nombre}`"
              @click="abrir(u)"
            >
              Cambiar rol / estado
            </button>
          </td>
        </tr>
      </DataTable>
    </template>

    <BaseModal
      :abierto="modalAbierto"
      etiqueta="Cambiar usuario"
      @cerrar="modalAbierto = false"
    >
      <h2>Cambiar usuario</h2>
      <p class="ayuda-password">
        {{ seleccionado?.nombre }} · {{ seleccionado?.email }}
      </p>
      <div class="campo">
        <label for="usuario-rol">Rol</label>
        <select
          id="usuario-rol"
          v-model="datos.role"
        >
          <option value="user">
            Cliente
          </option>
          <option value="admin">
            Administrador
          </option>
        </select>
      </div>
      <div class="campo campo-check">
        <input
          id="usuario-activo"
          v-model="datos.activo"
          type="checkbox"
        >
        <label for="usuario-activo">Cuenta activa (si se desactiva, su token deja de servir)</label>
      </div>
      <p class="ayuda-password">
        No se puede desactivar ni quitar el rol al propio administrador, ni dejar el sistema
        sin un administrador activo.
      </p>
      <div class="acciones-modal">
        <button
          type="button"
          class="btn btn-rojo"
          @click="modalAbierto = false"
        >
          Cancelar
        </button>
        <button
          type="button"
          class="btn btn-dorado"
          :disabled="guardando"
          data-foco
          @click="guardar"
        >
          {{ guardando ? 'Guardando…' : 'Guardar' }}
        </button>
      </div>
    </BaseModal>
  </div>
</template>
