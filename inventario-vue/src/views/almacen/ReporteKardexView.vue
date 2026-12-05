<template>
  <MainLayout>
    <div class="kx-container">

      <PageHeader
        title="Kardex por Período"
        description="Movimiento de inventario del día por Centro de Costo"
        :crumbs="['Almacén', 'Reportes', 'Kardex por Período']"
      />

      <!-- FILTROS -->
      <div class="kx-form-card">
        <div class="kx-form-row">

          <div class="kx-field">
            <CampoFecha
              v-model="fecha"
              label="Fecha *"
              variant="outlined"
              density="compact"
              hide-details="auto"
              :error-messages="errFecha"
            />
          </div>

          <div class="kx-field">
            <v-select
              v-model="ccosto"
              :items="ccostos"
              item-title="nombre"
              item-value="codigo"
              label="Centro de Costo *"
              prepend-inner-icon="mdi-store-outline"
              variant="outlined"
              density="compact"
              hide-details="auto"
              :error-messages="errCcosto"
            />
          </div>

          <div class="kx-field kx-field--btn">
            <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-magnify"
              :loading="loading"
              @click="generar"
            >
              Generar Kardex
            </v-btn>
            <v-btn
              v-if="filas.length > 0"
              color="secondary"
              variant="flat"
              prepend-icon="mdi-file-pdf-box"
              class="ml-2"
              @click="exportarPDF"
            >
              Exportar PDF
            </v-btn>
          </div>

        </div>
      </div>

      <!-- MENSAJES -->
      <v-alert v-if="errorMsg" type="error" variant="tonal" class="mb-4" closable @click:close="errorMsg=''">{{ errorMsg }}</v-alert>

      <!-- KPIs -->
      <div v-if="filas.length > 0" class="kx-kpi-grid">
        <KpiCard :index="0" label="Stock anterior" :value="formatNum(totalStockAnterior)" icon="mdi-archive-outline" color="var(--gold)" />
        <KpiCard :index="1" label="Entradas" :value="'+' + formatNum(totalEntradas)" icon="mdi-tray-arrow-down" color="var(--success)" />
        <KpiCard :index="2" label="Salidas" :value="formatNum(totalSalidas)" icon="mdi-tray-arrow-up" color="var(--error)" />
        <KpiCard :index="3" label="Ventas" :value="formatNum(totalVentas)" icon="mdi-cart-outline" color="var(--error)" />
        <KpiCard :index="4" label="Stock final" :value="formatNum(totalStockFinal)" icon="mdi-package-variant-closed" color="var(--gold)" />
      </div>

      <!-- REPORTE -->
      <div v-if="filas.length > 0" class="kx-reporte-card">
        <div class="kx-reporte-header">
          <span class="kx-chip"><v-icon size="14">mdi-calendar-outline</v-icon>{{ fechaFormateada }}</span>
          <span class="kx-chip"><v-icon size="14">mdi-store-outline</v-icon>{{ nombreCcosto }}</span>
          <span class="kx-chip kx-chip--dark">{{ filas.length }} productos</span>
        </div>

        <!-- TABLA -->
        <div class="kx-table-wrap">
          <table class="kx-table" id="kx-tabla">
            <thead>
              <tr>
                <th>CÓD</th>
                <th class="th-nom">PRODUCTO</th>
                <th>UND</th>
                <th class="th-num">STOCK ANTERIOR</th>
                <th class="th-num th-entrada">ENTRADAS</th>
                <th class="th-num th-salida">SALIDAS</th>
                <th class="th-num th-venta">VENTAS</th>
                <th class="th-num th-stock">STOCK FINAL</th>
                <th class="th-cantidad">CANTIDAD</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="grupo in productosAgrupados" :key="grupo.key">
                <tr class="kx-grupo-row">
                  <td colspan="9">
                    <span class="kx-grupo-bar" />{{ grupo.nombre }}<span class="kx-grupo-n">{{ grupo.items.length }}</span>
                  </td>
                </tr>
                <tr v-for="p in grupo.items" :key="p.codigo" class="kx-prod-row">
                  <td><span class="badge-cod">{{ p.codigo }}</span></td>
                  <td class="td-nom">{{ p.nombre }}</td>
                  <td><span class="badge-und">{{ p.und }}</span></td>
                  <td class="td-num">
                    <span :class="p.stock_anterior < 0 ? 'num-neg' : ''">{{ formatNum(p.stock_anterior) }}</span>
                  </td>
                  <td class="td-num">
                    <span v-if="p.entradas_dia > 0" class="num-entrada">+{{ formatNum(p.entradas_dia) }}</span>
                    <span v-else class="num-cero">—</span>
                  </td>
                  <td class="td-num">
                    <span v-if="p.salidas_dia > 0" class="num-salida">{{ formatNum(p.salidas_dia) }}</span>
                    <span v-else class="num-cero">—</span>
                  </td>
                  <td class="td-num">
                    <span v-if="p.ventas_dia > 0" class="num-venta">{{ formatNum(p.ventas_dia) }}</span>
                    <span v-else class="num-cero">—</span>
                  </td>
                  <td class="td-num">
                    <strong :class="p.stock_final < 0 ? 'num-neg' : 'num-stock'">{{ formatNum(p.stock_final) }}</strong>
                  </td>
                  <td class="td-cantidad">__________</td>
                </tr>
              </template>

            </tbody>
          </table>
        </div>

      </div>

      <!-- EMPTY -->
      <div v-else-if="!loading && generado" class="kx-empty">
        <v-icon size="48" color="rgba(var(--v-theme-on-surface),.2)">mdi-package-variant-closed</v-icon>
        <p>No hay movimientos para esta fecha y Centro de Costo</p>
      </div>

    </div>
  </MainLayout>
