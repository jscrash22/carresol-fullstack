<script setup>
// Crear cuenta: requisitos de contraseña visibles, errores en el formulario
// (409 correo duplicado, 422 por campo, red) y aviso de éxito persistente.
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AlertBanner from '@/components/base/AlertBanner.vue'
import FormField from '@/components/base/FormField.vue'
import PasswordMeter from '@/components/auth/PasswordMeter.vue'
import { useAuthStore } from '@/stores/auth'
import { useCarritoStore } from '@/stores/carrito'
import { useCatalogoStore } from '@/stores/catalogo'
import { useUiStore } from '@/stores/ui'
import { esEmailValido, esNombreValido, validarPassword } from '@/utils/validadores'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const carrito = useCarritoStore()
const catalogo = useCatalogoStore()
const ui = useUiStore()

const datos = reactive({ nombre: '', email: '', password: '' })
const errores = reactive({ nombre: '', email: '', password: '' })
const aviso = ref('')
const exito = ref('')
const enviando = ref(false)

const destino = () =>
  typeof route.query.redirect === 'string' && route.query.redirect ? route.query.redirect : '/catalogo'

function validar() {
  errores.nombre = esNombreValido(datos.nombre, 3, 80) ? '' : 'El nombre debe tener al menos 3 caracteres.'
  errores.email = esEmailValido(datos.email) ? '' : 'Correo electrónico inválido.'
  errores.password = validarPassword(datos.password)
    ? ''
    : 'Contraseña débil: mínimo 8 caracteres, una mayúscula, una minúscula y un número.'
  return !errores.nombre && !errores.email && !errores.password
}

function mapearErroresDetalle(detalles = []) {
  for (const d of detalles) {
    if (d.campo in errores) errores[d.campo] = d.mensaje
  }
}

async function enviar() {
  aviso.value = ''
  exito.value = ''
  if (!validar()) return
  enviando.value = true
  try {
    const usuario = await auth.registrar({
      nombre: datos.nombre.trim(),
      email: datos.email.trim(),
      password: datos.password,
    })
    const texto = `Usuario creado correctamente. ¡Bienvenido/a, ${usuario.nombre}!`
    exito.value = texto
    ui.guardarAvisoGlobal(texto, 'exito')
    ui.toast(texto, 'ok', 4500)
    await carrito.sincronizarTrasLogin(catalogo.productos)
    router.push(destino())
  } catch (error) {
    if (error?.status === 409) {
      errores.email = error.message
      aviso.value = error.message
    } else if (error?.detalles?.length) {
      mapearErroresDetalle(error.detalles)
      aviso.value = 'Revisa los campos marcados en rojo.'
    } else {
      aviso.value = error?.esRed
        ? 'No se pudo conectar con el servidor. Intenta de nuevo.'
        : error?.message || 'No se pudo crear la cuenta. Intenta de nuevo.'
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
        class="filtro"
        to="/login"
        role="tab"
        aria-selected="false"
      >
        Iniciar sesión
      </RouterLink>
      <RouterLink
        class="filtro activo"
        to="/registro"
        role="tab"
        aria-selected="true"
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
        id="reg-nombre"
        v-model:modelo-value="datos.nombre"
        label="Nombre completo"
        autocomplete="name"
        maxlength="80"
        requerido
        :error="errores.nombre"
      />
      <FormField
        id="reg-email"
        v-model:modelo-value="datos.email"
        label="Correo electrónico"
        tipo="email"
        autocomplete="email"
        maxlength="150"
        requerido
        :error="errores.email"
      />
      <FormField
        id="reg-password"
        v-model:modelo-value="datos.password"
        label="Contraseña"
        tipo="password"
        autocomplete="new-password"
        requerido
        :error="errores.password"
      />
      <PasswordMeter :valor="datos.password" />

      <p
        class="aviso-demo"
        role="note"
      >
        Tienda de demostración académica: los pedidos y pagos son simulados y no se envía
        ningún producto. Evita ingresar datos personales sensibles reales.
      </p>

      <button
        type="submit"
        class="btn btn-dorado"
        :disabled="enviando"
      >
        {{ enviando ? 'Creando cuenta…' : 'Crear cuenta' }}
      </button>
    </form>
  </section>
</template>
