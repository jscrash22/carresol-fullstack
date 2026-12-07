// Regla única de visualización de stock.
// "Quedan N" cuando N ≤ stock mínimo (o ≤ 5 si no se informa); "Agotado" en 0.
export function etiquetaStock(stock, minimo = 5) {
  const unidades = Number(stock ?? 0)
  const umbral = Number(minimo) > 0 ? Number(minimo) : 5
  if (unidades <= 0) return { texto: 'Agotado', clase: 'agotado', agotado: true, unidades: 0 }
  if (unidades <= umbral) return { texto: `Quedan ${unidades}`, clase: 'stock-bajo', agotado: false, unidades }
  return { texto: `Stock: ${unidades}`, clase: '', agotado: false, unidades }
}
