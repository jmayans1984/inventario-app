<template>
  <MainLayout>
    <div class="er-wrap">

      <PageHeader
        title="Estado de Resultados"
        description="Cuentas contables agrupadas por grupo de gastos · Materia Prima por juego de inventarios"
        :crumbs="['Contabilidad', 'Reportes', 'Estado de Resultados']"
      />

      <!-- FILTROS -->
      <div class="er-filtros">
        <div class="modo-toggle" :data-modo="modo" role="tablist" aria-label="Período">
          <span class="modo-ind" aria-hidden="true"></span>
          <button role="tab" :aria-selected="modo === 'mensual'" :class="['modo-btn', { active: modo === 'mensual' }]" @click="modo = 'mensual'">Mensual</button>
          <button role="tab" :aria-selected="modo === 'anual'" :class="['modo-btn', { active: modo === 'anual' }]"   @click="modo = 'anual'">Anual (por mes)</button>
        </div>
        <input v-if="modo === 'mensual'" type="month" v-model="mesSel" class="fx-input" />
        <select v-else v-model.number="anioSel" class="fx-input fx-anio">
          <option v-for="y in años" :key="y" :value="y">{{ y }}</option>
        </select>
        <select v-model="ccostoSel" class="fx-input fx-select">
          <option value="">Toda la Empresa</option>
          <option v-for="cc in (data?.ccostosDisponibles || [])" :key="cc.codigo" :value="cc.codigo">{{ cc.nombre }}</option>
        </select>
        <label
          v-if="!data || data.nominaProyectada?.disponible"
          class="fx-check"
          title="Proyecta el bruto de la semana de nómina en curso (horas reales hasta hoy) y lo suma a Gastos de Personal, mientras esa semana aún no se liquida oficialmente."
        >
          <input type="checkbox" v-model="proyectarNominaSel" @change="cargar" />
          Proyectar nómina en curso
        </label>
        <v-btn color="secondary" variant="flat" prepend-icon="mdi-refresh" :loading="loading" rounded="lg" @click="cargar">
          Actualizar
        </v-btn>
        <v-btn color="error" variant="flat" prepend-icon="mdi-file-pdf-box" :loading="generandoPdf"
               rounded="lg" :disabled="!data" @click="generarPDF">
          Imprimir PDF
        </v-btn>
      </div>

      <!-- LOADING -->
      <div v-if="loading" class="er-loading" aria-busy="true" aria-label="Calculando estado de resultados">
        <div class="er-skel-kpis">
          <div v-for="n in 4" :key="n" class="er-skel-kpi">
            <span class="rm-skel" style="width:38px;height:38px;border-radius:11px"></span>
            <span class="rm-skel rm-skel--text" style="width:50%;margin-top:16px"></span>
            <span class="rm-skel rm-skel--num" style="margin-top:8px"></span>
          </div>
        </div>
        <div class="er-skel-card">
          <span class="rm-skel rm-skel--title" style="width:34%"></span>
          <div v-for="n in 9" :key="n" class="er-skel-line">
            <span class="rm-skel rm-skel--text" :style="{ width: (n % 3 === 1 ? 22 : 46) + '%' }"></span>
            <span class="rm-skel rm-skel--text" style="width:90px"></span>
          </div>
        </div>
        <p class="er-loading-txt">Calculando estado de resultados...</p>
      </div>

      <template v-else-if="data">

        <div v-if="!data.materiaPrima.ctaCodigo" class="er-warning">
          <v-icon size="20" color="var(--error)">mdi-alert-circle-outline</v-icon>
          <span>No hay configurada la <b>Cuenta Contable Materia Prima (Entrada de Almacén)</b> en Configuración General. El costo de materia prima se calculará solo con el juego de inventarios, sin compras.</span>
        </div>

        <div v-if="data.materiaPrima.inventarioFinalEsEstimado" class="er-warning">
          <v-icon size="20" color="var(--warning)">mdi-clipboard-alert-outline</v-icon>
          <span>Aún no hay una <b>toma física de inventario final</b> registrada para este período. La utilidad se está calculando con el <b>valor estimado de inventario final</b> configurado en Configuración General · Almacén. Cuando registres la toma física de cierre, el sistema usará el valor real automáticamente.</span>
        </div>

        <div v-if="data.nominaProyectada?.incluida" class="er-warning">
          <v-icon size="20" color="var(--indigo)">mdi-timer-sand</v-icon>
          <span>
            Se incluyó una <b>proyección de nómina</b> de {{ fmt(data.nominaProyectada.monto) }}, calculada con las
            horas reales trabajadas del {{ fmtFecha(data.nominaProyectada.fechaDesde) }} al
            {{ fmtFecha(data.nominaProyectada.fechaHasta) }} (hasta ayer — el servicio es nocturno, así que hoy
            todavía no tiene información completa). Esos días aún no se han liquidado oficialmente, así que el
            monto es una aproximación y puede variar en el cierre final.
          </span>
        </div>

        <!-- KPI CARDS -->
        <div class="er-kpis">
          <KpiCard :index="0" label="Total Ingresos" :value="fmt(data.kpis.totalIngresos)" icon="mdi-trending-up" color="var(--success)" value-color="var(--success)" />
          <KpiCard :index="1" label="Consumo Materia Prima" :value="fmt(data.kpis.consumoMP)" icon="mdi-fire" color="var(--warning)" value-color="var(--warning)" />
          <KpiCard :index="2" label="Total Egresos" :value="fmt(data.kpis.totalEgresos)" icon="mdi-receipt-text-outline" color="var(--indigo)" value-color="var(--indigo)" />
          <KpiCard
            :index="3"
            label="Utilidad Neta"
            :value="fmt(data.kpis.utilidadNeta)"
            icon="mdi-scale-balance"
            :color="data.kpis.utilidadNeta >= 0 ? 'var(--success)' : 'var(--error)'"
            :value-color="data.kpis.utilidadNeta >= 0 ? 'var(--success)' : 'var(--error)'"
          />
        </div>

        <!-- GRÁFICOS: de los ingresos al resultado, y (anual) resultado por mes -->
        <div v-if="pasosResultado.length > 2 || (modo === 'anual' && data.utilidadPorPeriodo?.length)" class="er-charts" :class="{ 'er-charts--dos': modo === 'anual' && pasosResultado.length > 2 }">
          <div v-if="pasosResultado.length > 2" class="er-card er-chart-card">
            <div class="er-card-header">
              <v-icon size="18" color="var(--gold)">mdi-chart-waterfall</v-icon>
              <span class="er-card-title">De los ingresos a la utilidad</span>
            </div>
            <RmWaterfall :pasos="pasosResultado" :format="fmt" />
          </div>
          <div v-if="modo === 'anual' && data.utilidadPorPeriodo?.length" class="er-card er-chart-card">
            <div class="er-card-header">
              <v-icon size="18" color="var(--indigo)">mdi-chart-bar</v-icon>
              <span class="er-card-title">Utilidad neta por mes — {{ anioSel }}</span>
            </div>
            <RmColumnChart :labels="data.periodos.map(p => p.label)" :values="data.utilidadPorPeriodo" :format="fmt" />
          </div>
        </div>

        <!-- ESTADO DE RESULTADOS -->
        <div class="er-card er-card-full">
          <div class="er-card-header">
            <v-icon size="18" color="var(--indigo)">mdi-file-chart-outline</v-icon>
            <span class="er-card-title">
              {{ modo === 'anual' ? `Estado de Resultados — ${anioSel}` : `Estado de Resultados — ${mesLabel}` }}
              <span v-if="ccostoSel" class="er-card-badge">{{ ccostoNombre }}</span>
              <span v-else class="er-card-badge">Toda la Empresa</span>
            </span>
          </div>

          <div class="er-table-wrap">
            <table class="er-table">
              <thead>
                <tr>
                  <th class="th-cuenta">CUENTA</th>
                  <th v-for="p in data.periodos" :key="p.key" class="tr">{{ p.label }}</th>
                  <th v-if="modo === 'anual'" class="tr th-total">TOTAL</th>
                  <th class="tr th-pct">% VTA</th>
                </tr>
              </thead>
              <tbody>
                <template v-for="g in data.grupos" :key="g.codigo || g.nombre">
                  <tr class="er-row-grupo-header">
                    <td :colspan="colCount">{{ g.nombre }}</td>
                  </tr>
                  <template v-if="g.cuentas.length" v-for="c in g.cuentas" :key="c.codigo">
                    <tr
                      class="er-row-cuenta er-row-expandible"
                      :class="{ 'er-row-expanded': expandedCuentas.has(c.codigo) }"
                      @click="toggleCuenta(c)"
                    >
                      <td class="td-cuenta td-indent">
                        <span class="expand-icon" :class="{ 'expand-icon--open': expandedCuentas.has(c.codigo) }">
                          <v-icon size="12">mdi-chevron-right</v-icon>
                        </span>
                        {{ c.nombre }}
                      </td>
                      <td v-for="(v, i) in c.valores" :key="i" class="tr">{{ v === 0 ? '—' : fmt(v) }}</td>
                      <td v-if="modo === 'anual'" class="tr font-weight-bold">{{ fmt(c.total) }}</td>
                      <td class="tr td-pct"></td>
                    </tr>
                    <tr v-if="expandedCuentas.has(c.codigo)" class="er-row-detalle">
                      <td :colspan="colCount" class="td-detalle-outer">
                        <div class="detalle-wrap">
                          <div v-if="loadingDetalle[c.codigo]" class="detalle-loading">
                            <v-progress-circular size="16" width="2" indeterminate color="var(--indigo)" />
                            <span>Cargando gastos...</span>
                          </div>
                          <template v-else-if="(gastosCache[c.codigo] || []).length">
                            <table class="detalle-table">
                              <thead>
                                <tr>
                                  <th>FECHA</th>
                                  <th>FACTURA</th>
                                  <th>PROVEEDOR</th>
                                  <th>CENTRO COSTO</th>
                                  <th>CONCEPTO</th>
                                  <th>FORMA PAGO</th>
                                  <th class="dt-r">TOTAL</th>
                                  <th class="dt-acc"></th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr v-for="gasto in gastosCache[c.codigo]" :key="gasto.codigo">
                                  <td class="dt-fecha">{{ fmtFecha(gasto.fecha) }}</td>
                                  <td class="dt-fac">{{ gasto.factura || '—' }}</td>
                                  <td>{{ gasto.proveedor_nombre || '—' }}</td>
                                  <td>{{ gasto.ccosto_nombre || '—' }}</td>
                                  <td class="dt-concepto">{{ gasto.concepto || '—' }}</td>
                                  <td>{{ gasto.forma_pago_nombre || '—' }}</td>
                                  <td class="dt-r">{{ fmt(gasto.total) }}</td>
                                  <td class="dt-acc">
                                    <button class="dt-edit-btn" title="Editar gasto" @click.stop="abrirEdicion(gasto)">
                                      <v-icon size="14">mdi-pencil</v-icon>
                                    </button>
                                  </td>
                                </tr>
                              </tbody>
                              <tfoot>
                                <tr class="dt-total-row">
                                  <td colspan="6" class="dt-r dt-total-label">TOTAL {{ g.cuentas.find(x => x.codigo === c.codigo)?.nombre }}</td>
                                  <td class="dt-r">{{ fmt(gastosCache[c.codigo].reduce((s, x) => s + parseFloat(x.total || 0), 0)) }}</td>
                                  <td></td>
                                </tr>
                              </tfoot>
                            </table>
                          </template>
                          <div v-else class="detalle-empty">Sin gastos registrados para este período</div>
                        </div>
                      </td>
                    </tr>
                  </template>
                  <tr v-if="!g.cuentas.length" class="er-row-cuenta">
                    <td class="td-cuenta td-indent text-dim">Sin movimientos</td>
                    <td v-for="i in data.periodos.length" :key="i" class="tr">—</td>
                    <td v-if="modo === 'anual'" class="tr">—</td>
                    <td class="tr td-pct"></td>
                  </tr>
                  <tr class="er-row-subtotal">
                    <td class="td-cuenta"></td>
                    <td v-for="(v, i) in g.subtotales" :key="i" class="tr">{{ fmt(v) }}</td>
                    <td v-if="modo === 'anual'" class="tr">{{ fmt(g.total) }}</td>
                    <td class="tr td-pct">{{ fmtPct(modo === 'anual' ? g.totalPct : g.subtotalesPct[0]) }}</td>
                  </tr>
                </template>

                <tr class="er-row-total">
                  <td class="td-cuenta">UTILIDAD NETA</td>
                  <td v-for="(v, i) in data.utilidadPorPeriodo" :key="i" class="tr">{{ fmt(v) }}</td>
                  <td v-if="modo === 'anual'" class="tr">{{ fmt(data.kpis.utilidadNeta) }}</td>
                  <td class="tr td-pct">{{ fmtPct(utilidadPct) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </template>

      <div v-else-if="!loading" class="er-empty">
        <v-icon size="56" color="var(--ink-400)">mdi-trending-up</v-icon>
        <p>Selecciona un período y presiona Actualizar para calcular el estado de resultados.</p>
      </div>

    </div>

    <!-- Modal edición de gasto desde el detalle -->
    <GestionGastosForm
      :open="editModalOpen"
      :gasto="gastoEditando"
      @update:open="editModalOpen = $event"
      @close="gastoEditando = null"
      @guardar="handleGuardadoGasto"
    />

    <!-- Overlay de carga al abrir edición -->
    <v-overlay :model-value="loadingEdit" class="d-flex align-center justify-center" scrim="rgba(0,0,0,0.3)">
      <v-progress-circular indeterminate color="white" size="36" />
    </v-overlay>

  </MainLayout>
</template>

<script setup>
import { toast } from '../../design/toast'
import { ref, computed, onMounted } from 'vue'
import MainLayout from '../../components/layouts/MainLayout.vue'
import KpiCard from '../../components/common/KpiCard.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import GestionGastosForm from '../../components/modules/contabilidad/GestionGastosForm.vue'
import RmWaterfall from '../../design/components/RmWaterfall.vue'
import RmColumnChart from '../../design/components/RmColumnChart.vue'
import { API_BASE } from '../../utils/constants.js'
import { useAuthStore } from '../../stores/auth'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import api from '../../services/api'

const authStore = useAuthStore()
const empresa = computed(() =>
  authStore.empresaCodigo || authStore.empresa || localStorage.getItem('empresaActual') || ''
)

// ── Estado ──────────────────────────────────────────────────────────────────
const loading      = ref(false)
const generandoPdf = ref(false)
const data         = ref(null)
const empresaInfo  = ref({})

// Detalle por cuenta (expandable)
const expandedCuentas  = ref(new Set())
const gastosCache      = ref({})
const loadingDetalle   = ref({})

// Edición de gasto desde el detalle
const editModalOpen  = ref(false)
const gastoEditando  = ref(null)
const loadingEdit    = ref(false)

const modo = ref('mensual')

function mesActualStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
const mesSel  = ref(mesActualStr())
const anioSel = ref(new Date().getFullYear())
const ccostoSel = ref('')
const proyectarNominaSel = ref(false)

const mesLabel = computed(() => {
  if (!mesSel.value) return ''
  const [y, m] = mesSel.value.split('-').map(Number)
  const nombres = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
  return `${nombres[m - 1]} ${y}`
})

const años = computed(() => {
  const ahora = new Date().getFullYear()
  const rango = []
  for (let i = ahora; i >= 2000; i--) {
    rango.push(i)
  }
  return rango
})

const ccostoNombre = computed(() => {
  if (!ccostoSel.value || !data.value) return ''
  const cc = (data.value.ccostosDisponibles || []).find(c => c.codigo === ccostoSel.value)
  return cc ? cc.nombre : ccostoSel.value
})

// columnas: CUENTA + períodos + (TOTAL si anual) + % VTA
const colCount = computed(() => (data.value?.periodos?.length || 1) + 1 + (modo.value === 'anual' ? 1 : 0) + 1)

const utilidadPct = computed(() => {
  if (!data.value) return null
  const vn = data.value.kpis?.ventasNetas || 0
  return vn > 0 ? (data.value.kpis.utilidadNeta / vn) * 100 : null
})

// ── Formatters ──────────────────────────────────────────────────────────────
function fmt(v) {
  return '$' + (parseFloat(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
function fmtPct(v) {
  if (v === null || v === undefined) return ''
  return `${v.toFixed(2)}%`
}
function fmtFecha(v) {
  if (!v) return ''
  // MM/DD/AAAA como en el resto de la app. Se reordena la cadena: un locale
  // decide el orden por su cuenta y 'es-*' pone el dia primero.
  const [y, m, d] = String(v).split('T')[0].split('-')
  return (y && m && d) ? `${m}/${d}/${y}` : String(v)
}

// ── Detalle por cuenta ───────────────────────────────────────────────────────
async function toggleCuenta(cuenta) {
  const codigo = cuenta.codigo
  const yaAbierto = expandedCuentas.value.has(codigo)

  // Crear nueva instancia del Set para forzar reactividad
  const next = new Set(expandedCuentas.value)
  if (yaAbierto) {
    next.delete(codigo)
    expandedCuentas.value = next
    return
  }
  next.add(codigo)
  expandedCuentas.value = next

  if (gastosCache.value[codigo] !== undefined) return // ya cargado

  loadingDetalle.value = { ...loadingDetalle.value, [codigo]: true }
  try {
    const params = new URLSearchParams({ empresa: empresa.value, cuenta: codigo })
    if (modo.value === 'mensual') params.set('mes', mesSel.value)
    else params.set('anio', String(anioSel.value))
    if (ccostoSel.value) params.set('ccosto', ccostoSel.value)

    const res = await fetch(`${API_BASE}/contabilidad/gastos/por-cuenta?${params}`)
    const j = await res.json()
    gastosCache.value = { ...gastosCache.value, [codigo]: j.success ? j.data : [] }
  } catch (e) {
    console.error('Error cargando detalle cuenta:', e)
    gastosCache.value = { ...gastosCache.value, [codigo]: [] }
  } finally {
    loadingDetalle.value = { ...loadingDetalle.value, [codigo]: false }
  }
}

// ── Edición desde el detalle ─────────────────────────────────────────────────
async function abrirEdicion(gasto) {
  loadingEdit.value = true
  try {
    const res = await fetch(`${API_BASE}/contabilidad/gastos/${gasto.codigo}?empresa=${empresa.value}`)
    const j = await res.json()
    if (j.success) {
      gastoEditando.value = j.data
      editModalOpen.value = true
    }
  } finally {
    loadingEdit.value = false
  }
}

function handleGuardadoGasto(gastoActualizado) {
  // Recalcular todo el informe: el total y la utilidad por cuenta dependen
  // del valor de este gasto, y si cambió de cuenta contable hay que
  // sacarlo de una fila y sumarlo a otra. Antes solo se corregía el
  // renglón dentro del detalle ya abierto (sin tocar los totales de
  // arriba), así que había que F5 para ver el cambio reflejado de verdad
  // — es lo mismo que hace cargar().
  toast.success('Gasto actualizado', 'Recalculando el estado de resultados…')
  cargar()
}

// ── Carga ───────────────────────────────────────────────────────────────────
// Cascada del resultado con los mismos números del informe: ingresos, cada grupo de
// egresos (signo negativo) y la utilidad neta. Solo se dibuja si cuadra exacto
// (ingresos − egresos = utilidad), así el gráfico nunca contradice a la tabla.
const pasosResultado = computed(() => {
  const d = data.value
  if (!d?.grupos?.length || !d.kpis) return []
  const egresos = d.grupos.filter(g => g.signo < 0 && Math.abs(Number(g.total) || 0) > 0.004)
  const suma = egresos.reduce((s, g) => s + (Number(g.total) || 0), 0)
  const ing = Number(d.kpis.totalIngresos) || 0
  const util = Number(d.kpis.utilidadNeta) || 0
  if (Math.abs(ing - suma - util) > 0.05) return []
  return [
    { label: 'Ingresos', value: ing, tipo: 'total' },
    ...egresos.map(g => ({ label: g.nombre, value: Number(g.total) || 0, tipo: 'resta' })),
    { label: 'Utilidad', value: util, tipo: 'resultado' },
  ]
})

async function cargar() {
  if (!empresa.value) return
  // Cerrar todos los detalles abiertos al recargar
  expandedCuentas.value = new Set()
  gastosCache.value     = {}
  loadingDetalle.value  = {}
  loading.value = true
  try {
    const params = new URLSearchParams({ empresa: empresa.value, modo: modo.value })
    if (modo.value === 'anual') params.set('anio', String(anioSel.value))
    else params.set('mes', mesSel.value)
    if (ccostoSel.value) params.set('ccosto', ccostoSel.value)
    if (proyectarNominaSel.value) params.set('proyectarNomina', '1')

    const res = await fetch(`${API_BASE}/contabilidad/estado-resultados?${params}`)
    const j   = await res.json()
    if (!j.success) throw new Error(j.error)
    data.value = j
  } catch (e) {
    console.error('estado-resultados:', e)
    data.value = null
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  cargar()
  try {
    const res = await api.get('/empresa/info', { params: { empresa: empresa.value } })
    empresaInfo.value = res.data?.data || {}
  } catch (e) {
    console.error('empresa/info:', e)
  }
})

// ── GENERAR PDF ──────────────────────────────────────────────────────────────
async function generarPDF() {
  if (!data.value) return
  generandoPdf.value = true
  try {
    const anual = modo.value === 'anual'
    const doc = new jsPDF({ orientation: anual ? 'landscape' : 'portrait', unit: 'mm', format: 'letter' })
    const PW = doc.internal.pageSize.getWidth()
    const PH = doc.internal.pageSize.getHeight()
    const ML = 10
    const MR = 10
    const TW = PW - ML - MR
    const HDR_H = 29
    const FTR_H = 9

    const C_BLACK = [0, 0, 0]
    const C_TEXT = [22, 22, 22]
    const C_MUTED = [72, 72, 72]
    const C_RULE = [0, 0, 0]
    const C_RULE_SOFT = [115, 115, 115]

    const emp = empresaInfo.value
    const empNombre = (emp.nombre || authStore.empresaNombre || 'EMPRESA').toUpperCase()
    const usuario   = authStore.userName || authStore.userNombre || 'Usuario'
    const ahora = new Date()
    const fechaHoraGen = `${String(ahora.getMonth()+1).padStart(2,'0')}/${String(ahora.getDate()).padStart(2,'0')}/${ahora.getFullYear()} ${String(ahora.getHours()).padStart(2,'0')}:${String(ahora.getMinutes()).padStart(2,'0')}`
    const TOTAL_PGS = '{total_pages_count_string}'
    let y = 0

    function drawFooter() {
      const pg = doc.internal.getCurrentPageInfo().pageNumber
      const yL = PH - FTR_H + 2
      const yTx = PH - FTR_H + 6
      doc.setDrawColor(...C_RULE_SOFT)
      doc.setLineWidth(0.18)
      doc.line(ML, yL, PW - MR, yL)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6)
      doc.setTextColor(...C_MUTED)
      doc.text(`Informe generado por ${usuario} el ${fechaHoraGen}`, ML, yTx)
      doc.text(`Pagina ${pg} de ${TOTAL_PGS}`, PW - MR, yTx, { align: 'right' })
    }

    const periodoTitulo = anual ? String(anioSel.value) : mesLabel.value
    const ccostoTitulo = ccostoSel.value ? ccostoNombre.value : 'TODA LA EMPRESA'

    function drawHeader() {
      const MT = 8
      doc.setDrawColor(...C_RULE)
      doc.setLineWidth(0.45)
      doc.line(ML, MT, PW - MR, MT)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(...C_BLACK)
      doc.text(empNombre, ML, MT + 6)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(...C_BLACK)
      doc.text('ESTADO DE RESULTADOS', PW - MR, MT + 6, { align: 'right' })

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6.5)
      doc.setTextColor(...C_TEXT)
      doc.text(ccostoTitulo, ML, MT + 11.5)
      doc.text(periodoTitulo, PW - MR, MT + 11.5, { align: 'right' })

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6)
      doc.setTextColor(...C_MUTED)
      doc.text(`Generado: ${fechaHoraGen}`, ML, MT + 16)
      doc.text(`Usuario: ${usuario}`, PW - MR, MT + 16, { align: 'right' })

      doc.setDrawColor(...C_RULE)
      doc.setLineWidth(0.32)
      doc.line(ML, MT + 19, PW - MR, MT + 19)

      y = HDR_H + 3
    }

    const headerPages = new Set()
    function ensureHeader() {
      const pg = doc.internal.getCurrentPageInfo().pageNumber
      if (!headerPages.has(pg)) { drawHeader(); headerPages.add(pg) }
    }
    drawHeader()
    headerPages.add(1)

    const d = data.value
    const nPeriodos = d.periodos.length
    const nValCols = nPeriodos + (anual ? 1 : 0)   // columnas de valores
    const nCols = 1 + nValCols + 1                  // CUENTA + valores + % VTA
    const pctColIdx = nCols - 1
    const colCuenta = TW * 0.34
    const colPct = 13
    const colValor = (TW - colCuenta - colPct) / nValCols
    const PCT_FONT = 4.5                            // 2 pts menor que la fuente de los valores (6.5)

    const columnStyles = { 0: { cellWidth: colCuenta } }
    for (let i = 1; i < pctColIdx; i++) columnStyles[i] = { cellWidth: colValor, halign: 'right' }
    columnStyles[pctColIdx] = { cellWidth: colPct, halign: 'right', fontSize: PCT_FONT, textColor: C_TEXT }

    const head = [['CUENTA', ...d.periodos.map(p => p.label), ...(anual ? ['TOTAL'] : []), '% VTA']]
    const body = []
    const subtotalRows = new Set()
    const indentPad = { top: 0.9, right: 2, bottom: 0.9, left: 9 }
    const subLine = { top: 0.25, bottom: 0.1, left: 0, right: 0 }

    for (const g of d.grupos) {
      body.push([{
        content: g.nombre, colSpan: nCols,
        styles: {
          fontStyle: 'bold',
          fillColor: false,
          textColor: C_BLACK,
          fontSize: 6.9,
          cellPadding: { top: 4.5, right: 2, bottom: 1.2, left: 0 },
          lineWidth: { bottom: 0.18 },
          lineColor: C_RULE_SOFT,
        }
      }])
      const cuentasList = g.cuentas.length ? g.cuentas : [{ nombre: 'Sin movimientos', valores: new Array(nPeriodos).fill(0), total: 0 }]
      for (const c of cuentasList) {
        body.push([
          { content: c.nombre, styles: { fillColor: false, cellPadding: indentPad } },
          ...c.valores.map(v => ({ content: v === 0 ? '-' : fmt(v), styles: { fillColor: false } })),
          ...(anual ? [{ content: fmt(c.total), styles: { fontStyle: 'bold', fillColor: false } }] : []),
          { content: '', styles: { fillColor: false } }
        ])
      }
      subtotalRows.add(body.length)
      const pctSub = anual ? g.totalPct : g.subtotalesPct[0]
      body.push([
        { content: '', styles: { fillColor: false, lineWidth: subLine, lineColor: C_RULE } },
        ...g.subtotales.map(v => ({ content: fmt(v), styles: { fontStyle: 'bold', fillColor: false, textColor: C_BLACK, cellPadding: { top: 1.25, right: 2, bottom: 1.25, left: 2 }, lineWidth: subLine, lineColor: C_RULE } })),
        ...(anual ? [{ content: fmt(g.total), styles: { fontStyle: 'bold', fillColor: false, textColor: C_BLACK, cellPadding: { top: 1.25, right: 2, bottom: 1.25, left: 2 }, lineWidth: subLine, lineColor: C_RULE } }] : []),
        { content: fmtPct(pctSub), styles: { fontStyle: 'bold', fillColor: false, textColor: C_BLACK, fontSize: PCT_FONT, cellPadding: { top: 1.25, right: 2, bottom: 1.25, left: 2 }, lineWidth: subLine, lineColor: C_RULE } }
      ])
    }

    const utilPct = d.kpis.ventasNetas > 0 ? (d.kpis.utilidadNeta / d.kpis.ventasNetas) * 100 : null
    const totalLine = { top: 0.45, bottom: 0.45, left: 0, right: 0 }
    body.push([
      { content: 'UTILIDAD NETA', styles: { fontStyle: 'bold', fontSize: 8, fillColor: false, textColor: C_BLACK, lineWidth: totalLine, lineColor: C_RULE, cellPadding: { top: 1.8, right: 2, bottom: 1.8, left: 0 } } },
      ...d.utilidadPorPeriodo.map(v => ({ content: fmt(v), styles: { fontStyle: 'bold', fontSize: 8, fillColor: false, textColor: C_BLACK, lineWidth: totalLine, lineColor: C_RULE, cellPadding: { top: 1.8, right: 2, bottom: 1.8, left: 2 } } })),
      ...(anual ? [{ content: fmt(d.kpis.utilidadNeta), styles: { fontStyle: 'bold', fontSize: 8, fillColor: false, textColor: C_BLACK, lineWidth: totalLine, lineColor: C_RULE, cellPadding: { top: 1.8, right: 2, bottom: 1.8, left: 2 } } }] : []),
      { content: fmtPct(utilPct), styles: { fontStyle: 'bold', fontSize: 6, fillColor: false, textColor: C_BLACK, lineWidth: totalLine, lineColor: C_RULE, cellPadding: { top: 1.8, right: 2, bottom: 1.8, left: 2 } } }
    ])

    autoTable(doc, {
      startY: y,
      margin: { left: ML, right: MR, top: HDR_H + 3, bottom: FTR_H + 2 },
      head,
      body,
      theme: 'plain',
      styles: { font: 'helvetica', fontSize: 6.5, textColor: C_TEXT, fillColor: false, cellPadding: { top: 0.9, right: 2, bottom: 0.9, left: 2 }, halign: 'right', lineWidth: 0 },
      headStyles: { fillColor: false, textColor: C_BLACK, fontStyle: 'bold', fontSize: 6, halign: 'right', lineWidth: { top: 0.25, bottom: 0.35 }, lineColor: C_RULE, cellPadding: { top: 1.4, right: 2, bottom: 1.4, left: 2 } },
      columnStyles,
      tableLineWidth: 0,
      didParseCell: (hd) => {
        hd.cell.styles.fillColor = false
        if (hd.column.index === 0 && hd.section === 'head') hd.cell.styles.halign = 'left'
        if (hd.column.index === 0 && hd.section === 'body' && !subtotalRows.has(hd.row.index)) hd.cell.styles.halign = 'left'
      },
      didDrawPage: () => { ensureHeader(); drawFooter() },
    })

    drawFooter()
    doc.putTotalPages(TOTAL_PGS)
    const blob = doc.output('blob')
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  } catch (e) {
    console.error('generarPDF estado-resultados:', e)
  } finally {
    generandoPdf.value = false
  }
}
</script>

<style scoped>
.er-wrap { padding: 0 0 32px; }

/* FILTROS */
.er-filtros { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }
.modo-toggle {
  display: flex; border-radius: 10px; overflow: hidden;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.12);
  background: rgb(var(--v-theme-surface));
}
.modo-btn {
  padding: 8px 16px; font-size: 12.5px; font-weight: 700; letter-spacing: 0.3px;
  color: rgba(var(--v-theme-on-surface), 0.55);
  background: transparent; border: none; cursor: pointer; transition: background-color 180ms var(--ease-out), color 180ms var(--ease-out);
}
.modo-btn + .modo-btn { border-left: 1px solid rgba(var(--v-theme-on-surface), 0.08); }
.modo-btn.active { background: var(--indigo); color: white; }

.fx-input {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.12);
  background: rgb(var(--v-theme-surface));
  border-radius: 10px; padding: 8px 12px; font-size: 13px; font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}
