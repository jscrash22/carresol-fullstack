// Helpers de imagen de producto: resuelven la principal entre las imágenes
// múltiples y caen al campo clásico `imagen` del Reto 1.
export function urlImagenPrincipal(producto) {
  if (!producto) return null
  if (producto.imagenes?.length) {
    return (producto.imagenes.find((i) => i.esPrincipal) ?? producto.imagenes[0])?.url ?? null
  }
  return producto.imagen ?? null
}

export function altImagenPrincipal(producto) {
  if (!producto) return ''
  if (producto.imagenes?.length) {
    return (producto.imagenes.find((i) => i.esPrincipal) ?? producto.imagenes[0])?.altText ?? ''
  }
  return producto.alt ?? ''
}

// Placeholder accesible cuando la imagen no carga (SVG en data URI, sin HTML externo).
export const IMAGEN_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="500" height="400"><rect width="500" height="400" fill="%23d4af37"/><text x="50%" y="50%" fill="white" font-size="24" text-anchor="middle">Carresol</text></svg>'

// Solo permite http(s) relativas al sitio o absolutas: bloquea javascript:, data:
// (salvo el fallback interno) y esquemas peligrosos en href/src dinámicos.
export function urlSegura(url) {
  if (typeof url !== 'string' || !url.trim()) return ''
  const limpia = url.trim()
  if (limpia.startsWith('assets/') || limpia.startsWith('/assets/') || limpia.startsWith('data:image/svg+xml')) {
    return limpia
  }
  if (/^https?:\/\//i.test(limpia)) return limpia
  if (/^(javascript|data|vbscript|file):/i.test(limpia)) return ''
  return limpia.startsWith('/') ? limpia : ''
}
