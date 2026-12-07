// Único punto de acceso a localStorage/sessionStorage del frontend.
//
// Política:
//   localStorage  → carrito y favoritos de INVITADO (con dueño, versión y fecha)
//                    y una copia PÚBLICA del catálogo (sin datos personales).
//   sessionStorage → token/usuario, estado de pantalla y borradores de sesión.
//                    NUNCA contraseñas ni token en localStorage.
//
// Todas las claves llevan el prefijo `carresol_`. Si el navegador bloquea el
// almacenamiento (modo privado, cuota llena), se usa un mapa en memoria para que
// la aplicación siga funcionando: nunca se lanza una excepción hacia la UI.
// Los valores se guardan como JSON; al leer se tolera texto plano heredado.
import { CLAVES } from './claves.js'

export const PREFIJO = 'carresol_'

const memoria = { local: new Map(), sesion: new Map() }

function probarAlmacen(tipo) {
  try {
    const objeto = tipo === 'local' ? globalThis.localStorage : globalThis.sessionStorage
    if (!objeto) return null
    const prueba = `${PREFIJO}__disponible`
    objeto.setItem(prueba, '1')
    objeto.removeItem(prueba)
    return objeto
  } catch {
    return null
  }
}

// Fábrica expuesta para pruebas: permite inyectar un storage roto.
// Si el storage falla en cualquier operación se degrada a memoria para el resto
// de la sesión (nunca se propaga la excepción).
export function crearApi(tipo, realInicial) {
  let real = realInicial
  const memoriaDe = () => memoria[tipo]

  function leer(clave, defecto) {
    const completa = PREFIJO + clave
    try {
      const bruto = real ? real.getItem(completa) : memoriaDe().get(completa)
      if (bruto === null || bruto === undefined) return defecto
      try {
        return JSON.parse(bruto)
      } catch {
        return bruto // dato heredado escrito como texto plano
      }
    } catch {
      real = null // storage bloqueado a mitad de sesión: seguimos en memoria
      return defecto
    }
  }

  function escribir(clave, valor) {
    const completa = PREFIJO + clave
    const bruto = JSON.stringify(valor)
    try {
      if (real) real.setItem(completa, bruto)
      else memoriaDe().set(completa, bruto)
    } catch {
      real = null
      memoriaDe().set(completa, bruto)
    }
  }

  function borrar(clave) {
    const completa = PREFIJO + clave
    try {
      if (real) real.removeItem(completa)
    } catch {
      real = null
    }
    memoriaDe().delete(completa)
  }

  return {
    get disponible() {
      return Boolean(real)
    },
    get: (clave, defecto = null) => leer(clave, defecto),
    json: (clave, defecto = null) => {
      const valor = leer(clave, defecto)
      return valor === undefined ? defecto : valor
    },
    set: (clave, valor) => escribir(clave, valor),
    remove: (clave) => borrar(clave),
  }
}

const REAL = { local: probarAlmacen('local'), sesion: probarAlmacen('sesion') }

export const local = crearApi('local', REAL.local)
export const sesion = crearApi('sesion', REAL.sesion)

export { CLAVES }

// Borradores = datos temporales de formularios. Nunca contraseñas.
export function limpiarBorradores() {
  ;[CLAVES.BORRADOR_CHECKOUT, CLAVES.BORRADOR_CONTACTO, CLAVES.BORRADOR_LOGIN, CLAVES.PASO_CHECKOUT].forEach(
    (clave) => sesion.remove(clave),
  )
}

// Utilidad para el evento `storage`: solo nos interesan las claves de esta app.
export function esClaveCarresol(clave) {
  return typeof clave === 'string' && clave.startsWith(PREFIJO)
}
