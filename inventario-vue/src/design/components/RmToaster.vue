<template>
  <div class="rm-toaster" role="region" aria-label="Notificaciones" aria-live="polite">
    <TransitionGroup name="rm-toast" tag="div" class="rm-toaster__pila">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="rm-toast"
        :class="`rm-toast--${t.tipo}`"
        :role="t.tipo === 'error' ? 'alert' : 'status'"
        @mouseenter="pausar(t)"
        @mouseleave="reanudar(t)"
      >
        <span class="rm-toast__icono"><v-icon size="16">{{ ICONOS[t.tipo] }}</v-icon></span>
        <div class="rm-toast__texto">
          <p class="rm-toast__titulo">{{ t.titulo }}</p>
          <p v-if="t.detalle" class="rm-toast__detalle">{{ t.detalle }}</p>
        </div>
        <button class="rm-toast__cerrar" type="button" aria-label="Cerrar notificación" @click="cerrar(t)">
          <v-icon size="14">mdi-close</v-icon>
        </button>
        <span class="rm-toast__tiempo" :style="{ animationDuration: t.duracion + 'ms', animationPlayState: t.pausa ? 'paused' : 'running' }" @animationend="cerrar(t)" />
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { toasts, cerrarToast } from '../toast'

const ICONOS = {
  success: 'mdi-check',
  error: 'mdi-alert-octagon-outline',
  warning: 'mdi-alert-outline',
  info: 'mdi-information-variant',
}

function pausar(t) { t.pausa = true }
function reanudar(t) { t.pausa = false }
function cerrar(t) { cerrarToast(t.id) }
</script>

<style>
.rm-toaster {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 3000;
  pointer-events: none;
  width: min(380px, calc(100vw - 32px));
}
.rm-toaster__pila { position: relative; display: flex; flex-direction: column; gap: 10px; align-items: stretch; }
.rm-toast {
  --c: var(--info, #0284c7);
  pointer-events: auto;
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 12px;
  align-items: start;
  padding: 13px 12px 15px 14px;
  border-radius: 14px;
  background: var(--rm-glass, rgba(255, 255, 255, 0.9));
  color: var(--rm-ink, #1b1815);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
  box-shadow: var(--rm-e4, 0 20px 50px rgba(0, 0, 0, 0.2));
  font-family: var(--rm-font, inherit);
}
.rm-toast--success { --c: var(--success, #15803d); }
.rm-toast--error   { --c: var(--error, #dc2626); }
.rm-toast--warning { --c: var(--warning, #b45309); }
.rm-toast__icono {
  width: 28px; height: 28px; border-radius: 9px;
  display: grid; place-items: center;
  color: #fff;
  background: var(--c);
  box-shadow: 0 6px 14px -6px var(--c), inset 0 1px 0 rgba(255, 255, 255, 0.3);
  animation: rm-pop 460ms var(--rm-spring, ease-out) 80ms both;
}
.rm-toast__texto { min-width: 0; padding-top: 1px; }
.rm-toast__titulo { margin: 0; font-size: 13px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.35; }
.rm-toast__detalle { margin: 2px 0 0; font-size: 12px; color: var(--rm-ink-3, #7a7266); line-height: 1.4; overflow-wrap: anywhere; }
.rm-toast__cerrar {
  border: 0; background: transparent; cursor: pointer;
  width: 24px; height: 24px; border-radius: 7px;
  display: grid; place-items: center;
  color: var(--rm-ink-3, #7a7266);
  transition: background-color 150ms, color 150ms;
}
.rm-toast__cerrar:hover { background: var(--rm-surface-sunken, rgba(0, 0, 0, 0.05)); color: var(--rm-ink, #000); }
.rm-toast__cerrar:focus-visible { outline: 2px solid var(--rm-focus-ring, #b8720b); outline-offset: 1px; }
.rm-toast__tiempo {
  position: absolute; left: 0; bottom: 0; height: 2px; width: 100%;
  background: var(--c);
  opacity: 0.55;
  transform-origin: left;
  animation-name: rm-toast-tiempo;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}
@keyframes rm-toast-tiempo { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@media (max-width: 600px) {
  .rm-toaster { right: 16px; left: 16px; bottom: 84px; width: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .rm-toast__tiempo { animation-timing-function: linear !important; }
}
</style>
