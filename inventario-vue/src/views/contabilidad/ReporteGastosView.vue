<template>
  <MainLayout>
    <div class="lista-std rg-std">
    <PageHeader
      title="Reporte de Gastos"
      description="Análisis detallado agrupado por cuenta contable"
      :crumbs="['Contabilidad', 'Reportes', 'Reporte de Gastos']"
    >
      <template #actions>
        <v-btn
          v-if="gastos.length > 0"
          size="large"
          color="primary"
          variant="flat"
          prepend-icon="mdi-file-pdf-box"
          :loading="generandoPdf"
          @click="generarPDF"
        >
          Generar PDF
        </v-btn>
      </template>
    </PageHeader>

    <!-- ── PANEL DE FILTROS MODERNO ───────────────────────────────── -->
    <div class="filters-panel-modern mb-6">
      <div class="filters-header">
        <div class="filters-title-group">
          <v-icon size="20" color="var(--indigo)">mdi-filter-outline</v-icon>
          <h3 class="filters-title">Filtros de Búsqueda</h3>
        </div>
        <span class="filters-subtitle">Selecciona los parámetros para consultar gastos</span>
      </div>

      <div class="filters-grid-modern">

        <!-- Fechas -->
        <div class="filter-group-modern dates-group-modern">
          <label class="filter-label-modern">
            <v-icon size="16" color="var(--indigo)">mdi-calendar-range</v-icon>
            <span>Período</span>
          </label>
          <div class="dates-row-modern">
            <div class="date-input-wrapper">
              <CampoFecha v-model="filtros.fechaInicial" class="date-input-modern" title="Fecha inicial" />
              <v-icon size="14" color="rgba(var(--v-theme-on-surface), 0.4)" class="input-icon">mdi-calendar</v-icon>
            </div>
            <div class="dates-separator">
              <v-icon size="14" color="rgba(var(--v-theme-on-surface), 0.3)">mdi-arrow-right</v-icon>
            </div>
            <div class="date-input-wrapper">
              <CampoFecha v-model="filtros.fechaFinal" class="date-input-modern" title="Fecha final" />
              <v-icon size="14" color="rgba(var(--v-theme-on-surface), 0.4)" class="input-icon">mdi-calendar</v-icon>
            </div>
          </div>
        </div>

        <!-- Proveedor -->
        <div class="filter-group-modern">
          <label class="filter-label-modern">
            <v-icon size="16" color="var(--success)">mdi-truck-outline</v-icon>
            <span>Proveedor</span>
          </label>
          <div class="select-wrapper">
            <select v-model="filtros.proveedor" class="filter-select-modern">
              <option value="">TODOS LOS PROVEEDORES</option>
              <option v-for="p in proveedores" :key="p.codigo" :value="p.codigo">
                {{ p.nombre }}
              </option>
            </select>
            <v-icon size="16" color="var(--success)" class="select-icon">mdi-chevron-down</v-icon>
          </div>
        </div>

        <!-- Cuenta Bancaria -->
        <div class="filter-group-modern">
          <label class="filter-label-modern">
            <v-icon size="16" color="var(--gold)">mdi-bank-outline</v-icon>
            <span>Cuenta Bancaria</span>
          </label>
          <div class="select-wrapper">
            <select v-model="filtros.cuentaBancaria" class="filter-select-modern">
              <option value="">TODAS LAS CUENTAS</option>
              <option v-for="cb in cuentasBancarias" :key="cb.codigo" :value="cb.codigo">
                {{ cb.nombre_cta }}
              </option>
            </select>
            <v-icon size="16" color="var(--gold)" class="select-icon">mdi-chevron-down</v-icon>
          </div>
        </div>

        <!-- Cuenta Contable -->
        <div class="filter-group-modern">
          <label class="filter-label-modern">
            <v-icon size="16" color="var(--indigo)">mdi-book-outline</v-icon>
            <span>Cuenta Contable</span>
          </label>
          <div class="select-wrapper">
            <select v-model="filtros.cuentaContable" class="filter-select-modern">
              <option value="">TODAS LAS CUENTAS</option>
              <option v-for="c in cuentasContables" :key="c.codigo" :value="c.codigo">
                {{ c.nombre_cta || c.nombre || c.cuenta }}
              </option>
            </select>
            <v-icon size="16" color="var(--indigo)" class="select-icon">mdi-chevron-down</v-icon>
          </div>
        </div>

        <!-- Centro de Costo -->
        <div class="filter-group-modern">
          <label class="filter-label-modern">
            <v-icon size="16" color="var(--info)">mdi-office-building-outline</v-icon>
            <span>Centro de Costo</span>
          </label>
          <div class="select-wrapper">
            <select v-model="filtros.ccosto" class="filter-select-modern">
              <option value="">TODOS LOS CENTROS</option>
              <option v-for="c in centrosCostos" :key="c.codigo" :value="c.codigo">
                {{ c.nombre || c.codigo }}
              </option>
            </select>
            <v-icon size="16" color="var(--info)" class="select-icon">mdi-chevron-down</v-icon>
          </div>
        </div>

        <!-- Botón consultar mejorado -->
        <div class="filters-actions">
          <button class="btn-consultar-modern" :disabled="loading" @click="consultar">
            <span class="btn-icon" v-if="!loading">
              <v-icon size="18">mdi-magnify</v-icon>
            </span>
            <span class="btn-icon" v-else>
              <v-progress-circular size="16" width="2" indeterminate color="white" />
            </span>
            <span class="btn-text">{{ loading ? 'Consultando...' : 'Consultar' }}</span>
          </button>
        </div>

      </div>

      <!-- Comparar con período anterior -->
      <div class="compare-row-modern">
        <label class="compare-toggle">
          <input v-model="comparar" type="checkbox" />
          <span>Comparar con período anterior</span>
        </label>
        <select v-if="comparar" v-model="modoComparacion" class="compare-select">
          <option value="anterior">Período inmediatamente anterior</option>
          <option value="año">Mismo período, año pasado</option>
        </select>
      </div>
    </div>

    <!-- ── KPI CARDS ──────────────────────────────────────────────── -->
    <div v-if="gastos.length > 0" class="kpi-row mb-5">
      <KpiCard :index="0" label="Total Registros" :value="gastos.length" icon="mdi-receipt-text-outline" color="var(--indigo)" />
      <div class="kpi-with-delta">
        <KpiCard :index="1" label="Total Período" :value="formatMoneda(totalGeneral)" icon="mdi-cash-multiple" color="var(--success)" />
        <div v-if="comparar && comparacionLista" class="delta-badge" :class="deltaClase">
          <v-icon size="13">{{ deltaIcono }}</v-icon>
          <span>{{ deltaTexto }}</span>
          <span class="delta-vs">vs {{ formatMoneda(totalGeneralAnterior) }}</span>
        </div>
        <div v-else-if="comparar && comparandoLoading" class="delta-badge delta-loading">
          <v-progress-circular indeterminate size="11" width="2" />
        </div>
      </div>
      <KpiCard :index="2" label="Cuentas Contables" :value="grupos.length" icon="mdi-book-outline" color="var(--gold)" />
    </div>

    <!-- ── DATOS: TABLAS MODERNAS ───────────────────────────────────── -->
    <!-- Consultando por primera vez: esqueleto en vez de espera en blanco -->
    <div v-if="loading && gastos.length === 0" class="rg-skel" aria-busy="true" aria-label="Consultando gastos">
      <div class="rg-skel-card">
        <span class="rm-skel rm-skel--title" style="width:28%"></span>
        <div v-for="n in 4" :key="n" class="rg-skel-bar">
          <span class="rm-skel rm-skel--text" :style="{ width: (30 + n * 12) + '%' }"></span>
          <span class="rm-skel" style="height:6px;border-radius:99px"></span>
        </div>
      </div>
      <div v-for="n in 2" :key="'g' + n" class="rg-skel-card">
        <span class="rm-skel rm-skel--title" style="width:40%"></span>
        <div v-for="m in 4" :key="m" class="rg-skel-line">
          <span class="rm-skel rm-skel--text" style="width:12%"></span>
          <span class="rm-skel rm-skel--text" style="width:38%"></span>
          <span class="rm-skel rm-skel--text" style="width:14%"></span>
        </div>
      </div>
    </div>

    <div v-if="gastos.length > 0" class="data-section-modern" :class="{ 'is-loading': loading }">
      <!-- Distribución: cuánto pesa cada cuenta contable en el período -->
      <div v-if="grupos.length > 1" class="rg-dist-card">
        <div class="rg-dist-head">
          <div>
            <p class="rg-dist-eyebrow">Distribución del período</p>
            <h3 class="rg-dist-title">Gasto por cuenta contable</h3>
          </div>
          <div class="rg-dist-total">
            <span>Total</span>
            <b v-rm-count>{{ formatMoneda(totalGeneral) }}</b>
          </div>
        </div>
        <RmBarList
          :items="grupos.map((g, i) => ({ key: g.cuenta, label: g.cuenta_nombre, value: g.subtotal, meta: `${g.items.length} gasto${g.items.length !== 1 ? 's' : ''}`, color: COLORES_DIST[i % COLORES_DIST.length] }))"
          :format="formatMoneda"
          show-share
        />
      </div>

      <div v-for="(grupo, idx) in grupos" :key="grupo.cuenta" class="grupo-block-modern" :style="{ '--stagger': idx * 50 + 'ms' }">

        <!-- Encabezado de grupo animado -->
        <div class="grupo-header-modern">
          <div class="grupo-header-left-modern">
            <div class="cuenta-badge-modern">{{ grupo.cuenta }}</div>
            <div class="grupo-info">
              <span class="cuenta-nombre-modern">{{ grupo.cuenta_nombre }}</span>
              <span class="grupo-count-modern">{{ grupo.items.length }} gasto{{ grupo.items.length !== 1 ? 's' : '' }}</span>
            </div>
          </div>
          <div v-rm-count class="grupo-subtotal-pill">{{ formatMoneda(grupo.subtotal) }}</div>
        </div>

        <!-- Tabla moderna -->
        <div class="tabla-wrapper-modern">
          <table class="preview-table-modern">
            <colgroup>
              <col style="width: 100px" />
              <col style="width: 100px" />
              <col style="width: 14%" />
              <col style="width: 120px" />
              <col style="width: 150px" />
              <col style="width: 110px" />
              <col style="width: 110px" />
            </colgroup>
            <thead>
              <tr class="table-header-modern">
                <th class="th-left">CÓDIGO</th>
                <th class="th-center">FECHA</th>
                <th class="th-left">PROVEEDOR</th>
                <th class="th-left">CONCEPTO</th>
                <th class="th-center">FORMA PAGO</th>
                <th class="th-center">C. COSTO</th>
                <th class="th-right">VALOR</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(g, rowIdx) in grupo.items" :key="g.codigo" class="table-row-modern" :style="{ '--row-delay': rowIdx * 30 + 'ms' }">
                <td class="td-left">
                  <span class="badge-codigo-moderno">{{ g.codigo }}</span>
                </td>
                <td class="td-center td-date">{{ formatFecha(g.fecha) }}</td>
                <td class="td-left td-provider">
                  <span class="provider-name">{{ (!g.proveedor || g.proveedor === '0') ? '-' : (g.proveedor_nombre || g.proveedor) }}</span>
                </td>
                <td class="td-left td-concept">{{ g.concepto || '-' }}</td>
                <td class="td-center">
                  <span class="badge-pill">{{ g.forma_pago_nombre || g.forma_pago || '-' }}</span>
                </td>
                <td class="td-center">
                  <span class="badge-pill-secondary">{{ g.ccosto_nombre || g.ccosto || '-' }}</span>
                </td>
                <td class="td-right td-amount">
                  <strong class="amount-value">{{ formatMoneda(g.total) }}</strong>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="subtotal-row-modern">
                <td colspan="6" class="subtotal-label-modern">
                  SUBTOTAL <strong>{{ grupo.cuenta_nombre.toUpperCase() }}</strong>
                </td>
                <td class="subtotal-value-modern">
                  <strong>{{ formatMoneda(grupo.subtotal) }}</strong>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

      </div>

      <!-- Total General mejorado -->
      <div class="total-general-modern">
        <div class="tg-content">
          <span class="tg-label-modern">TOTAL GENERAL</span>
          <span v-rm-count class="tg-value-modern">{{ formatMoneda(totalGeneral) }}</span>
        </div>
        <div v-if="comparar && comparacionLista" class="delta-badge delta-badge-footer" :class="deltaClase">
          <v-icon size="13">{{ deltaIcono }}</v-icon>
          <span>{{ deltaTexto }}</span>
          <span class="delta-vs">{{ etiquetaPeriodoAnterior }}: {{ formatMoneda(totalGeneralAnterior) }}</span>
        </div>
      </div>

    </div>

    <!-- ── EMPTY STATE ────────────────────────────────────────────── -->
    <div v-else-if="consultado && !loading" class="empty-state">
      <v-icon size="52" color="rgba(var(--v-theme-on-surface),0.15)">mdi-file-search-outline</v-icon>
      <p class="empty-title">Sin resultados</p>
      <p class="empty-sub">No se encontraron gastos con los filtros seleccionados.</p>
    </div>

    <!-- ── INICIAL STATE ──────────────────────────────────────────── -->
    <div v-else-if="!consultado && !loading" class="initial-state">
      <div class="initial-card">
        <v-icon size="48" color="var(--gold)" class="mb-3">mdi-filter-outline</v-icon>
        <p class="initial-title">Selecciona los filtros y presiona <strong>Consultar</strong></p>
        <p class="initial-sub">El reporte se generará agrupado por cuenta contable</p>
      </div>
    </div>

  </div>
  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import MainLayout from '../../components/layouts/MainLayout.vue'
