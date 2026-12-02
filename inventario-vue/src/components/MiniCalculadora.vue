<template>
  <Teleport to="body">
    <Transition name="calc-fade">
      <div v-if="show" ref="calcWrap" class="mini-calc-wrap" tabindex="-1" @keydown.stop>

        <!-- Header -->
        <div class="calc-header">
          <div class="calc-header-left">
            <span class="material-symbols-outlined" style="font-size:15px;color:#f59e0b">calculate</span>
            Calculadora
          </div>
          <div style="display:flex;align-items:center;gap:6px">
            <span class="calc-f9-hint">F9</span>
            <button class="calc-close-btn" @click="closeCalc()">✕</button>
          </div>
        </div>

        <!-- Tabs -->
        <div class="calc-tabs">
          <button class="calc-tab" :class="{ active: tab==='calc' }" @click="tab='calc'">
            🔢 Calculadora
          </button>
          <button class="calc-tab" :class="{ active: tab==='conv' }" @click="tab='conv'">
            ⇄ Conversor
          </button>
        </div>

        <!-- ══ CALCULADORA ══ -->
        <div v-if="tab==='calc'" class="calc-body">
          <div class="calc-display">
            <div class="calc-expr">{{ expression || ' ' }}</div>
            <div class="calc-value">{{ display }}</div>
          </div>

          <div class="calc-grid">
            <button class="cb cb-fn" @click="clear">C</button>
            <button class="cb cb-fn" @click="toggleSign">±</button>
            <button class="cb cb-fn" @click="inputPercent">%</button>
            <button class="cb cb-op" @click="inputOperator('÷')">÷</button>

            <button class="cb" @click="inputDigit(7)">7</button>
            <button class="cb" @click="inputDigit(8)">8</button>
            <button class="cb" @click="inputDigit(9)">9</button>
            <button class="cb cb-op" @click="inputOperator('×')">×</button>

            <button class="cb" @click="inputDigit(4)">4</button>
            <button class="cb" @click="inputDigit(5)">5</button>
            <button class="cb" @click="inputDigit(6)">6</button>
            <button class="cb cb-op" @click="inputOperator('-')">−</button>

            <button class="cb" @click="inputDigit(1)">1</button>
            <button class="cb" @click="inputDigit(2)">2</button>
            <button class="cb" @click="inputDigit(3)">3</button>
            <button class="cb cb-op" @click="inputOperator('+')">+</button>

            <button class="cb cb-zero" @click="inputDigit(0)">0</button>
            <button class="cb" @click="inputDecimal">.</button>
            <button class="cb" @click="backspace">⌫</button>
            <button class="cb cb-eq" @click="equals">=</button>
          </div>

          <button class="calc-aceptar" @click="aceptar">
            ✓ Insertar {{ fmtResult(calcResult) }} en campo
          </button>
        </div>

        <!-- ══ CONVERSOR ══ -->
        <div v-else class="calc-body">
          <div class="conv-cats">
            <button v-for="c in categorias" :key="c.key"
              class="conv-cat-btn" :class="{ active: categoria===c.key }"
              @click="selectCategoria(c.key)">
              <span>{{ c.icon }}</span>
              <span>{{ c.label }}</span>
            </button>
          </div>

          <template v-if="categoria==='precio'">
            <div class="conv-precio">
              <div class="conv-row">
                <label>Cantidad</label>
                <input v-model.number="precioCant" type="number" min="0" step="any"
                  class="conv-input" @input="calcPrecio" />
              </div>
              <div class="conv-row">
                <label>Precio unit.</label>
                <input v-model.number="precioUnit" type="number" min="0" step="any"
                  class="conv-input" @input="calcPrecio" />
              </div>
              <div class="conv-divider"></div>
              <div class="conv-row">
                <label style="font-weight:700;color:rgba(255,255,255,.8)">Total</label>
                <div class="conv-result-val" title="Doble click para insertar" @dblclick="aceptarConv">{{ fmtResult(precioTotal) }}</div>
              </div>
            </div>
          </template>

          <template v-else-if="categoria==='precio_u'">
            <div class="conv-precio">
              <div class="conv-row" style="gap:6px">
                <input v-model.number="precioUPrice" type="number" min="0" step="any"
                  class="conv-input" placeholder="0.00" @input="calcPrecioU" />
                <span style="color:rgba(255,255,255,.35);font-size:12px;flex-shrink:0">por</span>
                <select v-model="precioUUnit" class="conv-select" style="max-width:140px"
                  @change="() => { calcPrecioU(); precioUSelected = precioUUnit === 'kg' ? 'lb' : 'kg' }">
                  <optgroup label="── Peso ──">
                    <option v-for="u in units.peso" :key="u.key" :value="u.key">{{ u.label }}</option>
                  </optgroup>
                  <optgroup label="── Volumen ──">
                    <option v-for="u in units.volumen" :key="u.key" :value="u.key">{{ u.label }}</option>
                  </optgroup>
                </select>
              </div>
              <div class="conv-divider"></div>
              <div class="precioU-list">
                <div v-for="row in precioURows" :key="row.key"
                  class="precioU-row"
                  title="Doble click para insertar"
                  :class="{ 'precioU-source': row.key === precioUUnit, 'precioU-sel': precioUSelected === row.key }"
                  @click="precioUSelected = row.key"
                  @dblclick="dblClickPrecioURow(row)">
                  <span class="precioU-label">{{ row.label }}</span>
                  <span class="precioU-val">
                    {{ row.key === precioUUnit ? fmtResult(precioUPrice) : fmtResult(row.price) }}
                  </span>
                </div>
              </div>
            </div>
          </template>

          <template v-else>
            <div class="conv-generic">
              <div class="conv-row">
                <input v-model.number="convFrom" type="number" step="any"
                  class="conv-input" @input="doConvert" />
                <select v-model="convUnitFrom" class="conv-select" @change="doConvert">
                  <option v-for="u in unitsOf(categoria)" :key="u.key" :value="u.key">{{ u.label }}</option>
                </select>
              </div>
              <div class="conv-swap-row">
                <div style="flex:1;text-align:center;color:rgba(255,255,255,.2);font-size:14px">↓</div>
                <button class="conv-swap-btn" @click="swapUnits">⇅ intercambiar</button>
              </div>
              <div class="conv-row">
                <input :value="fmtConv(convResult)" readonly class="conv-input conv-input-result"
                  title="Doble click para insertar" @dblclick="aceptarConv" />
                <select v-model="convUnitTo" class="conv-select" @change="doConvert">
                  <option v-for="u in unitsOf(categoria)" :key="u.key" :value="u.key">{{ u.label }}</option>
                </select>
              </div>
            </div>
          </template>

          <button class="calc-aceptar" @click="aceptarConv">
            ✓ Insertar en campo
          </button>
        </div>

      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { useCalculadora } from '../composables/useCalculadora'

