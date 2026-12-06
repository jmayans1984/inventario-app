<template>
  <v-dialog
    :model-value="open"
    :fullscreen="fullscreen"
    :max-width="fullscreen ? undefined : maxWidth"
    :width="fullscreen ? undefined : '96vw'"
    :persistent="persistent"
    :scrim="scrim"
    transition="vf-pro"
    @update:model-value="v => !persistent && $emit('update:open', v)"
  >
    <v-card class="vv-card vf-pro" rounded="lg">
      <div class="vv-header">
        <div class="vv-titulos">
          <p class="vv-title"><slot name="icono" />{{ titulo }}</p>
          <p v-if="subtitulo" class="vv-sub">{{ subtitulo }}</p>
        </div>
        <v-spacer />
        <slot name="cabecera" />
        <v-btn v-if="!sinCerrar" icon="mdi-close" variant="text" size="small" class="vv-close" @click="$emit('cerrar')" />
      </div>
      <div class="vv-linea"><span></span></div>

      <slot name="barra" />

      <div class="vv-body" :class="{ 'vv-pad': padding }">
        <slot />
      </div>

      <div v-if="!sinPie" class="vv-footer">
        <v-btn variant="text" color="error" prepend-icon="mdi-close" @click="$emit('cerrar')">{{ cancelarTexto }}</v-btn>
        <span v-if="$slots.info" class="vv-info"><slot name="info" /></span>
        <v-spacer />
        <slot name="acciones" />
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
// Ventana de vista previa / progreso: misma cabecera que VentanaForm (negra, barra amarilla),
// pero el contenido va a sangre (imagen, PDF, iframe, barra de progreso).
// Uso: <VentanaVista :open titulo subtitulo fullscreen @cerrar> …contenido… <template #acciones>…</template></VentanaVista>
defineProps({
  open: Boolean,
  titulo: { type: String, required: true },
  subtitulo: { type: String, default: '' },
  maxWidth: { type: [Number, String], default: 900 },
  fullscreen: Boolean,
  persistent: Boolean,
  sinCerrar: Boolean,            // oculta la X de la cabecera (progresos)
  sinPie: Boolean,               // sin pie (progresos)
  padding: { type: Boolean, default: false },
  cancelarTexto: { type: String, default: 'Cerrar' },
  scrim: { type: String, default: undefined },
})
defineEmits(['update:open', 'cerrar'])
</script>

<style scoped>
.vv-card { border: 0 !important; overflow: hidden; display: flex; flex-direction: column; max-height: 100%; }
.vv-header {
  position: relative; overflow: hidden; isolation: isolate;
  display: flex; align-items: center; gap: 12px; background: #141414; padding: 14px 20px; flex-shrink: 0;
}
.vv-header::before {
  content: ''; position: absolute; width: 260px; height: 260px; right: -70px; top: -150px; z-index: -1;
  border-radius: 50%; pointer-events: none;
  background: radial-gradient(closest-side, rgba(255,184,0,.5), rgba(255,184,0,0) 70%);
}
.vv-title {
  margin: 0; display: inline-flex; align-items: center; gap: 10px; color: #fff;
  font-size: 15px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; word-break: break-word;
}
.vv-title::before { content: ''; width: 4px; height: 18px; border-radius: 3px; background: #FFB800; flex-shrink: 0; }
.vv-sub { margin: 4px 0 0; padding-left: 14px; font-size: 12px; color: rgba(255,255,255,.55); }
.vv-close, .vv-close :deep(.v-icon) { color: #fff !important; opacity: 1 !important; }
.vv-linea { height: 3px; background: var(--rm-surface-sunken, #F6F7F9); flex-shrink: 0; }
.vv-linea span { display: block; height: 100%; background: linear-gradient(90deg, #FFCB3D, #FFB800 60%, #C88A00); box-shadow: 0 0 10px rgba(255,184,0,.6); }
.vv-body { flex: 1; min-height: 0; overflow: auto; display: flex; flex-direction: column; background: rgb(var(--v-theme-surface)); }
.vv-pad { padding: 22px 24px; }
.vv-footer {
  display: flex; align-items: center; gap: 12px; padding: 12px 24px; flex-shrink: 0;
  border-top: 1px solid rgba(var(--v-theme-on-surface), .08); background: rgb(var(--v-theme-surface));
}
.vv-info { font-size: 12px; color: rgba(var(--v-theme-on-surface), .55); }
</style>
