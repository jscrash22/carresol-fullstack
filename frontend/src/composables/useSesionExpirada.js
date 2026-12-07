// Coordina el evento global de sesión expirada (emitido por http.js en un 401):
// cierra la sesión local, limpia espejos (salvo en checkout) y redirige al login.
import { onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { EVENTO_SESION_EXPIRADA } from '@/services/http'
import { useAuthStore } from '@/stores/auth'
import { useCarritoStore } from '@/stores/carrito'
import { useFavoritosStore } from '@/stores/favoritos'
import { useUiStore } from '@/stores/ui'
import { limpiarBorradores } from '@/utils/almacenamiento'

export function useSesionExpirada() {
  const router = useRouter()
  const route = useRoute()
  const auth = useAuthStore()
  const carrito = useCarritoStore()
  const favoritos = useFavoritosStore()
  const ui = useUiStore()

  function alExpirar() {
    const enCheckout = route.name === 'checkout'
    auth.cerrarSesion()
    carrito.limpiarPorCierreSesion()
    favoritos.descartarPorCierreDeSesion()
    favoritos.volverAModoLocal()
    // En checkout se conservan carrito y borradores para reanudar tras el login.
    if (!enCheckout) limpiarBorradores()
    ui.toast(
      enCheckout
        ? 'Tu sesión expiró. Tu carrito y borradores se conservan: vuelve a entrar para terminar el pedido.'
        : 'Tu sesión expiró. Inicia sesión de nuevo.',
      'info',
      6000,
    )
    if (route.name !== 'login') {
      router.push({ name: 'login', query: enCheckout ? { redirect: '/checkout' } : {} })
    }
  }

  onMounted(() => window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar))
  onUnmounted(() => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar))
}
