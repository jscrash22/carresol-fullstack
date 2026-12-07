// Utilidades de formato compartidas (moneda, fechas, rangos de precio).
export function formatearPrecio(precio) {
  const n = Number(precio)
  if (!Number.isFinite(n) || n <= 0) return '$0.00'
  return '$' + n.toFixed(2)
}

export function formatearFecha(fecha) {
  if (!fecha) return '—'
  const d = new Date(fecha)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('es-EC')
}

// Rango de precios de un producto a partir de sus variantes ("$480 – $520").
// Si todas comparten precio (o no hay variantes) devuelve uno solo.
export function rangoPrecios(producto) {
  const precios = (producto?.variantes ?? []).map((v) => Number(v.precio)).filter(Number.isFinite)
  if (!precios.length) return formatearPrecio(producto?.precio)
  const min = Math.min(...precios)
  const max = Math.max(...precios)
  return min === max ? formatearPrecio(min) : `${formatearPrecio(min)} – ${formatearPrecio(max)}`
}
