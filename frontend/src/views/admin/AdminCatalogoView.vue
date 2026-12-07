<script setup>
// Categorías y materiales del catálogo: listar y crear/editar (activar/inactivar).
import { onMounted, reactive, ref } from 'vue'
import DataTable from '@/components/admin/DataTable.vue'
import BaseModal from '@/components/base/BaseModal.vue'
import ErrorState from '@/components/base/ErrorState.vue'
import LoadingSpinner from '@/components/base/LoadingSpinner.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import { useAsync } from '@/composables/useAsync'
import * as adminApi from '@/services/admin.service'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
const { datos, cargando, error, ejecutar: cargar } = useAsync(async () => {
  const [categorias, materiales] = await Promise.all([adminApi.listarCategorias(), adminApi.listarMateriales()])
  return { categorias, materiales }
})

const modal = ref(null) // 'categoria' | 'material' | null
const editando = ref(null)
const guardando = ref(false)
const errores = reactive({})
const formCategoria = reactive({ nombre: '', slug: '', descripcion: '', orden: 99, activa: true })
const formMaterial = reactive({ nombre: '', categoriaId: '', activo: true })

onMounted(cargar)

function nuevaCategoria() {
  editando.value = null
  Object.assign(formCategoria, { nombre: '', slug: '', descripcion: '', orden: 99, activa: true })
  modal.value = 'categoria'
}
function editarCategoria(c) {
  editando.value = c
  Object.assign(formCategoria, {
    nombre: c.nombre,
    slug: c.slug ?? '',
    descripcion: c.descripcion ?? '',
    orden: c.orden ?? 99,
    activa: c.activa,
  })
  modal.value = 'categoria'
}
function nuevoMaterial() {
  editando.value = null
  Object.assign(formMaterial, { nombre: '', categoriaId: String(datos.value?.categorias?.[0]?.id ?? ''), activo: true })
  modal.value = 'material'
}
function editarMaterial(m) {
  editando.value = m
  Object.assign(formMaterial, { nombre: m.nombre, categoriaId: String(m.categoriaId), activo: m.activo })
  modal.value = 'material'
}

async function guardarCategoria() {
  errores.nombre = formCategoria.nombre.trim().length >= 3 ? '' : 'El nombre admite entre 3 y 60 caracteres.'
  if (errores.nombre) return
  guardando.value = true
  try {
    const payload = {
      nombre: formCategoria.nombre.trim(),
      slug: formCategoria.slug.trim() || undefined,
      descripcion: formCategoria.descripcion.trim() || undefined,
      orden: Number(formCategoria.orden) || 99,
      activa: formCategoria.activa,
    }
    if (editando.value) await adminApi.actualizarCategoria(editando.value.id, payload)
    else await adminApi.crearCategoria(payload)
    ui.toast(editando.value ? 'Categoría actualizada.' : 'Categoría creada.', 'ok')
    modal.value = null
    await cargar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  } finally {
    guardando.value = false
  }
}

