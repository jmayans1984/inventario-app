<template>
  <MainLayout>
    <div class="nom-wrap lista-std hsm-std">
      <!-- HEADER -->
      <PageHeader
        title="Horario Semanal"
        description="Asignación y edición del horario semanal de empleados por centro de costo"
        :crumbs="['Nómina', 'Procesos', 'Horario Semanal']"
      >
        <template #actions>
          <div v-if="semanaActual" class="hs-semana-info">
            {{ fmtFecha(semanaActual.semana_inicio) }} — {{ fmtFecha(semanaActual.semana_fin) }}
            <span class="estado-badge" :class="`estado-${semanaActual.estado?.toLowerCase()}`">
              {{ semanaActual.estado }}
            </span>
          </div>
          <select v-model="semanaSelId" class="drw-select" @change="cargarDetalle" style="width:210px">
            <option value="">— Seleccionar semana —</option>
            <option v-for="s in semanas" :key="s.id" :value="s.id">
              {{ fmtFecha(s.semana_inicio) }} al {{ fmtFecha(s.semana_fin) }}
            </option>
          </select>
          <v-btn size="small" variant="outlined" color="primary" @click="dlgNuevaSemana=true">
            <v-icon size="14" class="mr-1">mdi-plus</v-icon> Nueva Semana
          </v-btn>
          <v-btn v-if="semanaActual && semanaActual.estado==='BORRADOR'"
                 size="small" color="primary" variant="flat" @click="publicar">
            <v-icon size="14" class="mr-1">mdi-send</v-icon> Publicar
          </v-btn>
          <v-btn v-if="semanaActual" size="small" color="secondary" variant="flat"
                 @click="abrirDialogImprimir">
            <v-icon size="14" class="mr-1">mdi-printer</v-icon> Imprimir
          </v-btn>
          <v-btn v-if="semanaActual" size="small" color="error" variant="outlined"
                 :loading="borrando" @click="borrarSemana">
            <v-icon size="14" class="mr-1">mdi-trash-can</v-icon> Eliminar Semana
          </v-btn>
        </template>
      </PageHeader>

      <!-- AVISO: turnos de empleados retirados/inactivos (antes quedaban escondidos y se pagaban en la liquidación) -->
      <div v-if="semanaActual && turnosRetirados.length" class="hs-aviso-retirados">
        <v-icon size="18" color="error" class="mr-2">mdi-account-alert</v-icon>
        <div class="hs-aviso-txt">
          <b>Hay turnos de empleados retirados o inactivos en esta semana.</b>
          Salen en el reporte impreso y se pagarían en la liquidación de nómina:
          <span v-for="g in retiradosAgrupados" :key="g.id" class="hs-aviso-emp">
            {{ g.apellido }}, {{ g.nombre }} — {{ g.turnos }} turno(s), {{ fmtHoras(g.horas) }}h{{ g.fecha_retiro ? ` (retiro ${fmtFecha(g.fecha_retiro)})` : '' }}
          </span>
        </div>
        <v-btn size="small" color="error" variant="flat" :loading="quitandoRetirados" @click="quitarTurnosRetirados">
          <v-icon size="14" class="mr-1">mdi-trash-can</v-icon> Quitar esos turnos
        </v-btn>
      </div>

      <!-- UN GRID POR CADA CENTRO DE COSTOS -->
      <template v-if="semanaActual && semanaActual.semana_inicio">
        <div v-for="cc in ccostos" :key="cc.codigo" class="ccosto-bloque">
          <!-- Título del centro -->
          <div class="ccosto-titulo-bar">
            <div class="ccosto-dot"></div>
            <span class="ccosto-nombre">{{ cc.nombre }}</span>
            <span class="ccosto-codigo">{{ cc.codigo }}</span>
            <div class="ccosto-resumen">
              <span>{{ empleadosParaCcosto(cc.codigo).length }} empleados</span>
              <span>·</span>
              <span>{{ totalHorasCcosto(cc.codigo) }}h esta semana</span>
            </div>
            <div style="margin-left:auto;display:flex;gap:6px;flex-wrap:wrap">
              <v-btn v-if="horarioConfigs.length" size="x-small" variant="outlined" color="secondary" @click="abrirDialogPlantillaParaCC(cc)">
                <v-icon size="12" class="mr-1">mdi-file-document</v-icon> Plantilla
              </v-btn>
              <v-btn v-if="semanaActual && semanaActual.estado==='BORRADOR'" size="x-small" variant="outlined" color="secondary" :loading="copiando" @click="copiarSemanaAnteriorPorCC(cc.codigo)">
                <v-icon size="12" class="mr-1">mdi-content-copy</v-icon> Copiar
              </v-btn>
              <v-btn v-if="semanaActual && semanaActual.estado==='BORRADOR'" size="x-small" variant="outlined" color="error" @click="limpiarHorariosPorCC(cc.codigo)">
                <v-icon size="12" class="mr-1">mdi-trash-can</v-icon> Limpiar
              </v-btn>
              <v-btn size="x-small" variant="outlined" color="secondary" @click="abrirAgregarEmp(cc.codigo)">
                <v-icon size="12" class="mr-1">mdi-account-plus</v-icon> Empleado
              </v-btn>
            </div>
          </div>

          <!-- Grid del centro -->
          <div class="nom-card">
            <div v-if="empleadosParaCcosto(cc.codigo).length"
                 class="semana-grid"
                 :style="`grid-template-columns: 230px repeat(${DIAS.length}, 1fr)`">
              <!-- Header días -->
              <div class="sg-header-emp">EMPLEADO</div>
              <div v-for="d in DIAS" :key="d.offset" class="sg-header-dia">
                <div style="display:flex;align-items:center;gap:6px;justify-content:center;flex-wrap:wrap">
                  <div style="font-size:12px;font-weight:600">{{ d.label }} {{ fmtDiaMes(semanaActual.semana_inicio, d.offset).split('-')[0] }}</div>
                  <v-icon size="14" style="cursor:pointer;color:#C88A00" @click="abrirEditarDiaMasivo(cc.codigo, d.offset, d.label)">mdi-pencil</v-icon>
                </div>
              </div>

              <!-- Filas por empleado -->
              <template v-for="emp in empleadosParaCcosto(cc.codigo)" :key="emp.id">
                <div class="sg-emp-cell">
                  <div class="sg-emp-nombre" :title="getNombreDisplay(emp)">{{ getNombreDisplay(emp) }}</div>
                  <span class="sg-emp-badge" :class="emp.tipo_empleado==='W2'?'badge-w2':'badge-1099'">
                    {{ emp.tipo_empleado }}
                  </span>
                  <span v-if="emp.inactivo" class="sg-emp-badge badge-retirado" :title="emp.fecha_retiro ? 'Retiro: ' + fmtFecha(emp.fecha_retiro) : 'Empleado inactivo'">RETIRADO</span>
                </div>
                <div v-for="d in DIAS" :key="d.offset" class="sg-turno-cell"
                     @click="abrirEditar(emp, d.offset, cc.codigo)">
                  <template v-for="t in [getTurnoCcosto(emp.id, semanaActual.semana_inicio, d.offset, cc.codigo)]" :key="0">
                    <template v-if="t">
                      <div v-if="!t.es_dia_libre" style="width:100%;text-align:center">
                        <div class="sg-turno-horas">
                          {{ (t.real_inicio || t.prog_inicio || '—').slice(0,5) }}
                          – {{ (t.real_fin || t.prog_fin || '—').slice(0,5) }}
                        </div>
                        <div class="sg-turno-total" :class="t.ajustado ? 'ajustado':''">
                          {{ fmtHoras(t.real_horas ?? t.prog_horas) }}h
                        </div>
                        <v-icon size="10" style="opacity:0.2;margin-top:2px">mdi-pencil</v-icon>
                      </div>
                      <div v-else class="sg-libre">{{ t.ausencia_tipo || 'DAY OFF' }}</div>
                    </template>
                    <template v-else>
                      <div class="sg-sin-turno">+</div>
                    </template>
                  </template>
                </div>
              </template>
            </div>

            <!-- Sin empleados -->
            <div v-else class="ccosto-vacio">
              <v-icon size="28" color="rgba(var(--v-theme-on-surface),0.2)">mdi-account-group-outline</v-icon>
              <div>Sin empleados asignados a este centro</div>
            </div>

          </div>
        </div>
      </template>

      <!-- RESUMEN TOTAL DE HORAS -->
      <div v-if="semanaActual && resumenEmpleados.length" class="nom-card resumen-card">
        <div class="resumen-titulo">
          <v-icon size="16" color="secondary" class="mr-1">mdi-chart-bar</v-icon>
          WEEKLY SUMMARY — TOTAL HOURS PER EMPLOYEE
        </div>
        <table class="resumen-tabla">
          <thead>
            <tr>
              <th style="text-align:left">EMPLOYEE</th>
              <th>TYPE</th>
              <th>DEPT.</th>
              <th>REG. HRS</th>
              <th>OT HRS</th>
              <th>TOTAL HRS</th>
              <th>RATE</th>
              <th>TOTAL PAY</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in resumenEmpleados" :key="r.id" :class="r.overtime > 0 ? 'row-ot' : ''">
                <td class="resumen-nombre">
                  {{ r.apellido }}, {{ r.nombre }}
                  <span v-if="r.empresa_contratista" class="resumen-empresa">{{ r.empresa_contratista }}</span>
                </td>
                <td class="ta-c">
                  <span class="sg-emp-badge" :class="r.tipo_empleado==='W2'?'badge-w2':'badge-1099'">{{ r.tipo_empleado }}</span>
                </td>
                <td class="ta-c">
                  <span v-for="cc in r.centros" :key="cc" class="ccosto-chip">{{ cc }}</span>
                </td>
                <td class="ta-c resumen-reg">{{ r.regular.toFixed(2) }}h</td>
                <td class="ta-c">
                  <span v-if="r.overtime > 0" class="ot-badge">+{{ r.overtime.toFixed(2) }}h</span>
                  <span v-else style="color:rgba(var(--v-theme-on-surface),0.25)">—</span>
                </td>
                <td class="ta-c resumen-total">{{ r.total.toFixed(2) }}h</td>
                <td class="ta-c resumen-rate">
                  <span v-if="r.tipo_pago==='DIA_LABORADO'">{{ fmtMoney(r.valor_dia) }}/día · {{ r.diasTrabajados }}d</span>
                  <span v-else-if="r.es_por_horas">{{ fmtMoney(r.valor_hora) }}/h</span>
                  <span v-else-if="r.tipo_pago==='FIJO_MAS_HORAS'" class="resumen-fijo">FIJO+H</span>
                  <span v-else class="resumen-fijo">FIJO</span>
                </td>
                <td class="ta-c resumen-pagar">{{ fmtMoney(r.totalPagar) }}</td>
              </tr>
          </tbody>
          <tfoot>
            <tr class="resumen-footer">
              <td colspan="3"><strong>COMPANY TOTAL</strong></td>
              <td class="ta-c"><strong>{{ resumenTotales.regular.toFixed(2) }}h</strong></td>
              <td class="ta-c"><strong style="color:var(--error)">{{ resumenTotales.overtime.toFixed(2) }}h OT</strong></td>
              <td class="ta-c"><strong>{{ resumenTotales.total.toFixed(2) }}h</strong></td>
              <td></td>
              <td class="ta-c"><strong style="color:var(--success);font-size:14px">{{ fmtMoney(resumenTotales.totalPagar) }}</strong></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div v-else-if="!semanaSelId" class="nom-card" style="padding:32px;text-align:center;color:rgba(var(--v-theme-on-surface),0.4)">
        Selecciona una semana o crea una nueva.
      </div>

      <!-- Version -->
      <div style="text-align:center;font-size:10px;color:rgba(var(--v-theme-on-surface),0.2);margin-top:4px">
        v2.6.0 · {{ ccostos.length }} centros · {{ empleadosActivos.length }} empleados activos
      </div>
    </div>

    <!-- Dialog nueva semana -->
    <v-dialog transition="rm-dialog" v-model="dlgNuevaSemana" max-width="380">
      <v-card rounded="lg" class="hs-dlg">
        <v-card-title class="pa-4" style="font-size:15px;font-weight:600">Nueva Semana</v-card-title>
        <v-card-text>
          <div class="drw-field mb-3">
            <label>Semana que inicia (Lunes)</label>
            <CampoFecha v-model="nuevaSemanaInicio" class="drw-input" />
          </div>
          <div v-if="nuevaSemanaFin" style="font-size:12px;color:rgba(var(--v-theme-on-surface),0.5)">
            Período: {{ fmtFecha(nuevaSemanaInicio) }} — {{ fmtFecha(nuevaSemanaFin) }}
          </div>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer/>
          <v-btn variant="text" @click="dlgNuevaSemana=false">Cancelar</v-btn>
          <v-btn color="secondary" variant="flat" :loading="creandoSemana" @click="crearSemana">Crear</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog AGREGAR EMPLEADO al centro -->
    <v-dialog transition="rm-dialog" v-model="dlgAgregarEmp" max-width="420" scrollable>
      <v-card rounded="lg" class="hs-dlg">
        <v-card-title class="pa-4 d-flex align-center justify-space-between" style="font-size:14px;font-weight:600">
          <span>Agregar a {{ ccostoNombreActual }}</span>
          <v-btn icon="mdi-close" size="x-small" variant="text" @click="dlgAgregarEmp=false"/>
        </v-card-title>
        <v-card-text class="pa-3 pt-0">
          <input v-model="buscarEmp" class="drw-input mb-3" placeholder="Buscar empleado..." style="width:100%" />
          <div class="emp-list">
            <div v-if="empleadosParaAgregarComputed.length === 0"
                 style="text-align:center;padding:20px;color:rgba(var(--v-theme-on-surface),0.4);font-size:12px">
              Todos los empleados ya están en este centro
            </div>
            <div v-for="e in empleadosParaAgregarComputed" :key="e.id"
                 class="emp-list-item" @click="agregarEmpleadoAVista(e)">
              <div>
                <div style="font-size:13px;font-weight:600">{{ e.apellido }}, {{ e.nombre }}</div>
                <div style="font-size:10px;color:rgba(var(--v-theme-on-surface),0.45)">
                  {{ e.cargo_nombre || 'Sin cargo' }} · {{ e.ccosto_nombre || e.ccosto || '—' }}
                </div>
              </div>
              <span class="sg-emp-badge" :class="e.tipo_empleado==='W2'?'badge-w2':'badge-1099'">{{ e.tipo_empleado }}</span>
            </div>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Dialog editar/crear turno -->
    <v-dialog transition="rm-dialog" v-model="dlgEditar" max-width="380">
      <v-card rounded="lg" class="hs-dlg" v-if="turnoEdit">
        <v-card-title class="pa-4 pb-2" style="font-size:14px;font-weight:600">
          {{ editEmp?.apellido }}, {{ editEmp?.nombre }}
          <div style="font-size:11px;color:rgba(var(--v-theme-on-surface),0.45);font-weight:400;margin-top:2px">
            {{ fmtFechaLarga(editFecha) }} · {{ editCcostoNombre }}
          </div>
        </v-card-title>
        <v-card-text class="pa-4 pt-2">
          <label class="cfg-edit-check mb-3">
            <input type="checkbox" v-model="turnoEdit.es_dia_libre" />
            <span style="font-size:13px;margin-left:8px">Día libre / Ausencia</span>
          </label>
          <template v-if="!turnoEdit.es_dia_libre">
            <div class="drw-grid-2 mt-3">
              <div class="drw-field">
                <label>Entrada</label>
                <input v-model="turnoEdit.real_inicio" type="time" class="drw-input" @change="calcularHorasAuto" />
              </div>
              <div class="drw-field">
                <label>Salida</label>
                <input v-model="turnoEdit.real_fin" type="time" class="drw-input" @change="calcularHorasAuto" />
              </div>
            </div>
            <div v-if="turnoEdit.real_horas > 0" class="horas-calculadas mt-2">
              <v-icon size="14" color="success">mdi-clock-check</v-icon>
              <span>{{ fmtHoras(turnoEdit.real_horas) }} horas calculadas</span>
            </div>
          </template>
          <template v-else>
            <div class="drw-field mt-3">
              <label>Tipo de ausencia</label>
              <select v-model="turnoEdit.ausencia_tipo" class="drw-select">
                <option value="">Libre / Descanso</option>
                <option value="ENFERMEDAD">Enfermedad</option>
                <option value="VACACIONES">Vacaciones</option>
                <option value="SIN_PAGO">Sin pago</option>
                <option value="FERIADO">Feriado</option>
              </select>
            </div>
          </template>
          <div class="drw-field mt-3">
            <label>Notas</label>
            <input v-model="turnoEdit.notas" class="drw-input" placeholder="Opcional..." />
          </div>
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-btn v-if="turnoEdit.id" color="error" variant="text" size="small"
                 :loading="eliminandoTurno" @click="eliminarTurno">
            <v-icon size="14" class="mr-1">mdi-delete</v-icon> Eliminar
          </v-btn>
          <v-spacer/>
          <v-btn variant="text" @click="dlgEditar=false">Cancelar</v-btn>
          <v-btn color="secondary" variant="flat" :loading="guardandoTurno" @click="guardarTurno">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog editar día masivamente -->
    <v-dialog transition="rm-dialog" v-model="dlgEditarDiaMasivo" max-width="380">
      <v-card rounded="lg" class="hs-dlg">
        <v-card-title class="pa-4 pb-2" style="font-size:14px;font-weight:600">
          Editar horario masivamente
        </v-card-title>
        <v-card-text class="pa-4">
          <div style="font-size:12px;color:#666;margin-bottom:16px">
            <strong>{{ ccostoEditDia.nombre }}</strong><br/>
            {{ diaEditDia }} - {{ fechaEditDia }}
          </div>
          <div style="display:flex;gap:12px;margin-bottom:12px">
            <div style="flex:1">
              <label style="font-size:11px;font-weight:600;color:#666;text-transform:uppercase;display:block;margin-bottom:4px">Entrada</label>
              <input v-model="horaEntradaEditDia" type="time" class="drw-input" style="width:100%"/>
            </div>
            <div style="flex:1">
              <label style="font-size:11px;font-weight:600;color:#666;text-transform:uppercase;display:block;margin-bottom:4px">Salida</label>
              <input v-model="horaSalidaEditDia" type="time" class="drw-input" style="width:100%"/>
            </div>
          </div>
          <div style="font-size:11px;color:#999">
            Se actualizará a {{ empleadosConTurnoEnDia }} empleado(s) que trabajaron este día en este centro
          </div>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer/>
          <v-btn variant="text" @click="dlgEditarDiaMasivo=false">Cancelar</v-btn>
          <v-btn color="secondary" variant="flat" :loading="guardandoDiaMasivo" @click="guardarEditarDiaMasivo">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog IMPRIMIR -->
    <v-dialog transition="rm-dialog" v-model="dlgImprimir" max-width="460">
      <v-card rounded="lg" class="hs-dlg">
        <v-card-title class="pa-4 d-flex align-center justify-space-between" style="font-size:14px;font-weight:600">
          <span><v-icon size="16" class="mr-1">mdi-printer-settings</v-icon> Opciones de Impresión</span>
          <v-btn icon="mdi-close" size="x-small" variant="text" @click="dlgImprimir=false"/>
        </v-card-title>
        <v-card-text class="pa-4 pt-0">
          <!-- Centros de costo -->
          <div style="font-size:11px;font-weight:600;letter-spacing:1px;color:rgba(var(--v-theme-on-surface),0.5);margin-bottom:8px">
            CENTROS DE COSTO A IMPRIMIR
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:18px">
            <label v-for="cc in ccostos" :key="cc.codigo"
                   style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px">
              <input type="checkbox" :value="cc.codigo" v-model="imprimirCCSeleccionados"
                     style="width:15px;height:15px;accent-color:var(--indigo);cursor:pointer" />
              <span>{{ cc.nombre }}</span>
              <span style="font-size:11px;color:rgba(var(--v-theme-on-surface),0.4)">{{ cc.codigo }}</span>
            </label>
          </div>

          <!-- Modo de impresión -->
          <div style="font-size:11px;font-weight:600;letter-spacing:1px;color:rgba(var(--v-theme-on-surface),0.5);margin-bottom:8px">
            MODO DE IMPRESIÓN
          </div>
          <div style="display:flex;gap:10px;margin-bottom:18px">
            <div @click="imprimirModo='detalle'"
                 :style="imprimirModo==='detalle' ? 'border-color:var(--indigo);background:var(--indigo-wash)' : ''"
                 style="flex:1;border:2px solid rgba(var(--v-theme-on-surface),0.15);border-radius:10px;padding:12px;cursor:pointer;transition:all 0.15s">
              <div style="font-size:12px;font-weight:600;margin-bottom:4px">
                <v-icon size="14" :color="imprimirModo==='detalle'?'secondary':''" class="mr-1">mdi-clock-outline</v-icon>
                Detalle
              </div>
              <div style="font-size:11px;color:rgba(var(--v-theme-on-surface),0.5)">Muestra horario de entrada/salida y horas trabajadas</div>
            </div>
            <div @click="imprimirModo='verde'"
                 :style="imprimirModo==='verde' ? 'border-color:var(--success);background:var(--success-wash)' : ''"
                 style="flex:1;border:2px solid rgba(var(--v-theme-on-surface),0.15);border-radius:10px;padding:12px;cursor:pointer;transition:all 0.15s">
              <div style="font-size:12px;font-weight:600;margin-bottom:4px">
                <v-icon size="14" :color="imprimirModo==='verde'?'success':''" class="mr-1">mdi-format-color-fill</v-icon>
                Solo color
              </div>
              <div style="font-size:11px;color:rgba(var(--v-theme-on-surface),0.5)">Pinta de verde el día que trabaja, sin mostrar horas</div>
            </div>
          </div>

          <!-- Separación de páginas -->
          <div style="font-size:11px;font-weight:600;letter-spacing:1px;color:rgba(var(--v-theme-on-surface),0.5);margin-bottom:8px">
            SEPARACIÓN DE PÁGINAS
          </div>
          <div style="display:flex;gap:10px;margin-bottom:18px">
            <div @click="imprimirSeparacion='cc'"
                 :style="imprimirSeparacion==='cc' ? 'border-color:var(--indigo);background:var(--indigo-wash)' : ''"
                 style="flex:1;border:2px solid rgba(var(--v-theme-on-surface),0.15);border-radius:10px;padding:12px;cursor:pointer;transition:all 0.15s">
              <div style="font-size:12px;font-weight:600;margin-bottom:4px">
                <v-icon size="14" :color="imprimirSeparacion==='cc'?'secondary':''" class="mr-1">mdi-file-multiple</v-icon>
                Por Centro de Costo
              </div>
              <div style="font-size:11px;color:rgba(var(--v-theme-on-surface),0.5)">Cada centro en página separada</div>
            </div>
            <div @click="imprimirSeparacion='todo'"
                 :style="imprimirSeparacion==='todo' ? 'border-color:var(--indigo);background:var(--indigo-wash)' : ''"
                 style="flex:1;border:2px solid rgba(var(--v-theme-on-surface),0.15);border-radius:10px;padding:12px;cursor:pointer;transition:all 0.15s">
              <div style="font-size:12px;font-weight:600;margin-bottom:4px">
                <v-icon size="14" :color="imprimirSeparacion==='todo'?'secondary':''" class="mr-1">mdi-file-document</v-icon>
                Todo junto
              </div>
              <div style="font-size:11px;color:rgba(var(--v-theme-on-surface),0.5)">Sin separación entre centros</div>
            </div>
          </div>

          <!-- Grid resumen -->
          <div style="font-size:11px;font-weight:600;letter-spacing:1px;color:rgba(var(--v-theme-on-surface),0.5);margin-bottom:8px">
            OPCIONES ADICIONALES
          </div>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px">
            <input type="checkbox" v-model="imprimirGridResumen"
                   style="width:15px;height:15px;accent-color:var(--indigo);cursor:pointer" />
            <div>
              <div style="font-weight:600">Incluir grid de resumen</div>
              <div style="font-size:11px;color:rgba(var(--v-theme-on-surface),0.5)">Tabla al final: empleado × día → centro de costo</div>
            </div>
          </label>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer/>
          <v-btn variant="text" @click="dlgImprimir=false">Cancelar</v-btn>
          <v-btn color="secondary" variant="flat" :disabled="!imprimirCCSeleccionados.length" @click="confirmarImprimir">
            <v-icon size="14" class="mr-1">mdi-printer</v-icon> Imprimir
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog SELECCIONAR PLANTILLA -->
    <v-dialog transition="rm-dialog" v-model="dlgSeleccionarPlantilla" max-width="420">
      <v-card rounded="lg" class="hs-dlg">
        <v-card-title class="pa-4 d-flex align-center justify-space-between" style="font-size:14px;font-weight:600">
          <span><v-icon size="16" class="mr-1">mdi-calendar-check</v-icon> Seleccionar Plantilla de Horario</span>
          <v-btn icon="mdi-close" size="x-small" variant="text" @click="dlgSeleccionarPlantilla=false"/>
        </v-card-title>
        <v-card-text class="pa-4">
          <div style="display:flex;flex-direction:column;gap:8px">
            <label v-for="cfg in horarioConfigs" :key="cfg.id"
                   style="display:flex;align-items:center;gap:10px;cursor:pointer;padding:10px;border:2px solid rgba(var(--v-theme-on-surface),0.1);border-radius:8px;transition:all 0.15s"
                   :style="plantillaSeleccionadaId === cfg.id ? 'border-color:var(--indigo);background:var(--indigo-wash)' : ''">
              <input type="radio" :value="cfg.id" v-model="plantillaSeleccionadaId" style="width:16px;height:16px;cursor:pointer;accent-color:var(--indigo)" />
              <div>
                <div style="font-size:13px;font-weight:600">{{ cfg.nombre || 'Plantilla ' + cfg.id }}</div>
                <div v-if="cfg.descripcion" style="font-size:11px;color:rgba(var(--v-theme-on-surface),0.5)">{{ cfg.descripcion }}</div>
              </div>
            </label>
          </div>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer/>
          <v-btn variant="text" @click="dlgSeleccionarPlantilla=false">Cancelar</v-btn>
          <v-btn color="secondary" variant="flat" :disabled="!plantillaSeleccionadaId" @click="confirmarGenerarHorario(plantillaSeleccionadaId)">
            <v-icon size="14" class="mr-1">mdi-check</v-icon> Generar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog PLANTILLAS POR CC -->
    <v-dialog transition="rm-dialog" v-model="dlgPlantillaParaCC" max-width="340">
      <v-card rounded="lg" class="hs-dlg">
        <v-card-title class="pa-4" style="font-size:14px;font-weight:600">
          <v-icon size="16" class="mr-1">mdi-file-document</v-icon> {{ ccActualSeleccionado?.nombre || 'Selecciona Plantilla' }}
        </v-card-title>
        <v-card-text class="pa-4">
          <select v-if="ccActualSeleccionado" @change="aplicarPlantillaYCerrar" style="width:100%;padding:10px 8px;border:1px solid rgba(var(--v-theme-on-surface),0.2);border-radius:6px;font-size:13px;background:rgb(var(--v-theme-surface));color:rgb(var(--v-theme-on-surface))">
            <option value="">— Selecciona plantilla —</option>
            <option v-for="cfg in horarioConfigs" :key="cfg.id" :value="cfg.id">
              {{ cfg.nombre || 'Plantilla ' + cfg.id }}
            </option>
          </select>
        </v-card-text>
      </v-card>
    </v-dialog>
  </MainLayout>
