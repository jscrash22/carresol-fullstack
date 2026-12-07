<script setup>
// Formulario de compra a proveedor (borrador): items por variante + costos.
import { reactive, ref } from 'vue'

const props = defineProps({
  compra: { type: Object, default: null },
  proveedores: { type: Array, default: () => [] },
  productos: { type: Array, default: () => [] },
  guardando: { type: Boolean, default: false },
})
const emit = defineEmits(['guardar', 'cancelar'])

const form = reactive({
  proveedorId: String(props.compra?.proveedorId ?? props.proveedores[0]?.id ?? ''),
  numeroFacturaProveedor: props.compra?.numeroFacturaProveedor ?? '',
  notas: props.compra?.notas ?? '',
})
const items = ref([])
const error = ref('')
let contador = 0

function variantesDe(productoId) {
  return props.productos.find((p) => Number(p.id) === Number(productoId))?.variantes ?? []
}

function agregar(item = {}) {
  contador += 1
  const productoInicial =
    props.productos.find((p) => (p.variantes ?? []).some((v) => Number(v.id) === Number(item.varianteId))) ??
    props.productos[0]
  items.value.push({
    key: contador,
    productoId: String(productoInicial?.id ?? ''),
    varianteId: String(item.varianteId ?? productoInicial?.variantes?.[0]?.id ?? ''),
    cantidad: item.cantidad ?? 10,
    costoUnitario: item.costoUnitario ?? '',
  })
}

;(props.compra?.items ?? []).forEach(agregar)
if (!items.value.length) agregar()

function alCambiarProducto(item) {
  item.varianteId = String(variantesDe(item.productoId)[0]?.id ?? '')
}

function quitar(key) {
  items.value = items.value.filter((i) => i.key !== key)
}

function enviar() {
  error.value = ''
  if (!form.proveedorId) {
    error.value = 'Elige un proveedor.'
    return
  }
  if (!items.value.length) {
    error.value = 'Agrega al menos un item.'
    return
  }
  const salida = items.value.map((i) => ({
    varianteId: Number(i.varianteId),
    cantidad: Number(i.cantidad),
    costoUnitario: Number(i.costoUnitario),
  }))
  if (salida.some((i) => !i.varianteId || !(i.cantidad >= 1) || !(i.costoUnitario >= 0))) {
    error.value = 'Cada item necesita variante, cantidad ≥ 1 y costo ≥ 0.'
    return
  }
  emit('guardar', {
    proveedorId: Number(form.proveedorId),
    numeroFacturaProveedor: form.numeroFacturaProveedor.trim() || undefined,
    notas: form.notas.trim() || undefined,
    items: salida,
  })
}
</script>

<template>
  <form
    novalidate
    @submit.prevent="enviar"
  >
    <div class="campo">
      <label for="comp-proveedor">Proveedor *</label>
      <select
        id="comp-proveedor"
        v-model="form.proveedorId"
      >
        <option
          v-for="p in proveedores"
          :key="p.id"
          :value="String(p.id)"
        >
          {{ p.nombre }} (RUC {{ p.ruc }})
        </option>
      </select>
    </div>
    <div class="campo">
      <label for="comp-factura">Factura del proveedor</label>
      <input
        id="comp-factura"
        v-model="form.numeroFacturaProveedor"
        maxlength="40"
        placeholder="Ej: 001-001-000123"
      >
    </div>
    <div class="campo">
      <label for="comp-notas">Notas</label>
      <textarea
        id="comp-notas"
        v-model="form.notas"
        rows="2"
        maxlength="300"
        placeholder="Ej: reposición semanal de stock"
      />
    </div>

    <h3 class="subtitulo-modal">
      Items (variantes a reponer)
    </h3>
    <div class="editor-variantes">
      <div
        class="fila-variante fila-compra fila-variante--cabecera"
        aria-hidden="true"
      >
        <span>Producto</span><span>Variante</span><span>Cantidad</span><span>Costo unitario</span><span />
      </div>
      <div
        v-for="item in items"
        :key="item.key"
        class="fila-variante fila-compra"
      >
        <select
          v-model="item.productoId"
          aria-label="Producto a comprar"
          @change="alCambiarProducto(item)"
        >
          <option
            v-for="p in productos"
            :key="p.id"
            :value="String(p.id)"
          >
            {{ p.nombre }}
          </option>
        </select>
        <select
          v-model="item.varianteId"
          aria-label="Variante a comprar"
        >
          <option
            v-for="v in variantesDe(item.productoId)"
            :key="v.id"
            :value="String(v.id)"
          >
            {{ v.sku }} — {{ v.material }} {{ v.medida }} (stock {{ v.stock }})
          </option>
        </select>
        <input
          v-model="item.cantidad"
          type="number"
          min="1"
          max="500"
          aria-label="Cantidad a comprar"
        >
        <input
          v-model="item.costoUnitario"
          type="number"
          min="0"
          step="0.01"
          placeholder="costo unitario"
          aria-label="Costo unitario de compra"
        >
        <button
          type="button"
          class="btn btn-mini btn-rojo"
          aria-label="Quitar este item de la compra"
          @click="quitar(item.key)"
        >
          ✕
        </button>
      </div>
    </div>
    <button
      type="button"
      class="btn btn-mini"
      aria-label="Añadir otro item a la compra"
      @click="agregar()"
    >
      + Añadir item
    </button>

    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <div class="acciones-modal">
      <button
        type="button"
        class="btn btn-rojo"
        @click="$emit('cancelar')"
      >
        Cancelar
      </button>
      <button
        type="submit"
        class="btn btn-dorado"
        :disabled="guardando"
        data-foco
      >
        {{ guardando ? 'Guardando…' : 'Guardar compra' }}
      </button>
    </div>
  </form>
</template>
