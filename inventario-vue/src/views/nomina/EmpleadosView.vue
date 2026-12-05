<template>
  <MainLayout>
    <div class="nom-wrap">

      <PageHeader
        title="Gestión de Empleados"
        :description="`${empleados.length} empleados · Florida, USA`"
        :crumbs="['Nómina', 'Configuración', 'Empleados']"
      >
        <template #actions>
          <v-btn-toggle v-model="filtroEstado" mandatory density="compact" color="secondary">
            <v-btn value="TODOS"    size="small">TODOS</v-btn>
            <v-btn value="ACTIVO"   size="small">ACTIVOS</v-btn>
            <v-btn value="INACTIVO" size="small">INACTIVOS</v-btn>
          </v-btn-toggle>
          <v-btn color="secondary" variant="flat" size="small" prepend-icon="mdi-plus" @click="nuevo">
            NUEVO EMPLEADO
          </v-btn>
        </template>
      </PageHeader>

      <!-- TABLA -->
      <div class="nom-card">
        <div v-if="cargando" class="nom-loading">
          <v-progress-circular indeterminate color="secondary" size="28" /><span>CARGANDO...</span>
        </div>
        <table v-else class="nom-table">
          <thead>
            <tr>
              <th>#</th><th>NOMBRE</th><th>TIPO</th><th>CARGO</th>
              <th>CC</th><th>VALOR/HR</th><th>ESTADO</th><th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!filtrados.length">
              <td colspan="8" class="nom-empty">SIN EMPLEADOS</td>
            </tr>
            <template v-for="([cc, grupo]) in empleadosPorCC" :key="cc">
              <tr class="nom-group-header">
                <td colspan="8">
                  <v-icon size="13" style="margin-right:5px;opacity:.6">mdi-map-marker-outline</v-icon>
                  {{ cc }}
                  <span class="nom-group-count">{{ grupo.length }}</span>
                </td>
              </tr>
              <tr v-for="e in grupo" :key="e.id" class="nom-row" @click="editar(e)">
                <td class="nom-id">{{ e.id }}</td>
                <td>
                  <div class="nom-nombre">{{ getNombreDisplay(e) }}</div>
                  <div class="nom-email">{{ e.email }}</div>
                </td>
                <td>
                  <span class="nom-badge" :class="e.tipo_empleado === 'W2' ? 'badge-w2' : 'badge-1099'">
                    {{ e.tipo_empleado }}
                  </span>
                </td>
                <td class="nom-cargo">{{ e.cargo_nombre || '—' }}</td>
                <td class="nom-cc">{{ e.ccosto_nombre || e.ccosto || '—' }}</td>
                <td class="nom-rate">
                  <span v-if="e.tipo_pago==='DIA_LABORADO'">${{ fmtNum(e.valor_dia) }}/día</span>
                  <span v-else-if="e.tipo_pago==='FIJO_MAS_HORAS'">${{ fmtNum(e.monto_fijo_semanal) }}/sem + ${{ fmtNum(e.valor_hora) }}/h</span>
                  <span v-else-if="e.tipo_pago==='FIJO_SEMANAL' || !e.es_por_horas">${{ fmtNum(e.monto_fijo_semanal) }}/sem</span>
                  <span v-else>${{ fmtNum(e.valor_hora) }}/hr</span>
                </td>
                <td>
                  <span class="nom-estado" :class="e.estado === 'ACTIVO' ? 'estado-activo' : 'estado-inactivo'">
                    {{ e.estado }}
                  </span>
                </td>
                <td @click.stop>
                  <v-btn icon="mdi-pencil-outline" size="x-small" variant="text" color="secondary" @click="editar(e)" />
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

    </div>

    <!-- DRAWER FORMULARIO -->
    <v-dialog v-model="drawer" max-width="900" scrollable class="drw-dialog">
      <div class="drw-wrap">
        <div class="drw-header">
          <span class="drw-title">{{ editando?.id ? 'EDITAR EMPLEADO' : 'NUEVO EMPLEADO' }}</span>
          <v-btn icon="mdi-close" size="small" variant="text" @click="drawer=false" />
        </div>

        <div class="drw-body">
          <!-- Sidebar vertical -->
          <div class="drw-nav">
            <div class="drw-nav-foto">
              <div class="drw-foto-wrap">
                <img v-if="fotoPreview" :src="fotoPreview" class="drw-foto" />
                <div v-else class="drw-foto-empty"><v-icon size="28" color="rgba(255,255,255,0.2)">mdi-account-circle</v-icon></div>
                <v-btn size="x-small" variant="flat" color="secondary" class="drw-foto-btn" @click="$refs.fotoInput.click()">
                  <v-icon size="11">mdi-camera</v-icon>
                </v-btn>
                <input ref="fotoInput" type="file" accept="image/*" hidden @change="onFoto" />
              </div>
            </div>
            <button v-for="t in navTabs" :key="t.value"
                    class="drw-nav-btn" :class="{active: tabActual===t.value}"
                    @click="tabActual=t.value">
              <v-icon size="13">{{ t.icon }}</v-icon>
              {{ t.label }}
            </button>
          </div>

          <!-- Contenido -->
          <div class="drw-content">
            <div v-show="tabActual==='personal'" class="drw-section">
              <div class="drw-section-title">INFORMACIÓN PERSONAL</div>
              <div class="drw-grid-2">
                <div class="drw-field"><label>NOMBRE *</label><input v-model="form.nombre" @input="form.nombre=form.nombre.toUpperCase()" class="drw-input" /></div>
                <div class="drw-field"><label>APELLIDO *</label><input v-model="form.apellido" @input="form.apellido=form.apellido.toUpperCase()" class="drw-input" /></div>
                <div class="drw-field"><label>FECHA NACIMIENTO</label><CampoFecha v-model="form.fecha_nacimiento" class="drw-input" /></div>
                <div class="drw-field"><label>EMAIL</label><input v-model="form.email" @input="form.email=form.email.toUpperCase()" type="email" class="drw-input" /></div>
                <div class="drw-field"><label>TELÉFONO</label><input v-model="form.telefono" @input="form.telefono=form.telefono.toUpperCase()" class="drw-input" /></div>
                <div class="drw-field"><label>SSN</label><input v-model="form.ssn" @input="form.ssn=form.ssn.toUpperCase()" class="drw-input" placeholder="XXX-XX-XXXX" /></div>
              </div>
            </div>

            <div v-show="tabActual==='direccion'" class="drw-section">
              <div class="drw-section-title">DIRECCIÓN</div>
              <div class="drw-grid-2">
                <div class="drw-field drw-span-2"><label>DIRECCIÓN</label><input v-model="form.direccion" @input="form.direccion=form.direccion.toUpperCase()" class="drw-input" /></div>
                <div class="drw-field"><label>ESTADO *</label>
                  <v-select v-model="form.estado_residencia" :items="usaStates" item-title="name" item-value="code" @update:model-value="form.ciudad=''" clearable density="compact" variant="outlined"></v-select>
                </div>
                <div class="drw-field"><label>CIUDAD</label>
                  <input v-model="form.ciudad" @input="form.ciudad=form.ciudad.toUpperCase()" class="drw-input" :disabled="!form.estado_residencia" placeholder="ESCRIBE LA CIUDAD" />
                </div>
                <div class="drw-field"><label>ZIP CODE</label><input v-model="form.zipcode" @input="form.zipcode=form.zipcode.toUpperCase()" class="drw-input" /></div>
              </div>
            </div>

            <div v-show="tabActual==='laboral'" class="drw-section">
              <div class="drw-section-title">INFORMACIÓN LABORAL</div>
              <div class="drw-grid-2">
                <div class="drw-field"><label>TIPO EMPLEADO *</label>
                  <v-select v-model="form.tipo_empleado" :items="[{title:'W2 — EMPLEADO',value:'W2'},{title:'1099 — CONTRATISTA',value:'1099'}]" density="compact" variant="outlined"></v-select>
                </div>
                <div class="drw-field"><label>TIPO CONTRATO</label>
                  <v-select v-model="form.tipo_contrato" :items="[{title:'FULL TIME',value:'FULL_TIME'},{title:'PART TIME',value:'PART_TIME'},{title:'TEMPORAL',value:'TEMPORAL'},{title:'SEASONAL',value:'SEASONAL'}]" density="compact" variant="outlined"></v-select>
                </div>
                <div class="drw-field" v-if="form.tipo_empleado==='1099'">
                  <label>EMPRESA CONTRATISTA</label>
                  <input v-model="form.empresa_contratista" @input="form.empresa_contratista=form.empresa_contratista.toUpperCase()" class="drw-input" />
                </div>
                <div class="drw-field"><label>CARGO</label>
                  <v-select v-model="form.cargo_id" :items="cargos" item-title="nombre" item-value="id" clearable density="compact" variant="outlined"></v-select>
                </div>
                <div class="drw-field"><label>CENTRO DE COSTO</label>
                  <v-select v-model="form.ccosto" :items="ccostos" item-title="nombre" item-value="codigo" clearable density="compact" variant="outlined"></v-select>
                </div>
                <div class="drw-field"><label>FECHA INGRESO *</label><CampoFecha v-model="form.fecha_ingreso" class="drw-input" /></div>
                <div class="drw-field"><label>ESTADO</label>
                  <v-select v-model="form.estado" :items="[{title:'ACTIVO',value:'ACTIVO'},{title:'INACTIVO',value:'INACTIVO'},{title:'LICENCIA',value:'LICENCIA'}]" density="compact" variant="outlined"></v-select>
                </div>
                <div class="drw-field" v-if="form.estado==='INACTIVO'"><label>FECHA RETIRO</label><CampoFecha v-model="form.fecha_retiro" class="drw-input" /></div>
                <div class="drw-field drw-span-2" v-if="form.estado==='INACTIVO'"><label>MOTIVO RETIRO</label><input v-model="form.motivo_retiro" @input="form.motivo_retiro=form.motivo_retiro.toUpperCase()" class="drw-input" /></div>
                <div class="drw-field"><label># PERMISO DE TRABAJO</label><input v-model="form.permiso_trabajo" @input="form.permiso_trabajo=form.permiso_trabajo.toUpperCase()" class="drw-input" /></div>
                <div class="drw-field"><label>VENCIMIENTO PERMISO</label><CampoFecha v-model="form.fecha_vencimiento_permiso" class="drw-input" /></div>
              </div>
            </div>

            <div v-show="tabActual==='compensacion'" class="drw-section">
              <div class="drw-section-title">COMPENSACIÓN</div>
              <div class="drw-grid-2">
                <div class="drw-field"><label>TIPO DE PAGO</label>
                  <v-select v-model="form.tipo_pago"
                    :items="[{title:'POR HORA',value:'HORAS'},{title:'MONTO FIJO SEMANAL',value:'FIJO_SEMANAL'},{title:'FIJO + HORAS ADICIONALES',value:'FIJO_MAS_HORAS'},{title:'POR DÍA LABORADO',value:'DIA_LABORADO'}]"
                    density="compact" variant="outlined"></v-select>
                </div>
                <div class="drw-field" v-if="form.tipo_pago==='HORAS'">
                  <label>VALOR POR HORA ($)</label>
                  <input v-model="form.valor_hora" type="number" step="0.01" min="0" class="drw-input" />
                </div>
                <div class="drw-field" v-else-if="form.tipo_pago==='FIJO_SEMANAL'">
                  <label>MONTO FIJO SEMANAL ($)</label>
                  <input v-model="form.monto_fijo_semanal" type="number" step="0.01" min="0" class="drw-input" />
                </div>
                <div class="drw-field" v-else-if="form.tipo_pago==='FIJO_MAS_HORAS'">
                  <label>SALARIO FIJO SEMANAL ($)</label>
                  <input v-model="form.monto_fijo_semanal" type="number" step="0.01" min="0" class="drw-input" />
                </div>
                <div class="drw-field" v-else-if="form.tipo_pago==='DIA_LABORADO'">
                  <label>VALOR POR DÍA ($)</label>
                  <input v-model="form.valor_dia" type="number" step="0.01" min="0" class="drw-input" />
                </div>
                <div class="drw-field"><label>FRECUENCIA DE PAGO</label>
                  <v-select v-model="form.frecuencia_pago" :items="[{title:'SEMANAL',value:'WEEKLY'},{title:'QUINCENAL',value:'BIWEEKLY'}]" density="compact" variant="outlined"></v-select>
                </div>
              </div>
              <div v-if="form.tipo_pago==='FIJO_MAS_HORAS'" class="drw-grid-2" style="margin-top:8px">
                <div class="drw-field">
                  <label>VALOR POR HORA ADICIONAL ($)</label>
                  <input v-model="form.valor_hora" type="number" step="0.01" min="0" class="drw-input" />
                </div>
              </div>
              <div v-if="form.tipo_pago==='FIJO_MAS_HORAS'" class="drw-info-box">
                <v-icon size="13" color="secondary">mdi-information-outline</v-icon>
                EL SISTEMA PAGARÁ EL SALARIO FIJO SEMANAL MÁS LAS HORAS REGISTRADAS EN EL HORARIO MULTIPLICADAS POR LA TARIFA ADICIONAL. SI SUPERA 40H SE APLICA OVERTIME (×1.5) SOBRE LAS HORAS EXTRA.
              </div>
              <div v-if="form.tipo_pago==='DIA_LABORADO'" class="drw-info-box">
                <v-icon size="13" color="warning">mdi-information-outline</v-icon>
                EL SISTEMA CONTARÁ LOS DÍAS DISTINTOS QUE APAREZCAN EN EL HORARIO SEMANAL Y MULTIPLICARÁ POR EL VALOR POR DÍA.
              </div>
            </div>

            <div v-show="tabActual==='w4'" class="drw-section">
              <template v-if="form.tipo_empleado==='W2'">
                <div class="drw-section-title">INFORMACIÓN W-4 (RETENCIÓN FEDERAL)</div>
                <div class="drw-w4-note">
                  <v-icon size="14" color="warning">mdi-information-outline</v-icon>
                  FLORIDA NO TIENE IMPUESTO ESTATAL. LOS DATOS SOLICITADOS SON DEL FORMULARIO W-4 FEDERAL 2024.
                </div>
                <div class="drw-grid-2">
                  <div class="drw-field"><label>FILING STATUS</label>
                    <v-select v-model="form.w4_filing_status" :items="[{title:'SINGLE / MARRIED FILING SEP.',value:'SINGLE'},{title:'MARRIED FILING JOINTLY',value:'MARRIED_JOINTLY'},{title:'HEAD OF HOUSEHOLD',value:'HEAD_OF_HOUSEHOLD'}]" density="compact" variant="outlined"></v-select>
                  </div>
                  <div class="drw-field">
                    <label>EXENTO DE RETENCIÓN</label>
                    <div class="drw-check-row"><input type="checkbox" v-model="form.w4_exempt" class="drw-check" /><span style="font-size:12px;color:rgba(255,255,255,0.6)">MARCAR SI EL EMPLEADO ES EXEMPT</span></div>
                  </div>
                  <div class="drw-field"><label>CRÉDITO POR DEPENDIENTES ($)</label><input v-model="form.w4_claim_dependents" type="number" step="1" min="0" class="drw-input" placeholder="EJ: 2000 POR HIJO" /></div>
                  <div class="drw-field"><label>RETENCIÓN EXTRA POR PERÍODO ($)</label><input v-model="form.w4_extra_withholding" type="number" step="0.01" min="0" class="drw-input" /></div>
                  <div class="drw-field" style="grid-column:1/-1">
                    <label>MÚLTIPLES EMPLEOS — W-4 STEP 2</label>
                    <div class="drw-check-row"><input type="checkbox" v-model="form.w4_multiple_jobs" class="drw-check" /><span style="font-size:12px;color:rgba(255,255,255,0.6)">EL EMPLEADO TIENE OTRO TRABAJO O EL CÓNYUGE TRABAJA (REDUCE LA DEDUCCIÓN ESTÁNDAR A LA MITAD)</span></div>
                  </div>
                  <div class="drw-field"><label>OTROS INGRESOS ANUALES — W-4 STEP 4a ($)</label><input v-model="form.w4_other_income" type="number" step="1" min="0" class="drw-input" placeholder="EJ: 3120" /></div>
                  <div class="drw-field"><label>DEDUCCIONES ADICIONALES ANUALES — W-4 STEP 4b ($)</label><input v-model="form.w4_deductions" type="number" step="1" min="0" class="drw-input" placeholder="EJ: 1100" /></div>
                </div>
              </template>
              <div v-else style="text-align:center;padding:32px;color:rgba(255,255,255,0.4);font-size:13px">
                W-4 SOLO APLICA A EMPLEADOS W2
              </div>
            </div>

            <div v-show="tabActual==='wc'" class="drw-section">
              <div class="drw-section-title">WORKERS' COMPENSATION</div>
              <div class="drw-check-row" style="margin-bottom:12px">
                <input type="checkbox" v-model="form.excluir_wc" class="drw-check" id="chk-excluir-wc" />
                <label for="chk-excluir-wc" style="font-size:12px;font-weight:600;cursor:pointer">
                  EXCLUIR DE WORKERS' COMP (no liquidar WC a este empleado)
                </label>
              </div>
              <div class="drw-grid-2" :style="form.excluir_wc ? 'opacity:0.35;pointer-events:none' : ''">
                <div class="drw-field"><label>CÓDIGO CLASIFICACIÓN WC</label>
                  <input v-model="form.wc_code" @input="form.wc_code=form.wc_code.toUpperCase()" class="drw-input" placeholder="EJ: 9082 (RESTAURANT)" />
                </div>
                <div class="drw-field"><label>TASA WC (%)</label>
                  <input v-model="form.wc_rate" type="number" step="0.0001" min="0" class="drw-input" placeholder="EJ: 0.0525" />
                </div>
              </div>
            </div>

            <div v-show="tabActual==='asistencia'" class="drw-section">
              <div class="drw-section-title">MARCAJE DE ASISTENCIA (NFC)</div>
              <template v-if="!editando?.id">
                <div class="drw-info-box">
                  <v-icon size="13" color="warning">mdi-information-outline</v-icon>
                  Guarda el empleado primero para poder generar su PIN de enrolamiento.
                </div>
              </template>
              <template v-else>
                <div class="drw-codigo-box">
                  <span class="drw-codigo-label">CÓDIGO DE EMPLEADO</span>
                  <span class="drw-codigo-valor">{{ editando.id }}</span>
                </div>
                <p style="font-size:12px;color:rgba(255,255,255,0.55);margin:0 0 4px">
                  Para vincular su celular, el empleado necesita este código y un PIN. El PIN se usa una sola
                  vez para vincular, y también se pide si un marcaje resulta sospechoso. No es una contraseña diaria.
                </p>
                <button class="drw-pin-btn" :disabled="generandoPin" @click="generarPin">
                  <v-progress-circular v-if="generandoPin" indeterminate size="14" width="2" color="white" />
                  <v-icon v-else size="14">mdi-key-variant</v-icon>
                  GENERAR NUEVO PIN
                </button>
                <div v-if="pinGenerado" class="drw-pin-resultado">
                  <div class="drw-pin-label">ENTRÉGALE AL EMPLEADO ESTOS DOS DATOS AHORA — EL PIN NO SE PUEDE VOLVER A VER</div>
                  <div class="drw-pin-par">
                    <div><span class="drw-pin-sublabel">CÓDIGO</span><span class="drw-pin-valor">{{ editando.id }}</span></div>
                    <div><span class="drw-pin-sublabel">PIN</span><span class="drw-pin-valor">{{ pinGenerado }}</span></div>
                  </div>
                </div>

                <div class="drw-section-title" style="margin-top:16px">CELULARES VINCULADOS</div>
                <div v-if="cargandoDispositivos" style="font-size:12px;color:rgba(255,255,255,0.4)">Cargando...</div>
                <div v-else-if="!dispositivos.length" style="font-size:12px;color:rgba(255,255,255,0.4)">
                  Todavía no ha vinculado ningún celular.
                </div>
                <div v-else class="drw-dispositivo" v-for="d in dispositivos" :key="d.id">
                  <div>
                    <div style="font-weight:600;font-size:12px">{{ d.user_agent ? resumirUA(d.user_agent) : 'Dispositivo' }}</div>
                    <div style="font-size:11px;color:rgba(255,255,255,0.4)">
                      Vinculado {{ formatFecha(d.enrolado_en) }}
                      <span v-if="d.ultimo_uso"> · Último uso {{ formatFecha(d.ultimo_uso) }}</span>
                      <span v-if="!d.activo" style="color:var(--error)"> · REVOCADO</span>
                    </div>
                  </div>
                  <v-btn v-if="d.activo" size="x-small" variant="text" color="error" @click="revocarDispositivo(d)">REVOCAR</v-btn>
                </div>
              </template>
            </div>

            <div v-show="tabActual==='notas'" class="drw-section">
              <div class="drw-section-title">NOTAS</div>
              <textarea v-model="form.notas" @input="form.notas=form.notas.toUpperCase()" class="drw-textarea" rows="12" placeholder="OBSERVACIONES INTERNAS..."></textarea>
            </div>

            <div v-if="formErr" class="drw-error">{{ formErr }}</div>
          </div>
        </div>

        <div class="drw-footer">
          <v-btn variant="text" color="#94a3b8" @click="drawer=false">CANCELAR</v-btn>
          <v-btn color="secondary" variant="flat" :loading="guardando" @click="guardar">
            <v-icon size="15" class="mr-1">mdi-content-save-outline</v-icon>
            {{ editando?.id ? 'ACTUALIZAR' : 'REGISTRAR' }}
          </v-btn>
        </div>
      </div>
    </v-dialog>

    <!-- Snackbar -->
    <v-snackbar v-model="snack" color="success" timeout="3000" location="bottom right">
      <v-icon class="mr-2">mdi-check-circle</v-icon> {{ snackMsg }}
    </v-snackbar>

  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import MainLayout from '../../components/layouts/MainLayout.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import api from '../../services/api'