async function guardarMaterial() {
  errores.nombre = formMaterial.nombre.trim().length >= 3 ? '' : 'El nombre admite entre 3 y 60 caracteres.'
  errores.categoriaId = formMaterial.categoriaId ? '' : 'Elige una categoría.'
  if (errores.nombre || errores.categoriaId) return
  guardando.value = true
  try {
    const payload = {
      nombre: formMaterial.nombre.trim(),
      categoriaId: Number(formMaterial.categoriaId),
      activo: formMaterial.activo,
    }
    if (editando.value) await adminApi.actualizarMaterial(editando.value.id, payload)
    else await adminApi.crearMaterial(payload)
    ui.toast(editando.value ? 'Material actualizado.' : 'Material creado.', 'ok')
    modal.value = null
    await cargar()
  } catch (e) {
    ui.toast(e.esRed ? 'No se pudo conectar con el servidor.' : e.message, 'error')
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <div>
    <LoadingSpinner
      v-if="cargando"
      texto="Cargando categorías y materiales…"
    />
    <ErrorState
      v-else-if="error"
      :mensaje="error.esRed ? 'No se pudo conectar con el servidor.' : error.message"
      @reintentar="cargar"
    />
    <template v-else-if="datos">
      <div class="cabecera-tabla">
        <h2>Categorías ({{ datos.categorias.length }})</h2>
        <button
          type="button"
          class="btn btn-dorado"
          @click="nuevaCategoria"
        >
          + Nueva categoría
        </button>
      </div>
      <DataTable
        :columnas="['ID', 'Nombre', 'Slug', 'Orden', 'Productos', 'Estado', 'Acciones']"
        caption="Categorías del catálogo"
      >
        <tr
          v-for="c in datos.categorias"
          :key="c.id"
        >
          <td>{{ c.id }}</td>
          <td>{{ c.nombre }}</td>
          <td>{{ c.slug }}</td>
          <td>{{ c.orden ?? '—' }}</td>
          <td>{{ c.totalProductos ?? 0 }}</td>
          <td>
            <StatusBadge
              :valor="c.activa ? 'activo' : 'inactivo'"
              :texto="c.activa ? 'Activa' : 'Inactiva'"
            />
          </td>
          <td>
            <button
              type="button"
              class="btn btn-mini"
              :aria-label="`Editar la categoría ${c.nombre}`"
              @click="editarCategoria(c)"
            >
              Editar
            </button>
          </td>
        </tr>
      </DataTable>

      <div class="cabecera-tabla">
        <h2>Materiales ({{ datos.materiales.length }})</h2>
        <button
          type="button"
          class="btn btn-dorado"
          @click="nuevoMaterial"
        >
          + Nuevo material
        </button>
      </div>
      <p class="ayuda-password">
        Los materiales definen las variantes de cada producto.
      </p>
      <DataTable
        :columnas="['ID', 'Nombre', 'Categoría', 'Estado', 'Acciones']"
        caption="Materiales del catálogo"
      >
        <tr
          v-for="m in datos.materiales"
          :key="m.id"
        >
          <td>{{ m.id }}</td>
          <td>{{ m.nombre }}</td>
          <td>{{ m.categoria ?? m.categoriaId }}</td>
          <td>
            <StatusBadge
              :valor="m.activo ? 'activo' : 'inactivo'"
              :texto="m.activo ? 'Activo' : 'Inactivo'"
            />
          </td>
          <td>
            <button
              type="button"
              class="btn btn-mini"
              :aria-label="`Editar el material ${m.nombre}`"
              @click="editarMaterial(m)"
            >
              Editar
            </button>
          </td>
        </tr>
      </DataTable>
    </template>

    <BaseModal
      :abierto="modal === 'categoria'"
      :etiqueta="editando ? `Editar ${editando.nombre}` : 'Nueva categoría'"
      @cerrar="modal = null"
    >
      <h2>{{ editando ? `Editar "${editando.nombre}"` : 'Nueva categoría' }}</h2>
      <form
        novalidate
        @submit.prevent="guardarCategoria"
      >
        <div class="campo">
          <label for="cat-nombre">Nombre *</label>
          <input
            id="cat-nombre"
            v-model="formCategoria.nombre"
            maxlength="60"
            :aria-invalid="Boolean(errores.nombre)"
          >
          <span
            class="error"
            role="alert"
          >{{ errores.nombre }}</span>
        </div>
        <div class="campo">
          <label for="cat-slug">Slug (opcional)</label>
          <input
            id="cat-slug"
            v-model="formCategoria.slug"
            maxlength="60"
            placeholder="se genera desde el nombre"
          >
        </div>
        <div class="campo">
          <label for="cat-desc">Descripción</label>
          <textarea
            id="cat-desc"
            v-model="formCategoria.descripcion"
            rows="2"
            maxlength="300"
          />
        </div>
        <div class="campo">
          <label for="cat-orden">Orden de aparición</label>
          <input
            id="cat-orden"
            v-model.number="formCategoria.orden"
            type="number"
            min="1"
            max="999"
          >
        </div>
        <div class="campo campo-check">
          <input
            id="cat-activa"
            v-model="formCategoria.activa"
            type="checkbox"
          >
          <label for="cat-activa">Categoría activa</label>
        </div>
        <div class="acciones-modal">
          <button
            type="button"
            class="btn btn-rojo"
            @click="modal = null"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="btn btn-dorado"
            :disabled="guardando"
            data-foco
          >
            {{ guardando ? 'Guardando…' : 'Guardar' }}
          </button>
        </div>
      </form>
    </BaseModal>

    <BaseModal
      :abierto="modal === 'material'"
      :etiqueta="editando ? `Editar ${editando.nombre}` : 'Nuevo material'"
      @cerrar="modal = null"
    >
      <h2>{{ editando ? `Editar "${editando.nombre}"` : 'Nuevo material' }}</h2>
      <form
        novalidate
        @submit.prevent="guardarMaterial"
      >
        <div class="campo">
          <label for="mat-nombre">Nombre *</label>
          <input
            id="mat-nombre"
            v-model="formMaterial.nombre"
            maxlength="60"
            placeholder="Ej: Oro 18k"
            :aria-invalid="Boolean(errores.nombre)"
          >
          <span
            class="error"
            role="alert"
          >{{ errores.nombre }}</span>
        </div>
        <div class="campo">
          <label for="mat-categoria">Categoría *</label>
          <select
            id="mat-categoria"
            v-model="formMaterial.categoriaId"
            :aria-invalid="Boolean(errores.categoriaId)"
          >
            <option value="">
              — Elige —
            </option>
            <option
              v-for="c in datos?.categorias ?? []"
              :key="c.id"
              :value="String(c.id)"
            >
              {{ c.nombre }}
            </option>
          </select>
          <span
            class="error"
            role="alert"
          >{{ errores.categoriaId }}</span>
        </div>
        <div class="campo campo-check">
          <input
            id="mat-activo"
            v-model="formMaterial.activo"
            type="checkbox"
          >
          <label for="mat-activo">Material activo</label>
        </div>
        <div class="acciones-modal">
          <button
            type="button"
            class="btn btn-rojo"
            @click="modal = null"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="btn btn-dorado"
            :disabled="guardando"
            data-foco
          >
            {{ guardando ? 'Guardando…' : 'Guardar' }}
          </button>
        </div>
      </form>
    </BaseModal>
  </div>
</template>
