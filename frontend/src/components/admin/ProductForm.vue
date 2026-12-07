<script setup>
// Formulario de producto con variantes e imágenes múltiples.
// Valida en cliente y entrega al padre un payload listo para la API.
import { reactive, ref } from 'vue'
import EditorImagenes from './EditorImagenes.vue'
import EditorVariantes from './EditorVariantes.vue'

const props = defineProps({
  producto: { type: Object, default: null },
  categorias: { type: Array, default: () => [] },
  materiales: { type: Array, default: () => [] },
  guardando: { type: Boolean, default: false },
})
const emit = defineEmits(['guardar', 'cancelar'])

const categoriaInicial = (() => {
  const p = props.producto
  if (!p) return String(props.categorias[0]?.id ?? '')
  const cat = props.categorias.find((c) => c.slug === p.categoria || c.nombre === p.categoriaNombre)
  return String(cat?.id ?? props.categorias[0]?.id ?? '')
})()

const form = reactive({
  nombre: props.producto?.nombre ?? '',
  descripcion: props.producto?.descripcion ?? '',
  categoriaId: categoriaInicial,
  precioBase: props.producto?.precioBase ?? props.producto?.precio ?? '',
  destacado: props.producto?.destacado ?? false,
  activo: props.producto?.activo ?? true,
})
const error = ref('')
const refVariantes = ref(null)
const refImagenes = ref(null)

function enviar() {
  error.value = ''
  const nombre = form.nombre.trim()
  if (nombre.length < 3) {
    error.value = 'El nombre admite entre 3 y 120 caracteres.'
    return
  }
  if (!form.categoriaId) {
    error.value = 'Elige una categoría.'
    return
  }
  if (form.precioBase === '' || !(Number(form.precioBase) >= 0)) {
    error.value = 'El precio base debe ser ≥ 0.'
    return
  }
  const falloImagen = refImagenes.value?.validar()
  if (falloImagen) {
    error.value = falloImagen
    return
  }
  const falloVariante = refVariantes.value?.validar()
  if (falloVariante) {
    error.value = falloVariante
    return
  }
  const variantes = refVariantes.value?.valores() ?? []
  if (!variantes.length) {
    error.value = 'Agrega al menos una variante.'
    return
  }
  const imagenes = refImagenes.value?.valores() ?? []
  const principal = imagenes.find((i) => i.esPrincipal) ?? imagenes[0]
  emit('guardar', {
    nombre,
    descripcion: form.descripcion.trim() || undefined,
    categoriaId: Number(form.categoriaId),
    precioBase: Number(form.precioBase),
    imagenes,
    // Compatibilidad con el formato clásico: se derivan de la principal.
    imagen: principal?.url || undefined,
    alt: principal?.altText || undefined,
    destacado: form.destacado,
    activo: form.activo,
    variantes,
  })
}
</script>

<template>
  <form
    novalidate
    @submit.prevent="enviar"
  >
    <div class="campo">
      <label for="prod-nombre">Nombre *</label>
      <input
        id="prod-nombre"
        v-model="form.nombre"
        maxlength="120"
        placeholder="Ej: Anillo Carresol Solitario"
      >
    </div>
    <div class="campo">
      <label for="prod-descripcion">Descripción</label>
      <textarea
        id="prod-descripcion"
        v-model="form.descripcion"
        rows="2"
        maxlength="1000"
        placeholder="Hasta 1000 caracteres"
      />
    </div>
    <div class="campo">
      <label for="prod-categoria">Categoría *</label>
      <select
        id="prod-categoria"
        v-model="form.categoriaId"
      >
        <option
          v-for="c in categorias"
          :key="c.id"
          :value="String(c.id)"
        >
          {{ c.nombre }}
        </option>
      </select>
    </div>
    <div class="campo">
      <label for="prod-precio-base">Precio base (USD) *</label>
      <input
        id="prod-precio-base"
        v-model="form.precioBase"
        type="number"
        min="0"
        step="0.01"
      >
    </div>
    <div class="campo campo-check">
      <input
        id="prod-destacado"
        v-model="form.destacado"
        type="checkbox"
      >
      <label for="prod-destacado">Producto destacado</label>
    </div>
    <div class="campo campo-check">
      <input
        id="prod-activo"
        v-model="form.activo"
        type="checkbox"
      >
      <label for="prod-activo">Producto activo (visible en el catálogo)</label>
    </div>

    <h3 class="subtitulo-modal">
      Imágenes del producto
    </h3>
    <EditorImagenes
      ref="refImagenes"
      :producto="producto"
    />

    <h3 class="subtitulo-modal">
      Variantes (material + medida/talla)
    </h3>
    <EditorVariantes
      ref="refVariantes"
      :materiales="materiales"
      :iniciales="producto?.variantes ?? []"
    />

    <p
      v-if="error"
      class="error"
      role="alert"
      aria-live="polite"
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
        {{ guardando ? 'Guardando…' : 'Guardar' }}
      </button>
    </div>
  </form>
</template>
