<script setup>
// Proveedores: CRUD completo (el backend desactiva en vez de borrar si hay compras).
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

const ui = useUiStore()
const { confirmar } = useConfirm()
const { datos: proveedores, cargando, error, ejecutar: cargar } = useAsync(() => adminApi.listarProveedores(true))

const modalAbierto = ref(false)
const editando = ref(null)
const guardando = ref(false)
const errores = reactive({})
const form = reactive({
  nombre: '',
  ruc: '',
  email: '',
  telefono: '',
  direccion: '',
  contacto: '',
  activo: true,
})

onMounted(cargar)

function nuevo() {
  editando.value = null
  Object.assign(form, { nombre: '', ruc: '', email: '', telefono: '', direccion: '', contacto: '', activo: true })
  Object.keys(errores).forEach((k) => delete errores[k])
  modalAbierto.value = true
}

function editar(proveedor) {
  editando.value = proveedor
  Object.assign(form, {
    nombre: proveedor.nombre,
    ruc: proveedor.ruc,
    email: proveedor.email ?? '',
    telefono: proveedor.telefono ?? '',
    direccion: proveedor.direccion ?? '',
    contacto: proveedor.contacto ?? '',
    activo: proveedor.activo,
  })
  modalAbierto.value = true
}

function validar() {
  Object.keys(errores).forEach((k) => delete errores[k])
  if (form.nombre.trim().length < 3) errores.nombre = 'El nombre admite entre 3 y 120 caracteres.'
  if (!/^\d{13}$/.test(form.ruc.trim())) errores.ruc = 'El RUC debe tener 13 dígitos.'
  if (form.telefono.trim() && !/^0\d{8,9}$/.test(form.telefono.trim())) {
    errores.telefono = 'El teléfono debe tener el formato 0XXXXXXXXX.'
  }
  return !Object.keys(errores).length
}

async function guardar() {
  if (!validar()) return
  guardando.value = true
  try {
    const payload = {
      nombre: form.nombre.trim(),
      ruc: form.ruc.trim(),
      email: form.email.trim() || undefined,
      telefono: form.telefono.trim() || undefined,
      direccion: form.direccion.trim() || undefined,
      contacto: form.contacto.trim() || undefined,
      activo: form.activo,
    }
    if (editando.value) await adminApi.actualizarProveedor(editando.value.id, payload)
    else await adminApi.crearProveedor(payload)
    ui.toast(editando.value ? 'Proveedor actualizado.' : 'Proveedor creado.', 'ok')
    modalAbierto.value = false
    await cargar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  } finally {
    guardando.value = false
  }
}

async function eliminar(proveedor) {
  const ok = await confirmar({
    titulo: 'Eliminar proveedor',
    mensaje: `¿Eliminar al proveedor "${proveedor.nombre}"? Si tiene compras registradas solo se desactiva.`,
    textoOk: 'Eliminar',
    peligro: true,
  })
  if (!ok) return
  try {
    await adminApi.eliminarProveedor(proveedor.id)
    ui.toast('Proveedor eliminado.', 'ok')
    await cargar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  }
}
</script>

<template>
  <div>
    <LoadingSpinner
      v-if="cargando"
      texto="Cargando proveedores…"
    />
    <ErrorState
      v-else-if="error"
      :mensaje="error.esRed ? 'No se pudo conectar con el servidor.' : error.message"
      @reintentar="cargar"
    />
    <template v-else-if="proveedores">
      <div class="cabecera-tabla">
        <h2>Proveedores ({{ proveedores.length }})</h2>
        <button
          type="button"
          class="btn btn-dorado"
          @click="nuevo"
        >
          + Nuevo proveedor
        </button>
      </div>
      <p
        v-if="!proveedores.length"
        class="mensaje-vacio"
      >
        No hay proveedores.
      </p>
      <DataTable
        v-else
        :columnas="['ID', 'Nombre', 'RUC', 'Email', 'Teléfono', 'Contacto', 'Estado', 'Acciones']"
      >
        <tr
          v-for="p in proveedores"
          :key="p.id"
        >
          <td>{{ p.id }}</td>
          <td>{{ p.nombre }}</td>
          <td>{{ p.ruc }}</td>
          <td>{{ p.email ?? '—' }}</td>
          <td>{{ p.telefono ?? '—' }}</td>
          <td>{{ p.contacto ?? '—' }}</td>
          <td>
            <StatusBadge
              :valor="p.activo ? 'activo' : 'inactivo'"
              :texto="p.activo ? 'Activo' : 'Inactivo'"
            />
          </td>
          <td class="acciones-celda">
            <button
              type="button"
              class="btn btn-mini"
              @click="editar(p)"
            >
              Editar
            </button>
            <button
              type="button"
              class="btn btn-mini btn-rojo"
              @click="eliminar(p)"
            >
              Eliminar
            </button>
          </td>
        </tr>
      </DataTable>
    </template>

    <BaseModal
      :abierto="modalAbierto"
      :etiqueta="editando ? `Editar ${editando.nombre}` : 'Nuevo proveedor'"
      @cerrar="modalAbierto = false"
    >
      <h2>{{ editando ? `Editar "${editando.nombre}"` : 'Nuevo proveedor' }}</h2>
      <form
        novalidate
        @submit.prevent="guardar"
      >
        <div class="campo">
          <label for="prov-nombre">Nombre *</label>
          <input
            id="prov-nombre"
            v-model="form.nombre"
            maxlength="120"
            :aria-invalid="Boolean(errores.nombre)"
          >
          <span
            class="error"
            role="alert"
          >{{ errores.nombre }}</span>
        </div>
        <div class="campo">
          <label for="prov-ruc">RUC (13 dígitos) *</label>
          <input
            id="prov-ruc"
            v-model="form.ruc"
            maxlength="13"
            inputmode="numeric"
            placeholder="1791234567001"
            :aria-invalid="Boolean(errores.ruc)"
          >
          <span
            class="error"
            role="alert"
          >{{ errores.ruc }}</span>
        </div>
        <div class="campo">
          <label for="prov-email">Email</label>
          <input
            id="prov-email"
            v-model="form.email"
            type="email"
            maxlength="150"
          >
        </div>
        <div class="campo">
          <label for="prov-telefono">Teléfono</label>
          <input
            id="prov-telefono"
            v-model="form.telefono"
            type="tel"
            maxlength="10"
            placeholder="0991234567"
            :aria-invalid="Boolean(errores.telefono)"
          >
          <span
            class="error"
            role="alert"
          >{{ errores.telefono }}</span>
        </div>
        <div class="campo">
          <label for="prov-direccion">Dirección</label>
          <input
            id="prov-direccion"
            v-model="form.direccion"
            maxlength="200"
          >
        </div>
        <div class="campo">
          <label for="prov-contacto">Persona de contacto</label>
          <input
            id="prov-contacto"
            v-model="form.contacto"
            maxlength="80"
          >
        </div>
        <div class="campo campo-check">
          <input
            id="prov-activo"
            v-model="form.activo"
            type="checkbox"
          >
          <label for="prov-activo">Proveedor activo</label>
        </div>
        <div class="acciones-modal">
          <button
            type="button"
            class="btn btn-rojo"
            @click="modalAbierto = false"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="btn btn-dorado"
            :disabled="guardando"
            data-foco
          >
            {{ guardando ? 'Guardando…' : 'Guardar' }}
          </button>
        </div>
      </form>
    </BaseModal>
  </div>
</template>
