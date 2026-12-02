/**
 * v-rm-count — anima la cifra que ya muestra el elemento.
 *
 *   <p v-rm-count class="kpi-value">{{ formatMoneda(total) }}</p>
 *
 * No cambia el formato ni el valor: lee el texto que Vue pintó ("$ 1.234,55",
 * "-$45.00", "12", "37,5 %"…), y anima solo la parte numérica desde el valor
 * anterior (o desde 0 la primera vez) hasta el nuevo. El último cuadro es
 * siempre el texto exacto que puso Vue.
 *
 * Solo actúa dentro del sistema premium (html.rm-premium) y respeta
 * prefers-reduced-motion. Escribe en el MISMO nodo de texto que maneja Vue
 * (nunca reemplaza el nodo), así las siguientes actualizaciones siguen
 * funcionando. Si el valor cambia, marca el elemento con .rm-changed.
 */

const reduceMotion = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : { matches: false }

const activo = () => typeof document !== 'undefined' && document.documentElement.classList.contains('rm-premium')

function nodoTexto(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  let n
  while ((n = walker.nextNode())) if (/\d/.test(n.nodeValue)) return n
  return null
}

/** Separa "prefijo · número · sufijo" y deduce separadores y decimales. */
export function parseCifra(str) {
  if (typeof str !== 'string') return null
  const m = str.match(/\d[\d.,]*/)
  if (!m) return null
  let token = m[0].replace(/[.,]+$/, '')
  const pre = str.slice(0, m.index)
  const suf = str.slice(m.index + token.length)
  const tienePunto = token.includes('.')
  const tieneComa = token.includes(',')
  let dec = null
  if (tienePunto && tieneComa) dec = token.lastIndexOf('.') > token.lastIndexOf(',') ? '.' : ','
  else if (tienePunto || tieneComa) {
    const s = tienePunto ? '.' : ','
    const partes = token.split(s)
    if (partes.length === 2 && partes[1].length !== 3) dec = s
  }
  const grupo = dec === '.' ? ',' : dec === ',' ? '.' : (tienePunto ? '.' : tieneComa ? ',' : '')
  const [ent, frac = ''] = dec ? token.split(dec) : [token]
  const entero = grupo ? ent.split(grupo).join('') : ent
  const negativo = /[-−(]/.test(pre)
  const valor = parseFloat(`${entero}.${frac || 0}`) * (negativo ? -1 : 1)
  if (!isFinite(valor)) return null
  return { pre, suf, dec, grupo, agrupa: grupo && ent.includes(grupo), decimales: frac.length, valor }
}

export function formatear(v, p) {
  const abs = Math.abs(v)
  let [ent, frac] = abs.toFixed(p.decimales).split('.')
  if (p.agrupa) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, p.grupo)
  const num = frac !== undefined ? `${ent}${p.dec || '.'}${frac}` : ent
  const pre = p.pre.replace(/[-−]/, '')
  return `${v < 0 && Math.round(abs * 10 ** p.decimales) !== 0 ? '-' : ''}${pre}${num}${p.suf}`
}

const easeOut = (t) => 1 - Math.pow(1 - t, 4)

function animar(el, estado, desde, texto) {
  const destino = parseCifra(texto)
  cancelAnimationFrame(estado.raf)
  if (!destino || desde === destino.valor) { estado.actual = destino ? destino.valor : 0; return }
  const nodo = estado.nodo
  const dur = Math.min(1200, Math.max(700, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rm-d-count')) || 1000))
  const t0 = performance.now()
  estado.escrito = formatear(desde, destino)   // primer cuadro ya, sin parpadeo del valor final
  nodo.nodeValue = estado.escrito
  const paso = (ahora) => {
    if (nodo.nodeValue !== estado.escrito && nodo.nodeValue !== texto) return // Vue cambió el texto: manda Vue
    const t = Math.min(1, (ahora - t0) / dur)
    const v = desde + (destino.valor - desde) * easeOut(t)
    estado.actual = v
    estado.escrito = t < 1 ? formatear(v, destino) : texto
    nodo.nodeValue = estado.escrito
    if (t < 1) estado.raf = requestAnimationFrame(paso)
  }
  estado.raf = requestAnimationFrame(paso)
}

function destellar(el) {
  el.classList.remove('rm-changed')
  void el.offsetWidth // reinicia la animación
  el.classList.add('rm-changed')
  clearTimeout(el.__rmFlashT)
  el.__rmFlashT = setTimeout(() => el.classList.remove('rm-changed'), 1200)
}

export const vRmCount = {
  mounted(el) {
    const nodo = nodoTexto(el)
    const estado = { nodo, final: nodo ? nodo.nodeValue : '', actual: 0, raf: 0, escrito: null }
    el.__rmCount = estado
    if (!nodo || !activo() || reduceMotion.matches) {
      const p = nodo && parseCifra(nodo.nodeValue)
      estado.actual = p ? p.valor : 0
      return
    }
    const texto = nodo.nodeValue
    animar(el, estado, 0, texto)
  },
  updated(el) {
    const estado = el.__rmCount
    if (!estado) return
    const nodo = nodoTexto(el)
    if (!nodo) return
    if (nodo !== estado.nodo) { estado.nodo = nodo }
    const texto = nodo.nodeValue
    if (texto === estado.final || texto === estado.escrito) return
    estado.final = texto
    if (!activo() || reduceMotion.matches) {
      const p = parseCifra(texto)
      estado.actual = p ? p.valor : 0
      return
    }
    destellar(el)
    animar(el, estado, estado.actual, texto)
  },
  beforeUnmount(el) {
    if (el.__rmCount) cancelAnimationFrame(el.__rmCount.raf)
    clearTimeout(el.__rmFlashT)
  },
}
