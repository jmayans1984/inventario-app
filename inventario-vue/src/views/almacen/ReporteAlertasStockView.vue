<template>
  <MainLayout>
    <div class="as-container lista-std ast-std">

      <PageHeader
        title="Alertas de Stock"
        description="Productos bajo stock mínimo en la Bodega Maestra"
        :crumbs="['Almacén', 'Reportes', 'Alertas de Stock']"
      >
        <template #actions>
          <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-magnify"
            :loading="loading"
            @click="generar"
          >Generar</v-btn>
          <v-btn
            v-if="grupos.length"
            color="secondary"
            variant="flat"
            prepend-icon="mdi-file-pdf-box"
            class="ml-2"
            @click="exportarPDF"
          >PDF</v-btn>
        </template>
      </PageHeader>

      <!-- MENSAJES -->
      <v-alert v-if="advertencia" type="warning" variant="tonal" class="mb-4" closable @click:close="advertencia=''">
        {{ advertencia }}
      </v-alert>
      <v-alert v-if="errorMsg" type="error" variant="tonal" class="mb-4" closable @click:close="errorMsg=''">
        {{ errorMsg }}
      </v-alert>

      <!-- LOADING -->
      <div v-if="loading" class="as-loading">
        <v-progress-circular indeterminate color="var(--error)" size="36" />
        <span>Consultando stock...</span>
      </div>

      <!-- SIN DATOS GENERADOS -->
      <div v-else-if="!generado" class="as-empty-state">
        <v-icon size="56" color="var(--ink-400)">mdi-alert-circle-outline</v-icon>
        <p>Presiona <strong>Generar</strong> para consultar los productos bajo stock mínimo</p>
      </div>

      <!-- SIN ALERTAS -->
      <div v-else-if="grupos.length === 0" class="as-empty-state as-ok">
        <v-icon size="56" color="success">mdi-check-circle-outline</v-icon>
        <p style="color:var(--success);font-weight:600">¡Todo en orden!</p>
        <p>No hay productos por debajo del stock mínimo en la Bodega Maestra<span v-if="bodega"> ({{ bodega }})</span>.</p>
      </div>

      <!-- TABLA DE RESULTADOS -->
      <template v-else>

        <!-- KPIs -->
        <div class="as-kpi-grid">
          <KpiCard :index="0" label="Productos en alerta" :value="String(totalProductos)" icon="mdi-package-variant" color="var(--gold)" />
          <KpiCard :index="1" label="Stock cero o negativo" :value="String(totalCero)" icon="mdi-alert" color="var(--error)" />
          <KpiCard :index="2" label="Bajo mínimo" :value="String(totalProductos - totalCero)" icon="mdi-arrow-down-bold-circle-outline" color="var(--gold)" />
          <KpiCard :index="3" label="Bodega maestra" :value="bodega || '—'" icon="mdi-warehouse" color="var(--ink-400)" />
        </div>

        <!-- Grupos -->
        <div v-for="grupo in grupos" :key="grupo.nombre" class="as-grupo-block">
          <div class="as-grupo-header">
            <span class="as-grupo-bar" />
            <span class="as-grupo-nombre">{{ grupo.nombre }}</span>
            <span class="as-grupo-count">{{ grupo.items.length }}</span>
          </div>

          <table class="as-table">
            <thead>
              <tr>
                <th class="th-cod">CÓDIGO</th>
                <th class="th-nom">NOMBRE</th>
                <th class="th-desc">DESCRIPCIÓN</th>
                <th class="th-und">UND</th>
                <th class="th-num">STOCK MÍN</th>
                <th class="th-num">STOCK ACTUAL</th>
                <th class="th-num">FALTANTE</th>
                <th class="th-barra">NIVEL</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in grupo.items" :key="p.codigo"
                class="as-row"
                :class="{ 'as-row-cero': parseFloat(p.stock_actual) <= 0 }">
                <td><span class="badge-cod">{{ p.codigo }}</span></td>
                <td class="td-nom">{{ p.nombre }}</td>
                <td class="td-desc">{{ p.descripcion || '—' }}</td>
                <td><span class="badge-und">{{ p.und }}</span></td>
                <td class="td-num">{{ fmtNum(p.stock_minimo) }}</td>
                <td class="td-num" :class="parseFloat(p.stock_actual) <= 0 ? 'td-cero' : 'td-bajo'">
                  {{ fmtNum(p.stock_actual) }}
                </td>
                <td class="td-num td-faltante">{{ fmtNum(p.faltante) }}</td>
                <td class="td-barra">
                  <div class="nivel-bar-bg">
                    <div class="nivel-bar-fill"
                      :class="parseFloat(p.stock_actual) <= 0 ? 'nivel-cero' : 'nivel-bajo'"
                      :style="{ width: nivelPct(p) + '%' }">
                    </div>
                  </div>
                  <span class="nivel-pct">{{ nivelPct(p) }}%</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </template>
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
import { alignReportCell, detailTableOptions, drawReportFooter, drawReportHeader } from '../../utils/pdfReportStyle'

