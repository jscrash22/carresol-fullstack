<script setup>
// CRUD de direcciones del usuario con modal de formulario y confirmación.
import { onMounted, ref } from 'vue'
import BaseModal from '@/components/base/BaseModal.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import AddressForm from '@/components/cuenta/AddressForm.vue'
import { useConfirm } from '@/composables/useConfirm'
import { useDireccionesStore } from '@/stores/direcciones'
import { useUiStore } from '@/stores/ui'

const direcciones = useDireccionesStore()
const ui = useUiStore()
const { confirmar } = useConfirm()

const modalAbierto = ref(false)
const editando = ref(null)
const guardando = ref(false)

onMounted(cargar)

async function cargar() {
  try {
    await direcciones.cargar()
  } catch {
    /* el error queda en el store */
  }
}

function nueva() {
  editando.value = null
  modalAbierto.value = true
}

function editar(direccion) {
  editando.value = direccion
  modalAbierto.value = true
}

async function guardar(datos) {
  guardando.value = true
  try {
    if (editando.value) await direcciones.actualizar(editando.value.id, datos)
    else await direcciones.crear(datos)
    ui.toast(editando.value ? 'Dirección actualizada.' : 'Dirección guardada.', 'ok')
    modalAbierto.value = false
  } catch (error) {
    ui.toast(
      error?.esRed ? 'No se pudo conectar con el servidor.' : error?.message || 'No se pudo guardar.',
      'error',
    )
  } finally {
    guardando.value = false
  }
}

async function eliminar(direccion) {
  const ok = await confirmar({
    titulo: 'Eliminar dirección',
    mensaje: `¿Eliminar la dirección "${direccion.alias}" (${direccion.ciudad})? Esta acción no se puede deshacer.`,
    textoOk: 'Eliminar',
    peligro: true,
  })
  if (!ok) return
  try {
    await direcciones.eliminar(direccion.id)
    ui.toast('Dirección eliminada.', 'ok')
  } catch (error) {
    ui.toast(
      error?.esRed ? 'No se pudo conectar con el servidor.' : error?.message || 'No se pudo eliminar.',
      'error',
    )
  }
}

async function predeterminar(direccion) {
  try {
    await direcciones.predeterminar(direccion)
    ui.toast('Dirección predeterminada actualizada.', 'ok')
  } catch (error) {
    ui.toast(
      error?.esRed ? 'No se pudo conectar con el servidor.' : error?.message || 'No se pudo actualizar.',
      'error',
    )
  }
}
</script>

<template>
  <div>
    <div class="cabecera-tabla">
      <h2>Direcciones de envío</h2>
      <button
        type="button"
        class="btn btn-dorado"
        aria-label="Crear una nueva dirección de envío"
        @click="nueva"
      >
        + Nueva dirección
      </button>
    </div>

    <LoadingSpinner
      v-if="direcciones.cargando && !direcciones.lista.length"
      texto="Buscando tus direcciones…"
    />
    <ErrorState
      v-else-if="direcciones.error && !direcciones.lista.length"
      :mensaje="direcciones.error?.esRed ? 'No se pudo conectar con el servidor.' : direcciones.error?.message"
      @reintentar="cargar"
    />
    <EmptyState
      v-else-if="!direcciones.lista.length"
      mensaje="Todavía no tienes direcciones guardadas. Crea una para recibir tus pedidos."
      accion="Crear dirección"
      @accionar="nueva"
    />

    <ul
      v-else
      class="lista-direcciones"
    >
      <li
        v-for="d in direcciones.lista"
        :key="d.id"
        class="tarjeta-direccion"
      >
        <div class="tarjeta-direccion__info">
          <h4>
            {{ d.alias }}
            <span
              v-if="d.esPredeterminada"
              class="badge badge-activo"
            >Predeterminada</span>
          </h4>
          <p>{{ d.destinatario }} — Tel: {{ d.telefono }}</p>
          <p>
            {{ d.callePrincipal }} {{ d.numeracion
            }}<template v-if="d.calleSecundaria">
              y {{ d.calleSecundaria }}
            </template>, {{ d.ciudad }}
            ({{ d.provincia }})
          </p>
          <p class="ayuda-password">
            {{ [d.referencia, d.codigoPostal].filter(Boolean).join(' · ') || '—' }}
          </p>
        </div>
        <div class="acciones">
          <button
            v-if="!d.esPredeterminada"
            type="button"
            class="btn btn-mini"
            :aria-label="`Usar ${d.alias} como dirección predeterminada`"
            @click="predeterminar(d)"
          >
            Marcar predeterminada
          </button>
          <button
            type="button"
            class="btn btn-mini"
            :aria-label="`Editar la dirección ${d.alias}`"
            @click="editar(d)"
          >
            Editar
          </button>
          <button
            type="button"
            class="btn btn-mini btn-rojo"
            :aria-label="`Eliminar la dirección ${d.alias}`"
            @click="eliminar(d)"
          >
            Eliminar
          </button>
        </div>
      </li>
    </ul>

    <BaseModal
      :abierto="modalAbierto"
      :etiqueta="editando ? `Editar ${editando.alias}` : 'Nueva dirección'"
      @cerrar="modalAbierto = false"
    >
      <h2>{{ editando ? `Editar "${editando.alias}"` : 'Nueva dirección de envío' }}</h2>
      <AddressForm
        :direccion="editando"
        prefijo="cuenta"
        :guardando="guardando"
        @guardar="guardar"
        @cancelar="modalAbierto = false"
      />
    </BaseModal>
  </div>
</template>
