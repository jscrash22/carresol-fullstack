<script setup>
// Layout del panel de administración: navegación por pestañas como rutas hijas.
import { RouterLink, RouterView } from 'vue-router'

const pestanas = [
  { id: 'resumen', etiqueta: 'Resumen' },
  { id: 'productos', etiqueta: 'Productos' },
  { id: 'catalogo', etiqueta: 'Categorías y materiales' },
  { id: 'pedidos', etiqueta: 'Pedidos' },
  { id: 'usuarios', etiqueta: 'Usuarios' },
  { id: 'proveedores', etiqueta: 'Proveedores' },
  { id: 'compras', etiqueta: 'Compras' },
  { id: 'inventario', etiqueta: 'Inventario' },
  { id: 'mensajes', etiqueta: 'Mensajes' },
  { id: 'parametros', etiqueta: 'Parámetros' },
  { id: 'auditoria', etiqueta: 'Auditoría' },
]
</script>

<template>
  <section class="seccion">
    <h1>Panel de administración</h1>
    <p class="ayuda-password">
      Resumen del negocio y gestión completa: productos, catálogo, pedidos, usuarios,
      proveedores, compras, inventario, mensajes, parámetros y auditoría.
    </p>
    <nav
      class="filtros"
      aria-label="Secciones de administración"
    >
      <RouterLink
        v-for="p in pestanas"
        :key="p.id"
        :to="{ name: `admin-${p.id}` }"
        class="filtro"
        active-class="activo"
      >
        {{ p.etiqueta }}
      </RouterLink>
    </nav>
    <RouterView />
  </section>
</template>
