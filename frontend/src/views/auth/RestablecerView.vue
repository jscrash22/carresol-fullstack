<script setup>
// Restablecer contraseña con token (un solo uso, 30 min). El token puede venir
// por query (?token=) desde el enlace de recuperación.
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import AlertBanner from '@/components/base/AlertBanner.vue'
import FormField from '@/components/base/FormField.vue'
import PasswordMeter from '@/components/auth/PasswordMeter.vue'
import * as authApi from '@/services/auth.service'
import { useUiStore } from '@/stores/ui'
import { validarPassword } from '@/utils/validadores'

const route = useRoute()
const ui = useUiStore()

const token = ref(typeof route.query.token === 'string' ? route.query.token : '')
const datos = reactive({ password: '', confirmar: '' })
const errores = reactive({ token: '', password: '', confirmar: '' })
const aviso = ref('')
const exito = ref('')
const enviando = ref(false)

async function enviar() {
  aviso.value = ''
  exito.value = ''
  errores.token = token.value.trim() ? '' : 'Falta el token del enlace de recuperación.'
  errores.password = validarPassword(datos.password)
    ? ''
    : 'Contraseña débil: mínimo 8 caracteres, una mayúscula, una minúscula y un número.'
  errores.confirmar = datos.password === datos.confirmar ? '' : 'Las contraseñas no coinciden.'
  if (errores.token || errores.password || errores.confirmar) return

  enviando.value = true
  try {
    const respuesta = await authApi.restablecer({ token: token.value.trim(), password: datos.password })
    exito.value = respuesta?.mensaje || 'Contraseña actualizada. Ya puedes iniciar sesión.'
    ui.toast('Contraseña actualizada.', 'ok')
    datos.password = ''
    datos.confirmar = ''
  } catch (e) {
    aviso.value = e?.esRed
      ? 'No se pudo conectar con el servidor. Intenta de nuevo.'
      : e?.message || 'El enlace no es válido o expiró. Solicita uno nuevo.'
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <section class="seccion login-seccion">
    <h1>Restablecer contraseña</h1>
    <p class="ayuda-password">
      El enlace de recuperación es de un solo uso y caduca a los 30 minutos.
    </p>

    <AlertBanner
      v-if="aviso"
      tipo="error"
    >
      {{ aviso }}
    </AlertBanner>
    <AlertBanner
      v-if="exito"
      tipo="exito"
    >
      {{ exito }}
    </AlertBanner>

    <form
      novalidate
      @submit.prevent="enviar"
    >
      <FormField
        id="reset-token"
        v-model:modelo-value="token"
        label="Token del enlace"
        maxlength="200"
        requerido
        :error="errores.token"
      />
      <FormField
        id="reset-password"
        v-model:modelo-value="datos.password"
        label="Nueva contraseña"
        tipo="password"
        autocomplete="new-password"
        requerido
        :error="errores.password"
      />
      <PasswordMeter :valor="datos.password" />
      <FormField
        id="reset-confirmar"
        v-model:modelo-value="datos.confirmar"
        label="Repite la contraseña"
        tipo="password"
        autocomplete="new-password"
        requerido
        :error="errores.confirmar"
      />
      <button
        type="submit"
        class="btn btn-dorado"
        :disabled="enviando"
      >
        {{ enviando ? 'Guardando…' : 'Cambiar contraseña' }}
      </button>
    </form>

    <p class="ayuda-password">
      <RouterLink to="/login">← Volver a iniciar sesión</RouterLink>
    </p>
  </section>
</template>
