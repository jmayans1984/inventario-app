<template>
  <MainLayout>
    <div class="gi-container lista-std gi-std">

      <PageHeader
        title="Gestión de Inventario"
        description="Registro de entradas, salidas y traslados de productos"
        :crumbs="['Almacén', 'Procesos', 'Gestión de Inventario']"
      >
        <template #actions>
          <v-btn color="secondary" variant="flat" size="small" prepend-icon="mdi-clipboard-text-clock-outline" @click="abrirHistorial">
            Historial / Editar
          </v-btn>
        </template>
      </PageHeader>

      <!-- BANNER DE MODO EDICIÓN -->
      <v-alert
        v-if="modoEdicion"
        type="warning"
        variant="tonal"
        density="compact"
        class="mb-3"
        border="start"
        :icon="false"
      >
        <div class="d-flex align-center justify-space-between gap-2 flex-wrap">
          <div>
            <v-icon size="16" class="mr-1">mdi-pencil-circle</v-icon>
            <strong>Editando movimiento:</strong>
            {{ formatFecha(editKey.orig_fecha) }} · {{ editKey.orig_tipo_fe }} · {{ editKey.orig_ccosto_nombre }}
            <span v-if="editKey.orig_cc_relacion"> → {{ editKey.orig_cc_relacion_nombre }}</span>
          </div>
          <v-btn size="x-small" variant="text" @click="cancelarEdicion">Cancelar edición</v-btn>
        </div>
      </v-alert>

      <!-- FORMULARIO DE CABECERA -->
      <div class="gi-form-card">
        <div class="gi-sec-head">
          <span class="gi-sec-num">1</span>
          <div>
            <div class="gi-sec-title">Datos del movimiento</div>
            <div class="gi-sec-sub">Elige el tipo de operación, la fecha y el centro de costo</div>
          </div>
        </div>

        <v-row dense>
          <!-- TIPO DE OPERACIÓN -->
          <v-col cols="12" sm="6" md="3">
            <v-select
              :model-value="tipoOp"
              :items="TIPOS"
              item-title="corto"
              item-value="value"
              label="Tipo de operación *"
              variant="outlined"
              density="compact"
              hide-details="auto"
              :error-messages="errTipo"
              :prepend-inner-icon="tipoSel ? tipoSel.icon : 'mdi-swap-horizontal'"
              @update:model-value="v => { tipoOp = v; ccDestino = null; errTipo = '' }"
            >
              <template #item="{ props, item }">
                <v-list-item v-bind="props" :title="item.raw.corto" :subtitle="item.raw.desc">
                  <template #prepend>
                    <v-icon :color="item.raw.color" class="mr-2">{{ item.raw.icon }}</v-icon>
                  </template>
                </v-list-item>
              </template>
            </v-select>
          </v-col>

          <!-- FECHA -->
          <v-col cols="12" sm="6" md="2">
            <CampoFecha
              v-model="fecha"
              label="Fecha *"
              variant="outlined"
              density="compact"
              hide-details="auto"
              :error-messages="errFecha"
            />
          </v-col>

          <!-- CC ORIGEN -->
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="ccOrigen"
              :items="ccostos"
              item-title="nombre"
              item-value="codigo"
              :label="tipoOp === 'TRASLADO' ? 'CC Origen *' : 'Centro de Costo *'"
              prepend-inner-icon="mdi-store-outline"
              variant="outlined"
              density="compact"
              hide-details="auto"
              :error-messages="errCcOrigen"
            />
          </v-col>

          <!-- CC DESTINO (solo traslado) -->
          <v-col v-if="tipoOp === 'TRASLADO'" cols="12" sm="5" md="3">
            <v-select
              v-model="ccDestino"
              :items="ccostos.filter(c => c.codigo !== ccOrigen)"
              item-title="nombre"
              item-value="codigo"
              label="CC Destino *"
              prepend-inner-icon="mdi-arrow-right-bold-circle-outline"
              variant="outlined"
              density="compact"
              hide-details="auto"
              :error-messages="errCcDestino"
            />
          </v-col>

          <!-- OBSERVACIONES -->
          <v-col cols="12" :sm="12" :md="tipoOp === 'TRASLADO' ? 12 : 4">
            <v-text-field
              :model-value="observaciones.toUpperCase()"
              @update:model-value="observaciones = $event.toUpperCase()"
              label="Observaciones"
              prepend-inner-icon="mdi-text"
              variant="outlined"
              density="compact"
              hide-details
              maxlength="120"
              placeholder="Descripción del movimiento..."
            />
          </v-col>
        </v-row>
      </div>

      <!-- GRID DE PRODUCTOS -->
      <div class="gi-grid-card">

        <!-- Barra superior del grid -->
        <div class="gi-grid-header">
          <div class="gi-sec-head gi-sec-head--grid">
            <span class="gi-sec-num">2</span>
            <div>
              <div class="gi-sec-title">Productos del movimiento</div>
              <div class="gi-sec-sub">Escribe la cantidad · Enter pasa al siguiente</div>
            </div>
          </div>
          <div class="gi-grid-tools">
            <span v-if="ccOrigen && !loadingProductos" class="gi-pill">
              {{ productos.length }} productos
            </span>
            <span v-if="productosConCantidad > 0" class="gi-pill gi-pill--on">
              <v-icon size="13">mdi-check</v-icon>{{ productosConCantidad }} con cantidad
            </span>
            <v-text-field
              v-model="busquedaProducto"
              density="compact"
              variant="outlined"
              hide-details
              clearable
              placeholder="Buscar por código o nombre..."
              prepend-inner-icon="mdi-magnify"
              class="gi-search"
            />
            <v-btn variant="tonal" size="small" color="primary" prepend-icon="mdi-camera-outline" @click="abrirOcr" style="display:none">
              Leer foto
            </v-btn>
            <v-btn
              v-if="filtroActivo === 'punto_venta'"
              variant="flat"
              size="small"
              color="secondary"
              prepend-icon="mdi-warehouse"
              @click="abrirProductosBodega"
            >
              Bodega Maestra
            </v-btn>
            <v-btn variant="outlined" size="small" color="error" prepend-icon="mdi-eraser" :disabled="productosConCantidad === 0" @click="limpiarCantidades">
              Limpiar
            </v-btn>
          </div>
        </div>

      <!-- ═══════════ DIALOG OCR ═══════════ -->
      <v-dialog transition="rm-dialog" v-model="dlgOcr" max-width="860" scrollable>
        <v-card rounded="xl">
          <!-- Header -->
          <div class="ocr-dlg-header">
            <div class="d-flex align-center gap-3">
              <div class="ocr-icon-wrap"><v-icon size="20" color="white">mdi-text-recognition</v-icon></div>
              <div>
                <div class="ocr-dlg-title">IMPORTAR POR FOTO / OCR</div>
                <div class="ocr-dlg-sub">Fotografía la remisión o lista de entrega</div>
              </div>
            </div>
            <v-btn icon size="small" variant="text" @click="cerrarOcr"><v-icon>mdi-close</v-icon></v-btn>
          </div>

          <!-- Stepper visual -->
          <div class="ocr-steps">
            <div class="ocr-step" :class="{ active: ocrPaso === 1, done: ocrPaso > 1 }">
              <div class="ocr-step-num">{{ ocrPaso > 1 ? '✓' : '1' }}</div>
              <span>Capturar</span>
            </div>
            <div class="ocr-step-line" :class="{ done: ocrPaso > 1 }" />
            <div class="ocr-step" :class="{ active: ocrPaso === 2, done: ocrPaso > 2 }">
              <div class="ocr-step-num">{{ ocrPaso > 2 ? '✓' : '2' }}</div>
              <span>Procesar</span>
            </div>
            <div class="ocr-step-line" :class="{ done: ocrPaso > 2 }" />
            <div class="ocr-step" :class="{ active: ocrPaso === 3 }">
              <div class="ocr-step-num">3</div>
              <span>Revisar</span>
            </div>
          </div>

          <v-card-text class="pa-5">

            <!-- ── PASO 1: Captura ── -->
            <div v-if="ocrPaso === 1">
              <div
                class="ocr-dropzone"
                :class="{ 'ocr-dropzone--preview': ocrPreview }"
                @click="$refs.ocrFileInput.click()"
                @dragover.prevent
                @drop.prevent="onOcrDrop"
              >
                <img v-if="ocrPreview" :src="ocrPreview" class="ocr-img-preview" alt="preview" />
                <div v-else class="ocr-dropzone-inner">
                  <v-icon size="48" color="primary" class="mb-3">mdi-image-plus</v-icon>
                  <p class="ocr-drop-txt">Haz clic o arrastra la foto aquí</p>
                  <p class="ocr-drop-sub">JPG, PNG, WEBP · también puedes usar la cámara</p>
                  <v-btn class="mt-4" color="primary" variant="tonal" size="small" prepend-icon="mdi-camera">
                    Abrir cámara
                  </v-btn>
                </div>
              </div>

              <!-- Inputs ocultos -->
              <input ref="ocrFileInput" type="file" accept="image/*" style="display:none"
                @change="onOcrFile" />

              <div v-if="ocrPreview" class="d-flex gap-2 mt-3 justify-center">
                <v-btn variant="tonal" color="grey" size="small" prepend-icon="mdi-refresh"
                  @click="ocrPreview=''; ocrImagen=null">
                  Cambiar imagen
                </v-btn>
                <v-btn color="primary" variant="flat" size="small" prepend-icon="mdi-text-recognition"
                  @click="procesarOcr">
                  Procesar OCR
                </v-btn>
              </div>

              <v-alert type="info" variant="tonal" density="compact" class="mt-4" icon="mdi-lightbulb-outline">
                <strong>Consejo:</strong> Fotografía la remisión de frente, con buena luz y sin sombras.
                Funciona mejor con texto impreso que con manuscrito.
              </v-alert>
            </div>

            <!-- ── PASO 2: Procesando ── -->
            <div v-if="ocrPaso === 2" class="ocr-processing">
              <v-icon size="56" color="primary" class="mb-4">mdi-text-recognition</v-icon>
              <p class="ocr-proc-txt">Reconociendo texto...</p>
              <v-progress-linear :model-value="ocrProgreso" color="primary" height="8" rounded class="mt-4" style="max-width:400px" />
              <p class="ocr-proc-sub mt-2">{{ ocrProgreso }}% completado</p>
            </div>

            <!-- ── PASO 3: Revisión ── -->
            <div v-if="ocrPaso === 3">
              <div class="ocr-review-header">
                <div class="ocr-review-stats">
                  <v-chip color="primary" size="small" variant="tonal" prepend-icon="mdi-format-list-bulleted">
                    {{ ocrItems.length }} líneas detectadas
                  </v-chip>
                  <v-chip color="success" size="small" variant="tonal" prepend-icon="mdi-check-circle">
                    {{ ocrItems.filter(i => i.productoEdit).length }} coincidencias
                  </v-chip>
                  <v-chip color="warning" size="small" variant="tonal" prepend-icon="mdi-alert">
                    {{ ocrItems.filter(i => !i.productoEdit).length }} sin coincidencia
                  </v-chip>
                </div>
                <v-btn variant="text" size="small" prepend-icon="mdi-arrow-left" @click="ocrPaso=1">
                  Nueva foto
                </v-btn>
              </div>

              <div v-if="ocrItems.length === 0" class="ocr-empty">
                <v-icon size="40" color="warning">mdi-text-search</v-icon>
                <p>No se detectaron productos. Intenta con otra foto.</p>
              </div>

              <table v-else class="ocr-table">
                <thead>
                  <tr>
                    <th>TEXTO OCR</th>
                    <th>PRODUCTO DEL SISTEMA</th>
                    <th style="width:100px">CANTIDAD</th>
                    <th style="width:90px">CONFIANZA</th>
                    <th style="width:44px"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, i) in ocrItems" :key="i"
                    :class="{ 'ocr-row-ok': item.productoEdit, 'ocr-row-warn': !item.productoEdit }">
                    <td class="ocr-td-raw">{{ item.textoOcr }}</td>
                    <td class="ocr-td-prod">
                      <v-autocomplete
                        v-model="item.productoEdit"
                        :items="productosConControl"
                        item-title="nombre"
                        return-object
                        variant="outlined"
                        density="compact"
                        hide-details
                        clearable
                        placeholder="Seleccionar producto..."
                        style="min-width:200px"
                      />
                    </td>
                    <td class="ocr-td-cant">
                      <input v-model.number="item.cantidadEdit" type="number" min="0" step="0.01"
                        class="ocr-cant-input" />
                    </td>
                    <td class="ocr-td-conf">
                      <v-chip
                        :color="item.confianza >= 0.7 ? 'success' : item.confianza >= 0.4 ? 'warning' : 'error'"
                        size="x-small" variant="tonal">
                        {{ item.productoEdit ? Math.round(item.confianza * 100) + '%' : 'Manual' }}
                      </v-chip>
                    </td>
                    <td>
                      <v-btn icon size="x-small" variant="text" color="error"
                        @click="ocrItems.splice(i, 1)">
                        <v-icon size="14">mdi-delete-outline</v-icon>
                      </v-btn>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </v-card-text>

          <!-- Footer del dialog -->
          <v-divider />
          <v-card-actions class="pa-4 d-flex gap-2">
            <v-btn variant="text" @click="cerrarOcr">Cancelar</v-btn>
            <v-spacer />
            <v-btn v-if="ocrPaso === 3 && ocrItems.some(i => i.productoEdit && i.cantidadEdit > 0)"
              color="primary" variant="flat" rounded="lg" prepend-icon="mdi-table-arrow-down"
              @click="aplicarOcr">
              Aplicar al Grid ({{ ocrItems.filter(i => i.productoEdit && i.cantidadEdit > 0).length }} productos)
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ═══════════ DIALOG PRODUCTOS BODEGA MAESTRA ═══════════ -->
      <v-dialog transition="rm-dialog" v-model="dlgProductosBodega" max-width="620" scrollable>
        <v-card rounded="xl">
          <div class="ocr-dlg-header gi-dlg-dark">
            <div class="d-flex align-center gap-3">
              <div class="ocr-icon-wrap"><v-icon size="20" color="white">mdi-warehouse</v-icon></div>
              <div>
                <div class="ocr-dlg-title">PRODUCTOS DE BODEGA MAESTRA</div>
                <div class="ocr-dlg-sub">Toca un producto para ubicarlo en el grid</div>
              </div>
            </div>
            <v-btn icon size="small" variant="text" @click="dlgProductosBodega=false"><v-icon color="white">mdi-close</v-icon></v-btn>
          </div>
          <v-card-text class="pa-4">
            <v-text-field
              v-model="buscarProductoPopup"
              density="compact"
              variant="outlined"
              hide-details
              clearable
              autofocus
              placeholder="Buscar producto..."
              prepend-inner-icon="mdi-magnify"
              class="mb-3"
            />
            <div v-if="productosBodegaAgrupados.length === 0" class="text-center pa-6" style="color:rgba(var(--v-theme-on-surface),.4)">
              <v-icon size="32">mdi-package-variant-closed</v-icon>
              <p style="margin:6px 0 0;font-size:13px">Sin resultados</p>
            </div>
            <div v-else style="max-height:55vh;overflow-y:auto">
              <div v-for="grupo in productosBodegaAgrupados" :key="grupo.key" class="mb-2">
                <div class="popup-grupo-header">{{ grupo.nombre }}</div>
                <div
                  v-for="p in grupo.items"
                  :key="p.codigo"
                  class="popup-prod-item"
                  @click="seleccionarProductoPopup(p)"
                >
                  <span class="badge-cod">{{ p.codigo }}</span>
                  <span class="popup-prod-nombre">{{ p.nombre }}</span>
                  <span class="badge-und">{{ p.und }}</span>
                </div>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-dialog>

        <!-- Sin CC seleccionado -->
        <div v-if="!ccOrigen" class="gi-loading">
          <v-icon size="36" color="rgba(var(--v-theme-on-surface),.2)">mdi-store-search-outline</v-icon>
          <span class="ml-3" style="font-size:13px;color:rgba(var(--v-theme-on-surface),.4)">Selecciona un Centro de Costo para cargar los productos</span>
        </div>

        <!-- Loading -->
        <div v-else-if="loadingProductos" class="gi-loading">
          <v-progress-circular indeterminate color="primary" size="32" />
          <span class="ml-3" style="font-size:13px;color:rgba(var(--v-theme-on-surface),.5)">Cargando productos...</span>
        </div>

        <!-- Error carga -->
        <div v-else-if="errorProductos" class="gi-loading">
          <v-icon color="error" size="28">mdi-alert-circle</v-icon>
          <span class="ml-2" style="font-size:13px;color:#ef4444">{{ errorProductos }}</span>
          <v-btn variant="text" size="small" class="ml-3" @click="cargarProductos">Reintentar</v-btn>
        </div>

        <!-- Tabla agrupada -->
        <table v-else-if="ccOrigen" class="gi-table">
          <thead>
            <tr>
              <th class="th-cod">CÓDIGO</th>
              <th class="th-nom">PRODUCTO</th>
              <th class="th-und">UND</th>
              <th class="th-cant">CANTIDAD</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="productosAgrupados.length === 0">
              <tr>
                <td colspan="4" class="gi-empty">
                  <v-icon size="32" style="color:rgba(var(--v-theme-on-surface),.2)">mdi-inbox-outline</v-icon>
                  <p style="color:rgba(var(--v-theme-on-surface),.4);margin:6px 0 0;font-size:13px">
                    {{ busquedaProducto ? 'Sin resultados para la búsqueda' : 'No hay productos con control de inventario registrados' }}
                  </p>
                </td>
              </tr>
            </template>

            <template v-for="grupo in productosAgrupados" :key="grupo.key">
              <!-- CABECERA DE GRUPO -->
              <tr class="gi-grupo-row">
                <td colspan="4" class="gi-grupo-cell">
                  <span class="gi-grupo-bar" />
                  <span class="gi-grupo-name">{{ grupo.nombre }}</span>
                  <span class="gi-grupo-count">{{ grupo.items.length }}</span>
                  <span v-if="cantGrupo(grupo)" class="gi-grupo-cant">{{ cantGrupo(grupo) }} con cantidad</span>
                </td>
              </tr>

              <!-- FILAS DE PRODUCTOS -->
              <tr
                v-for="p in grupo.items"
                :key="p.codigo"
                :data-codigo="p.codigo"
                class="gi-prod-row"
                :class="{ 'gi-prod-highlighted': getCantidad(p.codigo) !== 0 }"
                :data-foco="hoveredRow === p.codigo ? '1' : null"
                @focusin="hoveredRow = p.codigo"
                @focusout="hoveredRow = null"
              >
                <td><span class="badge-cod">{{ p.codigo }}</span></td>
                <td class="td-nom">
                  {{ p.nombre }}
                  <div v-if="p.descripcion" class="td-desc">{{ p.descripcion }}</div>
                </td>
                <td><span class="badge-und">{{ p.und }}</span></td>
                <td class="td-cant">
                  <input
                    :value="getCantidad(p.codigo) || ''"
                    type="text"
                    inputmode="decimal"
                    class="gi-cant-input"
                    :class="{ 'gi-cant-active': getCantidad(p.codigo) !== null && getCantidad(p.codigo) !== 0 }"
                    placeholder="0"
                    @input="setCantidad(p.codigo, $event.target.value)"
                    @keydown.enter.prevent="siguienteInput($event)"
                  />
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <!-- FOOTER -->
      <div class="gi-footer">
        <div class="gi-footer-info">
          <span class="gi-footer-tipo" :style="{ '--tc': tipoSel ? tipoSel.color : '#71717A' }">
            <v-icon size="16">{{ tipoSel ? tipoSel.icon : 'mdi-help-circle-outline' }}</v-icon>
            {{ tipoSel ? tipoSel.corto : 'Sin tipo' }}
          </span>
          <div class="gi-footer-txt">
            <div class="gi-footer-main">
              <template v-if="productosConCantidad === 0">Ingresa cantidades para los productos</template>
              <template v-else>
                <strong>{{ productosConCantidad }}</strong> producto{{ productosConCantidad !== 1 ? 's' : '' }}
                · <strong>{{ totalUnidades }}</strong> unidades
              </template>
            </div>
            <div class="gi-footer-sub">
              {{ fmtFecha(fecha) }}<template v-if="ccOrigen"> · {{ nombreCcOrigen }}</template><template v-if="tipoOp === 'TRASLADO' && ccDestino"> → {{ nombreCcDestino }}</template>
            </div>
          </div>
        </div>
        <div class="gi-footer-btns">
          <v-btn variant="outlined" color="error" :disabled="guardando" prepend-icon="mdi-refresh" @click="resetTodo">Limpiar todo</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            class="gi-btn-guardar"
            :prepend-icon="modoEdicion ? 'mdi-content-save-edit' : 'mdi-content-save'"
            :loading="guardando"
            :disabled="productosConCantidad === 0"
            @click="guardar()"
          >
            {{ modoEdicion ? 'Actualizar Movimiento' : 'Guardar Movimiento' }}
          </v-btn>
        </div>
      </div>

      <!-- Alerta de error inline -->
      <v-alert v-if="errorGuardar" type="error" variant="tonal" density="compact" class="mt-3" closable @click:close="errorGuardar=''">
        {{ errorGuardar }}
      </v-alert>

      <!-- ══════════════ DIALOG DE ÉXITO ══════════════ -->
      <v-dialog transition="rm-dialog" v-model="dlgExito" max-width="420">
        <v-card rounded="lg">
          <v-card-text class="pa-6" style="text-align:center">
            <v-icon size="56" color="success" class="mb-3">mdi-check-circle</v-icon>
            <div style="font-size:18px;font-weight:600;color:#10b981;margin-bottom:8px">¡Guardado correctamente!</div>
            <div style="font-size:13px;color:rgba(var(--v-theme-on-surface),.6)">{{ exitoMsg }}</div>
          </v-card-text>
          <v-divider />
          <v-card-actions class="pa-4">
            <v-btn color="primary" variant="tonal" prepend-icon="mdi-printer-outline" @click="imprimirMovimientoActual">
              Imprimir
            </v-btn>
            <v-spacer />
            <v-btn color="primary" variant="flat" @click="resetFormulario">Aceptar</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ══════════════ DIALOG DE CONFLICTO ══════════════ -->
      <v-dialog transition="rm-dialog" v-model="dlgConflicto" max-width="480">
        <v-card rounded="lg">
          <v-card-title class="dlg-title">
            <v-icon size="22" class="mr-2" color="warning">mdi-alert-circle</v-icon>
            Registros Existentes
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-5">
            <p style="font-size:14px;margin-bottom:12px">
              Ya existen <strong>{{ conflictCount }}</strong> registro(s) en inventario para:
            </p>
            <div class="conflict-info">
              <div class="conflict-row">
                <span class="conflict-label">Fecha</span>
                <span class="conflict-val">{{ fmtFecha(fecha) }}</span>
              </div>
              <div class="conflict-row">
                <span class="conflict-label">{{ tipoOp === 'TRASLADO' ? 'CC Origen' : 'Centro de Costo' }}</span>
                <span class="conflict-val">{{ nombreCcOrigen }}</span>
              </div>
              <div v-if="tipoOp === 'TRASLADO'" class="conflict-row">
                <span class="conflict-label">CC Destino</span>
                <span class="conflict-val">{{ nombreCcDestino }}</span>
              </div>
              <div class="conflict-row">
                <span class="conflict-label">Tipo</span>
                <span class="conflict-val">{{ tipoLabel }}</span>
              </div>
            </div>
            <p style="font-size:13px;margin-top:16px;color:rgba(var(--v-theme-on-surface),.7)">
              ¿Qué deseas hacer?
            </p>
          </v-card-text>
          <v-divider />
          <v-card-actions class="pa-4" style="flex-direction:column;gap:8px;align-items:stretch">
            <v-btn color="error" variant="elevated" prepend-icon="mdi-delete-sweep" :loading="guardando" @click="guardar('replace')">
              Eliminar registros previos y reemplazar
            </v-btn>
            <v-btn color="primary" variant="outlined" prepend-icon="mdi-plus-circle-outline" :loading="guardando" @click="guardar('add')">
              Adicionar a las cantidades existentes
            </v-btn>
            <v-btn variant="text" :disabled="guardando" @click="dlgConflicto=false">Cancelar</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ══════════════ DIALOG HISTORIAL / EDITAR ══════════════ -->
      <v-dialog transition="rm-dialog" v-model="dlgHistorial" max-width="780" scrollable>
        <v-card rounded="xl">

          <!-- Header -->
          <div class="gi-hist-head">
            <div class="d-flex align-center gap-3">
              <span class="gi-hist-icon"><v-icon size="20">mdi-clipboard-text-clock-outline</v-icon></span>
              <div>
                <div class="gi-hist-title">Historial de Movimientos</div>
                <div style="color:rgba(255,255,255,.75);font-size:12px">Últimos 60 días · selecciona uno para editar</div>
              </div>
            </div>
            <v-btn icon size="small" variant="text" color="white" @click="dlgHistorial=false">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </div>

          <!-- Filtro CC -->
          <div style="padding:12px 16px;border-bottom:1px solid rgba(var(--v-border-color),.12)">
            <v-select
              v-model="historialFiltroCC"
              :items="[{codigo:'',nombre:'Todos los centros de costo'},...ccostos]"
              item-title="nombre"
              item-value="codigo"
              label="Filtrar por centro de costo"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              @update:model-value="cargarHistorial"
            />
          </div>

          <v-card-text style="padding:0;max-height:60vh;overflow-y:auto">

            <!-- Loading -->
            <div v-if="historialLoading" class="d-flex justify-center align-center pa-8">
              <v-progress-circular indeterminate color="primary" />
            </div>

            <!-- Vacío -->
            <div v-else-if="!historialItems.length" class="pa-8 text-center" style="color:rgba(var(--v-theme-on-surface),.4)">
              <v-icon size="40" class="mb-2">mdi-inbox-outline</v-icon>
              <div style="font-size:14px">Sin movimientos registrados</div>
            </div>

            <!-- Lista -->
            <div v-else>
              <div
                v-for="(mov, i) in historialItems"
                :key="i"
                style="border-bottom:1px solid rgba(var(--v-border-color),.1);padding:12px 16px;display:flex;align-items:center;gap:12px"
              >
                <!-- Badge tipo -->
                <div style="flex-shrink:0;min-width:90px">
                  <v-chip
                    size="small"
                    :color="(TIPOS.find(t => t.value === mov.tipo_fe) || {}).color"
                    variant="flat"
                    label
                    style="font-size:10px;font-weight:600"
                  >
                    {{ mov.tipo_fe }}
                  </v-chip>
                  <div style="font-size:11px;color:rgba(var(--v-theme-on-surface),.5);margin-top:4px;font-family: var(--font-numeric)">
                    {{ fmtFecha(mov.fecha) }}
                  </div>
                </div>

                <!-- Info -->
                <div style="flex:1;min-width:0">
                  <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                    {{ mov.ccosto_nombre || mov.ccosto }}
                    <span v-if="mov.tipo_fe==='TRASLADO' && mov.cc_relacion" style="opacity:.7">
                      → {{ mov.cc_relacion_nombre || mov.cc_relacion }}
                    </span>
                  </div>
                  <div style="font-size:11px;color:rgba(var(--v-theme-on-surface),.5);margin-top:2px">
                    {{ mov.observaciones || '(sin observaciones)' }}
                    · {{ mov.productos?.length || 0 }} producto(s)
                  </div>
                  <!-- Productos -->
                  <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">
                    <v-chip
                      v-for="p in (mov.productos || []).slice(0,4)"
                      :key="p.codigo"
                      size="x-small"
                      variant="tonal"
                      color="grey"
                    >
                      {{ p.nombre }} · {{ p.cantidad }} {{ p.und }}
                    </v-chip>
                    <v-chip v-if="(mov.productos||[]).length > 4" size="x-small" variant="tonal" color="grey">
                      +{{ mov.productos.length - 4 }} más
                    </v-chip>
                  </div>
                </div>

                <!-- Botón editar -->
                <v-btn
                  size="small"
                  color="primary"
                  variant="flat"
                  prepend-icon="mdi-pencil"
                  style="flex-shrink:0"
                  @click="cargarParaEditar(mov)"
                >
                  Editar
                </v-btn>
              </div>
            </div>

          </v-card-text>
        </v-card>
      </v-dialog>

    </div>
  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import MainLayout from '../../components/layouts/MainLayout.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import { useAuthStore } from '../../stores/auth'
