import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createVuetify } from 'vuetify'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
// Tipografía autoalojada (WOFF2, font-display: swap): Poppins para la interfaz, Inter variable para las cifras.
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-ext-400.css'
import '@fontsource/poppins/latin-ext-500.css'
import '@fontsource/poppins/latin-ext-600.css'
import '@fontsource-variable/inter/wght.css'
import './style.css'
import App from './App.vue'
import router from './router'
import CampoFecha from './components/common/CampoFecha.vue'
import { installPremium } from './design'
import './design/typography.css'
import './design/lista-estandar.css'
import { iniciarNumeric } from './design/numeric'
import RmMoney from './design/components/RmMoney.vue'
import { configurarGraficos } from './design/charts'

const vuetify = createVuetify({
  defaults: { VDialog: { transition: 'vf-pro' } },   // entrada/salida enfática para todo v-dialog que no pida otra
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary:        '#B8720B',
          'on-primary':   '#1B1815',
          secondary:      '#4F46E5',
          success:        '#15803D',
          warning:        '#B45309',
          error:          '#DC2626',
          info:           '#0284C7',
          background:     '#FAF9F5',
          surface:        '#FFFFFF',
          'on-surface':   '#1B1815',
        },
      },
      dark: {
        colors: {
          primary:        '#FFB800',
          'on-primary':   '#0A0A0A',
          secondary:      '#FFD25A',
          success:        '#4ADE80',
          warning:        '#FBBF24',
          error:          '#F87171',
          info:           '#38BDF8',
          background:     '#0A0A0A',
          surface:        '#141414',
          'on-surface':   '#F5F5F5',
        },
      },
    },
  },
  icons: { defaultSet: 'mdi' },
})

// Forzar MAYÚSCULAS en todos los inputs de texto antes de que Vue lea el valor
document.addEventListener('input', (e) => {
  const el = e.target
  if (
    (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') &&
    !['number', 'date', 'email', 'password', 'checkbox', 'radio',
      'range', 'color', 'file', 'time', 'datetime-local', 'month', 'week'].includes(el.type) &&
    !el.readOnly && !el.disabled
  ) {
    const start = el.selectionStart
    const end   = el.selectionEnd
    const upper = el.value.toUpperCase()
    if (el.value !== upper) {
      el.value = upper
      try { el.setSelectionRange(start, end) } catch {}
    }
  }
}, true)

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(vuetify)

// Se registra global porque sustituye a <input type="date"> en 35 vistas:
// importarlo una por una solo agregaria ruido a cada archivo.
app.component('CampoFecha', CampoFecha)
app.component('RmMoney', RmMoney)

// Sistema de diseño premium (tokens, movimiento, directivas v-rm-*). Solo se
// activa en las rutas de PREMIUM_SCOPES (hoy: Contabilidad).
installPremium(app, router)

configurarGraficos()
app.mount('#app')
iniciarNumeric()
