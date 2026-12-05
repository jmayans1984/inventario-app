<template>
  <MainLayout>
    <div class="dash-container dx-std">

      <PageHeader
        title="Dashboard Ejecutivo"
        description="Resumen financiero y operativo del negocio"
        :crumbs="['Gerencia', 'Reportes', 'Dashboard Ejecutivo']"
      >
        <template #actions>
          <div class="pdf-acciones">
            <v-btn color="primary" variant="flat" prepend-icon="mdi-file-pdf-box" :loading="generandoPdf" :disabled="!data || loading" @click="exportarPDF">Informe PDF</v-btn>
            <v-btn color="primary" variant="flat" prepend-icon="mdi-refresh" :loading="loading" @click="cargar">Actualizar</v-btn>
          </div>
        </template>
      </PageHeader>

      <!-- FILTRO PERÍODO -->
      <div class="dx-filtro">
        <div class="filtro-quick">
          <button v-for="q in quickFilters" :key="q.label" class="quick-btn" :class="{ active: quickActivo === q.label }" @click="aplicarQuick(q)">{{ q.label }}</button>
        </div>
        <div class="filtro-dates">
          <div class="date-field"><label>Desde</label><CampoFecha v-model="fechaInicio" class="date-input" @change="quickActivo=''" /></div>
          <div class="date-field"><label>Hasta</label><CampoFecha v-model="fechaFin" class="date-input" @change="quickActivo=''" /></div>
          <v-btn color="primary" variant="flat" size="small" @click="cargar">Aplicar</v-btn>
        </div>
      </div>

      <div v-if="loading" class="loading-full">
        <v-progress-circular indeterminate color="primary" size="48" />
        <p>Cargando datos...</p>
      </div>

      <template v-else-if="data">

        <!-- KPIs -->
        <div class="kpi-row">
          <div class="kpi-card">
            <div class="kpi-ico"><v-icon size="22">mdi-cash-multiple</v-icon></div>
            <div><div class="kpi-lbl">Total facturado</div><div class="kpi-val">{{ fmtMonto(data.facturacion.total_facturado) }}</div><div class="kpi-sub">{{ data.facturacion.count_total }} facturas</div></div>
          </div>
          <div class="kpi-card">
            <div class="kpi-ico"><v-icon size="22">mdi-check-circle-outline</v-icon></div>
            <div><div class="kpi-lbl">Total cobrado</div><div class="kpi-val kpi-ok">{{ fmtMonto(data.facturacion.total_cobrado) }}</div><div class="kpi-sub">{{ tasaCobro }}% de cobro</div></div>
          </div>
          <div class="kpi-card">
            <div class="kpi-ico"><v-icon size="22">mdi-clock-alert-outline</v-icon></div>
            <div><div class="kpi-lbl">Por cobrar</div><div class="kpi-val">{{ fmtMonto(data.facturacion.total_por_cobrar) }}</div><div class="kpi-sub">{{ data.facturacion.count_pendiente }} pendientes</div></div>
          </div>
          <div class="kpi-card">
            <div class="kpi-ico"><v-icon size="22">mdi-domain</v-icon></div>
            <div><div class="kpi-lbl">Clientes activos</div><div class="kpi-val">{{ data.facturacion.clientes_activos }}</div><div class="kpi-sub">con facturas en el período</div></div>
          </div>
        </div>

        <!-- Estados en 3D -->
        <div class="two-col">
          <div class="panel">
            <div class="panel-title"><v-icon size="16">mdi-receipt-text-outline</v-icon>Facturas por estado</div>
            <Grafico3D tipo="dona" :series="serieFacturas" :altura="270"
              :centro="{ valor: data.facturacion.count_total, etiqueta: 'Facturas' }" />
            <div class="leyenda">
              <span v-for="s in serieFacturas" :key="s.nombre"><i :style="{ background: s.color }"></i>{{ s.nombre }} <b>{{ s.valor }}</b></span>
            </div>
            <div class="cobro-section">
              <div class="cobro-labels"><span>Cobrado {{ tasaCobro }}%</span><span>Por cobrar {{ 100 - tasaCobro }}%</span></div>
              <div class="cobro-bar-wrap"><div class="cobro-bar-fill" :style="{ width: tasaCobro + '%' }"></div></div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-title"><v-icon size="16">mdi-clipboard-list-outline</v-icon>Órdenes de compra por estado</div>
            <template v-if="ordenesTotales > 0">
              <Grafico3D tipo="barras" :categorias="catOrdenes"
                :series="[{ nombre: 'Órdenes', color: '#FFB800', datos: serieOrdenes }]" :altura="270" />
              <div class="total-fila"><span>Valor total</span><b>{{ fmtMonto(ordenesValorTotal) }}</b></div>
            </template>
            <div v-else class="empty-panel">Sin órdenes en el período</div>
          </div>
        </div>

        <!-- Tendencia + Top clientes en 3D -->
        <div class="two-col">
          <div class="panel">
            <div class="panel-title"><v-icon size="16">mdi-chart-bar</v-icon>Facturación — últimos 6 meses</div>
            <div v-if="data.tendencia_facturacion.length === 0" class="empty-panel">Sin datos de tendencia</div>
            <Grafico3D v-else tipo="barras" :categorias="catTendencia" :series="serieTendencia" :formato="fmtMontoK" :altura="300" />
            <div class="leyenda"><span><i style="background:#FFB800"></i>Facturado</span><span><i style="background:#22c55e"></i>Cobrado</span></div>
          </div>

          <div class="panel">
            <div class="panel-title"><v-icon size="16">mdi-trophy-outline</v-icon>Top clientes por facturación</div>
            <div v-if="data.top_clientes.length === 0" class="empty-panel">Sin datos en el período</div>
            <Grafico3D v-else tipo="barras-h" :categorias="catTop" :series="serieTop" :formato="fmtMontoK" :altura="300" />
          </div>
        </div>

        <!-- Gastos y movimientos -->
        <div class="three-col">
          <div class="panel fin">
            <div class="panel-title"><v-icon size="16">mdi-receipt-text-outline</v-icon>Gastos del período</div>
            <div class="fin-big">{{ fmtMonto(data.gastos.total_gastos) }}</div>
            <div class="fin-sub">{{ data.gastos.count_gastos }} registros de gasto</div>
          </div>
          <div class="panel fin">
            <div class="panel-title"><v-icon size="16">mdi-bank-transfer-in</v-icon>Ingresos bancarios</div>
            <div class="fin-big fin-ok">{{ fmtMonto(data.movimientos.total_ingresos) }}</div>
            <div class="fin-sub">Entradas registradas en MOVIBAN</div>
          </div>
          <div class="panel fin">
            <div class="panel-title"><v-icon size="16">mdi-scale-balance</v-icon>Saldo neto</div>
            <div class="fin-big" :class="saldoNeto >= 0 ? 'fin-ok' : 'fin-mal'">{{ fmtMonto(saldoNeto) }}</div>
            <div class="fin-sub">Ingresos − egresos del período</div>
          </div>
        </div>

      </template>
    </div>
  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { fechaInputLocal } from '../../utils/formatters'
