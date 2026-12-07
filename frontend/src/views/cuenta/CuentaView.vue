<script setup>
// Mi cuenta: pestañas accesibles Direcciones / Mis pedidos.
import { ref } from 'vue'
import DireccionesPanel from '@/components/cuenta/DireccionesPanel.vue'
import PedidosPanel from '@/components/cuenta/PedidosPanel.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const PESTANAS = [
  { id: 'direcciones', etiqueta: 'Direcciones' },
  { id: 'pedidos', etiqueta: 'Mis pedidos' },
]
const pestana = ref('direcciones')

function alTeclear(evento, indice) {
  if (evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft') return
  evento.preventDefault()
  const delta = evento.key === 'ArrowRight' ? 1 : -1
  const siguiente = PESTANAS[(indice + delta + PESTANAS.length) % PESTANAS.length]
  pestana.value = siguiente.id
  document.getElementById(`tab-cuenta-${siguiente.id}`)?.focus()
}
</script>

<template>
  <section class="seccion">
    <h1>Mi cuenta</h1>
    <p class="ayuda-password">
      {{ auth.usuario?.nombre }} · {{ auth.usuario?.email }}
    </p>

    <div
      class="filtros"
      role="tablist"
      aria-label="Secciones de mi cuenta"
    >
      <button
        v-for="(p, i) in PESTANAS"
        :id="`tab-cuenta-${p.id}`"
        :key="p.id"
        type="button"
        role="tab"
        class="filtro"
        :class="{ activo: pestana === p.id }"
        :aria-selected="pestana === p.id"
        :aria-controls="`panel-cuenta-${p.id}`"
        :tabindex="pestana === p.id ? 0 : -1"
        @click="pestana = p.id"
        @keydown="alTeclear($event, i)"
      >
        {{ p.etiqueta }}
      </button>
    </div>

    <div
      :id="`panel-cuenta-${pestana}`"
      role="tabpanel"
      :aria-labelledby="`tab-cuenta-${pestana}`"
      class="panel-tabla"
    >
      <DireccionesPanel v-if="pestana === 'direcciones'" />
      <PedidosPanel v-else />
    </div>
  </section>
</template>
