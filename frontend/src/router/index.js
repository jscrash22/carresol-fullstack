import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'

// Rutas del frontend Vue. El panel admin se añade en fases posteriores como
// rutas hijas con carga perezosa.
const rutas = [
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '',
        name: 'inicio',
        component: () => import('@/views/InicioView.vue'),
        meta: { titulo: 'Inicio' },
      },
      {
        path: 'catalogo',
        name: 'catalogo',
        component: () => import('@/views/CatalogoView.vue'),
        meta: { titulo: 'Catálogo' },
      },
      {
        path: 'no-autorizado',
        name: 'no-autorizado',
        component: () => import('@/views/NoAutorizadoView.vue'),
        meta: { titulo: 'No autorizado' },
      },
      {
        path: ':pathMatch(.*)*',
        name: 'no-encontrado',
        component: () => import('@/views/NoEncontradoView.vue'),
        meta: { titulo: 'Página no encontrada' },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: rutas,
  scrollBehavior: () => ({ top: 0 }),
})

// Título del documento por ruta (accesibilidad y SEO).
router.afterEach((to) => {
  const base = 'Carresol | Joyería de lujo'
  document.title = to.meta?.titulo ? `${to.meta.titulo} | Carresol` : base
})

export default router
