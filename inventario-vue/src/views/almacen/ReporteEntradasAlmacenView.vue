<template>
  <MainLayout>
    <div class="ea-container lista-std eal-std">

      <PageHeader
        title="Entradas de Almacén"
        description="Historial de entradas de materia prima registradas en el sistema"
        :crumbs="['Almacén', 'Reportes', 'Entradas de Almacén']"
      />

      <!-- FILTROS -->
      <div class="ea-form-card">
        <div class="ea-form-row">
          <div class="ea-field">
            <CampoFecha
              v-model="filtros.desde"
              label="Desde"
              variant="outlined"
              density="compact"
              hide-details
            />
          </div>
          <div class="ea-field">
            <CampoFecha
              v-model="filtros.hasta"
              label="Hasta"
              variant="outlined"
              density="compact"
              hide-details
            />
          </div>
          <div class="ea-field ea-field--btn">
            <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-magnify"
              :loading="loading"
              @click="buscar"
            >
              Consultar
            </v-btn>
            <v-btn
              v-if="rows.length"
              color="secondary"
              variant="flat"
              prepend-icon="mdi-printer"
              @click="imprimir"
            >
              Imprimir
            </v-btn>
          </div>
        </div>
      </div>

      <!-- KPIs -->
      <div v-if="rows.length" class="ea-kpis">
        <KpiCard :index="0" label="Entradas" :value="String(entradasDistintas)" icon="mdi-tray-arrow-down" color="var(--gold)" />
        <KpiCard :index="1" label="Productos distintos" :value="String(productosDistintos)" icon="mdi-package-variant" color="var(--success)" />
        <KpiCard :index="2" label="Total valor" :value="formatMoneda(totalValor)" icon="mdi-cash-multiple" color="var(--gold)" />
        <KpiCard :index="3" label="Período" :value="periodoCorto" icon="mdi-calendar-range" color="var(--ink-400)" />
      </div>

      <!-- TABLA -->
      <div class="ea-table-card" ref="printArea">
        <!-- Encabezado solo para impresión -->
        <div class="print-header">
          <h2>Entradas de Almacén</h2>
          <p>{{ periodoLabel }}</p>
        </div>

        <!-- Estado inicial -->
        <div v-if="!buscado && !loading" class="ea-empty">
          <v-icon size="48" class="ea-empty-icon">mdi-magnify</v-icon>
          <p>Selecciona un rango de fechas y presiona Consultar</p>
        </div>

        <!-- Cargando -->
        <div v-else-if="loading" class="ea-empty">
          <v-progress-circular indeterminate color="primary" size="40" />
          <p class="mt-3">Cargando entradas...</p>
        </div>

        <!-- Sin resultados -->
        <div v-else-if="buscado && rows.length === 0" class="ea-empty">
          <v-icon size="48" class="ea-empty-icon">mdi-inbox-outline</v-icon>
          <p>No hay entradas de almacén para el período seleccionado</p>
        </div>

        <!-- Tabla con datos -->
        <template v-else>
          <div class="ea-table-wrap">
            <table class="ea-table">
              <thead>
                <tr>
                  <th class="col-fecha">FECHA</th>
                  <th class="col-entrada"># ENTRADA</th>
                  <th class="col-gasto">GASTO</th>
                  <th class="col-proveedor">PROVEEDOR</th>
                  <th class="col-producto">PRODUCTO</th>
                  <th class="col-und">UND</th>
                  <th class="col-cantidad">CANTIDAD</th>
                  <th class="col-precio">P. UNIT</th>
                  <th class="col-subtotal">SUBTOTAL</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in rows" :key="i" class="ea-row">
                  <td class="td-fecha">{{ formatFecha(row.fecha) }}</td>
                  <td class="td-entrada">
                    <span class="badge-entrada">{{ row.entrada_codigo }}</span>
                  </td>
                  <td class="td-gasto">{{ row.gasto || '—' }}</td>
                  <td class="td-proveedor" :title="row.proveedor_nombre || row.proveedor">{{ row.proveedor_nombre || row.proveedor || '—' }}</td>
                  <td class="td-producto">
                    <span class="badge-cod">{{ row.producto_codigo }}</span>
                    <span class="td-prod-nom">{{ row.producto_nombre && row.producto_nombre !== row.producto_codigo ? row.producto_nombre : 'Sin nombre registrado' }}</span>
                  </td>
                  <td class="td-und"><span v-if="row.und && row.und !== '-'" class="badge-und">{{ row.und }}</span><span v-else>—</span></td>
                  <td class="td-cantidad">{{ formatNum(row.cantidad) }}</td>
                  <td class="td-precio">{{ formatMoneda(row.precio_unitario) }}</td>
                  <td class="td-subtotal">{{ formatMoneda(row.subtotal) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="ea-table-footer">
            <span class="footer-total">Total: <strong>{{ rows.length }}</strong> registros</span>
          </div>
        </template>
      </div>

    </div>
  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import MainLayout from '../../components/layouts/MainLayout.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import KpiCard from '../../components/common/KpiCard.vue'
import { useAuthStore } from '../../stores/auth'
import { formatMoneda, fechaInputLocal } from '../../utils/formatters'
import api from '../../services/api'

const auth = useAuthStore()

const loading = ref(false)
const buscado = ref(false)
const rows = ref([])

const hoy = fechaInputLocal()
const primerDiaMes = hoy.slice(0, 8) + '01'

const filtros = ref({ desde: primerDiaMes, hasta: hoy })

const entradasDistintas = computed(() => new Set(rows.value.map(r => r.entrada_codigo)).size)
const productosDistintos = computed(() => new Set(rows.value.map(r => r.producto_codigo)).size)
const totalValor = computed(() => rows.value.reduce((s, r) => s + (parseFloat(r.subtotal) || 0), 0))

const periodoLabel = computed(() => {
  if (!filtros.value.desde && !filtros.value.hasta) return 'Todos los períodos'
  const d = filtros.value.desde ? formatFecha(filtros.value.desde) : '...'
  const h = filtros.value.hasta ? formatFecha(filtros.value.hasta) : '...'
  return `${d} — ${h}`
})

const periodoCorto = computed(() => {
  const d = filtros.value.desde ? formatFecha(filtros.value.desde).slice(0, 5) : '...'
  const h = filtros.value.hasta ? formatFecha(filtros.value.hasta).slice(0, 5) : '...'
  return `${d} – ${h}`
})

onMounted(() => buscar())

async function buscar() {
  loading.value = true
  buscado.value = false
  try {
    const params = { empresa: auth.empresa }
    if (filtros.value.desde) params.desde = filtros.value.desde
    if (filtros.value.hasta) params.hasta = filtros.value.hasta
    const r = await api.get('/almacen/entradas-almacen', { params })
    rows.value = r.data?.data || []
  } catch (e) {
    console.error(e)
    rows.value = []
  } finally {
    loading.value = false
    buscado.value = true
  }
}

function formatFecha(f) {
  if (!f) return ''
  const m = String(f).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) return `${m[2]}/${m[3]}/${m[1]}`
  const d = new Date(f)
  return isNaN(d) ? String(f) : d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

function formatNum(v) {
  const n = parseFloat(v) || 0
  return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}

function imprimir() {
  window.print()
}
</script>

<style scoped>
.ea-container { padding: 24px; width: 100%; max-width: none; margin: 0 auto; }

/* BREADCRUMB */
.breadcrumb { display: flex; align-items: center; gap: 6px; margin-bottom: 20px; }
.bc-root { font-size: 11px; font-weight: 600; letter-spacing: 1px; color: rgba(var(--v-theme-on-surface), 0.4); text-transform: uppercase; }
.bc-sep { color: rgba(var(--v-theme-on-surface), 0.25); }
.bc-cat { font-size: 11px; font-weight: 600; color: rgba(var(--v-theme-on-surface), 0.5); }
.bc-current { font-size: 11px; font-weight: 600; color: rgb(var(--v-theme-on-surface)); }

/* HEADER */
.ea-header { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
.ea-header-icon {
  width: 52px; height: 52px; border-radius: 14px; flex-shrink: 0;
  background: linear-gradient(135deg, #0c4a6e, var(--indigo));
  display: flex; align-items: center; justify-content: center;
}
.ea-title { font-size: 22px; font-weight: 600; margin: 0 0 2px; color: rgb(var(--v-theme-on-surface)); text-transform: uppercase; }
.ea-subtitle { font-size: 13px; color: rgba(var(--v-theme-on-surface), 0.5); margin: 0; }

/* FORM CARD */
.ea-form-card {
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  border-radius: 16px; box-shadow: var(--rm-e1, 0 1px 3px rgba(0,0,0,.06));
  padding: 16px 20px; margin-bottom: 16px;
}
.ea-form-row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
.ea-field { flex: 1; min-width: 160px; }
.ea-field--btn { flex: 0 0 auto; display: flex; gap: 8px; }

.ea-kpis { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 14px; margin-bottom: 16px; }
@media (max-width: 900px) { .ea-kpis { grid-template-columns: repeat(2, minmax(0,1fr)); } }

/* TABLE CARD */
.ea-table-card {
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  border-radius: 16px; box-shadow: var(--rm-e1, 0 1px 3px rgba(0,0,0,.06));
  overflow: hidden;
}
.ea-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 60px 20px; gap: 12px;
  color: rgba(var(--v-theme-on-surface), 0.4); font-size: 14px;
}
.ea-empty-icon { color: rgba(var(--v-theme-on-surface), 0.2); display: block; }

.ea-table-wrap { overflow-x: auto; }
.ea-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.ea-table-wrap .ea-table thead th {
  padding: 11px 14px; font-size: 10.5px; font-weight: 700; text-transform: uppercase;
  letter-spacing: .8px; color: rgba(255,255,255,.8) !important; background: #141414 !important;
  border-bottom: 2px solid #FFB800; white-space: nowrap; text-align: left;
}
.ea-table-wrap .ea-table thead th.col-cantidad, .ea-table thead th.col-precio, .ea-table thead th.col-subtotal { text-align: right; }
.ea-table-wrap .ea-table thead th.col-und { text-align: center; }
.col-fecha     { width: 110px; }
.col-entrada   { width: 130px; }
.col-gasto     { width: 120px; }
.col-proveedor { width: 20%; }
.col-producto  { width: auto; }
.col-und       { width: 70px; }
.col-cantidad  { width: 100px; }
.col-precio    { width: 110px; }
.col-subtotal  { width: 130px; }

.ea-row { border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.05); transition: background 0.15s; }
.ea-row:hover { background: rgba(255,184,0,.07); }
.ea-table tbody td { padding: 11px 14px; white-space: nowrap; color: rgb(var(--v-theme-on-surface)); }

.td-fecha     { font-family: var(--font-numeric); font-size: 12.5px; }
.badge-entrada, .badge-cod {
  display: inline-block; background: rgba(var(--v-theme-on-surface), .07); color: rgb(var(--v-theme-on-surface));
  padding: 2px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; font-family: var(--font-numeric);
}
.td-gasto     { font-family: var(--font-numeric); font-size: 12.5px; color: rgba(var(--v-theme-on-surface), 0.65); }
.td-proveedor { max-width: 240px; overflow: hidden; text-overflow: ellipsis; }
.td-producto  { font-weight: 600; }
.td-prod-nom  { margin-left: 8px; }
.td-und       { text-align: center; }
.badge-und    { background: rgba(255,184,0,.16); color: #9A6A00; padding: 2px 8px; border-radius: 6px; font-size: 11.5px; font-weight: 700; }
.td-cantidad  { text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; }
.td-precio    { text-align: right; color: rgba(var(--v-theme-on-surface), 0.65); font-variant-numeric: tabular-nums; }
.td-subtotal  { text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }

.ea-table-footer {
  padding: 12px 16px;
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  font-size: 13px; color: rgba(var(--v-theme-on-surface), 0.5);
}
.footer-total strong { color: rgb(var(--v-theme-on-surface)); }

/* PRINT */
.print-header { display: none; }
@media print {
  .breadcrumb, .ea-header, .ea-form-card, .ea-kpis { display: none !important; }
  .ea-table-card { border: none !important; }
  .print-header { display: block; text-align: center; margin-bottom: 16px; }
  .print-header h2 { font-size: 18px; margin: 0 0 4px; }
  .print-header p  { font-size: 13px; color: #555; margin: 0; }
  .ea-row:hover { background: transparent !important; }
}
</style>
