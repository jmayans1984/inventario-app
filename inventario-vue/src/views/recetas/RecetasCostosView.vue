<template>
  <MainLayout>
    <div class="rcv-container lista-std rcp-std">

      <PageHeader
        title="Resumen de Costos"
        description="Análisis de costos, márgenes y porcentajes por receta"
        :crumbs="['Recetas', 'Reportes', 'Resumen de Costos']"
      >
        <template #actions>
          <v-select v-model="filtroTipo" :items="tiposFiltro" item-title="label" item-value="val"
            variant="outlined" density="compact" hide-details style="width:200px" />
          <v-btn color="primary" variant="flat" rounded="lg" :loading="loading" @click="cargar">
            <v-icon start>mdi-refresh</v-icon>Actualizar
          </v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" :disabled="!recetas.length"
            @click="exportarPDF">
            <v-icon start>mdi-file-pdf-box</v-icon>PDF
          </v-btn>
        </template>
      </PageHeader>

      <!-- KPI CARDS -->
      <div v-if="totals" class="kpi-grid">
        <KpiCard :index="0" label="Recetas" :value="String(totals.total_recetas)" icon="mdi-chef-hat" color="var(--gold)" />
        <KpiCard :index="1" label="Costo promedio" :value="fmt(totals.costo_promedio)" icon="mdi-basket-outline" color="var(--error)" />
        <KpiCard :index="2" label="P. venta promedio" :value="fmt(totals.precio_promedio)" icon="mdi-cash-multiple" color="var(--success)" />
        <KpiCard :index="3" label="% costo promedio" :value="`${totals.margen_promedio.toFixed(1)}%`" icon="mdi-percent" :color="colorPctStr(totals.margen_promedio)" />
      </div>

      <!-- TABLA -->
      <div class="rcv-table-card" ref="tableRef">
        <div class="rcv-toolbar">
          <v-text-field v-model="busqueda" placeholder="Buscar receta o código..." prepend-inner-icon="mdi-magnify"
            variant="outlined" density="compact" hide-details clearable style="max-width:300px" />
          <v-select v-model="filtroGrupo" :items="gruposFiltro" variant="outlined" density="compact"
            hide-details style="max-width:200px" />
          <v-spacer />
          <span class="rcv-count">Mostrando {{ recetasFiltradas.length }} de {{ recetas.length }} recetas</span>
        </div>
        <v-progress-linear v-if="loading" indeterminate color="primary" height="3" />
        <v-data-table
          :headers="headers"
          :items="recetasFiltradas"
          density="comfortable"
          hover
          :items-per-page="25"
          class="rcv-table"
        >
          <template #item.codigo="{ item }">
            <span class="rcv-cod">{{ item.codigo }}</span>
          </template>

          <template #item.nombre="{ item }">
            <span class="rcv-nombre">{{ item.nombre }}</span>
          </template>

          <template #item.subproducto="{ item }">
            <span class="rcv-tipo" :class="item.subproducto === 'SI' ? 'rcv-tipo-sub' : 'rcv-tipo-rec'">
              {{ item.subproducto === 'SI' ? 'Subproducto' : 'Receta' }}
            </span>
          </template>

          <template #item.grupo_receta="{ item }">
            <span class="rcv-grupo">{{ item.grupo_receta || '—' }}</span>
          </template>

          <template #item.costo="{ item }">
            <span class="rcv-num">{{ fmt(item.costo) }}</span>
          </template>

          <template #item.precio_venta="{ item }">
            <span class="rcv-num rcv-muted">{{ fmt(item.precio_venta) }}</span>
          </template>

          <template #item.margen="{ item }">
            <span class="rcv-num" :style="{ color: parseFloat(item.margen) >= 0 ? 'var(--success)' : 'var(--error)' }">
              {{ fmt(item.margen) }}
            </span>
          </template>

          <template #item.porcentaje_costo="{ item }">
            <div class="rcv-pct">
              <span class="rcv-pct-num" :style="{ color: colorPctStr(item.porcentaje_costo) }">
                {{ (parseFloat(item.porcentaje_costo) || 0).toFixed(1) }}%
              </span>
              <span class="rcv-pct-track">
                <span class="rcv-pct-fill"
                  :style="{ width: Math.min(parseFloat(item.porcentaje_costo) || 0, 100) + '%', background: colorPctStr(item.porcentaje_costo) }" />
              </span>
            </div>
          </template>
        </v-data-table>
      </div>
    </div>

    <v-snackbar v-model="snack.show" :color="snack.color" timeout="3500" location="bottom right">
      {{ snack.msg }}
    </v-snackbar>
  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import MainLayout from '../../components/layouts/MainLayout.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import KpiCard from '../../components/common/KpiCard.vue'
