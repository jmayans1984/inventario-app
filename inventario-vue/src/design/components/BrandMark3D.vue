<template>
  <div
    class="bm"
    :class="{ 'bm--spin': girando, 'bm--hover': hover }"
    :style="{ '--bm-size': size + 'px', '--rx': rx + 'deg', '--ry': ry + 'deg' }"
    role="img"
    aria-label="El Barranquitruck · Colombian Food Truck"
    @pointermove="mover"
    @pointerenter="hover = true"
    @pointerleave="salir"
    @click="girar"
  >
    <div class="bm-tilt">
      <div class="bm-coin">
        <!-- Canto de la moneda: capas apiladas en profundidad -->
        <span v-for="n in 4" :key="n" class="bm-edge" :style="{ '--z': -n * 1.2 + 'px' }"></span>
        <!-- Cara frontal -->
        <svg class="bm-face" viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <radialGradient :id="uid + 'oro'" cx="38%" cy="30%" r="80%">
              <stop offset="0%" stop-color="#FFE08A" />
              <stop offset="45%" stop-color="#FFB800" />
              <stop offset="100%" stop-color="#B07600" />
            </radialGradient>
            <linearGradient :id="uid + 'aro'" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#2B2B2B" />
              <stop offset="55%" stop-color="#171717" />
              <stop offset="100%" stop-color="#0B0B0B" />
            </linearGradient>
            <linearGradient :id="uid + 'filo'" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFD15C" />
              <stop offset="100%" stop-color="#C88A00" />
            </linearGradient>
            <path :id="uid + 'arcoSup'" d="M 30 100 A 70 70 0 0 1 170 100" />
            <path :id="uid + 'arcoInf'" d="M 24 100 A 76 76 0 0 0 176 100" />
            <filter :id="uid + 'relieve'" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1.6" stdDeviation="0.8" flood-color="#000" flood-opacity="0.45" />
            </filter>
          </defs>
          <!-- Aro exterior oscuro con filo dorado -->
          <circle cx="100" cy="100" r="98" :fill="`url(#${uid}filo)`" />
          <circle cx="100" cy="100" r="95" :fill="`url(#${uid}aro)`" />
          <circle cx="100" cy="100" r="88" fill="none" stroke="#FFB800" stroke-width="1" stroke-opacity="0.55" stroke-dasharray="1.6 3.2" />
          <!-- Textos en arco -->
          <text class="bm-arco" fill="#FFB800" font-size="14.5" font-weight="800" letter-spacing="1.5">
            <textPath :href="`#${uid}arcoSup`" startOffset="50%" text-anchor="middle">EL BARRANQUITRUCK</textPath>
          </text>
          <text class="bm-arco" fill="#FFB800" font-size="10.5" font-weight="700" letter-spacing="1.6">
            <textPath :href="`#${uid}arcoInf`" startOffset="50%" text-anchor="middle">COLOMBIAN FOOD TRUCK</textPath>
          </text>
          <!-- Estrellas y año -->
          <g fill="#FFB800">
            <path class="bm-star" d="M24 100 l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" transform="translate(-2 -9) scale(.8)" />
            <path class="bm-star bm-star--b" d="M176 100 l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" transform="translate(2 -9) scale(.8)" />
          </g>
          <!-- Disco central dorado -->
          <circle cx="100" cy="100" r="62" fill="#0B0B0B" opacity="0.5" />
          <circle cx="100" cy="100" r="60" :fill="`url(#${uid}oro)`" />
          <circle cx="100" cy="100" r="54" fill="none" stroke="#171717" stroke-width="1.4" stroke-opacity="0.35" />
          <text x="72" y="124" font-size="11" font-weight="800" fill="#171717" fill-opacity="0.55" text-anchor="middle">20</text>
          <text x="128" y="124" font-size="11" font-weight="800" fill="#171717" fill-opacity="0.55" text-anchor="middle">15</text>
          <!-- Monograma BT -->
          <g :filter="`url(#${uid}relieve)`">
            <text x="100" y="112" text-anchor="middle" font-size="50" font-weight="800" letter-spacing="-3" fill="#171717">BT</text>
          </g>
          <path d="M70 128 h60" stroke="#171717" stroke-width="2" stroke-linecap="round" stroke-opacity="0.6" />
        </svg>
        <!-- Cara trasera (se ve durante el giro) -->
        <div class="bm-back">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="98" fill="#C88A00" />
            <circle cx="100" cy="100" r="92" :fill="`url(#${uid}aro)`" />
            <circle cx="100" cy="100" r="60" :fill="`url(#${uid}oro)`" />
            <text x="100" y="114" text-anchor="middle" font-size="46" font-weight="800" letter-spacing="-3" fill="#171717">BT</text>
          </svg>
        </div>
        <!-- Brillo que recorre la cara -->
        <span class="bm-sheen"></span>
      </div>
    </div>
    <span class="bm-sombra"></span>
  </div>
