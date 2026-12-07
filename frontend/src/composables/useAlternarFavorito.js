// Acción de alternar favorito con aviso al usuario, compartida por las vistas.
import { useFavoritosStore } from '@/stores/favoritos'
import { useUiStore } from '@/stores/ui'

export function useAlternarFavorito() {
  const favoritos = useFavoritosStore()
  const ui = useUiStore()

  return async function alternar(producto) {
    try {
      const ahora = await favoritos.toggle(producto)
      ui.toast(
        ahora ? `"${producto.nombre}" agregado a favoritos.` : `"${producto.nombre}" quitado de favoritos.`,
        'ok',
        2000,
      )
      return ahora
    } catch (error) {
      ui.toast(
        error?.esRed ? 'No se pudo conectar con el servidor.' : error?.message || 'No se pudo actualizar favoritos.',
        'error',
      )
      throw error // el botón ♥ no cambia de estado si falla
    }
  }
}
