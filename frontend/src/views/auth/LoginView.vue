<script setup>
// Inicio de sesión: validación accesible, errores DENTRO del formulario y
// retorno a la ruta pedida (?redirect=). El borrador solo guarda el correo.
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AlertBanner from '@/components/base/AlertBanner.vue'
import FormField from '@/components/base/FormField.vue'
import { useAuthStore } from '@/stores/auth'
import { useCarritoStore } from '@/stores/carrito'
import { useCatalogoStore } from '@/stores/catalogo'
import { useUiStore } from '@/stores/ui'
import { CLAVES, sesion } from '@/utils/almacenamiento'
import { esEmailValido } from '@/utils/validadores'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const carrito = useCarritoStore()
const catalogo = useCatalogoStore()
const ui = useUiStore()

const borrador = sesion.json(CLAVES.BORRADOR_LOGIN, null)
const datos = reactive({ email: borrador?.email ?? '', password: '' })
const errores = reactive({ email: '', password: '' })
const aviso = ref('')
const enviando = ref(false)

const destino = () =>
  typeof route.query.redirect === 'string' && route.query.redirect ? route.query.redirect : '/catalogo'

function validar() {
  errores.email = esEmailValido(datos.email) ? '' : 'Correo electrónico inválido.'
  errores.password = datos.password.length ? '' : 'Ingresa tu contraseña.'
  return !errores.email && !errores.password
}

function mapearErroresDetalle(detalles = []) {
  for (const d of detalles) {
    if (d.campo === 'email') errores.email = d.mensaje
    if (d.campo === 'password') errores.password = d.mensaje
  }
}

async function enviar() {
  aviso.value = ''
  if (!validar()) return
  enviando.value = true
  sesion.set(CLAVES.BORRADOR_LOGIN, { email: datos.email.trim() })
  try {
    const usuario = await auth.iniciarSesion(datos.email.trim(), datos.password)
    ui.toast(`¡Bienvenido/a, ${usuario.nombre}!`, 'ok')
    // Sincroniza carrito/favoritos con la cuenta antes de navegar.
    await carrito.sincronizarTrasLogin(catalogo.productos)
    router.push(destino())
  } catch (error) {
    if (error?.detalles?.length) {
      mapearErroresDetalle(error.detalles)
      aviso.value = 'Revisa los campos marcados.'
    } else {
      aviso.value = error?.esRed
        ? 'No se pudo conectar con el servidor. Intenta de nuevo.'
        : error?.message || 'No se pudo iniciar sesión.'
    }
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <section class="seccion login-seccion">
    <h1>Tu cuenta</h1>

    <div
      class="tabs"
      role="tablist"
      aria-label="Opciones de cuenta"
    >
      <RouterLink
        class="filtro activo"
        to="/login"
        role="tab"
        aria-selected="true"
      >
        Iniciar sesión
      </RouterLink>
      <RouterLink
        class="filtro"
        to="/registro"
        role="tab"
        aria-selected="false"
      >
        Crear cuenta
      </RouterLink>
    </div>

    <AlertBanner
      v-if="aviso"
      tipo="error"
    >
      {{ aviso }}
    </AlertBanner>

    <form
      novalidate
      @submit.prevent="enviar"
    >
      <FormField
        id="login-email"
        v-model:modelo-value="datos.email"
        label="Correo electrónico"
        tipo="email"
        autocomplete="email"
        maxlength="150"
        requerido
        :error="errores.email"
      />
      <FormField
        id="login-password"
        v-model:modelo-value="datos.password"
        label="Contraseña"
        tipo="password"
        autocomplete="current-password"
        requerido
        :error="errores.password"
      />
      <button
        type="submit"
        class="btn btn-dorado"
        :disabled="enviando"
      >
        {{ enviando ? 'Entrando…' : 'Entrar' }}
      </button>
    </form>

    <p class="ayuda-password">
      <RouterLink to="/recuperar">¿Olvidaste tu contraseña?</RouterLink>
    </p>
  </section>
</template>
