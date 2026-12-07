// Arranque de la aplicación: restaura carrito/favoritos/catálogo desde el
// almacenamiento, comprueba el JWT guardado y revalida contra la API.
import { useAuthStore } from '@/stores/auth'
import { useCarritoStore } from '@/stores/carrito'
import { useCatalogoStore } from '@/stores/catalogo'
import { useConfigStore } from '@/stores/config'
import { useFavoritosStore } from '@/stores/favoritos'
import { useUiStore } from '@/stores/ui'

export async function arrancarApp(pinia) {
  const auth = useAuthStore(pinia)
  const carrito = useCarritoStore(pinia)
  const catalogo = useCatalogoStore(pinia)
  const config = useConfigStore(pinia)
  const favoritos = useFavoritosStore(pinia)
  const ui = useUiStore(pinia)

  const avisos = carrito.inicializar()
  favoritos.inicializar()
  catalogo.inicializar()
  avisos.forEach((aviso) => ui.toast(aviso, 'info', 6000))

  // JWT vencido: se cierra SIN llamar a la API.
  if (auth.tokenExpirado) {
    auth.cerrarSesion()
    carrito.limpiarPorCierreSesion()
    ui.toast('Tu sesión había vencido. Inicia sesión de nuevo.', 'info', 6000)
  }

  // En paralelo: configuración pública, catálogo y revalidación de sesión.
  await Promise.allSettled([
    config.cargar(),
    catalogo.cargar({ silencioso: Boolean(catalogo.productos.length) }),
    auth.token ? auth.revalidar() : Promise.resolve(null),
  ])

  // Con sesión vigente: fusiona carrito/favoritos y revalida contra el catálogo.
  if (auth.estaAutenticado) await carrito.sincronizarTrasLogin(catalogo.productos)
  carrito.sincronizarConCatalogo(catalogo.productos)
}
