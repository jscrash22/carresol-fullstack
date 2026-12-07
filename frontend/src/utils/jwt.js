// Utilidades para leer el claim `exp` de un JWT sin verificarlo.
// IMPORTANTE: decodificar NO valida la firma; la autoridad es el servidor.
// Sirve solo para evitar peticiones inútiles con un token ya vencido.

function base64UrlADecodificar(parte) {
  const base64 = parte.replace(/-/g, '+').replace(/_/g, '/')
  const relleno = '='.repeat((4 - (base64.length % 4)) % 4)
  return base64 + relleno
}

export function decodificarJwt(token) {
  if (typeof token !== 'string') return null
  const parte = token.split('.')[1]
  if (!parte) return null
  try {
    return JSON.parse(globalThis.atob(base64UrlADecodificar(parte)))
  } catch {
    return null
  }
}

export function tokenExpirado(token, ahora = Date.now()) {
  if (!token || typeof token !== 'string') return false
  const payload = decodificarJwt(token)
  if (!payload || typeof payload.exp !== 'number') return false
  return payload.exp * 1000 <= ahora
}
