<template>
  <v-dialog
    :transition="transicion"
    :model-value="open"
    :max-width="maxWidth"
    :persistent="persistent"
    @update:model-value="$emit('update:open', $event)"
  >
    <v-card rounded="xl" elevation="0" class="vf-card" :class="{ 'vf-pro': transicion === 'vf-pro' }">
      <!-- Cabecera negra con barra amarilla -->
      <div class="vf-header">
        <div class="vf-header-text">
          <p class="vf-title">{{ titulo }}</p>
          <p v-if="subtitulo" class="vf-sub">{{ subtitulo }}</p>
        </div>
        <v-spacer />
        <slot name="cabecera" />
        <v-btn icon="mdi-close" variant="text" size="small" class="vf-close" @click="$emit('cerrar')" />
      </div>
      <div class="vf-linea" aria-hidden="true"><span></span></div>

      <div class="vf-body">
        <!-- Panel lateral con el paso (aunque sea uno solo) -->
        <div v-if="lateral" class="vf-side">
          <template v-if="pasos && pasos.length">
            <button
              v-for="(pa, i) in pasos" :key="i" type="button"
              class="vf-step vf-step-btn" :class="{ 'vf-step-active': i === pasoActual }"
              @click="$emit('update:pasoActual', i)"
            >
              <div class="vf-step-num">{{ i + 1 }}</div>
              <div class="vf-step-text">
                <div class="vf-step-title">{{ pa.titulo }}</div>
                <div v-if="pa.sub" class="vf-step-sub">{{ pa.sub }}</div>
              </div>
            </button>
          </template>
          <div v-else class="vf-step vf-step-active">
            <div class="vf-step-num">1</div>
            <div class="vf-step-text">
              <div class="vf-step-title">{{ paso }}</div>
              <div v-if="pasoSub" class="vf-step-sub">{{ pasoSub }}</div>
            </div>
          </div>
        </div>

        <div ref="contenidoRef" class="vf-content">
          <slot />
        </div>
      </div>

      <div class="vf-footer">
        <v-btn v-if="!sinCancelar" variant="text" color="error" prepend-icon="mdi-close" :disabled="bloqueado" @click="$emit('cerrar')">
          {{ cancelarTexto }}
        </v-btn>
        <v-spacer />
        <slot name="acciones" />
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
// Ventana estándar del sistema: cabecera negra con barra amarilla, panel lateral de pasos
// (aquí con un solo paso), contenido y pie con «Cancelar» en rojo + botón principal.
// Uso: <VentanaForm :open="open" titulo="NUEVO X" subtitulo="…" paso="Datos básicos" @cerrar="cerrar">
//        …campos…  <template #acciones><v-btn color="primary">Guardar</v-btn></template>
//      </VentanaForm>
const props = defineProps({
  transicion: { type: String, default: 'vf-pro' },   // 'vf-pro' = entrada/salida enfática + pasos animados
  open: Boolean,
  titulo: { type: String, required: true },
  subtitulo: { type: String, default: '' },
  paso: { type: String, default: 'Datos básicos' },
  pasoSub: { type: String, default: '' },
  maxWidth: { type: [Number, String], default: 760 },
  persistent: Boolean,
  bloqueado: Boolean,
  lateral: { type: Boolean, default: true },        // panel de pasos a la izquierda (apágalo en ventanas angostas)
  cancelarTexto: { type: String, default: 'Cancelar' },
  sinCancelar: Boolean,
  pasos: { type: Array, default: () => [] },   // [{ titulo, sub }]: varios pasos en el panel lateral
  pasoActual: { type: Number, default: 0 },
})
defineEmits(['update:open', 'cerrar', 'update:pasoActual'])

// Al cambiar de paso, el contenido entra deslizando (derecha al avanzar, izquierda al volver).
const contenidoRef = ref(null)
watch(() => props.pasoActual, (nuevo, viejo) => {
  if (props.transicion !== 'vf-pro') return
  const el = contenidoRef.value
  if (!el) return
  el.classList.remove('vf-paso-der', 'vf-paso-izq')
  el.style.animation = 'none'
  void el.offsetWidth
  el.style.animation = ''
  requestAnimationFrame(() => el.classList.add(nuevo >= viejo ? 'vf-paso-der' : 'vf-paso-izq'))
})
</script>

<style scoped>
.vf-card { border: 0 !important; overflow: hidden; display: flex; flex-direction: column; }

