<template>
  <VentanaForm
    :open="open"
    :titulo="esEdicion ? 'EDITAR PROVEEDOR' : 'NUEVO PROVEEDOR'"
    :subtitulo="esEdicion ? 'Actualiza la información del proveedor' : 'Completa los datos del nuevo proveedor'"
    :max-width="880"
    :bloqueado="guardando"
    @update:open="$emit('update:open', $event)"
    @cerrar="cerrar"
  >
    <div class="vf-campos">
        <v-row dense class="mt-1">

          <!-- CÓDIGO -->
          <v-col cols="12" sm="3">
            <label class="field-label">CÓDIGO</label>
            <v-text-field
              v-model="formData.codigo"
              readonly
              placeholder="Auto-generado"
              prepend-inner-icon="mdi-barcode"
              variant="outlined"
              density="comfortable"
              hide-details
              bg-color="rgba(var(--v-theme-on-surface), 0.04)"
              class="mt-1 field-readonly"
            />
          </v-col>

          <!-- NOMBRE -->
          <v-col cols="12" sm="9">
            <label class="field-label">NOMBRE <span class="required">*</span></label>
            <v-text-field
              v-model="formData.nombre"
              placeholder="NOMBRE DEL PROVEEDOR"
              prepend-inner-icon="mdi-building"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
              :error-messages="formularioTocado.nombre ? errores.nombre : []"
              maxlength="100"
              class="mt-1"
              @input="formData.nombre = formData.nombre.toUpperCase(); validarNombre()"
              @blur="formularioTocado.nombre = true; validarNombre()"
            />
          </v-col>

          <!-- DIRECCIÓN -->
          <v-col cols="12" class="mt-2">
            <label class="field-label">DIRECCIÓN <span class="optional">(Opcional)</span></label>
            <v-textarea
              v-model="formData.direccion"
              placeholder="CALLE, NÚMERO, CIUDAD..."
              prepend-inner-icon="mdi-map-marker"
              variant="outlined"
              density="comfortable"
              rows="2"
              hide-details
              maxlength="100"
              no-resize
              class="mt-1"
              @input="formData.direccion = formData.direccion.toUpperCase()"
            />
          </v-col>

          <!-- TELÉFONO -->
          <v-col cols="12" sm="6" class="mt-2">
            <label class="field-label">TELÉFONO <span class="optional">(Opcional)</span></label>
            <v-text-field
              v-model="formData.telefono1"
              placeholder="EJ: 0212-123-4567"
              prepend-inner-icon="mdi-phone"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
              :error-messages="formularioTocado.telefono1 ? errores.telefono1 : []"
              maxlength="15"
              class="mt-1"
              @input="formData.telefono1 = formData.telefono1.toUpperCase(); validarTelefono()"
              @blur="formularioTocado.telefono1 = true; validarTelefono()"
            />
          </v-col>

        </v-row>

        <!-- ERROR GENERAL -->
        <v-alert
          v-if="errorGeneral"
          type="error"
          variant="tonal"
          density="compact"
          class="mt-4"
          closable
          @click:close="errorGeneral = ''"
        >
          {{ errorGeneral }}
        </v-alert>

        <!-- ÉXITO -->
        <v-alert
          v-if="mensajeExito"
          type="success"
          variant="tonal"
          density="compact"
          class="mt-4"
        >
          {{ mensajeExito }}
        </v-alert>
      </div>

    <template #acciones>
        <v-btn
          color="primary"
          variant="elevated"
          :loading="guardando"
          @click="handleGuardar"
          prepend-icon="mdi-check"
        >
          {{ esEdicion ? 'Actualizar' : 'Crear' }}
        </v-btn>
    </template>
  </VentanaForm>
</template>

<script setup>
import VentanaForm from '../../common/VentanaForm.vue'
import { ref, computed, watch } from 'vue'
import { useProveedoresStore } from '../../../stores/proveedores'

const store = useProveedoresStore()

const props = defineProps({
  open: Boolean,
  proveedor: Object,
  onClose: Function,
  onGuardar: Function,
})

const emit = defineEmits(['update:open', 'close', 'guardar'])

// ─── STATE ───────────────────────────────────────────
const guardando = ref(false)
const errorGeneral = ref('')
const mensajeExito = ref('')
const formularioTocado = ref({
  codigo: false,
  nombre: false,
  direccion: false,
  telefono1: false,
})

const formData = ref({
  codigo: '',
  nombre: '',
  direccion: '',
  telefono1: '',
  empresa: 1,
})

