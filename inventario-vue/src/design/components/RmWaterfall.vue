<template>
  <div class="rm-wf" role="img" :aria-label="resumen">
    <div class="rm-wf__plano">
      <div class="rm-wf__cero" :style="{ top: pos(0) + '%' }" />
      <div
        v-for="(b, i) in barras"
        :key="b.label"
        class="rm-wf__col"
        :style="{ '--i': i }"
      >
        <div
          class="rm-wf__barra"
          :class="`rm-wf__barra--${b.tipo}`"
          :style="{
            top: pos(b.alto) + '%',
            height: Math.max(0.6, pos(b.bajo) - pos(b.alto)) + '%',
            transformOrigin: b.origen,
          }"
        />
        <span
          class="rm-wf__valor"
          :class="{ 'rm-wf__valor--abajo': b.valorAbajo || b.tipo === 'resta', 'rm-wf__valor--resta': b.tipo === 'resta' }"
          :style="{ top: pos(b.valorAbajo || b.tipo === 'resta' ? b.bajo : b.alto) + '%' }"
        ><span v-rm-count>{{ b.tipo === 'resta' ? '− ' + format(-b.mostrar) : format(b.mostrar) }}</span></span>
        <div v-if="i < barras.length - 1" class="rm-wf__conector" :style="{ top: pos(b.fin) + '%' }" />
      </div>
    </div>
    <div class="rm-wf__ejes">
      <span v-for="b in barras" :key="b.label" class="rm-wf__label" :title="b.label">{{ b.label }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

/**
 * Gráfico de cascada: de un total inicial a un resultado, restando o sumando
 * conceptos. pasos: [{ label, value, tipo: 'total' | 'resta' | 'suma' | 'resultado' }]
 * ('resta' y 'suma' reciben el monto en positivo).
 */
const props = defineProps({
  pasos: { type: Array, required: true },
  format: { type: Function, default: (v) => String(v) },
})

const barras = computed(() => {
  let acum = 0
  return props.pasos.map((p) => {
    const v = Number(p.value) || 0
    let ini, fin, mostrar
    if (p.tipo === 'total' || p.tipo === 'resultado') { ini = 0; fin = v; acum = v; mostrar = v }
    else if (p.tipo === 'resta') { ini = acum; fin = acum - v; acum = fin; mostrar = -v }
    else { ini = acum; fin = acum + v; acum = fin; mostrar = v }
    const alto = Math.max(ini, fin)
    const bajo = Math.min(ini, fin)
    const tipo = p.tipo === 'resultado' ? (fin >= 0 ? 'positivo' : 'negativo') : p.tipo
    // Crece desde donde "empieza" el movimiento: los totales desde cero, las restas desde arriba.
    const origen = p.tipo === 'resta' ? 'center top' : (fin >= ini ? 'center bottom' : 'center top')
    return { label: p.label, ini, fin, alto, bajo, tipo, mostrar, origen, valorAbajo: fin < ini && p.tipo !== 'resta' }
  })
})

const dominio = computed(() => {
  const vals = barras.value.flatMap((b) => [b.alto, b.bajo, 0])
  const max = Math.max(...vals)
  const min = Math.min(...vals)
  const rango = max - min || 1
  return { max: max + rango * 0.12, min: min - (min < 0 ? rango * 0.12 : 0) }
})

function pos(v) {
  const { max, min } = dominio.value
  return ((max - v) / (max - min || 1)) * 100
}

const resumen = computed(() => barras.value.map((b) => `${b.label}: ${props.format(b.mostrar)}`).join(', '))
</script>

<style scoped>
.rm-wf { --alto: 210px; }
.rm-wf__plano {
  position: relative;
  height: var(--alto);
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 18px;
  padding: 0 6px;
  background-image: repeating-linear-gradient(to bottom, var(--rm-grid-line, rgba(0, 0, 0, 0.06)) 0 1px, transparent 1px calc(var(--alto) / 4));
}
.rm-wf__cero { position: absolute; left: 0; right: 0; height: 1px; background: var(--rm-hairline-strong, rgba(0, 0, 0, 0.2)); }
.rm-wf__col { position: relative; height: 100%; }
.rm-wf__barra {
  position: absolute;
  left: 8%;
  right: 8%;
  border-radius: 7px;
  background: var(--c, var(--gold));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 10px 22px -12px var(--c, var(--gold));
  animation: rm-grow-y var(--rm-d-chart, 1000ms) var(--rm-ease-out, ease-out) both;
  animation-delay: calc(var(--i) * 140ms + 100ms);
  transition: filter 150ms;
}
.rm-wf__barra:hover { filter: brightness(1.08) saturate(1.1); }
.rm-wf__barra--total     { --c: var(--success); background: linear-gradient(180deg, color-mix(in srgb, var(--success) 85%, #fff), var(--success)); }
.rm-wf__barra--resta     { --c: var(--error);   background: linear-gradient(180deg, color-mix(in srgb, var(--error) 78%, #fff), var(--error)); opacity: 0.92; }
.rm-wf__barra--suma      { --c: var(--success); }
.rm-wf__barra--positivo  { --c: var(--gold);    background: linear-gradient(180deg, color-mix(in srgb, var(--gold) 80%, #fff), var(--gold)); }
.rm-wf__barra--negativo  { --c: var(--error);   background: repeating-linear-gradient(135deg, var(--error) 0 6px, color-mix(in srgb, var(--error) 80%, #000) 6px 12px); }
.rm-wf__valor {
  position: absolute;
  z-index: 1;
  left: 50%;
  transform: translate(-50%, calc(-100% - 6px));
  white-space: nowrap;
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
  color: var(--rm-ink, inherit);
  animation: rm-fade 400ms var(--rm-ease-out, ease-out) both;
  animation-delay: calc(var(--i) * 140ms + 500ms);
}
.rm-wf__valor--abajo { transform: translate(-50%, 6px); }
.rm-wf__valor--resta { color: var(--error); }
.rm-wf__conector {
  position: absolute;
  left: 92%;
  width: calc(16% + 18px);
  border-top: 1px dashed var(--rm-ink-4, #aaa);
  opacity: 0.6;
  animation: rm-fade 300ms both;
  animation-delay: calc(var(--i) * 140ms + 700ms);
}
.rm-wf__ejes { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 18px; padding: 10px 6px 0; }
.rm-wf__label {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.3;
  text-align: center;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--rm-ink-3, #777);
  overflow: hidden;
}
@media (max-width: 600px) {
  .rm-wf__plano, .rm-wf__ejes { gap: 8px; }
  .rm-wf__valor { font-size: 10px; }
}
</style>
