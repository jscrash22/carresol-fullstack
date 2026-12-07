<script setup>
// Editor de variantes (material + medida/talla + precio + stock + mínimo).
// El padre obtiene los valores y la validación con ref.valores()/ref.validar().
import { ref } from 'vue'

const props = defineProps({
  materiales: { type: Array, default: () => [] },
  iniciales: { type: Array, default: () => [] },
})

const TIPOS_MEDIDA = [
  { id: 'unica', etiqueta: 'Talla única' },
  { id: 'talla', etiqueta: 'Talla' },
  { id: 'largo', etiqueta: 'Largo' },
  { id: 'diametro', etiqueta: 'Diámetro' },
]

const filas = ref([])
let contador = 0

function agregar(v = {}) {
  contador += 1
  filas.value.push({
    key: contador,
    id: v.id ?? null,
    materialId: String(v.materialId ?? props.materiales[0]?.id ?? ''),
    tipoMedida: v.tipoMedida ?? 'unica',
    medida: v.medida ?? '',
    precio: v.precio ?? '',
    stock: v.stock ?? 0,
    stockMinimo: v.stockMinimo ?? 3,
  })
}

props.iniciales.forEach(agregar)
if (!filas.value.length) agregar()

function quitar(key) {
  filas.value = filas.value.filter((f) => f.key !== key)
}

function valores() {
  return filas.value.map((f) => ({
    ...(f.id ? { id: f.id } : {}),
    materialId: Number(f.materialId),
    tipoMedida: f.tipoMedida,
    medida: String(f.medida).trim(),
    precio: Number(f.precio),
    stock: Number(f.stock),
    stockMinimo: Number(f.stockMinimo),
  }))
}

function validar() {
  for (const f of filas.value) {
    if (!f.materialId) return 'Cada variante necesita un material.'
    if (!String(f.medida).trim() || String(f.medida).trim().length > 30) {
      return 'Cada variante necesita una medida (1-30 caracteres).'
    }
    if (!(Number(f.precio) >= 0) || f.precio === '') return 'Cada variante necesita un precio ≥ 0.'
    if (!(Number(f.stock) >= 0)) return 'Cada variante necesita un stock ≥ 0.'
    if (!(Number(f.stockMinimo) >= 0)) return 'El stock mínimo debe ser ≥ 0.'
  }
  return null
}

defineExpose({ valores, validar })
</script>

<template>
  <div class="editor-variantes">
    <div
      class="fila-variante fila-variante--cabecera"
      aria-hidden="true"
    >
      <span>Material</span>
      <span>Tipo de medida</span>
      <span>Medida / talla</span>
      <span>Precio</span>
      <span>Stock</span>
      <span>Mín.</span>
      <span />
    </div>

    <div
      v-for="fila in filas"
      :key="fila.key"
      class="fila-variante"
    >
      <select
        v-model="fila.materialId"
        aria-label="Material de la variante"
      >
        <option
          v-for="m in materiales"
          :key="m.id"
          :value="String(m.id)"
        >
          {{ m.nombre }}
        </option>
      </select>
      <select
        v-model="fila.tipoMedida"
        aria-label="Tipo de medida de la variante"
      >
        <option
          v-for="t in TIPOS_MEDIDA"
          :key="t.id"
          :value="t.id"
        >
          {{ t.etiqueta }}
        </option>
      </select>
      <input
        v-model="fila.medida"
        type="text"
        maxlength="30"
        placeholder="Ej: 7 / 45cm"
        aria-label="Medida o talla de la variante"
      >
      <input
        v-model="fila.precio"
        type="number"
        min="0"
        step="0.01"
        aria-label="Precio de la variante"
      >
      <input
        v-model="fila.stock"
        type="number"
        min="0"
        step="1"
        aria-label="Stock de la variante"
      >
      <input
        v-model="fila.stockMinimo"
        type="number"
        min="0"
        step="1"
        aria-label="Stock mínimo de la variante"
      >
      <button
        type="button"
        class="btn btn-mini btn-rojo"
        aria-label="Quitar esta variante"
        @click="quitar(fila.key)"
      >
        ✕
      </button>
    </div>

    <p class="ayuda-password">
      Cada variante combina material y medida/talla con su propio precio y stock.
    </p>
    <button
      type="button"
      class="btn btn-mini"
      aria-label="Añadir otra variante al producto"
      @click="agregar()"
    >
      + Añadir variante
    </button>
  </div>
</template>