.fx-anio { min-width: 120px; }
.fx-select { min-width: 180px; }
.fx-check {
  display: flex; align-items: center; gap: 7px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.12);
  background: rgb(var(--v-theme-surface));
  border-radius: 10px; padding: 8px 12px; font-size: 12px; font-weight: 600;
  color: rgb(var(--v-theme-on-surface)); cursor: pointer; white-space: nowrap;
}
.fx-check input[type="checkbox"] { width: 15px; height: 15px; cursor: pointer; accent-color: var(--indigo); }

/* AVISO */
.er-warning {
  display: flex; align-items: center; gap: 10px;
  background: var(--error-wash); border: 1px solid color-mix(in srgb, var(--error) 25%, transparent);
  color: rgb(var(--v-theme-on-surface)); border-radius: 10px;
  padding: 12px 16px; font-size: 13px; margin-bottom: 18px;
}

/* LOADING / EMPTY */
.er-loading, .er-empty {
  display: flex; flex-direction: column; align-items: center; gap: 16px;
  padding: 80px 0; color: rgba(var(--v-theme-on-surface), 0.5); font-size: 14px;
}

/* KPIs */
.er-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin-bottom: 20px; }

/* CARDS */
.er-card {
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  border-radius: 12px; padding: 18px 20px; margin-bottom: 18px;
}
.er-card-full { width: 100%; }
.er-card-header { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
.er-card-title { font-size: 13.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px; color: rgb(var(--v-theme-on-surface)); flex: 1; display: flex; align-items: center; gap: 8px; }
.er-card-badge {
  font-size: 10.5px; font-weight: 700; padding: 3px 9px; border-radius: 10px;
  background: var(--indigo-wash); color: var(--indigo); white-space: nowrap; text-transform: none;
}

/* TABLA ESTADO DE RESULTADOS (estilo limpio, compacto, tipo hoja contable) */
.er-table-wrap { overflow-x: auto; }
.er-table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.er-table thead th {
  text-align: right; font-size: 9.5px; font-weight: 800; letter-spacing: 0.4px;
  color: rgba(var(--v-theme-on-surface), 0.5); text-transform: uppercase;
  padding: 5px 8px; border-bottom: 2px solid rgba(var(--v-theme-on-surface), 0.15);
  white-space: nowrap;
}
.th-cuenta { text-align: left !important; width: 100%; }
.th-total { color: var(--indigo) !important; }
.er-table td { padding: 2.5px 8px; white-space: nowrap; line-height: 1.3; }
/* La columna CUENTA absorbe el ancho sobrante; valores y % quedan juntos a la derecha */
.er-table thead th:not(.th-cuenta),
.er-table td:not(.td-cuenta) { width: 1px; }
/* % pegado al valor de la izquierda */
.th-pct, .td-pct { padding-left: 2px !important; }
.er-table .tr { text-align: right; }
.td-cuenta { color: rgb(var(--v-theme-on-surface)); text-align: left; white-space: normal; }
.td-indent { padding-left: 24px !important; }
.text-dim { color: rgba(var(--v-theme-on-surface), 0.4); font-style: italic; }

.er-row-grupo-header td {
  font-weight: 800; font-size: 10.5px; letter-spacing: 0.5px; text-transform: uppercase;
  color: var(--indigo); padding: 16px 8px 4px;
  border-bottom: 1px solid var(--indigo-wash);
}
.er-row-cuenta td { border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.04); }
.er-row-subtotal td {
  font-weight: 700; background: transparent;
  padding: 3.5px 8px;
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.15);
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
/* Columna % sobre venta: fuente 2px más pequeña que los valores, alineada al final */
.th-pct { color: rgba(var(--v-theme-on-surface), 0.45) !important; }
.td-pct { font-size: 9.5px; color: rgba(var(--v-theme-on-surface), 0.5); text-align: right; }
.er-row-subtotal .td-pct { color: var(--indigo); font-weight: 700; }
.er-row-total .td-pct { color: rgba(255,255,255,0.85); }
.er-row-total td {
  background: var(--indigo); color: white; font-weight: 800; font-size: 14px;
  padding: 12px 10px;
}

