<template>
  <MainLayout>
    <div class="mod-container">

      <!-- ═══════════ HERO: CENTRO DE MANDO DEL MES ═══════════ -->
      <section class="cbl-hero" data-rm-spot>
        <div class="cbl-hero-mesh" aria-hidden="true"></div>
        <div class="cbl-hero-grid" aria-hidden="true"></div>

        <div class="cbl-hero-top">
          <div class="cbl-hero-left">
            <div class="cbl-hero-icon"><v-icon size="26" color="#1b1508">mdi-calculator-variant-outline</v-icon></div>
            <div>
              <div class="cbl-hero-eyebrow"><span class="rm-live-dot"></span> Mes en curso · {{ mesActual }}</div>
              <h1 class="cbl-hero-title">Contabilidad</h1>
              <p class="cbl-hero-sub">Gastos, cuentas contables, centros de costo y reportes financieros</p>
            </div>
          </div>
          <div class="cbl-hero-right">
            <div class="cbl-hero-fecha">
              <v-icon size="13">mdi-calendar-outline</v-icon>
              {{ fechaHoy }}
            </div>
            <div v-if="utilidadMes" class="cbl-hero-result" :class="utilidadMes.total >= 0 ? 'is-pos' : 'is-neg'">
              <span class="cbl-hero-result-lbl">{{ utilidadMes.grupo }}</span>
              <span v-rm-count class="cbl-hero-result-val">{{ fmt(utilidadMes.total) }}</span>
            </div>
          </div>
        </div>

        <!-- KPIs -->
        <div class="cbl-kpi-row">
          <button
            v-for="(k, i) in kpiTiles"
            :key="k.key"
            type="button"
            class="cbl-kpi"
            :style="{ '--kc': k.color, '--i': i }"
            @click="go(k.path)"
          >
            <span class="cbl-kpi-head">
              <span class="cbl-kpi-icon"><v-icon size="16">{{ k.icon }}</v-icon></span>
              <span class="cbl-kpi-lbl">{{ k.label }}</span>
            </span>
            <span class="cbl-kpi-val">
              <span v-if="!dashLoading" v-rm-count>{{ fmt(k.total) }}</span>
              <span v-else class="cbl-kpi-skel rm-skel"></span>
            </span>
            <span class="cbl-kpi-foot">
              <template v-if="!dashLoading && k.share !== null">
                <span class="cbl-kpi-track"><span class="cbl-kpi-fill" :style="{ width: Math.min(100, k.share) + '%' }"></span></span>
                <span class="cbl-kpi-share">{{ k.share.toFixed(1) }}% de ingresos</span>
              </template>
              <span v-else-if="!dashLoading" class="cbl-kpi-share">{{ k.cantidad }} registro{{ k.cantidad !== 1 ? 's' : '' }} este mes</span>
            </span>
          </button>
        </div>
      </section>

      <!-- ═══════════ CUERPO: NAVEGACIÓN + PANELES ═══════════ -->
      <div class="cbl-body">

        <!-- ── Columna izquierda: navegación ── -->
        <nav class="cbl-nav" aria-label="Secciones de Contabilidad">
          <div class="mod-nav-top">
            <span class="cbl-nav-title">Accesos</span>
            <button class="mod-personalizar" @click="dialogAbierto = true">
              <v-icon size="14">mdi-tune-variant</v-icon>
              Personalizar accesos
            </button>
          </div>
          <div v-for="(sec, si) in secciones" :key="sec.label" class="cbl-sec">
            <div class="cbl-sec-label" :style="{ '--ac': sec.color }">
              <span class="cbl-sec-dot"></span>
              {{ sec.label }}
              <span class="cbl-sec-count">{{ sec.items.length }}</span>
            </div>
            <div class="cbl-grid">
              <div
                v-for="(item, ii) in sec.items"
                :key="item.path"
                class="cbl-card"
                role="link"
                tabindex="0"
                data-rm-spot
                :style="{ '--ac': sec.color, '--i': si * 2 + ii }"
                @click="go(item.path)"
                @keydown.enter.prevent="go(item.path)"
                @keydown.space.prevent="go(item.path)"
              >
                <div class="cbl-card-icon">
                  <v-icon size="20">{{ item.icon }}</v-icon>
                </div>
                <div class="cbl-card-body">
                  <div class="cbl-card-title">{{ item.title }}</div>
                  <div class="cbl-card-desc">{{ item.desc }}</div>
                </div>
                <span class="cbl-card-arrow"><v-icon size="16">mdi-arrow-right</v-icon></span>
              </div>
            </div>
          </div>
        </nav>

        <!-- ── Columna derecha: paneles en vivo ── -->
        <aside class="cbl-side">

          <!-- Checklist de cierre de mes -->
          <div class="cbl-panel cbl-cierre-panel">
            <div class="cbl-panel-header">
              <div class="cbl-panel-title">
                <v-icon size="14" color="var(--gold)">mdi-clipboard-check-outline</v-icon>
                CIERRE DE MES
              </div>
              <span class="cbl-cierre-mes-lbl">{{ mesActual }}</span>
            </div>
            <div v-if="cierreLoading" class="cbl-skel-list">
              <div v-for="n in 3" :key="n" class="cbl-skel-row">
                <span class="rm-skel rm-skel--circle" style="width:18px;height:18px"></span>
                <span style="flex:1"><span class="rm-skel rm-skel--text" style="width:60%"></span><span class="rm-skel rm-skel--text" style="width:85%"></span></span>
              </div>
            </div>
            <template v-else-if="cierre">
              <div class="cbl-cierre-progreso">
                <svg class="cbl-ring" viewBox="0 0 44 44" aria-hidden="true">
                  <circle class="cbl-ring-bg" cx="22" cy="22" r="18" />
                  <circle class="cbl-ring-fg" cx="22" cy="22" r="18" :style="{ strokeDashoffset: 113.1 * (1 - cierreListos / 3) }" />
                </svg>
                <div>
                  <div class="cbl-cierre-cuenta"><b>{{ cierreListos }}</b> de 3 listos</div>
                  <div class="cbl-cierre-estado">{{ cierrePendientesTotal === 0 ? 'Todo listo para cerrar el mes' : 'Hay pendientes antes de cerrar' }}</div>
                </div>
              </div>
              <template v-if="cierrePendientesTotal > 0">
                <div
                  class="cbl-cierre-item"
                  :class="cierre.conciliacionPendiente.length ? 'cbl-cierre-warn' : 'cbl-cierre-done'"
                  role="link" tabindex="0"
                  @click="go('/tesoreria/procesos/conciliacion-cuentas')"
                  @keydown.enter.prevent="go('/tesoreria/procesos/conciliacion-cuentas')"
                >
                  <span class="cbl-cierre-ic">
                    <v-icon size="15">{{ cierre.conciliacionPendiente.length ? 'mdi-alert-circle-outline' : 'mdi-check' }}</v-icon>
                  </span>
                  <div class="cbl-cierre-txt">
                    <div class="cbl-cierre-lbl">Conciliación bancaria</div>
                    <div class="cbl-cierre-sub">
                      <template v-if="cierre.conciliacionPendiente.length">
                        {{ totalMovsConciliacion }} movimiento{{ totalMovsConciliacion !== 1 ? 's' : '' }} sin conciliar en {{ cierre.conciliacionPendiente.length }} cuenta{{ cierre.conciliacionPendiente.length !== 1 ? 's' : '' }}
                      </template>
                      <template v-else>Todas las cuentas conciliadas</template>
                    </div>
                  </div>
                  <v-icon size="14" class="cbl-cierre-go">mdi-chevron-right</v-icon>
                </div>

                <div
                  class="cbl-cierre-item"
                  :class="cierre.gastosSinCentroCosto.cantidad ? 'cbl-cierre-warn' : 'cbl-cierre-done'"
                  role="link" tabindex="0"
                  @click="go('/contabilidad/procesos/gastos')"
                  @keydown.enter.prevent="go('/contabilidad/procesos/gastos')"
                >
                  <span class="cbl-cierre-ic">
                    <v-icon size="15">{{ cierre.gastosSinCentroCosto.cantidad ? 'mdi-alert-circle-outline' : 'mdi-check' }}</v-icon>
                  </span>
                  <div class="cbl-cierre-txt">
                    <div class="cbl-cierre-lbl">Gastos sin centro de costo</div>
                    <div class="cbl-cierre-sub">
                      <template v-if="cierre.gastosSinCentroCosto.cantidad">
                        {{ cierre.gastosSinCentroCosto.cantidad }} gasto{{ cierre.gastosSinCentroCosto.cantidad !== 1 ? 's' : '' }} · {{ fmt(cierre.gastosSinCentroCosto.total) }}
                      </template>
                      <template v-else>Todos los gastos tienen centro de costo</template>
                    </div>
                  </div>
                  <v-icon size="14" class="cbl-cierre-go">mdi-chevron-right</v-icon>
                </div>

                <div
                  class="cbl-cierre-item"
                  :class="cierre.ccostosSinTomaFisica.length ? 'cbl-cierre-warn' : 'cbl-cierre-done'"
                  role="link" tabindex="0"
                  @click="go('/almacen/procesos/toma-fisica')"
                  @keydown.enter.prevent="go('/almacen/procesos/toma-fisica')"
                >
                  <span class="cbl-cierre-ic">
                    <v-icon size="15">{{ cierre.ccostosSinTomaFisica.length ? 'mdi-alert-circle-outline' : 'mdi-check' }}</v-icon>
                  </span>
                  <div class="cbl-cierre-txt">
                    <div class="cbl-cierre-lbl">Toma física de inventario</div>
                    <div class="cbl-cierre-sub">
                      <template v-if="cierre.ccostosSinTomaFisica.length">
                        {{ cierre.ccostosSinTomaFisica.length }} centro{{ cierre.ccostosSinTomaFisica.length !== 1 ? 's' : '' }} de costo sin ajustar este mes
                      </template>
                      <template v-else>Toma física al día en todos los centros</template>
                    </div>
                  </div>
                  <v-icon size="14" class="cbl-cierre-go">mdi-chevron-right</v-icon>
                </div>
              </template>
            </template>
          </div>

          <!-- Movimientos del mes por grupo -->
          <div class="cbl-panel">
            <div class="cbl-panel-header">
              <div class="cbl-panel-title">
                <v-icon size="14" color="var(--indigo)">mdi-chart-bar</v-icon>
                MOVIMIENTOS DEL MES
              </div>
              <button class="cbl-panel-link" @click="go('/contabilidad/reportes/gastos')">Ver reporte <v-icon size="12">mdi-arrow-right</v-icon></button>
            </div>
            <div v-if="ccostosDisponibles.length" class="cbl-select-wrap">
              <v-icon size="14" class="cbl-select-ic">mdi-office-building-outline</v-icon>
              <select
                v-model="ccostoPanelSel"
                class="cbl-panel-select"
                aria-label="Centro de costo"
                @change="cargarDashboard"
              >
                <option value="">Toda la empresa</option>
                <option v-for="cc in ccostosDisponibles" :key="cc.codigo" :value="cc.codigo">{{ cc.nombre }}</option>
              </select>
              <v-icon size="14" class="cbl-select-chev">mdi-chevron-down</v-icon>
            </div>
            <div v-if="dashLoading || panelLoading" class="cbl-skel-list">
              <div v-for="n in 5" :key="n" class="cbl-skel-bar">
                <span class="rm-skel rm-skel--text" :style="{ width: (40 + n * 9) + '%' }"></span>
                <span class="rm-skel" style="height:6px;border-radius:99px"></span>
              </div>
            </div>
            <template v-else>
              <div v-if="pyg.length === 0" class="cbl-panel-empty">
                <v-icon size="22">mdi-file-remove-outline</v-icon>
                <span>Sin movimientos este mes</span>
              </div>
              <div
                v-for="(g, gi) in pyg"
                :key="g.grupo"
                :style="{ '--i': gi }"
                :class="['cbl-pyg-row', g.bold && 'cbl-pyg-bold', g.tipo === 'subtotal-ingreso' && 'cbl-pyg-subtotal-ingreso', g.tipo === 'subtotal-gasto' && 'cbl-pyg-subtotal-gasto', g.tipo === 'utilidad' && (g.total >= 0 ? 'cbl-pyg-utilidad-pos' : 'cbl-pyg-utilidad-neg')]"
              >
                <div class="cbl-pyg-top">
                  <span class="cbl-pyg-grupo">{{ g.grupo }}</span>
                  <span v-rm-count class="cbl-pyg-val" :class="g.bold && 'cbl-pyg-val-bold'">{{ fmt(g.total) }}</span>
                </div>
                <div v-if="!g.bold && g.tipo !== 'utilidad'" class="cbl-pyg-bar-track">
                  <div class="cbl-pyg-bar-fill" :class="g.tipo === 'ingreso' ? 'is-ingreso' : 'is-gasto'" :style="{ width: barW(g.total) + '%' }"></div>
                </div>
                <div v-if="g.cantidad > 0" class="cbl-pyg-meta">{{ g.cantidad }} registro{{ g.cantidad !== 1 ? 's' : '' }}</div>
              </div>
            </template>
          </div>

          <!-- Últimos gastos -->
          <div class="cbl-panel">
            <div class="cbl-panel-header">
              <div class="cbl-panel-title">
                <v-icon size="14" color="var(--gold)">mdi-history</v-icon>
                ÚLTIMOS GASTOS
              </div>
              <button class="cbl-panel-link" @click="go('/contabilidad/procesos/gastos')">Ver todos <v-icon size="12">mdi-arrow-right</v-icon></button>
            </div>
            <div v-if="dashLoading" class="cbl-skel-list">
              <div v-for="n in 4" :key="n" class="cbl-skel-row">
                <span class="rm-skel" style="width:30px;height:30px;border-radius:9px"></span>
                <span style="flex:1"><span class="rm-skel rm-skel--text" style="width:55%"></span><span class="rm-skel rm-skel--text" style="width:35%"></span></span>
                <span class="rm-skel rm-skel--text" style="width:58px"></span>
              </div>
            </div>
            <template v-else>
              <div v-if="ultimosGastos.length === 0" class="cbl-panel-empty">
                <v-icon size="22">mdi-receipt-text-remove-outline</v-icon>
                <span>Sin gastos registrados</span>
              </div>
              <div v-for="(g, gi) in ultimosGastos" :key="g.codigo" class="cbl-gasto-row" :style="{ '--i': gi }">
                <span class="cbl-gasto-av">{{ inicial(g.proveedor_nombre) }}</span>
                <div class="cbl-gasto-info">
                  <div class="cbl-gasto-prov">{{ g.proveedor_nombre }}</div>
                  <div class="cbl-gasto-meta">{{ fmtFecha(g.fecha) }}<template v-if="g.concepto"> · {{ g.concepto }}</template></div>
                </div>
                <span class="cbl-gasto-val">{{ fmt(g.total) }}</span>
              </div>
            </template>
          </div>

          <!-- Preliquidación de Nómina -->
          <div v-if="preliquidacion" class="cbl-panel cbl-preliq-panel">
            <div class="cbl-panel-header">
              <div class="cbl-panel-title">
                <v-icon size="14" color="var(--warning)">mdi-clock-outline</v-icon>
                PRELIQUIDACIÓN NÓMINA
              </div>
              <span class="cbl-preliq-badge">Borrador</span>
            </div>
            <template v-if="preliquidacion.total_bruto > 0">
              <div class="cbl-preliq-content">
                <div class="cbl-preliq-row">
                  <span class="cbl-preliq-lbl">Bruto Proyectado</span>
                  <span v-rm-count class="cbl-preliq-val">{{ fmt(preliquidacion.total_bruto) }}</span>
                </div>
                <div class="cbl-preliq-row">
                  <span class="cbl-preliq-lbl">Deducciones</span>
                  <span v-rm-count class="cbl-preliq-val cbl-preliq-neg">{{ fmt(preliquidacion.total_deducciones) }}</span>
                </div>
                <div class="cbl-preliq-row cbl-preliq-row-bold">
                  <span class="cbl-preliq-lbl">Neto a Pagar</span>
                  <span v-rm-count class="cbl-preliq-val cbl-preliq-pos">{{ fmt(preliquidacion.total_neto) }}</span>
                </div>
                <div class="cbl-preliq-row cbl-preliq-row-sep">
                  <span class="cbl-preliq-lbl">Aportes Empresa</span>
                  <span v-rm-count class="cbl-preliq-val">{{ fmt(preliquidacion.total_aportes_er) }}</span>
                </div>
              </div>
              <div class="cbl-preliq-footer">
                <span class="cbl-preliq-note">Basado en horas hasta hoy</span>
              </div>
            </template>
            <div v-else class="cbl-preliq-empty">
              Esta empresa no tiene una semana de nómina registrada en Nómina · Procesos · Horario Semanal.
            </div>
          </div>

        </aside>
      </div>

      <PersonalizarAtajosDialog
        v-model="dialogAbierto"
        :secciones="seccionesTodas"
        @guardar="guardar"
        @restablecer="restablecer"
      />
    </div>
  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import MainLayout from '../components/layouts/MainLayout.vue'