import { pdfDashboardEjecutivo } from '../../utils/pdfModulosGerencia'
import MainLayout from '../../components/layouts/MainLayout.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import Grafico3D from '../../components/common/Grafico3D.vue'
import api from '../../services/api'
import { useAuthStore } from '../../stores/auth'

const authStore = useAuthStore()
const empresa   = computed(() => authStore.empresaCodigo || authStore.empresa || localStorage.getItem('empresaActual'))

// ── Período ───────────────────────────────────────────────────────
const anio = new Date().getFullYear()
const hoy  = fechaInputLocal()
const fechaInicio = ref(`${anio}-01-01`)
const fechaFin    = ref(hoy)
const quickActivo = ref('Este Año')

const quickFilters = [
  { label: 'Este Mes',      fi: () => `${anio}-${String(new Date().getMonth()+1).padStart(2,'0')}-01`, ff: () => hoy },
  { label: 'Este Trimestre', fi: () => { const m = new Date().getMonth(); const q = Math.floor(m/3)*3; return `${anio}-${String(q+1).padStart(2,'0')}-01` }, ff: () => hoy },
  { label: 'Este Año',      fi: () => `${anio}-01-01`, ff: () => hoy },
  { label: 'Año Anterior',  fi: () => `${anio-1}-01-01`, ff: () => `${anio-1}-12-31` },
]

function aplicarQuick(q) {
  fechaInicio.value = q.fi()
  fechaFin.value    = q.ff()
  quickActivo.value = q.label
  cargar()
}

// ── Informe PDF ───────────────────────────────────────────────────
const generandoPdf = ref(false)
function exportarPDF() {
  if (!data.value) return
  generandoPdf.value = true
  try {
    const doc = pdfDashboardEjecutivo(data.value, {
      periodo: { desde: fechaInicio.value, hasta: fechaFin.value },
      empresaNombre: authStore.empresaNombre || empresa.value,
      usuario: authStore.userName || authStore.userNombre,
    })
    window.open(URL.createObjectURL(doc.output('blob')), '_blank')
  } catch (e) {
    console.error('dashboard pdf:', e)
  } finally {
    generandoPdf.value = false
  }
}

