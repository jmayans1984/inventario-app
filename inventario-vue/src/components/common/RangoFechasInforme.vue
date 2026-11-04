<!--
  RangoFechasInforme — rango de fechas opcional para los informes de Gerencia
  que por defecto miran una ventana fija (12 meses, 26 semanas…).

  Mientras no se aplique un rango, el informe sigue con su ventana de siempre.
  Con las dos fechas puestas, "Aplicar" emite 'aplicar' y el padre recarga
  mandando desde/hasta; la "×" las borra y emite 'limpiar' para volver a la
  ventana fija. `activo` lo controla el padre: indica si el rango está en uso.
-->
<template>
  <div class="rfi" :class="{ 'rfi--on': activo }">
    <v-icon size="15" class="rfi-ico">mdi-calendar-range</v-icon>
    <CampoFecha v-model="desde" class="rfi-date" aria-label="Desde" />
    <span class="rfi-sep">→</span>
    <CampoFecha v-model="hasta" class="rfi-date" aria-label="Hasta" />
    <button class="rfi-btn" :disabled="!valido" title="Usar este rango" @click="emit('aplicar')">Aplicar</button>
    <button v-if="activo || desde || hasta" class="rfi-x" title="Volver al período por defecto" @click="limpiar">
      <v-icon size="14">mdi-close</v-icon>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

defineProps({ activo: { type: Boolean, default: false } })
const emit = defineEmits(['aplicar', 'limpiar'])
const desde = defineModel('desde', { default: '' })
const hasta = defineModel('hasta', { default: '' })

const valido = computed(() => !!desde.value && !!hasta.value && desde.value <= hasta.value)

function limpiar() {
  desde.value = ''
  hasta.value = ''
  emit('limpiar')
}
</script>

<style scoped>
.rfi {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 3px 4px 3px 9px; border-radius: 10px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.14);
  background: rgb(var(--v-theme-surface));
}
.rfi--on { border-color: #0ea5e9; box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.15); }
.rfi-ico { color: rgba(var(--v-theme-on-surface), 0.5); }
.rfi-date {
  width: 118px; height: 30px; padding: 0 8px; border-radius: 7px; font-size: 12.5px; outline: none;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.14);
  background: transparent; color: rgb(var(--v-theme-on-surface));
}
.rfi-sep { font-size: 12px; color: rgba(var(--v-theme-on-surface), 0.4); }
.rfi-btn {
  height: 30px; padding: 0 11px; border-radius: 7px; border: none; cursor: pointer;
  font-size: 12px; font-weight: 700; background: #0ea5e9; color: #fff;
}
.rfi-btn:disabled { opacity: 0.4; cursor: default; }
.rfi-x {
  width: 26px; height: 26px; border-radius: 50%; border: none; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
  background: transparent; color: rgba(var(--v-theme-on-surface), 0.55);
}
.rfi-x:hover { background: rgba(var(--v-theme-on-surface), 0.08); }
</style>