// ── Estado global compartido con App.vue ───────────────────────────
const { show, focusedEl, closeCalc } = useCalculadora()
const tab      = ref('calc')
const calcWrap = ref(null)

// ── CALCULADORA ───────────────────────────────────────────────────
const display    = ref('0')
const expression = ref('')
const prevValue  = ref(null)
const lastOp     = ref('')
const waiting    = ref(false)
const hasDecimal = ref(false)
const calcResult = ref(0)

function fmt(n) {
  if (n === null || n === undefined || isNaN(n)) return '0'
  const s = parseFloat(n.toFixed(10)).toString()
  return s.length > 14 ? parseFloat(n.toPrecision(8)).toString() : s
}

function inputDigit(d) {
  if (waiting.value) {
    display.value = String(d)
    waiting.value = false
    hasDecimal.value = false
  } else {
    display.value = display.value === '0' ? String(d) : display.value + String(d)
  }
  calcResult.value = parseFloat(display.value) || 0
}

function inputDecimal() {
  if (waiting.value) { display.value = '0.'; waiting.value = false; hasDecimal.value = true; return }
  if (!hasDecimal.value) { display.value += '.'; hasDecimal.value = true }
}

function backspace() {
  if (waiting.value) return
  display.value = display.value.length > 1 ? display.value.slice(0, -1) : '0'
  if (!display.value.includes('.')) hasDecimal.value = false
  calcResult.value = parseFloat(display.value) || 0
}

function clear() {
  display.value = '0'; expression.value = ''; prevValue.value = null
  lastOp.value = ''; waiting.value = false; hasDecimal.value = false; calcResult.value = 0
}