import api from '../../services/api'
import { formatFecha, fechaInputLocal } from '../../utils/formatters'

const auth    = useAuthStore()
const empresa = computed(() => auth.empresa)

// ── Tipos de operación ────────────────────────────────────────
const TIPOS = [
  { label: 'ENTRADA DE ALMACEN',       value: 'ENTRADA',  corto: 'Entrada',  desc: 'Ingreso de mercancía',   icon: 'mdi-tray-arrow-down',     color: '#16A34A' },
  { label: 'SALIDA DE ALMACEN',        value: 'SALIDA',   corto: 'Salida',   desc: 'Despacho o consumo',     icon: 'mdi-tray-arrow-up',       color: '#DC2626' },
  { label: 'SALIDA POR BAJA',          value: 'BAJA',     corto: 'Baja',     desc: 'Merma, daño o vencido',  icon: 'mdi-delete-alert-outline', color: '#C88A00' },
  { label: 'TRASLADO ENTRE ALMACENES', value: 'TRASLADO', corto: 'Traslado', desc: 'Entre centros de costo', icon: 'mdi-swap-horizontal-bold', color: '#171717' },
]

// ── Datos externos ────────────────────────────────────────────
const ccostos          = ref([])
const productos        = ref([])
const loadingProductos = ref(false)
const errorProductos   = ref('')
const bodegaMaestraCC  = ref(null)   // código del CC configurado como bodega maestra
const filtroActivo     = ref('')     // 'bodega' | 'punto_venta' | ''