.badge-info {
  background: var(--info-wash); color: var(--info);
  font-size: 9.5px; font-weight: 700; padding: 2px 7px; border-radius: 8px; margin-left: 6px;
  text-transform: uppercase;
}

/* FILAS EXPANDIBLES */
.er-row-expandible { cursor: pointer; }
.er-row-expandible:hover td { background: rgba(var(--v-theme-on-surface), 0.025); }
.er-row-expanded td { background: var(--indigo-wash) !important; }

.expand-icon {
  display: inline-flex; align-items: center; margin-right: 3px;
  color: rgba(var(--v-theme-on-surface), 0.35);
  transition: transform 160ms var(--ease-out), color 160ms;
  transform-origin: center;
}
.expand-icon--open { transform: rotate(90deg); color: var(--indigo); }

/* FILA DE DETALLE */
.er-row-detalle td { padding: 0 !important; border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08); }
.td-detalle-outer { background: rgba(var(--v-theme-on-surface), 0.015); }

.detalle-wrap {
  padding: 10px 20px 12px 36px;
  border-left: 3px solid var(--indigo);
}

.detalle-loading {
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; color: rgba(var(--v-theme-on-surface), 0.5); padding: 8px 0;
}

.detalle-empty {
  font-size: 11.5px; color: rgba(var(--v-theme-on-surface), 0.4);
  font-style: italic; padding: 6px 0;
}

