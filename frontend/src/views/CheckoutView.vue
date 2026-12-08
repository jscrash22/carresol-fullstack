<script setup>
// Checkout por pasos (dirección → pago/facturación → confirmación).
// El servidor recalcula todo; aquí solo se valida UX y se arma el payload.
// El borrador se guarda en sessionStorage y se reanuda si se recarga la página.
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AddressForm from '@/components/cuenta/AddressForm.vue'
import CheckoutExito from '@/components/checkout/CheckoutExito.vue'
import IndicadorPasos from '@/components/checkout/IndicadorPasos.vue'
import ResumenPedido from '@/components/checkout/ResumenPedido.vue'
import AlertBanner from '@/components/base/AlertBanner.vue'
import { useCarritoStore } from '@/stores/carrito'
import { useCatalogoStore } from '@/stores/catalogo'
import { useCheckoutStore } from '@/stores/checkout'
import { useConfigStore } from '@/stores/config'
import { useDireccionesStore } from '@/stores/direcciones'
import { useUiStore } from '@/stores/ui'
import { esCedulaValida, esRucValido } from '@/utils/validadores'

const router = useRouter()
const carrito = useCarritoStore()
const catalogo = useCatalogoStore()
const checkout = useCheckoutStore()
const config = useConfigStore()
const direcciones = useDireccionesStore()
const ui = useUiStore()

const METODOS_PAGO = [
  { id: 'tarjeta', etiqueta: 'Tarjeta de crédito/débito', detalle: 'Pago simulado: no se piden datos de la tarjeta.' },
  { id: 'transferencia', etiqueta: 'Transferencia bancaria', detalle: 'El pedido queda pendiente hasta confirmar el depósito.' },
  { id: 'deposito', etiqueta: 'Depósito', detalle: 'El pedido queda pendiente hasta confirmar el depósito.' },
  { id: 'contra_entrega', etiqueta: 'Pago contra entrega', detalle: 'Se paga al recibir el pedido.' },
]

const TIPOS_FACTURACION = [
  { id: 'consumidor_final', etiqueta: 'Consumidor final', detalle: 'Sin identificación (9999999999999).' },
  { id: 'cedula', etiqueta: 'Con cédula', detalle: 'Factura a nombre de tu cédula.' },
  { id: 'ruc', etiqueta: 'Con RUC', detalle: 'Factura a nombre de una empresa.' },
]

const form = reactive({
  direccionId: null,
  metodoPago: 'tarjeta',
  tipoIdentificacion: 'consumidor_final',
  identificacion: '',
  razonSocial: '',
  notas: '',
})
const errores = reactive({ identificacion: '', razonSocial: '' })
const aviso = ref('')
const direccionError = ref('')
const cargandoDirecciones = ref(false)
const guardandoDireccion = ref(false)
const mostrarNueva = ref(false)

const totales = computed(() => carrito.calcularTotales(config.iva))
const ivaEstimado = computed(() => totales.value.subtotal * config.iva)
const totalEstimado = computed(() => totales.value.subtotal + ivaEstimado.value + config.envio)
const direccionElegida = computed(
  () => direcciones.lista.find((d) => Number(d.id) === Number(form.direccionId)) ?? null,
)
const metodoElegido = computed(
  () => METODOS_PAGO.find((m) => m.id === form.metodoPago)?.etiqueta ?? form.metodoPago,
)

// En Ecuador, las compras mayores a $50 no se pueden facturar como consumidor final.
const LIMITE_FACTURACION = 50
const requiereFacturacion = computed(() => totalEstimado.value > LIMITE_FACTURACION)

watch(
  requiereFacturacion,
  (requiere) => {
    if (requiere && form.tipoIdentificacion === 'consumidor_final') {
      form.tipoIdentificacion = 'cedula'
      alCambiarTipo()
    }
  },
  { immediate: true },
)

