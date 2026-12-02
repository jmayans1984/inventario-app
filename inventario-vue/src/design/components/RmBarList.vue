<template>
  <ul class="rm-bars" :style="{ '--rm-bars-n': items.length }">
    <li
      v-for="(it, i) in items"
      :key="it.key ?? it.label"
      class="rm-bars__fila"
      :class="{ 'rm-bars__fila--click': clickable }"
      :style="{ '--i': i, '--c': it.color || color }"
      :tabindex="clickable ? 0 : undefined"
      @click="clickable && $emit('select', it)"
      @keydown.enter="clickable && $emit('select', it)"
    >
      <div class="rm-bars__top">
        <span class="rm-bars__label" :title="it.label">{{ it.label }}</span>
        <span class="rm-bars__valor">
          <span v-rm-count>{{ format(it.value) }}</span>
          <span v-if="showShare && total" class="rm-bars__pct">{{ pct(it.value) }}</span>
        </span>
      </div>
      <div class="rm-bars__pista">
        <div class="rm-bars__barra" :style="{ width: ancho(it.value) + '%' }" />
      </div>
      <div v-if="it.meta" class="rm-bars__meta">{{ it.meta }}</div>
    </li>
  </ul>
</template>

<script setup>
import { computed } from 'vue'

/**
 * Lista de barras horizontales animadas (gráfico de distribución).
 * items: [{ label, value, color?, meta?, key? }] — valores reales, sin escalas inventadas.
 */
const props = defineProps({
  items: { type: Array, required: true },
  format: { type: Function, default: (v) => String(v) },
  color: { type: String, default: 'var(--gold)' },
  showShare: { type: Boolean, default: false },
  clickable: { type: Boolean, default: false },
})
defineEmits(['select'])

const max = computed(() => Math.max(0, ...props.items.map((i) => Math.abs(Number(i.value) || 0))))
const total = computed(() => props.items.reduce((s, i) => s + Math.abs(Number(i.value) || 0), 0))

function ancho(v) {
  if (!max.value) return 0
  const p = (Math.abs(Number(v) || 0) / max.value) * 100
  return p > 0 && p < 2 ? 2 : p
}
function pct(v) {
  return `${((Math.abs(Number(v) || 0) / total.value) * 100).toFixed(1)}%`
}
</script>

<style scoped>
.rm-bars { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.rm-bars__fila {
  padding: 8px 10px 9px;
  border-radius: 10px;
  transition: background-color 150ms var(--rm-ease-out, ease-out);
  animation: rm-rise-sm 420ms var(--rm-ease-out, ease-out) both;
  animation-delay: calc(var(--i) * 40ms);
}
.rm-bars__fila:hover { background: var(--rm-surface-hover, rgba(0, 0, 0, 0.03)); }
.rm-bars__fila--click { cursor: pointer; }
.rm-bars__fila--click:focus-visible { outline: 2px solid var(--rm-focus-ring, #b8720b); outline-offset: 1px; }
.rm-bars__top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 6px; }
.rm-bars__label { font-size: 12.5px; font-weight: 600; color: var(--rm-ink-2, inherit); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rm-bars__valor { display: inline-flex; align-items: baseline; gap: 6px; flex-shrink: 0; font-size: 12.5px; font-weight: 700; color: var(--rm-ink, inherit); font-variant-numeric: tabular-nums; }
.rm-bars__pct { font-size: 10.5px; font-weight: 700; color: var(--rm-ink-4, #999); min-width: 40px; text-align: right; }
.rm-bars__pista { height: 6px; border-radius: 999px; background: var(--rm-skel-a, rgba(0, 0, 0, 0.06)); overflow: hidden; }
.rm-bars__barra {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, color-mix(in srgb, var(--c) 70%, transparent), var(--c));
  box-shadow: 0 0 12px -2px color-mix(in srgb, var(--c) 60%, transparent);
  transform-origin: left center;
  animation: rm-grow-x var(--rm-d-chart, 1000ms) var(--rm-ease-out, ease-out) both;
  animation-delay: calc(var(--i) * 60ms + 120ms);
  transition: width 600ms var(--rm-ease-out, ease-out);
}
.rm-bars__fila:hover .rm-bars__barra { filter: brightness(1.08); }
.rm-bars__meta { font-size: 10.5px; color: var(--rm-ink-4, #999); margin-top: 4px; }
</style>
