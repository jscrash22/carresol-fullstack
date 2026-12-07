// Confirmación con promesa al estilo del Reto 2: `await confirmar({...})`.
// El estado vive a nivel de módulo y lo pinta <ConfirmDialog /> en App.vue.
import { reactive } from 'vue'

const estado = reactive({
  abierto: false,
  titulo: '',
  mensaje: '',
  textoOk: 'Confirmar',
  textoCancelar: 'Cancelar',
  peligro: false,
})

let resolverActual = null

export function useConfirm() {
  function confirmar({
    titulo = 'Confirmar',
    mensaje = '',
    textoOk = 'Confirmar',
    textoCancelar = 'Cancelar',
    peligro = false,
  } = {}) {
    Object.assign(estado, { titulo, mensaje, textoOk, textoCancelar, peligro, abierto: true })
    return new Promise((resolver) => {
      resolverActual = resolver
    })
  }

  function responder(valor) {
    estado.abierto = false
    const resolver = resolverActual
    resolverActual = null
    resolver?.(valor)
  }

  return { estado, confirmar, responder }
}