import { API_BASE } from '../../utils/constants.js'

const recetas    = ref([])
const totals     = ref(null)
const loading    = ref(false)
const filtroTipo = ref('TODOS')
const busqueda    = ref('')
const filtroGrupo = ref('Todos los grupos')
const gruposFiltro = computed(() => ['Todos los grupos', ...[...new Set(recetas.value.map(r => r.grupo_receta).filter(Boolean))].sort()])
const recetasFiltradas = computed(() => {
  const q = (busqueda.value || '').trim().toLowerCase()
  return recetas.value.filter(r =>
    (filtroGrupo.value === 'Todos los grupos' || r.grupo_receta === filtroGrupo.value) &&
    (!q || String(r.nombre || '').toLowerCase().includes(q) || String(r.codigo || '').toLowerCase().includes(q))
  )
})

const tiposFiltro = computed(() => [
  { label: 'Todos', val: 'TODOS' },
  { label: 'Solo Recetas', val: 'NO' },
  { label: 'Solo Subproductos', val: 'SI' },
])

const headers = [
  { title: 'CÓDIGO',    key: 'codigo',          width: 90 },
  { title: 'NOMBRE',    key: 'nombre',          minWidth: 160 },
  { title: 'TIPO',      key: 'subproducto',     width: 130 },
  { title: 'GRUPO',     key: 'grupo_receta',    width: 120 },
  { title: 'INGRED.',   key: 'num_ingredientes',width: 90, align: 'center' },
  { title: 'COSTO',     key: 'costo',           width: 120, align: 'end' },
  { title: 'P. VENTA',  key: 'precio_venta',    width: 120, align: 'end' },
  { title: 'MARGEN',    key: 'margen',          width: 120, align: 'end' },
  { title: '% COSTO',   key: 'porcentaje_costo',width: 170, sortRaw: (a, b) => (parseFloat(a.porcentaje_costo) || 0) - (parseFloat(b.porcentaje_costo) || 0) },
]

const snack = ref({ show: false, msg: '', color: 'success' })
function ok(msg)  { snack.value = { show: true, msg, color: 'success' } }
function err(msg) { snack.value = { show: true, msg, color: 'error' } }

async function cargar() {
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (filtroTipo.value !== 'TODOS') params.set('subproducto', filtroTipo.value)
    // Costo resuelto por empresa (COALESCE su capa / base) vía header X-Empresa
    const emp = localStorage.getItem('empresaActual')
    const r = await fetch(`${API_BASE}/recetas-reporte/costos?${params}`,
      emp ? { headers: { 'X-Empresa': emp } } : {})
    const j = await r.json()
    if (!j.success) throw new Error(j.error)
    recetas.value = j.data || []
    totals.value  = {
      ...j.totals,
      margen_promedio: typeof j.totals.margen_promedio === 'number' ? j.totals.margen_promedio : parseFloat(j.totals.margen_promedio) || 0
    }
  } catch (e) { err(e.message) }
  finally { loading.value = false }
}

