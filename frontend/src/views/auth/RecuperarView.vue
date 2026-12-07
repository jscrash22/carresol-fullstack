<script setup>
// Recuperar contraseña. La respuesta del backend es genérica (no revela si el
// correo existe). Sin servicio de correo real en el reto, en desarrollo se
// muestra el enlace/token para poder probar el flujo; en producción la UI
// explica que el enlace llegaría por correo.
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import AlertBanner from '@/components/base/AlertBanner.vue'
import FormField from '@/components/base/FormField.vue'
import * as authApi from '@/services/auth.service'
import { esEmailValido } from '@/utils/validadores'

const router = useRouter()
const datos = reactive({ email: '' })
const error = ref('')
const aviso = ref('')
const tokenDesarrollo = ref('')
const enviando = ref(false)

async function enviar() {
  error.value = ''
  aviso.value = ''
  tokenDesarrollo.value = ''
  if (!esEmailValido(datos.email)) {
    error.value = 'Correo electrónico inválido.'
    return
  }
  enviando.value = true
  try {
    const respuesta = await authApi.solicitarReset(datos.email.trim())
    aviso.value =
      respuesta?.mensaje ||
      'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.'
    // Solo fuera de producción el backend devuelve el token (no hay correo real).
    tokenDesarrollo.value = respuesta?.token ?? ''
  } catch (e) {
    error.value = e?.esRed
      ? 'No se pudo conectar con el servidor. Intenta de nuevo.'
      : e?.message || 'No se pudo solicitar la recuperación.'
  } finally {
    enviando.value = false
  }
}

function irARestablecer() {
  router.push({ name: 'restablecer', query: { token: tokenDesarrollo.value } })
}
</script>

<template>
  <section class="seccion login-seccion">
    <h1>Recuperar contraseña</h1>
    <p class="ayuda-password">
      Te enviaremos un enlace para crear una contraseña nueva. En esta demo académica no hay
      servicio de correo real: en producción el enlace llegaría a tu correo.
    </p>

    <AlertBanner
      v-if="error"
      tipo="error"
    >
      {{ error }}
    </AlertBanner>
    <AlertBanner
      v-if="aviso"
      tipo="exito"
    >
      {{ aviso }}
    </AlertBanner>

    <form
      novalidate
      @submit.prevent="enviar"
    >
      <FormField
        id="recuperar-email"
        v-model:modelo-value="datos.email"
        label="Correo electrónico"
        tipo="email"
        autocomplete="email"
        maxlength="150"
        requerido
        :error="error"
      />
      <button
        type="submit"
        class="btn btn-dorado"
        :disabled="enviando"
      >
        {{ enviando ? 'Enviando…' : 'Enviar enlace' }}
      </button>
    </form>

    <div
      v-if="tokenDesarrollo"
      class="aviso"
      role="status"
    >
      <span
        class="aviso__icono"
        aria-hidden="true"
      >🧪</span>
      <span class="aviso__texto">
        Modo desarrollo (sin correo): se generó un token de prueba de un solo uso.
        <button
          type="button"
          class="btn btn-mini"
          @click="irARestablecer"
        >
          Ir a restablecer contraseña
        </button>
      </span>
    </div>

    <p class="ayuda-password">
      <RouterLink to="/login">← Volver a iniciar sesión</RouterLink>
    </p>
  </section>
</template>
