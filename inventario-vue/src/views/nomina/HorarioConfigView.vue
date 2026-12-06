<template>
  <MainLayout>
    <div class="nom-wrap lista-std nmc-std">
      <PageHeader
        title="Plantillas de Horario"
        description="Configura los horarios base por día de la semana"
        :crumbs="['Nómina', 'Configuración', 'Config. Horario']"
      >
        <template #actions>
          <v-btn color="secondary" variant="flat" size="small" prepend-icon="mdi-plus" @click="abrirNuevo">
            Nueva Plantilla
          </v-btn>
        </template>
      </PageHeader>

      <div v-if="cargando" class="nom-card" style="padding:24px">
        <v-progress-circular indeterminate color="secondary" size="24"/>
      </div>

      <div v-for="config in configs" :key="config.id" class="nom-card">
        <div class="cfg-header">
          <div>
            <div style="font-weight:600;font-size:14px">{{ config.nombre }}</div>
            <div style="font-size:11px;color:rgba(var(--v-theme-on-surface),0.4)">{{ config.descripcion }}</div>
          </div>
          <v-btn size="x-small" variant="text" color="secondary" @click="editar(config)">
            <v-icon size="14">mdi-pencil</v-icon> Editar
          </v-btn>
        </div>
        <div class="cfg-dias-grid">
          <div v-for="dia in DIAS" :key="dia.num" class="cfg-dia">
            <div class="cfg-dia-nombre">{{ dia.label }}</div>
            <div v-if="getDia(config, dia.num)" class="cfg-dia-horas">
              {{ getDia(config, dia.num).hora_inicio?.slice(0,5) }} – {{ getDia(config, dia.num).hora_fin?.slice(0,5) }}
              <span v-if="getDia(config, dia.num).cruza_medianoche" class="cfg-midnight">+1</span>
              <div class="cfg-dia-hrs">{{ getDia(config, dia.num).horas_default }}h</div>
            </div>
            <div v-else class="cfg-dia-libre">LIBRE</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Dialog editar/crear -->
    <VentanaForm :open="dlg" :titulo="((editForm.id ? 'Editar' : 'Nueva') + ' Plantilla').toUpperCase()" paso="Datos" max-width="1000" @update:open="v => dlg = v" @cerrar="dlg=false" :pasos="[{titulo:'Datos',sub:'Nombre y descripción'},{titulo:'Horarios por día',sub:'Entrada, salida y total'}]" v-model:paso-actual="pasoPl">
    <div>
              <div class="drw-grid-2 mb-4" v-show="pasoPl === 0">
                <div class="drw-field"><label>Nombre *</label><input v-model="editForm.nombre" class="drw-input"/></div>
                <div class="drw-field"><label>Descripción</label><input v-model="editForm.descripcion" class="drw-input"/></div>
              </div>
              <div class="cfg-section-title mb-2" v-show="pasoPl === 1">HORARIOS POR DÍA</div>
              <div v-for="dia in DIAS" :key="dia.num" v-show="pasoPl === 1" class="cfg-edit-row">
                <div class="cfg-edit-dia">{{ dia.label }}</div>
                <label class="cfg-edit-check">
                  <input type="checkbox" v-model="editForm.dias[dia.num].activo" />
                  <span>Trabaja</span>
                </label>
                <template v-if="editForm.dias[dia.num].activo">
                  <div class="cfg-edit-time">
                    <label>Entrada</label>
                    <input v-model="editForm.dias[dia.num].hora_inicio" type="time" class="drw-input" style="width:110px"/>
                  </div>
                  <div class="cfg-edit-time">
                    <label>Salida</label>
                    <input v-model="editForm.dias[dia.num].hora_fin" type="time" class="drw-input" style="width:110px"/>
                  </div>
                  <label class="cfg-edit-check">
                    <input type="checkbox" :checked="editForm.dias[dia.num].cruza_medianoche" disabled style="opacity:0.6"/>
                    <span style="opacity:0.6">Pasa medianoche</span>
                  </label>
                  <div class="cfg-edit-time">
                    <label>Horas</label>
                    <input :value="editForm.dias[dia.num].horas_default" type="number" class="drw-input" readonly style="width:70px;opacity:0.6;background:rgba(var(--v-theme-on-surface),0.05)"/>
                  </div>
                </template>
              </div>

              <!-- RESUMEN TOTAL DE HORAS -->
              <div v-show="pasoPl === 1" style="margin-top:12px;padding:8px;background:color-mix(in srgb, var(--indigo) 8%, transparent);border-radius:8px;border:1px solid color-mix(in srgb, var(--indigo) 20%, transparent);text-align:center">
                <div style="font-size:11px;font-weight:600;letter-spacing:1px;color:rgba(var(--v-theme-on-surface),0.5);margin-bottom:8px;text-transform:uppercase">
                  TOTAL TRABAJADO
                </div>
                <div style="font-size:24px;font-weight:600;color:var(--indigo);line-height:1.1">
                  {{ totalHorasSemana.toFixed(2) }}
                </div>
                <div style="font-size:12px;color:rgba(var(--v-theme-on-surface),0.5);font-weight:600;margin-top:6px;text-transform:uppercase">
                  Horas por Semana
                </div>
              </div>
            </div>
    <template #acciones>
    <v-btn color="secondary" variant="flat" :loading="guardando" @click="guardar">Guardar</v-btn>
    </template>
    </VentanaForm>
  </MainLayout>