</template>

<script setup>
import { ref } from 'vue'

/**
 * Logo 3D de El Barranquitruck, dibujado desde cero (SVG + CSS 3D, sin WebGL):
 * entra girando como una moneda, se mece suave, sigue al cursor y gira al hacer clic.
 * Respeta prefers-reduced-motion (queda quieto).
 */
defineProps({ size: { type: Number, default: 44 } })

const uid = 'bm' + Math.random().toString(36).slice(2, 8)
const rx = ref(0)
const ry = ref(0)
const hover = ref(false)
const girando = ref(false)

function mover(e) {
  if (e.pointerType && e.pointerType !== 'mouse') return
  const r = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  ry.value = +(x * 34).toFixed(1)
  rx.value = +(-y * 34).toFixed(1)
}
function salir() {
  hover.value = false
  rx.value = 0
  ry.value = 0
}
function girar() {
  if (girando.value) return
  girando.value = true
  setTimeout(() => { girando.value = false }, 1100)
}
</script>

<style scoped>
.bm {
  --bm-size: 44px;
  position: relative;
  width: var(--bm-size);
  height: var(--bm-size);
  flex-shrink: 0;
  perspective: 420px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.bm-tilt {
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transform: rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
}
.bm--hover .bm-tilt { transition-duration: 120ms; }
.bm-coin {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  will-change: transform;
  animation:
    bm-entrada 1500ms cubic-bezier(0.22, 1.2, 0.36, 1) both,
    bm-mecer 7s ease-in-out 1600ms infinite;
}
.bm--hover .bm-coin { animation-play-state: running, paused; }
.bm--spin .bm-coin { animation: bm-giro 1050ms cubic-bezier(0.34, 1.3, 0.64, 1) both; }

.bm-face, .bm-back, .bm-edge, .bm-sheen {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  backface-visibility: hidden;
  outline: 1px solid transparent; /* suaviza el borde al girar en 3D */
}
.bm-face { width: 100%; height: 100%; display: block; transform: translateZ(0.5px); font-family: var(--rm-font, 'Plus Jakarta Sans', sans-serif); }
.bm-back { transform: rotateY(180deg) translateZ(5.3px); }
.bm-back svg { width: 100%; height: 100%; display: block; font-family: var(--rm-font, 'Plus Jakarta Sans', sans-serif); }
.bm-edge {
  backface-visibility: visible;
  background: radial-gradient(circle at 35% 30%, #E0A100, #8A5C00 70%);
  transform: translateZ(var(--z));
}
.bm-sheen {
  overflow: hidden;
  pointer-events: none;
  transform: translateZ(0.8px);
  background: linear-gradient(115deg, transparent 30%, rgba(255, 255, 255, 0.55) 46%, rgba(255, 255, 255, 0) 60%);
  background-size: 260% 100%;
  background-position: 140% 0;
  mix-blend-mode: overlay;
  animation: bm-brillo 7s ease-in-out 1200ms infinite;
}
.bm--hover .bm-sheen { animation: bm-brillo 1100ms ease-out 1; }
.bm-star { transform-box: fill-box; transform-origin: center; animation: bm-titilar 3.2s ease-in-out infinite; }
.bm-star--b { animation-delay: 1.6s; }
.bm-sombra {
  position: absolute;
  left: 12%;
  right: 12%;
  bottom: -6px;
  height: 8px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(23, 23, 23, 0.28), transparent);
  filter: blur(1.5px);
  animation: bm-sombra 7s ease-in-out 1600ms infinite;
  pointer-events: none;
}

@keyframes bm-entrada {
  0%   { transform: rotateY(-540deg) scale(0.4); opacity: 0; }
  35%  { opacity: 1; }
  100% { transform: rotateY(0deg) scale(1); opacity: 1; }
}
@keyframes bm-mecer {
  0%, 100% { transform: rotateY(0deg) rotateX(0deg); }
  25%      { transform: rotateY(-16deg) rotateX(4deg); }
  75%      { transform: rotateY(16deg) rotateX(-3deg); }
}
@keyframes bm-giro {
  from { transform: rotateY(0deg); }
  to   { transform: rotateY(360deg); }
}
@keyframes bm-brillo {
  0%, 62% { background-position: 140% 0; }
  100%    { background-position: -40% 0; }
}
@keyframes bm-titilar {
  0%, 100% { opacity: 1; transform: scale(1); }
  50%      { opacity: 0.55; transform: scale(0.82); }
}
@keyframes bm-sombra {
  0%, 100% { transform: translateX(-6%) scaleX(0.92); }
  50%      { transform: translateX(6%) scaleX(0.92); }
}

@media (prefers-reduced-motion: reduce) {
  .bm-coin, .bm-sheen, .bm-star, .bm-sombra { animation: none !important; }
  .bm-tilt { transform: none !important; }
}
</style>