const authStore = useAuthStore()

const loading   = ref(false)
const generado  = ref(false)
const errorMsg  = ref('')
const advertencia = ref('')
const filas     = ref([])
const bodega    = ref('')

// Agrupar por grupo_nombre
const grupos = computed(() => {
  const map = {}
  for (const f of filas.value) {
    const k = f.grupo_nombre || 'Sin Grupo'
    if (!map[k]) map[k] = { nombre: k, items: [] }
    map[k].items.push(f)
  }
  return Object.values(map)
})

const totalProductos = computed(() => filas.value.length)
const totalCero      = computed(() => filas.value.filter(f => parseFloat(f.stock_actual) <= 0).length)

async function generar() {
  errorMsg.value = ''; advertencia.value = ''
  loading.value = true; generado.value = false; filas.value = []; bodega.value = ''
  try {
    const res = await api.get('/almacen/reporte-alertas-stock', {
      params: { empresa: authStore.empresaCodigo }
    })
    if (!res.data.success) throw new Error(res.data.error || 'Error al generar')
    filas.value  = res.data.data || []
    bodega.value = res.data.bodega || ''
    if (res.data.advertencia) advertencia.value = res.data.advertencia
    generado.value = true
  } catch (e) {
    errorMsg.value = e.response?.data?.error || e.message
  } finally {
    loading.value = false
  }
}

