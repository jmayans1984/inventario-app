/**
 * v-rm-flip — reordenamiento animado de filas (técnica FLIP).
 *
 *   <tbody v-rm-flip> <tr v-for="x in filas" :key="x.id"> … </tr> </tbody>
 *
 * Antes de que Vue actualice, guarda dónde está cada fila; después, cada fila
 * que se movió (ordenar, filtrar) se desliza desde su posición anterior a la
 * nueva. Las filas nuevas entran con la animación CSS de la grilla.
 *
 * Solo mide las filas visibles en pantalla y se apaga con listas muy largas
 * o con prefers-reduced-motion, para no costar rendimiento.
 */

const MAX_FILAS = 160
const reduceMotion = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : { matches: false }

const activo = (el) =>
  document.documentElement.classList.contains('rm-premium') &&
  !reduceMotion.matches &&
  el.children.length <= MAX_FILAS

export const vRmFlip = {
  beforeUpdate(el) {
    el.__rmFlip = null
    if (!activo(el)) return
    const alto = window.innerHeight
    const mapa = new Map()
    for (const fila of el.children) {
      const r = fila.getBoundingClientRect()
      if (r.bottom > -40 && r.top < alto + 40) mapa.set(fila, r.top)
    }
    el.__rmFlip = mapa
  },
  updated(el) {
    const mapa = el.__rmFlip
    el.__rmFlip = null
    if (!mapa || !mapa.size) return
    for (const fila of el.children) {
      const antes = mapa.get(fila)
      if (antes === undefined) continue
      const dy = antes - fila.getBoundingClientRect().top
      if (Math.abs(dy) < 1) continue
      fila.animate(
        [{ transform: `translate3d(0, ${dy}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
        { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      )
    }
  },
}