import { useAuthStore } from '../../stores/auth'
import { formatFecha } from '../../utils/formatters'

const authStore = useAuthStore()
const empresa   = computed(() => authStore.empresa || authStore.user?.empresa || localStorage.getItem('empresaActual') || '')

// Base de datos de ciudades por estado USA
const usaStates = [
  { code: 'FL', name: 'FLORIDA' },
  { code: 'AL', name: 'ALABAMA' },
  { code: 'AK', name: 'ALASKA' },
  { code: 'AZ', name: 'ARIZONA' },
  { code: 'AR', name: 'ARKANSAS' },
  { code: 'CA', name: 'CALIFORNIA' },
  { code: 'CO', name: 'COLORADO' },
  { code: 'CT', name: 'CONNECTICUT' },
  { code: 'DE', name: 'DELAWARE' },
  { code: 'GA', name: 'GEORGIA' },
  { code: 'HI', name: 'HAWAII' },
  { code: 'ID', name: 'IDAHO' },
  { code: 'IL', name: 'ILLINOIS' },
  { code: 'IN', name: 'INDIANA' },
  { code: 'IA', name: 'IOWA' },
  { code: 'KS', name: 'KANSAS' },
  { code: 'KY', name: 'KENTUCKY' },
  { code: 'LA', name: 'LOUISIANA' },
  { code: 'ME', name: 'MAINE' },
  { code: 'MD', name: 'MARYLAND' },
  { code: 'MA', name: 'MASSACHUSETTS' },
  { code: 'MI', name: 'MICHIGAN' },
  { code: 'MN', name: 'MINNESOTA' },
  { code: 'MS', name: 'MISSISSIPPI' },
  { code: 'MO', name: 'MISSOURI' },
  { code: 'MT', name: 'MONTANA' },
  { code: 'NE', name: 'NEBRASKA' },
  { code: 'NV', name: 'NEVADA' },
  { code: 'NH', name: 'NEW HAMPSHIRE' },
  { code: 'NJ', name: 'NEW JERSEY' },
  { code: 'NM', name: 'NEW MEXICO' },
  { code: 'NY', name: 'NEW YORK' },
  { code: 'NC', name: 'NORTH CAROLINA' },
  { code: 'ND', name: 'NORTH DAKOTA' },
  { code: 'OH', name: 'OHIO' },
  { code: 'OK', name: 'OKLAHOMA' },
  { code: 'OR', name: 'OREGON' },
  { code: 'PA', name: 'PENNSYLVANIA' },
  { code: 'RI', name: 'RHODE ISLAND' },
  { code: 'SC', name: 'SOUTH CAROLINA' },
  { code: 'SD', name: 'SOUTH DAKOTA' },
  { code: 'TN', name: 'TENNESSEE' },
  { code: 'TX', name: 'TEXAS' },
  { code: 'UT', name: 'UTAH' },
  { code: 'VT', name: 'VERMONT' },
  { code: 'VA', name: 'VIRGINIA' },
  { code: 'WA', name: 'WASHINGTON' },
  { code: 'WV', name: 'WEST VIRGINIA' },
  { code: 'WI', name: 'WISCONSIN' },
  { code: 'WY', name: 'WYOMING' }
]

