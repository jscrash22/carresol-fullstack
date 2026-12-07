<script setup>
// Tabla de datos accesible con caption y th[scope]. Las filas se pasan por slot
// para que cada vista decida cómo pinta sus celdas.
defineProps({
  columnas: { type: Array, required: true },
  caption: { type: String, default: '' },
})
</script>

<template>
  <div class="tabla-scroll">
    <table class="tabla-admin">
      <caption v-if="caption">
        {{ caption }}
      </caption>
      <thead>
        <tr>
          <th
            v-for="columna in columnas"
            :key="columna"
            scope="col"
          >
            {{ columna }}
          </th>
        </tr>
      </thead>
      <tbody>
        <slot />
      </tbody>
    </table>
  </div>
</template>