</template>
<script setup>
import VentanaForm from '../../components/common/VentanaForm.vue'
import { ref, computed, onMounted, watch } from 'vue'
import MainLayout from '../../components/layouts/MainLayout.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import api from '../../services/api'
import { useAuthStore } from '../../stores/auth'
const authStore = useAuthStore()
const empresa = computed(() => authStore.empresa || authStore.user?.empresa || localStorage.getItem('empresaActual') || '')

const DIAS = [
  { num:1, label:'Lunes' },{ num:2, label:'Martes' },{ num:3, label:'Miércoles' },
  { num:4, label:'Jueves' },{ num:5, label:'Viernes' },{ num:6, label:'Sábado' },{ num:7, label:'Domingo' }
]

const configs = ref([])
const cargando = ref(false)
const dlg = ref(false)
const pasoPl = ref(0)
const guardando = ref(false)

function diasDefault() {
  const d = {}
  DIAS.forEach(dia => { d[dia.num] = { activo:false, hora_inicio:'18:00', hora_fin:'23:30', cruza_medianoche:false, horas_default:5.5 } })
  return d
}
const editForm = ref({ id:null, nombre:'', descripcion:'', dias: diasDefault() })

const totalHorasSemana = computed(() => {
  let total = 0
  DIAS.forEach(dia => {
    if (editForm.value.dias[dia.num]?.activo) {
      total += editForm.value.dias[dia.num].horas_default || 0
    }
  })
  return total
})

function getDia(config, num) {
  return config.dias?.find(d => d.dia_semana === num)
}

async function cargar() {
  cargando.value = true
  try {
    const r = await api.get('/nomina/horario-config', { params: { empresa: empresa.value } })
    configs.value = r.data?.data || []
  } finally { cargando.value = false }
}

function abrirNuevo() {
  editForm.value = { id:null, nombre:'', descripcion:'', dias: diasDefault() }
  // Pre-fill with typical restaurant schedule
  ;[1,2,3,4].forEach(d => {
    editForm.value.dias[d] = { activo:true, hora_inicio:'18:00', hora_fin:'23:30', cruza_medianoche:false, horas_default:5.5 }
  })
  ;[4,5,6,7].forEach(d => {
    editForm.value.dias[d] = { activo:true, hora_inicio:'18:00', hora_fin:'00:30', cruza_medianoche:true, horas_default:6.5 }
  })
  pasoPl.value = 0
  dlg.value = true
}

function editar(c) {
  const dias = diasDefault()
  c.dias?.forEach(d => {
    dias[d.dia_semana] = { activo: d.activo, hora_inicio: d.hora_inicio?.slice(0,5)||'18:00',
      hora_fin: d.hora_fin?.slice(0,5)||'23:30', cruza_medianoche: d.cruza_medianoche, horas_default: d.horas_default }
  })
  editForm.value = { id: c.id, nombre: c.nombre, descripcion: c.descripcion||'', dias }
  pasoPl.value = 0
  dlg.value = true
}

// Las horas salen SOLO de entrada/salida. El flag "pasa medianoche" se deriva
// del mismo dato: usarlo como entrada haría que un turno 17:30-23:30 con el
// check marcado sumara 24h de más.
function calcularHoras(hora_inicio, hora_fin) {
  if (!hora_inicio || !hora_fin) return 0
  const [h1, m1] = hora_inicio.split(':').map(Number)
  const [h2, m2] = hora_fin.split(':').map(Number)
  if ([h1,m1,h2,m2].some(Number.isNaN)) return 0
  let minutos = (h2 * 60 + m2) - (h1 * 60 + m1)
  if (minutos <= 0) minutos += 24 * 60
  return parseFloat((minutos / 60).toFixed(2))
}

