<script setup>
// Panel lateral de favoritos (invitado en local / cuenta en servidor).
import { useRouter } from 'vue-router'
import BaseModal from '@/components/base/BaseModal.vue'
import ProductCard from '@/components/catalogo/ProductCard.vue'
import { useAlternarFavorito } from '@/composables/useAlternarFavorito'
import { useFavoritosStore } from '@/stores/favoritos'

defineProps({
  abierto: { type: Boolean, default: false },
})
const emit = defineEmits(['cerrar'])

const router = useRouter()
const favoritos = useFavoritosStore()
const alternarFavorito = useAlternarFavorito()

async function quitar(producto) {
  try {
    await alternarFavorito(producto)
  } catch {
    /* el aviso ya se mostró */
  }
}

function ver(producto) {
  emit('cerrar')
  router.push({ name: 'producto-detalle', params: { id: producto.id } })
}
</script>

<template>
  <BaseModal
    :abierto="abierto"
    etiqueta="Favoritos"
    variante="lateral"
    @cerrar="$emit('cerrar')"
  >
    <h2>Favoritos</h2>
    <p
      v-if="!favoritos.lista.length"
      class="mensaje-vacio"
    >
      Aún no tienes favoritos. Explora el catálogo y marca tus piezas preferidas.
    </p>
    <div class="grid lista-favoritos">
      <ProductCard
        v-for="producto in favoritos.lista"
        :key="producto.id"
        :producto="producto"
        modo-favoritos
        @ver="ver"
        @alternar-favorito="quitar"
      />
    </div>
  </BaseModal>
</template>