async function exportarPDF() {
  const { default: jsPDF } = await import('jspdf')
  await import('jspdf-autotable')
  const doc = new jsPDF({ orientation: 'landscape', format: 'letter' })

  // Cabecera
  doc.setFillColor(20, 20, 20)
  doc.rect(0, 0, doc.internal.pageSize.width, 18, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(255, 255, 255)
  doc.text('RESUMEN DE COSTOS DE RECETAS', 14, 12)
  doc.setFontSize(9)
  const now=new Date(); const mm=String(now.getMonth()+1).padStart(2,'0'),dd=String(now.getDate()).padStart(2,'0'); doc.text(`Tipo: ${filtroTipo.value} · Generado: ${mm}/${dd}/${now.getFullYear()}`, 14, 17)

  // KPIs
  doc.setTextColor(40, 40, 40)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  const kpiY = 24
  const kpis = [
    { lbl: 'Total Recetas', val: String(totals.value?.total_recetas || 0) },
    { lbl: 'Costo Promedio', val: fmt(totals.value?.costo_promedio) },
    { lbl: 'P. Venta Promedio', val: fmt(totals.value?.precio_promedio) },
    { lbl: '% Costo Prom.', val: `${(totals.value?.margen_promedio||0).toFixed(1)}%` },
  ]
  kpis.forEach((k, i) => {
    const x = 14 + i * 65
    doc.setFont('helvetica', 'bold')
    doc.text(k.val, x, kpiY)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(120, 120, 120)
    doc.text(k.lbl, x, kpiY + 4)
    doc.setTextColor(40, 40, 40)
  })

  doc.autoTable({
    startY: kpiY + 10,
    head: [['CÓDIGO', 'NOMBRE', 'TIPO', 'GRUPO', 'ING.', 'COSTO', 'P.VENTA', 'MARGEN', '% COSTO']],
    body: recetas.value.map(r => [
      r.codigo, r.nombre,
      r.subproducto === 'SI' ? 'SUBPRODUCTO' : 'RECETA',
      r.grupo_receta || '—',
      r.num_ingredientes,
      fmt(r.costo), fmt(r.precio_venta), fmt(r.margen),
      `${r.porcentaje_costo}%`
    ]),
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    headStyles: { fillColor: [20, 20, 20], textColor: [255, 184, 0], fontStyle: 'bold', fontSize: 7 },
    columnStyles: {
      0: { cellWidth: 18 },
      1: { cellWidth: 52 },
      2: { cellWidth: 28 },
      3: { cellWidth: 25 },
      4: { cellWidth: 12, halign: 'center' },
      5: { halign: 'right' },
      6: { halign: 'right' },
      7: { halign: 'right' },
      8: { halign: 'right' },
    },
    alternateRowStyles: { fillColor: [252, 248, 240] },
    didDrawCell(data) {
      if (data.section === 'body' && data.column.index === 8) {
        const pct = parseFloat(recetas.value[data.row.index]?.porcentaje_costo) || 0
        const color = pct <= 30 ? [34,197,94] : pct <= 45 ? [245,158,11] : [239,68,68]
        doc.setTextColor(...color)
        doc.setFont('helvetica', 'bold')
        doc.text(`${pct}%`, data.cell.x + data.cell.width - 2, data.cell.y + data.cell.height / 2 + 1, { align: 'right' })
        doc.setTextColor(40, 40, 40)
        doc.setFont('helvetica', 'normal')
      }
    },
  })

  doc.save(`costos-recetas-${new Date().toISOString().slice(0,10)}.pdf`)
  ok('PDF generado')
}

function fmt(v) {
  return '$' + (parseFloat(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
function colorPct(pct) {
  const p = parseFloat(pct) || 0
  if (p <= 30) return 'green'
  if (p <= 45) return 'warning'
  return 'error'
}
function colorPctStr(pct) {
  const p = parseFloat(pct) || 0
  if (!p) return 'var(--ink-400)'
  if (p <= 30) return 'var(--success)'
  if (p <= 45) return 'var(--gold)'
  return 'var(--error)'
}

onMounted(cargar)
</script>

<style scoped>
.rcv-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
@media (max-width: 900px) { .kpi-grid { grid-template-columns: repeat(2, 1fr); } }
.rcv-table-card { background: rgb(var(--v-theme-surface)); border-radius: 16px; overflow: hidden; box-shadow: var(--rm-e1), var(--rm-inner-hi); }
.rcv-toolbar { display: flex; align-items: center; gap: 12px; padding: 16px; flex-wrap: wrap; border-bottom: 1px solid rgba(var(--v-theme-on-surface), .07); }
.rcv-count { font-size: 12px; color: rgba(var(--v-theme-on-surface), .55); }
.rcv-cod { font-family: var(--font-numeric); font-size: 12px; font-weight: 600; color: rgba(var(--v-theme-on-surface), .55); }
.rcv-nombre { font-weight: 600; font-size: 13px; }
.rcv-grupo { font-size: 12px; color: rgba(var(--v-theme-on-surface), .55); font-family: var(--font-numeric); }
.rcv-tipo { display: inline-flex; align-items: center; height: 22px; padding: 0 9px; border-radius: 999px; font-size: 10.5px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; }
.rcv-tipo-rec { background: var(--rm-accent-wash); color: #9A6A00; box-shadow: inset 0 0 0 1px rgba(200,138,0,.22); }
.rcv-tipo-sub { background: #171717; color: #FFB800; }
.rcv-num { font-family: var(--font-numeric); font-variant-numeric: tabular-nums; font-weight: 600; font-size: 13px; }
.rcv-muted { color: rgba(var(--v-theme-on-surface), .7); font-weight: 500; }
.rcv-pct { display: flex; align-items: center; gap: 10px; }
.rcv-pct-num { min-width: 46px; font-weight: 700; font-size: 12.5px; font-variant-numeric: tabular-nums; }
.rcv-pct-track { flex: 1; max-width: 90px; height: 6px; border-radius: 99px; background: rgba(var(--v-theme-on-surface), .08); overflow: hidden; }
.rcv-pct-fill { display: block; height: 100%; border-radius: inherit; }
</style>