// ── Campos del formulario (ref individuales, más confiables) ──
const fecha         = ref(fechaInputLocal())
const tipoOp        = ref(null)
const ccOrigen      = ref(null)
const ccDestino     = ref(null)
const observaciones = ref('')

// Errores validación
const errFecha     = ref('')
const errTipo      = ref('')
const errCcOrigen  = ref('')
const errCcDestino = ref('')

const tipoSel = computed(() => TIPOS.find(t => t.value === tipoOp.value) || null)

// ── Cantidades por producto ───────────────────────────────────
const cantidades  = ref({})   // { [codigo]: number }
const hoveredRow  = ref(null)

function getCantidad(codigo) {
  return cantidades.value[codigo] || 0
}
function setCantidad(codigo, val) {
  // Estados intermedios: el usuario aún está escribiendo el número
  // No actualizar cantidades para que Vue no borre lo que está escribiendo
  if (!val || val === '-' || val === '.' || val === ',' ||
      val === '-.' || val === '-,' ||
      val.endsWith('.') || val.endsWith(',')) return

  // Normalizar coma como separador decimal (ej: "1,5" → "1.5")
  const normalizado = val.replace(',', '.')
  const n = parseFloat(normalizado)

  const nuevo = { ...cantidades.value }
  if (isNaN(n) || n === 0) delete nuevo[codigo]
  else nuevo[codigo] = n
  cantidades.value = nuevo
}
function limpiarCantidades() {
  cantidades.value = {}
}

