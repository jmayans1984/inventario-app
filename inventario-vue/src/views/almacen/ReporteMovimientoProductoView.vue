<template>
  <MainLayout>
    <div class="mp-container lista-std mps-std">

      <PageHeader
        title="Movimiento por Producto"
        description="Detalle día a día de entradas, salidas y ventas por rango de fechas"
        :crumbs="['Almacén', 'Reportes', 'Movimiento por Producto']"
      />

      <!-- FILTROS -->
      <div class="mp-form-card">
        <div class="mp-form-row">

          <div class="mp-field">
            <CampoFecha
              v-model="fechaInicio"
              label="Fecha inicio *"
              variant="outlined"
              density="compact"
              hide-details="auto"
              :error-messages="errFechaInicio"
            />
          </div>

          <div class="mp-field">
            <CampoFecha
              v-model="fechaFin"
              label="Fecha fin *"
              variant="outlined"
              density="compact"
              hide-details="auto"
              :error-messages="errFechaFin"
            />
          </div>

          <div class="mp-field">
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

          <div class="mp-field mp-field--prod">
            <v-autocomplete
              v-model="filtroProducto"
              :items="productosDisponibles"
              item-title="label"
              item-value="codigo"
              label="Productos (opcional)"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              multiple
              chips
              closable-chips
              placeholder="Todos los productos"
              no-data-text="Genere el reporte primero"
            />
          </div>

          <div class="mp-field mp-field--btn">
            <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-magnify"
              :loading="loading"
              @click="generar"
            >
              Generar
            </v-btn>
            <v-btn
              v-if="productosAgrupados.length > 0"
              color="secondary"
              variant="flat"
              prepend-icon="mdi-file-pdf-box"
              class="ml-2"
              @click="exportarPDF"
            >
              PDF
            </v-btn>
          </div>

        </div>
      </div>

      <!-- MENSAJES -->
      <v-alert v-if="errorMsg" type="error" variant="tonal" class="mb-4" closable @click:close="errorMsg=''">{{ errorMsg }}</v-alert>

      <div v-if="productosAgrupados.length > 0">
      <!-- KPIs -->
      <div class="mp-kpi-grid">
        <KpiCard
          v-for="(kpi, i) in kpis"
          :key="kpi.label"
          :index="i"
          :label="kpi.label"
          :value="kpi.value"
          :icon="kpi.icon"
          :color="kpi.color"
          :value-color="kpi.color"
        />
      </div>
      </div>

      <!-- REPORTE -->
      <div v-if="productosAgrupados.length > 0" class="mp-reporte-card">
        <div class="mp-reporte-header">
          <span class="mp-chip">{{ fmtFecha(fechaInicio) }} → {{ fmtFecha(fechaFin) }}</span>
          <span class="mp-chip">{{ nombreCcosto }}</span>
          <span class="mp-chip mp-chip--dark">{{ totalProductos }} productos</span>
        </div>

        <!-- TABLA -->
        <div class="mp-table-wrap">
          <table class="mp-table">
            <thead>
              <tr>
                <th class="th-fecha">FECHA</th>
                <th class="th-tipo">TIPO</th>
                <th class="th-prod">PRODUCTO</th>
                <th class="th-und">UND</th>
                <th class="th-num th-ant">STOCK INICIAL</th>
                <th class="th-num th-ent">ENTRADAS</th>
                <th class="th-num th-sal">SALIDAS</th>
                <th class="th-num th-ven">VENTAS</th>
                <th class="th-num th-saldo">SALDO</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="grupo in productosAgrupados" :key="grupo.key">
                <!-- Fila de grupo -->
                <tr class="mp-grupo-row">
                  <td colspan="9">
                    <span class="mp-grupo-bar" />{{ grupo.nombre }}<span class="mp-grupo-n">{{ grupo.productos.length }}</span>
                  </td>
                </tr>

                <!-- Por cada producto del grupo -->
                <template v-for="prod in grupo.productos" :key="prod.codigo">
                  <!-- Cabecera de producto -->
                  <tr class="mp-prod-header">
                    <td colspan="3" class="prod-header-nombre">
                      <span class="badge-cod">{{ prod.codigo }}</span>
                      <strong class="ml-2">{{ prod.nombre }}</strong>
                    </td>
                    <td class="ta-c"><span class="badge-und">{{ prod.und }}</span></td>
                    <td class="td-num">
                      <span class="num-ini">{{ fmtNum(prod.stockInicial) }}</span>
                    </td>
                    <td colspan="4" class="td-prod-span">
                      <span class="text-muted">{{ prod.dias.length }} movimiento(s)</span>
                    </td>
                  </tr>

                  <!-- Filas de días -->
                  <tr v-for="dia in prod.dias" :key="`${dia.fecha}-${dia.tipo}`" class="mp-dia-row">
                    <td class="td-fecha">{{ fmtFecha(dia.fecha) }}</td>
                    <td class="td-tipo"><span :class="['badge-tipo', tipoBadgeClass(dia.tipo)]">{{ dia.tipo }}</span></td>
                    <td></td>
                    <td></td>
                    <td class="td-num"><span class="num-ant">{{ fmtNum(dia.saldoAnterior) }}</span></td>
                    <td class="td-num">
                      <span v-if="dia.entradas > 0" class="num-entrada">+{{ fmtNum(dia.entradas) }}</span>
                      <span v-else class="num-cero">—</span>
                    </td>
                    <td class="td-num">
                      <span v-if="dia.salidas > 0" class="num-salida">{{ fmtNum(dia.salidas) }}</span>
                      <span v-else class="num-cero">—</span>
                    </td>
                    <td class="td-num">
                      <span v-if="dia.ventas > 0" class="num-venta">{{ fmtNum(dia.ventas) }}</span>
                      <span v-else class="num-cero">—</span>
                    </td>
                    <td class="td-num">
                      <strong :class="dia.saldoFinal < 0 ? 'num-neg' : 'num-saldo'">{{ fmtNum(dia.saldoFinal) }}</strong>
                    </td>
                  </tr>

                  <!-- Total del producto -->
                  <tr class="mp-prod-total">
                    <td colspan="4" class="ta-r prod-total-lbl">TOTAL {{ prod.nombre }}</td>
                    <td class="td-num"><span class="num-ini">{{ fmtNum(prod.stockInicial) }}</span></td>
                    <td class="td-num"><strong class="num-entrada">{{ fmtNum(prod.totalEntradas) }}</strong></td>
                    <td class="td-num"><strong class="num-salida">{{ fmtNum(prod.totalSalidas) }}</strong></td>
                    <td class="td-num"><strong class="num-venta">{{ fmtNum(prod.totalVentas) }}</strong></td>
                    <td class="td-num"><strong :class="prod.stockFinal < 0 ? 'num-neg' : 'num-saldo'">{{ fmtNum(prod.stockFinal) }}</strong></td>
                  </tr>
                </template>
              </template>
            </tbody>
          </table>
        </div>

      </div>

      <!-- EMPTY -->
      <div v-else-if="!loading && generado" class="mp-empty">
        <v-icon size="48" color="rgba(var(--v-theme-on-surface),.2)">mdi-swap-vertical</v-icon>
        <p>No hay movimientos para el período y Centro de Costo seleccionados</p>
      </div>

    </div>
  </MainLayout>
