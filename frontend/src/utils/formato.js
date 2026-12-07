// Utilidades de formato compartidas (moneda, fechas).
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
