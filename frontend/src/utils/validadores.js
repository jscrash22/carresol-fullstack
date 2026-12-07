// Validadores y sanitizadores del cliente.
// Son UX: la autoridad final es siempre el backend (nunca se confía en el cliente).
// Siempre se normaliza con trim + colapso de espacios antes de validar/enviar.

export function normalizarTexto(valor) {
  return String(valor ?? '')
    .trim()
    .replace(/\s+/g, ' ')
}

export function esEmailValido(valor) {
  return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(normalizarTexto(valor))
}

export function esNombreValido(valor, min = 3, max = 80) {
  const texto = normalizarTexto(valor)
  return texto.length >= min && texto.length <= max
}

// Teléfono Ecuador del formulario de contacto: opcional; si viene, 0XXXXXXXXX.
export function esTelefonoValido(valor, { obligatorio = false } = {}) {
  const texto = normalizarTexto(valor)
  if (!texto) return !obligatorio
  return /^0\d{8,9}$/.test(texto)
}

export function esMensajeValido(valor, min = 10, max = 500) {
  const texto = normalizarTexto(valor)
  return texto.length >= min && texto.length <= max
}

// Cédula ecuatoriana: 10 dígitos, provincia 01-24, tercer dígito < 6 y dígito verificador.
export function esCedulaValida(valor) {
  const cedula = String(valor ?? '').replace(/\D/g, '')
  if (cedula.length !== 10) return false
  const provincia = Number(cedula.slice(0, 2))
  if (provincia < 1 || provincia > 24) return false
  if (Number(cedula[2]) >= 6) return false
  const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2]
  let suma = 0
  for (let i = 0; i < 9; i += 1) {
    let producto = Number(cedula[i]) * coeficientes[i]
    if (producto > 9) producto -= 9
    suma += producto
  }
  const verificador = (10 - (suma % 10)) % 10
  return verificador === Number(cedula[9])
}

// RUC: 13 dígitos, provincia válida. Si el tercer dígito es < 6 se valida además
// como cédula (persona natural); para sociedades se exige el sufijo 001.
export function esRucValido(valor) {
  const ruc = String(valor ?? '').replace(/\D/g, '')
  if (ruc.length !== 13) return false
  const provincia = Number(ruc.slice(0, 2))
  if (provincia < 1 || provincia > 24) return false
  if (Number(ruc[2]) < 6) return esCedulaValida(ruc.slice(0, 10))
  return ruc.endsWith('001')
}

// Requisitos de contraseña fuerte: los mismos que exige el backend.
export const REGLAS_PASSWORD = [
  { id: 'longitud', test: (v) => v.length >= 8, texto: 'Al menos 8 caracteres' },
  { id: 'mayuscula', test: (v) => /[A-Z]/.test(v), texto: 'Una mayúscula' },
  { id: 'minuscula', test: (v) => /[a-z]/.test(v), texto: 'Una minúscula' },
  { id: 'numero', test: (v) => /\d/.test(v), texto: 'Un número' },
]

export function validarPassword(valor) {
  return REGLAS_PASSWORD.every((regla) => regla.test(String(valor ?? '')))
}

export function fuerzaPassword(valor) {
  return REGLAS_PASSWORD.filter((regla) => regla.test(String(valor ?? ''))).length
}

export function esCantidadValida(valor, maximo) {
  const n = Number(valor)
  if (!Number.isInteger(n) || n < 1) return false
  return maximo === undefined || n <= Number(maximo)
}

export function esPrecioValido(valor) {
  const n = Number(valor)
  return Number.isFinite(n) && n >= 0
}
