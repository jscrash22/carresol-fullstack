import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'bootstrap/dist/css/bootstrap.min.css'
import '@/assets/styles/theme.css'
import App from './App.vue'
import router from './router'
import { arrancarApp } from './arranque'
import { instalarCapturaGlobal } from '@/services/logger'
import { EVENTO_SERVIDOR_DESPERTANDO } from '@/services/http'
import { useUiStore } from '@/stores/ui'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// Errores de Vue y del navegador al logger (que los envía al backend).
instalarCapturaGlobal(app)

// Aviso accesible de "servidor despertando" (Render free duerme la API).
const ui = useUiStore(pinia)
window.addEventListener(EVENTO_SERVIDOR_DESPERTANDO, (evento) => {
  ui.mostrarDespertar(evento.detail?.texto ?? 'El servidor está despertando…')
})

app.mount('#app')

// Restaura carrito/favoritos/catálogo y revalida la sesión contra la API.
arrancarApp(pinia).catch((error) => {
  console.error('No se pudo arrancar la aplicación', error)
})
