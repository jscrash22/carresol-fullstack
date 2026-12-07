<script setup>
// Selector de VARIANTE (material × medida/talla) con stock real, cantidad
// limitada a lo que queda y mensajes accesibles dentro del propio formulario.
import { computed, ref, watch } from 'vue'
import { formatearPrecio } from '@/utils/formato'
import { etiquetaStock } from '@/utils/stock'

const props = defineProps({
  variantes: { type: Array, default: () => [] },
  itemsCarrito: { type: Array, default: () => [] },
  errorServidor: { type: String, default: '' },
})
const emit = defineEmits(['agregar'])

const materialSeleccionado = ref('')
const medidaSeleccionada = ref('')
const cantidad = ref(1)
const errorCantidad = ref('')

// Agrupa por material: { materialId: [variantes…] }
const grupos = computed(() => {
  const mapa = new Map()
  for (const v of props.variantes) {
    const clave = String(v.materialId ?? v.material ?? '(sin material)')
    if (!mapa.has(clave)) mapa.set(clave, [])
    mapa.get(clave).push(v)
  }
  return mapa
})
const materiales = computed(() => [...grupos.value.entries()])
const variantesDelMaterial = computed(() => grupos.value.get(materialSeleccionado.value) ?? [])
const variante = computed(
  () => variantesDelMaterial.value.find((v) => String(v.id) === medidaSeleccionada.value) ?? null,
)

function yaEnCarrito(v) {
  const item = props.itemsCarrito.find((i) => Number(i.varianteId) === Number(v?.id))
  return Number(item?.cantidad) || 0
}

const stock = computed(() => Math.max(0, Math.floor(Number(variante.value?.stock) || 0)))
const maximo = computed(() => Math.max(0, stock.value - yaEnCarrito(variante.value)))
const estadoStock = computed(() => etiquetaStock(stock.value, variante.value?.stockMinimo ?? 5))

watch(
  materiales,
  (lista) => {
    if (lista.length && !materialSeleccionado.value) materialSeleccionado.value = String(lista[0][0])
  },
  { immediate: true },
)
watch(
  variantesDelMaterial,
  (lista) => {
    medidaSeleccionada.value = lista.length ? String(lista[0].id) : ''
  },
  { immediate: true },
)
watch(variante, () => {
  cantidad.value = 1
  errorCantidad.value = ''
})

function usarMaximo() {
  errorCantidad.value = ''
  cantidad.value = Math.max(1, maximo.value)
}

function agregar() {
  const v = variante.value
  if (!v) return
  const n = Number(cantidad.value)
  if (!Number.isInteger(n) || n < 1) {
    errorCantidad.value = 'Ingresa una cantidad válida (entero mayor que 0).'
    return
  }
  if (n > maximo.value) {
    errorCantidad.value =
      yaEnCarrito(v) > 0
        ? `Ya tienes ${yaEnCarrito(v)} en tu carrito; puedes agregar hasta ${maximo.value} más.`
        : `Solo hay ${stock.value} unidades disponibles de esta variante. Elige una cantidad entre 1 y ${stock.value}.`
    return
  }
  errorCantidad.value = ''
  emit('agregar', v, n)
}
</script>

<template>
  <form
    class="selector-variante"
    novalidate
    @submit.prevent="agregar"
  >
    <div class="campo">
      <label for="detalle-material">Material *</label>
      <select
        id="detalle-material"
        v-model="materialSeleccionado"
        data-foco
      >
        <option
          v-for="[clave, grupo] in materiales"
          :key="clave"
          :value="String(clave)"
        >
          {{ grupo[0]?.material ?? 'Estándar' }}
        </option>
      </select>
    </div>

    <div class="campo">
      <label for="detalle-medida">
        {{ variantesDelMaterial.length > 1 ? 'Medida / talla *' : 'Medida / talla' }}
      </label>
      <select
        id="detalle-medida"
        v-model="medidaSeleccionada"
      >
        <option
          v-for="v in variantesDelMaterial"
          :key="v.id"
          :value="String(v.id)"
        >
          {{ v.medida || 'Única' }}{{ v.tipoMedida && v.tipoMedida !== 'unica' ? ` (${v.tipoMedida})` : '' }}
        </option>
        <option
          v-if="!variantesDelMaterial.length"
          value=""
        >
          —
        </option>
      </select>
    </div>

    <div
      v-if="variante"
      class="detalle-info-variante"
      role="status"
      aria-live="polite"
    >
      <p class="precio">
        {{ formatearPrecio(variante.precio) }} · {{ variante.material }}
        <template v-if="variante.medida">
          ({{ variante.tipoMedida === 'unica' ? 'talla única' : variante.tipoMedida }}:
          {{ variante.medida }})
        </template>
      </p>
      <p
        class="stock"
        :class="estadoStock.clase"
      >
        {{ estadoStock.texto }}
      </p>
      <p class="ayuda-password">
        SKU: {{ variante.sku ?? '—' }}
        <template v-if="yaEnCarrito(variante) > 0">
          · Ya tienes {{ yaEnCarrito(variante) }} en tu carrito
        </template>
      </p>
    </div>

    <div class="campo campo-cantidad">
      <label for="detalle-cantidad">Cantidad</label>
      <input
        id="detalle-cantidad"
        v-model.number="cantidad"
        type="number"
        min="1"
        :max="Math.max(maximo, 1)"
        :disabled="maximo <= 0"
        aria-describedby="detalle-error-cantidad"
      >
      <button
        type="button"
        class="btn btn-mini"
        :disabled="maximo <= 0"
        @click="usarMaximo"
      >
        Usar el máximo ({{ maximo }})
      </button>
      <p
        id="detalle-error-cantidad"
        class="error"
        role="alert"
        aria-live="assertive"
      >
        {{ errorCantidad || errorServidor }}
      </p>
    </div>

    <div class="acciones">
      <button
        type="submit"
        class="btn btn-dorado"
        :disabled="maximo <= 0"
        :aria-label="
          maximo <= 0
            ? 'Sin unidades disponibles para agregar'
            : `Agregar ${variante?.material ?? ''} ${variante?.medida ?? ''} al carrito`
        "
      >
        {{ stock <= 0 ? 'Agotado' : maximo <= 0 ? 'Máximo en el carrito' : 'Agregar al carrito' }}
      </button>
    </div>
  </form>
</template>