/* MINI-TABLA DE GASTOS */
.detalle-table {
  width: 100%; border-collapse: collapse; font-size: 11px;
}
.detalle-table thead th {
  text-align: left; font-size: 9px; font-weight: 800; letter-spacing: 0.4px;
  text-transform: uppercase; color: rgba(var(--v-theme-on-surface), 0.45);
  padding: 4px 8px; border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.1);
  white-space: nowrap;
}
.detalle-table thead th.dt-r { text-align: right; }
.detalle-table tbody tr { border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.04); }
.detalle-table tbody tr:hover { background: rgba(var(--v-theme-on-surface), 0.02); }
.detalle-table tbody td {
  padding: 4px 8px;
  color: rgb(var(--v-theme-on-surface));
  white-space: nowrap;
}
.detalle-table tfoot td { padding: 5px 8px; }
.dt-acc { width: 28px; padding: 0 4px !important; }
.dt-edit-btn {
  display: flex; align-items: center; justify-content: center;
  width: 22px; height: 22px; border-radius: 4px; border: none;
  background: transparent; cursor: pointer; opacity: 0;
  color: var(--ink-400); transition: opacity 0.15s, background 0.15s;
}
.detalle-table tbody tr:hover .dt-edit-btn { opacity: 1; }
.dt-edit-btn:hover { background: rgba(var(--v-theme-on-surface), 0.08); color: var(--indigo); }
.dt-r { text-align: right; }
.dt-fecha { color: rgba(var(--v-theme-on-surface), 0.6); min-width: 70px; }
.dt-fac { font-weight: 600; color: var(--indigo); font-size: 10px; }
.dt-concepto { white-space: normal; max-width: 220px; }

