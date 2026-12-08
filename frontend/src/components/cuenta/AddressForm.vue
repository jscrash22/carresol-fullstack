<script setup>
// Formulario de dirección reutilizable (checkout y Mi cuenta).
// Mismas reglas que el backend: teléfono 0XXXXXXXXX, longitudes por campo.
import { computed, reactive, watch } from 'vue'
import { ciudadesDeProvincia, PROVINCIAS } from '@/data/ubicaciones-ecuador'
import { normalizarTexto } from '@/utils/validadores'

const props = defineProps({
  direccion: { type: Object, default: null },
  prefijo: { type: String, default: 'dir' },
  guardando: { type: Boolean, default: false },
})
const emit = defineEmits(['guardar', 'cancelar'])

const CAMPOS = [
  { id: 'alias', etiqueta: 'Alias *', tipo: 'text', max: 40, requerido: true, validar: (v) => v.trim().length >= 2 && v.trim().length <= 40, mensaje: 'El alias admite entre 2 y 40 caracteres.', placeholder: 'Ej: Casa, Oficina' },
  { id: 'destinatario', etiqueta: 'Destinatario *', tipo: 'text', max: 80, requerido: true, validar: (v) => v.trim().length >= 3 && v.trim().length <= 80, mensaje: 'El destinatario admite entre 3 y 80 caracteres.' },
  { id: 'telefono', etiqueta: 'Teléfono *', tipo: 'tel', max: 10, requerido: true, validar: (v) => /^0\d{8,9}$/.test(v.trim()), mensaje: 'El teléfono debe tener el formato 0XXXXXXXXX.', placeholder: '0991234567' },
  { id: 'provincia', etiqueta: 'Provincia *', tipo: 'text', max: 40, requerido: true, lista: 'provincias', validar: (v) => v.trim().length >= 3 && v.trim().length <= 40, mensaje: 'La provincia admite entre 3 y 40 caracteres.', placeholder: 'Escribe para filtrar (Ej: Pichincha)' },
  { id: 'ciudad', etiqueta: 'Ciudad *', tipo: 'text', max: 60, requerido: true, lista: 'ciudades', validar: (v) => v.trim().length >= 3 && v.trim().length <= 60, mensaje: 'La ciudad admite entre 3 y 60 caracteres.', placeholder: 'Elige tu provincia y escribe (Ej: Quito)' },
  { id: 'callePrincipal', etiqueta: 'Calle principal *', tipo: 'text', max: 120, requerido: true, validar: (v) => v.trim().length >= 3 && v.trim().length <= 120, mensaje: 'La calle principal admite entre 3 y 120 caracteres.' },
  { id: 'numeracion', etiqueta: 'Numeración *', tipo: 'text', max: 40, requerido: true, validar: (v) => v.trim().length >= 1 && v.trim().length <= 40, mensaje: 'La numeración admite hasta 40 caracteres.', placeholder: 'Ej: N12-34' },
  { id: 'calleSecundaria', etiqueta: 'Calle secundaria', tipo: 'text', max: 120, requerido: false, validar: (v) => !v.trim() || v.trim().length <= 120, mensaje: 'La calle secundaria admite 120 caracteres.' },
  { id: 'referencia', etiqueta: 'Referencia', tipo: 'text', max: 200, requerido: false, validar: (v) => !v.trim() || v.trim().length <= 200, mensaje: 'La referencia admite 200 caracteres.' },
  { id: 'codigoPostal', etiqueta: 'Código postal', tipo: 'text', max: 12, requerido: false, validar: (v) => !v.trim() || v.trim().length <= 12, mensaje: 'El código postal admite 12 caracteres.' },
]

const datos = reactive({ esPredeterminada: false })
const errores = reactive({})

function cargar(d) {
  for (const campo of CAMPOS) datos[campo.id] = d?.[campo.id] ?? ''
  datos.esPredeterminada = Boolean(d?.esPredeterminada)
  for (const campo of CAMPOS) errores[campo.id] = ''
}

watch(() => props.direccion, cargar, { immediate: true })

// Las ciudades sugeridas dependen de la provincia escrita.
const ciudadesDisponibles = computed(() => ciudadesDeProvincia(datos.provincia))

function validarCampo(campo) {
  errores[campo.id] = campo.validar(datos[campo.id] ?? '') ? '' : campo.mensaje
  return !errores[campo.id]
}

function guardar() {
  let valido = true
  for (const campo of CAMPOS) valido = validarCampo(campo) && valido
  if (!valido) return
  const salida = {}
  for (const campo of CAMPOS) salida[campo.id] = normalizarTexto(datos[campo.id]) || null
  salida.esPredeterminada = Boolean(datos.esPredeterminada)
  emit('guardar', salida)
}
</script>

<template>
  <form
    class="grid-direccion"
    novalidate
    @submit.prevent="guardar"
  >
    <div
      v-for="campo in CAMPOS"
      :key="campo.id"
      class="campo"
    >
      <label :for="`${prefijo}-${campo.id}`">{{ campo.etiqueta }}</label>
      <input
        :id="`${prefijo}-${campo.id}`"
        v-model="datos[campo.id]"
        :type="campo.tipo"
        :name="campo.id"
        :maxlength="campo.max"
        :placeholder="campo.placeholder"
        :list="campo.lista ? `${prefijo}-lista-${campo.lista}` : null"
        :required="campo.requerido"
        :aria-invalid="Boolean(errores[campo.id])"
        :aria-describedby="`error-${prefijo}-${campo.id}`"
        @blur="validarCampo(campo)"
      >
      <span
        :id="`error-${prefijo}-${campo.id}`"
        class="error"
        role="alert"
        aria-live="polite"
      >{{ errores[campo.id] }}</span>
    </div>

    <datalist :id="`${prefijo}-lista-provincias`">
      <option
        v-for="p in PROVINCIAS"
        :key="p.nombre"
        :value="p.nombre"
      />
    </datalist>
    <datalist :id="`${prefijo}-lista-ciudades`">
      <option
        v-for="c in ciudadesDisponibles"
        :key="c"
        :value="c"
      />
    </datalist>

    <div class="campo campo-check">
      <input
        :id="`${prefijo}-esPredeterminada`"
        v-model="datos.esPredeterminada"
        type="checkbox"
      >
      <label :for="`${prefijo}-esPredeterminada`">Usar como dirección predeterminada</label>
    </div>

    <div class="panel-carrito__acciones">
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
        {{ guardando ? 'Guardando…' : 'Guardar dirección' }}
      </button>
    </div>
  </form>
</template>