onMounted(async () => {
  // La confirmación de una compra anterior no debe reaparecer en una compra nueva.
  if (checkout.pedido) checkout.pedido = null
  if (!carrito.items.length) {
    ui.toast('Tu carrito está vacío. Agrega productos para continuar.', 'info')
    router.replace({ name: 'catalogo' })
    return
  }
  checkout.inicializar()
  Object.assign(form, {
    direccionId: checkout.borrador.direccionId ?? null,
    metodoPago: checkout.borrador.metodoPago ?? 'tarjeta',
    tipoIdentificacion: checkout.borrador.tipoIdentificacion ?? 'consumidor_final',
    identificacion: checkout.borrador.identificacion ?? '',
    razonSocial: checkout.borrador.razonSocial ?? '',
    notas: checkout.borrador.notas ?? '',
  })

  cargandoDirecciones.value = true
  try {
    await direcciones.cargar()
    if (!form.direccionId && direcciones.lista.length) form.direccionId = direcciones.lista[0].id
    if (!direcciones.lista.length) mostrarNueva.value = true
  } catch (error) {
    direccionError.value = error?.esRed
      ? 'No se pudo conectar con el servidor.'
      : error?.message || 'No se pudieron cargar tus direcciones.'
  } finally {
    cargandoDirecciones.value = false
  }
})

// Borrador reanudable: solo opciones y texto (nunca contraseñas ni tarjeta).
watch(
  form,
  () => {
    if (checkout.pedido) return
    checkout.guardarBorrador({ ...form })
  },
  { deep: true },
)

function alCambiarTipo() {
  form.identificacion = ''
  form.razonSocial = ''
  errores.identificacion = ''
  errores.razonSocial = ''
}

function validarFacturacion() {
  errores.identificacion = ''
  errores.razonSocial = ''
  if (form.tipoIdentificacion === 'cedula' && !esCedulaValida(form.identificacion)) {
    errores.identificacion = 'La cédula debe tener 10 dígitos y ser válida.'
  }
  if (form.tipoIdentificacion === 'ruc') {
    if (!esRucValido(form.identificacion)) {
      errores.identificacion = 'El RUC debe tener 13 dígitos y ser válido.'
    }
    if (form.razonSocial.trim().length < 3) {
      errores.razonSocial = 'La razón social admite entre 3 y 120 caracteres.'
    }
  }
  return !errores.identificacion && !errores.razonSocial
}

function irAPaso2() {
  if (!form.direccionId) {
    aviso.value = 'Elige una dirección de envío o crea una nueva.'
    return
  }
  aviso.value = ''
  checkout.irA(2)
}

function irAPaso3() {
  if (requiereFacturacion.value && form.tipoIdentificacion === 'consumidor_final') {
    aviso.value = 'El total supera los $50: por ley en Ecuador necesitamos datos de facturación (cédula o RUC).'
    return
  }
  if (!validarFacturacion()) {
    aviso.value = 'Revisa los datos de facturación.'
    return
  }
  aviso.value = ''
  checkout.irA(3)
}

async function guardarNuevaDireccion(datos) {
  guardandoDireccion.value = true
  direccionError.value = ''
  try {
    const creada = await direcciones.crear(datos)
    form.direccionId = creada.id
    mostrarNueva.value = false
    ui.toast(`Dirección "${creada.alias}" guardada.`, 'ok', 2500)
  } catch (error) {
    direccionError.value = error?.esRed
      ? 'No se pudo conectar con el servidor.'
      : error?.message || 'No se pudo guardar la dirección.'
  } finally {
    guardandoDireccion.value = false
  }
}

async function confirmarPedido() {
  aviso.value = ''
  try {
    const facturacion = { tipoIdentificacion: form.tipoIdentificacion }
    if (form.tipoIdentificacion === 'cedula' || form.tipoIdentificacion === 'ruc') {
      facturacion.identificacion = form.identificacion.trim()
    }
    if (form.tipoIdentificacion === 'ruc') facturacion.razonSocial = form.razonSocial.trim()

    const pedido = await checkout.confirmar({
      direccionId: Number(form.direccionId),
      metodoPago: form.metodoPago,
      notas: form.notas.trim() || undefined,
      facturacion,
    })
    ui.toast(`Pedido n.º ${pedido.numeroPedido} confirmado. ¡Gracias por tu compra!`, 'ok', 6000)
    // El pedido descuenta stock: que el catálogo se revalide solo.
    catalogo.invalidar()
  } catch (error) {
    aviso.value = error?.esRed
      ? 'No se pudo conectar con el servidor. Intenta de nuevo.'
      : error?.message || 'No se pudo registrar el pedido.'
    ui.toast(aviso.value, 'error', 6000)
    // Fallo por stock: refrescar catálogo y ajustar el carrito a lo real.
    const porStock = /stock|unidades|inventario/i.test(error?.message || '')
    if (porStock) {
      await catalogo.invalidar()
      const { avisos } = carrito.sincronizarConCatalogo(catalogo.productos)
      avisos.slice(0, 3).forEach((a) => ui.toast(a, 'info', 6000))
    }
  }
}
</script>

