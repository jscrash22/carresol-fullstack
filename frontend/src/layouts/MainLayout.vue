<script setup>
import { ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCarritoStore } from '@/stores/carrito'
import { useFavoritosStore } from '@/stores/favoritos'
import { useUiStore } from '@/stores/ui'

const router = useRouter()
const auth = useAuthStore()
const carrito = useCarritoStore()
const favoritos = useFavoritosStore()
const ui = useUiStore()

const menuAbierto = ref(false)
const cerrarMenu = () => {
  menuAbierto.value = false
}

function cerrarSesion() {
  auth.cerrarSesion()
  carrito.limpiarPorCierreSesion()
  favoritos.descartarPorCierreDeSesion()
  favoritos.volverAModoLocal()
  ui.toast('Sesión cerrada.', 'info')
  cerrarMenu()
  router.push({ name: 'inicio' })
}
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

      <button
        class="btn-hamburguesa"
        type="button"
        aria-label="Abrir menú de navegación"
        :aria-expanded="menuAbierto"
        aria-controls="menu-principal"
        @click="menuAbierto = !menuAbierto"
      >
        ☰
      </button>

      <nav
        id="menu-principal"
        class="nav"
        :class="{ abierto: menuAbierto }"
        aria-label="Navegación principal"
        @click="cerrarMenu"
      >
        <RouterLink to="/">Inicio</RouterLink>
        <RouterLink to="/catalogo">Catálogo</RouterLink>
        <RouterLink
          v-if="auth.estaAutenticado"
          to="/cuenta"
        >Mi cuenta</RouterLink>
        <RouterLink
          v-if="auth.esAdmin"
          to="/admin"
        >Administración</RouterLink>
        <RouterLink to="/contacto">Contacto</RouterLink>
      </nav>

      <div class="contadores">
        <span
          class="contador"
          aria-label="Unidades en el carrito"
        >🛒 {{ carrito.totalUnidades }}</span>
        <span
          class="contador"
          aria-label="Favoritos"
        >♥ {{ favoritos.total }}</span>
        <span
          v-if="auth.estaAutenticado"
          class="saludo"
        >Hola, {{ auth.usuario?.nombre }}</span>
        <RouterLink
          v-if="!auth.estaAutenticado"
          class="contador"
          to="/login"
          aria-label="Iniciar sesión"
        >
          👤
        </RouterLink>
        <button
          v-else
          type="button"
          class="contador"
          @click="cerrarSesion"
        >
          Cerrar sesión
        </button>
      </div>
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
