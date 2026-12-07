<script setup>
// Editor de imágenes múltiples: URL, alt, principal y orden, con vista previa.
// Reglas: solo assets/img/... o https://; alt obligatorio; una sola principal.
import { computed, ref } from 'vue'
import { resolverUrlImagen } from '@/utils/imagenes'

const props = defineProps({
  producto: { type: Object, default: null },
})

const filas = ref([])
let contador = 0

const iniciales = props.producto?.imagenes?.length
  ? props.producto.imagenes.map((i) => ({
      url: i.url,
      altText: i.altText ?? i.alt ?? '',
      esPrincipal: Boolean(i.esPrincipal),
      orden: Number(i.orden ?? 0),
    }))
  : props.producto?.imagen
    ? [{ url: props.producto.imagen, altText: props.producto.alt ?? '', esPrincipal: true, orden: 0 }]
    : []

function agregar(inicial = {}) {
  contador += 1
  filas.value.push({
    key: contador,
    url: inicial.url ?? '',
    altText: inicial.altText ?? '',
    esPrincipal: Boolean(inicial.esPrincipal),
    orden: inicial.orden ?? filas.value.length,
  })
}

iniciales.forEach(agregar)
if (!filas.value.length) agregar()
filas.value[0].esPrincipal = true

const principal = computed(
  () => filas.value.find((f) => f.esPrincipal) ?? filas.value[0] ?? null,
)

function marcarPrincipal(key) {
  filas.value.forEach((f) => {
    f.esPrincipal = f.key === key
  })
}

function quitar(key) {
  filas.value = filas.value.filter((f) => f.key !== key)
  if (filas.value.length && !filas.value.some((f) => f.esPrincipal)) filas.value[0].esPrincipal = true
}

function valores() {
  return filas.value.map((f) => ({
    url: f.url.trim(),
    altText: f.altText.trim(),
    esPrincipal: f.esPrincipal,
    orden: Number(f.orden) || 0,
  }))
}

function validar() {
  const lista = valores()
  if (!lista.length) return null
  if (lista.some((i) => !i.url)) return 'Toda imagen necesita una URL.'
  const urlInvalida = lista.find((i) => {
    const u = i.url.toLowerCase()
    return (
      /^(javascript|data|http):/i.test(u) ||
      u.startsWith('//') ||
      u.includes('..') ||
      !(u.startsWith('assets/img/') || u.startsWith('https://'))
    )
  })
  if (urlInvalida) {
    return `URL de imagen no permitida: "${urlInvalida.url}". Usa assets/img/... o https:// (sin javascript:, data:, http: ni ..).`
  }
  if (lista.some((i) => !i.altText)) return 'Toda imagen necesita texto alternativo.'
  if (!lista.some((i) => i.esPrincipal)) return 'Marca una imagen como principal.'
  if (lista.filter((i) => i.esPrincipal).length > 1) return 'Solo una imagen puede ser principal.'
  return null
}

defineExpose({ valores, validar })
</script>

<template>
  <div class="editor-imagenes">
    <p class="ayuda-password">
      La primera imagen marcada como principal es la que aparece en el catálogo. El texto
      alternativo es obligatorio para accesibilidad.
    </p>

    <div class="editor-imagenes__preview">
      <img
        v-if="principal?.url"
        class="editor-imagenes__img"
        :src="resolverUrlImagen(principal.url) || ''"
        :alt="principal.altText || 'Vista previa de la imagen principal'"
      >
      <p
        class="ayuda-password"
        role="status"
        aria-live="polite"
      >
        {{ principal?.url ? 'Vista previa de la imagen principal.' : 'Sin imagen principal.' }}
      </p>
    </div>

    <div
      class="fila-imagen fila-imagen--cabecera"
      aria-hidden="true"
    >
      <span>Vista previa</span>
      <span>URL</span>
      <span>Texto alternativo</span>
      <span>Principal</span>
      <span>Orden</span>
      <span />
    </div>

    <div
      v-for="fila in filas"
      :key="fila.key"
      class="fila-imagen"
    >
      <img
        v-if="fila.url"
        :src="resolverUrlImagen(fila.url)"
        alt=""
        class="mini-producto"
      >
      <span
        v-else
        class="mini-producto--error mini-producto"
      >—</span>
      <input
        v-model="fila.url"
        type="text"
        placeholder="assets/img/... o https://..."
        aria-label="URL de la imagen"
      >
      <input
        v-model="fila.altText"
        type="text"
        maxlength="160"
        placeholder="Ej: Anillo de oro con diamante"
        aria-label="Texto alternativo de la imagen"
      >
      <input
        :checked="fila.esPrincipal"
        type="radio"
        :name="`prod-imagen-principal`"
        aria-label="Usar como imagen principal"
        @change="marcarPrincipal(fila.key)"
      >
      <input
        v-model="fila.orden"
        type="number"
        min="0"
        step="1"
        aria-label="Orden de la imagen"
      >
      <button
        type="button"
        class="btn btn-mini btn-rojo"
        aria-label="Quitar esta imagen"
        @click="quitar(fila.key)"
      >
        ✕
      </button>
    </div>

    <button
      type="button"
      class="btn btn-mini"
      aria-label="Añadir otra imagen al producto"
      @click="agregar({ orden: filas.length })"
    >
      + Añadir imagen
    </button>
  </div>
</template>
