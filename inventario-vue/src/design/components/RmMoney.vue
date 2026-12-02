<template>
  <span class="rm-money" :class="{ 'rm-money--neg': negativo }" :aria-label="texto">
    <span class="rm-money__ghost" aria-hidden="true">{{ texto }}</span>
    <span class="rm-money__vivo" aria-hidden="true">
      <span v-if="partes.pre" class="rm-money__sym">{{ partes.pre }}</span>
      <span class="rm-money__int">{{ partes.ent }}</span><span v-if="partes.dec" class="rm-money__dec">{{ partes.dec }}</span>
      <span v-if="partes.suf" class="rm-money__sfx">{{ partes.suf }}</span>
    </span>
  </span>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { parseCifra, formatear } from '../directives/count.js'

/**
 * Importe destacado con jerarquía tipográfica: símbolo 75 % · entero 100 % · decimales 70 %,
 * todo en Inter tabular y sobre la misma línea base. Reserva el ancho del valor final
 * (texto fantasma invisible) para que el contador no mueva el diseño al cambiar de dígitos.
 * Solo para KPI y totales destacados; en tablas el importe se muestra completo y uniforme.
 *
 * `texto` es el importe YA formateado por la app (no se cambia ni el formato ni el valor).
 */
const props = defineProps({ texto: { type: [String, Number], required: true }, animar: { type: Boolean, default: true } })

const mostrado = ref(String(props.texto))
let raf = 0
let actual = null
const reducir = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }
const premium = () => typeof document !== 'undefined' && document.documentElement.classList.contains('rm-premium')

const negativo = computed(() => /^[\s]*[-−(]/.test(String(props.texto)))

const partes = computed(() => {
  const s = mostrado.value
  const p = parseCifra(s)
  if (!p) return { pre: '', ent: s, dec: '', suf: '' }
  const num = s.slice(p.pre.length, s.length - p.suf.length)
  let ent = num, dec = ''
  if (p.decimales > 0 && p.dec) {
    const i = num.lastIndexOf(p.dec)
    if (i >= 0) { ent = num.slice(0, i); dec = num.slice(i) }
  }
  const pre = p.pre.trim() ? p.pre.replace(/\s+$/, '') : ''
  const neg = /[-−]/.test(p.pre) && !/[$€£]/.test(pre)
  return { pre: neg ? '−' + pre.replace(/[-−]/g, '') : pre, ent, dec, suf: p.suf.trim() }
})

function animarHasta(texto) {
  cancelAnimationFrame(raf)
  const destino = parseCifra(texto)
  if (!destino || !props.animar || reducir.matches || !premium()) { mostrado.value = texto; actual = destino ? destino.valor : null; return }
  const desde = actual ?? 0
  if (desde === destino.valor) { mostrado.value = texto; return }
  const dur = 1000, t0 = performance.now()
  const paso = (ahora) => {
    const t = Math.min(1, (ahora - t0) / dur)
    const v = desde + (destino.valor - desde) * (1 - Math.pow(1 - t, 4))
    actual = v
    mostrado.value = t < 1 ? formatear(v, destino) : texto
    if (t < 1) raf = requestAnimationFrame(paso)
  }
  raf = requestAnimationFrame(paso)
}

onMounted(() => animarHasta(String(props.texto)))
watch(() => props.texto, (n) => animarHasta(String(n)))
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>