function toggleSign() {
  const v = parseFloat(display.value)
  if (v !== 0) { display.value = fmt(-v); calcResult.value = -v }
}

function inputPercent() {
  const v = parseFloat(display.value) / 100
  display.value = fmt(v); calcResult.value = v
}

function calcOp(a, b, op) {
  if (op === '+') return a + b
  if (op === '-') return a - b
  if (op === '×') return a * b
  if (op === '÷') return b !== 0 ? a / b : 0
  return b
}

function inputOperator(op) {
  const cur = parseFloat(display.value) || 0
  if (prevValue.value !== null && !waiting.value) {
    const res = calcOp(prevValue.value, cur, lastOp.value)
    display.value = fmt(res); calcResult.value = res; prevValue.value = res
    expression.value = fmt(res) + ' ' + op + ' '
  } else {
    prevValue.value = cur
    expression.value = fmt(cur) + ' ' + op + ' '
  }
  lastOp.value = op; waiting.value = true; hasDecimal.value = false
}

function equals() {
  const cur = parseFloat(display.value) || 0
  if (prevValue.value !== null && lastOp.value) {
    const res = calcOp(prevValue.value, cur, lastOp.value)
    expression.value = expression.value + fmt(cur) + ' ='
    display.value = fmt(res); calcResult.value = res
    prevValue.value = null; lastOp.value = ''; waiting.value = true; hasDecimal.value = false
  }
}

function fmtResult(v) {
  if (v === null || v === undefined) return '—'
  const n = typeof v === 'number' ? v : parseFloat(v)
  if (isNaN(n)) return '—'
  return parseFloat(n.toFixed(6)).toLocaleString('es-CO', { maximumFractionDigits: 6 })
}

// ── CONVERSOR ─────────────────────────────────────────────────────
const categoria    = ref('peso')
const convFrom     = ref(1)
const convResult   = ref(null)
const convUnitFrom = ref('kg')
const convUnitTo   = ref('lb')

const precioCant  = ref(1)
const precioUnit  = ref(0)
const precioTotal = ref(0)
function calcPrecio() { precioTotal.value = (precioCant.value || 0) * (precioUnit.value || 0) }

// Precio por unidad de medida
const precioUPrice    = ref(0)
const precioUUnit     = ref('lb')
const precioUSelected = ref('kg')
const precioURows     = ref([])

function calcPrecioU() {
  const isPeso = units.peso.find(u => u.key === precioUUnit.value)
  const list   = isPeso ? units.peso : units.volumen
  const src    = list.find(u => u.key === precioUUnit.value)
  if (!src) return
  const price  = parseFloat(precioUPrice.value) || 0
  precioURows.value = list.map(u => ({
    key:   u.key,
    label: u.label,
    price: price * u.toBase / src.toBase
  }))
}

const categorias = [
  { key: 'precio',   label: 'Precio',   icon: '💲' },
  { key: 'precio_u', label: 'Prec/U',   icon: '💱' },
  { key: 'peso',     label: 'Peso',     icon: '⚖️' },
  { key: 'volumen',  label: 'Volumen',  icon: '🥛' },
  { key: 'longitud', label: 'Longitud', icon: '📏' },
  { key: 'temp',     label: 'Temp',     icon: '🌡️' },
]

const units = {
  peso: [
    { key: 'kg', label: 'Kilogramo (kg)', toBase: 1 },
    { key: 'g',  label: 'Gramo (g)',      toBase: 0.001 },
    { key: 'mg', label: 'Miligramo (mg)', toBase: 0.000001 },
    { key: 'lb', label: 'Libra (lb)',     toBase: 0.453592 },
    { key: 'oz', label: 'Onza (oz)',      toBase: 0.0283495 },
    { key: 't',  label: 'Tonelada (t)',   toBase: 1000 },
  ],
  volumen: [
    { key: 'l',   label: 'Litro (L)',      toBase: 1 },
    { key: 'ml',  label: 'Mililitro (mL)', toBase: 0.001 },
    { key: 'gal', label: 'Galón (gal)',    toBase: 3.78541 },
    { key: 'qt',  label: 'Cuarto (qt)',    toBase: 0.946353 },
    { key: 'fl',  label: 'Onza fl (oz)',   toBase: 0.0295735 },
    { key: 'cc',  label: 'cc / cm³',       toBase: 0.001 },
  ],
  longitud: [
    { key: 'm',  label: 'Metro (m)',       toBase: 1 },
    { key: 'cm', label: 'Centímetro (cm)', toBase: 0.01 },
    { key: 'mm', label: 'Milímetro (mm)',  toBase: 0.001 },
    { key: 'km', label: 'Kilómetro (km)',  toBase: 1000 },
    { key: 'ft', label: 'Pie (ft)',        toBase: 0.3048 },
    { key: 'in', label: 'Pulgada (in)',    toBase: 0.0254 },
    { key: 'yd', label: 'Yarda (yd)',      toBase: 0.9144 },
  ],
  temp: [
    { key: 'c', label: 'Celsius (°C)' },
    { key: 'f', label: 'Fahrenheit (°F)' },
    { key: 'k', label: 'Kelvin (K)' },
  ],
}