const empleados   = ref([])
const cargos      = ref([])
const ccostos     = ref([])
const cargando    = ref(false)
const filtroEstado = ref('ACTIVO')
const drawer      = ref(false)
const guardando   = ref(false)
const formErr     = ref('')
const snack       = ref(false)
const snackMsg    = ref('')
const editando    = ref(null)
const fotoPreview = ref(null)
const fotoBase64  = ref(null)
const fotoNombre  = ref(null)
const tabActual   = ref('personal')
const pinGenerado = ref('')
const generandoPin = ref(false)
const dispositivos = ref([])
const cargandoDispositivos = ref(false)

const filtrados = computed(() => {
  if (filtroEstado.value === 'TODOS') return empleados.value
  return empleados.value.filter(e => e.estado === filtroEstado.value)
})

const empleadosPorCC = computed(() => {
  const grupos = {}
  for (const e of filtrados.value) {
    const key = e.ccosto_nombre || e.ccosto || 'Sin CC'
    if (!grupos[key]) grupos[key] = []
    grupos[key].push(e)
  }
  return Object.entries(grupos).sort(([a], [b]) => a.localeCompare(b))
})

// Nombre display: muestra empresa para 1099, solo nombre para W2
function getNombreDisplay(emp) {
  if (emp.tipo_empleado === '1099' && emp.empresa_contratista) {
    return `${emp.apellido}, ${emp.nombre} - ${emp.empresa_contratista}`
  }
  return `${emp.apellido}, ${emp.nombre}`
}

