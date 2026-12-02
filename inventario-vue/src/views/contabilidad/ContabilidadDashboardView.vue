<template>
  <MainLayout>
    <div class="cont-dash-wrap">
      <PageHeader
        title="Contabilidad — Estado del Mes"
        description="Resumen de ingresos, egresos y resultados del mes actual con proyección de nómina"
        :crumbs="['Contabilidad', 'Dashboard']"
      />

      <!-- LOADING -->
      <div v-if="loading" class="cont-dash-loading" aria-busy="true" aria-label="Calculando estado de resultados">
        <div class="cont-dash-left">
          <div class="pyg-kpis">
            <div v-for="n in 3" :key="n" class="dash-skel-card">
              <span class="rm-skel" style="width:38px;height:38px;border-radius:11px"></span>
              <span class="rm-skel rm-skel--text" style="width:40%;margin-top:16px"></span>
              <span class="rm-skel rm-skel--num" style="margin-top:8px"></span>
            </div>
          </div>
          <div class="dash-skel-card" style="height:300px">
            <span class="rm-skel rm-skel--title" style="width:40%"></span>
            <div v-for="n in 7" :key="n" class="dash-skel-line">
              <span class="rm-skel rm-skel--text" style="width:30%"></span>
              <span class="rm-skel rm-skel--text" style="width:80px"></span>
            </div>
          </div>
        </div>
        <div class="cont-dash-right">
          <div class="dash-skel-card" style="height:220px"><span class="rm-skel rm-skel--title" style="width:60%"></span></div>
          <div class="dash-skel-card" style="height:300px"><span class="rm-skel rm-skel--title" style="width:50%"></span></div>
        </div>
      </div>

      <!-- CONTENIDO PRINCIPAL -->
      <div v-else class="cont-dash-grid">
        <!-- PANEL IZQUIERDO: Estado de Resultados -->
        <div class="cont-dash-left">
          <!-- KPI CARDS -->
          <div class="pyg-kpis">
            <KpiCard
              :index="0"
              label="Ingresos"
              :value="formatMoneda(data.pyg.totalIngresos)"
              icon="mdi-trending-up"
              color="var(--success)"
              value-color="var(--success)"
            />
            <KpiCard
              :index="1"
              label="Egresos"
              :value="formatMoneda(data.pyg.totalGastos)"
              icon="mdi-receipt-text-outline"
              color="var(--indigo)"
              value-color="var(--indigo)"
            />
            <KpiCard
              :index="2"
              label="Utilidad"
              :value="formatMoneda(data.pyg.utilidad)"
              :icon="data.pyg.utilidad >= 0 ? 'mdi-cash-multiple' : 'mdi-alert'"
              :color="data.pyg.utilidad >= 0 ? 'var(--success)' : 'var(--error)'"
              :value-color="data.pyg.utilidad >= 0 ? 'var(--success)' : 'var(--error)'"
            />
          </div>

          <!-- CASCADA: de los ingresos a la utilidad (mismos números de la tabla) -->
          <div v-if="data.pyg.totalIngresos || data.pyg.totalGastos" class="pyg-card dash-chart-card">
            <div class="pyg-card-header">
              <v-icon size="18" color="var(--gold)">mdi-chart-waterfall</v-icon>
              <span class="pyg-card-title">De los ingresos a la utilidad</span>
            </div>
            <div class="dash-chart-body">
              <RmWaterfall :pasos="pasosCascada" :format="formatMoneda" />
            </div>
          </div>

          <!-- TABLA P&G -->
          <div class="pyg-card">
            <div class="pyg-card-header">
              <v-icon size="18" color="var(--indigo)">mdi-file-chart-outline</v-icon>
              <span class="pyg-card-title">Estado de Resultados — Mes Actual</span>
            </div>

            <table class="pyg-table">
              <tbody>
                <!-- INGRESOS -->
                <tr class="pyg-row-header">
                  <td colspan="2" class="fw-bold">INGRESOS</td>
                </tr>
                <tr v-for="item in data.pyg.ingresos" :key="item.grupo" class="pyg-row-item">
                  <td class="pyg-label">{{ item.grupo }}</td>
                  <td class="pyg-value text-right">{{ formatMoneda(item.total) }}</td>
                </tr>
                <tr class="pyg-row-subtotal">
                  <td class="fw-bold">TOTAL INGRESOS</td>
                  <td v-rm-count class="fw-bold text-right">{{ formatMoneda(data.pyg.totalIngresos) }}</td>
                </tr>

                <!-- EGRESOS -->
                <tr class="pyg-row-header">
                  <td colspan="2" class="fw-bold">EGRESOS</td>
                </tr>
                <tr v-for="item in data.pyg.egresos" :key="item.grupo" class="pyg-row-item">
                  <td class="pyg-label">{{ item.grupo }}</td>
                  <td class="pyg-value text-right">{{ formatMoneda(item.total) }}</td>
                </tr>
                <tr class="pyg-row-subtotal">
                  <td class="fw-bold">TOTAL EGRESOS</td>
                  <td v-rm-count class="fw-bold text-right">{{ formatMoneda(data.pyg.totalGastos) }}</td>
                </tr>

                <!-- UTILIDAD -->
                <tr class="pyg-row-utilidad">
                  <td class="fw-bold">UTILIDAD NETA</td>
                  <td v-rm-count class="fw-bold text-right" :style="{ color: data.pyg.utilidad >= 0 ? 'var(--success)' : 'var(--error)' }">
                    {{ formatMoneda(data.pyg.utilidad) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- PANEL DERECHO: Movimientos y Preliquidación -->
        <div class="cont-dash-right">
          <!-- PRELIQUIDACIÓN DE NÓMINA -->
          <div v-if="data.preliquidacion" class="preq-card">
            <div class="preq-header">
              <v-icon size="18" color="var(--warning)">mdi-clock-outline</v-icon>
              <span class="preq-title">Preliquidación de Nómina</span>
              <span class="preq-badge">En Borrador</span>
            </div>

            <div class="preq-content">
              <div class="preq-row">
                <span class="preq-label">Bruto Proyectado</span>
                <span class="preq-value">{{ formatMoneda(data.preliquidacion.total_bruto) }}</span>
              </div>
              <div class="preq-row">
                <span class="preq-label">Deducciones</span>
                <span class="preq-value text-error">{{ formatMoneda(data.preliquidacion.total_deducciones) }}</span>
              </div>
              <div class="preq-row">
                <span class="preq-label">Neto a Pagar</span>
                <span class="preq-value fw-bold text-success">{{ formatMoneda(data.preliquidacion.total_neto) }}</span>
              </div>
              <div class="preq-row">
                <span class="preq-label">Aportes Empresa</span>
                <span class="preq-value">{{ formatMoneda(data.preliquidacion.total_aportes_er) }}</span>
              </div>
            </div>

            <div class="preq-footer">
              <span class="preq-note">Basado en horas hasta {{ fechaHoy }}</span>
              <router-link to="/nomina/liquidacion" class="preq-link">
                Ver liquidación →
              </router-link>
            </div>
          </div>

          <!-- ÚLTIMOS MOVIMIENTOS -->
          <div class="mov-card">
            <div class="mov-header">
              <v-icon size="18" color="var(--indigo)">mdi-receipt</v-icon>
              <span class="mov-title">Últimos Movimientos</span>
            </div>

            <div v-if="data.ultimosGastos.length" class="mov-list">
              <div v-for="(gasto, gi) in data.ultimosGastos" :key="gasto.codigo" class="mov-item" :style="{ '--i': gi }">
                <div class="mov-item-header">
                  <span class="mov-concepto">{{ gasto.concepto }}</span>
                  <span class="mov-proveedor">{{ gasto.proveedor_nombre }}</span>
                </div>
                <div class="mov-item-footer">
                  <span class="mov-fecha">{{ formatFecha(gasto.fecha) }}</span>
                  <span class="mov-total">{{ formatMoneda(gasto.total) }}</span>
                </div>
              </div>
            </div>
            <div v-else class="mov-empty">
              No hay movimientos este mes
            </div>
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import MainLayout from '../../components/layouts/MainLayout.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import KpiCard from '../../components/common/KpiCard.vue'
import RmWaterfall from '../../design/components/RmWaterfall.vue'
import { formatMoneda } from '../../utils/formatters'
import axios from 'axios'

const loading = ref(false)
const data = ref({
  pyg: {
    totalIngresos: 0,
    totalGastos: 0,
    utilidad: 0,
    ingresos: [],
    egresos: []
  },
  preliquidacion: null,
  ultimosGastos: []
})

const empresa = ref(localStorage.getItem('empresa') || '')

// Cascada con los mismos totales que muestra la tabla P&G de abajo.
const pasosCascada = computed(() => [
  { label: 'Ingresos', value: data.value.pyg.totalIngresos, tipo: 'total' },
  ...data.value.pyg.egresos.filter(e => Number(e.total) > 0).map(e => ({ label: e.grupo, value: e.total, tipo: 'resta' })),
  { label: 'Utilidad', value: data.value.pyg.utilidad, tipo: 'resultado' },
])

// Formato de fecha unico de la app: MM/DD/AAAA. Se arma a mano en vez de
// usar toLocaleDateString con un locale, porque 'es-CO' rinde D/M/AAAA y
// cualquier locale depende de la tabla del navegador.
function fechaMMDDAAAA(d) {
  if (!d || isNaN(d.getTime())) return '—'
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${mm}/${dd}/${d.getFullYear()}`
}

const fechaHoy = computed(() => fechaMMDDAAAA(new Date()))

function formatFecha(fecha) {
  return fechaMMDDAAAA(new Date(fecha))
}

async function cargarDashboard() {
  loading.value = true
  try {
    const response = await axios.get('/api/contabilidad/dashboard', {
      params: { empresa: empresa.value }
    })

    const dashboard = response.data.data

    // Mapear P&G
    data.value.pyg = {
      totalIngresos: dashboard.kpis.ingresos?.total || 0,
      totalGastos: dashboard.kpis.comprasMP?.total + dashboard.kpis.nomina?.total + dashboard.kpis.gastosGenerales?.total + dashboard.kpis.impuestos?.total || 0,
      utilidad: (dashboard.kpis.ingresos?.total || 0) - (dashboard.kpis.comprasMP?.total + dashboard.kpis.nomina?.total + dashboard.kpis.gastosGenerales?.total + dashboard.kpis.impuestos?.total || 0),
      ingresos: [
        { grupo: 'Ventas', total: dashboard.kpis.ingresos?.total || 0 },
        { grupo: 'Otros Ingresos', total: dashboard.kpis.otros?.total || 0 }
      ],
      egresos: [
        { grupo: 'Materia Prima', total: dashboard.kpis.comprasMP?.total || 0 },
        { grupo: 'Nómina', total: dashboard.kpis.nomina?.total || 0 },
        { grupo: 'Gastos Generales', total: dashboard.kpis.gastosGenerales?.total || 0 },
        { grupo: 'Impuestos', total: dashboard.kpis.impuestos?.total || 0 }
      ]
    }

    // Preliquidación
    if (dashboard.preliquidacionNomina && dashboard.preliquidacionNomina.total_bruto > 0) {
      data.value.preliquidacion = dashboard.preliquidacionNomina
    }

    // Últimos gastos
    data.value.ultimosGastos = (dashboard.ultimosGastos || []).slice(0, 8)
  } catch (err) {
    console.error('Error cargando dashboard:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  cargarDashboard()
})
</script>

<style scoped>
/* Dashboard de Contabilidad — sistema premium (src/design) */
.cont-dash-wrap { padding: 0 0 32px; }
.cont-dash-grid, .cont-dash-loading {
  display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 20px; max-width: 1600px; margin: 0 auto;
}
@media (max-width: 1100px) { .cont-dash-grid, .cont-dash-loading { grid-template-columns: 1fr; } }
.cont-dash-left, .cont-dash-right { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.dash-skel-card { background: var(--rm-surface); border-radius: var(--rm-r-lg); padding: 18px; box-shadow: var(--rm-e1); }
.dash-skel-line { display: flex; justify-content: space-between; padding: 8px 0; }

.pyg-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
@media (max-width: 760px) { .pyg-kpis { grid-template-columns: 1fr; } }

.pyg-card, .preq-card, .mov-card {
  background: var(--rm-surface); border-radius: var(--rm-r-lg); overflow: hidden;
  box-shadow: var(--rm-e2), var(--rm-inner-hi);
  animation: rm-card-in var(--rm-d-card) var(--rm-ease-out) both;
}
.cont-dash-left > .pyg-card:nth-child(2) { animation-delay: 160ms; }
.cont-dash-left > .pyg-card:nth-child(3) { animation-delay: 240ms; }
.cont-dash-right > :nth-child(1) { animation: rm-slide-left 560ms var(--rm-ease-out) 120ms both; }
.cont-dash-right > :nth-child(2) { animation: rm-slide-left 560ms var(--rm-ease-out) 200ms both; }
.pyg-card-header, .preq-header, .mov-header {
  display: flex; align-items: center; gap: 10px; padding: 15px 18px;
  border-bottom: 1px solid var(--rm-hairline);
}
.pyg-card-title, .preq-title, .mov-title { font-size: 12.5px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; color: var(--rm-ink); flex: 1; }
.dash-chart-body { padding: 34px 18px 16px; }

.pyg-table { width: 100%; border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
.pyg-table td { padding: 10px 18px; border-bottom: 1px solid var(--rm-grid-line); color: var(--rm-ink-2); }
.pyg-row-header td { font-size: 10.5px; letter-spacing: 0.1em; color: var(--rm-accent-strong); padding-top: 16px; background: transparent; }
.pyg-row-item { transition: background-color var(--rm-d-hover); }
.pyg-row-item:hover { background: var(--rm-surface-hover); }
.pyg-label { padding-left: 30px !important; }
.pyg-value { color: var(--rm-ink); font-weight: 600; }
.pyg-row-subtotal td { background: color-mix(in srgb, var(--rm-surface-sunken) 75%, transparent); color: var(--rm-ink); font-weight: 700; }
.pyg-row-utilidad td { background: linear-gradient(90deg, #1f1a13, #2a2116); color: #fff; font-size: 15px; font-weight: 800; padding: 15px 18px; border: 0; letter-spacing: -0.01em; }
.fw-bold { font-weight: 700; }
.text-right { text-align: right; }

.preq-card { background: radial-gradient(300px 140px at 100% 0%, color-mix(in srgb, var(--warning) 10%, transparent), transparent 70%), var(--rm-surface); }
.preq-badge {
  display: inline-flex; align-items: center; gap: 5px; font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
  padding: 3px 8px; border-radius: 999px; background: var(--warning-wash); color: var(--warning);
}
.preq-badge::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: currentColor; animation: rm-pulse-dot 2s infinite; }
.preq-content { padding: 8px 18px; }
.preq-row { display: flex; justify-content: space-between; padding: 9px 0; font-size: 13px; border-bottom: 1px solid var(--rm-grid-line); }
.preq-row:last-child { border-bottom: 0; }
.preq-label { color: var(--rm-ink-3); }
.preq-value { font-weight: 700; color: var(--rm-ink); font-variant-numeric: tabular-nums; }
.text-error { color: var(--error) !important; }
.text-success { color: var(--success) !important; }
.preq-footer { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 18px; border-top: 1px solid var(--rm-hairline); background: color-mix(in srgb, var(--rm-surface-sunken) 45%, transparent); }
.preq-note { font-size: 11px; color: var(--rm-ink-4); }
.preq-link { font-size: 12px; font-weight: 700; color: var(--indigo); text-decoration: none; padding: 4px 8px; border-radius: 8px; transition: background-color var(--rm-d-hover); }
.preq-link:hover { background: var(--indigo-wash); }

.mov-list { padding: 6px; }
.mov-item {
  padding: 10px 12px; border-radius: 11px;
  animation: rm-rise-sm 420ms var(--rm-ease-out) both; animation-delay: calc(var(--i) * 40ms + 200ms);
  transition: background-color var(--rm-d-hover), transform var(--rm-d-tab) var(--rm-spring-soft);
}
.mov-item:hover { background: var(--rm-surface-hover); transform: translate3d(2px, 0, 0); }
.mov-item-header { display: flex; flex-direction: column; gap: 1px; margin-bottom: 4px; }
.mov-concepto { font-size: 13px; font-weight: 700; color: var(--rm-ink); }
.mov-proveedor { font-size: 11.5px; color: var(--rm-ink-3); }
.mov-item-footer { display: flex; justify-content: space-between; align-items: center; }
.mov-fecha { font-size: 11px; color: var(--rm-ink-4); font-variant-numeric: tabular-nums; }
.mov-total { font-size: 13px; font-weight: 800; color: var(--rm-ink); font-variant-numeric: tabular-nums; }
.mov-empty { padding: 28px 18px; text-align: center; color: var(--rm-ink-4); font-size: 13px; }
</style>
