/**
 * Detector de cifras (sistema tipográfico).
 *
 * Marca con `data-n` las celdas de tabla cuyo contenido es un importe, una
 * cantidad, un porcentaje, una fecha/hora, un código o un número de documento,
 * para que la hoja typography.css les aplique Inter tabular. Además marca con
 * `data-col="num"` las columnas completas de importes/cantidades/porcentajes
 * (th y td) para alinearlas a la derecha.
 *
 * - No toca el texto ni el formato: solo añade atributos.
 * - Observa el DOM con un MutationObserver, procesa en lotes (rAF) y solo las
 *   tablas que cambiaron. Ignora tablas muy largas más allá de 400 filas por
 *   pasada para no costar rendimiento.
 */
const RE_MONEY = /^[\s(−–-]*[$€£]\s*[\d.,\s]+\)?$|^[\s(−–-]*[\d]{1,3}([.,]\d{3})*[.,]\d{2}\)?\s*[$€£]?$/
const RE_PCT = /^[\s+−–-]*\d[\d.,]*\s*%$/
const RE_NUM = /^[\s+−–-]*\(?\d[\d.,\s]*\)?(\s?[a-zA-Z]{1,4}\.?)?$/
const RE_DATE = /^\d{1,4}[/.\-]\d{1,2}[/.\-]\d{1,4}([ T,]+\d{1,2}:\d{2}(:\d{2})?\s*([ap]\.?\s?m\.?)?)?$|^\d{1,2}:\d{2}(:\d{2})?\s*([ap]\.?\s?m\.?)?$/i
const RE_CODE = /^[A-Z]{0,4}[-\s]?\d{2,}[A-Z\d-]*$/i
const RE_DOC = /^[A-Z]{1,5}[-\s]?\d{3,}[\w-]*$/i

function clasificar(texto) {
  const t = texto.trim()
  if (!t || t.length > 28 || t === '—' || t === '-') return null
  if (RE_PCT.test(t)) return 'pct'
  if (RE_MONEY.test(t)) return 'money'
  if (RE_DATE.test(t)) return 'date'
  if (/^[\s+−–-]*\(?\d[\d.,]*\)?$/.test(t)) return /^0\d+$/.test(t) || /^\d{5,}$/.test(t) ? 'code' : 'qty'
  if (RE_NUM.test(t)) return 'qty'
  if (RE_DOC.test(t)) return 'doc'
  if (RE_CODE.test(t) && /\d/.test(t)) return 'code'
  return null
}

const NUMERICOS = new Set(['money', 'qty', 'pct'])
// Encabezados que anuncian códigos o números de documento: nunca se tratan como cantidades
const RE_ENC_CODIGO = /c[oó]d|sku|factura|documento|n[úu]mero|n[°º]|^id$|referencia|cheque|tel[eé]fono/i
const procesadas = new WeakSet()

function textoPlano(el) {
  // Ignora iconos y botones; si la celda tiene más de un hijo de texto relevante, no se clasifica.
  if (el.querySelector('table, .v-btn, button, input, select, textarea')) return null
  const hijos = [...el.children].filter((c) => !c.matches('.v-icon, i, svg, .sr-only'))
  if (hijos.length > 2) return null
  return el.textContent
}

