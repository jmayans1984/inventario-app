<template>
  <div class="rml" :class="{ 'rml--compacto': compacto }" role="img" aria-label="RestManager Pro" @click="repetir">
    <img v-if="compacto" class="rml-img" :src="insignia" alt="" draggable="false" />
    <img v-else class="rml-img" :src="fuente" alt="" draggable="false" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useTheme } from 'vuetify'
import animClaro from '../assets/logo-animado-claro.webp'
import animOscuro from '../assets/logo-animado-oscuro.webp'
import fijoClaro from '../assets/logo-claro.png'
import fijoOscuro from '../assets/logo-oscuro.png'
import insignia from '../assets/insignia.png'

defineProps({ compacto: { type: Boolean, default: false } })

const theme = useTheme()
const oscuro = computed(() => !!theme.global.current.value.dark)
const reducido = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const rep = ref(0)

// La animación entra una sola vez; al hacer clic se repite (el parámetro fuerza la recarga del WebP).
const fuente = computed(() => {
  if (reducido) return oscuro.value ? fijoOscuro : fijoClaro
  const base = oscuro.value ? animOscuro : animClaro
  return rep.value ? `${base}?r=${rep.value}` : base
})
function repetir() { if (!reducido) rep.value++ }
</script>

<style>
.rml { display: block; cursor: pointer; line-height: 0; user-select: none; -webkit-user-select: none; }
.rml-img { display: block; width: 100%; height: auto; pointer-events: none; }
.rml--compacto { width: 40px; }
</style>
