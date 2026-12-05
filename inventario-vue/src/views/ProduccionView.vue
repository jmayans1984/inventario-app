<template>
  <MainLayout>
    <div class="mod-container">

      <!-- HERO -->
      <section class="cbl-hero" data-rm-spot>
        <div class="cbl-hero-mesh" aria-hidden="true"></div>
        <div class="cbl-hero-grid" aria-hidden="true"></div>

        <div class="cbl-hero-top" style="margin-bottom:0">
          <div class="cbl-hero-left">
            <div class="cbl-hero-icon"><v-icon size="24" color="#171717">mdi-factory</v-icon></div>
            <div>
              <div class="cbl-hero-eyebrow"><span class="rm-live-dot"></span> Productos y compras</div>
              <h1 class="cbl-hero-title">Proveeduría</h1>
              <p class="cbl-hero-sub">Productos de venta, listas de precios y órdenes de compra</p>
            </div>
          </div>
          <div class="cbl-hero-right">
            <div class="cbl-hero-fecha">
              <v-icon size="13">mdi-calendar-outline</v-icon>
              {{ fechaHoy }}
            </div>
          </div>
        </div>
      </section>

        <nav class="cbl-nav" aria-label="Secciones de Proveeduría">
          <div class="mod-nav-top">
            <span class="cbl-nav-title">Accesos</span>
            <button class="mod-personalizar" @click="dialogAbierto = true">
              <v-icon size="14">mdi-tune-variant</v-icon>
              Personalizar accesos
            </button>
          </div>
          <div v-for="(sec, si) in secciones" :key="sec.label" class="cbl-sec">
            <div class="cbl-sec-label" :style="{ '--ac': secColor(sec) }">
              <span class="cbl-sec-dot"></span>
              {{ sec.label }}
              <span class="cbl-sec-count">{{ sec.items.length }}</span>
            </div>
            <div class="cbl-grid">
              <div
                v-for="(item, ii) in sec.items"
                :key="item.path"
                class="cbl-card"
                role="link"
                tabindex="0"
                data-rm-spot
                :style="{ '--ac': secColor(sec), '--i': si * 2 + ii }"
                @click="go(item.path)"
                @keydown.enter.prevent="go(item.path)"
                @keydown.space.prevent="go(item.path)"
              >
                <div class="cbl-card-icon">
                  <v-icon size="20">{{ item.icon }}</v-icon>
                </div>
                <div class="cbl-card-body">
                  <div class="cbl-card-title">{{ item.title }}</div>
                  <div class="cbl-card-desc">{{ item.desc }}</div>
                </div>
                <span class="cbl-card-arrow"><v-icon size="16">mdi-arrow-right</v-icon></span>
              </div>
            </div>
          </div>
        </nav>

      <PersonalizarAtajosDialog
        v-model="dialogAbierto"
        :secciones="seccionesTodas"
        @guardar="guardar"
        @restablecer="restablecer"
      />

    </div>
  </MainLayout>
</template>

<script setup>
import { useRouter } from 'vue-router'
import MainLayout from '../components/layouts/MainLayout.vue'
import PersonalizarAtajosDialog from '../components/common/PersonalizarAtajosDialog.vue'
import { useAtajosModulo } from '../composables/useAtajosModulo'
const router = useRouter()
const fechaHoy = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase())
const go = (path) => router.push(path)