function unitsOf(cat) { return units[cat] || [] }

function doConvert() {
  const from = convUnitFrom.value
  const to   = convUnitTo.value
  const val  = convFrom.value || 0
  if (categoria.value === 'temp') {
    convResult.value = convertTemp(val, from, to)
  } else {
    const list  = unitsOf(categoria.value)
    const fromU = list.find(u => u.key === from)
    const toU   = list.find(u => u.key === to)
    if (!fromU || !toU) return
    convResult.value = val * fromU.toBase / toU.toBase
  }
}

function convertTemp(v, from, to) {
  const c = from === 'c' ? v : from === 'f' ? (v - 32) * 5 / 9 : v - 273.15
  return to === 'c' ? c : to === 'f' ? c * 9 / 5 + 32 : c + 273.15
}

function swapUnits() {
  const tmp = convUnitFrom.value
  convUnitFrom.value = convUnitTo.value
  convUnitTo.value = tmp
  doConvert()
}

function selectCategoria(key) {
  categoria.value = key
  if (key === 'precio_u') {
    precioUUnit.value     = 'lb'
    precioUSelected.value = 'kg'
    precioUPrice.value    = 0
    calcPrecioU()
    return
  }
  const list = unitsOf(key)
  convUnitFrom.value = list[0]?.key || ''
  convUnitTo.value   = list[1]?.key || ''
  convFrom.value = 1; convResult.value = null
  precioCant.value = 1; precioUnit.value = 0; precioTotal.value = 0
  if (key !== 'precio') doConvert()
}

function fmtConv(v) {
  if (v === null || v === undefined) return ''
  return parseFloat(v.toFixed(8)).toString()
}

// ── Insertar en campo ──────────────────────────────────────────────
function insertarEnCampo(valor) {
  closeCalc()
  if (focusedEl.value) {
    const el = focusedEl.value
    try {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
      if (setter) setter.call(el, String(valor))
      el.dispatchEvent(new Event('input',  { bubbles: true }))
      el.dispatchEvent(new Event('change', { bubbles: true }))
      el.focus()
    } catch (e) { /* ignorar */ }
  }
}

function aceptar()     { insertarEnCampo(calcResult.value) }
function aceptarConv() {
  let v
  if (categoria.value === 'precio') {
    v = precioTotal.value
  } else if (categoria.value === 'precio_u') {
    const row = precioURows.value.find(r => r.key === precioUSelected.value)
    v = row ? row.price : null
  } else {
    v = convResult.value
  }
  insertarEnCampo(v ?? '')
}

// Doble click sobre una fila del listado Prec/U: inserta ese valor puntual y cierra
function dblClickPrecioURow(row) {
  precioUSelected.value = row.key
  const v = row.key === precioUUnit.value ? precioUPrice.value : row.price
  insertarEnCampo(v ?? '')
}