import PersonalizarAtajosDialog from '../components/common/PersonalizarAtajosDialog.vue'
import { useAtajosModulo } from '../composables/useAtajosModulo'
import { useAuthStore } from '../stores/auth'
import { API_BASE } from '../utils/constants'

const router = useRouter()
const go = (path) => router.push(path)

const auth = useAuthStore()
const empresa = computed(() => auth.empresa)

// ─── Fecha / mes actual ──────────────────────────────────────
const fechaHoy = computed(() => {
  const opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
  const s = new Date().toLocaleDateString('es-CO', opts)
  return s.charAt(0).toUpperCase() + s.slice(1)
})
const mesActual = computed(() =>
  new Date().toLocaleDateString('es-CO', { month: 'long' }).toUpperCase()
)

// ─── Formato moneda ──────────────────────────────────────────
function fmt(val) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD',
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }).format(parseFloat(val || 0))
}

function fmtFecha(f) {
  if (!f) return '—'
  const s = String(f).split('T')[0]
  const [y, m, d] = s.split('-')
  return `${m}/${d}/${y}`
}

// ─── Navegación (mismas rutas de siempre) ────────────────────
const seccionesBase = [
  {
    label: 'CONFIGURACIÓN',
    icon: 'mdi-cog-outline',
    color: '#4F46E5',
    iconBg: '#4F46E5',
    items: [
      { path: '/contabilidad/configuracion/proveedores',       icon: 'mdi-truck-outline',        title: 'Proveedores',       desc: 'Gestiona el catálogo de proveedores' },
      { path: '/contabilidad/configuracion/centros-costos',    icon: 'mdi-sitemap-outline',      title: 'Centros de Costo',  desc: 'Define y gestiona los centros de costo' },
      { path: '/contabilidad/configuracion/cuentas-bancarias', icon: 'mdi-bank-outline',         title: 'Cuentas Bancarias', desc: 'Registra las cuentas bancarias' },
      { path: '/contabilidad/configuracion/cuentas-contables', icon: 'mdi-book-account-outline', title: 'Cuentas Contables', desc: 'Plan de cuentas y catálogo contable' },
    ],
  },
  {
    label: 'PROCESOS',
    icon: 'mdi-lightning-bolt-outline',
    color: '#B8720B',
    iconBg: '#B8720B',
    items: [
      { path: '/contabilidad/procesos/gastos', icon: 'mdi-receipt-text-outline', title: 'Gestión de Gastos', desc: 'Registro y control de gastos operativos' },
    ],
  },
  {
    label: 'REPORTES',
    icon: 'mdi-chart-box-outline',
    color: '#15803D',
    iconBg: '#15803D',
    items: [
      { path: '/contabilidad/reportes/gastos', icon: 'mdi-file-chart-outline', title: 'Reporte de Gastos', desc: 'Análisis por período y centro de costo' },
      { path: '/contabilidad/reportes/estado-resultados', icon: 'mdi-chart-line-stacked', title: 'Estado de Resultados', desc: 'P&L por período y centro de costo' },
    ],
  },
]

