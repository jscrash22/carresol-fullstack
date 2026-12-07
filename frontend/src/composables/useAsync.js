// Estado de una operación asíncrona: datos, carga y error con reintento.
// Es el patrón común de las vistas del panel de administración.
import { ref } from 'vue'

export function useAsync(fn) {
  const datos = ref(null)
  const cargando = ref(false)
  const error = ref(null)

  async function ejecutar(...args) {
    cargando.value = true
    error.value = null
    try {
      datos.value = await fn(...args)
      return datos.value
    } catch (e) {
      error.value = e
      return null
    } finally {
      cargando.value = false
    }
  }

  return { datos, cargando, error, ejecutar }
}
