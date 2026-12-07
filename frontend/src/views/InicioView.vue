<script setup>
// Vista de inicio: hero con la imagen de fondo y llamada a la acción.
// La imagen vive en public/, así que se resuelve con BASE_URL en tiempo de ejecución
// (evita que Vite la intente empaquetar como módulo).
const heroUrl = `${import.meta.env.BASE_URL}assets/img/fondo/hero.jpg`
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
</template>
