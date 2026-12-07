<script setup>
import { defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCarritoStore } from '@/stores/carrito'
import { useFavoritosStore } from '@/stores/favoritos'
import { useUiStore } from '@/stores/ui'
import { esClaveCarresol } from '@/utils/almacenamiento'

// Los paneles se cargan solo al abrirlos: no pesan en el bundle inicial.
const CartPanel = defineAsyncComponent(() => import('@/components/carrito/CartPanel.vue'))
const FavoritesPanel = defineAsyncComponent(() => import('@/components/carrito/FavoritesPanel.vue'))

const router = useRouter()
const auth = useAuthStore()
const carrito = useCarritoStore()
const favoritos = useFavoritosStore()
const ui = useUiStore()

const menuAbierto = ref(false)
const carritoAbierto = ref(false)
const favoritosAbierto = ref(false)
const cabecera = ref(null)

function cerrarMenu() {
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

// Sincronización entre pestañas: el evento `storage` solo llega de OTROS tabs.
function alCambiarAlmacenamiento(evento) {
  if (!esClaveCarresol(evento.key)) return
  const clave = evento.key.replace(/^carresol_/, '')
  if (clave.startsWith('carrito')) {
    carrito.inicializar()
    ui.toast('Carrito actualizado desde otra pestaña.', 'info', 2500)
  }
  if (clave === 'favoritos') favoritos.recargarDesdeAlmacenamiento()
}

function alTeclear(evento) {
  if (evento.key === 'Escape' && menuAbierto.value) cerrarMenu()
}
function alClicarFuera(evento) {
  if (menuAbierto.value && cabecera.value && !cabecera.value.contains(evento.target)) cerrarMenu()
}

onMounted(() => {
  window.addEventListener('storage', alCambiarAlmacenamiento)
  document.addEventListener('keydown', alTeclear)
  document.addEventListener('click', alClicarFuera)
})
onUnmounted(() => {
  window.removeEventListener('storage', alCambiarAlmacenamiento)
  document.removeEventListener('keydown', alTeclear)
  document.removeEventListener('click', alClicarFuera)
})
</script>

<template>
  <a
    class="skip-link"
    href="#contenido"
  >Saltar al contenido principal</a>
  <header
    ref="cabecera"
    class="header"
  >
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
        class="nav-principal"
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
        <button
          type="button"
          class="contador"
          aria-label="Abrir carrito de compras"
          @click="carritoAbierto = true"
        >
          🛒 <span>{{ carrito.totalUnidades }}</span>
        </button>
        <button
          type="button"
          class="contador"
          aria-label="Ver favoritos"
          @click="favoritosAbierto = true"
        >
          ♥ <span>{{ favoritos.total }}</span>
        </button>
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

  <button
    type="button"
    class="fab-carrito"
    aria-label="Abrir carrito de compras"
    @click="carritoAbierto = true"
  >
    🛒 <span>{{ carrito.totalUnidades }}</span>
  </button>

  <CartPanel
    v-if="carritoAbierto"
    :abierto="true"
    @cerrar="carritoAbierto = false"
  />
  <FavoritesPanel
    v-if="favoritosAbierto"
    :abierto="true"
    @cerrar="favoritosAbierto = false"
  />
</template>