</template>

<script setup>
import { ref, computed } from 'vue'
import MainLayout from '../../components/layouts/MainLayout.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import KpiCard from '../../components/common/KpiCard.vue'
import { useAuthStore } from '../../stores/auth'
import api from '../../services/api'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { fechaInputLocal } from '../../utils/formatters'
import { alignReportCell, detailTableOptions, drawReportFooter, drawReportHeader } from '../../utils/pdfReportStyle'

const auth    = useAuthStore()
const empresa = computed(() => auth.empresa)

// ── Filtros ───────────────────────────────────────────────────
const fecha    = ref(fechaInputLocal())
const ccosto   = ref(null)
const errFecha  = ref('')
const errCcosto = ref('')

// ── Datos ─────────────────────────────────────────────────────
const ccostos       = ref([])
const filas         = ref([])
const totalEfectivo = ref(0)
const loading       = ref(false)
const generado      = ref(false)
const errorMsg      = ref('')

// ── Cargar CC ─────────────────────────────────────────────────
async function cargarCcostos() {
  try {
    const res = await api.get('/ccostos', { params: { empresa: empresa.value } })
    ccostos.value = res.data?.data || res.data?.ccostos || []
  } catch (e) { console.error('Error cargando ccostos:', e) }
}
cargarCcostos()

// ── Computed helpers ──────────────────────────────────────────
const nombreCcosto = computed(() => {
  const cc = ccostos.value.find(c => c.codigo === ccosto.value)
  return cc ? cc.nombre : ccosto.value
})

const fechaFormateada = computed(() => {
  if (!fecha.value) return ''
  const [y, m, d] = fecha.value.split('-')
  return `${m}/${d}/${y}`
})

// ── Agrupación ───────────────────────────────────────────────
const productosAgrupados = computed(() => {
  const mapa = new Map()
  for (const p of filas.value) {
    const key    = p.grupo_codigo || '__sin__'
    const nombre = p.grupo_nombre || 'Sin Grupo'
    if (!mapa.has(key)) mapa.set(key, { key, nombre, items: [] })
    mapa.get(key).items.push(p)
  }
  return Array.from(mapa.values())
})

// ── Totales ───────────────────────────────────────────────────
const totalStockAnterior = computed(() => filas.value.reduce((s, p) => s + parseFloat(p.stock_anterior), 0))
const totalEntradas      = computed(() => filas.value.reduce((s, p) => s + parseFloat(p.entradas_dia), 0))
const totalSalidas       = computed(() => filas.value.reduce((s, p) => s + parseFloat(p.salidas_dia), 0))
const totalVentas        = computed(() => filas.value.reduce((s, p) => s + parseFloat(p.ventas_dia), 0))
const totalStockFinal    = computed(() => filas.value.reduce((s, p) => s + parseFloat(p.stock_final), 0))