.dt-total-row { border-top: 1px solid rgba(var(--v-theme-on-surface), 0.15); }
.dt-total-label {
  font-weight: 700; font-size: 10px;
  color: rgba(var(--v-theme-on-surface), 0.6);
  text-transform: uppercase; letter-spacing: 0.3px;
}
.dt-total-row td:last-child {
  font-weight: 800; color: var(--indigo); font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

/* ═══════════ Rediseño premium (tokens en src/design) ═══════════ */
.er-filtros { gap: 10px; margin-bottom: 22px; padding: 10px; border-radius: 16px; background: var(--rm-surface); box-shadow: var(--rm-e1); }
.modo-toggle {
  position: relative; display: grid; grid-template-columns: 1fr 1fr;
  padding: 3px; border: 0; border-radius: 11px; overflow: visible;
  background: var(--rm-surface-sunken); box-shadow: inset 0 0 0 1px var(--rm-hairline);
}
.modo-ind {
  position: absolute; top: 3px; bottom: 3px; left: 3px; width: calc(50% - 3px);
  border-radius: 9px; background: var(--rm-surface);
  box-shadow: var(--rm-e2);
  transition: transform var(--rm-d-tab) var(--rm-spring-soft);
}
.modo-toggle[data-modo="anual"] .modo-ind { transform: translateX(100%); }
.modo-btn { position: relative; z-index: 1; padding: 7px 13px; border-radius: 9px; color: var(--rm-ink-3); transition: color var(--rm-d-tab) var(--rm-ease-out); }
.modo-btn + .modo-btn { border-left: 0; }
.modo-btn.active { background: transparent; color: var(--rm-ink); }
.modo-btn:focus-visible { outline: 2px solid var(--rm-focus-ring); outline-offset: 1px; }
.fx-select { min-width: 150px; }
.fx-input, .fx-check {
  border: 0; border-radius: 11px; background: var(--rm-surface-sunken); color: var(--rm-ink);
  box-shadow: inset 0 0 0 1px var(--rm-hairline);
  transition: box-shadow var(--rm-d-field) var(--rm-ease-out), background-color var(--rm-d-field) var(--rm-ease-out);
}
.fx-input:hover, .fx-check:hover { box-shadow: inset 0 0 0 1px var(--rm-hairline-strong); }
.fx-input:focus { outline: none; background: var(--rm-surface); box-shadow: inset 0 0 0 1.5px var(--rm-accent), var(--rm-focus); }
.fx-check input[type="checkbox"] { accent-color: var(--gold); }
.er-warning {
  border: 0; border-radius: 13px; padding: 12px 16px;
  background: color-mix(in srgb, var(--warning) 7%, var(--rm-surface));
  box-shadow: inset 3px 0 0 var(--warning), var(--rm-e1);
  animation: rm-rise 420ms var(--rm-ease-out) both;
}
.er-loading { display: block; padding: 0; }
.er-skel-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin-bottom: 20px; }
.er-skel-kpi, .er-skel-card { background: var(--rm-surface); border-radius: var(--rm-r-lg); padding: 18px; box-shadow: var(--rm-e1); }
.er-skel-line { display: flex; justify-content: space-between; gap: 20px; padding: 6px 0; }
.er-loading-txt { text-align: center; margin-top: 14px; font-size: 12.5px; color: var(--rm-ink-4); }

