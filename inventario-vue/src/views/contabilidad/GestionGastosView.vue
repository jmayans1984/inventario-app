<template>
  <MainLayout>
    <div class="lista-std">
    <PageHeader
      title="Gestión de Gastos"
      description="Registra y controla los gastos de tu empresa"
      :crumbs="['Contabilidad', 'Procesos', 'Gestión de Gastos']"
    >
      <template #actions>
        <v-btn variant="tonal" color="primary" size="large" prepend-icon="mdi-line-scan" class="mr-2" @click="escanerAbierto = true">
          Escanear factura de compra
        </v-btn>
        <v-btn color="primary" variant="flat" size="large" prepend-icon="mdi-plus" @click="abrirFormulario()">
          Nuevo gasto
        </v-btn>
      </template>
    </PageHeader>

    <!-- GASTOS POR CENTRO DE COSTO CON COMPARACIÓN -->
    <div class="kpi-grid">
      <div v-for="(item, idx) in store.gastosPorCCostoConComparacion" :key="idx" class="ccosto-card" data-rm-spot :style="{ '--i': idx, '--cc': getColorByCCosto(idx) }">
        <div class="ccosto-header">
          <h3 class="ccosto-name">{{ item.ccostoNombre }}</h3>
          <div class="ccosto-comparison" :class="`trend-${item.indicador}`">
            <v-icon size="16" class="trend-icon">
              {{ item.indicador === 'up' ? 'mdi-arrow-up' : item.indicador === 'down' ? 'mdi-arrow-down' : 'mdi-minus' }}
            </v-icon>
            <span class="trend-text">{{ Math.abs(item.porcentaje) }}%</span>
          </div>
        </div>
        <div v-rm-count class="ccosto-amount">{{ formatMoneda(item.totalActual) }}</div>
        <div class="ccosto-subtitle">
          vs {{ formatMoneda(item.totalPasado) }} mes pasado
        </div>
      </div>
      <div v-if="store.gastosPorCCostoConComparacion.length === 0" class="empty-state-grid">
        No hay gastos registrados este mes
      </div>
    </div>

    <!-- TABLA -->
    <div class="table-section">
      <GestionGastosTable @edit="abrirFormulario" />
    </div>

    <!-- ESCÁNER DE FACTURAS DE COMPRA (el de la Oficina virtual) -->
    <EscanerFacturaDialog v-model:open="escanerAbierto" @registrada="alRegistrarFactura" />

    <!-- MODAL FORMULARIO -->
    <GestionGastosForm
      :open="modalOpen"
      :gasto="gastoEditando"
      @update:open="modalOpen = $event"
      @guardar="handleGuardar"
      @close="gastoEditando = null"
    />
    </div>
  </MainLayout>
</template>

<script setup>
import { toast } from '../../design/toast'
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import MainLayout from '../../components/layouts/MainLayout.vue'
import { useGestionGastosStore } from '../../stores/gestiongastos'
import GestionGastosTable from '../../components/modules/contabilidad/GestionGastosTable.vue'
import GestionGastosForm from '../../components/modules/contabilidad/GestionGastosForm.vue'
import EscanerFacturaDialog from '../../components/modules/contabilidad/EscanerFacturaDialog.vue'
import KpiCard from '../../components/common/KpiCard.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import { formatMoneda } from '../../utils/formatters'

const store = useGestionGastosStore()
const route = useRoute()
const modalOpen = ref(false)
const gastoEditando = ref(null)
const escanerAbierto = ref(false)

onMounted(() => {
  const buscar = route.query.buscar
  if (buscar) store.filters.search = String(buscar)
  store.fetchGastos()
})

function abrirFormulario(gasto = null) {
  gastoEditando.value = gasto
  modalOpen.value = true
}

function handleGuardar(resultado) {
  // El store ya actualiza automáticamente
  toast.success(gastoEditando.value ? 'Gasto actualizado' : 'Gasto registrado', gastoEditando.value ? `Comprobante #${gastoEditando.value.codigo}` : 'La factura quedó guardada')
}

function alRegistrarFactura() {
  // La Oficina virtual ya creó el gasto, el movimiento bancario y la entrada de almacén: se vuelve a cargar la lista
  store.fetchGastos()
  toast.success('Factura registrada', 'Se creó el gasto desde el escáner')
}

function getColorByCCosto(index) {
  const colors = ['var(--indigo)', 'var(--gold)', 'var(--success)', 'var(--info)']
  return colors[index % colors.length]
}
</script>

<style scoped>
/* Tarjetas por centro de costo — sistema premium (src/design) */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 14px;
  margin-bottom: 26px;
}
.ccosto-card {
  position: relative; overflow: hidden;
  display: flex; flex-direction: column; gap: 6px;
  padding: 18px 18px 16px;
  border-radius: var(--rm-r-lg);
  background: var(--rm-surface);
  box-shadow: var(--rm-e2), var(--rm-inner-hi);
  --rm-spot: color-mix(in srgb, var(--cc) 12%, transparent);
  animation: rm-card-in var(--rm-d-card) var(--rm-ease-out) both;
  animation-delay: calc(var(--i) * 60ms + 120ms);
  transition: transform 380ms var(--rm-spring-soft), box-shadow var(--rm-d-tab) var(--rm-ease-out);
}
.ccosto-card::before {
  content: ''; position: absolute; left: 0; top: 14px; bottom: 14px; width: 3px; border-radius: 0 3px 3px 0;
  background: var(--cc);
  transform-origin: top; animation: rm-grow-y 700ms var(--rm-ease-out) both; animation-delay: calc(var(--i) * 60ms + 320ms);
}
.ccosto-card:hover { transform: translate3d(0, -3px, 0); box-shadow: var(--rm-e3), var(--rm-inner-hi); }
.ccosto-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.ccosto-name { font-size: 10.5px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--rm-ink-3); margin: 0; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ccosto-comparison {
  display: inline-flex; align-items: center; gap: 3px;
  padding: 3px 8px; border-radius: 999px;
  font-size: 11px; font-weight: 600; white-space: nowrap; font-variant-numeric: tabular-nums;
  animation: rm-pop 460ms var(--rm-spring) both; animation-delay: calc(var(--i) * 60ms + 480ms);
}
/* Más gasto que el mes pasado = alerta; menos = bien */
.ccosto-comparison.trend-up { background: var(--error-wash); color: var(--error); }
.ccosto-comparison.trend-down { background: var(--success-wash); color: var(--success); }
.ccosto-comparison.trend-equal { background: var(--rm-surface-sunken); color: var(--rm-ink-3); }
.trend-icon { font-size: 13px; }
.ccosto-amount { font-size: 26px; font-weight: 600; letter-spacing: -0.03em; color: var(--rm-ink); line-height: 1.15; font-variant-numeric: tabular-nums; margin-top: 4px; border-radius: 6px; }
.ccosto-subtitle { font-size: 11.5px; color: var(--rm-ink-4); font-variant-numeric: tabular-nums; }
.table-section { margin-top: 4px; }
.empty-state-grid {
  grid-column: 1 / -1;
  padding: 36px 24px;
  text-align: center;
  color: var(--rm-ink-3);
  font-size: 13px;
  border-radius: var(--rm-r-lg);
  background: var(--rm-surface);
  box-shadow: var(--rm-e1);
}
</style>
