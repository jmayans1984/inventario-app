<template>
  <div class="rml" :class="{ 'rml--compacto': compacto }" role="img" aria-label="RestManager Pro" @click="repetir">
    <img v-if="compacto" class="rml-img" :src="brillando ? insigniaAnim : insignia" alt="" draggable="false" />
    <img v-else class="rml-img" :src="fuente" alt="" draggable="false" />
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useTheme } from 'vuetify'
import animClaro from '../assets/logo-animado-claro.webp'
import animOscuro from '../assets/logo-animado-oscuro.webp'
import fijoClaro from '../assets/logo-claro.png'
import fijoOscuro from '../assets/logo-oscuro.png'
import insigniaClaroImg from '../assets/insignia.png'
import insigniaOscuroImg from '../assets/insignia-oscuro.png'
import insigniaAnimadaClaro from '../assets/insignia-animada.webp'
import insigniaAnimadaOscuro from '../assets/insignia-animada-oscuro.webp'

const props = defineProps({ compacto: { type: Boolean, default: false } })

const theme = useTheme()
const oscuro = computed(() => !!theme.current.value.dark)
const reducido = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const rep = ref(0)

// La animación entra una sola vez; al hacer clic se repite (el parámetro fuerza la recarga del WebP).
const fuente = computed(() => {
  if (reducido) return oscuro.value ? fijoOscuro : fijoClaro
  const base = oscuro.value ? animOscuro : animClaro
  return rep.value ? `${base}?r=${rep.value}` : base
})
function repetir() { if (!reducido) { rep.value++; if (props.compacto) brillar() } }

// Menú recogido: cada 12 s la insignia se balancea y le pasa un destello (dura ~2 s)
const INTERVALO_MS = 12000
const DURACION_MS = 2200
const brillando = ref(false)
const insignia = computed(() => oscuro.value ? insigniaOscuroImg : insigniaClaroImg)
const insigniaAnim = computed(() => `${oscuro.value ? insigniaAnimadaOscuro : insigniaAnimadaClaro}?r=${rep.value}`)
let timerCiclo = null, timerFin = null
function brillar() {
  if (reducido) return
  rep.value++
  brillando.value = true
  clearTimeout(timerFin)
  timerFin = setTimeout(() => { brillando.value = false }, DURACION_MS)
}
onMounted(() => { if (props.compacto && !reducido) timerCiclo = setInterval(brillar, INTERVALO_MS) })
onUnmounted(() => { clearInterval(timerCiclo); clearTimeout(timerFin) })
</script>

<style>
.rml { display: block; cursor: pointer; line-height: 0; user-select: none; -webkit-user-select: none; }
.rml-img { display: block; width: 100%; height: auto; pointer-events: none; }
.rml--compacto { width: 40px; }
</style>
