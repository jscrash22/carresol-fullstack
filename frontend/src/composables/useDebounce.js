// Retrasa el valor de un ref hasta que deja de cambiar durante `ms`.
// Se usa en el buscador (300 ms) para no pedir/filtrar en cada tecla.
import { onUnmounted, ref, watch } from 'vue'

export function useDebounce(valor, ms = 300) {
  const retrasado = ref(valor?.value ?? valor)
  let temporizador = null
  watch(valor, (nuevo) => {
    clearTimeout(temporizador)
    temporizador = setTimeout(() => {
      retrasado.value = nuevo
    }, ms)
  })
  onUnmounted(() => clearTimeout(temporizador))
  return retrasado
}