// ── Teclado ────────────────────────────────────────────────────────
function onKeyDown(e) {
  if (!show.value || tab.value !== 'calc') return

  // No capturar si el foco está en un input/select del conversor
  const tag = document.activeElement?.tagName
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return

  const k = e.key
  if (k >= '0' && k <= '9')       { e.preventDefault(); inputDigit(parseInt(k)) }
  else if (k === '.')              { e.preventDefault(); inputDecimal() }
  else if (k === '+')              { e.preventDefault(); inputOperator('+') }
  else if (k === '-')              { e.preventDefault(); inputOperator('-') }
  else if (k === '*')              { e.preventDefault(); inputOperator('×') }
  else if (k === '/')              { e.preventDefault(); inputOperator('÷') }
  else if (k === '%')              { e.preventDefault(); inputPercent() }
  else if (k === 'Enter' || k === '=') { e.preventDefault(); equals() }
  else if (k === 'Backspace')      { e.preventDefault(); backspace() }
  else if (k === 'Delete' || k === 'c' || k === 'C') { e.preventDefault(); clear() }
  else if (k === 'Escape')         { e.preventDefault(); aceptar() }
  else if (k === 'Enter' && e.ctrlKey) { e.preventDefault(); aceptar() }
}

watch(show, async (val) => {
  if (val) {
    document.addEventListener('keydown', onKeyDown, true)
    await nextTick()
    calcWrap.value?.focus()
  } else {
    document.removeEventListener('keydown', onKeyDown, true)
  }
})

</script>