const navTabs = [
  { value: 'personal',     label: 'PERSONAL',     icon: 'mdi-account-outline' },
  { value: 'direccion',    label: 'DIRECCIÓN',    icon: 'mdi-map-marker-outline' },
  { value: 'laboral',      label: 'LABORAL',      icon: 'mdi-briefcase-outline' },
  { value: 'compensacion', label: 'COMPENSACIÓN', icon: 'mdi-currency-usd' },
  { value: 'w4',           label: 'W-4',          icon: 'mdi-file-document-outline' },
  { value: 'wc',           label: 'WORKERS COMP', icon: 'mdi-shield-outline' },
  { value: 'asistencia',   label: 'ASISTENCIA',   icon: 'mdi-nfc-variant' },
  { value: 'notas',        label: 'NOTAS',        icon: 'mdi-note-text-outline' },
]

const formDefault = () => ({
  nombre:'', apellido:'', fecha_nacimiento:'', email:'', telefono:'',
  direccion:'', ciudad:'', estado_residencia:'FL', zipcode:'',
  cargo_id:'', ccosto:'', fecha_ingreso:'', fecha_retiro:'', motivo_retiro:'',
  estado:'ACTIVO', tipo_empleado:'W2', tipo_contrato:'FULL_TIME', empresa_contratista:'',
  tipo_pago:'HORAS', es_por_horas:true, valor_hora:'', monto_fijo_semanal:'', valor_dia:'',
  frecuencia_pago:'WEEKLY',
  ssn:'', permiso_trabajo:'', fecha_vencimiento_permiso:'',
  w4_filing_status:'SINGLE', w4_claim_dependents:0,
  w4_extra_withholding:0, w4_exempt:false,
  w4_multiple_jobs:false, w4_other_income:0, w4_deductions:0,
  wc_rate:'', wc_code:'', excluir_wc:false, notas:''
})
const form = ref(formDefault())