// ── Datos ─────────────────────────────────────────────────────────
const data    = ref(null)
const loading = ref(false)

async function cargar() {
  loading.value = true
  try {
    const r = await api.get('/gerencia/dashboard', {
      params: { empresa: empresa.value, fechaInicio: fechaInicio.value, fechaFin: fechaFin.value }
    })
    data.value = r.data
  } catch (e) { console.error(e) } finally { loading.value = false }
}

// ── Computeds ─────────────────────────────────────────────────────
const tasaCobro = computed(() => {
  if (!data.value) return 0
  const fact = +data.value.facturacion.total_facturado
  const cob  = +data.value.facturacion.total_cobrado
  return fact > 0 ? Math.round(cob / fact * 100) : 0
})

const saldoNeto = computed(() => {
  if (!data.value) return 0
  return +data.value.movimientos.total_ingresos - +data.value.movimientos.total_egresos
})

const ordenesMap = computed(() => {
  if (!data.value) return []
  const map = { PENDIENTE: { color: '#f59e0b', count: 0 }, ENTREGADA: { color: '#3b82f6', count: 0 }, FACTURADA: { color: '#22c55e', count: 0 } }
  data.value.ordenes.forEach(o => { if (map[o.estado]) map[o.estado].count = +o.count })
  return Object.entries(map).map(([estado, v]) => ({ estado, ...v }))
})

const ordenesTotales = computed(() => ordenesMap.value.reduce((s, o) => s + o.count, 0))
const ordenesValorTotal = computed(() => {
  if (!data.value) return 0
  return data.value.ordenes.reduce((s, o) => s + +o.valor, 0)
})

const tendenciaCompleta = computed(() => {
  if (!data.value) return []
  const meses = generarUltimosMeses(6)
  return meses.map(m => {
    const f = data.value.tendencia_facturacion.find(x => x.mes === m) || {}
    return { mes: m, valor_facturas: +( f.valor_facturas || 0), valor_cobrado: +(f.valor_cobrado || 0) }
  })
})

const maxTendFact = computed(() => Math.max(...tendenciaCompleta.value.map(m => m.valor_facturas), 1))

// ── Series 3D ─────────────────────────────────────────────────────
const serieFacturas = computed(() => {
  const f = data.value?.facturacion || {}
  return [
    { nombre: 'Pendientes', color: '#FFB800', valor: +f.count_pendiente || 0 },
    { nombre: 'Por verificar', color: '#3b82f6', valor: +f.count_por_verificar || 0 },
    { nombre: 'Pagadas', color: '#22c55e', valor: +f.count_pagada || 0 },
  ]
})
const serieOrdenes = computed(() => ordenesMap.value.map(o => o.count))
const catOrdenes = computed(() => ordenesMap.value.map(o => o.estado))
const serieTendencia = computed(() => [
  { nombre: 'Facturado', color: '#FFB800', datos: tendenciaCompleta.value.map(m => m.valor_facturas) },
  { nombre: 'Cobrado', color: '#22c55e', datos: tendenciaCompleta.value.map(m => m.valor_cobrado) },
])
const catTendencia = computed(() => tendenciaCompleta.value.map(m => fmtMes(m.mes)))
const catTop = computed(() => (data.value?.top_clientes || []).map(c => c.cliente_nombre.length > 18 ? c.cliente_nombre.slice(0, 17) + '…' : c.cliente_nombre))
const serieTop = computed(() => [{ nombre: 'Facturado', color: '#FFB800', datos: (data.value?.top_clientes || []).map(c => +c.total_facturado) }])

// ── Helpers ───────────────────────────────────────────────────────
function generarUltimosMeses(n) {
  const result = []
  const d = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const dt = new Date(d.getFullYear(), d.getMonth() - i, 1)
    result.push(`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}`)
  }
  return result
}

function fmtMes(m) {
  if (!m) return ''
  const [y, mo] = m.split('-')
  const nombres = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
  return nombres[parseInt(mo) - 1] + ' ' + String(y).slice(2)
}