function procesarTabla(tabla) {
  const filas = tabla.tBodies.length ? [...tabla.tBodies].flatMap((b) => [...b.rows]) : []
  if (!filas.length) return
  const limite = Math.min(filas.length, 400)
  const colTipos = []   // por columna: { total, num }
  const encFilas = tabla.tHead ? [...tabla.tHead.rows] : []
  const encUlt = encFilas.length ? [...encFilas[encFilas.length - 1].cells] : []
  const esCodigoCol = (c) => encUlt.length === (filas[0] ? filas[0].cells.length : -1) && RE_ENC_CODIGO.test((encUlt[c].textContent || '').trim())
  for (let i = 0; i < limite; i++) {
    const celdas = filas[i].cells
    if (filas[i].classList.contains('detalle') || celdas.length < 2) continue
    for (let c = 0; c < celdas.length; c++) {
      const td = celdas[c]
      if (td.colSpan > 1) continue
      const t = textoPlano(td)
      let tipo = t == null ? null : clasificar(t)
      if (tipo && NUMERICOS.has(tipo) && tipo !== 'money' && tipo !== 'pct' && esCodigoCol(c)) tipo = /^[\s\d]+$/.test(t.trim()) ? 'code' : 'doc'
      if (tipo) td.setAttribute('data-n', tipo)
      else if (td.hasAttribute('data-n') && !td.hasAttribute('data-n-fijo')) td.removeAttribute('data-n')
      const info = (colTipos[c] ||= { total: 0, num: 0 })
      if (t != null && t.trim() && t.trim() !== '—' && t.trim() !== '-') {
        info.total++
        if (tipo && NUMERICOS.has(tipo)) info.num++
      }
    }
  }
  // Columnas numéricas: ≥ 80 % de las celdas con contenido son cifras
  const cols = colTipos.map((i) => i && i.total >= 1 && i.num / i.total >= 0.8)
  const encabezados = tabla.tHead ? [...tabla.tHead.rows].map((r) => [...r.cells]) : []
  const ultimo = encabezados[encabezados.length - 1]
  for (let c = 0; c < cols.length; c++) {
    const marcar = !!cols[c]
    if (ultimo && ultimo.length === cols.length && !ultimo.some((th) => th.colSpan > 1)) {
      const th = ultimo[c]
      if (marcar) th.setAttribute('data-col', 'num'); else if (th.getAttribute('data-col') === 'num') th.removeAttribute('data-col')
    }
    for (let i = 0; i < limite; i++) {
      const td = filas[i].cells[c]
      if (!td || td.colSpan > 1 || filas[i].cells.length !== cols.length) continue
      if (marcar && td.hasAttribute('data-n')) td.setAttribute('data-col', 'num')
      else if (td.getAttribute('data-col') === 'num') td.removeAttribute('data-col')
    }
  }
  // Pie de tabla: se alinea con las columnas de cifras
  if (tabla.tFoot) {
    for (const fila of tabla.tFoot.rows) {
      if (fila.cells.length !== cols.length) continue
      for (let c = 0; c < cols.length; c++) {
        const td = fila.cells[c]
        if (cols[c] && !td.hasAttribute('data-col')) { td.setAttribute('data-col', 'num'); td.setAttribute('data-n', td.getAttribute('data-n') || 'money') }
      }
    }
  }
}

const pendientes = new Set()
let programado = false
function programar(tabla) {
  pendientes.add(tabla)
  if (programado) return
  programado = true
  const run = () => {
    programado = false
    const lote = [...pendientes]; pendientes.clear()
    for (const t of lote) { if (t.isConnected) procesarTabla(t) }
  }
  ;(window.requestIdleCallback || ((f) => setTimeout(f, 60)))(run, { timeout: 250 })
}

function tablaDe(nodo) {
  const el = nodo.nodeType === 1 ? nodo : nodo.parentElement
  return el ? el.closest('table') : null
}

export function iniciarNumeric() {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return
  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'childList') {
        for (const n of m.addedNodes) {
          if (n.nodeType !== 1) { const t = tablaDe(n); if (t) programar(t); continue }
          if (n.matches('table')) programar(n)
          else {
            const t = tablaDe(n)
            if (t) programar(t)
            else n.querySelectorAll && n.querySelectorAll('table').forEach(programar)
          }
        }
        const t = tablaDe(m.target); if (t) programar(t)
      } else if (m.type === 'characterData') {
        const t = tablaDe(m.target); if (t) programar(t)
      }
    }
  })
  obs.observe(document.body, { childList: true, subtree: true, characterData: true })
  document.querySelectorAll('table').forEach(programar)
}