async function cargar() {
  cargando.value = true
  try {
    const [empR, carR, ccR] = await Promise.all([
      api.get('/nomina/empleados', { params: { empresa: empresa.value, estado: 'TODOS' } }),
      api.get('/nomina/cargos',    { params: { empresa: empresa.value } }),
      api.get('/ccostos',          { params: { empresa: empresa.value } }),
    ])
    empleados.value = empR.data?.data || []
    cargos.value    = carR.data?.data || []
    ccostos.value   = ccR.data?.data  || ccR.data || []
  } catch(e) { console.error(e) }
  finally { cargando.value = false }
}

function nuevo() {
  editando.value  = {}
  form.value      = formDefault()
  fotoPreview.value = null
  fotoBase64.value  = null
  formErr.value   = ''
  tabActual.value = 'personal'
  pinGenerado.value = ''
  dispositivos.value = []
  drawer.value    = true
}

function editar(e) {
  editando.value = e
  form.value = {
    nombre: e.nombre, apellido: e.apellido,
    fecha_nacimiento: e.fecha_nacimiento?.split('T')[0] || '',
    email: e.email||'', telefono: e.telefono||'',
    direccion: e.direccion||'', ciudad: e.ciudad||'',
    estado_residencia: e.estado_residencia||'FL', zipcode: e.zipcode||'',
    cargo_id: e.cargo_id||'', ccosto: e.ccosto||'',
    fecha_ingreso: e.fecha_ingreso?.split('T')[0]||'',
    fecha_retiro: e.fecha_retiro?.split('T')[0]||'',
    motivo_retiro: e.motivo_retiro||'',
    estado: e.estado||'ACTIVO',
    tipo_empleado: e.tipo_empleado||'W2', tipo_contrato: e.tipo_contrato||'FULL_TIME',
    empresa_contratista: e.empresa_contratista||'',
    tipo_pago: e.tipo_pago || (e.es_por_horas !== false ? 'HORAS' : 'FIJO_SEMANAL'),
    es_por_horas: e.es_por_horas !== false,
    valor_hora: e.valor_hora||'', monto_fijo_semanal: e.monto_fijo_semanal||'',
    valor_dia: e.valor_dia||'', frecuencia_pago: e.frecuencia_pago||'WEEKLY',
    ssn: e.ssn||'', permiso_trabajo: e.permiso_trabajo||'', fecha_vencimiento_permiso: e.fecha_vencimiento_permiso?.split('T')[0]||'',
    w4_filing_status: e.w4_filing_status||'SINGLE',
    w4_claim_dependents: e.w4_claim_dependents||0,
    w4_extra_withholding: e.w4_extra_withholding||0,
    w4_exempt: e.w4_exempt||false,
    w4_multiple_jobs: e.w4_multiple_jobs||false,
    w4_other_income: e.w4_other_income||0,
    w4_deductions: e.w4_deductions||0,
    wc_rate: e.wc_rate||'', wc_code: e.wc_code||'', excluir_wc: e.excluir_wc||false, notas: e.notas||''
  }
  fotoPreview.value = null
  fotoBase64.value  = null
  formErr.value     = ''
  tabActual.value   = 'personal'
  pinGenerado.value = ''
  dispositivos.value = []
  // Load photo
  if (e.id) {
    api.get(`/nomina/empleados/${e.id}/foto`, { responseType: 'blob' })
      .then(r => { fotoPreview.value = URL.createObjectURL(r.data) })
      .catch(() => {})
    cargarDispositivos(e.id)
  }
  drawer.value = true
}