import KpiCard from '../../components/common/KpiCard.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import { useAuthStore } from '../../stores/auth'
import { proveedoresService } from '../../services/proveedores.service'
import { cuentasBancariasService } from '../../services/cuentasbancarias.service'
import { cuentasContablesService } from '../../services/cuentascontables.service'
import { gestionGastosService } from '../../services/gestiongastos.service'
import { formatMoneda, formatFecha } from '../../utils/formatters'
import RmBarList from '../../design/components/RmBarList.vue'

// Paleta de la distribución por cuenta (colores del sistema, en orden).
const COLORES_DIST = ['#FFB800', '#171717', '#C88A00', '#71717A', '#E0A200', '#3F3F46', '#FFD15C', '#A1A1AA']
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const auth = useAuthStore()

// ── Fecha inicial = primer día del mes actual ──────────────────────
const hoy = new Date()
const primerDiaMes = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-01`
const ultimoDiaMes = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate()).padStart(2, '0')}`

const filtros = ref({
  fechaInicial: primerDiaMes,
  fechaFinal: ultimoDiaMes,
  proveedor: '',
  cuentaBancaria: '',
  cuentaContable: '',
  ccosto: '',
})

const proveedores         = ref([])
const cuentasBancarias    = ref([])
const cuentasContables    = ref([])
const centrosCostos       = ref([])
const gastos              = ref([])
const loading             = ref(false)
const generandoPdf        = ref(false)
const consultado          = ref(false)
const empresaInfo         = ref({})

