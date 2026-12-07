<script setup>
// Bandeja de mensajes de contacto con filtro leído/no leído.
import { onMounted, ref } from 'vue'
import EmptyState from '@/components/base/EmptyState.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import { useAsync } from '@/composables/useAsync'
import * as adminApi from '@/services/admin.service'
import { useUiStore } from '@/stores/ui'
import { formatearFecha } from '@/utils/formato'

const ui = useUiStore()
const filtro = ref('todos')
const { datos: mensajes, cargando, error, ejecutar: cargar } = useAsync(() =>
  adminApi.bandejaContacto(filtro.value === 'todos' ? undefined : filtro.value === 'true'),
)

onMounted(cargar)

async function filtrar(valor) {
  filtro.value = valor
  await cargar()
}

async function marcarLeido(mensaje) {
  try {
    await adminApi.marcarMensajeLeido(mensaje.id)
    ui.toast('Mensaje marcado como leído.', 'ok')
    await cargar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  }
}
</script>

<template>
  <div>
    <div class="cabecera-tabla">
      <h2>Bandeja de contacto ({{ mensajes?.length ?? 0 }})</h2>
      <div class="campo-inline">
        <label
          for="filtro-mensajes"
          class="ayuda-password"
        >Filtrar</label>
        <select
          id="filtro-mensajes"
          :value="filtro"
          @change="filtrar($event.target.value)"
        >
          <option value="todos">
            Todos
          </option>
          <option value="false">
            Sin leer
          </option>
          <option value="true">
            Leídos
          </option>
        </select>
      </div>
    </div>

    <LoadingSpinner
      v-if="cargando"
      texto="Cargando la bandeja de mensajes…"
    />
    <ErrorState
      v-else-if="error"
      :mensaje="error.esRed ? 'No se pudo conectar con el servidor.' : error.message"
      @reintentar="cargar"
    />
    <EmptyState
      v-else-if="!mensajes?.length"
      mensaje="No hay mensajes con ese filtro."
    />
    <div v-else>
      <article
        v-for="m in mensajes"
        :key="m.id"
        class="pedido mensaje-contacto"
      >
        <h3>{{ m.nombre }} — {{ m.email }}</h3>
        <p class="pedido__meta">
          {{ formatearFecha(m.createdAt) }}
          <StatusBadge
            :valor="m.leido ? 'activo' : 'pendiente'"
            :texto="m.leido ? 'Leído' : 'Sin leer'"
          />
        </p>
        <p class="mensaje-texto">
          {{ m.mensaje }}
        </p>
        <p class="ayuda-password">
          {{
            [
              m.telefono ? `Tel: ${m.telefono}` : '',
              m.canalPreferido ? `Canal: ${m.canalPreferido}` : '',
              m.usuario ? `Cuenta: ${m.usuario.nombre}` : 'Invitado',
            ]
              .filter(Boolean)
              .join(' · ')
          }}
        </p>
        <button
          v-if="!m.leido"
          type="button"
          class="btn btn-mini"
          :aria-label="`Marcar el mensaje de ${m.nombre} como leído`"
          @click="marcarLeido(m)"
        >
          Marcar como leído
        </button>
      </article>
    </div>
  </div>
</template>
