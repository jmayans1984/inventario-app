<template>
  <div class="rm-cols" role="img" :aria-label="resumen">
    <div class="rm-cols__plano">
      <div class="rm-cols__cero" :style="{ top: cero + '%' }" />
      <div
        v-for="(c, i) in cols"
        :key="c.label + i"
        class="rm-cols__col"
        :class="{ 'rm-cols__col--activa': activa === i }"
        :style="{ '--i': i }"
        @mouseenter="activa = i"
        @mouseleave="activa = null"
      >
        <div
          class="rm-cols__barra"
          :class="c.v < 0 ? 'rm-cols__barra--neg' : 'rm-cols__barra--pos'"
          :style="c.v >= 0
            ? { top: (cero - c.h) + '%', height: c.h + '%', transformOrigin: 'center bottom' }
            : { top: cero + '%', height: c.h + '%', transformOrigin: 'center top' }"
        />
        <Transition name="rm-fade">
          <div v-if="activa === i" class="rm-cols__tip" :style="{ top: (c.v >= 0 ? cero - c.h : cero) + '%' }">
            <b>{{ c.label }}</b>{{ format(c.v) }}
          </div>
        </Transition>
      </div>
    </div>
    <div class="rm-cols__ejes">
      <span v-for="(c, i) in cols" :key="c.label + i" :class="{ 'rm-cols__eje--activo': activa === i }">{{ c.label }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

/** Columnas por período (positivos arriba, negativos abajo de la línea de cero). */
const props = defineProps({
  labels: { type: Array, required: true },
  values: { type: Array, required: true },
  format: { type: Function, default: (v) => String(v) },
})

const activa = ref(null)

const escala = computed(() => {
  const vals = props.values.map((v) => Number(v) || 0)
  const max = Math.max(0, ...vals)
  const min = Math.min(0, ...vals)
  return { max, min, rango: (max - min) || 1 }
})
const cero = computed(() => (escala.value.max / escala.value.rango) * 100)
const cols = computed(() =>
  props.labels.map((label, i) => {
    const v = Number(props.values[i]) || 0
    return { label, v, h: (Math.abs(v) / escala.value.rango) * 100 }
  }),
)
const resumen = computed(() => cols.value.map((c) => `${c.label}: ${props.format(c.v)}`).join(', '))
</script>

<style scoped>
.rm-cols { --alto: 190px; }
.rm-cols__plano {
  position: relative;
  height: var(--alto);
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 6px;
  background-image: repeating-linear-gradient(to bottom, var(--rm-grid-line, rgba(0, 0, 0, 0.06)) 0 1px, transparent 1px calc(var(--alto) / 4));
}
.rm-cols__cero { position: absolute; left: 0; right: 0; height: 1px; background: var(--rm-hairline-strong, rgba(0, 0, 0, 0.2)); z-index: 1; }
.rm-cols__col { position: relative; height: 100%; cursor: default; border-radius: 6px; transition: background-color 150ms; }
.rm-cols__col--activa { background: var(--rm-accent-wash, rgba(184, 114, 11, 0.08)); }
.rm-cols__barra {
  position: absolute;
  left: 18%;
  right: 18%;
  min-height: 1px;
  animation: rm-grow-y var(--rm-d-chart, 1000ms) var(--rm-ease-out, ease-out) both;
  animation-delay: calc(var(--i) * 45ms + 100ms);
  transition: filter 150ms;
}
.rm-cols__barra--pos { border-radius: 6px 6px 2px 2px; background: linear-gradient(180deg, color-mix(in srgb, var(--gold) 75%, #fff), var(--gold)); box-shadow: 0 8px 18px -10px var(--gold); }
.rm-cols__barra--neg { border-radius: 2px 2px 6px 6px; background: linear-gradient(0deg, color-mix(in srgb, var(--error) 75%, #fff), var(--error)); }
.rm-cols__col--activa .rm-cols__barra { filter: brightness(1.1) saturate(1.1); }
.rm-cols__tip {
  position: absolute;
  left: 50%;
  transform: translate(-50%, calc(-100% - 8px));
  z-index: 2;
  display: grid;
  gap: 1px;
  padding: 6px 9px;
  border-radius: 9px;
  white-space: nowrap;
  font-size: 11.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  background: var(--rm-ink, #1b1815);
  color: var(--rm-surface, #fff);
  box-shadow: var(--rm-e3);
  pointer-events: none;
}
.rm-cols__tip b { font-size: 9.5px; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.65; }
.rm-cols__ejes { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 6px; padding-top: 8px; }
.rm-cols__ejes span { text-align: center; font-size: 10px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--rm-ink-4, #999); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color 150ms; }
.rm-cols__ejes .rm-cols__eje--activo { color: var(--rm-ink, inherit); }
</style>
