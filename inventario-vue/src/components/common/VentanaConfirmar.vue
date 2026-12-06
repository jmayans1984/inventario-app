<template>
  <v-dialog
    transition="vf-pro"
    :model-value="open"
    :max-width="maxWidth"
    :persistent="persistent"
    @update:model-value="$emit('update:open', $event)"
  >
    <v-card rounded="xl" elevation="0" class="vc-card vf-pro">
      <!-- Cabecera negra con barra amarilla (igual que VentanaForm) -->
      <div class="vc-header">
        <div class="vc-header-text">
          <p class="vc-title">{{ titulo }}</p>
          <p v-if="subtitulo" class="vc-sub">{{ subtitulo }}</p>
        </div>
        <v-spacer />
        <v-btn icon="mdi-close" variant="text" size="small" class="vc-close" :disabled="bloqueado" @click="$emit('cerrar')" />
      </div>
      <div class="vc-linea" aria-hidden="true"><span></span></div>

      <div class="vc-body">
        <div class="vc-icono" :class="`vc-${tono}`"><v-icon size="26">{{ icono }}</v-icon></div>
        <div class="vc-texto">
          <p v-if="mensaje" class="vc-mensaje">{{ mensaje }}</p>
          <slot />
        </div>
      </div>

      <div class="vc-footer">
        <v-btn v-if="!sinCancelar" variant="text" color="error" prepend-icon="mdi-close" :disabled="bloqueado" @click="$emit('cerrar')">
          {{ cancelarTexto }}
        </v-btn>
        <v-spacer />
        <slot name="acciones">
          <v-btn
            :color="tono === 'error' ? 'error' : 'primary'" variant="elevated"
            :prepend-icon="confirmarIcono" :loading="cargando" :disabled="bloqueado" @click="$emit('confirmar')"
          >{{ confirmarTexto }}</v-btn>
        </slot>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
// Ventana de confirmación del sistema (mismo lenguaje visual que VentanaForm).
// Uso: <VentanaConfirmar :open="dlg" titulo="ELIMINAR PROVEEDOR" mensaje="…" tono="error"
//        confirmar-texto="Eliminar" :cargando="x" @cerrar="dlg=false" @confirmar="eliminar" />
// Con contenido propio: pon texto/HTML en el slot por defecto; botones propios en el slot «acciones».
defineProps({
  open: Boolean,
  titulo: { type: String, required: true },
  subtitulo: { type: String, default: '' },
  mensaje: { type: String, default: '' },
  tono: { type: String, default: 'warning' },          // 'warning' | 'error' | 'info'
  icono: { type: String, default: 'mdi-alert-circle-outline' },
  confirmarTexto: { type: String, default: 'Confirmar' },
  confirmarIcono: { type: String, default: 'mdi-check' },
  cancelarTexto: { type: String, default: 'Cancelar' },
  sinCancelar: Boolean,
  cargando: Boolean,
  bloqueado: Boolean,
  persistent: Boolean,
  maxWidth: { type: [Number, String], default: 440 },
})
defineEmits(['update:open', 'cerrar', 'confirmar'])
</script>

<style scoped>
.vc-card { border: 0 !important; overflow: hidden; }
.vc-header {
  position: relative; overflow: hidden; isolation: isolate;
  display: flex; align-items: center; gap: 14px; background: #141414; padding: 14px 20px;
}
.vc-header::before {
  content: ''; position: absolute; width: 220px; height: 220px; right: -70px; top: -130px; z-index: -1;
  border-radius: 50%; pointer-events: none;
  background: radial-gradient(closest-side, rgba(255,184,0,.5), rgba(255,184,0,0) 70%);
}
.vc-title {
  margin: 0; display: inline-flex; align-items: center; gap: 10px;
  color: #fff; font-size: 15px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase;
}
.vc-title::before { content: ''; width: 4px; height: 18px; border-radius: 3px; background: #FFB800; }
.vc-sub { margin: 4px 0 0; padding-left: 14px; font-size: 12px; color: rgba(255,255,255,.55); }
.vc-close, .vc-close :deep(.v-icon) { color: #fff !important; opacity: 1 !important; }
.vc-linea { height: 3px; background: var(--rm-surface-sunken, #F6F7F9); }
.vc-linea span { display: block; width: 100%; height: 100%; background: linear-gradient(90deg, #FFCB3D, #FFB800 60%, #C88A00); box-shadow: 0 0 10px rgba(255,184,0,.6); }

.vc-body { display: flex; gap: 14px; align-items: flex-start; padding: 22px 24px; background: rgb(var(--v-theme-surface)); }
.vc-icono { width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
.vc-warning { background: rgba(255,184,0,.16); color: #B07A00; }
.vc-error   { background: rgba(220,38,38,.12); color: #DC2626; }
.vc-info    { background: rgba(37,99,235,.12); color: #2563EB; }
.vc-texto { flex: 1; min-width: 0; font-size: 14px; line-height: 1.5; }
.vc-mensaje { margin: 0; }

.vc-footer {
  display: flex; align-items: center; gap: 12px; padding: 12px 20px;
  border-top: 1px solid rgba(var(--v-theme-on-surface), .08); background: rgb(var(--v-theme-surface));
}
</style>