// ── Cargar listas de selectores al montar ────────────────────────
onMounted(async () => {
  try {
    const api = (await import('../../services/api')).default
    const [prov, cb, cc, emp, ccos] = await Promise.all([
      proveedoresService.getProveedores({ limit: 2000 }),
      cuentasBancariasService.getCuentas({ limit: 500 }),
      cuentasContablesService.getCuentasContables({ limit: 500 }),
      api.get('/empresa/info', { params: { empresa: auth.empresa } }),
      api.get('/ccostos', { params: { empresa: auth.empresa } }),
    ])
    proveedores.value      = Array.isArray(prov)      ? prov      : (prov.data      || [])
    cuentasBancarias.value = Array.isArray(cb)        ? cb        : (cb.data        || [])
    cuentasContables.value = Array.isArray(cc)        ? cc        : (cc.data        || [])
    empresaInfo.value      = emp.data?.data || {}
    const listaCc = ccos.data?.data || ccos.data || []
    centrosCostos.value    = Array.isArray(listaCc) ? listaCc : []
  } catch (err) {
    console.error('Error cargando opciones:', err)
  }
})

// ── Consultar datos ──────────────────────────────────────────────
async function consultar() {
  if (!filtros.value.fechaInicial || !filtros.value.fechaFinal) return
  loading.value = true
  consultado.value = true
  try {
    const params = {
      empresa: auth.empresa,
      fechaInicial: filtros.value.fechaInicial,
      fechaFinal: filtros.value.fechaFinal,
    }
    if (filtros.value.proveedor)      params.proveedor      = filtros.value.proveedor
    if (filtros.value.cuentaBancaria) params.cuentaBancaria = filtros.value.cuentaBancaria
    if (filtros.value.cuentaContable) params.cuentaContable = filtros.value.cuentaContable
    if (filtros.value.ccosto)         params.ccosto         = filtros.value.ccosto

    const res = await gestionGastosService.getReporte(params)
    gastos.value = res.gastos || res.data || []
  } catch (err) {
    console.error('Error al consultar reporte:', err)
    gastos.value = []
  } finally {
    loading.value = false
  }
  if (comparar.value) await consultarComparacion()
}

// ── Comparación con período anterior ──────────────────────────────
const comparar          = ref(false)
const modoComparacion    = ref('anterior') // 'anterior' | 'año'
const gastosAnterior     = ref([])
const comparandoLoading  = ref(false)
const comparacionLista   = ref(false)