// Enter actúa como Tab — mueve al siguiente input de cantidad
function siguienteInput(event) {
  const inputs = Array.from(document.querySelectorAll('.gi-cant-input'))
  const idx    = inputs.indexOf(event.target)
  if (idx !== -1 && idx < inputs.length - 1) {
    inputs[idx + 1].focus()
    inputs[idx + 1].select()
  }
}

// ── Estado de guardado ────────────────────────────────────────
const guardando    = ref(false)
const errorGuardar = ref('')
const exitoMsg     = ref('')
const dlgExito     = ref(false)
const dlgConflicto = ref(false)
const conflictCount= ref(0)

// ── Modo edición ──────────────────────────────────────────────
const modoEdicion = ref(false)
const editKey     = ref({})   // { orig_fecha, orig_ccosto, orig_tipo_db, orig_tipo_fe, orig_cc_relacion, orig_observaciones, orig_ccosto_nombre, orig_cc_relacion_nombre }

// ── Historial ─────────────────────────────────────────────────
const dlgHistorial      = ref(false)
const historialItems    = ref([])
const historialLoading  = ref(false)
const historialFiltroCC = ref('')

// ── Computed ──────────────────────────────────────────────────
const nombreCcOrigen = computed(() => {
  const cc = ccostos.value.find(c => c.codigo === ccOrigen.value)
  return cc ? cc.nombre : ccOrigen.value
})

const nombreCcDestino = computed(() => {
  const cc = ccostos.value.find(c => c.codigo === ccDestino.value)
  return cc ? cc.nombre : ccDestino.value
})

const tipoLabel = computed(() => {
  const t = TIPOS.find(t => t.value === tipoOp.value)
  return t ? t.label : tipoOp.value
})

// Solo productos con control=SI, ya ordenados por el backend (g.codigo, p.nombre)
const productosConControl = computed(() =>
  productos.value.filter(p => p.control === 'SI')
)

const busquedaProducto = ref('')

const productosFiltrados = computed(() => {
  const q = busquedaProducto.value?.trim().toLowerCase()
  if (!q) return productos.value
  return productos.value.filter(p =>
    p.nombre?.toLowerCase().includes(q) || p.codigo?.toLowerCase().includes(q)
  )
})

const productosAgrupados = computed(() => {
  const mapa = new Map()
  // Usar productosFiltrados.value — el filtro (control/visible) ya se aplicó en cargarProductos()
  for (const p of productosFiltrados.value) {
    const key    = p.grupo || '__sin_grupo__'
    const nombre = p.grupo_nombre || 'Sin Grupo'
    if (!mapa.has(key)) mapa.set(key, { key, nombre, items: [] })
    mapa.get(key).items.push(p)
  }
  return Array.from(mapa.values())
})

// ── Popup "Productos de Bodega Maestra" ────────────────────────
const dlgProductosBodega        = ref(false)
const buscarProductoPopup       = ref('')
const productosBodegaMaestraCache = ref([])  // Cache separado: TODOS los control=SI

const productosBodegaAgrupados = computed(() => {
  const q = buscarProductoPopup.value?.trim().toLowerCase()
  const lista = !q
    ? productosBodegaMaestraCache.value
    : productosBodegaMaestraCache.value.filter(p =>
        p.nombre?.toLowerCase().includes(q) || p.codigo?.toLowerCase().includes(q)
      )
  const mapa = new Map()
  for (const p of lista) {
    const key    = p.grupo || '__sin_grupo__'
    const nombre = p.grupo_nombre || 'Sin Grupo'
    if (!mapa.has(key)) mapa.set(key, { key, nombre, items: [] })
    mapa.get(key).items.push(p)
  }
  return Array.from(mapa.values())
})