async function cargarDispositivos(empleadoId) {
  cargandoDispositivos.value = true
  try {
    const r = await api.get(`/nomina/empleados/${empleadoId}/dispositivos`)
    dispositivos.value = r.data?.data || []
  } catch (e) { console.error(e) }
  finally { cargandoDispositivos.value = false }
}

async function generarPin() {
  if (!editando.value?.id) return
  generandoPin.value = true
  pinGenerado.value = ''
  try {
    const r = await api.post(`/nomina/empleados/${editando.value.id}/pin`)
    pinGenerado.value = r.data.data.pin
  } catch (e) {
    console.error(e)
  } finally { generandoPin.value = false }
}

async function revocarDispositivo(d) {
  if (!confirm('¿Revocar este celular? El empleado tendrá que volver a vincularlo con un PIN nuevo.')) return
  await api.delete(`/nomina/empleados/${editando.value.id}/dispositivos/${d.id}`)
  cargarDispositivos(editando.value.id)
}

function resumirUA(ua) {
  if (/iPhone/.test(ua)) return 'iPhone · Safari'
  if (/Android/.test(ua)) return 'Android · Chrome'
  return ua.slice(0, 40)
}

function onFoto(e) {
  const file = e.target.files?.[0]
  if (!file) return
  fotoNombre.value = file.name
  const reader = new FileReader()
  reader.onload = ev => {
    fotoPreview.value = ev.target.result
    fotoBase64.value  = ev.target.result.split(',')[1]
  }
  reader.readAsDataURL(file)
}

async function guardar() {
  formErr.value = ''
  if (!form.value.nombre || !form.value.apellido || !form.value.fecha_ingreso) {
    formErr.value = 'NOMBRE, APELLIDO Y FECHA DE INGRESO SON REQUERIDOS'
    return
  }
  guardando.value = true
  try {
    const payload = {
      ...form.value,
      empresa: empresa.value,
      es_por_horas: form.value.tipo_pago === 'HORAS'
    }
    if (editando.value?.id) {
      await api.put(`/nomina/empleados/${editando.value.id}`, payload)
    } else {
      const r = await api.post('/nomina/empleados', payload)
      editando.value = { id: r.data.data?.id }
    }
    // Save photo if changed
    if (fotoBase64.value && editando.value?.id) {
      await api.post(`/nomina/empleados/${editando.value.id}/foto`, {
        fotoBase64: fotoBase64.value, fotoNombre: fotoNombre.value
      })
    }
    snackMsg.value = editando.value?.id ? 'EMPLEADO ACTUALIZADO' : 'EMPLEADO REGISTRADO'
    snack.value    = true
    drawer.value   = false
    cargar()
  } catch(e) {
    formErr.value = e?.response?.data?.error || e.message
  } finally { guardando.value = false }
}

function fmtNum(v) {
  return v ? parseFloat(v).toFixed(2) : '—'
}

onMounted(cargar)
</script>

<style scoped>
.nom-wrap { display: flex; flex-direction: column; gap: 16px; }

.nom-card {
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface),0.07);
  border-radius: 14px; overflow: hidden;
}
.nom-loading { display: flex; align-items: center; gap: 10px; padding: 24px; font-size: 13px; color: rgba(var(--v-theme-on-surface),0.5); }