.er-charts { display: grid; grid-template-columns: 1fr; gap: 16px; margin-bottom: 18px; }
.er-charts--dos { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); }
@media (max-width: 1100px) { .er-charts--dos { grid-template-columns: 1fr; } }
.er-chart-card { margin-bottom: 0 !important; }
.er-chart-card .er-card-header { margin-bottom: 30px; }

.er-card { border: 0; border-radius: var(--rm-r-lg); box-shadow: var(--rm-e2), var(--rm-inner-hi); padding: 18px 20px; background: var(--rm-surface); }
.er-card-title { font-size: 12.5px; letter-spacing: 0.06em; color: var(--rm-ink); }
.er-card-badge { background: var(--rm-accent-wash); color: var(--rm-accent-strong); }

/* Hoja contable: compacta a propósito (densidad), con jerarquía más clara */
.er-table { font-size: 12px; font-variant-numeric: tabular-nums; }
.er-table thead th { color: var(--rm-ink-3); border-bottom: 1px solid var(--rm-hairline-strong); padding: 8px 10px; letter-spacing: 0.08em; }
.er-table td { padding: 5px 10px; }
.er-row-grupo-header td { color: var(--rm-accent-strong); padding: 18px 10px 6px; border-bottom: 1px solid var(--rm-hairline); background: transparent !important; letter-spacing: 0.1em; }
.er-row-cuenta td { border-bottom: 1px solid var(--rm-grid-line); transition: background-color var(--rm-d-hover) var(--rm-ease-out); }
.er-row-expandible:hover td { background: var(--rm-surface-hover); }
.er-row-expanded td { background: var(--rm-accent-wash) !important; }
.er-row-subtotal td { background: color-mix(in srgb, var(--rm-surface-sunken) 70%, transparent) !important; border-top: 1px solid var(--rm-hairline-strong); color: var(--rm-ink); }
.er-row-subtotal .td-pct { color: var(--rm-accent-strong); }
.er-row-total td {
  background: linear-gradient(90deg, #1f1a13, #2a2116) !important; color: #fff; font-size: 14px; font-weight: 800; padding: 14px 12px;
  letter-spacing: -0.01em;
}
.er-row-total td:first-child { border-radius: 12px 0 0 12px; }
.er-row-total td:last-child { border-radius: 0 12px 12px 0; }
.expand-icon { transition: transform var(--rm-d-tab) var(--rm-spring) !important; }
.detalle-wrap { animation: rm-rise-sm 360ms var(--rm-ease-out) both; }
.dt-edit-btn { transition: transform var(--rm-d-tab) var(--rm-spring), background-color var(--rm-d-hover) !important; }
.dt-edit-btn:hover { transform: scale(1.12); }
</style>