<style scoped>
.mini-calc-wrap {
  position: fixed;
  right: 20px;
  top: 68px;
  outline: none;
  width: 300px;
  background: #FFFFFF;
  border: 1px solid rgba(23,23,23,0.084);
  border-radius: 14px;
  box-shadow: 0 20px 60px rgba(0,0,0,.7), 0 0 0 1px rgba(23,23,23,0.035);
  z-index: 99999;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

/* Transición */
.calc-fade-enter-active { transition: opacity .22s cubic-bezier(.22,1,.36,1), transform .36s cubic-bezier(.3,1.18,.6,1); }
.calc-fade-leave-active { transition: opacity .15s, transform .15s; }
.calc-fade-enter-from, .calc-fade-leave-to { opacity: 0; transform: translateY(-8px) scale(.97); }

/* Header */
.calc-header { display:flex; align-items:center; justify-content:space-between; padding:10px 12px 8px; border-bottom:1px solid rgba(23,23,23,0.049); background:rgba(23,23,23,0.021); }
.calc-header-left { display:flex; align-items:center; gap:6px; font-size:11px; font-weight:700; color:rgba(23,23,23,0.75); text-transform:uppercase; letter-spacing:.8px; }
.calc-f9-hint { font-size:9px; background:rgba(255,184,0,.2); color:#C88A00; border:1px solid rgba(255,184,0,.35); border-radius:3px; padding:1px 5px; font-weight:700; }
.calc-close-btn { background:none; border:none; color:rgba(23,23,23,0.45); cursor:pointer; font-size:12px; padding:2px 5px; border-radius:4px; line-height:1; }
.calc-close-btn:hover { background:rgba(23,23,23,0.070); color:#171717; }

/* Tabs */
.calc-tabs { display:flex; border-bottom:1px solid rgba(23,23,23,0.049); }
.calc-tab { flex:1; padding:8px 4px; font-size:11px; font-weight:600; color:rgba(23,23,23,0.45); background:none; border:none; cursor:pointer; transition:.15s; }
.calc-tab:hover { color:rgba(23,23,23,0.75); background:rgba(23,23,23,0.028); }
.calc-tab.active { color:#C88A00; border-bottom:2px solid #C88A00; background:rgba(255,184,0,.05); }

/* Body */
.calc-body { padding:12px; }

/* Display */
.calc-display { background:#F6F7F9; border-radius:10px; padding:10px 14px 8px; margin-bottom:10px; text-align:right; min-height:62px; }
.calc-expr { font-size:11px; color:rgba(23,23,23,0.40); min-height:15px; font-family:monospace; }
.calc-value { font-size:30px; font-weight:200; color:#171717; font-family:'Courier New', monospace; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; line-height:1.2; }

/* Grid */
.calc-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:5px; margin-bottom:8px; }
.cb { border:none; border-radius:10px; box-shadow:inset 0 1px 0 #fff, 0 1px 2px rgba(23,23,23,.12), 0 0 0 1px rgba(23,23,23,.05); height:50px; font-size:18px; font-weight:500; cursor:pointer; transition:background .1s, transform .08s; display:flex; align-items:center; justify-content:center; background:rgba(23,23,23,0.049); color:rgba(23,23,23,0.90); }
.cb:hover { background:rgba(23,23,23,0.098); }
.cb:active { transform:scale(.93); box-shadow:inset 0 2px 4px rgba(23,23,23,.15); }
.cb-fn { background:rgba(23,23,23,0.070); color:rgba(23,23,23,0.70); font-size:15px; }
.cb-op { background:rgba(255,184,0,.2); color:#C88A00; font-size:19px; }
.cb-op:hover { background:rgba(255,184,0,.35); }
.cb-eq { background:linear-gradient(180deg,#FFCB3D,#FFB800); color:#171717; font-size:22px; font-weight:800; }
.cb-eq:hover { filter:brightness(1.05); }
.cb-zero { grid-column: span 2; }

/* Aceptar */
.calc-aceptar { width:100%; padding:9px 12px; border:1px solid rgba(21,128,61,.3); border-radius:8px; background:rgba(21,128,61,.15); color:#15803D; font-size:12px; font-weight:700; cursor:pointer; transition:.15s; }
.calc-aceptar:hover { background:rgba(21,128,61,.28); }

/* Conversor – categorías */
.conv-cats { display:flex; gap:4px; margin-bottom:10px; flex-wrap:wrap; }
.conv-cat-btn { flex:1; min-width:44px; padding:5px 2px 4px; border:1px solid rgba(23,23,23,0.056); border-radius:7px; background:rgba(23,23,23,0.028); color:rgba(23,23,23,0.55); font-size:9px; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:2px; transition:.12s; }
.conv-cat-btn:hover { background:rgba(23,23,23,0.063); color:rgba(23,23,23,0.90); }
.conv-cat-btn.active { background:rgba(255,184,0,.18); border-color:rgba(255,184,0,.45); color:#C88A00; }

/* Conversor – inputs */
.conv-row { display:flex; align-items:center; gap:6px; margin-bottom:7px; }
.conv-row label { font-size:11px; color:rgba(23,23,23,0.55); width:80px; flex-shrink:0; }
.conv-input { flex:1; background:rgba(23,23,23,0.049); border:1px solid rgba(23,23,23,0.070); border-radius:7px; padding:7px 9px; color:#171717; font-size:13px; font-family:monospace; outline:none; min-width:0; }
.conv-input:focus { border-color:#C88A00; background:rgba(255,184,0,.06); }
.conv-input-result { background:rgba(21,128,61,.1); border-color:rgba(21,128,61,.25); color:#15803D; cursor:pointer; }
.conv-select { background:#FFFFFF; border:1px solid rgba(23,23,23,0.084); border-radius:7px; padding:6px 5px; color:#171717; font-size:10px; outline:none; flex-shrink:0; max-width:125px; cursor:pointer; }
.conv-swap-row { display:flex; align-items:center; gap:8px; margin:0 0 5px; }
.conv-swap-btn { background:rgba(255,184,0,.12); border:1px solid rgba(255,184,0,.22); border-radius:6px; padding:4px 10px; color:#C88A00; cursor:pointer; font-size:10px; font-weight:600; flex:1; }
.conv-swap-btn:hover { background:rgba(255,184,0,.25); }

.conv-precio, .conv-generic { background:rgba(23,23,23,0.014); border-radius:9px; padding:10px; margin-bottom:8px; }
.conv-divider { height:1px; background:rgba(23,23,23,0.049); margin:7px 0; }
.conv-result-val { font-size:20px; font-weight:700; color:#C88A00; font-family:monospace; flex:1; text-align:right; cursor:pointer; }

.precioU-list { display:flex; flex-direction:column; gap:3px; max-height:180px; overflow-y:auto; }
.precioU-row { display:flex; justify-content:space-between; align-items:center; padding:5px 8px; border-radius:6px; cursor:pointer; border:1px solid transparent; transition:.12s; }
.precioU-row:hover { background:rgba(23,23,23,0.042); }
.precioU-source { background:rgba(255,184,0,.08); border-color:rgba(255,184,0,.2) !important; cursor:default; }
.precioU-sel { background:rgba(21,128,61,.12); border-color:rgba(21,128,61,.35) !important; }
.precioU-label { font-size:10px; color:rgba(23,23,23,0.60); flex:1; }
.precioU-val { font-size:13px; font-weight:700; color:#C88A00; font-family:monospace; }
.precioU-sel .precioU-val { color:#15803D; }
</style>