function parseYMD(s) {
  const [y, m, d] = s.split('-').map(Number)
  return { y, m, d }
}
function toYMD(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`
}
function addDiasUTC(ymd, dias) {
  const { y, m, d } = parseYMD(ymd)
  const dt = new Date(Date.UTC(y, m - 1, d))
  dt.setUTCDate(dt.getUTCDate() + dias)
  return toYMD(dt)
}
function addAniosUTC(ymd, anios) {
  const { y, m, d } = parseYMD(ymd)
  return toYMD(new Date(Date.UTC(y + anios, m - 1, d)))
}

const rangoAnterior = computed(() => {
  const { fechaInicial, fechaFinal } = filtros.value
  if (modoComparacion.value === 'año') {
    return { fechaInicial: addAniosUTC(fechaInicial, -1), fechaFinal: addAniosUTC(fechaFinal, -1) }
  }
  const { y: y1, m: m1, d: d1 } = parseYMD(fechaInicial)
  const { y: y2, m: m2, d: d2 } = parseYMD(fechaFinal)
  const dias = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000)
  const finAnt = addDiasUTC(fechaInicial, -1)
  const iniAnt = addDiasUTC(finAnt, -dias)
  return { fechaInicial: iniAnt, fechaFinal: finAnt }
})

const etiquetaPeriodoAnterior = computed(() =>
  modoComparacion.value === 'año' ? 'Mismo período año pasado' : 'Período anterior'
)

async function consultarComparacion() {
  if (!filtros.value.fechaInicial || !filtros.value.fechaFinal) return
  comparandoLoading.value = true
  comparacionLista.value = false
  try {
    const { fechaInicial, fechaFinal } = rangoAnterior.value
    const params = { empresa: auth.empresa, fechaInicial, fechaFinal }
    if (filtros.value.proveedor)      params.proveedor      = filtros.value.proveedor
    if (filtros.value.cuentaBancaria) params.cuentaBancaria = filtros.value.cuentaBancaria
    if (filtros.value.cuentaContable) params.cuentaContable = filtros.value.cuentaContable
    // El periodo anterior tiene que traerse con el MISMO centro de costo; si no,
    // se compararia una sede contra la empresa entera.
    if (filtros.value.ccosto)         params.ccosto         = filtros.value.ccosto
    const res = await gestionGastosService.getReporte(params)
    gastosAnterior.value = res.gastos || res.data || []
    comparacionLista.value = true
  } catch (err) {
    console.error('Error al consultar comparación:', err)
    gastosAnterior.value = []
  } finally {
    comparandoLoading.value = false
  }
}

const totalGeneralAnterior = computed(() =>
  gastosAnterior.value.reduce((s, g) => s + (parseFloat(g.total) || 0), 0)
)

const deltaPct = computed(() => {
  if (!comparacionLista.value) return null
  if (totalGeneralAnterior.value === 0) return totalGeneral.value > 0 ? 100 : 0
  return ((totalGeneral.value - totalGeneralAnterior.value) / totalGeneralAnterior.value) * 100
})

const deltaClase = computed(() => {
  if (deltaPct.value === null) return ''
  return deltaPct.value > 0 ? 'delta-up' : deltaPct.value < 0 ? 'delta-down' : 'delta-flat'
})
const deltaIcono = computed(() => {
  if (deltaPct.value === null) return 'mdi-minus'
  return deltaPct.value > 0 ? 'mdi-arrow-up-bold' : deltaPct.value < 0 ? 'mdi-arrow-down-bold' : 'mdi-minus'
})
const deltaTexto = computed(() => {
  if (deltaPct.value === null) return ''
  const signo = deltaPct.value > 0 ? '+' : ''
  return `${signo}${deltaPct.value.toFixed(1)}%`
})

// Consultar de nuevo la comparación si el usuario activa el switch o
// cambia el modo después de ya tener resultados en pantalla.
watch([comparar, modoComparacion], ([val]) => {
  if (val && consultado.value && gastos.value.length > 0) consultarComparacion()
})

// ── Agrupar por cuenta contable ──────────────────────────────────
const grupos = computed(() => {
  const map = new Map()
  for (const g of gastos.value) {
    const key = g.cuenta || 'SIN-CUENTA'
    if (!map.has(key)) {
      map.set(key, {
        cuenta: g.cuenta || 'S/C',
        cuenta_nombre: g.cuenta_nombre || g.cuenta || 'Sin Cuenta Contable',
        items: [],
        subtotal: 0,
      })
    }
    const grp = map.get(key)
    grp.items.push(g)
    grp.subtotal += parseFloat(g.total) || 0
  }
  return Array.from(map.values()).sort((a, b) => a.cuenta.localeCompare(b.cuenta))
})

const totalGeneral = computed(() => grupos.value.reduce((s, g) => s + g.subtotal, 0))
const totalImpuestos = computed(() => gastos.value.reduce((s, g) => s + (parseFloat(g.impuestos) || 0), 0))

// ── Etiquetas descriptivas de los filtros ────────────────────────
function filtroProveedorLabel() {
  if (!filtros.value.proveedor) return 'TODOS LOS PROVEEDORES'
  const p = proveedores.value.find(x => x.codigo === filtros.value.proveedor)
  return p ? p.nombre : filtros.value.proveedor
}
function filtroBancoLabel() {
  if (!filtros.value.cuentaBancaria) return 'TODAS LAS CUENTAS BANCARIAS'
  const cb = cuentasBancarias.value.find(x => x.codigo === filtros.value.cuentaBancaria)
  return cb ? cb.nombre_cta : filtros.value.cuentaBancaria
}
function filtroCuentaLabel() {
  if (!filtros.value.cuentaContable) return 'TODAS LAS CUENTAS CONTABLES'
  const cc = cuentasContables.value.find(x => x.codigo === filtros.value.cuentaContable)
  return cc ? cc.cuenta : filtros.value.cuentaContable
}
function filtroCcostoLabel() {
  if (!filtros.value.ccosto) return 'TODOS LOS CENTROS'
  const c = centrosCostos.value.find(x => x.codigo === filtros.value.ccosto)
  return c ? (c.nombre || c.codigo) : filtros.value.ccosto
}

// ── GENERAR PDF ──────────────────────────────────────────────────
async function generarPDF() {
  if (grupos.value.length === 0) return
  generandoPdf.value = true

  try {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' })
    const PW  = doc.internal.pageSize.getWidth()   // 279mm
    const PH  = doc.internal.pageSize.getHeight()  // 216mm
    const ML  = 8
    const MR  = 8
    const TW  = PW - ML - MR   // 263mm

    // ── Constantes de diseño ──────────────────────────────────────
    const HDR_H  = 31   // altura del header
    const FTR_H  = 10   // espacio reservado para pie de página

    // ── Paleta moderna: índigo profundo + emerald ─────────────────
    const C_BLACK = [0, 0, 0]
    const C_TEXT = [22, 22, 22]
    const C_MUTED = [72, 72, 72]
    const C_RULE = [0, 0, 0]
    const C_RULE_SOFT = [115, 115, 115]

    // ── Datos empresa y usuario ───────────────────────────────────
    const emp       = empresaInfo.value
    const empNombre = (emp.nombre   || auth.empresaNombre || 'EMPRESA').toUpperCase()
    const empDir    = emp.direccion || emp.dir || ''
    const empTel    = emp.telefono1 || emp.telefono || emp.tel || ''

    // PIE DE PÁGINA: mostrar USUARIO de login, no nombre completo
    const usuario   = auth.userName || auth.userNombre || 'Usuario'

    // ── Helper: formato fecha MM/DD/AAAA ─────────────────────────
    function fmtF(isoStr) {
      const d = (isoStr || '').split('T')[0]
      const p = d.split('-')
      return p.length === 3 ? `${p[1]}/${p[2]}/${p[0]}` : d
    }

    // ── Fecha+hora actual MM/DD/AAAA HH:MM ───────────────────────
    const ahora = new Date()
    const fechaHoraGen = `${String(ahora.getMonth()+1).padStart(2,'0')}/${String(ahora.getDate()).padStart(2,'0')}/${ahora.getFullYear()} ${String(ahora.getHours()).padStart(2,'0')}:${String(ahora.getMinutes()).padStart(2,'0')}`

    // ── Placeholder para total de páginas ─────────────────────────
    const TOTAL_PGS = '{total_pages_count_string}'

    let y = 0

    // ── PIE DE PÁGINA ─────────────────────────────────────────────
    function drawFooter() {
      const pg  = doc.internal.getCurrentPageInfo().pageNumber
      const yL  = PH - FTR_H + 2
      const yTx = PH - FTR_H + 6.5
      doc.setDrawColor(...C_RULE_SOFT)
      doc.setLineWidth(0.18)
      doc.line(ML, yL, PW - MR, yL)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6)
      doc.setTextColor(...C_MUTED)
      doc.text(`Informe generado por ${usuario} el ${fechaHoraGen}`, ML, yTx)
      doc.text(`Pagina ${pg} de ${TOTAL_PGS}`, PW - 3, yTx, { align: 'right' })
    }

    // ── ENCABEZADO ────────────────────────────────────────────────
    // Alineado con márgenes ML/MR, con margen superior MT
    function drawHeader(isFirstPage = false) {
      const MT       = 8              // margen superior (espacio en blanco arriba)
      const SPLIT_LW = TW * 0.58
      const SPLIT_RW = TW * 0.42
      const SPLIT_X  = ML + SPLIT_LW
      const rCX      = SPLIT_X + SPLIT_RW / 2
      const BH       = HDR_H - MT    // altura real del bloque de color

      // ── Bloque izquierdo (empieza en MT, no en 0) ────────────
      doc.setDrawColor(...C_RULE)
      doc.setLineWidth(0.45)
      doc.line(ML, MT, PW - MR, MT)

      // ── Bloque derecho ────────────────────────────────────────
      doc.setDrawColor(...C_RULE)
      doc.setLineWidth(0.32)
      doc.line(ML, MT + 19, PW - MR, MT + 19)

      // ── Barra inferior: indigo claro ──────────────────────────
      doc.setDrawColor(...C_RULE_SOFT)
      doc.setLineWidth(0.18)
      doc.line(ML, MT + 19.8, PW - MR, MT + 19.8)

      // ── Nombre empresa ────────────────────────────────────────
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(...C_BLACK)
      doc.text(empNombre, ML, MT + 6)

      // Dirección y teléfono
      const contactLine = [empDir, empTel].filter(Boolean).join('   |   ')
      if (contactLine) {
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(6.5)
        doc.setTextColor(...C_TEXT)
        doc.text(contactLine, ML, MT + 11.5)
      }

      // ── Título del reporte ────────────────────────────────────
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(...C_BLACK)
      doc.text('REPORTE DE GASTOS', PW - MR, MT + 6, { align: 'right' })

      // Período
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6.5)
      doc.setTextColor(...C_TEXT)
      doc.text(
        `${fmtF(filtros.value.fechaInicial)}  al  ${fmtF(filtros.value.fechaFinal)}`,
        PW - MR, MT + 11.5, { align: 'right' }
      )

      doc.setFontSize(6)
      doc.setTextColor(...C_MUTED)
      doc.text(`Generado: ${fechaHoraGen}`, ML, MT + 16)
      doc.text(`Usuario: ${usuario}`, PW - MR, MT + 16, { align: 'right' })

      y = HDR_H + 2

      // ── Filtros (solo primera página) ─────────────────────────
      if (isFirstPage) {
        doc.setDrawColor(...C_RULE_SOFT)
        doc.setLineWidth(0.18)
        doc.line(ML, y, PW - MR, y)

        doc.setFont('helvetica', 'bold')
        doc.setFontSize(5)
        doc.setTextColor(...C_BLACK)
        doc.text('FILTROS APLICADOS', ML, y + 3)

        doc.setFont('helvetica', 'normal')
        doc.setFontSize(6)
        doc.setTextColor(...C_TEXT)
        const cw = TW / 4
        doc.text(`Proveedor: ${filtroProveedorLabel()}`,    ML,        y + 6.2)
        doc.text(`Banco: ${filtroBancoLabel()}`,            ML + cw,   y + 6.2)
        doc.text(`Cuenta: ${filtroCuentaLabel()}`,          ML + cw*2, y + 6.2)
        doc.text(`Centro: ${filtroCcostoLabel()}`,          ML + cw*3, y + 6.2)
        doc.line(ML, y + 8.2, PW - MR, y + 8.2)
        // Espacio generoso entre filtros y primer grupo
        y += 13
      }
    }

    // ── SET de páginas donde ya se dibujó el header ───────────────
    const headerPages = new Set()

    function ensureHeader() {
      const pg = doc.internal.getCurrentPageInfo().pageNumber
      if (!headerPages.has(pg)) {
        drawHeader(false)
        headerPages.add(pg)
      }
    }

    // ── PÁGINA 1: header con filtros ──────────────────────────────
    drawHeader(true)
    headerPages.add(1)

    // ── Configuración de celdas ───────────────────────────────────
    // Columnas: suman exactamente TW = 263mm
    const colStyles = {
      0: { cellWidth: 22, halign: 'center' },   // CODIGO
      1: { cellWidth: 18, halign: 'center' },   // FECHA
      2: { cellWidth: 48, halign: 'left'   },   // PROVEEDOR
      3: { cellWidth: 70, halign: 'left'   },   // CONCEPTO
      4: { cellWidth: 42, halign: 'center' },   // FORMA PAGO
      5: { cellWidth: 36, halign: 'center' },   // C.COSTO
      6: { cellWidth: 27, halign: 'right'  },   // VALOR
    }                                            // Total: 263 ✓
    const cellPad = { top: 1.5, right: 2.5, bottom: 1.5, left: 2.5 }

    // ── ITERAR GRUPOS ─────────────────────────────────────────────
    for (let gi = 0; gi < grupos.value.length; gi++) {
      const grupo = grupos.value[gi]

      // Si no hay espacio (< 28mm) para barra de grupo + cabecera de tabla + 1 fila
      if (y > PH - FTR_H - 28) {
        drawFooter()
        doc.addPage()
        drawHeader(false)
        headerPages.add(doc.internal.getCurrentPageInfo().pageNumber)
      }

      // ── Barra de encabezado del grupo ────────────────────────
      doc.setDrawColor(...C_RULE)
      doc.setLineWidth(0.25)
      doc.line(ML, y, ML + TW, y)
      doc.line(ML, y + 6.5, ML + TW, y + 6.5)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(7.5)
      doc.setTextColor(...C_BLACK)
      doc.text(`${grupo.cuenta}  —  ${grupo.cuenta_nombre}`, ML + 6, y + 4.4)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6)
      doc.setTextColor(...C_MUTED)
      doc.text(`${grupo.items.length} registros`, ML + TW, y + 4.4, { align: 'right' })

      y += 6

      // ── Tabla del grupo ──────────────────────────────────────
      autoTable(doc, {
        startY: y,
        margin: { left: ML, right: MR, top: HDR_H + 0.8 + 3, bottom: FTR_H + 2 },
        head: [[
          { content: 'CODIGO',     styles: { halign: 'center' } },
          { content: 'FECHA',      styles: { halign: 'center' } },
          { content: 'PROVEEDOR',  styles: { halign: 'left'   } },
          { content: 'CONCEPTO',   styles: { halign: 'left'   } },
          { content: 'FORMA PAGO', styles: { halign: 'center' } },
          { content: 'C. COSTO',   styles: { halign: 'center' } },
          { content: 'VALOR',      styles: { halign: 'right'  } },
        ]],
        body: grupo.items.map(g => [
          { content: g.codigo,                                   styles: { halign: 'center', fontStyle: 'bold', textColor: C_BLACK } },
          { content: fmtF(g.fecha),                              styles: { halign: 'center' } },
          { content: (!g.proveedor || g.proveedor === '0') ? '' : (g.proveedor_nombre || g.proveedor), styles: { halign: 'left' } },
          { content: g.concepto          || '-',                 styles: { halign: 'left'   } },
          { content: g.forma_pago_nombre || g.forma_pago || '-', styles: { halign: 'center' } },
          { content: g.ccosto_nombre     || g.ccosto     || '-', styles: { halign: 'center' } },
          { content: formatMoneda(g.total),                      styles: { halign: 'right', fontStyle: 'bold', textColor: C_BLACK } },
        ]),
        foot: [[
          { content: `SUBTOTAL  ${grupo.cuenta_nombre.toUpperCase()}`,
            colSpan: 6,
            styles: { halign: 'right', fontStyle: 'bold', fontSize: 6.5,
                      fillColor: false, textColor: C_BLACK, cellPadding: cellPad, lineWidth: { top: 0.35, bottom: 0.25 }, lineColor: C_RULE }
          },
          { content: formatMoneda(grupo.subtotal),
            styles: { halign: 'right', fontStyle: 'bold', fontSize: 6.5,
                      fillColor: false, textColor: C_BLACK, cellPadding: cellPad, lineWidth: { top: 0.35, bottom: 0.25 }, lineColor: C_RULE }
          },
        ]],
        showFoot: 'lastPage',
        headStyles: {
          fillColor: false,
          textColor: C_BLACK,
          fontStyle: 'bold',
          fontSize: 6,
          lineWidth: { top: 0.25, bottom: 0.35 },
          lineColor: C_RULE,
          cellPadding: { top: 2.5, right: 2.5, bottom: 2.5, left: 2.5 },
        },
        bodyStyles: { fontSize: 6.5, textColor: C_TEXT, fillColor: false, cellPadding: cellPad },
        alternateRowStyles: { fillColor: false },
        columnStyles: colStyles,
        tableLineColor: C_RULE_SOFT,
        tableLineWidth: 0.1,
        didParseCell: (data) => {
          data.cell.styles.fillColor = false
        },
        didDrawPage: (data) => {
          ensureHeader()   // Header en páginas creadas por autoTable
          drawFooter()
        },
      })

      y = doc.lastAutoTable.finalY + 9   // espacio entre grupos
    }

    // ── TOTAL GENERAL ─────────────────────────────────────────────
    if (y > PH - FTR_H - 18) {
      drawFooter()
      doc.addPage()
      drawHeader(false)
      headerPages.add(doc.internal.getCurrentPageInfo().pageNumber)
    }

    doc.setDrawColor(...C_RULE)
    doc.setLineWidth(0.45)
    doc.line(ML, y, ML + TW, y)
    doc.line(ML, y + 9, ML + TW, y + 9)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.setTextColor(...C_BLACK)
    doc.text('TOTAL GENERAL', ML, y + 5.8)
    doc.setFontSize(10)
    doc.setTextColor(...C_BLACK)
    doc.text(formatMoneda(totalGeneral.value), ML + TW, y + 5.8, { align: 'right' })

    // ── RESUMEN POR CUENTA CONTABLE ───────────────────────────────
    if (grupos.value.length > 1) {
      y += 20
      if (y > PH - FTR_H - 30) {
        drawFooter()
        doc.addPage()
        drawHeader(false)
        headerPages.add(doc.internal.getCurrentPageInfo().pageNumber)
      }
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(6.5)
      doc.setTextColor(...C_BLACK)
      doc.text('RESUMEN POR CUENTA CONTABLE', ML, y)
      y += 3

      autoTable(doc, {
        startY: y,
        margin: { left: ML, right: MR, top: HDR_H + 0.8 + 3, bottom: FTR_H + 2 },
        head: [['CUENTA', 'DESCRIPCION', 'REGISTROS', 'SUBTOTAL']],
        body: grupos.value.map(g => [
          { content: g.cuenta,              styles: { fontStyle: 'bold', textColor: C_BLACK } },
          g.cuenta_nombre,
          { content: g.items.length,        styles: { halign: 'center' } },
          { content: formatMoneda(g.subtotal), styles: { halign: 'right', fontStyle: 'bold' } },
        ]),
        headStyles: { fillColor: false, textColor: C_BLACK, fontStyle: 'bold', fontSize: 6,
                      lineWidth: { top: 0.25, bottom: 0.35 }, lineColor: C_RULE,
                      cellPadding: { top: 2, right: 2.5, bottom: 2, left: 2.5 } },
        bodyStyles: { fontSize: 6.5, textColor: C_TEXT, fillColor: false, cellPadding: cellPad },
        alternateRowStyles: { fillColor: false },
        columnStyles: {
          0: { cellWidth: 22 },
          1: { cellWidth: 'auto' },
          2: { cellWidth: 20, halign: 'center' },
          3: { cellWidth: 27, halign: 'right' },   // mismo ancho que columna VALOR
        },
        tableLineColor: C_RULE_SOFT,
        tableLineWidth: 0.1,
        didParseCell: (data) => {
          data.cell.styles.fillColor = false
        },
        didDrawPage: () => { ensureHeader(); drawFooter() },
      })
    }

    // ── Reemplazar placeholder de total páginas y abrir en ventana ─
    drawFooter()
    doc.putTotalPages(TOTAL_PGS)
    const blob = doc.output('blob')
    const url  = URL.createObjectURL(blob)
    window.open(url, '_blank')

  } catch (err) {
    console.error('Error generando PDF:', err)
  } finally {
    generandoPdf.value = false
  }
}
</script>

<style scoped>
/* ════════════════════════════════════════════════════════════════ */
/* PANEL DE FILTROS MODERNO                                         */
/* ════════════════════════════════════════════════════════════════ */

.filters-panel-modern {
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  border-radius: 18px;
  padding: 28px 32px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  animation: slideUp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.filters-header {
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filters-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filters-title {
  font-size: clamp(1rem, 1.2vw, 1.3rem);
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  letter-spacing: -0.4px;
  margin: 0;
}

.filters-subtitle {
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.55);
  font-weight: 500;
}

.filters-grid-modern {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1fr;
  gap: 20px;
  margin-bottom: 24px;
}

.filter-group-modern {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.filter-label-modern {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

/* ── Inputs de fecha con icono ──────────────────────────────────── */
.dates-group-modern {
  grid-column: 1;
}

.dates-row-modern {
  display: flex;
  align-items: center;
  gap: 12px;
}

.date-input-wrapper {
  position: relative;
  flex: 1;
}

.date-input-modern {
  width: 100%;
  padding: 11px 12px 11px 14px;
  background: rgba(var(--v-theme-on-surface), 0.04);
  border: 1.5px solid rgba(var(--v-theme-on-surface), 0.12);
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  outline: none;
  color-scheme: dark;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  font-variant-numeric: tabular-nums;
}

.date-input-modern:focus {
  background: rgba(var(--v-theme-on-surface), 0.06);
  border-color: var(--indigo);
  box-shadow: 0 0 0 3px rgba(255,184,0, 0.1);
}

.date-input-modern:hover:not(:focus) {
  border-color: rgba(var(--v-theme-on-surface), 0.16);
  background: rgba(var(--v-theme-on-surface), 0.05);
}

.input-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}

.dates-separator {
  display: flex;
  align-items: center;
  height: 40px;
}

/* ── Select moderno ────────────────────────────────────────────── */
.select-wrapper {
  position: relative;
}

.filter-select-modern {
  width: 100%;
  padding: 11px 36px 11px 14px;
  background: rgba(var(--v-theme-on-surface), 0.04);
  border: 1.5px solid rgba(var(--v-theme-on-surface), 0.12);
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  outline: none;
  cursor: pointer;
  appearance: none;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.filter-select-modern:hover:not(:focus) {
  border-color: rgba(var(--v-theme-on-surface), 0.16);
  background: rgba(var(--v-theme-on-surface), 0.05);
}

.filter-select-modern:focus {
  background: rgba(var(--v-theme-on-surface), 0.06);
  border-color: var(--indigo);
  box-shadow: 0 0 0 3px rgba(255,184,0, 0.1);
}

.filter-select-modern option {
  background: #1e1e2f;
  color: white;
}

.select-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}

/* ── Botón consultar ────────────────────────────────────────────── */
.filters-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.compare-row-modern {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px dashed rgba(var(--v-theme-on-surface), 0.1);
}
.compare-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  font-weight: 600;
  color: rgba(var(--v-theme-on-surface), 0.7);
  cursor: pointer;
  user-select: none;
}
.compare-toggle input[type="checkbox"] { width: 15px; height: 15px; accent-color: var(--indigo); cursor: pointer; }
.compare-select {
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.12);
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

/* Badge de variación % vs período anterior */
.kpi-with-delta { position: relative; display: flex; flex-direction: column; gap: 6px; }
.delta-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 20px;
  width: fit-content;
}
.delta-up   { background: rgba(220, 38, 38, 0.12);  color: var(--error, #dc2626); }
.delta-down { background: rgba(21, 128, 61, 0.14);  color: var(--success, #15803d); }
.delta-flat { background: rgba(var(--v-theme-on-surface), 0.08); color: rgba(var(--v-theme-on-surface), 0.55); }
.delta-loading { background: rgba(var(--v-theme-on-surface), 0.06); }
.delta-vs { font-weight: 500; opacity: 0.75; margin-left: 2px; }
.delta-badge-footer {
  margin-top: 8px;
  background: rgba(255, 255, 255, 0.14) !important;
  color: white !important;
}
.delta-badge-footer.delta-up   { background: rgba(248, 113, 113, 0.25) !important; }
.delta-badge-footer.delta-down { background: rgba(74, 222, 128, 0.25) !important; }

.btn-consultar-modern {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px 32px;
  background: linear-gradient(135deg, var(--indigo) 0%, #5b5fc7 100%);
  color: white;
  border: none;
  border-radius: 11px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 4px 12px rgba(255,184,0, 0.25);
  letter-spacing: 0.3px;
}

.btn-consultar-modern:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(255,184,0, 0.35);
}

.btn-consultar-modern:active:not(:disabled) {
  transform: translateY(0);
}

.btn-consultar-modern:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-text {
  font-weight: 600;
}

/* ════════════════════════════════════════════════════════════════ */
/* KPI CARDS                                                        */
/* ════════════════════════════════════════════════════════════════ */

.kpi-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  animation: staggerIn 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes staggerIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ════════════════════════════════════════════════════════════════ */
/* DATOS: TABLAS MODERNAS                                           */
/* ════════════════════════════════════════════════════════════════ */

.data-section-modern {
  display: flex;
  flex-direction: column;
  gap: 20px;
  animation: fadeInUp 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.grupo-block-modern {
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  animation: slideInUp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
  animation-delay: var(--stagger);
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.grupo-block-modern:hover {
  border-color: rgba(var(--v-theme-on-surface), 0.16);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.grupo-header-modern {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px;
  background: linear-gradient(135deg, rgba(255,184,0, 0.08) 0%, rgba(255,184,0, 0.04) 100%);
  border-bottom: 1.5px solid rgba(var(--v-theme-on-surface), 0.08);
  gap: 16px;
}

.grupo-header-left-modern {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1;
  min-width: 0;
}

.cuenta-badge-modern {
  background: var(--indigo);
  color: white;
  font-size: 11px;
  font-weight: 600;
  padding: 5px 12px;
  border-radius: 8px;
  letter-spacing: 0.6px;
  white-space: nowrap;
  flex-shrink: 0;
}

.grupo-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.cuenta-nombre-modern {
  font-size: 14px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.grupo-count-modern {
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.55);
  font-weight: 500;
}

.grupo-subtotal-pill {
  background: linear-gradient(135deg, var(--indigo), #C88A00);
  color: white;
  font-size: 13px;
  font-weight: 600;
  padding: 6px 16px;
  border-radius: 20px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 4px 12px rgba(255,184,0, 0.25);
  flex-shrink: 0;
}

/* ── Tabla moderna ──────────────────────────────────────────────── */
.tabla-wrapper-modern {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.preview-table-modern {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  table-layout: fixed;
}

.table-header-modern th {
  background: rgba(var(--v-theme-on-surface), 0.04);
  color: rgba(var(--v-theme-on-surface), 0.6);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  padding: 12px;
  border-bottom: 1.5px solid rgba(var(--v-theme-on-surface), 0.08);
  white-space: nowrap;
}

.th-left {
  text-align: left;
}

.th-center {
  text-align: center;
}

.th-right {
  text-align: right;
}

.table-row-modern {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.05);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  animation: rowFadeIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  animation-delay: var(--row-delay);
  animation-fill-mode: both;
}

@keyframes rowFadeIn {
  from {
    opacity: 0;
    transform: translateX(-8px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.table-row-modern:hover {
  background: rgba(var(--v-theme-on-surface), 0.04);
}

.preview-table-modern td {
  padding: 13px 12px;
  color: rgb(var(--v-theme-on-surface));
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.td-left {
  text-align: left;
}

.td-center {
  text-align: center;
}

.td-right {
  text-align: right;
}

.badge-codigo-moderno {
  background: rgba(255,184,0, 0.15);
  color: var(--indigo);
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 6px;
  letter-spacing: 0.3px;
}

.provider-name {
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.badge-pill,
.badge-pill-secondary {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 16px;
  white-space: nowrap;
}

.badge-pill {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

.badge-pill-secondary {
  background: rgba(240, 168, 60, 0.15);
  color: #b8720b;
}

.td-date {
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  color: rgba(var(--v-theme-on-surface), 0.7);
}

.td-provider {
  font-weight: 600;
}

.td-concept {
  color: rgba(var(--v-theme-on-surface), 0.8);
}

.td-amount {
  font-variant-numeric: tabular-nums;
}

.amount-value {
  font-size: 13px;
  color: var(--indigo);
  font-weight: 600;
}

.subtotal-row-modern {
  background: linear-gradient(135deg, rgba(255,184,0, 0.12) 0%, rgba(255,184,0, 0.06) 100%);
  border-top: 2px solid rgba(255,184,0, 0.2);
  border-bottom: 1.5px solid rgba(255,184,0, 0.15);
}

.subtotal-label-modern {
  text-align: right;
  font-weight: 600;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.8);
  padding: 13px 12px;
}

.subtotal-value-modern {
  text-align: right;
  font-size: 14px;
  color: var(--indigo);
  padding: 13px 12px;
  font-variant-numeric: tabular-nums;
}

/* ── Total General ──────────────────────────────────────────────── */
.total-general-modern {
  background: linear-gradient(135deg, var(--indigo) 0%, #C88A00 100%);
  border-radius: 14px;
  padding: 24px 28px;
  box-shadow: 0 8px 24px rgba(255,184,0, 0.3);
  animation: totalAppear 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes totalAppear {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.tg-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tg-label-modern {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.8);
}

.tg-value-modern {
  font-size: clamp(1.5rem, 3vw, 2.5rem);
  font-weight: 600;
  color: white;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.5px;
}

/* ════════════════════════════════════════════════════════════════ */
/* EMPTY & INITIAL STATES                                           */
/* ════════════════════════════════════════════════════════════════ */

.empty-state, .initial-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
  animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.empty-title, .initial-title {
  font-size: 18px;
  font-weight: 600;
  margin: 16px 0 8px;
  color: rgb(var(--v-theme-on-surface));
}

.empty-sub, .initial-sub {
  font-size: 14px;
  color: rgba(var(--v-theme-on-surface), 0.55);
  max-width: 400px;
}

.initial-card {
  background: rgb(var(--v-theme-surface));
  border: 2px dashed rgba(var(--v-theme-on-surface), 0.15);
  border-radius: 18px;
  padding: 50px 60px;
  display: flex;
  flex-direction: column;
  align-items: center;
  backdrop-filter: blur(8px);
}

/* ════════════════════════════════════════════════════════════════ */
/* RESPONSIVE                                                        */
/* ════════════════════════════════════════════════════════════════ */

@media (max-width: 1200px) {
  .filters-grid-modern {
    grid-template-columns: 1fr 1fr 1fr;
  }

  .dates-group-modern {
    grid-column: span 2;
  }
}

@media (max-width: 900px) {
  .filters-grid-modern {
    grid-template-columns: 1fr 1fr;
  }

  .dates-group-modern {
    grid-column: span 2;
  }

  .kpi-row {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 680px) {
  .filters-panel-modern {
    padding: 20px 16px;
  }

  .filters-grid-modern {
    grid-template-columns: 1fr;
  }

  .dates-group-modern {
    grid-column: 1;
  }

  .dates-row-modern {
    flex-direction: column;
    gap: 8px;
  }

  .kpi-row {
    grid-template-columns: 1fr;
  }

  .grupo-header-modern {
    flex-direction: column;
    align-items: flex-start;
  }

  .grupo-subtotal-pill {
    align-self: flex-start;
  }

  .preview-table-modern {
    font-size: 12px;
  }

  .preview-table-modern th,
  .preview-table-modern td {
    padding: 10px 8px;
  }

  .tg-value-modern {
    font-size: 1.8rem;
  }
}


/* ═══════════ Rediseño premium (tokens en src/design) ═══════════ */
.filters-panel-modern {
  border: 0 !important; border-radius: var(--rm-r-xl) !important;
  background: var(--rm-surface) !important;
  box-shadow: var(--rm-e2), var(--rm-inner-hi) !important;
  position: relative; overflow: hidden;
}
.filters-panel-modern::before {
  content: ''; position: absolute; inset: 0 0 auto 0; height: 120px; pointer-events: none;
  background: radial-gradient(420px 120px at 0% 0%, color-mix(in srgb, var(--indigo) 8%, transparent), transparent 70%);
}
.filters-title { letter-spacing: -0.015em; color: var(--rm-ink); }
.filters-subtitle { color: var(--rm-ink-3); }
.filter-label-modern { font-size: 10.5px !important; letter-spacing: 0.1em !important; color: var(--rm-ink-3) !important; }
.date-input-modern, .filter-select-modern, .compare-select {
  border: 0 !important; border-radius: 11px !important;
  background: var(--rm-surface-sunken) !important; color: var(--rm-ink) !important;
  box-shadow: inset 0 0 0 1px var(--rm-hairline) !important;
  transition: box-shadow var(--rm-d-field) var(--rm-ease-out), background-color var(--rm-d-field) var(--rm-ease-out) !important;
}
.date-input-modern:hover, .filter-select-modern:hover, .compare-select:hover { box-shadow: inset 0 0 0 1px var(--rm-hairline-strong) !important; }
.filter-select-modern:focus, .compare-select:focus, .date-input-modern:focus-within {
  outline: none !important; background: var(--rm-surface) !important;
  box-shadow: inset 0 0 0 1.5px var(--rm-accent), var(--rm-focus) !important;
}
.select-icon { transition: transform var(--rm-d-tab) var(--rm-spring); }
.select-wrapper:focus-within .select-icon { transform: translateY(-50%) rotate(180deg) !important; }
.btn-consultar-modern {
  border-radius: 12px !important;
  color: #171717 !important;
  background: linear-gradient(180deg, #FFCB3D 0%, #FFB800 55%, #F2AE00 100%) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 -1px 0 rgba(140, 90, 0, 0.28), 0 0 0 1px rgba(200, 138, 0, 0.35), 0 8px 18px -8px rgba(200, 138, 0, 0.65) !important;
  transition: transform var(--rm-d-hover) var(--rm-ease-out), box-shadow var(--rm-d-hover) var(--rm-ease-out) !important;
}
.btn-consultar-modern:hover:not(:disabled) { transform: translate3d(0, -1px, 0); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), inset 0 -1px 0 rgba(140, 90, 0, 0.28), 0 0 0 1px rgba(200, 138, 0, 0.4), 0 14px 28px -10px rgba(200, 138, 0, 0.7) !important; }
.btn-consultar-modern :deep(.v-progress-circular) { color: #171717 !important; }
.btn-consultar-modern:active:not(:disabled) { transform: scale(0.97); transition-duration: var(--rm-d-instant) !important; }
.btn-consultar-modern:focus-visible { outline: 2px solid var(--rm-focus-ring); outline-offset: 2px; }
.btn-consultar-modern .btn-icon .v-icon { transition: transform var(--rm-d-tab) var(--rm-spring); }
.btn-consultar-modern:hover .btn-icon .v-icon { transform: scale(1.12) rotate(-8deg); }
.compare-toggle input { accent-color: var(--gold); }

.rg-skel { display: grid; gap: 16px; margin-bottom: 20px; }
.rg-skel-card { background: var(--rm-surface); border-radius: var(--rm-r-lg); padding: 18px 20px; box-shadow: var(--rm-e1); }
.rg-skel-bar { display: grid; gap: 6px; padding: 7px 0; }
.rg-skel-line { display: flex; gap: 18px; padding: 7px 0; }

.data-section-modern { transition: opacity var(--rm-d-tab) var(--rm-ease-out), filter var(--rm-d-tab); }
.data-section-modern.is-loading { opacity: 0.55; filter: saturate(0.6); pointer-events: none; }
.rg-dist-card {
  background: var(--rm-surface); border-radius: var(--rm-r-lg); padding: 18px 18px 12px; margin-bottom: 18px;
  box-shadow: var(--rm-e2), var(--rm-inner-hi);
  animation: rm-card-in var(--rm-d-card) var(--rm-ease-out) both;
}
.rg-dist-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; padding: 0 10px 12px; }
.rg-dist-eyebrow { margin: 0; font-size: 10.5px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--rm-ink-4); }
.rg-dist-title { margin: 2px 0 0; font-size: 16px; font-weight: 600; letter-spacing: -0.02em; color: var(--rm-ink); }
.rg-dist-total { text-align: right; }
.rg-dist-total span { display: block; font-size: 10.5px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--rm-ink-4); }
.rg-dist-total b { font-size: 22px; font-weight: 600; letter-spacing: -0.03em; color: var(--rm-ink); font-variant-numeric: tabular-nums; }

.grupo-block-modern { animation: rm-card-in var(--rm-d-card) var(--rm-ease-out) both !important; animation-delay: var(--stagger, 0ms) !important; }
.grupo-header-modern { border-bottom: 1px solid var(--rm-hairline) !important; background: transparent !important; }
.cuenta-nombre-modern { color: var(--rm-ink) !important; letter-spacing: -0.01em; }
.grupo-count-modern { color: var(--rm-ink-4) !important; }
.grupo-subtotal-pill {
  background: var(--rm-accent-wash) !important; color: var(--rm-accent-strong) !important; border: 0 !important;
  font-family: var(--font-ui) !important; font-variant-numeric: tabular-nums; font-weight: 600 !important;
  border-radius: 999px !important; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 22%, transparent);
}
.badge-pill, .badge-pill-secondary { border-radius: 999px !important; font-weight: 600 !important; }
.total-general-modern {
  border: 0 !important; border-radius: var(--rm-r-lg) !important;
  background: #171717 !important;
  box-shadow: 0 24px 50px -28px rgba(23, 19, 14, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
  animation: rm-rise 520ms var(--rm-ease-out) both;
}
.tg-label-modern { color: rgba(245, 241, 232, 0.6) !important; letter-spacing: 0.12em !important; }
.tg-value-modern { color: #FFB800 !important; font-weight: 600 !important; letter-spacing: -0.03em !important; }
</style>