// ── Formato ───────────────────────────────────────────────────
function formatNum(n) {
  const num = parseFloat(n)
  if (isNaN(num)) return '0.00'
  return num.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// ── Generar ───────────────────────────────────────────────────
async function generar() {
  errFecha.value  = fecha.value  ? '' : 'Requerido'
  errCcosto.value = ccosto.value ? '' : 'Requerido'
  if (errFecha.value || errCcosto.value) return

  loading.value  = true
  errorMsg.value = ''
  filas.value    = []
  generado.value = false

  try {
    const res = await api.get('/almacen/kardex', {
      params: { empresa: empresa.value, ccosto: ccosto.value, fecha: fecha.value }
    })
    // Calcular stock_final en el cliente
    totalEfectivo.value = parseFloat(res.data?.total_efectivo || 0)
    filas.value = (res.data?.data || []).map(p => ({
      ...p,
      stock_anterior: parseFloat(p.stock_anterior) || 0,
      entradas_dia:   parseFloat(p.entradas_dia)   || 0,
      salidas_dia:    parseFloat(p.salidas_dia)     || 0,
      ventas_dia:     parseFloat(p.ventas_dia)      || 0,
      stock_final:    parseFloat(p.stock_anterior) + parseFloat(p.entradas_dia)
                      - parseFloat(p.salidas_dia)  - parseFloat(p.ventas_dia),
    }))
    generado.value = true
  } catch (e) {
    errorMsg.value = e?.response?.data?.error || e.message || 'Error al generar el kardex'
  } finally {
    loading.value = false
  }
}

// ── Exportar PDF ──────────────────────────────────────────────
function exportarPDF() {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' })
  const ML = 10
  const empresaNombre = auth.empresaNombre || empresa.value || 'EMPRESA'
  const startY = drawReportHeader(doc, {
    title: 'KARDEX POR PERIODO',
    subtitle: `Centro de Costo: ${nombreCcosto.value || '-'} | Fecha: ${fechaFormateada.value}`,
    empresa: empresaNombre,
    usuario: auth.userName || auth.userNombre,
    moduleName: 'Modulo de almacen | Reportes',
    margin: ML,
  })

  const body = []
  for (const grupo of productosAgrupados.value) {
    body.push([{
      content: String(grupo.nombre || 'Sin Grupo').toUpperCase(),
      colSpan: 9,
      styles: {
        fontStyle: 'bold',
        fontSize: 6.5,
        textColor: [0, 0, 0],
        fillColor: false,
        halign: 'left',
        lineWidth: { top: 0.25, bottom: 0.18 },
        lineColor: [115, 115, 115],
        cellPadding: { top: 1.5, right: 1.8, bottom: 1.2, left: 1.8 },
      },
    }])

    for (const p of grupo.items) {
      body.push([
        p.codigo,
        p.nombre,
        p.und,
        formatNum(p.stock_anterior),
        p.entradas_dia > 0 ? formatNum(p.entradas_dia) : '-',
        p.salidas_dia > 0 ? formatNum(p.salidas_dia) : '-',
        p.ventas_dia > 0 ? formatNum(p.ventas_dia) : '-',
        formatNum(p.stock_final),
        '__________',
      ])
    }
  }

  autoTable(doc, {
    startY,
    head: [[
      'Cod',
      'Producto',
      'Und',
      'Stock Ant.',
      'Entradas',
      'Salidas',
      'Ventas',
      'Stock Final',
      'Cantidad',
    ]],
    body,
    ...detailTableOptions(ML),
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 13, halign: 'center' },
      3: { cellWidth: 20, halign: 'right' },
      4: { cellWidth: 17, halign: 'right' },
      5: { cellWidth: 17, halign: 'right' },
      6: { cellWidth: 17, halign: 'right' },
      7: { cellWidth: 20, halign: 'right' },
      8: { cellWidth: 25, halign: 'center' },
    },
    didParseCell: (data) => {
      alignReportCell(data, { 0: 'center', 1: 'left', 2: 'center', 3: 'right', 4: 'right', 5: 'right', 6: 'right', 7: 'right', 8: 'center' })
      if (data.section === 'body' && data.row.raw?.[0]?.colSpan === 9) {
        data.cell.styles.halign = 'left'
        data.cell.styles.fontStyle = 'bold'
        data.cell.styles.fontSize = 6.5
        data.cell.styles.lineWidth = { top: 0.25, bottom: 0.18 }
        data.cell.styles.lineColor = [115, 115, 115]
      }
    },
    didDrawPage: (data) => drawReportFooter(doc, { pageNumber: data.pageNumber, margin: ML }),
  })

  window.open(URL.createObjectURL(doc.output('blob')), '_blank')
}
</script>

<style scoped>
.kx-container { padding: 24px; max-width: 1400px; margin: 0 auto; }

.breadcrumb { display: flex; align-items: center; gap: 6px; margin-bottom: 20px; }
.bc-root    { font-size: 12px; font-weight: 600; color: var(--indigo); text-transform: uppercase; letter-spacing: .5px; }
.bc-sep     { color: rgba(var(--v-theme-on-surface),.3); }
.bc-cat     { font-size: 12px; color: rgba(var(--v-theme-on-surface),.5); }
.bc-current { font-size: 12px; color: rgba(var(--v-theme-on-surface),.8); font-weight: 500; }