watch(() => editForm.value.dias, (newDias) => {
  DIAS.forEach(dia => {
    const d = newDias[dia.num]
    if (d?.activo && d.hora_inicio && d.hora_fin) {
      const horas = calcularHoras(d.hora_inicio, d.hora_fin)
      const cruza = d.hora_fin.slice(0,5) <= d.hora_inicio.slice(0,5)
      if (d.horas_default !== horas) d.horas_default = horas
      if (d.cruza_medianoche !== cruza) d.cruza_medianoche = cruza
    }
  })
}, { deep: true })

async function guardar() {
  if (!editForm.value.nombre) return
  guardando.value = true
  try {
    const diasArr = DIAS
      .filter(d => editForm.value.dias[d.num]?.activo)
      .map(d => ({ dia_semana: d.num, ...editForm.value.dias[d.num] }))
    const payload = { empresa: empresa.value, nombre: editForm.value.nombre,
                      descripcion: editForm.value.descripcion, dias: diasArr }
    if (editForm.value.id) {
      await api.put(`/nomina/horario-config/${editForm.value.id}`, payload)
    } else {
      await api.post('/nomina/horario-config', payload)
    }
    dlg.value = false; cargar()
  } finally { guardando.value = false }
}
onMounted(cargar)
</script>
<style scoped>
.nom-wrap { display: flex; flex-direction: column; gap: 16px; }
.flex-1 { flex: 1; }
.nom-card { background: rgb(var(--v-theme-surface)); border: 1px solid rgba(var(--v-theme-on-surface),0.07); border-radius: 14px; overflow: hidden; }
.cfg-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid rgba(var(--v-theme-on-surface),0.07); }
.cfg-dias-grid { display: grid; grid-template-columns: repeat(7,1fr); gap: 0; }
.cfg-dia { padding: 12px 8px; text-align: center; border-right: 1px solid rgba(var(--v-theme-on-surface),0.06); }
.cfg-dia:last-child { border-right: none; }
.cfg-dia-nombre { font-size: 10px; font-weight: 600; letter-spacing: 0.5px; color: rgba(var(--v-theme-on-surface),0.45); text-transform: uppercase; margin-bottom: 6px; }
.cfg-dia-horas { font-size: 11px; font-weight: 600; color: var(--indigo); }
.cfg-dia-hrs { font-size: 10px; color: rgba(var(--v-theme-on-surface),0.4); margin-top: 2px; }
.cfg-midnight { font-size: 9px; background: color-mix(in srgb, var(--warning) 15%, transparent); color: var(--warning); padding: 1px 4px; border-radius: 3px; margin-left: 3px; }
.cfg-dia-libre { font-size: 10px; color: rgba(var(--v-theme-on-surface),0.25); }
.cfg-section-title { font-size: 10px; font-weight: 600; letter-spacing: 1px; color: rgba(var(--v-theme-on-surface),0.45); text-transform: uppercase; }
.mb-2 { margin-bottom: 8px; } .mb-4 { margin-bottom: 16px; }
.drw-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.drw-field { display: flex; flex-direction: column; gap: 4px; }
.drw-field label { font-size: 10px; font-weight: 600; color: rgba(var(--v-theme-on-surface),0.5); text-transform: uppercase; }
.drw-input { height: 34px; padding: 0 8px; border-radius: 7px; border: 1px solid rgba(var(--v-theme-on-surface),0.15); background: rgba(var(--v-theme-on-surface),0.03); color: rgb(var(--v-theme-on-surface)); font-size: 12px; outline: none; }
.drw-input:focus { border-color: var(--indigo); }
.cfg-edit-row { display: flex; align-items: center; gap: 14px; padding: 4px 0; border-bottom: 1px solid rgba(var(--v-theme-on-surface),0.06); flex-wrap: nowrap; }
.cfg-edit-row .drw-input { padding-top: 3px; padding-bottom: 3px; }
.cfg-edit-row .cfg-edit-check { white-space: nowrap; }
.cfg-edit-row .cfg-edit-time { flex-direction: row; align-items: center; gap: 6px; white-space: nowrap; }
.cfg-edit-row .cfg-edit-time label { font-size: 11px; }
.cfg-edit-dia { width: 90px; font-size: 12px; font-weight: 600; flex-shrink: 0; }
.cfg-edit-check { display: flex; align-items: center; gap: 6px; font-size: 12px; cursor: pointer; }
.cfg-edit-time { display: flex; flex-direction: column; gap: 2px; }
.cfg-edit-time label { font-size: 9px; color: rgba(var(--v-theme-on-surface),0.4); }
</style>