function abrirProductosBodega() {
  buscarProductoPopup.value = ''
  dlgProductosBodega.value  = true
}

function seleccionarProductoPopup(p) {
  dlgProductosBodega.value = false
  busquedaProducto.value   = ''

  // Agregar el producto al grid si no está ya
  if (!productos.value.find(prod => prod.codigo === p.codigo)) {
    productos.value = [...productos.value, p]
  }

  nextTick(() => {
    const el = document.querySelector(`[data-codigo="${p.codigo}"]`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.querySelector('.gi-cant-input')?.focus()
    }
  })
}

const totalUnidades = computed(() => {
  const t = Object.values(cantidades.value).reduce((a, v) => a + (parseFloat(v) || 0), 0)
  return Number(t.toFixed(2)).toLocaleString('en-US')
})
function cantGrupo(grupo) {
  return grupo.items.filter(p => getCantidad(p.codigo) !== 0).length
}

const productosConCantidad = computed(() =>
  Object.values(cantidades.value).filter(v => { const n = parseFloat(v); return !isNaN(n) && n !== 0 }).length
)

// ── Carga de datos (separadas para que un fallo no bloquee la otra) ──
async function cargarCcostos() {
  try {
    const res = await api.get('/ccostos', { params: { empresa: empresa.value } })
    // El endpoint devuelve { success, data: [...], total }
    ccostos.value = res.data?.data || res.data?.ccostos || []
  } catch (e) {
    console.error('Error cargando ccostos:', e)
  }
}

async function cargarProductos() {
  if (!ccOrigen.value) { productos.value = []; filtroActivo.value = ''; return }
  loadingProductos.value = true
  errorProductos.value   = ''
  try {
    const res = await api.get('/almacen/productos')
    const todos = res.data?.data || []

    // Cache todos los productos control=SI para el popup (independiente del CC)
    productosBodegaMaestraCache.value = todos.filter(p => p.control === 'SI')

    const esBodegaMaestra = bodegaMaestraCC.value && (String(bodegaMaestraCC.value) === String(ccOrigen.value))
    filtroActivo.value = esBodegaMaestra ? 'bodega' : 'punto_venta'

    console.log('Bodega Maestra:', bodegaMaestraCC.value, 'CC Origen:', ccOrigen.value, 'Es Bodega:', esBodegaMaestra)

    if (esBodegaMaestra) {
      productos.value = todos.filter(p => p.control === 'SI')
      console.log('Filtrando BODEGA MAESTRA - control=SI:', productos.value.length)
    } else {
      productos.value = todos.filter(p => p.visible_operacional === 'SI')
      console.log('Filtrando PUNTO DE VENTA - visible_operacional=SI:', productos.value.length)
    }
  } catch (e) {
    console.error('Error cargando productos:', e)
    errorProductos.value = e?.response?.data?.error || 'Error al cargar productos'
  } finally {
    loadingProductos.value = false
  }
}

// Recargar productos cada vez que cambie el CC origen
watch(ccOrigen, () => {
  cargarProductos()
})

// ── Validación ────────────────────────────────────────────────
function validar() {
  errFecha.value     = fecha.value    ? '' : 'Requerido'
  errTipo.value      = tipoOp.value   ? '' : 'Requerido'
  errCcOrigen.value  = ccOrigen.value ? '' : 'Requerido'
  errCcDestino.value = (tipoOp.value === 'TRASLADO' && !ccDestino.value) ? 'Requerido' : ''
  return !errFecha.value && !errTipo.value && !errCcOrigen.value && !errCcDestino.value
}

// ── Guardar ───────────────────────────────────────────────────
async function guardar(mode = 'new') {
  // En modo edición usamos PUT y saltamos la detección de conflicto
  if (modoEdicion.value) {
    await guardarEdicion()
    return
  }

  if (mode === 'new') {
    if (!validar()) return
    if (productosConCantidad.value === 0) return
  }

  guardando.value  = true
  errorGuardar.value = ''
  exitoMsg.value   = ''

  const productosPayload = Object.entries(cantidades.value)
    .map(([codigo, cantidad]) => ({ codigo, cantidad: parseFloat(cantidad) }))
    .filter(p => !isNaN(p.cantidad) && p.cantidad !== 0)

  try {
    const res = await api.post('/almacen/gestion-inventario', {
      empresa:          empresa.value,
      fecha:            fecha.value,
      tipo:             tipoOp.value,
      ccOrigen:         ccOrigen.value,
      ccOrigenNombre:   nombreCcOrigen.value,
      ccDestino:        ccDestino.value || null,
      ccDestinoNombre:  nombreCcDestino.value || null,
      observaciones:    observaciones.value,
      productos:     productosPayload,
      mode,
    })

    if (res.data?.conflict) {
      conflictCount.value = res.data.count || 0
      dlgConflicto.value  = true
      return
    }

    if (!res.data?.success) throw new Error(res.data?.error || 'Error al guardar')

    dlgConflicto.value = false
    exitoMsg.value = `${res.data.registros || productosPayload.length} registro(s) guardados en inventario`
    dlgExito.value = true
    limpiarCantidades()

  } catch (e) {
    errorGuardar.value = e?.response?.data?.error || e.message || 'Error al guardar'
  } finally {
    guardando.value = false
  }
}

async function guardarEdicion() {
  if (!validar()) return
  if (productosConCantidad.value === 0) return

  guardando.value    = true
  errorGuardar.value = ''

  const productosPayload = Object.entries(cantidades.value)
    .map(([codigo, cantidad]) => ({ codigo, cantidad: parseFloat(cantidad) }))
    .filter(p => !isNaN(p.cantidad) && p.cantidad !== 0)

  try {
    const res = await api.put('/almacen/gestion-inventario', {
      empresa:          empresa.value,
      // Llave original
      orig_fecha:           editKey.value.orig_fecha,
      orig_ccosto:          editKey.value.orig_ccosto,
      orig_tipo_db:         editKey.value.orig_tipo_db,
      orig_cc_relacion:     editKey.value.orig_cc_relacion || '',
      orig_observaciones:   editKey.value.orig_observaciones || '',
      // Nuevos valores
      fecha:            fecha.value,
      tipo:             tipoOp.value,
      ccOrigen:         ccOrigen.value,
      ccOrigenNombre:   nombreCcOrigen.value,
      ccDestino:        ccDestino.value || null,
      ccDestinoNombre:  nombreCcDestino.value || null,
      observaciones:    observaciones.value,
      productos:        productosPayload,
    })

    if (!res.data?.success) throw new Error(res.data?.error || 'Error al actualizar')

    modoEdicion.value  = false
    editKey.value      = {}
    exitoMsg.value     = `Movimiento actualizado · ${res.data.registros || productosPayload.length} registro(s)`
    dlgExito.value     = true
    limpiarCantidades()
  } catch (e) {
    errorGuardar.value = e?.response?.data?.error || e.message || 'Error al actualizar'
  } finally {
    guardando.value = false
  }
}

function cancelarEdicion() {
  modoEdicion.value = false
  editKey.value     = {}
  limpiarCantidades()
}