const { secciones, seccionesTodas, dialogAbierto, guardar, restablecer } =
  useAtajosModulo('contabilidad', seccionesBase)

// ─── Dashboard: KPIs + P&G del mes + últimos gastos ─────────────────
const dashLoading = ref(true)
const kpis = ref({
  ingresos: { grupo: 'INGRESOS', total: 0, cantidad: 0 },
  comprasMP: { grupo: 'COMPRAS MATERIA PRIMA', total: 0, cantidad: 0 },
  nomina: { grupo: 'NÓMINA', total: 0, cantidad: 0 },
  gastosGenerales: { grupo: 'GASTOS GENERALES', total: 0, cantidad: 0 },
  otros: { grupo: 'OTROS', total: 0, cantidad: 0 },
  impuestos: { grupo: 'IMPUESTOS', total: 0, cantidad: 0 },
})
const pyg = ref([])
const totalMes = ref(0)
const cantidadMes = ref(0)
const ultimosGastos = ref([])
const preliquidacion = ref(null)
const ccostosDisponibles = ref([])
const ccostoPanelSel = ref('')

const panelLoading = ref(false)

async function cargarDashboard() {
  if (!empresa.value) { dashLoading.value = false; return }
  panelLoading.value = true
  try {
    const params = new URLSearchParams({ empresa: empresa.value })
    if (ccostoPanelSel.value) params.set('ccosto', ccostoPanelSel.value)
    const res = await fetch(`${API_BASE}/contabilidad/dashboard?${params}`)
    const json = await res.json()
    if (json.success && json.data) {
      kpis.value = json.data.kpis || kpis.value
      pyg.value = json.data.pyg || []
      totalMes.value = json.data.totalMes || 0
      cantidadMes.value = json.data.cantidadMes || 0
      ultimosGastos.value = json.data.ultimosGastos || []
      preliquidacion.value = json.data.preliquidacionNomina || null
      ccostosDisponibles.value = json.data.ccostosDisponibles || []
    }
  } catch (e) {
    console.error('cargarDashboard:', e)
  } finally {
    dashLoading.value = false
    panelLoading.value = false
  }
}

