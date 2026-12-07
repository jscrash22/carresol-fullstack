<script setup>
// Vista de inicio: hero con la imagen de fondo y llamada a la acción.
</script>

<template>
  <section class="hero">
    <img
      class="hero__imagen"
      src="/assets/img/fondo/hero.jpg"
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