</template>

<script setup>
import { ref, computed, watch, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import MainLayout from '../../components/layouts/MainLayout.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import api from '../../services/api'
import { useAuthStore } from '../../stores/auth'
import { formatFecha } from '../../utils/formatters'

const router = useRouter()
const authStore = useAuthStore()
const empresa = computed(() => authStore.empresa || authStore.user?.empresa || localStorage.getItem('empresaActual') || '')

const DIAS = [
  { label:'Mon', offset:0 }, { label:'Tue', offset:1 }, { label:'Wed', offset:2 },
  { label:'Thu', offset:3 }, { label:'Fri', offset:4 }, { label:'Sat', offset:5 }, { label:'Sun', offset:6 }
]

const semanas          = ref([])
const semanaSelId      = ref('')
const semanaActual     = ref(null)
const detalle          = ref([])
const empleadosActivos = ref([])
const ccostos          = ref([])
const horarioConfigs   = ref([])
const cargando         = ref(false)
const copiando         = ref(false)
const borrando         = ref(false)

// empleadosAgregados: { [ccostoId]: [emp, ...] }
const empleadosAgregados = ref({})

// Dialog imprimir
const dlgImprimir             = ref(false)
const imprimirCCSeleccionados = ref([])
const imprimirModo            = ref('detalle')
const imprimirSeparacion      = ref('cc')
const imprimirGridResumen     = ref(false)

// Dialog seleccionar plantilla
const dlgSeleccionarPlantilla = ref(false)
const plantillaSeleccionadaId = ref(null)

// Dialog plantilla para CC individual
const dlgPlantillaParaCC = ref(false)
const plantillasPorCC = reactive({})
const ccActualSeleccionado = ref(null)
const plantillaParaCCActual = ref(null)

function abrirDialogImprimir() {
  imprimirCCSeleccionados.value = ccostos.value.map(c => c.codigo)
  imprimirModo.value = 'detalle'
  imprimirSeparacion.value = 'cc'
  imprimirGridResumen.value = false
  dlgImprimir.value = true
}

function confirmarImprimir() {
  dlgImprimir.value = false
  router.push({
    path: '/nomina/reportes/horario',
    query: {
      semana: semanaSelId.value,
      ccostos: imprimirCCSeleccionados.value.join(','),
      modo: imprimirModo.value,
      separacion: imprimirSeparacion.value,
      gridResumen: imprimirGridResumen.value ? '1' : '0'
    }
  })
}

const dlgNuevaSemana   = ref(false)
const nuevaSemanaInicio = ref('')
const nuevaSemanaFin   = computed(() => {
  if (!nuevaSemanaInicio.value) return ''
  const d = new Date(nuevaSemanaInicio.value + 'T00:00:00')
  d.setDate(d.getDate() + 6)
  return d.toISOString().split('T')[0]
})
const creandoSemana = ref(false)

// Dialog agregar empleado
const dlgAgregarEmp      = ref(false)
const dlgAgregarEmpCcosto = ref('')
const buscarEmp          = ref('')
const ccostoNombreActual = computed(() =>
  ccostos.value.find(c => c.codigo === dlgAgregarEmpCcosto.value)?.nombre || dlgAgregarEmpCcosto.value
)

// Dialog editar turno
const dlgEditar       = ref(false)
const editEmp         = ref(null)
const editFecha       = ref('')
const editCcosto      = ref('')
const turnoEdit       = ref(null)
const guardandoTurno  = ref(false)
const eliminandoTurno = ref(false)
const editCcostoNombre = computed(() =>
  ccostos.value.find(c => c.codigo === editCcosto.value)?.nombre || editCcosto.value
)

// Dialog editar día masivamente
const dlgEditarDiaMasivo  = ref(false)
const ccostoEditDia       = ref({ nombre: '', codigo: '' })
const offsetEditDia       = ref(null)
const diaEditDia          = ref('')
const fechaEditDia        = ref('')
const horaEntradaEditDia  = ref('')
const horaSalidaEditDia   = ref('')
const guardandoDiaMasivo  = ref(false)
const empleadosConTurnoEnDia = computed(() => {
  if (offsetEditDia.value === null || !ccostoEditDia.value.codigo) return 0
  const emps = empleadosParaCcosto(ccostoEditDia.value.codigo)
  let count = 0
  emps.forEach(emp => {
    const t = getTurnoCcosto(emp.id, semanaActual.value.semana_inicio, offsetEditDia.value, ccostoEditDia.value.codigo)
    if (t && !t.es_dia_libre) count++
  })
  return count
})

// Resetear empleados agregados al cambiar semana
watch(semanaSelId, () => { empleadosAgregados.value = {} })

// Resumen total de horas por empleado (todos los centros combinados)
const resumenEmpleados = computed(() => {
  const map = {}

  // DEDUPLICAR: solo un registro por empleado+fecha+ccosto
  const seen = new Set()
  const deduped = []
  detalle.value.filter(d => !d.es_dia_libre).forEach(d => {
    const key = `${d.empleado_id}-${String(d.fecha).split('T')[0]}-${d.ccosto}`
    if (!seen.has(key)) { seen.add(key); deduped.push(d) }
  })

  // Contar días distintos por empleado (para DIA_LABORADO)
  const diasMap = {}
  deduped.forEach(d => {
    const horas = parseFloat(d.real_horas ?? d.prog_horas ?? 0)
    if (horas > 0) {
      const fecha = String(d.fecha).split('T')[0]
      if (!diasMap[d.empleado_id]) diasMap[d.empleado_id] = new Set()
      diasMap[d.empleado_id].add(fecha)
    }
  })

  deduped.forEach(d => {
    if (!map[d.empleado_id]) {
      const empInfo = empleadosActivos.value.find(e => e.id === d.empleado_id)
      const tipoPago = empInfo?.tipo_pago || (empInfo?.es_por_horas !== false ? 'HORAS' : 'FIJO_SEMANAL')
      map[d.empleado_id] = {
        id: d.empleado_id,
        nombre: d.nombre,
        apellido: d.apellido,
        empresa_contratista: d.empresa_contratista,
        tipo_empleado: d.tipo_empleado,
        tipo_pago: tipoPago,
        ccosto_propio: empInfo?.ccosto ?? null,
        valor_hora:  parseFloat(empInfo?.valor_hora  ?? 0),
        valor_dia:   parseFloat(empInfo?.valor_dia   ?? 0),
        monto_fijo:  parseFloat(empInfo?.monto_fijo_semanal ?? 0),
        es_por_horas: tipoPago === 'HORAS',
        total: 0,
        horasPorCC: {},
        centros: new Set()
      }
    }
    const horas = parseFloat(d.real_horas ?? d.prog_horas ?? 0)
    map[d.empleado_id].total += horas
    if (d.ccosto) {
      map[d.empleado_id].centros.add(d.ccosto)
      map[d.empleado_id].horasPorCC[d.ccosto] = (map[d.empleado_id].horasPorCC[d.ccosto] ?? 0) + horas
    }
  })

  return Object.values(map).map(e => {
    const regular  = Math.min(e.total, 40)
    const overtime = Math.max(e.total - 40, 0)
    const diasTrabajados = diasMap[e.id]?.size ?? 0
    let totalPagar
    if (e.tipo_pago === 'DIA_LABORADO') {
      totalPagar = diasTrabajados * e.valor_dia
    } else if (e.tipo_pago === 'HORAS') {
      totalPagar = (regular * e.valor_hora) + (overtime * e.valor_hora * 1.5)
    } else if (e.tipo_pago === 'FIJO_MAS_HORAS') {
      const horasOtrosCC = Object.entries(e.horasPorCC)
        .filter(([cc]) => String(cc) !== String(e.ccosto_propio))
        .reduce((s, [, h]) => s + h, 0)
      const regOtros = Math.min(horasOtrosCC, 40)
      const otOtros  = Math.max(horasOtrosCC - 40, 0)
      totalPagar = e.monto_fijo + (regOtros * e.valor_hora) + (otOtros * e.valor_hora * 1.5)
    } else {
      totalPagar = e.monto_fijo
    }
    return { ...e, centros: [...e.centros], regular, overtime, diasTrabajados, totalPagar }
  }).sort((a,b) => a.apellido.localeCompare(b.apellido))
})

const resumenTotales = computed(() => ({
  regular:     resumenEmpleados.value.reduce((s,e) => s + e.regular,     0),
  overtime:    resumenEmpleados.value.reduce((s,e) => s + e.overtime,    0),
  total:       resumenEmpleados.value.reduce((s,e) => s + e.total,       0),
  totalPagar:  resumenEmpleados.value.reduce((s,e) => s + e.totalPagar,  0)
}))


function fmtMoney(v) { return '$' + parseFloat(v ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }

// Empleados que van en la grilla de un ccosto específico
function empleadosParaCcosto(ccostoId) {
  const conTurnos = new Set(
    detalle.value.filter(d => d.ccosto === ccostoId).map(d => d.empleado_id)
  )
  const agregadosIds = new Set((empleadosAgregados.value[ccostoId] || []).map(e => e.id))
  const activos = empleadosActivos.value
    .filter(e => e.ccosto === ccostoId || conTurnos.has(e.id) || agregadosIds.has(e.id))
  // Empleados que ya no están activos pero tienen turnos en este centro esta semana: se muestran
  // marcados como RETIRADO, para que se vean igual que en el reporte y se puedan quitar.
  const idsActivos = new Set(empleadosActivos.value.map(e => e.id))
  const retirados = {}
  detalle.value
    .filter(d => d.ccosto === ccostoId && !idsActivos.has(d.empleado_id) && (d.empleado_estado ? d.empleado_estado !== 'ACTIVO' : idsActivos.size > 0))
    .forEach(d => {
      if (!retirados[d.empleado_id]) retirados[d.empleado_id] = {
        id: d.empleado_id, nombre: d.nombre, apellido: d.apellido, tipo_empleado: d.tipo_empleado,
        empresa_contratista: d.empresa_contratista, ccosto: d.ccosto_default, inactivo: true, fecha_retiro: d.fecha_retiro || null,
      }
    })
  return [...activos, ...Object.values(retirados)]
    .sort((a,b) => a.apellido.localeCompare(b.apellido))
}

// Turnos de empleados que no están activos, o que caen después de su fecha de retiro
const turnosRetirados = computed(() => {
  const idsActivos = new Set(empleadosActivos.value.map(e => e.id))
  return detalle.value.filter(d => {
    const fecha = String(d.fecha || '').split('T')[0]
    // El estado manda: un empleado ACTIVO nunca cuenta como retirado (aunque tenga una fecha de retiro vieja).
    const retirado = d.empleado_estado ? d.empleado_estado !== 'ACTIVO' : (idsActivos.size > 0 && !idsActivos.has(d.empleado_id))
    if (!retirado) return false
    // De un retirado solo sobran los turnos DESPUÉS de su retiro (los anteriores los trabajó de verdad).
    return !d.fecha_retiro || fecha > d.fecha_retiro
  })
})
const retiradosAgrupados = computed(() => {
  const m = {}
  turnosRetirados.value.forEach(d => {
    const g = m[d.empleado_id] || (m[d.empleado_id] = { id: d.empleado_id, nombre: d.nombre, apellido: d.apellido, fecha_retiro: d.fecha_retiro, turnos: 0, horas: 0 })
    g.turnos++
    if (!d.es_dia_libre) g.horas += parseFloat(d.real_horas ?? d.prog_horas ?? 0) || 0
  })
  return Object.values(m).sort((a, b) => a.apellido.localeCompare(b.apellido))
})
const quitandoRetirados = ref(false)
async function quitarTurnosRetirados() {
  const lista = retiradosAgrupados.value.map(g => `• ${g.apellido}, ${g.nombre}: ${g.turnos} turno(s), ${fmtHoras(g.horas)}h`).join('\n')
  if (!confirm(`¿Quitar estos turnos de la semana?\n\n${lista}\n\nNo se puede deshacer.`)) return
  quitandoRetirados.value = true
  try {
    for (const d of turnosRetirados.value) {
      if (d.id) await api.delete(`/nomina/semanas/detalle/${d.id}`)
    }
    await cargarDetalle()
  } catch (e) {
    alert('❌ Error: ' + (e?.response?.data?.error || e.message))
  } finally { quitandoRetirados.value = false }
}

// Empleados disponibles para agregar a un ccosto (los que no están ya en ese ccosto)
const empleadosParaAgregarComputed = computed(() => {
  if (!dlgAgregarEmpCcosto.value) return []
  const yaEnGrilla = new Set(empleadosParaCcosto(dlgAgregarEmpCcosto.value).map(e => e.id))
  const q = buscarEmp.value.toLowerCase()
  return empleadosActivos.value
    .filter(e => !yaEnGrilla.has(e.id))
    .filter(e => !q || `${e.apellido} ${e.nombre}`.toLowerCase().includes(q))
    .sort((a,b) => a.apellido.localeCompare(b.apellido))
})

function abrirAgregarEmp(ccostoId) {
  dlgAgregarEmpCcosto.value = ccostoId
  buscarEmp.value = ''
  dlgAgregarEmp.value = true
}

function agregarEmpleadoAVista(emp) {
  const ccId = dlgAgregarEmpCcosto.value
  if (!empleadosAgregados.value[ccId]) empleadosAgregados.value[ccId] = []
  if (!empleadosAgregados.value[ccId].find(e => e.id === emp.id)) {
    empleadosAgregados.value[ccId].push(emp)
  }
  dlgAgregarEmp.value = false
  buscarEmp.value = ''
}

function getNombreDisplay(emp) {
  if (emp.tipo_empleado === '1099' && emp.empresa_contratista) {
    return `${emp.apellido}, ${emp.nombre} - ${emp.empresa_contratista}`
  }
  return `${emp.apellido}, ${emp.nombre}`
}

function getTurnoCcosto(empId, semanaInicio, offset, ccostoId) {
  if (!semanaInicio) return null
  const fecha = addDays(semanaInicio, offset)
  if (!fecha) return null
  return detalle.value.find(d =>
    d.empleado_id === empId &&
    d.fecha?.split('T')[0] === fecha &&
    d.ccosto === ccostoId
  ) || null
}

function addDays(dateStr, days) {
  if (!dateStr) return null
  try {
    const dateOnly = String(dateStr).split('T')[0]
    const d = new Date(dateOnly + 'T00:00:00')
    if (isNaN(d.getTime())) return null
    d.setDate(d.getDate() + days)
    return d.toISOString().split('T')[0]
  } catch { return null }
}

function fmtHoras(v) { return parseFloat(v ?? 0).toFixed(2) }

// Horas entre dos HH:MM. Si la salida es <= entrada, el turno cruza medianoche.
function horasEntre(horaInicio, horaFin) {
  if (!horaInicio || !horaFin) return 0
  const [h1, m1] = String(horaInicio).slice(0,5).split(':').map(Number)
  const [h2, m2] = String(horaFin).slice(0,5).split(':').map(Number)
  if ([h1,m1,h2,m2].some(Number.isNaN)) return 0
  let mins = (h2 * 60 + m2) - (h1 * 60 + m1)
  if (mins <= 0) mins += 24 * 60
  return parseFloat((mins / 60).toFixed(2))
}

function calcularHorasAuto() {
  if (!turnoEdit.value?.real_inicio || !turnoEdit.value?.real_fin) return
  const [h1, m1] = turnoEdit.value.real_inicio.split(':').map(Number)
  const [h2, m2] = turnoEdit.value.real_fin.split(':').map(Number)
  let mins = (h2 * 60 + m2) - (h1 * 60 + m1)
  if (mins <= 0) mins += 24 * 60
  turnoEdit.value.real_horas = parseFloat((mins / 60).toFixed(2))
}

function totalHorasEmpCcosto(empId, ccostoId) {
  return detalle.value
    .filter(d => d.empleado_id === empId && d.ccosto === ccostoId && !d.es_dia_libre)
    .reduce((s, d) => s + parseFloat(d.real_horas ?? d.prog_horas ?? 0), 0)
    .toFixed(2)
}

function totalHorasCcosto(ccostoId) {
  return detalle.value
    .filter(d => d.ccosto === ccostoId && !d.es_dia_libre)
    .reduce((s, d) => s + parseFloat(d.real_horas ?? d.prog_horas ?? 0), 0)
    .toFixed(2)
}

function fmtFecha(f) {
  if (!f) return '—'
  const s = String(f).split('T')[0]; const [y,m,d] = s.split('-')
  const meses = ['','Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
  return `${parseInt(d)} ${meses[parseInt(m)]} ${y}`
}
function fmtDiaMes(inicio, offset) {
  if (!inicio) return '—'
  try { const f = addDays(inicio, offset); const [,m,d] = f.split('-'); return `${parseInt(m)}/${parseInt(d)}` }
  catch { return '—' }
}
function fmtFechaLarga(f) {
  if (!f) return ''
  const dias = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
  const dateOnly = String(f).split('T')[0]
  const d = new Date(dateOnly + 'T00:00:00')
  const [,m,dd] = dateOnly.split('-')
  return `${dias[d.getDay()]} ${parseInt(dd)}/${parseInt(m)}`
}

async function cargarSemanas() {
  const [semsR, ccR, hcR, empR] = await Promise.all([
    api.get('/nomina/semanas',       { params: { empresa: empresa.value } }),
    api.get('/ccostos',              { params: { empresa: empresa.value } }),
    api.get('/nomina/horario-config',{ params: { empresa: empresa.value } }),
    api.get('/nomina/empleados',     { params: { empresa: empresa.value, estado: 'ACTIVO' } }),
  ])
  semanas.value        = semsR.data?.data || []
  ccostos.value        = ccR.data?.data || ccR.data || []
  horarioConfigs.value = hcR.data?.data || []
  empleadosActivos.value = empR.data?.data || []
  if (semanas.value.length && !semanaSelId.value) {
    semanaSelId.value = semanas.value[0].id
    cargarDetalle()
  }
}

async function cargarDetalle() {
  if (!semanaSelId.value) { semanaActual.value = null; detalle.value = []; return }
  cargando.value = true
  try {
    const r = await api.get(`/nomina/semanas/${semanaSelId.value}/detalle`)
    semanaActual.value = r.data.semana
    detalle.value      = r.data.detalle || []
  } finally { cargando.value = false }
}

async function crearSemana() {
  if (!nuevaSemanaInicio.value) return
  const d = new Date(nuevaSemanaInicio.value + 'T00:00:00')
  if (d.getDay() !== 1) { alert('La fecha debe ser un lunes'); return }
  creandoSemana.value = true
  try {
    const r = await api.post('/nomina/semanas', {
      empresa: empresa.value, semana_inicio: nuevaSemanaInicio.value, semana_fin: nuevaSemanaFin.value
    })
    dlgNuevaSemana.value = false
    await cargarSemanas()
    semanaSelId.value = r.data.data?.id
    cargarDetalle()
  } catch(e) { alert(e?.response?.data?.error || e.message) }
  finally { creandoSemana.value = false }
}

async function borrarSemana() {
  if (!semanaSelId.value || !semanaActual.value) return
  const label = `${fmtFecha(semanaActual.value.semana_inicio)} — ${fmtFecha(semanaActual.value.semana_fin)}`
  if (!confirm(`⚠️ ¿Borrar COMPLETAMENTE la semana "${label}"?\n\nEsto eliminará la semana y TODOS sus turnos.\nEsta acción no se puede deshacer.`)) return
  borrando.value = true
  try {
    await api.delete(`/nomina/semanas/${semanaSelId.value}`)
    semanaSelId.value = ''
    semanaActual.value = null
    detalle.value = []
    await cargarSemanas()
  } catch(e) {
    alert('❌ Error al borrar: ' + (e?.response?.data?.error || e.message))
  } finally { borrando.value = false }
}

async function copiarSemanaAnterior() {
  if (!semanaSelId.value) return
  if (!confirm('¿Copiar el horario completo de la semana anterior?\n\nSolo se copiarán los días que aún no tengan turno asignado.')) return
  copiando.value = true
  try {
    const r = await api.post(`/nomina/semanas/${semanaSelId.value}/copiar-anterior`, { empresa: empresa.value })
    alert(r.data.message || '✅ Semana copiada correctamente')
    await cargarDetalle()
  } catch(e) {
    alert('❌ ' + (e?.response?.data?.error || e.message))
  } finally { copiando.value = false }
}

function abrirDialogPlantillaParaCC(cc) {
  ccActualSeleccionado.value = cc
  plantillaParaCCActual.value = plantillasPorCC[cc.codigo] || ''
  dlgPlantillaParaCC.value = true
}

async function aplicarPlantillaYCerrar(event) {
  const cfgId = event.target.value
  if (!cfgId) return

  const ccCodigo = ccActualSeleccionado.value.codigo
  plantillasPorCC[ccCodigo] = cfgId
  dlgPlantillaParaCC.value = false

  // Generar turnos SOLO para este CC y sus empleados
  try {
    // Obtener la plantilla seleccionada
    const plantilla = horarioConfigs.value.find(h => String(h.id) === cfgId)
    if (!plantilla) throw new Error('Plantilla no encontrada')

    // Obtener empleados de este CC
    const empleados = empleadosParaCcosto(ccCodigo)
    if (!empleados.length) {
      alert('ℹ️ No hay empleados en este centro de costo')
      return
    }

    for (const emp of empleados) {
      for (const dia of DIAS) {
        const diaSemana = dia.offset + 1
        const diaConfig = plantilla.dias?.find(d => d.dia_semana === diaSemana)
        const fecha = addDays(semanaActual.value.semana_inicio, dia.offset)

        // Verificar si ya existe un turno para este empleado, fecha y ccosto
        const turnoExistente = detalle.value.find(d =>
          d.empleado_id === emp.id &&
          String(d.fecha).split('T')[0] === fecha &&
          d.ccosto === ccCodigo
        )

        if (!turnoExistente && diaConfig && diaConfig.activo) {
          // Crear turno. Las horas se derivan de entrada/salida, NO de
          // horas_default: ese campo puede estar desalineado con las horas.
          await api.post('/nomina/semanas/detalle', {
            semana_id: semanaActual.value.id,
            empleado_id: emp.id,
            fecha: fecha,
            real_inicio: diaConfig.hora_inicio || null,
            real_fin: diaConfig.hora_fin || null,
            real_horas: horasEntre(diaConfig.hora_inicio, diaConfig.hora_fin),
            ccosto: ccCodigo,
            es_dia_libre: false,
            ausencia_tipo: '',
            notas: ''
          })
        } else if (!turnoExistente && (!diaConfig || !diaConfig.activo)) {
          // Crear día libre
          await api.post('/nomina/semanas/detalle', {
            semana_id: semanaActual.value.id,
            empleado_id: emp.id,
            fecha: fecha,
            real_inicio: null,
            real_fin: null,
            real_horas: 0,
            ccosto: ccCodigo,
            es_dia_libre: true,
            ausencia_tipo: '',
            notas: ''
          })
        }
      }
    }

    await cargarDetalle()
  } catch(e) {
    alert('❌ Error: ' + (e?.response?.data?.error || e.message))
  }
}

async function copiarSemanaAnteriorPorCC(ccCodigo) {
  if (!semanaSelId.value) return
  const semanaIdx = semanas.value.findIndex(s => s.id === semanaSelId.value)
  if (semanaIdx < 0 || semanaIdx >= semanas.value.length - 1) {
    alert('⚠️ No hay semana anterior para copiar')
    return
  }
  if (!confirm(`¿Copiar horarios de la semana anterior para ${ccostos.value.find(c => c.codigo === ccCodigo)?.nombre}?\n\nSolo se copiarán los días sin turno.`)) return

  copiando.value = true
  try {
    const semanaAnterior = semanas.value[semanaIdx + 1]
    const rAnt = await api.get(`/nomina/semanas/${semanaAnterior.id}/detalle`)
    const detalleAnterior = rAnt.data.detalle || []
    const empleados = empleadosParaCcosto(ccCodigo)

    for (const emp of empleados) {
      for (const dia of DIAS) {
        const fecha = addDays(semanaActual.value.semana_inicio, dia.offset)
        const fechaAnterior = addDays(semanaAnterior.semana_inicio, dia.offset)

        const turnoExistente = detalle.value.find(d =>
          d.empleado_id === emp.id &&
          String(d.fecha).split('T')[0] === fecha &&
          d.ccosto === ccCodigo
        )

        if (!turnoExistente) {
          const turnoAnterior = detalleAnterior.find(d =>
            d.empleado_id === emp.id &&
            String(d.fecha).split('T')[0] === fechaAnterior &&
            d.ccosto === ccCodigo
          )

          if (turnoAnterior) {
            const ini = turnoAnterior.real_inicio || turnoAnterior.prog_inicio
            const fin = turnoAnterior.real_fin || turnoAnterior.prog_fin
            await api.post('/nomina/semanas/detalle', {
              semana_id: semanaActual.value.id,
              empleado_id: emp.id,
              fecha: fecha,
              real_inicio: ini,
              real_fin: fin,
              // Recalculadas, no arrastradas de la semana anterior
              real_horas: (ini && fin)
                ? horasEntre(ini, fin)
                : (turnoAnterior.real_horas ?? turnoAnterior.prog_horas),
              ccosto: ccCodigo,
              es_dia_libre: turnoAnterior.es_dia_libre,
              ausencia_tipo: turnoAnterior.ausencia_tipo || '',
              notas: turnoAnterior.notas || ''
            })
          }
        }
      }
    }
    alert('✅ Semana anterior copiada para este centro de costo')
    await cargarDetalle()
  } catch(e) {
    alert('❌ Error: ' + (e?.response?.data?.error || e.message))
  } finally { copiando.value = false }
}

async function limpiarHorariosPorCC(ccCodigo) {
  if (!semanaSelId.value || !semanaActual.value?.id) return
  const ccNombre = ccostos.value.find(c => c.codigo === ccCodigo)?.nombre
  if (!confirm(`⚠️ ¿ELIMINAR TODOS los horarios de ${ccNombre}?\n\nEsta acción no se puede deshacer.`)) return

  try {
    const turnosPorEliminar = detalle.value.filter(d =>
      d.ccosto === ccCodigo &&
      d.semana_id === semanaActual.value.id
    )

    for (const turno of turnosPorEliminar) {
      if (turno.id) {
        await api.delete(`/nomina/semanas/detalle/${turno.id}`)
      }
    }

    await cargarDetalle()
  } catch(e) {
    alert('❌ Error: ' + (e?.response?.data?.error || e.message))
  }
}

async function publicar() {
  if (!semanaSelId.value) return
  try {
    await api.put(`/nomina/semanas/${semanaSelId.value}/publicar`)
    await cargarDetalle()
  } catch(e) { alert('❌ Error al publicar: ' + (e?.response?.data?.error || e.message)) }
}

function abrirEditar(emp, offset, ccostoId) {
  if (semanaActual.value?.estado === 'CERRADO') return
  const fecha = addDays(semanaActual.value.semana_inicio, offset)
  if (!fecha) return
  const diaSemana = offset + 1
  const t = getTurnoCcosto(emp.id, semanaActual.value.semana_inicio, offset, ccostoId)
  const diaConfig = horarioConfigs.value.length > 0
    ? horarioConfigs.value[0].dias?.find(d => d.dia_semana === diaSemana)
    : null

  editEmp.value    = emp
  editFecha.value  = fecha
  editCcosto.value = ccostoId
  turnoEdit.value  = t ? {
    id:           t.id,
    real_inicio:  t.real_inicio?.slice(0,5) || t.prog_inicio?.slice(0,5) || diaConfig?.hora_inicio || '',
    real_fin:     t.real_fin?.slice(0,5)    || t.prog_fin?.slice(0,5)    || diaConfig?.hora_fin    || '',
    real_horas:   t.real_horas ?? t.prog_horas ?? diaConfig?.horas_default ?? 0,
    ccosto:       t.ccosto || ccostoId,
    es_dia_libre: t.es_dia_libre || false,
    ausencia_tipo:t.ausencia_tipo || '',
    notas:        t.notas || ''
  } : {
    id:           null,
    semana_id:    semanaActual.value.id,
    empleado_id:  emp.id,
    fecha,
    real_inicio:  diaConfig?.hora_inicio || '',
    real_fin:     diaConfig?.hora_fin    || '',
    real_horas:   diaConfig?.horas_default || 0,
    ccosto:       ccostoId,
    es_dia_libre: !diaConfig,
    ausencia_tipo:'',
    notas:        ''
  }
  dlgEditar.value = true
}

async function guardarTurno() {
  if (!turnoEdit.value) return
  guardandoTurno.value = true
  try {
    if (!turnoEdit.value.id) {
      await api.post('/nomina/semanas/detalle', {
        semana_id:    turnoEdit.value.semana_id,
        empleado_id:  turnoEdit.value.empleado_id,
        fecha:        turnoEdit.value.fecha,
        real_inicio:  turnoEdit.value.real_inicio || null,
        real_fin:     turnoEdit.value.real_fin    || null,
        real_horas:   turnoEdit.value.real_horas  || 0,
        ccosto:       turnoEdit.value.ccosto      || '',
        es_dia_libre: turnoEdit.value.es_dia_libre || false,
        ausencia_tipo:turnoEdit.value.ausencia_tipo || '',
        notas:        turnoEdit.value.notas || ''
      })
    } else {
      await api.put(`/nomina/semanas/detalle/${turnoEdit.value.id}`, turnoEdit.value)
    }
    dlgEditar.value = false
    await cargarDetalle()
  } catch(e) {
    alert('❌ Error: ' + (e?.response?.data?.error || e.message))
  } finally { guardandoTurno.value = false }
}

async function eliminarTurno() {
  if (!turnoEdit.value?.id) return
  const emp = editEmp.value
  if (!confirm(`¿Eliminar turno de ${emp?.apellido}, ${emp?.nombre}?`)) return
  eliminandoTurno.value = true
  try {
    await api.delete(`/nomina/semanas/detalle/${turnoEdit.value.id}`)
    dlgEditar.value = false
    await cargarDetalle()
  } catch(e) {
    alert('❌ Error: ' + (e?.response?.data?.error || e.message))
  } finally { eliminandoTurno.value = false }
}

function abrirEditarDiaMasivo(ccCodigo, offset, diaLabel) {
  if (semanaActual.value?.estado === 'CERRADO') return
  const cc = ccostos.value.find(c => c.codigo === ccCodigo)
  const fecha = addDays(semanaActual.value.semana_inicio, offset)
  const fechaFormato = fmtDiaMes(semanaActual.value.semana_inicio, offset)

  ccostoEditDia.value = cc || { nombre: ccCodigo, codigo: ccCodigo }
  offsetEditDia.value = offset
  diaEditDia.value = diaLabel
  fechaEditDia.value = fechaFormato
  horaEntradaEditDia.value = ''
  horaSalidaEditDia.value = ''

  dlgEditarDiaMasivo.value = true
}

async function guardarEditarDiaMasivo() {
  if (!horaEntradaEditDia.value || !horaSalidaEditDia.value) {
    alert('⚠️ Ingresa hora de entrada y salida')
    return
  }

  guardandoDiaMasivo.value = true
  try {
    const emps = empleadosParaCcosto(ccostoEditDia.value.codigo)
    const fecha = addDays(semanaActual.value.semana_inicio, offsetEditDia.value)

    for (const emp of emps) {
      const t = getTurnoCcosto(emp.id, semanaActual.value.semana_inicio, offsetEditDia.value, ccostoEditDia.value.codigo)

      // Calcular horas
      const [h1, m1] = horaEntradaEditDia.value.split(':').map(Number)
      const [h2, m2] = horaSalidaEditDia.value.split(':').map(Number)
      let minutos = (h2 * 60 + m2) - (h1 * 60 + m1)
      if (minutos < 0) minutos += 24 * 60
      const horas = parseFloat((minutos / 60).toFixed(2))

      if (t && !t.es_dia_libre) {
        // Editar turno existente
        await api.put(`/nomina/semanas/detalle/${t.id}`, {
          ...t,
          real_inicio: horaEntradaEditDia.value,
          real_fin: horaSalidaEditDia.value,
          real_horas: horas
        })
      } else if (!t) {
        // Crear nuevo turno si no existe
        await api.post('/nomina/semanas/detalle', {
          semana_id: semanaActual.value.id,
          empleado_id: emp.id,
          fecha,
          real_inicio: horaEntradaEditDia.value,
          real_fin: horaSalidaEditDia.value,
          real_horas: horas,
          ccosto: ccostoEditDia.value.codigo,
          es_dia_libre: false,
          ausencia_tipo: '',
          notas: ''
        })
      }
    }

    dlgEditarDiaMasivo.value = false
    await cargarDetalle()
  } catch(e) {
    alert('❌ Error: ' + (e?.response?.data?.error || e.message))
  } finally { guardandoDiaMasivo.value = false }
}

onMounted(cargarSemanas)
</script>

<style scoped>
.nom-wrap { display: flex; flex-direction: column; gap: 12px; }
.hs-semana-info { font-size: 12px; color: rgba(var(--v-theme-on-surface),0.6); display: flex; align-items: center; gap: 8px; }
.nom-card { background: rgb(var(--v-theme-surface)); border: 1px solid rgba(var(--v-theme-on-surface),0.07); border-radius: 0 0 12px 12px; overflow: hidden; }

.estado-badge { display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 10px; border-radius: 999px; font-size: 10.5px; font-weight: 700; letter-spacing: .08em; margin-left: 6px; }
.estado-badge::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.estado-borrador  { background: var(--rm-accent-wash); color: #9A6A00; box-shadow: inset 0 0 0 1px rgba(200,138,0,.25); }
.estado-publicado { background: var(--success-wash); color: var(--success); }
.estado-cerrado   { background: var(--error-wash); color: var(--error); }

/* Bloque por ccosto */
.ccosto-bloque { display: flex; flex-direction: column; gap: 0 !important; margin-bottom: 20px; }
.ccosto-titulo-bar {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 16px;
  background: rgba(var(--v-theme-on-surface),0.04);
  border: 1px solid rgba(var(--v-theme-on-surface),0.07);
  border-bottom: none;
  border-radius: 12px 12px 0 0;
}
.ccosto-dot { width: 4px; height: 18px; border-radius: 2px; background: linear-gradient(180deg,#FFCB3D,#C88A00); box-shadow: 0 0 8px rgba(255,184,0,.45); flex-shrink: 0; }
.ccosto-nombre { font-size: 13px; font-weight: 600; color: rgb(var(--v-theme-on-surface)); }
.ccosto-codigo { font-size: 10px; font-weight: 700; color: #FFB800; background: #171717; padding: 2px 8px; border-radius: 999px; font-family: var(--font-numeric); }
.ccosto-resumen { font-size: 11px; color: rgba(var(--v-theme-on-surface),0.4); margin-left: auto; }
.ccosto-vacio { padding: 20px; text-align: center; color: rgba(var(--v-theme-on-surface),0.3); font-size: 12px; display: flex; flex-direction: column; align-items: center; gap: 6px; }

/* Schedule grid */
.semana-grid { display: grid; }
.sg-header-emp, .sg-header-dia {
  padding: 8px; text-align: center;
  font-size: 10px; font-weight: 600; letter-spacing: 0.5px; text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface),0.4);
  background: rgba(var(--v-theme-on-surface),0.04);
  border-bottom: 1px solid rgba(var(--v-theme-on-surface),0.08);
  border-right: 1px solid rgba(var(--v-theme-on-surface),0.06);
}
.sg-header-emp { text-align: left; padding-left: 14px; }
.sg-dia-nombre { font-weight: 600; }
.sg-dia-fecha  { font-size: 9px; color: rgba(var(--v-theme-on-surface),0.3); margin-top: 1px; }
.sg-emp-cell {
  display: flex; flex-direction: column; justify-content: center; padding: 8px 12px;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface),0.06);
  border-right: 1px solid rgba(var(--v-theme-on-surface),0.06);
  background: rgba(var(--v-theme-on-surface),0.02);
  min-width: 0;
}
.sg-emp-nombre { font-size: 11px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sg-emp-badge  { font-size: 9px; font-weight: 600; padding: 1px 5px; border-radius: 3px; margin-top: 2px; align-self: flex-start; }
.badge-w2   { background: var(--indigo-wash); color: var(--indigo); }
.badge-1099 { background: var(--gold-wash); color: var(--gold); }
.badge-retirado { background: rgba(212, 80, 106, .14); color: #c0392b; margin-left: 4px; }
.hs-aviso-retirados { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 0 0 14px; padding: 10px 14px; border-radius: 10px;
  border: 1px solid rgba(212, 80, 106, .45); background: rgba(212, 80, 106, .08); font-size: 13px; }
.hs-aviso-txt { flex: 1; min-width: 260px; line-height: 1.5; }
.hs-aviso-emp { display: inline-block; margin: 2px 8px 0 0; padding: 1px 8px; border-radius: 999px; background: rgba(212, 80, 106, .14); font-weight: 600; }
.sg-turno-cell {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface),0.06);
  border-right: 1px solid rgba(var(--v-theme-on-surface),0.06);
  padding: 5px 4px; text-align: center; cursor: pointer;
  transition: background 0.12s; min-height: 52px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
}
.sg-turno-cell:hover { background: var(--indigo-wash); }
.sg-turno-horas { font-size: 9px; font-weight: 600; color: var(--indigo); line-height: 1.3; }
.sg-turno-total { font-size: 11px; font-weight: 600; margin-top: 1px; }
.ajustado { color: var(--warning); }
.sg-libre     { font-size: 10px; color: rgba(var(--v-theme-on-surface),0.3); }
.sg-sin-turno { font-size: 20px; color: rgba(var(--v-theme-on-surface),0.12); }

/* Footer */
.sg-footer-simple { display: flex; align-items: center; justify-content: flex-end; padding: 8px 14px; border-top: 1px solid rgba(var(--v-theme-on-surface),0.07); background: rgba(var(--v-theme-on-surface),0.02); }

/* Dialog agregar empleado */
.emp-list { max-height: 320px; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
.emp-list-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 12px; border-radius: 8px; cursor: pointer;
  border: 1px solid rgba(var(--v-theme-on-surface),0.08); transition: background 0.12s;
}
.emp-list-item:hover { background: var(--indigo-wash); border-color: var(--indigo); }

.drw-select { height: 34px; padding: 0 8px; border-radius: 7px; border: 1px solid rgba(var(--v-theme-on-surface),0.15); background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-on-surface)); font-size: 12px; outline: none; }
.drw-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.drw-field { display: flex; flex-direction: column; gap: 4px; }
.drw-field label { font-size: 10px; font-weight: 600; color: rgba(var(--v-theme-on-surface),0.5); text-transform: uppercase; }
.drw-input { height: 34px; padding: 0 8px; border-radius: 7px; border: 1px solid rgba(var(--v-theme-on-surface),0.15); background: rgba(var(--v-theme-on-surface),0.03); color: rgb(var(--v-theme-on-surface)); font-size: 12px; outline: none; width: 100%; box-sizing: border-box; }
.mt-3 { margin-top: 12px; } .mb-3 { margin-bottom: 12px; } .mt-2 { margin-top: 8px; } .pt-2 { padding-top: 8px !important; } .pb-2 { padding-bottom: 8px !important; } .pt-0 { padding-top: 0 !important; }
.cfg-edit-check { display: flex; align-items: center; gap: 6px; font-size: 12px; cursor: pointer; }
.horas-calculadas { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--success); font-weight: 600; padding: 6px 10px; background: var(--success-wash); border-radius: 8px; }
/* Resumen de horas */
.resumen-card { border-radius: 14px !important; overflow: hidden; }
.resumen-titulo { padding: 14px 18px; font-size: 11px; font-weight: 600; letter-spacing: 0.8px; color: rgba(var(--v-theme-on-surface),0.5); border-bottom: 1px solid rgba(var(--v-theme-on-surface),0.07); display: flex; align-items: center; }
.resumen-tabla { width: 100%; border-collapse: collapse; font-size: 12px; }
.resumen-tabla th { padding: 8px 12px; font-size: 10px; font-weight: 600; letter-spacing: 0.5px; color: rgba(var(--v-theme-on-surface),0.4); text-transform: uppercase; background: rgba(var(--v-theme-on-surface),0.03); border-bottom: 1px solid rgba(var(--v-theme-on-surface),0.07); }
.resumen-tabla td { padding: 10px 12px; border-bottom: 1px solid rgba(var(--v-theme-on-surface),0.05); }
.resumen-tabla tbody tr:hover { background: rgba(var(--v-theme-on-surface),0.03); }
.row-ot { background: var(--error-wash) !important; }
.resumen-nombre { font-weight: 600; }
.resumen-empresa { font-size: 10px; color: rgba(var(--v-theme-on-surface),0.4); margin-left: 6px; font-weight: 400; }
.resumen-reg   { color: var(--success); font-weight: 600; }
.resumen-total { font-weight: 600; }
.resumen-rate  { color: rgba(var(--v-theme-on-surface),0.6); font-size: 11px; }
.resumen-fijo  { font-size: 10px; background: var(--indigo-wash); color: var(--indigo); padding: 2px 6px; border-radius: 4px; font-weight: 600; }
.resumen-pagar { font-weight: 600; color: var(--success); font-size: 13px; }
.ta-c { text-align: center; }
.ot-badge { background: var(--error-wash); color: var(--error); font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 5px; }
.ccosto-chip { display: inline-block; font-size: 9px; font-weight: 600; background: rgba(var(--v-theme-on-surface),0.08); color: rgba(var(--v-theme-on-surface),0.5); padding: 1px 5px; border-radius: 3px; margin: 1px 2px; }
.resumen-footer td { padding: 10px 12px; font-size: 12px; background: rgba(var(--v-theme-on-surface),0.04); border-top: 2px solid rgba(var(--v-theme-on-surface),0.1); }

.d-flex { display: flex; } .align-center { align-items: center; } .justify-space-between { justify-content: space-between; }
.mr-1 { margin-right: 4px; } .pa-3 { padding: 12px; } .pa-4 { padding: 16px; }
</style>