function barW(total) {
  const max = Math.max(...pyg.value.map(g => g.total))
  if (!max || max <= 0) return 0
  const p = (total / max) * 100
  return p < 4 ? 4 : p
}

function pct(total) {
  if (!totalMes.value) return '0'
  return ((total / totalMes.value) * 100).toFixed(1)
}

// ─── Tarjetas KPI del encabezado (mismos datos y rutas de siempre) ─────
const kpiTiles = computed(() => {
  const k = kpis.value
  const ing = Number(k.ingresos?.total) || 0
  // Cada egreso se muestra también como % de los ingresos del mes (si los hay).
  const share = (v) => (ing > 0 ? (Number(v) || 0) / ing * 100 : null)
  return [
    { key: 'ingresos', label: 'Ingresos', icon: 'mdi-cash-plus', color: '#4ade80', path: '/contabilidad/reportes/gastos', total: k.ingresos?.total, cantidad: k.ingresos?.cantidad || 0, share: null },
    { key: 'comprasMP', label: 'Compras M.P.', icon: 'mdi-factory', color: '#f0a83c', path: '/contabilidad/procesos/gastos', total: k.comprasMP?.total, cantidad: k.comprasMP?.cantidad || 0, share: share(k.comprasMP?.total) },
    { key: 'nomina', label: 'Nómina', icon: 'mdi-account-tie-outline', color: '#f87171', path: '/contabilidad/reportes/gastos', total: k.nomina?.total, cantidad: k.nomina?.cantidad || 0, share: share(k.nomina?.total) },
    { key: 'gastosGenerales', label: 'Gastos Generales', icon: 'mdi-chart-line', color: '#818cf8', path: '/contabilidad/reportes/gastos', total: k.gastosGenerales?.total, cantidad: k.gastosGenerales?.cantidad || 0, share: share(k.gastosGenerales?.total) },
    { key: 'impuestos', label: 'Impuestos', icon: 'mdi-calculator-variant', color: '#f5b85c', path: '/contabilidad/reportes/gastos', total: k.impuestos?.total, cantidad: k.impuestos?.cantidad || 0, share: share(k.impuestos?.total) },
  ]
})

// Resultado del mes tal como lo calcula el servidor (fila "utilidad" del P&G).
const utilidadMes = computed(() => (dashLoading.value ? null : pyg.value.find(g => g.tipo === 'utilidad') || null))

function inicial(nombre) {
  const t = String(nombre || '').trim()
  return t ? t[0].toUpperCase() : '·'
}

// ─── Checklist de cierre de mes ──────────────────────────────
const cierre = ref(null)
const cierreLoading = ref(true)

const totalMovsConciliacion = computed(() =>
  cierre.value ? cierre.value.conciliacionPendiente.reduce((s, c) => s + c.pendientes, 0) : 0
)
const cierrePendientesTotal = computed(() => {
  if (!cierre.value) return 0
  return cierre.value.conciliacionPendiente.length +
    cierre.value.gastosSinCentroCosto.cantidad +
    cierre.value.ccostosSinTomaFisica.length
})

