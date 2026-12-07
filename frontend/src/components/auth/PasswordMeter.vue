<script setup>
// Medidor de contraseña: requisitos visibles y barra de fuerza (0-4).
import { computed } from 'vue'
import { REGLAS_PASSWORD } from '@/utils/validadores'

const props = defineProps({
  valor: { type: String, default: '' },
})
const reglas = computed(() => REGLAS_PASSWORD.map((regla) => ({ ...regla, ok: regla.test(props.valor) })))
const fuerza = computed(() => reglas.value.filter((r) => r.ok).length)
</script>

<template>
  <div class="medidor-password">
    <p
      id="ayuda-password"
      class="ayuda-password"
    >
      Requisitos:
      <template
        v-for="(regla, i) in reglas"
        :key="regla.id"
      >
        {{ regla.ok ? '✓' : '•' }} {{ regla.texto }}<template v-if="i < reglas.length - 1">
          ·
        </template>
      </template>
    </p>
    <div
      class="medidor"
      :aria-label="`Fuerza de la contraseña: ${fuerza} de 4`"
      role="img"
    >
      <span
        v-for="n in 4"
        :key="n"
        class="medidor__barra"
        :class="{ llena: n <= fuerza }"
      />
    </div>
  </div>
</template>