<template>
  <section class="seccion">
    <h1>Finalizar compra</h1>
    <p
      class="aviso-demo"
      role="note"
    >
      Tienda de demostración académica: los pedidos y pagos son simulados y no se envía
      ningún producto. Evita ingresar datos personales sensibles reales.
    </p>

    <CheckoutExito
      v-if="checkout.pedido"
      :pedido="checkout.pedido"
    />

    <template v-else>
      <IndicadorPasos :paso="checkout.paso" />
      <AlertBanner
        v-if="aviso"
        tipo="error"
      >
        {{ aviso }}
      </AlertBanner>

      <div class="checkout-grid">
        <form
          novalidate
          @submit.prevent
        >
          <!-- Paso 1: dirección -->
          <fieldset v-if="checkout.paso === 1">
            <legend>1. Dirección de envío</legend>
            <p
              v-if="cargandoDirecciones"
              class="ayuda-password"
              role="status"
            >
              Cargando direcciones…
            </p>
            <AlertBanner
              v-if="direccionError"
              tipo="error"
            >
              {{ direccionError }}
            </AlertBanner>

            <div
              class="radios"
              role="radiogroup"
              aria-label="Elegir dirección de envío"
            >
              <div
                v-for="d in direcciones.lista"
                :key="d.id"
                class="radio-opcion"
              >
                <input
                  :id="`checkout-dir-${d.id}`"
                  v-model="form.direccionId"
                  type="radio"
                  name="checkout-direccion"
                  :value="d.id"
                >
                <label :for="`checkout-dir-${d.id}`">
                  <strong>{{ d.alias }}</strong>
                  <span class="ayuda-password">
                    {{ d.destinatario }} — {{ d.callePrincipal }} {{ d.numeracion }}, {{ d.ciudad }}
                    ({{ d.provincia }}) · Tel: {{ d.telefono }}
                    <template v-if="d.esPredeterminada"> · Predeterminada</template>
                  </span>
                </label>
              </div>
            </div>

            <button
              type="button"
              class="btn btn-mini"
              @click="mostrarNueva = !mostrarNueva"
            >
              {{ mostrarNueva ? 'Cancelar nueva dirección' : '+ Usar otra dirección' }}
            </button>

            <div
              v-if="mostrarNueva"
              class="caja-nueva-direccion"
            >
              <h2 class="subtitulo-modal">
                Nueva dirección de envío
              </h2>
              <AddressForm
                prefijo="chk"
                :guardando="guardandoDireccion"
                @guardar="guardarNuevaDireccion"
                @cancelar="mostrarNueva = false"
              />
            </div>

            <div class="acciones-modal">
              <button
                type="button"
                class="btn btn-dorado"
                @click="irAPaso2"
              >
                Continuar al pago
              </button>
            </div>
          </fieldset>

          <!-- Paso 2: pago y facturación -->
          <fieldset v-else-if="checkout.paso === 2">
            <legend>2. Método de pago</legend>
            <div
              class="radios"
              role="radiogroup"
              aria-label="Método de pago"
            >
              <div
                v-for="m in METODOS_PAGO"
                :key="m.id"
                class="radio-opcion"
              >
                <input
                  :id="`checkout-pago-${m.id}`"
                  v-model="form.metodoPago"
                  type="radio"
                  name="checkout-pago"
                  :value="m.id"
                >
                <label :for="`checkout-pago-${m.id}`">
                  <strong>{{ m.etiqueta }}</strong>
                  <span class="ayuda-password">{{ m.detalle }}</span>
                </label>
              </div>
            </div>

            <h2 class="subtitulo-modal">
              3. Datos de facturación
            </h2>
            <p
              v-if="requiereFacturacion"
              class="alerta"
              role="alert"
            >
              El total supera los $50: por ley en Ecuador se necesitan datos de facturación
              (cédula o RUC). La opción "Consumidor final" está bloqueada.
            </p>
            <div
              class="radios"
              role="radiogroup"
              aria-label="Tipo de identificación para facturar"
            >
              <div
                v-for="t in TIPOS_FACTURACION"
                :key="t.id"
                class="radio-opcion"
              >
                <input
                  :id="`checkout-fact-${t.id}`"
                  v-model="form.tipoIdentificacion"
                  type="radio"
                  name="checkout-facturacion"
                  :value="t.id"
                  :disabled="t.id === 'consumidor_final' && requiereFacturacion"
                  @change="alCambiarTipo"
                >
                <label :for="`checkout-fact-${t.id}`">
                  <strong>{{ t.etiqueta }}</strong>
                  <span class="ayuda-password">{{ t.detalle }}</span>
                </label>
              </div>
            </div>

            <div
              v-if="form.tipoIdentificacion === 'cedula' || form.tipoIdentificacion === 'ruc'"
              class="campo"
            >
              <label for="checkout-identificacion">
                {{ form.tipoIdentificacion === 'ruc' ? 'RUC (13 dígitos) *' : 'Cédula (10 dígitos) *' }}
              </label>
              <input
                id="checkout-identificacion"
                v-model="form.identificacion"
                type="text"
                inputmode="numeric"
                maxlength="13"
                :aria-invalid="Boolean(errores.identificacion)"
                aria-describedby="error-fact-identificacion"
              >
              <span
                id="error-fact-identificacion"
                class="error"
                role="alert"
              >
                {{ errores.identificacion }}
              </span>
            </div>

            <div
              v-if="form.tipoIdentificacion === 'ruc'"
              class="campo"
            >
              <label for="checkout-razon">Razón social *</label>
              <input
                id="checkout-razon"
                v-model="form.razonSocial"
                type="text"
                maxlength="120"
                :aria-invalid="Boolean(errores.razonSocial)"
                aria-describedby="error-fact-razon"
              >
              <span
                id="error-fact-razon"
                class="error"
                role="alert"
              >{{ errores.razonSocial }}</span>
            </div>

            <div class="campo">
              <label for="checkout-notas">Notas del pedido (opcional)</label>
              <textarea
                id="checkout-notas"
                v-model="form.notas"
                rows="3"
                maxlength="500"
              />
            </div>

            <div class="acciones-modal">
              <button
                type="button"
                class="btn btn-rojo"
                @click="checkout.irA(1)"
              >
                Volver
              </button>
              <button
                type="button"
                class="btn btn-dorado"
                @click="irAPaso3"
              >
                Revisar pedido
              </button>
            </div>
          </fieldset>

          <!-- Paso 3: confirmación -->
          <fieldset v-else-if="checkout.paso === 3">
            <legend>4. Confirmación</legend>
            <div class="ficha-pedido">
              <h2>Revisa tu pedido</h2>
              <dl>
                <dt>Dirección</dt>
                <dd>
                  {{ direccionElegida?.alias }}: {{ direccionElegida?.callePrincipal }}
                  {{ direccionElegida?.numeracion }}, {{ direccionElegida?.ciudad }}
                </dd>
                <dt>Método de pago</dt>
                <dd>{{ metodoElegido }}</dd>
                <dt>Facturación</dt>
                <dd>
                  {{ TIPOS_FACTURACION.find((t) => t.id === form.tipoIdentificacion)?.etiqueta }}
                  <template v-if="form.identificacion">
                    · {{ form.identificacion }}
                  </template>
                  <template v-if="form.razonSocial">
                    · {{ form.razonSocial }}
                  </template>
                </dd>
                <dt v-if="form.notas">
                  Notas
                </dt>
                <dd v-if="form.notas">
                  {{ form.notas }}
                </dd>
              </dl>
            </div>
            <p class="ayuda-password">
              Al confirmar, el servidor valida el stock y calcula subtotal, envío, IVA y total
              definitivos. El pago es simulado.
            </p>
            <div class="acciones-modal">
              <button
                type="button"
                class="btn btn-rojo"
                @click="checkout.irA(2)"
              >
                Volver
              </button>
              <button
                type="button"
                class="btn btn-dorado"
                :disabled="checkout.procesando"
                @click="confirmarPedido"
              >
                {{ checkout.procesando ? 'Procesando pedido…' : 'Confirmar pedido' }}
              </button>
            </div>
          </fieldset>
        </form>

        <ResumenPedido
          :items="carrito.items"
          :subtotal="totales.subtotal"
          :iva="ivaEstimado"
          :iva-porcentaje="config.iva"
          :envio="config.envio"
          :total="totalEstimado"
        />
      </div>
    </template>
  </section>
</template>
