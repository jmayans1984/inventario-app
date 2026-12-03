<template>
  <v-dialog :model-value="open" max-width="1280" width="96vw" scrim="rgba(0,0,0,.55)" @update:model-value="cerrar">
    <div class="esc-caja">
      <iframe
        v-if="open"
        ref="frame"
        :src="OFICINA_URL + '?escaner=1'"
        class="esc-frame"
        title="Escanear factura de compra"
        allow="camera; clipboard-write; clipboard-read; local-network-access; loopback-network"
        referrerpolicy="no-referrer"
        @load="enviarTema"
      />
    </div>
  </v-dialog>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { OFICINA_URL } from '../../../utils/constants'
import { useAppStore } from '../../../stores/app'

// El escáner es el mismo de la Oficina virtual (leer con IA, revisar y registrar la compra), mostrado aquí en una ventana.
// La oficina avisa por postMessage cuando registra una factura o cuando se cierra.
const props = defineProps({ open: { type: Boolean, default: false } })
const emit = defineEmits(['update:open', 'registrada'])
const appStore = useAppStore()
const frame = ref(null)
let registro = false

const enviarTema = () => frame.value?.contentWindow?.postMessage({ ofi: 'tema', oscuro: appStore.isDarkMode }, '*')

function alMensaje(e) {
  if (!props.open || e.source !== frame.value?.contentWindow || !e.data) return
  if (e.data.ofi === 'listo') enviarTema()
  else if (e.data.ofi === 'escaner-registrado') registro = true
  else if (e.data.ofi === 'escaner-cerrado') cerrar(false)
}
function cerrar(valor = false) {
  if (valor) return
  emit('update:open', false)
  if (registro) { registro = false; emit('registrada') }
}

watch(() => appStore.isDarkMode, enviarTema)
watch(() => props.open, (v) => { if (v) registro = false })
onMounted(() => window.addEventListener('message', alMensaje))
onBeforeUnmount(() => window.removeEventListener('message', alMensaje))
</script>

<style scoped>
.esc-caja { height: 92vh; border-radius: 16px; overflow: hidden; background: rgb(var(--v-theme-surface)); }
.esc-frame { width: 100%; height: 100%; border: 0; display: block; background: transparent; }
</style>