.nom-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.nom-table thead { background: rgba(var(--v-theme-on-surface),0.04); }
.nom-table th {
  padding: 10px 14px; text-align: left;
  font-size: 10px; font-weight: 600; letter-spacing: 0.8px;
  color: rgba(var(--v-theme-on-surface),0.4); text-transform: uppercase;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface),0.08);
}
.nom-row { cursor: pointer; transition: background 0.12s; }
.nom-row:hover td { background: color-mix(in srgb, var(--indigo) 5%, transparent) !important; }
.nom-row td { padding: 12px 14px; border-bottom: 1px solid rgba(var(--v-theme-on-surface),0.05); }
.nom-row:last-child td { border-bottom: none; }
.nom-id    { font-weight: 600; color: rgba(var(--v-theme-on-surface),0.4); font-size: 12px; }
.nom-nombre { font-weight: 600; }
.nom-email  { font-size: 11px; color: rgba(var(--v-theme-on-surface),0.4); margin-top: 2px; }
.nom-cargo  { font-size: 12px; color: rgba(var(--v-theme-on-surface),0.6); }
.nom-cc     { font-size: 12px; color: rgba(var(--v-theme-on-surface),0.6); }
.nom-rate   { font-weight: 600; color: var(--success); font-size: 13px; }
.nom-empty  { padding: 32px; text-align: center; color: rgba(var(--v-theme-on-surface),0.3); }
.nom-group-header td { padding: 7px 14px; background: color-mix(in srgb, var(--indigo) 7%, transparent); color: rgba(var(--v-theme-on-surface),0.55); font-size: 10px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; border-bottom: 1px solid rgba(var(--v-theme-on-surface),0.08); border-top: 1px solid rgba(var(--v-theme-on-surface),0.06); }
.nom-group-count { display: inline-flex; align-items: center; justify-content: center; background: color-mix(in srgb, var(--indigo) 18%, transparent); color: var(--indigo); font-size: 9px; font-weight: 600; padding: 1px 6px; border-radius: 10px; margin-left: 7px; vertical-align: middle; }

.nom-badge { font-size: 9px; font-weight: 600; padding: 3px 7px; border-radius: 5px; letter-spacing: 0.5px; }
.badge-w2   { background: color-mix(in srgb, var(--indigo) 15%, transparent); color: var(--indigo); }
.badge-1099 { background: color-mix(in srgb, var(--gold) 15%, transparent); color: var(--gold); }

.nom-estado { font-size: 10px; font-weight: 600; padding: 2px 8px; border-radius: 4px; }
.estado-activo   { background: color-mix(in srgb, var(--success) 12%, transparent); color: var(--success); }
.estado-inactivo { background: color-mix(in srgb, var(--error) 12%, transparent); color: var(--error); }