// Cuántos de los 3 pasos del cierre ya no tienen pendientes (para el anillo de progreso).
const cierreListos = computed(() => {
  if (!cierre.value) return 0
  return [
    cierre.value.conciliacionPendiente.length === 0,
    cierre.value.gastosSinCentroCosto.cantidad === 0,
    cierre.value.ccostosSinTomaFisica.length === 0,
  ].filter(Boolean).length
})

async function cargarCierreMes() {
  if (!empresa.value) { cierreLoading.value = false; return }
  try {
    const hoy = new Date()
    const params = new URLSearchParams({
      empresa: empresa.value,
      mes: hoy.getMonth() + 1,
      anio: hoy.getFullYear(),
    })
    const res = await fetch(`${API_BASE}/contabilidad/cierre-mes?${params}`)
    const json = await res.json()
    if (json.success) cierre.value = json.data
  } catch (e) {
    console.error('cargarCierreMes:', e)
  } finally {
    cierreLoading.value = false
  }
}

onMounted(() => {
  cargarDashboard()
  cargarCierreMes()
})
</script>

<style scoped>
/* Portada de Contabilidad — usa los tokens del sistema premium (src/design). */
.mod-container { padding: 28px 28px 40px; max-width: 1320px; margin: 0 auto; }

/* ═══ HERO ═══ */
.cbl-hero {
  --rm-spot: rgba(240, 168, 60, 0.16);
  position: relative; overflow: hidden; isolation: isolate;
  border-radius: 22px; padding: 28px 28px 24px;
  background: linear-gradient(135deg, #17130e 0%, #221b12 52%, #19140d 100%);
  margin-bottom: 28px;
  box-shadow: 0 0 0 1px rgba(245, 241, 232, 0.06), 0 30px 60px -28px rgba(23, 19, 14, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  color: #f5f1e8;
  animation: rm-card-in 640ms var(--rm-ease-emph) both;
}
.cbl-hero-mesh {
  position: absolute; inset: -30% -10% auto auto; width: 70%; height: 160%; z-index: -1;
  background:
    radial-gradient(closest-side at 70% 30%, rgba(240, 168, 60, 0.22), transparent 70%),
    radial-gradient(closest-side at 30% 70%, rgba(129, 140, 248, 0.14), transparent 70%);
  filter: blur(8px);
  pointer-events: none;
}
.cbl-hero-grid {
  position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background-image:
    linear-gradient(rgba(245, 241, 232, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(245, 241, 232, 0.035) 1px, transparent 1px);
  background-size: 32px 32px;
  mask-image: radial-gradient(ellipse at 80% 0%, #000 0%, transparent 70%);
  -webkit-mask-image: radial-gradient(ellipse at 80% 0%, #000 0%, transparent 70%);
}
.cbl-hero-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; flex-wrap: wrap; margin-bottom: 24px; }
.cbl-hero-left { display: flex; align-items: center; gap: 18px; min-width: 0; }
.cbl-hero-icon {
  width: 54px; height: 54px; border-radius: 16px; flex-shrink: 0;
  display: grid; place-items: center;
  background: linear-gradient(145deg, #f5b85c, #d9880f);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 12px 28px -10px rgba(240, 168, 60, 0.75);
  animation: rm-pop 620ms var(--rm-spring) 160ms both;
}
.cbl-hero-eyebrow {
  display: inline-flex; align-items: center; gap: 8px;
  font-size: 10.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase;
  color: rgba(245, 241, 232, 0.55);
  animation: rm-fade 500ms var(--rm-ease-out) 120ms both;
}
.cbl-hero-eyebrow .rm-live-dot { color: #4ade80; }
.cbl-hero-title {
  margin: 4px 0 0; font-size: 34px; line-height: 1.05; font-weight: 800; letter-spacing: -0.035em; color: #fff;
  animation: rm-rise 560ms var(--rm-ease-emph) 140ms both;
}
.cbl-hero-sub { margin: 6px 0 0; font-size: 13.5px; color: rgba(245, 241, 232, 0.6); animation: rm-rise-sm 560ms var(--rm-ease-out) 200ms both; }
.cbl-hero-right { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; animation: rm-slide-left 560ms var(--rm-ease-out) 220ms both; }
.cbl-hero-fecha {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 12px; font-weight: 500; color: rgba(245, 241, 232, 0.62);
  background: rgba(245, 241, 232, 0.06); padding: 6px 12px; border-radius: 999px;
  box-shadow: inset 0 0 0 1px rgba(245, 241, 232, 0.08);
}
.cbl-hero-result { text-align: right; }
.cbl-hero-result-lbl { display: block; font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(245, 241, 232, 0.5); }
.cbl-hero-result-val { display: block; font-size: 26px; font-weight: 800; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; margin-top: 2px; }
.cbl-hero-result.is-pos .cbl-hero-result-val { color: #6ee7a0; }
.cbl-hero-result.is-neg .cbl-hero-result-val { color: #fca5a5; }

/* KPIs dentro del hero */
.cbl-kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; position: relative; }
.cbl-kpi {
  position: relative; overflow: hidden;
  display: flex; flex-direction: column; gap: 10px; text-align: left;
  font: inherit; color: inherit; cursor: pointer;
  background: linear-gradient(180deg, rgba(245, 241, 232, 0.075), rgba(245, 241, 232, 0.035));
  border: 0; border-radius: 15px; padding: 14px 15px 13px;
  box-shadow: inset 0 0 0 1px rgba(245, 241, 232, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.05);
  -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
  animation: rm-card-in var(--rm-d-card) var(--rm-ease-out) both;
  animation-delay: calc(var(--i) * 55ms + 240ms);
  transition: transform 380ms var(--rm-spring-soft), box-shadow var(--rm-d-hover) var(--rm-ease-out), background-color var(--rm-d-hover);
}
.cbl-kpi::after {
  content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
  background: radial-gradient(160px circle at 0% 0%, color-mix(in srgb, var(--kc) 22%, transparent), transparent 70%);
  opacity: 0.6; transition: opacity var(--rm-d-tab) var(--rm-ease-out);
}
.cbl-kpi:hover { transform: translate3d(0, -3px, 0); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--kc) 40%, transparent), 0 14px 30px -16px color-mix(in srgb, var(--kc) 70%, transparent); }
.cbl-kpi:hover::after { opacity: 1; }
.cbl-kpi:active { transform: translate3d(0, -1px, 0) scale(0.985); transition-duration: var(--rm-d-instant); }
.cbl-kpi:focus-visible { outline: 2px solid var(--kc); outline-offset: 2px; }
.cbl-kpi-head { display: flex; align-items: center; gap: 8px; position: relative; }
.cbl-kpi-icon {
  width: 28px; height: 28px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: var(--kc);
  background: color-mix(in srgb, var(--kc) 16%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--kc) 26%, transparent);
  transition: transform 420ms var(--rm-spring);
}
.cbl-kpi:hover .cbl-kpi-icon { transform: scale(1.08) rotate(-5deg); }
.cbl-kpi-lbl { font-size: 10.5px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(245, 241, 232, 0.62); }
.cbl-kpi-val { position: relative; font-size: 21px; font-weight: 800; letter-spacing: -0.03em; color: #fff; line-height: 1.1; white-space: nowrap; font-variant-numeric: tabular-nums; min-height: 23px; }
.cbl-kpi-skel { display: inline-block; width: 110px; height: 20px; border-radius: 6px; --rm-skel-a: rgba(245, 241, 232, 0.07); --rm-skel-b: rgba(245, 241, 232, 0.16); }
.cbl-kpi-foot { position: relative; display: flex; align-items: center; gap: 8px; min-height: 14px; }
.cbl-kpi-track { flex: 1; height: 4px; border-radius: 99px; background: rgba(245, 241, 232, 0.08); overflow: hidden; }
.cbl-kpi-fill { display: block; height: 100%; border-radius: inherit; background: var(--kc); transform-origin: left; animation: rm-grow-x var(--rm-d-chart) var(--rm-ease-out) both; animation-delay: calc(var(--i) * 70ms + 520ms); box-shadow: 0 0 10px var(--kc); }
.cbl-kpi-share { font-size: 10.5px; font-weight: 600; color: rgba(245, 241, 232, 0.5); white-space: nowrap; font-variant-numeric: tabular-nums; }

/* ═══ CUERPO ═══ */
.cbl-body { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 24px; align-items: start; }
@media (max-width: 1080px) { .cbl-body { grid-template-columns: 1fr; } }

/* Navegación */
.mod-nav-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.cbl-nav-title { font-size: 15px; font-weight: 800; letter-spacing: -0.015em; color: var(--rm-ink); }
.mod-personalizar {
  display: inline-flex; align-items: center; gap: 6px;
  font: inherit; font-size: 12px; font-weight: 600; color: var(--rm-ink-2);
  padding: 7px 12px; border-radius: 10px; border: 0; cursor: pointer;
  background: var(--rm-surface); box-shadow: var(--rm-e1);
  transition: transform var(--rm-d-hover) var(--rm-ease-out), box-shadow var(--rm-d-hover) var(--rm-ease-out), color var(--rm-d-hover);
}
.mod-personalizar:hover { color: var(--rm-ink); box-shadow: var(--rm-e2); transform: translate3d(0, -1px, 0); }
.mod-personalizar:hover .v-icon { transform: rotate(90deg); }
.mod-personalizar .v-icon { transition: transform 420ms var(--rm-spring); }
.mod-personalizar:focus-visible { outline: 2px solid var(--rm-focus-ring); outline-offset: 2px; }
.cbl-sec { margin-bottom: 24px; }
.cbl-sec-label {
  display: flex; align-items: center; gap: 8px;
  font-size: 10.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase;
  color: var(--rm-ink-3); margin-bottom: 10px;
}
.cbl-sec-dot { width: 6px; height: 6px; border-radius: 2px; background: var(--ac); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ac) 18%, transparent); }
.cbl-sec-count { margin-left: auto; font-size: 10px; color: var(--rm-ink-4); font-variant-numeric: tabular-nums; }
.cbl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
.cbl-card {
  display: flex; align-items: center; gap: 14px;
  padding: 15px 16px; border-radius: 15px;
  background: var(--rm-surface);
  box-shadow: var(--rm-e1), var(--rm-inner-hi);
  cursor: pointer; overflow: hidden;
  animation: rm-card-in var(--rm-d-card) var(--rm-ease-out) both;
  animation-delay: calc(var(--i) * 45ms + 300ms);
  transition: transform 380ms var(--rm-spring-soft), box-shadow var(--rm-d-tab) var(--rm-ease-out);
  --rm-spot: color-mix(in srgb, var(--ac) 12%, transparent);
}
.cbl-card:hover { transform: translate3d(0, -3px, 0); box-shadow: var(--rm-e3), inset 0 0 0 1px color-mix(in srgb, var(--ac) 30%, transparent); }
.cbl-card:active { transform: translate3d(0, -1px, 0) scale(0.99); transition-duration: var(--rm-d-instant); }
.cbl-card:focus-visible { outline: 2px solid var(--ac); outline-offset: 2px; }
.cbl-card-icon {
  width: 42px; height: 42px; border-radius: 12px; flex-shrink: 0;
  display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, color-mix(in srgb, var(--ac) 78%, #fff), var(--ac));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 8px 18px -10px var(--ac);
  transition: transform 420ms var(--rm-spring);
}
.cbl-card:hover .cbl-card-icon { transform: scale(1.06) rotate(-4deg); }
.cbl-card-body { flex: 1; min-width: 0; }
.cbl-card-title { font-size: 13.5px; font-weight: 700; letter-spacing: -0.01em; color: var(--rm-ink); margin-bottom: 2px; }
.cbl-card-desc { font-size: 11.5px; color: var(--rm-ink-3); line-height: 1.4; }
.cbl-card-arrow {
  width: 28px; height: 28px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: var(--ac);
  background: color-mix(in srgb, var(--ac) 10%, transparent);
  opacity: 0; transform: translate3d(-6px, 0, 0);
  transition: opacity var(--rm-d-hover) var(--rm-ease-out), transform var(--rm-d-tab) var(--rm-spring);
}
.cbl-card:hover .cbl-card-arrow, .cbl-card:focus-visible .cbl-card-arrow { opacity: 1; transform: none; }

/* ═══ Paneles laterales ═══ */
.cbl-side { display: flex; flex-direction: column; gap: 16px; }
.cbl-panel {
  background: var(--rm-surface);
  border-radius: 16px; padding: 16px 16px 14px;
  box-shadow: var(--rm-e2), var(--rm-inner-hi);
  animation: rm-slide-left 560ms var(--rm-ease-out) both;
}
.cbl-side > .cbl-panel:nth-child(2) { animation-delay: 70ms; }
.cbl-side > .cbl-panel:nth-child(3) { animation-delay: 140ms; }
.cbl-side > .cbl-panel:nth-child(4) { animation-delay: 210ms; }
.cbl-panel-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.cbl-panel-title { display: flex; align-items: center; gap: 7px; font-size: 10.5px; font-weight: 700; letter-spacing: 0.1em; color: var(--rm-ink-3); }
.cbl-panel-link {
  display: inline-flex; align-items: center; gap: 3px;
  border: none; background: transparent; cursor: pointer; font: inherit;
  font-size: 11.5px; font-weight: 700; color: var(--indigo);
  padding: 4px 8px; border-radius: 8px;
  transition: background-color var(--rm-d-hover) var(--rm-ease-out);
}
.cbl-panel-link .v-icon { transition: transform var(--rm-d-tab) var(--rm-spring); }
.cbl-panel-link:hover { background: var(--indigo-wash); }
.cbl-panel-link:hover .v-icon { transform: translate3d(2px, 0, 0); }
.cbl-panel-link:focus-visible { outline: 2px solid var(--indigo); outline-offset: 1px; }

.cbl-select-wrap { position: relative; margin-bottom: 12px; }
.cbl-select-ic, .cbl-select-chev { position: absolute; top: 50%; transform: translateY(-50%); color: var(--rm-ink-3); pointer-events: none; }
.cbl-select-ic { left: 11px; }
.cbl-select-chev { right: 10px; transition: transform var(--rm-d-tab) var(--rm-spring); }
.cbl-select-wrap:focus-within .cbl-select-chev { transform: translateY(-50%) rotate(180deg); color: var(--rm-accent); }
.cbl-panel-select {
  width: 100%; appearance: none; -webkit-appearance: none;
  padding: 9px 30px 9px 32px;
  border-radius: 10px; border: 0;
  background: var(--rm-surface-sunken); color: var(--rm-ink);
  box-shadow: inset 0 0 0 1px var(--rm-hairline);
  font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer;
  transition: box-shadow var(--rm-d-field) var(--rm-ease-out), background-color var(--rm-d-field);
}
.cbl-panel-select:hover { box-shadow: inset 0 0 0 1px var(--rm-hairline-strong); }
.cbl-panel-select:focus { outline: none; background: var(--rm-surface); box-shadow: inset 0 0 0 1.5px var(--rm-accent), var(--rm-focus); }

.cbl-skel-list { display: flex; flex-direction: column; gap: 12px; padding: 4px 2px; }
.cbl-skel-row { display: flex; align-items: center; gap: 10px; }
.cbl-skel-bar { display: flex; flex-direction: column; gap: 6px; }
.cbl-panel-empty {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  padding: 18px 0; font-size: 12px; color: var(--rm-ink-4);
}

/* P&G: barras por grupo */
.cbl-pyg-row { padding: 7px 6px 8px; border-radius: 10px; animation: rm-rise-sm 420ms var(--rm-ease-out) both; animation-delay: calc(var(--i) * 40ms); transition: background-color var(--rm-d-hover); }
.cbl-pyg-row:not(.cbl-pyg-bold):hover { background: var(--rm-surface-hover); }
.cbl-pyg-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; gap: 8px; }
.cbl-pyg-grupo { font-size: 12px; font-weight: 600; color: var(--rm-ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cbl-pyg-val { font-size: 12.5px; font-weight: 700; color: var(--rm-ink); flex-shrink: 0; font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
.cbl-pyg-bar-track { height: 6px; border-radius: 99px; background: var(--rm-skel-a); overflow: hidden; }
.cbl-pyg-bar-fill {
  height: 100%; border-radius: inherit;
  transform-origin: left; animation: rm-grow-x var(--rm-d-chart) var(--rm-ease-out) both; animation-delay: calc(var(--i) * 60ms + 120ms);
  transition: width 500ms var(--rm-ease-out);
}
.cbl-pyg-bar-fill.is-ingreso { background: linear-gradient(90deg, color-mix(in srgb, var(--success) 60%, transparent), var(--success)); }
.cbl-pyg-bar-fill.is-gasto { background: linear-gradient(90deg, color-mix(in srgb, var(--gold) 60%, transparent), var(--gold)); }
.cbl-pyg-meta { font-size: 10.5px; color: var(--rm-ink-4); margin-top: 4px; }
.cbl-pyg-bold { padding: 10px 10px 9px !important; margin-top: 10px; border-radius: 11px; }
.cbl-pyg-bold .cbl-pyg-top { margin-bottom: 0; }
.cbl-pyg-bold .cbl-pyg-grupo { font-weight: 800; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.08em; }
.cbl-pyg-val-bold { font-size: 14px !important; font-weight: 800 !important; }
.cbl-pyg-subtotal-ingreso { background: color-mix(in srgb, var(--success) 9%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--success) 18%, transparent); }
.cbl-pyg-subtotal-ingreso .cbl-pyg-val-bold, .cbl-pyg-subtotal-ingreso .cbl-pyg-grupo { color: var(--success) !important; }
.cbl-pyg-subtotal-gasto { background: color-mix(in srgb, var(--error) 8%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--error) 16%, transparent); margin-top: 14px !important; }
.cbl-pyg-subtotal-gasto .cbl-pyg-val-bold, .cbl-pyg-subtotal-gasto .cbl-pyg-grupo { color: var(--error) !important; }
.cbl-pyg-utilidad-pos { background: linear-gradient(135deg, color-mix(in srgb, var(--success) 14%, transparent), color-mix(in srgb, var(--success) 5%, transparent)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--success) 26%, transparent); }
.cbl-pyg-utilidad-pos .cbl-pyg-val-bold, .cbl-pyg-utilidad-pos .cbl-pyg-grupo { color: var(--success) !important; }
.cbl-pyg-utilidad-neg { background: linear-gradient(135deg, color-mix(in srgb, var(--error) 14%, transparent), color-mix(in srgb, var(--error) 5%, transparent)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--error) 26%, transparent); }
.cbl-pyg-utilidad-neg .cbl-pyg-val-bold, .cbl-pyg-utilidad-neg .cbl-pyg-grupo { color: var(--error) !important; }

/* Checklist de cierre de mes */
.cbl-cierre-mes-lbl {
  font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
  color: var(--rm-accent-strong); background: var(--rm-accent-wash); padding: 3px 8px; border-radius: 99px;
}
.cbl-cierre-progreso { display: flex; align-items: center; gap: 12px; padding: 4px 4px 12px; margin-bottom: 6px; border-bottom: 1px solid var(--rm-hairline); }
.cbl-ring { width: 44px; height: 44px; transform: rotate(-90deg); flex-shrink: 0; }
.cbl-ring circle { fill: none; stroke-width: 4; }
.cbl-ring-bg { stroke: var(--rm-skel-a); }
.cbl-ring-fg {
  stroke: var(--success); stroke-linecap: round; stroke-dasharray: 113.1;
  transition: stroke-dashoffset 1s var(--rm-ease-out);
  animation: cbl-ring-in 1.1s var(--rm-ease-out) 200ms both;
}
@keyframes cbl-ring-in { from { stroke-dashoffset: 113.1; } }
.cbl-cierre-cuenta { font-size: 13px; font-weight: 700; color: var(--rm-ink); }
.cbl-cierre-cuenta b { font-size: 16px; font-weight: 800; }
.cbl-cierre-estado { font-size: 11.5px; color: var(--rm-ink-3); margin-top: 1px; }
.cbl-cierre-item {
  display: flex; align-items: center; gap: 11px;
  padding: 9px 8px; border-radius: 11px; cursor: pointer;
  animation: rm-rise-sm 420ms var(--rm-ease-out) both;
  transition: background-color var(--rm-d-hover) var(--rm-ease-out), transform var(--rm-d-tab) var(--rm-spring-soft);
}
.cbl-cierre-item:nth-of-type(2) { animation-delay: 50ms; }
.cbl-cierre-item:nth-of-type(3) { animation-delay: 100ms; }
.cbl-cierre-item:hover { background: var(--rm-surface-hover); transform: translate3d(2px, 0, 0); }
.cbl-cierre-item:focus-visible { outline: 2px solid var(--rm-focus-ring); outline-offset: 1px; }
.cbl-cierre-ic { width: 26px; height: 26px; border-radius: 8px; flex-shrink: 0; display: grid; place-items: center; }
.cbl-cierre-warn .cbl-cierre-ic { color: var(--warning); background: var(--warning-wash); }
.cbl-cierre-done .cbl-cierre-ic { color: var(--success); background: var(--success-wash); }
.cbl-cierre-txt { min-width: 0; flex: 1; }
.cbl-cierre-lbl { font-size: 12.5px; font-weight: 700; color: var(--rm-ink); }
.cbl-cierre-sub { font-size: 11px; color: var(--rm-ink-3); margin-top: 1px; line-height: 1.4; }
.cbl-cierre-warn .cbl-cierre-lbl { color: var(--warning); }
.cbl-cierre-done { opacity: 0.75; }
.cbl-cierre-go { color: var(--rm-ink-4); opacity: 0; transition: opacity var(--rm-d-hover), transform var(--rm-d-tab) var(--rm-spring); }
.cbl-cierre-item:hover .cbl-cierre-go { opacity: 1; transform: translate3d(2px, 0, 0); }

/* Últimos gastos */
.cbl-gasto-row {
  display: flex; align-items: center; gap: 10px;
  padding: 7px 6px; border-radius: 10px;
  animation: rm-rise-sm 420ms var(--rm-ease-out) both; animation-delay: calc(var(--i) * 40ms + 60ms);
  transition: background-color var(--rm-d-hover);
}
.cbl-gasto-row:hover { background: var(--rm-surface-hover); }
.cbl-gasto-av {
  width: 30px; height: 30px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center;
  font-size: 12px; font-weight: 800; color: var(--rm-accent-strong);
  background: var(--rm-accent-wash);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 18%, transparent);
}
.cbl-gasto-info { min-width: 0; flex: 1; }
.cbl-gasto-prov { font-size: 12.5px; font-weight: 600; color: var(--rm-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cbl-gasto-meta { font-size: 10.5px; color: var(--rm-ink-4); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
.cbl-gasto-val { flex-shrink: 0; font-size: 12.5px; font-weight: 700; color: var(--rm-ink); font-variant-numeric: tabular-nums; }

/* Preliquidación de Nómina */
.cbl-preliq-panel { background: radial-gradient(260px 120px at 100% 0%, color-mix(in srgb, var(--warning) 10%, transparent), transparent 70%), var(--rm-surface); }
.cbl-preliq-badge {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
  background: var(--warning-wash); color: var(--warning);
  padding: 3px 8px; border-radius: 99px;
}
.cbl-preliq-badge::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: currentColor; animation: rm-pulse-dot 2s infinite; }
.cbl-preliq-content { display: flex; flex-direction: column; gap: 2px; }
.cbl-preliq-row { display: flex; justify-content: space-between; align-items: center; padding: 7px 2px; font-size: 12.5px; }
.cbl-preliq-row-bold { padding: 10px 2px; border-top: 1px solid var(--rm-hairline); border-bottom: 1px solid var(--rm-hairline); }
.cbl-preliq-row-sep { margin-top: 4px; }
.cbl-preliq-lbl { color: var(--rm-ink-3); font-weight: 500; }
.cbl-preliq-val { font-weight: 700; color: var(--rm-ink); font-variant-numeric: tabular-nums; }
.cbl-preliq-neg { color: var(--error); }
.cbl-preliq-pos { color: var(--success); font-size: 14px; font-weight: 800; }
.cbl-preliq-footer { margin-top: 8px; padding-top: 8px; }
.cbl-preliq-note { font-size: 10.5px; color: var(--rm-ink-4); }
.cbl-preliq-empty { padding: 12px 0 4px; font-size: 12px; line-height: 1.5; color: var(--rm-ink-3); }

@media (max-width: 640px) {
  .mod-container { padding: 16px 16px 32px; }
  .cbl-hero { padding: 20px 18px; border-radius: 18px; }
  .cbl-hero-title { font-size: 28px; }
  .cbl-hero-right { align-items: flex-start; }
  .cbl-hero-result { text-align: left; }
  .cbl-kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cbl-kpi-val { font-size: 18px; }
  .cbl-kpi-foot { flex-direction: column; align-items: stretch; gap: 5px; }
}
</style>