.kx-header      { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.kx-header-icon { width: 52px; height: 52px; border-radius: 10px; background: linear-gradient(135deg,var(--indigo),var(--indigo)); display:flex; align-items:center; justify-content:center; flex-shrink:0; box-shadow:0 4px 14px rgba(6,182,212,.3); }
.kx-title       { font-size: 20px; font-weight: 600; margin: 0; }
.kx-subtitle    { font-size: 13px; color: rgba(var(--v-theme-on-surface),.55); margin: 2px 0 0; }

.kx-form-card  { background: rgb(var(--v-theme-surface)); border: 1px solid rgba(var(--v-theme-on-surface),.08); border-radius: 16px; box-shadow: var(--rm-e1, 0 1px 3px rgba(0,0,0,.06)); padding: 16px 20px; margin-bottom: 16px; }
.kx-form-row   { display: flex; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
.kx-field      { min-width: 180px; flex: 1; }
.kx-field--btn { flex: 0 0 auto; display: flex; align-items: center; gap: 8px; padding-top: 2px; }

.kx-kpi-grid { display: grid; grid-template-columns: repeat(5, minmax(0,1fr)); gap: 14px; margin-bottom: 16px; }
@media (max-width: 1100px) { .kx-kpi-grid { grid-template-columns: repeat(2, minmax(0,1fr)); } }

.kx-reporte-card { background: rgb(var(--v-theme-surface)); border: 1px solid rgba(var(--v-theme-on-surface),.08); border-radius: 16px; box-shadow: var(--rm-e1, 0 1px 3px rgba(0,0,0,.06)); overflow: hidden; }
.kx-reporte-header { display: flex; gap: 8px; flex-wrap: wrap; padding: 12px 18px; border-bottom: 1px solid rgba(var(--v-theme-on-surface),.07); }
.kx-chip { display: inline-flex; align-items: center; gap: 5px; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; background: rgba(var(--v-theme-on-surface),.06); color: rgba(var(--v-theme-on-surface),.75); }
.kx-chip--dark { background: #141414; color: #FFB800; }

.kx-table-wrap { overflow-x: auto; }
.kx-table { width: 100%; border-collapse: collapse; font-size: 13px; table-layout: fixed; }
.kx-table thead th { position: sticky; top: 0; z-index: 2; background: rgb(var(--v-theme-surface)); padding: 11px 12px; text-align: left; font-size: 11px; font-weight: 600; color: rgba(var(--v-theme-on-surface),.5); text-transform: uppercase; letter-spacing: .5px; border-bottom: 2px solid rgba(var(--v-theme-on-surface),.1); white-space: nowrap; overflow: hidden; }
.th-nom     { width: 190px; }
.th-num     { text-align: right !important; }
.th-entrada { color: var(--success) !important; }
.th-salida  { color: var(--error) !important; }
.th-venta   { color: var(--error) !important; }
.th-stock   { color: rgb(var(--v-theme-on-surface)) !important; }

.kx-grupo-row td { padding: 8px 14px; font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .6px; color: rgb(var(--v-theme-on-surface)); background: rgba(255,184,0,.08); border-bottom: 1px solid rgba(255,184,0,.2); text-align: left; }
.kx-grupo-bar { display: inline-block; width: 4px; height: 14px; border-radius: 2px; background: #FFB800; vertical-align: -2px; margin-right: 8px; }
.kx-grupo-n { margin-left: 8px; padding: 1px 7px; border-radius: 999px; font-size: 11px; background: rgba(var(--v-theme-on-surface),.08); color: rgba(var(--v-theme-on-surface),.6); }
.kx-prod-row td  { padding: 7px 12px; border-bottom: 1px solid rgba(var(--v-theme-on-surface),.04); }
.kx-prod-row:hover { background: rgba(255,184,0,.07); }
.kx-total-row td { padding: 7px 10px; border-top: 2px solid rgba(var(--v-theme-on-surface),.1); background: rgba(var(--v-theme-on-surface),.03); font-size: 13px; }

.badge-cod { display:inline-block; padding:1px 6px; border-radius:4px; font-size:11px; font-weight:600; font-family: var(--font-numeric); background:rgba(var(--v-theme-on-surface),.07); }
.badge-und { display:inline-block; padding:1px 6px; border-radius:4px; font-size:11px; background:rgba(255,184,0,.16); color:#9A6A00; font-weight:700; }
.td-nom { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.td-num { text-align: right !important; white-space: nowrap; }

.num-entrada { color: var(--success); font-weight: 600; }
.num-salida  { color: var(--error); font-weight: 600; }
.num-venta   { color: var(--error); font-weight: 600; }
.num-stock   { color: rgb(var(--v-theme-on-surface)); font-weight: 700; }
.num-neg     { color: var(--error); font-weight: 600; }
.num-cero    { color: rgba(var(--v-theme-on-surface),.25); }

.kx-empty { text-align:center; padding:60px 24px; color:rgba(var(--v-theme-on-surface),.4); display:flex; flex-direction:column; align-items:center; gap:12px; font-size:14px; }

.th-cantidad { text-align: center !important; color: rgba(var(--v-theme-on-surface),.4) !important; font-style: italic; min-width: 110px; }
.td-cantidad { text-align: center; color: rgba(var(--v-theme-on-surface),.25); font-size: 12px; white-space: nowrap; }
</style>