function fmtNum(v) {
  const n = parseFloat(v) || 0
  return n.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

function nivelPct(p) {
  const actual = parseFloat(p.stock_actual) || 0
  const min    = parseFloat(p.stock_minimo) || 1
  if (actual <= 0) return 0
  return Math.min(Math.round((actual / min) * 100), 99)
}

// ── PDF ──────────────────────────────────────────────────────────
function exportarPDF() {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' })
  const ML = 10
  const startY = drawReportHeader(doc, {
    title: 'REPORTE DE STOCK',
    subtitle: `Bodega Maestra: ${bodega.value || '-'}`,
    empresa: authStore.empresaNombre || authStore.empresaCodigo || 'EMPRESA',
    usuario: authStore.userName || authStore.userNombre,
    moduleName: 'Modulo de almacen | Reportes',
    margin: ML,
  })

  const body = []
  for (const grupo of grupos.value) {
    body.push([{
      content: String(grupo.nombre || 'Sin Grupo').toUpperCase(),
      colSpan: 7,
      styles: {
        fontStyle: 'bold', fontSize: 6.5, textColor: [0, 0, 0], fillColor: false,
        halign: 'left', lineWidth: { top: 0.25, bottom: 0.18 }, lineColor: [115, 115, 115],
        cellPadding: { top: 1.5, right: 1.8, bottom: 1.2, left: 1.8 },
      },
    }])
    for (const p of grupo.items) {
      body.push([
        p.codigo,
        p.nombre,
        p.descripcion || '-',
        p.und,
        fmtNum(p.stock_minimo),
        fmtNum(p.stock_actual),
        fmtNum(p.faltante),
      ])
    }
  }

  autoTable(doc, {
    startY,
    head: [['Cod', 'Nombre', 'Descripcion', 'Und', 'Stock Min.', 'Stock Actual', 'Faltante']],
    body,
    ...detailTableOptions(ML),
    columnStyles: {
      0: { cellWidth: 16, halign: 'center' },
      1: { cellWidth: 62 },
      2: { cellWidth: 'auto' },
      3: { cellWidth: 14, halign: 'center' },
      4: { cellWidth: 24, halign: 'right' },
      5: { cellWidth: 26, halign: 'right' },
      6: { cellWidth: 24, halign: 'right' },
    },
    didParseCell: (data) => {
      alignReportCell(data, { 0: 'center', 1: 'left', 2: 'left', 3: 'center', 4: 'right', 5: 'right', 6: 'right' })
      if (data.section === 'body' && data.row.raw?.[0]?.colSpan === 7) {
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
.as-container { padding: 24px; width: 100%; max-width: none; margin: 0 auto; }

/* Loading / Empty */
.as-loading { display:flex; align-items:center; gap:12px; padding:48px; justify-content:center; color:rgba(var(--v-theme-on-surface),.5); font-size:14px; }
.as-empty-state { display:flex; flex-direction:column; align-items:center; gap:10px; padding:64px 24px; text-align:center; color:rgba(var(--v-theme-on-surface),.45); font-size:13px; background: rgb(var(--v-theme-surface)); border:1px solid rgba(var(--v-theme-on-surface),.08); border-radius:16px; }
.as-empty-state strong { color:rgba(var(--v-theme-on-surface),.7); }
.as-ok p { color:rgba(var(--v-theme-on-surface),.6); }

.as-kpi-grid { display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:14px; margin-bottom:16px; }
@media (max-width: 900px) { .as-kpi-grid { grid-template-columns:repeat(2, minmax(0,1fr)); } }

/* Grupo */
.as-grupo-block  { margin-bottom:16px; background: rgb(var(--v-theme-surface)); border:1px solid rgba(var(--v-theme-on-surface),.08); border-radius:16px; box-shadow: var(--rm-e1, 0 1px 3px rgba(0,0,0,.06)); overflow:hidden; }
.as-grupo-header { display:flex; align-items:center; gap:8px; padding:10px 16px; background:rgba(255,184,0,.08); border-bottom:1px solid rgba(255,184,0,.2); }
.as-grupo-bar    { display:inline-block; width:4px; height:14px; border-radius:2px; background:#FFB800; }
.as-grupo-nombre { font-size:12px; font-weight:700; color:rgb(var(--v-theme-on-surface)); text-transform:uppercase; letter-spacing:.6px; }
.as-grupo-count  { font-size:11px; font-weight:600; padding:1px 8px; border-radius:999px; background:rgba(var(--v-theme-on-surface),.08); color:rgba(var(--v-theme-on-surface),.6); }

/* Tabla */
.as-table { width:100%; border-collapse:collapse; font-size:13px; }
.as-table thead th { padding:10px 16px; text-align:left; font-size:10.5px; font-weight:700; letter-spacing:.8px; text-transform:uppercase; color:rgba(var(--v-theme-on-surface),.55); border-bottom:1px solid rgba(var(--v-theme-on-surface),.1); white-space:nowrap; }

.as-row { border-bottom:1px solid rgba(var(--v-theme-on-surface),.05); }
.as-row:hover { background:rgba(255,184,0,.07); }
.as-row-cero  { box-shadow: inset 3px 0 0 var(--error); }

.as-table td { padding:9px 16px; vertical-align:middle; }

.th-cod   { width:100px; }
.th-nom   { width:26%; }
.th-und   { width:80px; }
.th-num   { width:120px; text-align:right !important; }
.th-barra { width:170px; }

.td-nom  { font-weight:600; }
.td-desc { color:rgba(var(--v-theme-on-surface),.5); font-size:12px; }
.td-num  { text-align:right; font-variant-numeric: tabular-nums; font-size:13px; }
.td-bajo    { color:#C88A00; font-weight:700; }
.td-cero    { color:var(--error); font-weight:700; }
.td-faltante { color:var(--error); font-weight:700; }

.badge-cod { background:rgba(var(--v-theme-on-surface),.07); border-radius:6px; padding:2px 8px; font-size:12px; font-weight:600; font-family: var(--font-numeric); }
.badge-und { background:rgba(255,184,0,.16); color:#9A6A00; border-radius:6px; padding:2px 8px; font-size:11px; font-weight:700; }

/* Barra nivel */
.td-barra { vertical-align:middle; }
.nivel-bar-bg   { height:7px; background:rgba(var(--v-theme-on-surface),.1); border-radius:4px; overflow:hidden; display:inline-block; width:100px; vertical-align:middle; }
.nivel-bar-fill { height:100%; border-radius:4px; transition:width var(--dur-slow) var(--ease-out); }
.nivel-bajo { background:linear-gradient(180deg,#FFCB3D,#FFB800); }
.nivel-cero { background:var(--error); width:0% !important; }
.nivel-pct  { font-size:11px; font-weight:600; color:rgba(var(--v-theme-on-surface),.5); margin-left:8px; font-variant-numeric: tabular-nums; }
</style>
