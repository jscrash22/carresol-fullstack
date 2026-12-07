<script setup>
// Vista de inicio: hero + productos destacados (los primeros si no hay destacados).
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ProductCard from '@/components/catalogo/ProductCard.vue'
import { useAlternarFavorito } from '@/composables/useAlternarFavorito'
import { useCatalogoStore } from '@/stores/catalogo'
import { useFavoritosStore } from '@/stores/favoritos'

// La imagen vive en public/: se resuelve con BASE_URL en tiempo de ejecución
// (evita que Vite la intente empaquetar como módulo).
const heroUrl = `${import.meta.env.BASE_URL}assets/img/fondo/hero.jpg`

const router = useRouter()
const catalogo = useCatalogoStore()
const favoritos = useFavoritosStore()
const alternarFavorito = useAlternarFavorito()

const destacados = computed(() => {
  const marcados = catalogo.productos.filter((p) => p.destacado)
  return (marcados.length ? marcados : catalogo.productos).slice(0, 4)
})

onMounted(() => {
  if (!catalogo.productos.length) catalogo.cargar()
  else catalogo.recargarSiViejo()
})

async function alternar(producto) {
  try {
    await alternarFavorito(producto)
  } catch {
    /* el aviso ya se mostró */
  }
}

function ver(producto) {
  router.push({ name: 'producto-detalle', params: { id: producto.id } })
}
</script>

<template>
  <section class="hero">
    <img
      class="hero__imagen"
      :src="heroUrl"
      alt=""
      aria-hidden="true"
      width="1600"
      height="900"
      fetchpriority="high"
    >
    <div class="hero__contenido">
      <h1>Elegancia que brilla en cada detalle</h1>
      <p>Descubre la colección exclusiva de Carresol</p>
      <RouterLink
        class="btn btn-dorado"
        to="/catalogo"
      >Explorar catálogo</RouterLink>
    </div>
  </section>

  <section class="seccion">
    <h2>Piezas destacadas</h2>
    <p
      v-if="!destacados.length"
      class="mensaje-vacio"
    >
      Cargando la colección…
    </p>
    <div
      v-else
      class="grid"
    >
      <ProductCard
        v-for="producto in destacados"
        :key="producto.id"
        :producto="producto"
        :favorito="favoritos.esFavorito(producto.id)"
        @ver="ver"
        @alternar-favorito="alternar"
      />
    </div>
    <p class="centrado">
      <RouterLink
        class="btn btn-dorado"
        to="/catalogo"
      >Ver todo el catálogo</RouterLink>
    </p>
  </section>
</template>