/* DRAWER */
.drw-wrap { display: flex; flex-direction: column; height: min(82vh, 760px); background: var(--rm-surface, #fff); border-radius: 18px; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,.35); }
:global(.drw-dialog > .v-overlay__scrim) { background: rgba(15,15,15,.35) !important; opacity: 1 !important; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
.drw-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; flex-shrink: 0; position: relative; overflow: hidden;
  background: #141414; color: #fff;
}
.drw-header::before { content: ''; position: absolute; width: 260px; height: 260px; right: -70px; top: -150px; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,184,0,.5), rgba(255,184,0,0) 70%); pointer-events: none; }
.drw-header > * { position: relative; }
.drw-header :deep(.v-btn) { color: #fff; }
.drw-title { font-size: 15px; font-weight: 700; letter-spacing: .04em; display: inline-flex; align-items: center; gap: 10px; }
.drw-title::before { content: ''; width: 4px; height: 18px; border-radius: 3px; background: var(--rm-accent, #FFB800); }
.drw-body  { flex: 1; overflow: hidden; display: flex; }
.drw-footer {
  display: flex; justify-content: flex-end; gap: 10px;
  padding: 12px 20px; border-top: 1px solid color-mix(in srgb, var(--rm-ink, #171717) 9%, transparent);
  background: var(--rm-surface, #fff); flex-shrink: 0;
}

/* Sidebar nav */
.drw-nav {
  width: 128px; flex-shrink: 0;
  background: color-mix(in srgb, var(--rm-accent, #FFB800) 5%, var(--rm-surface-sunken, #F6F7F9));
  border-right: 1px solid color-mix(in srgb, var(--rm-ink, #171717) 8%, transparent);
  display: flex; flex-direction: column;
  padding: 12px 0; gap: 2px; overflow-y: auto;
}
.drw-nav-foto {
  display: flex; flex-direction: column; align-items: center;
  padding: 10px 0 16px; gap: 6px;
  border-bottom: 1px solid color-mix(in srgb, var(--rm-ink, #171717) 8%, transparent);
  margin-bottom: 8px;
}
.drw-nav-btn {
  display: flex; flex-direction: column; align-items: center; gap: 3px;
  padding: 8px 6px; border: none; background: none; cursor: pointer;
  font-size: 9px; font-weight: 600; letter-spacing: 0.4px;
  color: var(--rm-ink-3, #71717A); text-transform: uppercase;
  border-radius: 10px; margin: 0 6px; transition: all 0.15s;
  text-align: center;
}
.drw-nav-btn:hover { background: var(--rm-accent-wash, rgba(255,184,0,.14)); color: var(--rm-ink, #171717); }
.drw-nav-btn.active { background: linear-gradient(180deg, #FFCB3D, #FFB800 65%, #F2AE00); color: #171717; font-weight: 700; box-shadow: 0 8px 16px -10px rgba(255,184,0,.9); }

/* Content area */
.drw-content { flex: 1; overflow-y: auto; padding: 16px 18px; }

/* Foto */
.drw-foto-wrap {
  width: 68px; height: 68px; border-radius: 50%;
  border: 2px solid var(--rm-accent, #FFB800); position: relative; overflow: hidden;
  background: var(--rm-accent-wash, rgba(255,184,0,.14));
  display: flex; align-items: center; justify-content: center;
}
.drw-foto { width: 100%; height: 100%; object-fit: cover; }
.drw-foto-empty { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; }
.drw-foto-btn { position: absolute; bottom: 1px; right: 1px; width: 22px !important; height: 22px !important; min-width: 0 !important; border-radius: 50% !important; }

/* Form sections */
.drw-section { display: flex; flex-direction: column; gap: 10px; }
.drw-section-title {
  font-size: 10px; font-weight: 600; letter-spacing: 1px;
  color: var(--rm-accent-strong, #C88A00); text-transform: uppercase;
  padding-bottom: 6px; border-bottom: 1px solid color-mix(in srgb, var(--rm-ink, #171717) 8%, transparent);
}
.drw-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.drw-span-2 { grid-column: span 2; }

.drw-field { display: flex; flex-direction: column; gap: 4px; }
.drw-field label { font-size: 10px; font-weight: 600; color: var(--rm-ink-2, #3F3F46); text-transform: uppercase; letter-spacing: 0.4px; }

.drw-input {
  height: 38px; padding: 0 12px; border-radius: 11px;
  border: 1.5px solid color-mix(in srgb, var(--rm-ink, #171717) 14%, transparent);
  background: var(--rm-surface, #fff);
  color: var(--rm-ink, #171717); font-size: 12.5px;
  outline: none; transition: border-color .15s, box-shadow .15s;
}
.drw-input::placeholder { color: var(--rm-ink-4, #A1A1AA); }
.drw-input:focus { border-color: var(--rm-accent, #FFB800); box-shadow: 0 0 0 4px var(--rm-accent-wash, rgba(255,184,0,.14)); }
.drw-input:disabled { background: var(--rm-surface-sunken, #F6F7F9); opacity: .7; }

:deep(.drw-field .v-select) { font-size: 12px !important; }
:deep(.drw-field .v-select .v-field__input) { font-size: 12px !important; padding: 0 10px !important; min-height: 34px !important; }
:deep(.drw-field .v-select .v-field__control) { min-height: 38px !important; border-radius: 11px !important; }
:deep(.drw-field .v-select .v-field__outline__start), :deep(.drw-field .v-select .v-field__outline__end), :deep(.drw-field .v-select .v-field__outline__notch::before), :deep(.drw-field .v-select .v-field__outline__notch::after) { border-width: 1.5px !important; border-color: color-mix(in srgb, var(--rm-ink, #171717) 14%, transparent) !important; opacity: 1 !important; }
:deep(.drw-field .v-select .v-field--focused .v-field__outline__start), :deep(.drw-field .v-select .v-field--focused .v-field__outline__end), :deep(.drw-field .v-select .v-field--focused .v-field__outline__notch::before), :deep(.drw-field .v-select .v-field--focused .v-field__outline__notch::after) { border-color: var(--rm-accent, #FFB800) !important; }

.drw-textarea {
  padding: 8px 10px; border-radius: 7px; width: 100%;
  border: 1px solid rgba(var(--v-theme-on-surface),0.15);
  background: rgba(var(--v-theme-on-surface),0.03);
  color: rgb(var(--v-theme-on-surface)); font-size: 12px;
  outline: none; resize: vertical;
}

.drw-check-row { display: flex; align-items: center; gap: 8px; }
.drw-check { width: 16px; height: 16px; cursor: pointer; accent-color: var(--rm-accent, #FFB800); }

.drw-w4-note {
  display: flex; align-items: center; gap: 6px;
  background: color-mix(in srgb, var(--warning) 8%, transparent); border: 1px solid color-mix(in srgb, var(--warning) 20%, transparent);
  border-radius: 8px; padding: 8px 12px; font-size: 11px; color: rgba(var(--v-theme-on-surface),0.7);
}
.drw-info-box {
  display: flex; align-items: flex-start; gap: 6px;
  background: color-mix(in srgb, var(--warning) 6%, transparent); border: 1px solid color-mix(in srgb, var(--warning) 15%, transparent);
  border-radius: 8px; padding: 8px 12px; font-size: 11px; color: rgba(var(--v-theme-on-surface),0.6);
  margin-top: 4px;
}
.drw-error { color: var(--error); font-size: 12px; font-weight: 600; margin-top: 8px; }

.drw-codigo-box {
  display: flex; align-items: baseline; gap: 8px;
  padding: 8px 12px; border-radius: 8px; margin-bottom: 4px;
  background: color-mix(in srgb, var(--indigo) 8%, transparent);
  border: 1px solid color-mix(in srgb, var(--indigo) 20%, transparent);
}
.drw-codigo-label { font-size: 10px; font-weight: 600; letter-spacing: 0.5px; color: rgba(255,255,255,0.5); }
.drw-codigo-valor { font-size: 18px; font-weight: 600; color: var(--indigo); font-family: var(--font-numeric); }

.drw-pin-btn {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  height: 36px; border: none; border-radius: 8px; cursor: pointer;
  background: color-mix(in srgb, var(--indigo) 15%, transparent); color: var(--indigo);
  font-size: 11px; font-weight: 600; letter-spacing: 0.5px;
}
.drw-pin-btn:disabled { opacity: 0.5; cursor: default; }
.drw-pin-resultado {
  margin-top: 10px; padding: 12px; border-radius: 8px; text-align: center;
  background: color-mix(in srgb, var(--success) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--success) 25%, transparent);
}
.drw-pin-label { font-size: 10px; color: rgba(255,255,255,0.55); margin-bottom: 8px; }
.drw-pin-par { display: flex; justify-content: center; gap: 28px; }
.drw-pin-par > div { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.drw-pin-sublabel { font-size: 9px; font-weight: 600; letter-spacing: 0.5px; color: rgba(255,255,255,0.4); }
.drw-pin-valor { font-size: 24px; font-weight: 600; letter-spacing: 3px; color: var(--success); font-family: var(--font-numeric); }

.drw-dispositivo {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.06);
}
.drw-dispositivo:last-child { border-bottom: none; }
</style>