</template>

<script setup>
import PageHeader from '../../components/common/PageHeader.vue'
import KpiCard from '../../components/common/KpiCard.vue'
import { ref, computed } from 'vue'
import MainLayout from '../../components/layouts/MainLayout.vue'
import { useAuthStore } from '../../stores/auth'
import api from '../../services/api'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { fechaInputLocal } from '../../utils/formatters'
import { alignReportCell, detailTableOptions, drawReportFooter, drawReportHeader } from '../../utils/pdfReportStyle'

const auth    = useAuthStore()
const empresa = computed(() => auth.empresa)

// ── Estado inicial con rango de este mes ──────────────────────────
const hoy = new Date()
const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString().slice(0, 10)
const hoyStr       = hoy.toISOString().slice(0, 10)

const fechaInicio = ref(primerDiaMes)
const fechaFin    = ref(hoyStr)
const ccosto      = ref(null)
const errFechaInicio = ref('')
const errFechaFin    = ref('')
const errCcosto      = ref('')

// ── Datos ─────────────────────────────────────────────────────────
const ccostos  = ref([])
const rawRows  = ref([])
const stockInicialMap = ref({})
const filtroProducto  = ref([])
const loading  = ref(false)
const generado = ref(false)
const errorMsg = ref('')

// ── Cargar centros de costo ───────────────────────────────────────
async function cargarCcostos() {
  try {
    const res = await api.get('/ccostos', { params: { empresa: empresa.value } })
    ccostos.value = res.data?.data || res.data?.ccostos || []
  } catch (e) { console.error('Error cargando ccostos:', e) }
}
cargarCcostos()