const seccionesBase = [
  {
    label: 'CONFIGURACIÓN',
    items: [
      { path: '/produccion/configuracion/productos-venta',  icon: 'mdi-store-outline',        title: 'Productos de Venta',  desc: 'Catálogo de productos que ofreces a tus clientes' },
      { path: '/produccion/configuracion/grupo-productos',  icon: 'mdi-tag-multiple-outline', title: 'Grupos de Productos', desc: 'Categorías y agrupaciones de productos' },
      { path: '/produccion/configuracion/lista-precios',    icon: 'mdi-currency-usd',         title: 'Lista de Precios',    desc: 'Define y actualiza precios de venta' },
    ],
  },
  {
    label: 'PROCESOS',
    items: [
      { path: '/produccion/procesos/ordenes-compra', icon: 'mdi-clipboard-play-outline', title: 'Órdenes de Compra', desc: 'Gestiona órdenes de compra recibidas de clientes' },
    ],
  },
  {
    label: 'INFORMES',
    items: [
      { path: '/produccion/informes/lista-precios',  icon: 'mdi-file-chart-outline',              title: 'Lista de Precios',    desc: 'Reporte imprimible de precios de venta' },
      { path: '/produccion/informes/ordenes-compra', icon: 'mdi-file-document-multiple-outline',  title: 'Reporte de Órdenes',  desc: 'Historial y estado de órdenes de compra' },
    ],
  },
]

const { secciones, seccionesTodas, dialogAbierto, guardar, restablecer } =
  useAtajosModulo('produccion', seccionesBase)

// Colores de sección iguales a la portada de Contabilidad
const SEC_COLOR = { 'CONFIGURACIÓN': '#171717', 'PROCESOS': '#C88A00', 'REPORTES': '#52525B', 'INFORMES': '#52525B' }
const secColor = (sec) => SEC_COLOR[(sec.label || '').toUpperCase()] || '#C88A00'
</script>

<style scoped>
.mod-container { padding: 28px 28px 40px; max-width: 1320px; margin: 0 auto; }
.ger-hero { position: relative; overflow: hidden; border-radius: 18px; padding: 26px 28px; margin-bottom: 24px;
  background: linear-gradient(130deg, var(--sidebar-bg) 0%, #241d13 55%, #1c1710 100%); box-shadow: var(--shadow-lg); }
.ger-hero-glow { position: absolute; top: -60px; right: -40px; width: 260px; height: 260px; border-radius: 50%;
  background: radial-gradient(circle, rgba(240,168,60,.18), transparent 70%); pointer-events: none; }
.ger-hero-top { position: relative; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.ger-hero-left { display: flex; align-items: center; gap: 16px; }
.ger-hero-icon { width: 56px; height: 56px; border-radius: 15px; background: rgba(255,255,255,.14); backdrop-filter: blur(4px);
  border: 1px solid rgba(255,255,255,.18); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.ger-hero-title { font-size: 24px; font-weight: 600; color: white; letter-spacing: 1px; }
.ger-hero-sub { font-size: 13px; color: rgba(255,255,255,.65); margin-top: 3px; }
.ger-hero-fecha { display: flex; align-items: center; gap: 6px; font-size: 12px; color: rgba(255,255,255,.6); font-weight: 500;
  background: rgba(255,255,255,.08); padding: 6px 12px; border-radius: 20px; }
.ger-sec-label { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 600; letter-spacing: 1.2px; text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), .45); margin: 8px 0 10px; }
.ger-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }
.ger-card { display: flex; align-items: center; gap: 13px; padding: 14px 15px; border-radius: 13px; background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), .07); cursor: pointer;
  transition: border-color 180ms var(--ease-out), box-shadow 180ms var(--ease-out), transform 180ms var(--ease-out); }
.ger-card:hover { border-color: var(--rm-accent); box-shadow: 0 6px 18px rgba(0,0,0,.07); transform: translateY(-2px); }
.ger-card-icon { width: 40px; height: 40px; border-radius: 11px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  background: linear-gradient(135deg, var(--rm-accent), #C88A00); box-shadow: 0 3px 8px rgba(0,0,0,.15); }
.ger-card-body { flex: 1; min-width: 0; }
.ger-card-title { font-size: 13px; font-weight: 600; margin-bottom: 2px; }
.ger-card-desc { font-size: 11px; color: rgba(var(--v-theme-on-surface), .5); line-height: 1.35; }
.ger-card-arrow { flex-shrink: 0; opacity: 0; transform: translateX(-4px); transition: opacity 180ms var(--ease-out), transform 180ms var(--ease-out); }
.ger-card:hover .ger-card-arrow { opacity: 1; transform: translateX(0); }
</style>
