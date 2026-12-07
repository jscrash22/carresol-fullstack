<script setup>
// Catálogo público con filtros, búsqueda, destacados y paginación de 8.
// La copia cacheada se pinta al instante y se revalida en segundo plano (SWR).
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BasePagination from '@/components/base/BasePagination.vue'
import BuscadorCatalogo from '@/components/catalogo/BuscadorCatalogo.vue'
import FiltrosCategoria from '@/components/catalogo/FiltrosCategoria.vue'
import ProductCard from '@/components/catalogo/ProductCard.vue'
import SkeletonGrid from '@/components/base/SkeletonGrid.vue'
import { useAlternarFavorito } from '@/composables/useAlternarFavorito'
import { useCatalogoStore } from '@/stores/catalogo'
import { useFavoritosStore } from '@/stores/favoritos'

const router = useRouter()
const catalogo = useCatalogoStore()
const favoritos = useFavoritosStore()
const alternarFavorito = useAlternarFavorito()

onMounted(async () => {
  if (!catalogo.productos.length) await catalogo.cargar()
  else await catalogo.recargarSiViejo()
})

function verProducto(producto) {
  router.push({ name: 'producto-detalle', params: { id: producto.id } })
}

async function alternarFavoritoProducto(producto) {
  try {
    await alternarFavorito(producto)
  } catch {
    /* el aviso ya se mostró */
  }
}
</script>

<template>
  <section class="seccion">
    <h1>Nuestra colección</h1>

    <FiltrosCategoria
      :modelo="catalogo.filtro"
      @cambiar="catalogo.setFiltro"
    />
    <div class="fila-filtros">
      <BuscadorCatalogo
        :modelo="catalogo.busqueda"
        @buscar="catalogo.setBusqueda"
      />
      <label class="campo-check">
        <input
          type="checkbox"
          :checked="catalogo.soloDestacados"
          @change="catalogo.setSoloDestacados($event.target.checked)"
        >
        Solo destacados
      </label>
    </div>

    <p
      v-if="catalogo.actualizando && catalogo.productos.length"
      class="catalogo-actualizando"
      role="status"
      aria-live="polite"
    >
      Actualizando catálogo…
    </p>

    <SkeletonGrid v-if="catalogo.cargando && !catalogo.productos.length" />

    <div
      v-else-if="catalogo.error && !catalogo.productos.length"
      class="estado-error"
      role="alert"
    >
      <p>{{ catalogo.error.esRed ? 'No se pudo conectar con el servidor.' : catalogo.error.message }}</p>
      <button
        type="button"
        class="btn btn-dorado"
        @click="catalogo.cargar()"
      >
        Reintentar
      </button>
    </div>

    <div
      v-else-if="!catalogo.filtrados.length"
      class="estado-vacio"
    >
      <p class="mensaje-vacio">
        No hay productos que coincidan con los filtros.
      </p>
      <button
        type="button"
        class="btn btn-dorado"
        @click="
          () => {
            catalogo.setFiltro('todos')
            catalogo.setBusqueda('')
            catalogo.setSoloDestacados(false)
          }
        "
      >
        Limpiar filtros
      </button>
    </div>

    <template v-else>
      <div
        class="grid"
        aria-live="polite"
        aria-label="Listado de productos"
      >
        <ProductCard
          v-for="producto in catalogo.paginaVisible"
          :key="producto.id"
          :producto="producto"
          :favorito="favoritos.esFavorito(producto.id)"
          @ver="verProducto"
          @alternar-favorito="alternarFavoritoProducto"
        />
      </div>
      <BasePagination
        :pagina="catalogo.pagina"
        :total-paginas="catalogo.totalPaginas"
        @cambiar="catalogo.setPagina"
      />
    </template>
  </section>
</template>
