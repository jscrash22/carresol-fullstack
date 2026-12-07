// Helpers de imagen de producto: resuelven la principal entre las imágenes
// múltiples y caen al campo clásico `imagen` del Reto 1.

// Solo permite http(s), rutas del sitio o el fallback SVG interno: bloquea
// javascript:, data:, vbscript:, file: y rutas protocol-relative.
export function urlSegura(url) {
  if (typeof url !== 'string' || !url.trim()) return ''
  const limpia = url.trim()
  if (
    limpia.startsWith('assets/') ||
    limpia.startsWith('/assets/') ||
    limpia.startsWith('data:image/svg+xml')
  ) {
    return limpia
  }
  if (/^https?:\/\//i.test(limpia)) return limpia
  if (/^(javascript|data|vbscript|file):/i.test(limpia)) return ''
  return limpia.startsWith('/') ? limpia : ''
}

// Normaliza una URL de imagen para usarla en <img src>. Las rutas `assets/...`
// son relativas al SITIO, no a la ruta actual del router: con history routing,
// en /admin/productos una ruta relativa apuntaría a /admin/assets/... (404).
export function resolverUrlImagen(url) {
  const segura = urlSegura(url)
  if (!segura) return null
  if (segura.startsWith('assets/')) return `${import.meta.env.BASE_URL}${segura}`
  if (segura.startsWith('/assets/')) return `${import.meta.env.BASE_URL}${segura.slice(1)}`
  return segura
}

export function urlImagenPrincipal(producto) {
  if (!producto) return null
  if (producto.imagenes?.length) {
    const principal = producto.imagenes.find((i) => i.esPrincipal) ?? producto.imagenes[0]
    return resolverUrlImagen(principal?.url)
  }
  return resolverUrlImagen(producto.imagen)
}

// La API histórica expone el texto alternativo como `alt` en las imágenes y en
// la imagen principal; el editor usa `altText`. Se aceptan ambos.
export function altImagenPrincipal(producto) {
  if (!producto) return ''
  if (producto.imagenes?.length) {
    const principal = producto.imagenes.find((i) => i.esPrincipal) ?? producto.imagenes[0]
    return principal?.altText ?? principal?.alt ?? ''
  }
  return producto.alt ?? ''
}

// Placeholder accesible cuando la imagen no carga (SVG en data URI, sin HTML externo).
export const IMAGEN_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="500" height="400"><rect width="500" height="400" fill="%23d4af37"/><text x="50%" y="50%" fill="white" font-size="24" text-anchor="middle">Carresol</text></svg>'
