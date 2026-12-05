/**
 * ══════════════════════════════════════════════════════════════════════
 *  RESTMANAGER · SISTEMA DE DISEÑO "PREMIUM"
 * ──────────────────────────────────────────────────────────────────────
 *  tokens.css      duraciones, curvas (incl. resortes), superficies, sombras
 *  motion.css      keyframes, transiciones de Vue (rm-dialog, rm-list,
 *                  rm-toast…), skeleton, escalonado, movimiento reducido
 *  components.css  piel de Vuetify: botones, campos, menús, modales…
 *  patterns.css    patrones de la app: entrada de página, PageHeader,
 *                  KpiCard, grillas, barras de herramientas, vacíos
 *  modules/*.css   detalles propios de cada módulo
 *
 *  Directivas:     v-rm-count (cifras que cuentan), v-rm-flip (filas que
 *                  se reacomodan al ordenar/filtrar)
 *  Componentes:    RmToaster + toast(), RmBarList, RmWaterfall, RmColumnChart
 *
 *  Activación por ruta: solo las rutas de PREMIUM_SCOPES reciben la clase
 *  `rm-premium` en <html> (y `data-rm-module`). Para llevar el sistema a
 *  otro módulo, se agrega su prefijo aquí: el resto de la app no cambia.
 * ══════════════════════════════════════════════════════════════════════
 */
import './tokens.css'
import './motion.css'
import './components.css'
import './patterns.css'
import './modules/contabilidad.css'
import './modules/portadas.css'
import './modules/portada-modulo.css'
import './modules/dialogos.css'
import { vRmCount } from './directives/count.js'
import { vRmFlip } from './directives/flip.js'

export const PREMIUM_SCOPES = [
  { prefix: '/contabilidad', module: 'contabilidad' },
  { prefix: '/tesoreria', module: 'tesoreria' },
  { prefix: '/almacen', module: 'almacen' },
  { prefix: '/recetas', module: 'recetas' },
  { prefix: '/produccion', module: 'produccion' },
  { prefix: '/nomina', module: 'nomina' },
  { prefix: '/gerencia', module: 'gerencia' },
  { prefix: '/formatos', module: 'formatos' },
  { prefix: '/configuracion', module: 'configuracion' },
  { prefix: '/oficina', module: 'oficina' },
  { prefix: '/', module: 'inicio', exacto: true },
]

function scopeDe(path) {
  return PREMIUM_SCOPES.find((s) => path === s.prefix || (!s.exacto && path.startsWith(s.prefix + '/'))) || null
}

export function aplicarScope(path) {
  const html = document.documentElement
  const s = scopeDe(path || '')
  html.classList.toggle('rm-premium', !!s)
  if (s) html.dataset.rmModule = s.module
  else delete html.dataset.rmModule
}

/* Spotlight: una sola escucha para toda la app; mueve la luz dentro de la
   tarjeta que está bajo el cursor (variables --rm-mx / --rm-my). */
const SPOT = '.kpi-card, [data-rm-spot]'
let rafSpot = 0
let ultimoEvento = null
function onPointerMove(e) {
  if (e.pointerType && e.pointerType !== 'mouse') return
  ultimoEvento = e
  if (rafSpot) return
  rafSpot = requestAnimationFrame(() => {
    rafSpot = 0
    const ev = ultimoEvento
    if (!ev || !document.documentElement.classList.contains('rm-premium')) return
    const el = ev.target instanceof Element ? ev.target.closest(SPOT) : null
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--rm-mx', `${ev.clientX - r.left}px`)
    el.style.setProperty('--rm-my', `${ev.clientY - r.top}px`)
  })
}

export function installPremium(app, router) {
  app.directive('rm-count', vRmCount)
  app.directive('rm-flip', vRmFlip)
  // beforeResolve: la clase ya está puesta cuando la nueva pantalla se monta,
  // así sus animaciones de entrada corren desde el primer cuadro.
  router.beforeResolve((to) => { aplicarScope(to.path) })
  if (typeof window !== 'undefined') {
    aplicarScope((window.location.hash || '').replace(/^#/, '').split('?')[0])
    document.addEventListener('pointermove', onPointerMove, { passive: true })
  }
}