const errores = ref({
  codigo: [],
  nombre: [],
  direccion: [],
  telefono1: [],
})

// ─── COMPUTED ────────────────────────────────────────

const esEdicion = computed(() => !!props.proveedor?.codigo)

const formularioValido = computed(() => {
  return (
    formData.value.nombre.trim().length >= 3 &&
    Object.values(errores.value).every(arr => arr.length === 0)
  )
})

// ─── WATCHERS ────────────────────────────────────────

watch(
  () => props.open,
  async (newVal) => {
    if (newVal && props.proveedor) {
      formData.value = {
        codigo:    props.proveedor.codigo    || '',
        nombre:    (props.proveedor.nombre   || '').toUpperCase(),
        direccion: (props.proveedor.direccion|| '').toUpperCase(),
        telefono1: (props.proveedor.telefono1|| '').toUpperCase(),
        empresa:   props.proveedor.empresa   || 1,
      }
      formularioTocado.value = {
        codigo: false,
        nombre: false,
        direccion: false,
        telefono1: false,
      }
    } else if (newVal) {
      resetForm()
      // Auto-generar código
      formData.value.codigo = await store.getProximoCodigo()
    }
    errorGeneral.value = ''
    mensajeExito.value = ''
  }
)

// ─── METHODS ─────────────────────────────────────────

function resetForm() {
  formData.value = {
    codigo: '',
    nombre: '',
    direccion: '',
    telefono1: '',
    empresa: 1,
  }
  formularioTocado.value = {
    codigo: false,
    nombre: false,
    direccion: false,
    telefono1: false,
  }
  errores.value = {
    codigo: [],
    nombre: [],
    direccion: [],
    telefono1: [],
  }
  errorGeneral.value = ''
  mensajeExito.value = ''
}

function validarNombre() {
  errores.value.nombre = []
  if (formData.value.nombre.trim().length === 0) {
    errores.value.nombre.push('El nombre es requerido')
  } else if (formData.value.nombre.trim().length < 3) {
    errores.value.nombre.push('Mínimo 3 caracteres')
  }
}

function validarTelefono() {
  errores.value.telefono1 = []
  if (formData.value.telefono1) {
    // Validar que sea solo números, guiones y espacios
    const telefonoLimpio = formData.value.telefono1.replace(/[\s\-]/g, '')
    if (!/^\d{10,15}$/.test(telefonoLimpio)) {
      errores.value.telefono1.push('Teléfono inválido')
    }
  }
}

async function handleGuardar() {
  // Validar antes de guardar
  formularioTocado.value = {
    codigo: true,
    nombre: true,
    direccion: true,
    telefono1: true,
  }

  validarNombre()
  validarTelefono()

  if (!formularioValido.value) {
    errorGeneral.value = 'Por favor, completa los campos requeridos correctamente'
    return
  }

  guardando.value = true
  errorGeneral.value = ''
  mensajeExito.value = ''

  try {
    let resultado

    if (esEdicion.value) {
      // Actualizar
      console.log('📤 Enviando UPDATE:', { codigo: props.proveedor.codigo, data: formData.value })
      resultado = await store.actualizarProveedor(props.proveedor.codigo, {
        ...formData.value,
      })
      console.log('✅ Respuesta UPDATE:', resultado)
      mensajeExito.value = 'Proveedor actualizado correctamente'
    } else {
      // Crear
      console.log('📤 Enviando CREATE:', formData.value)
      resultado = await store.crearProveedor({
        ...formData.value,
      })
      console.log('✅ Respuesta CREATE:', resultado)
      mensajeExito.value = 'Proveedor creado correctamente'
    }

    // Esperar un segundo para mostrar el mensaje
    setTimeout(() => {
      emit('guardar', resultado)
      cerrar()
    }, 1000)
  } catch (error) {
    console.error('❌ Error guardando:', error)
    console.error('📋 Detalles del error:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    })
    errorGeneral.value = error.response?.data?.error || error.message || 'Error al guardar el proveedor'
  } finally {
    guardando.value = false
  }
}

function cerrar() {
  resetForm()
  emit('update:open', false)
  emit('close')
}
</script>

<style scoped>
.field-label {
  display: block; font-size: 10px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
  color: var(--rm-ink-3, rgba(var(--v-theme-on-surface), 0.5)); margin-bottom: 4px;
}
.required { color: var(--error); margin-left: 2px; }
.optional { font-size: 9px; color: rgba(var(--v-theme-on-surface), 0.35); margin-left: 4px; font-weight: 600; }
.field-readonly :deep(input) { cursor: not-allowed; opacity: 0.7; }
</style>