// ── Helpers de formato ────────────────────────────────────────────
function fmtNum(v) {
  const n = parseFloat(v) || 0
  return n.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

function fmtFecha(f) {
  if (!f) return ''
  const [y, m, d] = f.split('-')
  return `${m}/${d}/${y}`
}

// ── Computed: nombre del ccosto ───────────────────────────────────
const nombreCcosto = computed(() => {
  const cc = ccostos.value.find(c => c.codigo === ccosto.value)
  return cc ? cc.nombre : ccosto.value || ''
})

// ── Computed: lista de productos únicos para el autocomplete ──────
const productosDisponibles = computed(() => {
  const seen = new Map()
  for (const r of rawRows.value) {
    if (!seen.has(r.codigo)) {
      seen.set(r.codigo, { codigo: r.codigo, label: r.nombre })
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.label.localeCompare(b.label))
})

// ── Computed principal: agrupar por grupo → producto → días ───────
const productosAgrupados = computed(() => {
  if (!rawRows.value.length) return []

  // Aplicar filtro de productos si hay selección
  const rows = filtroProducto.value.length > 0
    ? rawRows.value.filter(r => filtroProducto.value.includes(r.codigo))
    : rawRows.value

  // Construir mapa: grupo → producto → días
  const grupoMap = new Map()

  for (const row of rows) {
    const gKey = row.grupo_codigo || '999'
    const gNom = row.grupo_nombre || 'Sin Grupo'
    if (!grupoMap.has(gKey)) grupoMap.set(gKey, { key: gKey, nombre: gNom, productos: new Map() })

    const grupo = grupoMap.get(gKey)
    if (!grupo.productos.has(row.codigo)) {
      grupo.productos.set(row.codigo, {
        codigo: row.codigo,
        nombre: row.nombre,
        und: row.und,
        stockInicial: parseFloat(stockInicialMap.value[row.codigo] ?? 0),
        dias: [],
      })
    }
    grupo.productos.get(row.codigo).dias.push({
      fecha:    row.fecha,
      tipo:     row.tipo || '',
      entradas: parseFloat(row.entradas) || 0,
      salidas:  parseFloat(row.salidas)  || 0,
      ventas:   parseFloat(row.ventas)   || 0,
    })
  }

  // Calcular saldos acumulados día a día y totales por producto
  const result = []
  for (const [, grupo] of grupoMap) {
    const productos = []
    for (const [, prod] of grupo.productos) {
      let saldo = prod.stockInicial
      for (const dia of prod.dias) {
        dia.saldoAnterior = saldo
        saldo = saldo + dia.entradas - dia.salidas - dia.ventas
        dia.saldoFinal = saldo
      }
      prod.stockFinal    = saldo
      prod.totalEntradas = prod.dias.reduce((s, d) => s + d.entradas, 0)
      prod.totalSalidas  = prod.dias.reduce((s, d) => s + d.salidas,  0)
      prod.totalVentas   = prod.dias.reduce((s, d) => s + d.ventas,   0)
      productos.push(prod)
    }
    result.push({ key: grupo.key, nombre: grupo.nombre, productos })
  }
  return result
})

// ── KPIs totales ──────────────────────────────────────────────────
const totalProductos = computed(() =>
  productosAgrupados.value.reduce((s, g) => s + g.productos.length, 0)
)
const totalEntradas = computed(() =>
  productosAgrupados.value.reduce((s, g) => s + g.productos.reduce((ss, p) => ss + p.totalEntradas, 0), 0)
)
const totalSalidas = computed(() =>
  productosAgrupados.value.reduce((s, g) => s + g.productos.reduce((ss, p) => ss + p.totalSalidas, 0), 0)
)
const totalVentas = computed(() =>
  productosAgrupados.value.reduce((s, g) => s + g.productos.reduce((ss, p) => ss + p.totalVentas, 0), 0)
)

const kpis = computed(() => [
  { label: 'Productos', value: String(totalProductos.value), icon: 'mdi-package-variant', color: 'var(--gold)' },
  { label: 'Entradas', value: '+' + fmtNum(totalEntradas.value), icon: 'mdi-tray-arrow-down', color: 'var(--success)' },
  { label: 'Salidas', value: fmtNum(totalSalidas.value), icon: 'mdi-tray-arrow-up', color: 'var(--error)' },
  { label: 'Ventas', value: fmtNum(totalVentas.value), icon: 'mdi-cart-outline', color: 'var(--error)' },
])

// ── Generar ───────────────────────────────────────────────────────
async function generar() {
  errFechaInicio.value = fechaInicio.value ? '' : 'Requerido'
  errFechaFin.value    = fechaFin.value    ? '' : 'Requerido'
  errCcosto.value      = ccosto.value      ? '' : 'Requerido'
  if (errFechaInicio.value || errFechaFin.value || errCcosto.value) return

  loading.value  = true
  errorMsg.value = ''
  rawRows.value  = []
  stockInicialMap.value = {}
  generado.value = false

  try {
    const res = await api.get('/almacen/reporte-movimiento-producto', {
      params: {
        empresa:       empresa.value,
        ccosto:        ccosto.value,
        fecha_inicio:  fechaInicio.value,
        fecha_fin:     fechaFin.value,
      }
    })
    rawRows.value         = res.data?.data || []
    stockInicialMap.value = res.data?.stock_inicial_map || {}
    generado.value = true
  } catch (e) {
    errorMsg.value = e?.response?.data?.error || e.message || 'Error al generar el reporte'
  } finally {
    loading.value = false
  }
}

// ── Badge de tipo ─────────────────────────────────────────────────
function tipoBadgeClass(tipo) {
  const t = (tipo || '').toUpperCase()
  if (t.includes('COMPRA') || t.includes('ENTRADA')) return 'tipo-entrada'
  if (t.includes('VENTA'))   return 'tipo-venta'
  if (t.includes('SALIDA'))  return 'tipo-salida'
  if (t.includes('AJUSTE'))  return 'tipo-ajuste'
  if (t.includes('DEVOL'))   return 'tipo-devol'
  if (t.includes('TRASLADO')) return 'tipo-traslado'
  return 'tipo-otro'
}

// ── Exportar PDF ──────────────────────────────────────────────────
function exportarPDF() {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' })
  const ML = 10
  const rangoStr = `${fmtFecha(fechaInicio.value)} - ${fmtFecha(fechaFin.value)}`
  const prodFiltradoNombre = filtroProducto.value.length > 0
    ? filtroProducto.value.map(c => productosDisponibles.value.find(p => p.codigo === c)?.label || c).join(', ')
    : ''

  const startY = drawReportHeader(doc, {
    title: 'MOVIMIENTO POR PRODUCTO',
    subtitle: `Centro de Costo: ${nombreCcosto.value || '-'} | Periodo: ${rangoStr}${prodFiltradoNombre ? ' | Producto: ' + prodFiltradoNombre : ''}`,
    empresa: auth.empresaNombre || empresa.value || 'EMPRESA',
    usuario: auth.userName || auth.userNombre,
    moduleName: 'Modulo de almacen | Reportes',
    margin: ML,
  })

  const body = []
  for (const grupo of productosAgrupados.value) {
    if (body.length > 0) {
      body.push([{ content: '', colSpan: 8, styles: { cellPadding: { top: 2.8, right: 0, bottom: 2.8, left: 0 }, lineWidth: 0 } }])
    }
    body.push([{
      content: String(grupo.nombre || 'Sin Grupo').toUpperCase(),
      colSpan: 8,
      styles: {
        fontStyle: 'bold', fontSize: 6.5, textColor: [0, 0, 0], fillColor: false,
        halign: 'left', lineWidth: { top: 0.25, bottom: 0.18 }, lineColor: [115, 115, 115],
        cellPadding: { top: 2.8, right: 1.8, bottom: 1.8, left: 1.8 },
      },
    }])

    grupo.productos.forEach((prod, prodIndex) => {
      const productGap = prodIndex === 0 ? 0.8 : 2.4
      body.push([{ content: '', colSpan: 8, styles: { cellPadding: { top: productGap, right: 0, bottom: productGap, left: 0 }, lineWidth: 0 } }])
      body.push([{
        content: `${prod.codigo} - ${prod.nombre}`,
        colSpan: 8,
        styles: {
          fontStyle: 'bold', fontSize: 6.8, textColor: [0, 0, 0], fillColor: false,
          halign: 'left', lineWidth: { bottom: 0.18 }, lineColor: [115, 115, 115],
          cellPadding: { top: 2.4, right: 1.8, bottom: 1.8, left: 1.8 },
        },
      }])

      prod.dias.forEach((dia, index) => {
        const esUltimaFila = index === prod.dias.length - 1
        body.push([
          fmtFecha(dia.fecha),
          dia.tipo || '-',
          prod.und,
          fmtNum(dia.saldoAnterior),
          dia.entradas > 0 ? fmtNum(dia.entradas) : '-',
          dia.salidas > 0 ? fmtNum(dia.salidas) : '-',
          dia.ventas > 0 ? fmtNum(dia.ventas) : '-',
          { content: fmtNum(dia.saldoFinal), styles: { fontStyle: esUltimaFila ? 'bold' : 'normal' } },
        ])
      })
    })
  }

  autoTable(doc, {
    startY,
    head: [['Fecha', 'Tipo', 'Und', 'Ant.', 'Entradas', 'Salidas', 'Ventas', 'Saldo']],
    body,
    ...detailTableOptions(ML),
    styles: { ...detailTableOptions(ML).styles, fontSize: 6.5, cellPadding: { top: 1, right: 1.4, bottom: 1, left: 1.4 } },
    headStyles: { ...detailTableOptions(ML).headStyles, fontSize: 6 },
    columnStyles: {
      0: { cellWidth: 18, halign: 'left' },
      1: { cellWidth: 112, halign: 'left' },
      2: { cellWidth: 12, halign: 'center' },
      3: { cellWidth: 22, halign: 'right' },
      4: { cellWidth: 22, halign: 'right' },
      5: { cellWidth: 22, halign: 'right' },
      6: { cellWidth: 22, halign: 'right' },
      7: { cellWidth: 24, halign: 'right' },
    },
    didParseCell: (data) => {
      alignReportCell(data, { 0: 'left', 1: 'left', 2: 'center', 3: 'right', 4: 'right', 5: 'right', 6: 'right', 7: 'right' })
      if (data.section === 'body' && data.row.raw?.[0]?.colSpan === 8) {
        if (!data.row.raw[0].content) {
          data.cell.styles.lineWidth = 0
          return
        }
        data.cell.styles.halign = 'left'
        data.cell.styles.fontStyle = 'bold'
        data.cell.styles.fontSize = 6.6
        data.cell.styles.lineWidth = { top: data.row.index === 0 ? 0.25 : 0, bottom: 0.18 }
        data.cell.styles.lineColor = [115, 115, 115]
      }
    },
    didDrawPage: (data) => drawReportFooter(doc, { pageNumber: data.pageNumber, margin: ML }),
  })

  window.open(URL.createObjectURL(doc.output('blob')), '_blank')
}
</script>

<style scoped>
.mp-container { padding: 24px; width: 100%; max-width: none; margin: 0 auto; }


.mp-form-card  { background: rgb(var(--v-theme-surface)); border: 1px solid rgba(var(--v-theme-on-surface),.08); border-radius: 16px; box-shadow: var(--rm-e1, 0 1px 3px rgba(0,0,0,.06)); padding: 16px 20px; margin-bottom: 16px; }
.mp-form-row   { display: flex; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
.mp-field       { min-width: 150px; flex: 1; }
.mp-field--prod { min-width: 220px; flex: 1.5; }
.mp-field--btn  { flex: 0 0 auto; display: flex; align-items: center; padding-top: 2px; }

.mp-reporte-card { background: rgb(var(--v-theme-surface)); border: 1px solid rgba(var(--v-theme-on-surface),.08); border-radius: 16px; box-shadow: var(--rm-e1, 0 1px 3px rgba(0,0,0,.06)); overflow: hidden; }
.mp-reporte-header { display: flex; gap: 8px; flex-wrap: wrap; padding: 12px 18px; border-bottom: 1px solid rgba(var(--v-theme-on-surface),.07); }
.mp-chip { padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; background: rgba(var(--v-theme-on-surface),.06); color: rgba(var(--v-theme-on-surface),.75); }
.mp-chip--dark { background: #141414; color: #FFB800; }
.mp-kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 14px; margin-bottom: 16px; }
@media (max-width: 900px) { .mp-kpi-grid { grid-template-columns: repeat(2, minmax(0,1fr)); } }

/* KPIs */
.mp-kpis { display: flex; border-bottom: 1px solid rgba(var(--v-theme-on-surface),.07); }
.mp-kpi  { flex: 1; padding: 12px 20px; border-right: 1px solid rgba(var(--v-theme-on-surface),.07); }
.mp-kpi:last-child { border-right: none; }
.mp-kpi-lbl { display: block; font-size: 11px; color: rgba(var(--v-theme-on-surface),.5); text-transform: uppercase; letter-spacing: .5px; margin-bottom: 4px; }
.mp-kpi-val { display: block; font-size: 22px; font-weight: 600; color: rgb(var(--v-theme-on-surface)); }
.mp-kpi--entrada { color: var(--success); }
.mp-kpi--salida  { color: var(--gold); }
.mp-kpi--venta   { color: var(--error); }

/* Tabla */
.mp-table-wrap { overflow-x: auto; }
.mp-table { width: 100%; border-collapse: collapse; font-size: 13px; }

.mp-table-wrap .mp-table thead th {
  position: sticky; top: 0; z-index: 2;
  background: #141414 !important;
  color: rgba(255,255,255,.75) !important;
  padding: 9px 10px;
  text-align: left;
  font-size: 11px; font-weight: 600;
  text-transform: uppercase; letter-spacing: .5px;
  white-space: nowrap;
}
.th-fecha { width: 80px; text-align: center !important; }
.th-tipo  { width: 110px; }
.th-prod  { min-width: 140px; }
.th-und   { width: 52px; text-align: center !important; }
.th-num   { text-align: right !important; width: 80px; }
.mp-table thead .th-ant   { color: rgba(255,255,255,.75) !important; }
.mp-table thead .th-ent   { color: #4ADE80 !important; }
.mp-table thead .th-sal   { color: #FF8A80 !important; }
.mp-table thead .th-ven   { color: #FF8A80 !important; }
.mp-table thead .th-saldo { color: #FFB800 !important; }

/* Filas de grupo */
.mp-grupo-row td {
  padding: 9px 14px;
  font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .6px;
  color: rgb(var(--v-theme-on-surface));
  background: rgba(255,184,0,.08); border-bottom: 1px solid rgba(255,184,0,.2);
  text-align: left;
}
.mp-grupo-bar { display: inline-block; width: 4px; height: 14px; border-radius: 2px; background: #FFB800; vertical-align: -2px; margin-right: 8px; }
.mp-grupo-n { margin-left: 8px; padding: 1px 7px; border-radius: 999px; font-size: 11px; background: rgba(var(--v-theme-on-surface),.08); color: rgba(var(--v-theme-on-surface),.6); }

/* Cabecera de producto */
.mp-prod-header td {
  padding: 6px 10px;
  background: rgba(var(--v-theme-on-surface),.03);
  border-top: 1px solid rgba(var(--v-theme-on-surface),.08);
  font-size: 12px;
}
.prod-header-nombre { font-size: 13px !important; }

/* Filas de día */
.mp-dia-row td {
  padding: 6px 10px;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface),.04);
  font-size: 12.5px;
}
.mp-dia-row:hover { background: rgba(255,184,0,.07); }
.td-fecha { text-align: center; font-size: 11px; font-family: var(--font-numeric); color: rgba(var(--v-theme-on-surface),.6); }
.td-tipo  { }

/* Total del producto */
.mp-prod-total td {
  padding: 5px 10px;
  border-top: 1px solid rgba(var(--v-theme-on-surface),.12);
  border-bottom: 2px solid rgba(var(--v-theme-on-surface),.1);
  background: rgba(var(--v-theme-on-surface),.025);
  font-size: 12px;
}
.mp-table .mp-prod-total td.prod-total-lbl { font-size: 10.5px !important; font-weight: 600; text-transform: uppercase; letter-spacing: .5px; color: rgba(var(--v-theme-on-surface),.4); }

/* Número general */
.td-num { text-align: right !important; white-space: nowrap; }
.ta-c   { text-align: center !important; }
.ta-r   { text-align: right !important; }

/* Colores de números */
.num-ini     { color: rgba(var(--v-theme-on-surface),.45); }
.num-ant     { color: rgba(var(--v-theme-on-surface),.4); font-size: 11px; }
.num-entrada { color: var(--success); }
.num-salida  { color: var(--error); }
.num-venta   { color: var(--error); }
.num-saldo   { color: rgb(var(--v-theme-on-surface)); font-weight: 700; }
.num-neg     { color: var(--error); }
.num-cero    { color: rgba(var(--v-theme-on-surface),.2); }
.text-muted  { color: rgba(var(--v-theme-on-surface),.35); font-size: 11px; }
.td-prod-span { font-size: 11px; }

/* Badges */
.badge-cod { display:inline-block; padding:1px 6px; border-radius:4px; font-size:11px; font-weight:600; font-family: var(--font-numeric); background:rgba(var(--v-theme-on-surface),.07); }
.badge-und { display:inline-block; padding:1px 6px; border-radius:4px; font-size:11px; background:rgba(255,184,0,.16); color:#9A6A00; font-weight:700; }
.badge-tipo { display:inline-block; padding:1px 7px; border-radius:4px; font-size:10px; font-weight:600; text-transform:uppercase; letter-spacing:.3px; white-space:nowrap; }
.tipo-entrada  { background:rgba(16,185,129,.12);  color:var(--success); }
.tipo-venta    { background:rgba(239,68,68,.12);   color:var(--error); }
.tipo-salida   { background:rgba(239,68,68,.12);  color:var(--error); }
.tipo-ajuste   { background:rgba(59,130,246,.12);  color:var(--info); }
.tipo-devol    { background:rgba(255,184,0,.12);  color:#C88A00; }
.tipo-traslado { background:rgba(20,184,166,.12);  color:#C88A00; }
.tipo-otro     { background:rgba(var(--v-theme-on-surface),.06); color:rgba(var(--v-theme-on-surface),.5); }

/* Empty */
.mp-empty { text-align:center; padding:60px 24px; color:rgba(var(--v-theme-on-surface),.4); display:flex; flex-direction:column; align-items:center; gap:12px; font-size:14px; }
</style>