function resetFormulario() {
  cantidades.value       = {}
  busquedaProducto.value = ''
  tipoOp.value           = null
  ccOrigen.value         = null
  ccDestino.value        = null
  observaciones.value    = ''
  errFecha.value         = ''
  errTipo.value          = ''
  errCcOrigen.value      = ''
  errCcDestino.value     = ''
  errorGuardar.value     = ''
  exitoMsg.value         = ''
  dlgExito.value         = false
  modoEdicion.value      = false
  editKey.value          = {}
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function resetTodo() {
  fecha.value = fechaInputLocal()
  resetFormulario()
}

function imprimirMovimientoActual() {
  const productos = Object.entries(cantidades.value)
    .filter(([, cant]) => parseFloat(cant) > 0)
    .map(([codigo, cant]) => {
      const prod = productos.value.find(p => p.codigo === codigo)
      return { codigo, nombre: prod?.nombre || codigo, cantidad: cant, und: prod?.und || '' }
    })

  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Movimiento Inventario</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
        .header { text-align: center; margin-bottom: 30px; }
        .header h2 { margin: 0 0 4px; font-size: 20px; }
        .header p { margin: 2px 0; font-size: 13px; color: #666; }
        .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; font-size: 13px; }
        .meta-item { display: flex; flex-direction: column; }
        .meta-label { font-weight: 700; margin-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th { background: #f3f4f6; padding: 10px; text-align: left; font-size: 12px; font-weight: 700; border-bottom: 2px solid #d1d5db; }
        td { padding: 8px 10px; border-bottom: 1px solid #e5e7eb; }
        .total-row { font-weight: 700; background: #f9fafb; }
        .firma { display: flex; justify-content: space-around; margin-top: 40px; }
        .firma-item { text-align: center; }
        .firma-line { border-top: 1px solid #000; width: 140px; margin-top: 30px; }
        @media print { body { margin: 0; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h2>MOVIMIENTO DE INVENTARIO</h2>
        <p>${formatFecha(fecha.value)}</p>
      </div>

      <div class="meta">
        <div class="meta-item">
          <div class="meta-label">Tipo de Operación</div>
          <div>${tipoLabel.value}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Centro de Costo</div>
          <div>${nombreCcOrigen.value}${tipoOp.value === 'TRASLADO' ? ' → ' + nombreCcDestino.value : ''}</div>
        </div>
        ${observaciones.value ? `
        <div class="meta-item" style="grid-column: 1/-1">
          <div class="meta-label">Observaciones</div>
          <div>${observaciones.value}</div>
        </div>
        ` : ''}
      </div>

      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Producto</th>
            <th style="text-align:right">Cantidad</th>
            <th style="text-align:center">Unidad</th>
          </tr>
        </thead>
        <tbody>
          ${productos.map(p => `
            <tr>
              <td style="font-family:monospace;font-size:11px;color:#666">${p.codigo}</td>
              <td>${p.nombre}</td>
              <td style="text-align:right;font-weight:600">${parseFloat(p.cantidad).toFixed(0)}</td>
              <td style="text-align:center;font-size:12px">${p.und}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="firma">
        <div class="firma-item">
          <div class="firma-line"></div>
          <div style="font-size:12px;margin-top:8px">Responsable</div>
        </div>
        <div class="firma-item">
          <div class="firma-line"></div>
          <div style="font-size:12px;margin-top:8px">Supervisor</div>
        </div>
      </div>

      <script>window.onload=()=>{window.print();window.close();}<\/script>
    </body>
    </html>
  `

  const ventana = window.open('', '_blank')
  ventana.document.write(html)
  ventana.document.close()
}

// ── Historial ─────────────────────────────────────────────────
async function abrirHistorial() {
  dlgHistorial.value = true
  await cargarHistorial()
}

async function cargarHistorial() {
  historialLoading.value = true
  historialItems.value   = []
  try {
    const params = { empresa: empresa.value, dias: 60 }
    if (historialFiltroCC.value) params.ccosto = historialFiltroCC.value
    const res = await api.get('/almacen/movimientos-recientes', { params })
    historialItems.value = res.data?.data || []
  } catch (e) {
    console.error('Error cargando historial:', e)
  } finally {
    historialLoading.value = false
  }
}

async function cargarParaEditar(mov) {
  dlgHistorial.value = false

  // Guardar llave original
  editKey.value = {
    orig_fecha:              String(mov.fecha).substring(0, 10),
    orig_ccosto:             mov.ccosto,
    orig_ccosto_nombre:      mov.ccosto_nombre || mov.ccosto,
    orig_tipo_db:            mov.tipo_db,
    orig_tipo_fe:            mov.tipo_fe,
    orig_cc_relacion:        mov.cc_relacion  || '',
    orig_cc_relacion_nombre: mov.cc_relacion_nombre || mov.cc_relacion || '',
    orig_observaciones:      mov.observaciones || '',
  }

  // Pre-llenar el formulario
  // mov.fecha llega como ISO ("YYYY-MM-DDT00:00:00.000Z"); el input type="date" solo acepta "YYYY-MM-DD"
  fecha.value         = String(mov.fecha).substring(0, 10)
  tipoOp.value        = mov.tipo_fe === 'TRASLADO' ? 'TRASLADO'
                      : mov.tipo_fe === 'ENTRADA'  ? 'ENTRADA'
                      : mov.tipo_fe === 'BAJA'     ? 'BAJA'
                      :                              'SALIDA'
  ccOrigen.value      = mov.ccosto
  ccDestino.value     = mov.cc_relacion || null
  observaciones.value = mov.observaciones || ''

  // Esperar a que cargarProductos() reaccione al cambio de ccOrigen
  await new Promise(r => setTimeout(r, 300))

  // Rellenar cantidades
  const nuevasCantidades = {}
  for (const p of (mov.productos || [])) {
    nuevasCantidades[p.codigo] = p.cantidad
  }
  cantidades.value = nuevasCantidades

  modoEdicion.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(async () => {
  cargarCcostos()
  // Cargar bodega maestra UNA SOLA VEZ al iniciar
  try {
    const res = await api.get('/empresas/bodega-maestra')
    bodegaMaestraCC.value = res.data?.data?.bodega_maestra || null
  } catch(e) {
    console.error('Error cargando bodega maestra:', e)
  }
})

// ── OCR ────────────────────────────────────────────────────────
const dlgOcr      = ref(false)
const ocrPaso     = ref(1)
const ocrImagen   = ref(null)
const ocrPreview  = ref('')
const ocrProgreso = ref(0)
const ocrItems    = ref([])   // { textoOcr, productoEdit, cantidadEdit, confianza }

function abrirOcr() {
  dlgOcr.value      = true
  ocrPaso.value     = 1
  ocrImagen.value   = null
  ocrPreview.value  = ''
  ocrProgreso.value = 0
  ocrItems.value    = []
}

function cerrarOcr() {
  dlgOcr.value = false
}

function onOcrFile(e) {
  const f = e.target.files[0]
  if (!f) return
  ocrImagen.value  = f
  ocrPreview.value = URL.createObjectURL(f)
  e.target.value   = ''
}

function onOcrDrop(e) {
  const f = e.dataTransfer.files[0]
  if (!f || !f.type.startsWith('image/')) return
  ocrImagen.value  = f
  ocrPreview.value = URL.createObjectURL(f)
}

async function procesarOcr() {
  if (!ocrImagen.value) return
  ocrPaso.value     = 2
  ocrProgreso.value = 0
  try {
    const { createWorker } = await import('tesseract.js')
    const worker = await createWorker('spa', 1, {
      logger: m => {
        if (m.status === 'recognizing text') {
          ocrProgreso.value = Math.round(m.progress * 100)
        }
      },
    })
    const { data: { text } } = await worker.recognize(ocrImagen.value)
    await worker.terminate()
    ocrItems.value = parsearTextoOcr(text)
    ocrPaso.value  = 3
  } catch (err) {
    console.error('OCR error:', err)
    ocrPaso.value = 1
  }
}

/* Normaliza texto para comparación fuzzy: minúsculas, sin tildes, sin puntuación */
function normalizar(txt) {
  return String(txt || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/* Busca el mejor producto del sistema para un texto de OCR */
function buscarProducto(texto) {
  const normTexto  = normalizar(texto)
  const palabras   = normTexto.split(' ').filter(p => p.length > 2)
  if (!palabras.length) return { producto: null, confianza: 0 }

  let mejor      = null
  let mejorScore = 0

  for (const p of productosConControl.value) {
    const normNombre = normalizar(p.nombre)
    const normCodigo = normalizar(p.codigo)

    // Coincidencia exacta de código → confianza máxima
    if (normCodigo && normTexto.includes(normCodigo)) {
      return { producto: p, confianza: 1 }
    }

    // Contar palabras que coinciden en el nombre
    let coincidencias = 0
    const palabrasNombre = normNombre.split(' ').filter(w => w.length > 2)
    for (const pal of palabras) {
      if (palabrasNombre.some(w => w === pal || w.startsWith(pal) || pal.startsWith(w))) {
        coincidencias++
      }
    }

    const score = palabras.length > 0 ? coincidencias / palabras.length : 0
    if (score > mejorScore && score >= 0.35) {
      mejorScore = score
      mejor      = p
    }
  }

  return { producto: mejor, confianza: mejorScore }
}

/* Extrae nombre y cantidad de una línea de texto */
function parsearLinea(linea) {
  // Cantidad al final: "LECHE ENTERA 12" o "LECHE ENTERA 12.5 KG"
  let m = linea.match(/^(.+?)\s+([\d]+(?:[.,]\d+)?)\s*(?:und|un|pz|kg|gr|lt|l|unidad|unidades)?$/i)
  if (m) return { texto: m[1].trim(), cantidad: parseFloat(m[2].replace(',', '.')) }

  // Cantidad al inicio: "12 LECHE ENTERA"
  m = linea.match(/^([\d]+(?:[.,]\d+)?)\s+(.+)$/)
  if (m) return { texto: m[2].trim(), cantidad: parseFloat(m[1].replace(',', '.')) }

  // Patrón "x5" o "5x": "LECHE x12"
  m = linea.match(/^(.+?)\s*[xX]([\d]+(?:[.,]\d+)?)$/)
  if (m) return { texto: m[1].trim(), cantidad: parseFloat(m[2].replace(',', '.')) }

  // Sin cantidad → asumir 1
  return { texto: linea.trim(), cantidad: 1 }
}

/* Parsea el texto completo del OCR en una lista de ítems */
function parsearTextoOcr(texto) {
  const lineas = texto.split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 3 && /[a-zA-ZáéíóúÁÉÍÓÚñÑ]{3,}/.test(l))

  const items = []
  const yaAgregado = new Set()

  for (const linea of lineas) {
    const { texto: textoItem, cantidad } = parsearLinea(linea)
    if (!textoItem || textoItem.length < 3) continue

    const { producto, confianza } = buscarProducto(textoItem)

    // Evitar duplicados del mismo producto (suma cantidades)
    if (producto) {
      if (yaAgregado.has(producto.codigo)) {
        const existing = items.find(i => i.productoEdit?.codigo === producto.codigo)
        if (existing) { existing.cantidadEdit += cantidad; continue }
      }
      yaAgregado.add(producto.codigo)
    }

    items.push({
      textoOcr:     linea,
      productoEdit: producto || null,
      cantidadEdit: cantidad,
      confianza,
    })
  }

  return items.slice(0, 60) // máximo 60 ítems
}

/* Aplica los ítems revisados al grid de cantidades */
function aplicarOcr() {
  const nuevasCantidades = { ...cantidades.value }
  for (const item of ocrItems.value) {
    if (item.productoEdit && item.cantidadEdit > 0) {
      const codigo = item.productoEdit.codigo
      nuevasCantidades[codigo] = (nuevasCantidades[codigo] || 0) + item.cantidadEdit
    }
  }
  cantidades.value = nuevasCantidades
  cerrarOcr()
}
// Formato de fecha unico de la app: MM/DD/AAAA. Se reordena la cadena en vez
// de construir un Date, porque new Date('YYYY-MM-DD') se interpreta en UTC y
// en zonas negativas (UTC-5) muestra el dia anterior.
function fmtFecha(f) {
  if (!f) return '—'
  const [y, m, d] = String(f).split('T')[0].split('-')
  return (y && m && d) ? `${m}/${d}/${y}` : String(f)
}

</script>

<style scoped>
.gi-container { padding: 24px; max-width: 1320px; margin: 0 auto; }

/* Breadcrumb */
.gi-breadcrumb { display: flex; align-items: center; gap: 6px; margin-bottom: 20px; }
.bc-root    { font-size: 12px; font-weight: 600; color: var(--indigo); text-transform: uppercase; letter-spacing: .5px; }
.bc-sep     { color: rgba(var(--v-theme-on-surface),.3); }
.bc-cat     { font-size: 12px; color: rgba(var(--v-theme-on-surface),.5); }
.bc-current { font-size: 12px; color: rgba(var(--v-theme-on-surface),.8); font-weight: 500; }

/* Header */
.gi-header      { display: flex; align-items: center; margin-bottom: 20px; }
.gi-header-left { display: flex; align-items: center; gap: 16px; }
.gi-icon-wrap   { width: 48px; height: 48px; border-radius: 12px; background: linear-gradient(135deg,var(--indigo),var(--indigo)); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(6,182,212,.35); flex-shrink: 0; }
.gi-title       { font-size: 20px; font-weight: 600; letter-spacing: .5px; margin: 0; }
.gi-sub         { font-size: 13px; color: rgba(var(--v-theme-on-surface),.5); margin: 2px 0 0; }

/* Tarjetas */
.gi-form-card, .gi-grid-card {
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface),.08);
  border-radius: 16px;
  box-shadow: var(--rm-e1, 0 1px 3px rgba(0,0,0,.06));
  margin-bottom: 16px;
}
.gi-form-card { padding: 18px 20px 20px; }
.gi-grid-card { overflow: hidden; }

/* Encabezado de sección numerado */
.gi-sec-head { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.gi-sec-head--grid { margin-bottom: 0; }
.gi-sec-num {
  width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0;
  background: #141414; color: #FFB800;
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 700; font-family: var(--font-numeric);
  box-shadow: 0 0 0 3px rgba(255,184,0,.18);
}
.gi-sec-title { font-size: 14px; font-weight: 700; letter-spacing: .2px; color: rgb(var(--v-theme-on-surface)); }
.gi-sec-sub   { font-size: 12px; color: rgba(var(--v-theme-on-surface),.5); margin-top: 1px; }

/* Selector de tipo */
.gi-tipos { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 10px; }
.gi-tipo {
  position: relative; display: flex; align-items: center; gap: 10px;
  padding: 12px 14px; border-radius: 12px; text-align: left; cursor: pointer;
  border: 1.5px solid rgba(var(--v-theme-on-surface),.1);
  background: rgba(var(--v-theme-on-surface),.015);
  color: rgb(var(--v-theme-on-surface));
  transition: border-color .15s, background .15s, box-shadow .15s, transform .15s;
  min-width: 0;
}
.gi-tipo:hover { border-color: color-mix(in srgb, var(--tc) 55%, transparent); transform: translateY(-1px); }
.gi-tipo-icon {
  width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  background: color-mix(in srgb, var(--tc) 12%, transparent); color: var(--tc);
}
.gi-tipo-txt  { display: flex; flex-direction: column; min-width: 0; }
.gi-tipo-lbl  { font-size: 14px; font-weight: 700; }
.gi-tipo-desc { font-size: 11.5px; color: rgba(var(--v-theme-on-surface),.5); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gi-tipo-check { position: absolute; top: 8px; right: 8px; color: var(--tc); }
.gi-tipo--on {
  border-color: var(--tc);
  background: color-mix(in srgb, var(--tc) 7%, transparent);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--tc) 22%, transparent);
}
.gi-tipo--on .gi-tipo-icon { background: var(--tc); color: #fff; }
.v-theme--dark .gi-tipo[style*="#171717"] { --tc: #FFB800 !important; }
.gi-tipos--err .gi-tipo { border-color: rgba(220,38,38,.45); }
.gi-err-txt { font-size: 12px; color: #DC2626; margin-top: 6px; }

/* Barra del grid */
.gi-grid-header {
  display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
  padding: 14px 18px; border-bottom: 1px solid rgba(var(--v-theme-on-surface),.07);
}
.gi-grid-tools { display: flex; align-items: center; gap: 8px; flex: 1 1 560px; justify-content: flex-end; flex-wrap: wrap; }
.gi-search { flex: 0 1 280px; min-width: 200px; }
.gi-pill {
  display: inline-flex; align-items: center; gap: 4px; white-space: nowrap;
  padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600;
  background: rgba(var(--v-theme-on-surface),.06); color: rgba(var(--v-theme-on-surface),.7);
}
.gi-pill--on { background: #141414; color: #FFB800; }
.gi-loading { display: flex; align-items: center; justify-content: center; padding: 40px 20px; }

/* Tabla */
.gi-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.gi-table thead th {
  position: sticky; top: 0; z-index: 1;
  padding: 10px 16px; text-align: left; font-weight: 700; font-size: 10.5px; letter-spacing: .8px;
  text-transform: uppercase; color: rgba(var(--v-theme-on-surface),.55);
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgba(var(--v-theme-on-surface),.1);
}
.gi-grupo-row  { background: rgba(255,184,0,.07); }
.gi-grupo-cell { padding: 8px 16px !important; border-bottom: 1px solid rgba(255,184,0,.18) !important; }
.gi-grupo-bar  { display: inline-block; width: 4px; height: 14px; border-radius: 2px; background: #FFB800; vertical-align: -2px; margin-right: 8px; }
.gi-grupo-name { font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .6px; color: rgb(var(--v-theme-on-surface)); }
.gi-grupo-count{ font-size: 11px; font-weight: 600; margin-left: 8px; padding: 1px 7px; border-radius: 999px; background: rgba(var(--v-theme-on-surface),.08); color: rgba(var(--v-theme-on-surface),.6); }
.gi-grupo-cant { font-size: 11px; font-weight: 700; margin-left: 6px; padding: 1px 8px; border-radius: 999px; background: #141414; color: #FFB800; }

.gi-prod-row { border-bottom: 1px solid rgba(var(--v-theme-on-surface),.05); transition: background .12s; }
.gi-table tbody tr.gi-prod-row:hover, .gi-table tbody tr.gi-prod-row[data-foco] { background: rgba(255,184,0,.07) !important; }
.gi-table tbody tr.gi-prod-row:hover > td, .gi-table tbody tr.gi-prod-row:nth-child(even) > td { background: transparent !important; }
.gi-prod-highlighted { background: rgba(255,184,0,.1) !important; box-shadow: inset 3px 0 0 #FFB800; }
.gi-table tbody tr.gi-prod-row > td { padding: 6px 16px !important; vertical-align: middle; height: auto !important; }

.th-cod  { width: 100px; }
.th-und  { width: 90px; }
.th-cant { width: 150px; text-align: right !important; }
.td-nom  { font-weight: 600; }
.td-desc { font-size: 11.5px; font-weight: 400; color: rgba(var(--v-theme-on-surface),.5); margin-top: 1px; }
.td-cant { text-align: right; }

.gi-cant-input {
  width: 116px; padding: 6px 10px;
  border: 1.5px solid rgba(var(--v-theme-on-surface),.14);
  border-radius: 8px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  font-size: 13.5px; font-family: var(--font-numeric); text-align: right; outline: none;
  transition: border-color .15s, background .15s, box-shadow .15s;
}
.gi-cant-input:focus { border-color: #FFB800; box-shadow: 0 0 0 3px rgba(255,184,0,.22); }
.gi-cant-active { border-color: #C88A00; background: rgba(255,184,0,.12); font-weight: 700; color: #9A6A00; }
.v-theme--dark .gi-cant-active { color: #FFCB3D; }

.gi-empty { text-align: center !important; padding: 40px !important; }

/* Barra inferior fija */
.gi-footer {
  position: sticky; bottom: 12px; z-index: 5;
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  padding: 12px 14px 12px 16px; border-radius: 16px;
  background: #141414; color: #fff;
  box-shadow: 0 10px 30px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.06);
  border: 1px solid rgba(255,184,0,.25);
}
.gi-footer-info { display: flex; align-items: center; gap: 12px; min-width: 0; }
.gi-footer-tipo {
  display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0;
  padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px;
  background: color-mix(in srgb, var(--tc) 22%, transparent); color: #fff;
  border: 1px solid color-mix(in srgb, var(--tc) 70%, transparent);
}
.gi-footer-tipo[style*="#171717"] { background: rgba(255,184,0,.15); border-color: #FFB800; color: #FFB800; }
.gi-footer-main { font-size: 13.5px; color: rgba(255,255,255,.85); }
.gi-footer-main strong { color: #FFB800; font-family: var(--font-numeric); }
.gi-footer-sub  { font-size: 11.5px; color: rgba(255,255,255,.5); margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gi-footer-btns { display: flex; align-items: center; gap: 10px; }
.gi-footer .gi-btn-guardar { font-weight: 700; letter-spacing: .3px; }

/* Historial */
.gi-hist-head { background: #141414; padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #FFB800; }
.gi-hist-icon { width: 36px; height: 36px; border-radius: 10px; background: #FFB800; color: #141414; display: flex; align-items: center; justify-content: center; }
.gi-hist-title { color: #fff; font-size: 15px; font-weight: 700; }
.gi-dlg-dark { background: #141414 !important; border-bottom: 2px solid #FFB800 !important; }
.gi-dlg-dark .ocr-dlg-title { color: #fff; }
.gi-dlg-dark .ocr-dlg-sub { color: rgba(255,255,255,.6); }

/* Badges */
.badge-cod { background: rgba(var(--v-theme-on-surface),.07); color: rgb(var(--v-theme-on-surface)); padding: 2px 8px; border-radius: 6px; font-weight: 600; font-size: 12px; font-family: var(--font-numeric); }
.badge-und { background: rgba(255,184,0,.16); color: #9A6A00; padding: 2px 8px; border-radius: 6px; font-size: 11.5px; font-weight: 700; }
.v-theme--dark .badge-und { color: #FFCB3D; }

@media (max-width: 900px) {
  .gi-tipos { grid-template-columns: repeat(2, minmax(0,1fr)); }
  .gi-container { padding: 14px; }
  .gi-footer { bottom: 8px; }
  .gi-footer-btns { width: 100%; justify-content: flex-end; }
}

/* Popup Productos Bodega Maestra */
.popup-grupo-header { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .5px; color: var(--indigo); padding: 8px 4px 4px; }
.popup-prod-item { display: flex; align-items: center; gap: 10px; padding: 9px 8px; border-radius: 8px; cursor: pointer; }
.popup-prod-item:hover { background: rgba(var(--v-theme-on-surface),.05); }
.popup-prod-nombre { flex: 1; font-size: 13px; }

/* Dialog */
.dlg-title    { font-size: 16px; font-weight: 600; padding: 16px 20px; display: flex; align-items: center; }
.conflict-info { background: rgba(var(--v-theme-on-surface),.04); border-radius: 8px; padding: 12px 16px; }
.conflict-row  { display: flex; justify-content: space-between; align-items: center; padding: 4px 0; font-size: 13px; }
.conflict-row + .conflict-row { border-top: 1px solid rgba(var(--v-theme-on-surface),.06); }
.conflict-label { color: rgba(var(--v-theme-on-surface),.5); font-weight: 500; }
.conflict-val   { font-weight: 600; }

/* ─── OCR Dialog ──────────────────────────────────────────────── */
.ocr-dlg-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px;
  background: linear-gradient(135deg, rgba(255,184,0,.12), rgba(255,184,0,.04));
  border-bottom: 1px solid rgba(var(--v-theme-on-surface),.08);
}
.ocr-icon-wrap {
  width: 38px; height: 38px; border-radius: 10px;
  background: linear-gradient(135deg, var(--indigo), var(--indigo));
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 12px rgba(255,184,0,.4);
  flex-shrink: 0;
}
.ocr-dlg-title { font-size: 15px; font-weight: 600; letter-spacing: .4px; }
.ocr-dlg-sub   { font-size: 12px; color: rgba(var(--v-theme-on-surface),.5); margin-top: 1px; }

/* Stepper */
.ocr-steps { display: flex; align-items: center; justify-content: center; gap: 0; padding: 14px 20px; border-bottom: 1px solid rgba(var(--v-theme-on-surface),.06); }
.ocr-step  { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: rgba(var(--v-theme-on-surface),.4); }
.ocr-step.active { color: var(--indigo); }
.ocr-step.done   { color: #22c55e; }
.ocr-step-num {
  width: 22px; height: 22px; border-radius: 50%;
  background: rgba(var(--v-theme-on-surface),.1);
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 600;
}
.ocr-step.active .ocr-step-num { background: var(--indigo); color: white; }
.ocr-step.done   .ocr-step-num { background: #22c55e; color: white; }
.ocr-step-line { flex: 1; height: 2px; background: rgba(var(--v-theme-on-surface),.1); margin: 0 8px; max-width: 60px; }
.ocr-step-line.done { background: #22c55e; }

/* Dropzone */
.ocr-dropzone {
  border: 2px dashed rgba(255,184,0,.4);
  border-radius: 12px;
  min-height: 200px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: border-color .2s, background .2s;
  background: rgba(255,184,0,.03);
}
.ocr-dropzone:hover { border-color: var(--indigo); background: rgba(255,184,0,.06); }
.ocr-dropzone--preview { border-style: solid; border-color: var(--indigo); padding: 8px; }
.ocr-dropzone-inner { text-align: center; padding: 20px; }
.ocr-drop-txt { font-size: 15px; font-weight: 600; margin: 0; }
.ocr-drop-sub { font-size: 12px; color: rgba(var(--v-theme-on-surface),.5); margin: 4px 0 0; }
.ocr-img-preview { max-width: 100%; max-height: 360px; border-radius: 8px; object-fit: contain; }

/* Processing */
.ocr-processing { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 220px; }
.ocr-proc-txt { font-size: 16px; font-weight: 600; margin: 0; }
.ocr-proc-sub { font-size: 13px; color: rgba(var(--v-theme-on-surface),.5); margin: 0; }

/* Review */
.ocr-review-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; flex-wrap: wrap; gap: 8px; }
.ocr-review-stats  { display: flex; gap: 8px; flex-wrap: wrap; }
.ocr-empty { text-align: center; padding: 40px; color: rgba(var(--v-theme-on-surface),.5); }

/* Table de revisión */
.ocr-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.ocr-table thead { background: rgba(var(--v-theme-on-surface),.04); }
.ocr-table thead th {
  padding: 8px 10px; text-align: left;
  font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .4px;
  color: rgba(var(--v-theme-on-surface),.5);
  border-bottom: 1px solid rgba(var(--v-theme-on-surface),.08);
}
.ocr-table tbody tr { border-bottom: 1px solid rgba(var(--v-theme-on-surface),.05); }
.ocr-table tbody td { padding: 6px 10px; vertical-align: middle; }
.ocr-row-ok   { background: rgba(34,197,94,.04); }
.ocr-row-warn { background: rgba(234,179,8,.04); }
.ocr-td-raw   { font-size: 12px; color: rgba(var(--v-theme-on-surface),.6); max-width: 180px; word-break: break-word; }
.ocr-td-prod  { min-width: 200px; }
.ocr-td-cant  { text-align: center; }
.ocr-td-conf  { text-align: center; }

.ocr-cant-input {
  width: 80px; padding: 5px 8px; text-align: center;
  border: 1px solid rgba(var(--v-theme-on-surface),.15);
  border-radius: 6px;
  background: rgba(var(--v-theme-on-surface),.03);
  color: rgb(var(--v-theme-on-surface));
  font-size: 13px; font-weight: 600;
  outline: none;
}
.ocr-cant-input:focus { border-color: var(--indigo); background: rgba(255,184,0,.06); }
</style>
