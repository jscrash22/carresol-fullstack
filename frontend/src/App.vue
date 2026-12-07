<script setup>
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import AvisoGlobal from '@/components/base/AvisoGlobal.vue'
import ToastHost from '@/components/base/ToastHost.vue'
import { useSesionExpirada } from '@/composables/useSesionExpirada'
import { useUiStore } from '@/stores/ui'

useSesionExpirada()
const ui = useUiStore()

onMounted(() => ui.leerAvisoGlobal())
</script>

<template>
  <RouterView />
  <AvisoGlobal />
  <ToastHost />
  <p
    v-if="ui.servidorDespertando"
    class="aviso-despertar"
    role="status"
    aria-live="polite"
  >
    {{ ui.servidorDespertando }}
  </p>
</template>
