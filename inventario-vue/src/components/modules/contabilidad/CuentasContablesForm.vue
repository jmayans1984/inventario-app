<template>
  <VentanaForm
    :open="open"
    :titulo="esEdicion ? 'EDITAR CUENTA CONTABLE' : 'NUEVA CUENTA CONTABLE'"
    :subtitulo="esEdicion ? `Código: ${form.codigo}` : 'Completa los campos requeridos'"
    :max-width="760"
    @update:open="$emit('update:open', $event)"
    @cerrar="cerrar"
  >
    <div class="vf-campos">
        <v-form ref="formRef" @submit.prevent="handleSubmit">
          <v-row dense>

            <!-- CÓDIGO -->
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.codigo"
                label="Código *"
                variant="outlined"
                density="comfortable"
                :rules="reglaCodigo"
                :disabled="true"
                hint="Auto-generado"
                persistent-hint
                counter="3"
                maxlength="3"
                class="mb-1"
              />
            </v-col>

            <!-- GRUPO GASTOS -->
            <v-col cols="12" sm="8">
              <v-select
                v-model="form.grupo_gastos_codigo"
                label="Grupo Gastos *"
                variant="outlined"
                density="comfortable"
                :rules="reglaGrupoGastos"
                :items="gruposGastosOptions"
                item-title="nombre"
                item-value="codigo"
                placeholder="Selecciona un grupo"
                class="mb-1"
              />
            </v-col>

            <!-- NOMBRE -->
            <v-col cols="12">
              <v-text-field
                v-model="form.nombre"
                label="Nombre *"
                variant="outlined"
                density="comfortable"
                :rules="reglaNombre"
                placeholder="Ej: ACTIVOS CORRIENTES"
                maxlength="50"
                counter="50"
                class="mb-1"
                @input="form.nombre = form.nombre.toUpperCase()"
              />
            </v-col>

          </v-row>

          <!-- ERROR -->
          <v-alert
            v-if="errorMsg"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-3"
            closable
            @click:close="errorMsg = ''"
          >
            {{ errorMsg }}
          </v-alert>
        </v-form>
      </div>

    <template #acciones>
        <v-btn
          color="primary"
          variant="elevated"
          :loading="store.loading"
          prepend-icon="mdi-content-save-outline"
          @click="handleSubmit"
        >
          {{ esEdicion ? 'Actualizar' : 'Guardar' }}
        </v-btn>
    </template>
  </VentanaForm>
</template>

<script setup>
import VentanaForm from '../../common/VentanaForm.vue'
import { ref, watch, computed, onMounted } from 'vue'
import { useCuentasContablesStore } from '../../../stores/cuentascontables'
import { gruposGastosService } from '../../../services/gruposgastos.service'

const props = defineProps({
  open: Boolean,
  cuentaContable: Object,
})

const emit = defineEmits(['update:open', 'close', 'guardar'])

const store = useCuentasContablesStore()
const formRef = ref(null)
const errorMsg = ref('')
const gruposGastosOptions = ref([])

const formVacio = () => ({
  codigo: '',
  nombre: '',
  grupo_gastos_codigo: '',
})

const form = ref(formVacio())

const esEdicion = computed(() => !!props.cuentaContable?.codigo)

// Cargar grupos de gastos al montar
onMounted(async () => {
  try {
    const response = await gruposGastosService.getGruposGastos()
    if (Array.isArray(response)) {
      gruposGastosOptions.value = response
    } else if (response.data && Array.isArray(response.data)) {
      gruposGastosOptions.value = response.data
    } else if (response.gruposGastos) {
      gruposGastosOptions.value = response.gruposGastos
    }
  } catch (err) {
    console.error('Error cargando grupos de gastos:', err)
    // Datos de ejemplo si falla
    gruposGastosOptions.value = [
      { codigo: 'AST', nombre: 'ACTIVOS' },
      { codigo: 'LIA', nombre: 'PASIVOS' },
      { codigo: 'EQU', nombre: 'PATRIMONIO' },
      { codigo: 'REV', nombre: 'INGRESOS' },
      { codigo: 'COGS', nombre: 'COSTOS' },
      { codigo: 'EXP', nombre: 'GASTOS' },
    ]
  }
})

// Sincronizar cuando se abre el modal
watch(() => props.open, async (val) => {
  if (val) {
    errorMsg.value = ''
    if (props.cuentaContable) {
      form.value = {
        codigo: props.cuentaContable.codigo || '',
        nombre: (props.cuentaContable.nombre || '').toUpperCase(),
        grupo_gastos_codigo: props.cuentaContable.grupo_gastos_codigo || '',
      }
    } else {
      form.value = formVacio()
      // Auto-generar código para crear
      form.value.codigo = await store.getProximoCodigo()
    }
  }
})

// ─── REGLAS ──────────────────────────────────────────

const reglaCodigo = [
  v => !!v || 'El código es requerido',
  v => (v && v.length >= 1) || 'Mínimo 1 carácter',
  v => (v && v.length <= 3) || 'Máximo 3 caracteres',
  v => /^[0-9]+$/.test(v) || 'Solo números',
]

const reglaGrupoGastos = [
  v => !!v || 'Debe seleccionar un grupo de gastos',
]

const reglaNombre = [
  v => !!v || 'El nombre es requerido',
  v => (v && v.length >= 2) || 'Mínimo 2 caracteres',
  v => (v && v.length <= 50) || 'Máximo 50 caracteres',
]

// ─── MÉTODOS ─────────────────────────────────────────

async function handleSubmit() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  errorMsg.value = ''
  try {
    const datos = {
      codigo: form.value.codigo,
      nombre: form.value.nombre.trim(),
      grupo_gastos_codigo: form.value.grupo_gastos_codigo,
    }

    let resultado
    if (esEdicion.value) {
      resultado = await store.actualizarCuentaContable(props.cuentaContable.codigo, datos)
    } else {
      resultado = await store.crearCuentaContable(datos)
    }

    emit('guardar', resultado)
    cerrar()
  } catch (err) {
    errorMsg.value = err.response?.data?.message || err.message || 'Error al guardar'
  }
}

function cerrar() {
  form.value = formVacio()
  errorMsg.value = ''
  formRef.value?.reset()
  emit('update:open', false)
  emit('close')
}
</script>