function fmtMonto(v) {
  const n = parseFloat(v) || 0
  return '$' + n.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function fmtMontoK(v) {
  const n = parseFloat(v) || 0
  if (n >= 1_000_000) return '$' + (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000)     return '$' + (n / 1_000).toFixed(0) + 'K'
  return '$' + n.toFixed(0)
}

function pct(part, total) {
  const p = parseFloat(part) || 0
  const t = parseFloat(total) || 1
  return Math.max(2, Math.round(p / t * 100))
}

function barH(val, max) {
  const v = parseFloat(val) || 0
  const m = parseFloat(max) || 1
  return Math.max(2, Math.round(v / m * 100))
}

onMounted(() => {
  quickActivo.value = 'Este Año'
  cargar()
})
</script>

<style scoped>
.dash-container { padding: 24px; max-width: 1300px; margin: 0 auto; }
.pdf-acciones { display: flex; gap: 8px; flex-wrap: wrap; }

/* Filtro: banda negra */
.dx-filtro { background: #141414; border-bottom: 3px solid #FFB800; border-radius: 12px; padding: 10px 16px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 16px; }
.filtro-quick { display: flex; gap: 6px; flex-wrap: wrap; }
.quick-btn { padding: 6px 14px; border-radius: 20px; border: 1px solid rgba(255,255,255,.25); background: transparent; cursor: pointer; font-size: 12px; font-weight: 700; color: rgba(255,255,255,.8); transition: all .15s; }
.quick-btn:hover { border-color: #FFB800; color: #FFB800; }
.quick-btn.active { background: linear-gradient(180deg,#FFC62E,#FFB800 55%,#F2A900); border-color: #FFB800; color: #141414; font-weight: 800; }
.filtro-dates { display: flex; align-items: flex-end; gap: 10px; flex-wrap: wrap; }
.date-field { display: flex; flex-direction: column; gap: 2px; }
.date-field label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: rgba(255,255,255,.7); }
.date-input { background: #fff; border-radius: 10px; color: #141414; }

.loading-full { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 80px; color: rgba(var(--v-theme-on-surface),.4); font-size: 13px; }

/* KPIs */
.kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 16px; }
.kpi-card { display: grid; grid-template-columns: 44px 1fr; align-items: center; gap: 12px; background: #141414; color: #fff; border-bottom: 3px solid #FFB800; border-radius: 12px; padding: 12px 16px; }
.kpi-ico { width: 44px; height: 44px; border-radius: 12px; background: #FFB800; color: #141414; display: flex; align-items: center; justify-content: center; }
.kpi-lbl { font-size: 10px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; color: rgba(255,255,255,.7); }
.kpi-val { font-size: 20px; font-weight: 800; color: #FFB800; line-height: 1.15; }
.kpi-ok { color: #4ade80; }
.kpi-sub { font-size: 11px; color: rgba(255,255,255,.6); }

.two-col   { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }
.three-col { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; margin-bottom: 16px; }

/* Paneles */
.panel { background: rgb(var(--v-theme-surface)); border: 1px solid rgba(0,0,0,.1); border-radius: 12px; padding: 0 0 14px; overflow: hidden; }
.panel > :not(.panel-title) { margin-left: 14px; margin-right: 14px; }
.panel-title { background: #141414; border-bottom: 3px solid #FFB800; color: #fff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .09em; padding: 10px 14px; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
.panel-title .v-icon { color: #FFB800 !important; }
.empty-panel { text-align: center; padding: 40px 24px; color: rgba(var(--v-theme-on-surface),.4); font-size: 12px; }

.leyenda { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; margin-top: 10px; font-size: 12px; color: rgba(var(--v-theme-on-surface),.75); }
.leyenda i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 5px; }
.leyenda b { margin-left: 3px; color: rgb(var(--v-theme-on-surface)); }

.cobro-section { margin-top: 14px; }
.cobro-labels { display: flex; justify-content: space-between; font-size: 10px; font-weight: 700; color: rgba(var(--v-theme-on-surface),.55); margin-bottom: 5px; letter-spacing: .05em; }
.cobro-bar-wrap { height: 10px; background: #141414; border-radius: 6px; overflow: hidden; }
.cobro-bar-fill { height: 100%; background: linear-gradient(90deg,#FFC62E,#FFB800); border-radius: 6px; transition: width .5s; }

.total-fila { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; padding: 8px 12px; background: #FFF1C7; border-top: 2px solid #141414; border-radius: 6px; font-size: 12px; font-weight: 700; }
.total-fila b { font-size: 14px; font-weight: 800; }

.fin-big { font-size: 28px; font-weight: 800; color: rgb(var(--v-theme-on-surface)); margin-top: 4px; }
.fin-ok { color: #1b7f3b; }
.fin-mal { color: #c62828; }
.fin-sub { font-size: 11px; color: rgba(var(--v-theme-on-surface),.5); }

@media (max-width: 1100px) { .kpi-row { grid-template-columns: repeat(2,1fr); } }
@media (max-width: 800px)  { .two-col, .three-col { grid-template-columns: 1fr; } }
@media (max-width: 600px)  { .kpi-row { grid-template-columns: 1fr; } }
</style>
