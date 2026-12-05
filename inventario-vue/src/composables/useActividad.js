import { ref } from 'vue'

// Detecta si la persona realmente está frente a la pantalla. Sirve para pausar lo que
// se refresca solo (conexión de Ventas en Vivo, notificaciones) cuando la pestaña se
// queda abierta toda la noche: cada refresco le cuesta consultas a la base de datos.
//
//  - Pestaña oculta o ventana minimizada más de OCULTA_MS  -> inactiva.
//  - Sin tocar mouse, teclado o pantalla más de INACTIVO_MS -> inactiva.
// Al volver a moverse o a mirar la pestaña, se reactiva sola.
const OCULTA_MS = 5 * 60 * 1000
const INACTIVO_MS = 30 * 60 * 1000

export const activa = ref(true)
const oyentes = new Set()
let ultimaActividad = Date.now()
let ocultaDesde = document.hidden ? Date.now() : 0
let iniciado = false

function evaluar() {
  const ahora = Date.now()
  const nueva = !(ocultaDesde && ahora - ocultaDesde > OCULTA_MS) && ahora - ultimaActividad < INACTIVO_MS
  if (nueva !== activa.value) {
    activa.value = nueva
    oyentes.forEach(fn => { try { fn(nueva) } catch (e) { console.error(e) } })
  }
}

function hayActividad() {
  ultimaActividad = Date.now()
  if (!activa.value) evaluar()
}

function iniciar() {
  if (iniciado || typeof window === 'undefined') return
  iniciado = true
  let ultimoMov = 0
  const alMover = () => { const t = Date.now(); if (t - ultimoMov > 2000) { ultimoMov = t; hayActividad() } }
  window.addEventListener('mousemove', alMover, { passive: true })
  ;['keydown', 'click', 'scroll', 'touchstart', 'wheel'].forEach(ev =>
    window.addEventListener(ev, hayActividad, { passive: true, capture: true }))
  document.addEventListener('visibilitychange', () => {
    ocultaDesde = document.hidden ? Date.now() : 0
    if (!document.hidden) ultimaActividad = Date.now()
    evaluar()
  })
  setInterval(evaluar, 30000)
}

/** Registra un aviso cuando cambia a activa/inactiva. Devuelve la función para quitarlo. */
export function alCambiarActividad(fn) {
  iniciar()
  oyentes.add(fn)
  return () => oyentes.delete(fn)
}

export function useActividad() {
  iniciar()
  return { activa, alCambiarActividad }
}
