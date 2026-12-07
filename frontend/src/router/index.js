import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import MainLayout from '@/layouts/MainLayout.vue'

// Mapa de rutas del RDA 3. Las vistas se cargan de forma perezosa (code splitting).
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
        path: 'producto/:id',
        name: 'producto-detalle',
        component: () => import('@/views/ProductoDetalleView.vue'),
        meta: { titulo: 'Producto' },
      },
      {
        path: 'contacto',
        name: 'contacto',
        component: () => import('@/views/ContactoView.vue'),
        meta: { titulo: 'Contacto' },
      },
      {
        path: 'login',
        name: 'login',
        component: () => import('@/views/auth/LoginView.vue'),
        meta: { titulo: 'Iniciar sesión', guestOnly: true },
      },
      {
        path: 'registro',
        name: 'registro',
        component: () => import('@/views/auth/RegistroView.vue'),
        meta: { titulo: 'Crear cuenta', guestOnly: true },
      },
      {
        path: 'recuperar',
        name: 'recuperar',
        component: () => import('@/views/auth/RecuperarView.vue'),
        meta: { titulo: 'Recuperar contraseña', guestOnly: true },
      },
      {
        path: 'restablecer',
        name: 'restablecer',
        component: () => import('@/views/auth/RestablecerView.vue'),
        meta: { titulo: 'Restablecer contraseña', guestOnly: true },
      },
      {
        path: 'checkout',
        name: 'checkout',
        component: () => import('@/views/CheckoutView.vue'),
        meta: { titulo: 'Finalizar compra', requiresAuth: true },
      },
      {
        path: 'cuenta',
        name: 'cuenta',
        component: () => import('@/views/cuenta/CuentaView.vue'),
        meta: { titulo: 'Mi cuenta', requiresAuth: true },
      },
      {
        path: 'admin',
        component: () => import('@/layouts/AdminLayout.vue'),
        meta: { requiresAuth: true, roles: ['admin'] },
        children: [
          { path: '', redirect: { name: 'admin-resumen' } },
          {
            path: 'resumen',
            name: 'admin-resumen',
            component: () => import('@/views/admin/AdminResumenView.vue'),
            meta: { titulo: 'Administración · Resumen', roles: ['admin'] },
          },
          {
            path: 'productos',
            name: 'admin-productos',
            component: () => import('@/views/admin/AdminProductosView.vue'),
            meta: { titulo: 'Administración · Productos', roles: ['admin'] },
          },
          {
            path: 'catalogo',
            name: 'admin-catalogo',
            component: () => import('@/views/admin/AdminCatalogoView.vue'),
            meta: { titulo: 'Administración · Catálogo', roles: ['admin'] },
          },
          {
            path: 'pedidos',
            name: 'admin-pedidos',
            component: () => import('@/views/admin/AdminPedidosView.vue'),
            meta: { titulo: 'Administración · Pedidos', roles: ['admin'] },
          },
          {
            path: 'usuarios',
            name: 'admin-usuarios',
            component: () => import('@/views/admin/AdminUsuariosView.vue'),
            meta: { titulo: 'Administración · Usuarios', roles: ['admin'] },
          },
          {
            path: 'proveedores',
            name: 'admin-proveedores',
            component: () => import('@/views/admin/AdminProveedoresView.vue'),
            meta: { titulo: 'Administración · Proveedores', roles: ['admin'] },
          },
          {
            path: 'compras',
            name: 'admin-compras',
            component: () => import('@/views/admin/AdminComprasView.vue'),
            meta: { titulo: 'Administración · Compras', roles: ['admin'] },
          },
          {
            path: 'inventario',
            name: 'admin-inventario',
            component: () => import('@/views/admin/AdminInventarioView.vue'),
            meta: { titulo: 'Administración · Inventario', roles: ['admin'] },
          },
          {
            path: 'mensajes',
            name: 'admin-mensajes',
            component: () => import('@/views/admin/AdminMensajesView.vue'),
            meta: { titulo: 'Administración · Mensajes', roles: ['admin'] },
          },
          {
            path: 'parametros',
            name: 'admin-parametros',
            component: () => import('@/views/admin/AdminParametrosView.vue'),
            meta: { titulo: 'Administración · Parámetros', roles: ['admin'] },
          },
          {
            path: 'auditoria',
            name: 'admin-auditoria',
            component: () => import('@/views/admin/AdminAuditoriaView.vue'),
            meta: { titulo: 'Administración · Auditoría', roles: ['admin'] },
          },
          { path: ':pathMatch(.*)*', redirect: { name: 'admin-resumen' } },
        ],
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
  // Alias heredado del Reto 1: #/pedidos ahora vive en Mi cuenta.
  { path: '/pedidos', redirect: '/cuenta' },
]

// Guards: comodidad de UX, NO seguridad. El backend autoriza cada petición.
export function instalarGuards(router) {
  router.beforeEach((to) => {
    const auth = useAuthStore()
    const ui = useUiStore()

    if (auth.tokenExpirado) {
      auth.cerrarSesion()
      ui.toast('Tu sesión había vencido. Inicia sesión de nuevo.', 'info', 6000)
    }
    if (to.meta.guestOnly && auth.estaAutenticado) return { name: 'inicio' }
    if (to.meta.requiresAuth && !auth.estaAutenticado) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
    if (to.meta.roles && !to.meta.roles.includes(auth.usuario?.role)) {
      return { name: 'no-autorizado' }
    }
    return true
  })

  router.afterEach((to) => {
    document.title = to.meta?.titulo ? `${to.meta.titulo} | Carresol` : 'Carresol | Joyería de lujo'
    // Accesibilidad: al cambiar de ruta el foco va al h1 de la vista nueva.
    requestAnimationFrame(() => {
      const titulo = document.querySelector('main h1')
      if (titulo) {
        titulo.setAttribute('tabindex', '-1')
        titulo.focus({ preventScroll: false })
      } else {
        document.getElementById('contenido')?.focus()
      }
    })
  })
}

export function crearRouter(history = createWebHistory(import.meta.env.BASE_URL)) {
  const router = createRouter({
    history,
    routes: rutas,
    scrollBehavior: () => ({ top: 0 }),
  })
  instalarGuards(router)
  return router
}

export default crearRouter()
