<script setup>
// Productos del panel admin: CRUD completo (listar, crear, editar, eliminar).
// Es el CRUD estrella de la defensa: incluye variantes e imágenes.
import { onMounted, ref } from 'vue'
import DataTable from '@/components/admin/DataTable.vue'
import MiniaturaProducto from '@/components/admin/MiniaturaProducto.vue'
import ProductForm from '@/components/admin/ProductForm.vue'
import BaseModal from '@/components/base/BaseModal.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import { useAsync } from '@/composables/useAsync'
import { useConfirm } from '@/composables/useConfirm'
import * as adminApi from '@/services/admin.service'
import { useCatalogoStore } from '@/stores/catalogo'
import { useUiStore } from '@/stores/ui'
import { formatearPrecio } from '@/utils/formato'

const ui = useUiStore()
const catalogo = useCatalogoStore()
const { confirmar } = useConfirm()

const { datos, cargando, error, ejecutar: cargar } = useAsync(async () => {
  const [productos, categorias, materiales] = await Promise.all([
    adminApi.listarProductos(),
    adminApi.listarCategorias(),
    adminApi.listarMateriales(),
  ])
  return { productos, categorias, materiales }
})

const modalAbierto = ref(false)
const editando = ref(null)
const guardando = ref(false)

onMounted(cargar)

function nuevo() {
  editando.value = null
  modalAbierto.value = true
}

function editar(producto) {
  editando.value = producto
  modalAbierto.value = true
}

async function guardar(datosProducto) {
  guardando.value = true
  try {
    if (editando.value) await adminApi.actualizarProducto(editando.value.id, datosProducto)
    else await adminApi.crearProducto(datosProducto)
    ui.toast(editando.value ? 'Producto actualizado.' : 'Producto creado.', 'ok')
    modalAbierto.value = false
    await cargar()
    catalogo.invalidar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  } finally {
    guardando.value = false
  }
}

async function eliminar(producto) {
  const ok = await confirmar({
    titulo: 'Eliminar producto',
    mensaje: `¿Eliminar "${producto.nombre}"? Si tiene ventas solo se desactiva (borrado lógico).`,
    textoOk: 'Eliminar',
    peligro: true,
  })
  if (!ok) return
  try {
    await adminApi.eliminarProducto(producto.id)
    ui.toast('Producto eliminado.', 'ok')
    await cargar()
    catalogo.invalidar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  }
}
</script>

<template>
  <div>
    <LoadingSpinner
      v-if="cargando"
      texto="Cargando productos…"
    />
    <ErrorState
      v-else-if="error"
      :mensaje="error.esRed ? 'No se pudo conectar con el servidor.' : error.message"
      @reintentar="cargar"
    />
    <template v-else-if="datos">
      <div class="cabecera-tabla">
        <h2>Productos ({{ datos.productos.length }})</h2>
        <button
          type="button"
          class="btn btn-dorado"
          aria-label="Crear un producto nuevo"
          @click="nuevo"
        >
          + Nuevo producto
        </button>
      </div>
      <p
        v-if="!datos.productos.length"
        class="mensaje-vacio"
      >
        No hay productos.
      </p>
      <DataTable
        v-else
        :columnas="['Imagen', 'ID', 'Nombre', 'Categoría', 'Precio base', 'Stock total', 'Variantes', 'Estado', 'Acciones']"
      >
        <tr
          v-for="p in datos.productos"
          :key="p.id"
        >
          <td><MiniaturaProducto :producto="p" /></td>
          <td>{{ p.id }}</td>
          <td>{{ p.nombre }}</td>
          <td>{{ p.categoriaNombre ?? p.categoria }}</td>
          <td>{{ formatearPrecio(p.precioBase ?? p.precio) }}</td>
          <td>{{ p.stock }}</td>
          <td>{{ (p.variantes ?? []).length }}</td>
          <td>
            <StatusBadge
              :valor="p.activo ? 'activo' : 'inactivo'"
              :texto="p.activo ? 'Activo' : 'Inactivo'"
            />
          </td>
          <td class="acciones-celda">
            <button
              type="button"
              class="btn btn-mini"
              :aria-label="`Editar ${p.nombre}`"
              @click="editar(p)"
            >
              Editar
            </button>
            <button
              type="button"
              class="btn btn-mini btn-rojo"
              :aria-label="`Eliminar ${p.nombre}`"
              @click="eliminar(p)"
            >
              Eliminar
            </button>
          </td>
        </tr>
      </DataTable>
    </template>

    <BaseModal
      :abierto="modalAbierto"
      :etiqueta="editando ? `Editar ${editando.nombre}` : 'Nuevo producto'"
      variante="ancho"
      @cerrar="modalAbierto = false"
    >
      <h2>{{ editando ? `Editar "${editando.nombre}"` : 'Nuevo producto' }}</h2>
      <ProductForm
        v-if="datos"
        :producto="editando"
        :categorias="datos.categorias"
        :materiales="datos.materiales"
        :guardando="guardando"
        @guardar="guardar"
        @cancelar="modalAbierto = false"
      />
    </BaseModal>
  </div>
</template>
