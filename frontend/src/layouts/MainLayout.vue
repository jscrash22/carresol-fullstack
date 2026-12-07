<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <a
    class="skip-link"
    href="#contenido"
  >Saltar al contenido principal</a>
  <header class="header">
    <div class="header__inner">
      <RouterLink
        class="logo"
        to="/"
        aria-label="Carresol inicio"
      >💎 Carresol</RouterLink>
      <nav
        class="nav"
        aria-label="Navegación principal"
      >
        <RouterLink to="/">Inicio</RouterLink>
        <RouterLink to="/catalogo">Catálogo</RouterLink>
      </nav>
    </div>
  </header>

  <main
    id="contenido"
    tabindex="-1"
  >
    <RouterView />
  </main>

  <footer class="footer">
    <p>© 2026 Carresol — Joyería de lujo</p>
    <p
      class="aviso-demo"
      role="note"
    >
      Tienda de demostración académica: los pedidos y pagos son simulados y no se envía
      ningún producto. Evita ingresar datos personales sensibles reales.
    </p>
  </footer>
</template>
