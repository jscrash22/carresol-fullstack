<script setup>
// Formulario de contacto con validación en cliente (la autoridad es el servidor)
// y mensajes de éxito/error visibles dentro del formulario.
import { reactive, ref } from 'vue'
import * as contactoApi from '@/services/contacto.service'
import { useUiStore } from '@/stores/ui'
import {
  esEmailValido,
  esMensajeValido,
  esNombreValido,
  esTelefonoValido,
  normalizarTexto,
} from '@/utils/validadores'

const ui = useUiStore()
const datos = reactive({ nombre: '', email: '', telefono: '', mensaje: '' })
const errores = reactive({ nombre: '', email: '', telefono: '', mensaje: '' })
const enviando = ref(false)
const exito = ref('')
const errorGeneral = ref('')

function validar() {
  errores.nombre = esNombreValido(datos.nombre, 3, 60) ? '' : 'Nombre inválido (3-60 letras).'
  errores.email = esEmailValido(datos.email) ? '' : 'Correo inválido.'
  errores.telefono = esTelefonoValido(datos.telefono) ? '' : 'Teléfono inválido.'
  errores.mensaje = esMensajeValido(datos.mensaje) ? '' : 'El mensaje debe tener entre 10 y 500 caracteres.'
  return !Object.values(errores).some(Boolean)
}

async function enviar() {
  exito.value = ''
  errorGeneral.value = ''
  if (!validar()) return
  enviando.value = true
  try {
    await contactoApi.enviar({
      nombre: normalizarTexto(datos.nombre),
      email: normalizarTexto(datos.email),
      telefono: normalizarTexto(datos.telefono) || undefined,
      mensaje: normalizarTexto(datos.mensaje),
    })
    exito.value = '¡Gracias! Tu mensaje fue enviado correctamente.'
    Object.assign(datos, { nombre: '', email: '', telefono: '', mensaje: '' })
    ui.toast('Mensaje de contacto enviado.', 'ok')
  } catch (error) {
    errorGeneral.value = error?.esRed
      ? 'No se pudo conectar con el servidor. Intenta de nuevo.'
      : error?.message || 'No se pudo enviar el mensaje.'
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <section class="seccion seccion-contacto">
    <h1>Contacto</h1>
    <form
      novalidate
      @submit.prevent="enviar"
    >
      <div class="campo">
        <label for="contacto-nombre">Nombre completo *</label>
        <input
          id="contacto-nombre"
          v-model="datos.nombre"
          name="nombre"
          maxlength="60"
          autocomplete="name"
          :aria-invalid="Boolean(errores.nombre)"
          aria-describedby="error-contacto-nombre"
        >
        <span
          id="error-contacto-nombre"
          class="error"
          role="alert"
          aria-live="polite"
        >{{ errores.nombre }}</span>
      </div>
      <div class="campo">
        <label for="contacto-email">Correo electrónico *</label>
        <input
          id="contacto-email"
          v-model="datos.email"
          name="email"
          type="email"
          maxlength="150"
          autocomplete="email"
          :aria-invalid="Boolean(errores.email)"
          aria-describedby="error-contacto-email"
        >
        <span
          id="error-contacto-email"
          class="error"
          role="alert"
          aria-live="polite"
        >{{ errores.email }}</span>
      </div>
      <div class="campo">
        <label for="contacto-telefono">Teléfono (opcional)</label>
        <input
          id="contacto-telefono"
          v-model="datos.telefono"
          name="telefono"
          type="tel"
          inputmode="tel"
          maxlength="12"
          autocomplete="tel"
          :aria-invalid="Boolean(errores.telefono)"
          aria-describedby="error-contacto-telefono"
        >
        <span
          id="error-contacto-telefono"
          class="error"
          role="alert"
          aria-live="polite"
        >{{ errores.telefono }}</span>
      </div>
      <div class="campo">
        <label for="contacto-mensaje">Mensaje * (10-500 caracteres)</label>
        <textarea
          id="contacto-mensaje"
          v-model="datos.mensaje"
          name="mensaje"
          rows="5"
          maxlength="500"
          :aria-invalid="Boolean(errores.mensaje)"
          aria-describedby="error-contacto-mensaje"
        />
        <span
          id="error-contacto-mensaje"
          class="error"
          role="alert"
          aria-live="polite"
        >{{ errores.mensaje }}</span>
      </div>

      <button
        type="submit"
        class="btn btn-dorado"
        :disabled="enviando"
      >
        {{ enviando ? 'Enviando…' : 'Enviar' }}
      </button>
      <p
        v-if="exito"
        class="exito"
        role="status"
        aria-live="polite"
      >
        {{ exito }}
      </p>
      <p
        v-if="errorGeneral"
        class="error"
        role="alert"
        aria-live="assertive"
      >
        {{ errorGeneral }}
      </p>
    </form>
  </section>
</template>