.vf-header {
  position: relative; overflow: hidden; isolation: isolate;
  display: flex; align-items: center; gap: 14px;
  background: #141414; padding: 16px 20px;
}
.vf-header::before {
  content: ''; position: absolute; width: 260px; height: 260px; right: -70px; top: -150px; z-index: -1;
  border-radius: 50%; pointer-events: none;
  background: radial-gradient(closest-side, rgba(255,184,0,.5), rgba(255,184,0,0) 70%);
}
.vf-title {
  margin: 0; display: inline-flex; align-items: center; gap: 10px;
  color: #fff; font-size: 15px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase;
}
.vf-title::before { content: ''; width: 4px; height: 18px; border-radius: 3px; background: #FFB800; }
.vf-sub { margin: 4px 0 0; padding-left: 14px; font-size: 12px; color: rgba(255,255,255,.55); }
.vf-close, .vf-close :deep(.v-icon) { color: #fff !important; opacity: 1 !important; }

.vf-linea { height: 3px; background: var(--rm-surface-sunken, #F6F7F9); }
.vf-linea span { display: block; width: 100%; height: 100%; background: linear-gradient(90deg, #FFCB3D, #FFB800 60%, #C88A00); box-shadow: 0 0 10px rgba(255,184,0,.6); }

.vf-body { display: flex; min-height: 120px; flex: 1; background: rgb(var(--v-theme-surface)); }
.vf-side {
  width: 200px; flex-shrink: 0; padding: 18px 12px;
  background: color-mix(in srgb, #FFB800 5%, var(--rm-surface-sunken, #F6F7F9));
  border-right: 1px solid color-mix(in srgb, #171717 8%, transparent);
}
.vf-step {
  display: flex; align-items: center; gap: 10px; padding: 11px 10px; border-radius: 12px;
  background: linear-gradient(180deg, #FFCB3D, #FFB800 65%, #F2AE00);
  box-shadow: 0 8px 16px -10px rgba(255,184,0,.9);
}
.vf-step-btn { width: 100%; border: 0; text-align: left; cursor: pointer; font: inherit; margin-bottom: 8px; }
.vf-step:not(.vf-step-active) { background: transparent; box-shadow: none; }
.vf-step:not(.vf-step-active) .vf-step-num { background: rgba(23,23,23,.1); color: #6b6b6b; }
.vf-step:not(.vf-step-active):hover { background: rgba(255,184,0,.14); }
.vf-step-num {
  width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  background: #171717; color: #FFB800; font-size: 12px; font-weight: 700;
}
.vf-step-title { color: #171717; font-size: 13px; font-weight: 700; line-height: 1.2; }
.vf-step-sub { color: rgba(23,23,23,.65); font-size: 11px; margin-top: 1px; }

/* ── Entrada enfática (transicion="vf-pro") ──
   La ventana tarda 0.8 s en entrar; el contenido espera a que ya esté casi
   en su sitio (delay ≥ .45 s) y se arma por partes, para que se note. */
.vf-pro .vf-header { animation: vf-cab .7s .2s var(--rm-ease-out, ease-out) both; }
.vf-pro .vf-linea span { transform-origin: left; animation: vf-linea 1s .45s cubic-bezier(.2,.8,.2,1) both; }
.vf-pro .vf-step { animation: vf-lado .7s var(--rm-ease-out, ease-out) both; animation-delay: .55s; }
.vf-pro .vf-step:nth-child(2) { animation-delay: .72s; }
.vf-pro .vf-step:nth-child(3) { animation-delay: .89s; }
.vf-pro .vf-content { animation: vf-cont .7s .65s var(--rm-ease-out, ease-out) both; }
.vf-pro .vf-footer { animation: vf-pie .7s .85s var(--rm-ease-out, ease-out) both; }
.vf-pro .vf-content.vf-paso-der { animation: vf-der .65s var(--rm-ease-out, ease-out) both; }
.vf-pro .vf-content.vf-paso-izq { animation: vf-izq .65s var(--rm-ease-out, ease-out) both; }
.vf-pro .vf-step-num { transition: transform .4s var(--rm-spring-soft, ease-out), background .3s; }
.vf-pro .vf-step-active .vf-step-num { transform: scale(1.25); }
@keyframes vf-cab { from { opacity: 0; transform: translateY(-30px); } to { opacity: 1; transform: none; } }
@keyframes vf-linea { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes vf-lado { from { opacity: 0; transform: translateX(-60px); } to { opacity: 1; transform: none; } }
@keyframes vf-cont { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: none; } }
@keyframes vf-pie { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: none; } }
@keyframes vf-der { from { opacity: 0; transform: translateX(90px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes vf-izq { from { opacity: 0; transform: translateX(-90px) scale(.97); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) {
  .vf-pro *, .vf-pro { animation: none !important; transition: none !important; }
}

.vf-content { flex: 1; min-width: 0; padding: 22px 24px; overflow-y: auto; }

.vf-footer {
  display: flex; align-items: center; flex-wrap: wrap; gap: 10px 12px; padding: 14px 24px;
  border-top: 1px solid rgba(var(--v-theme-on-surface), .08);
  background: rgb(var(--v-theme-surface));
}
.vf-footer :deep(.v-btn) { flex-shrink: 0; }

@media (max-width: 640px) {
  .vf-side { display: none; }
  .vf-content { padding: 18px 16px; }
}
</style>
