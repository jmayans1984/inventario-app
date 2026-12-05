<template>
  <v-layout>
    <!-- ═══════════════════════════════════════════ SIDEBAR -->
    <v-navigation-drawer
      v-model="drawer"
      :permanent="!isMobile"
      :temporary="isMobile"
      :width="isMobile ? 300 : (collapsed ? 76 : 264)"
      class="sidebar"
      :class="{ 'sidebar--collapsed': !isMobile && compacto }"
    >
      <!-- Mobile: cabecera del drawer con usuario -->
      <div v-if="isMobile" class="drawer-mobile-header">
        <div class="drawer-mobile-user">
          <v-avatar color="var(--sidebar-accent)" size="40">
            <span style="font-size:14px;font-weight:600;color:#111">{{ avatarInitials }}</span>
          </v-avatar>
          <div class="drawer-mobile-user-info">
            <div class="drawer-mobile-username">{{ authStore.userName }}</div>
            <div class="drawer-mobile-empresa">{{ authStore.empresaNombre }}</div>
          </div>
        </div>
        <button class="drawer-close-btn" @click="drawer = false">
          <v-icon size="20" color="rgba(255,255,255,0.5)">mdi-close</v-icon>
        </button>
      </div>

      <!-- Desktop: logo -->
      <div v-else class="sidebar-logo">
        <div v-if="!compacto" class="sidebar-logo-text">
          <RmLogo class="sidebar-brand" />
        </div>
        <RmLogo v-else compacto class="sidebar-brand" />
      </div>

      <v-divider color="white" opacity="0.1" class="mb-1"></v-divider>

      <!-- Menu -->
      <div ref="menuRef" class="sidebar-menu">
        <!-- Indicador activo: una sola píldora que se desliza hasta la opción actual -->
        <span class="sb-indicador" :class="{ 'sb-indicador--on': indicador.visible, 'sb-indicador--hoja': indicador.hoja }" :style="{ transform: `translate3d(${indicador.izq}px, ${indicador.top}px, 0)`, height: indicador.alto + 'px', width: indicador.ancho + 'px' }" aria-hidden="true"></span>
        <!-- Favoritos anclados (desplegable, igual que los módulos) -->
        <div v-if="favoritos.length && !compacto" class="fav-section" :style="{ '--mod-color': 'var(--sidebar-accent)' }">
          <div
            class="menu-item"
            :class="{ 'menu-item-open': favAbierto }"
            @click="toggleFavoritos"
          >
            <v-icon size="17" class="menu-icon">mdi-star</v-icon>
            <span class="menu-label">FAVORITOS</span>
            <span class="fav-badge">{{ favoritos.length }}</span>
            <button
              class="fav-editar-btn"
              :class="{ 'fav-editar-btn-on': editandoFavoritos }"
              :title="editandoFavoritos ? 'Terminar de editar' : 'Reordenar o quitar favoritos'"
              @click.stop="editandoFavoritos = !editandoFavoritos"
            >
              <v-icon size="13">{{ editandoFavoritos ? 'mdi-pencil' : 'mdi-pencil-outline' }}</v-icon>
            </button>
            <v-icon size="14" class="menu-chevron" :class="{ rotated: favAbierto }">mdi-chevron-down</v-icon>
          </div>

          <div class="sb-collapse" :class="{ 'is-open': favAbierto }" :inert="!(favAbierto)"><div class="sb-collapse-inner">
            <router-link
              v-for="(fav, idx) in favoritos"
              :key="fav.path"
              :to="fav.path"
              custom
              v-slot="{ isActive, navigate }"
            >
              <div
                class="fav-item"
                :class="{ 'fav-item-active': isActive }"
                @click="() => { navigate(); if (isMobile) drawer = false }"
              >
                <v-icon size="15" class="fav-icon" :style="{ color: colorDeFavorito(fav.path) }">{{ fav.icon }}</v-icon>
                <span class="fav-label-txt">{{ fav.name }}</span>
                <template v-if="editandoFavoritos">
                  <span class="fav-reordenar">
                    <button
                      class="fav-mover"
                      title="Subir"
                      :disabled="idx === 0"
                      @click.stop="moverFavorito(fav.path, -1)"
                    >
                      <v-icon size="13">mdi-chevron-up</v-icon>
                    </button>
                    <button
                      class="fav-mover"
                      title="Bajar"
                      :disabled="idx === favoritos.length - 1"
                      @click.stop="moverFavorito(fav.path, 1)"
                    >
                      <v-icon size="13">mdi-chevron-down</v-icon>
                    </button>
                  </span>
                  <button class="fav-unpin" title="Quitar de favoritos" @click.stop="pedirToggleFavorito(fav)">
                    <v-icon size="13">mdi-close</v-icon>
                  </button>
                </template>
              </div>
            </router-link>
          </div></div>
        </div>

        <!-- Favoritos con el menú recogido: solo la estrella; abre una lista al lado -->
        <div v-if="favoritos.length && compacto && !isMobile" class="fav-section" :style="{ '--mod-color': 'var(--sidebar-accent)' }">
          <v-menu location="end top" :offset="10" transition="fade-transition">
            <template #activator="{ props: menuProps }">
              <div v-bind="menuProps" class="menu-item" title="Favoritos">
                <v-icon size="17" class="menu-icon">mdi-star</v-icon>
                <span class="fav-badge fav-badge--mini">{{ favoritos.length }}</span>
              </div>
            </template>
            <v-list density="compact" class="fav-flotante">
              <v-list-item
                v-for="fav in favoritos"
                :key="fav.path"
                :to="fav.path"
                :title="fav.name"
                :prepend-icon="fav.icon"
              />
            </v-list>
          </v-menu>
        </div>

        <template v-for="mod in modules" :key="mod.id">

          <!-- Sin submenús (INICIO) -->
          <router-link
            v-if="!mod.children.length"
            :to="mod.path"
            custom
            v-slot="{ isActive, navigate }"
          >
            <div
              class="menu-item"
              :class="{ 'menu-item-active': isActive }"
              :style="{ '--mod-color': mod.color }"
              :title="compacto ? mod.name : null"
              @click="() => { navigate(); if (isMobile) drawer = false }"
            >
              <v-icon size="17" class="menu-icon">{{ mod.icon }}</v-icon>
              <span v-if="isMobile || !compacto" class="menu-label">{{ mod.name }}</span>
            </div>
          </router-link>

          <!-- Con submenús, menú recogido: el icono abre una lista flotante con submenús e ítems -->
          <div v-else-if="compacto && !isMobile" :style="{ '--mod-color': mod.color }">
            <v-menu class="sb-flot" location="end top" :offset="10" transition="fade-transition" scrim :model-value="flotAbierto === mod.id" @update:model-value="v => { if (v) flotAbierto = mod.id; else if (flotAbierto === mod.id) flotAbierto = null }">
              <template #activator="{ props: menuProps, isActive: menuAbierto }">
                <router-link :to="mod.path" custom v-slot="{ isActive }">
                  <div v-bind="menuProps" class="menu-item" :class="{ 'menu-item-active': isActive || menuAbierto, 'menu-flot-abierto': menuAbierto }" :title="mod.name">
                    <v-icon size="17" class="menu-icon">{{ mod.icon }}</v-icon>
                  </div>
                </router-link>
              </template>
              <v-list density="compact" class="fav-flotante">
                <v-list-subheader class="flot-modulo">{{ mod.name }}</v-list-subheader>
                <template v-for="cat in mod.children" :key="cat.name">
                  <v-list-subheader class="flot-cat">{{ cat.name }}</v-list-subheader>
                  <v-list-item
                    v-for="item in cat.items"
                    :key="item.path"
                    :to="item.path"
                    :title="item.name"
                    :prepend-icon="item.icon"
                  />
                </template>
              </v-list>
            </v-menu>
          </div>

          <!-- Con submenús -->
          <div v-else :style="{ '--mod-color': mod.color }">
            <router-link
              :to="mod.path"
              custom
              v-slot="{ isActive, navigate }"
            >
              <div
                class="menu-item"
                :class="{ 'menu-item-active': isActive, 'menu-item-open': openModules[mod.id] }"
                :title="compacto ? mod.name : null"
                @click="onModuleClick(mod, navigate)"
              >
                <v-icon size="17" class="menu-icon">{{ mod.icon }}</v-icon>
                <span v-if="!compacto" class="menu-label">{{ mod.name }}</span>
                <v-icon
                  v-if="!compacto"
                  size="14"
                  class="menu-chevron"
                  :class="{ rotated: openModules[mod.id] }"
                  @click.stop="toggleModule(mod.id)"
                >
                  mdi-chevron-down
                </v-icon>
              </div>
            </router-link>

            <!-- Categorías (nivel 2) -->
            <div class="sb-collapse" :class="{ 'is-open': openModules[mod.id] && !collapsed }" :inert="!(openModules[mod.id] && !collapsed)"><div class="sb-collapse-inner">
              <div v-for="cat in mod.children" :key="cat.name">
                <div
                  class="menu-cat"
                  :class="{ 'menu-cat-open': openCats[mod.id + cat.name] }"
                  @click="toggleCat(mod.id + cat.name)"
                >
                  <v-icon size="14" class="cat-icon">{{ cat.icon }}</v-icon>
                  <span class="cat-label">{{ cat.name }}</span>
                  <v-icon size="12" class="menu-chevron" :class="{ rotated: openCats[mod.id + cat.name] }">
                    mdi-chevron-down
                  </v-icon>
                </div>

                <!-- Ítems (nivel 3) -->
                <div class="sb-collapse" :class="{ 'is-open': openCats[mod.id + cat.name] }" :inert="!(openCats[mod.id + cat.name])"><div class="sb-collapse-inner">
                  <router-link
                    v-for="item in cat.items"
                    :key="item.path"
                    :to="item.path"
                    custom
                    v-slot="{ isActive, navigate }"
                  >
                    <div
                      class="menu-leaf"
                      :class="{ 'menu-leaf-active': isActive }"
                      @click="() => { navigate(); if (isMobile) drawer = false }"
                    >
                      <span class="leaf-dot"></span>
                      <span class="leaf-label">{{ item.name }}</span>
                      <button
                        class="leaf-pin"
                        :class="{ 'leaf-pin-activo': esFavorito(item.path) }"
                        :title="esFavorito(item.path) ? 'Quitar de favoritos' : 'Anclar a favoritos'"
                        @click.stop="pedirToggleFavorito(item)"
                      >
                        <v-icon size="13">{{ esFavorito(item.path) ? 'mdi-star' : 'mdi-star-outline' }}</v-icon>
                      </button>
                    </div>
                  </router-link>
                </div></div>
              </div>
            </div></div>
          </div>

        </template>
      </div>

      <!-- Footer -->
      <template #append>
        <v-divider color="white" opacity="0.1"></v-divider>
        <!-- Desktop footer con usuario -->
        <div v-if="!isMobile" class="sidebar-footer" :title="compacto ? authStore.userName : null">
          <v-avatar color="var(--sidebar-accent)" size="32">
            <span style="font-size:12px;font-weight:600;color:#1b1508">{{ avatarInitials }}</span>
          </v-avatar>
          <div v-if="!compacto" class="sidebar-footer-info">
            <div class="sidebar-footer-user">{{ authStore.userName }}</div>
            <div class="sidebar-footer-empresa">{{ authStore.empresaNombre }}</div>
          </div>
        </div>
        <!-- Mobile footer con logout -->
        <div v-else class="mobile-drawer-footer">
          <button class="mobile-logout-btn" @click="handleLogout">
            <v-icon size="18">mdi-logout-variant</v-icon>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- Pestaña amarilla para recoger/expandir: pegada al borde exterior del panel, centrada en vertical -->
    <button
      v-if="!isMobile"
      class="sb-tirador"
      :class="{ 'sb-tirador--recogido': collapsed }"
      :style="{ left: (collapsed ? 76 : 264) + 'px' }"
      :title="collapsed ? 'Expandir menú' : 'Recoger menú'"
      :aria-label="collapsed ? 'Expandir menú' : 'Recoger menú'"
      @click="toggleCollapsed"
    >
      <v-icon size="18">mdi-chevron-left</v-icon>
    </button>

    <!-- ═══════════════════════════════════════════ MAIN -->
    <v-main class="main-content">

      <!-- MOBILE HEADER -->
      <div v-if="isMobile" class="mobile-header">
        <span class="mobile-page-title">{{ currentModuleTitle }}</span>

        <div class="mobile-header-actions">
          <!-- Búsqueda global móvil -->
          <button class="mobile-action-btn" @click="commandPaletteOpen = true">
            <v-icon size="20">mdi-magnify</v-icon>
          </button>

          <!-- Notificaciones móvil -->
          <v-menu location="bottom end" :close-on-content-click="false">
            <template #activator="{ props }">
              <button v-bind="props" class="mobile-action-btn">
                <v-icon size="21">mdi-bell-outline</v-icon>
                <span v-if="notificacionesSinLeer > 0" class="mobile-badge">{{ notificacionesSinLeer > 9 ? '9+' : notificacionesSinLeer }}</span>
              </button>
            </template>
            <div class="notif-panel">
              <div class="notif-panel-header">
                <span class="notif-panel-title">Notificaciones</span>
                <div v-if="notificaciones.length > 0" class="notif-header-btns">
                  <button class="notif-hbtn notif-hbtn-red" @mousedown.stop.prevent="eliminarTodas">Limpiar</button>
                </div>
              </div>
              <div v-if="notificaciones.length === 0" class="notif-empty">
                <v-icon size="32" color="#ccc">mdi-bell-off-outline</v-icon>
                <p>Sin notificaciones</p>
              </div>
              <div v-else class="notif-list">
                <div
                  v-for="n in notificaciones"
                  :key="n.id"
                  class="notif-item"
                  :class="{ 'notif-sin-leer': n.leida === 'NO' }"
                >
                  <v-icon :color="obtenerColorTipo(n.tipo)" size="18" class="notif-icon">{{ obtenerIconoTipo(n.tipo) }}</v-icon>
                  <div class="notif-body">
                    <div class="notif-titulo">{{ n.titulo }}</div>
                    <div class="notif-mensaje">{{ n.mensaje }}</div>
                    <div class="notif-fecha">{{ formatFecha(n.fecha_creacion) }}</div>
                  </div>
                  <button class="notif-action-btn notif-action-del" @mousedown.stop.prevent="descartarNotificacion(n)">✕</button>
                </div>
              </div>
            </div>
          </v-menu>

          <!-- Tema -->
          <button class="mobile-action-btn" @click="toggleTema">
            <v-icon size="20">{{ appStore.isDarkMode ? 'mdi-weather-sunny' : 'mdi-weather-night' }}</v-icon>
          </button>
        </div>
      </div>

      <!-- DESKTOP HEADER -->
      <div v-else class="app-header">
        <div class="header-left">
          <h1 class="header-page-title">{{ currentModuleTitle }}</h1>
          <p class="header-date">{{ currentDate }}</p>
        </div>

        <div class="header-right">
          <!-- Búsqueda global -->
          <button class="header-search-btn" @click="commandPaletteOpen = true">
            <v-icon size="16">mdi-magnify</v-icon>
            <span class="header-search-txt">Buscar…</span>
            <kbd class="header-search-kbd">Ctrl K</kbd>
          </button>

          <!-- Notificaciones desktop -->
          <v-menu location="bottom end" :close-on-content-click="false">
            <template #activator="{ props }">
              <v-btn
                v-bind="props"
                icon
                variant="text"
                size="small"
                class="header-btn"
                :color="notificacionesSinLeer > 0 ? 'warning' : 'inherit'"
              >
                <v-icon>mdi-bell-outline</v-icon>
                <v-badge
                  v-if="notificacionesSinLeer > 0"
                  color="error"
                  floating
                  :content="notificacionesSinLeer > 9 ? '9+' : notificacionesSinLeer"
                />
              </v-btn>
            </template>

            <div class="notif-panel">
              <div class="notif-panel-header">
                <span class="notif-panel-title">Notificaciones</span>
                <div v-if="notificaciones.length > 0" class="notif-header-btns">
                  <button class="notif-hbtn notif-hbtn-red" @mousedown.stop.prevent="eliminarTodas">Limpiar todo</button>
                </div>
              </div>
              <div v-if="notificaciones.length === 0" class="notif-empty">
                <v-icon size="32" color="#ccc">mdi-bell-off-outline</v-icon>
                <p>Sin notificaciones</p>
              </div>
              <div v-else class="notif-list">
                <div
                  v-for="n in notificaciones"
                  :key="n.id"
                  class="notif-item"
                  :class="{ 'notif-sin-leer': n.leida === 'NO' }"
                >
                  <v-icon :color="obtenerColorTipo(n.tipo)" size="18" class="notif-icon">{{ obtenerIconoTipo(n.tipo) }}</v-icon>
                  <div class="notif-body">
                    <div class="notif-titulo">{{ n.titulo }}</div>
                    <div class="notif-mensaje">{{ n.mensaje }}</div>
                    <div class="notif-fecha">{{ formatFecha(n.fecha_creacion) }}</div>
                  </div>
                  <button class="notif-action-btn notif-action-del" @mousedown.stop.prevent="descartarNotificacion(n)">✕</button>
                </div>
              </div>
            </div>
          </v-menu>

          <!-- Tema -->
          <v-btn
            :icon="appStore.isDarkMode ? 'mdi-weather-sunny' : 'mdi-weather-night'"
            variant="text"
            size="small"
            class="header-btn"
            @click="toggleTema"
          ></v-btn>

          <v-divider vertical class="mx-3 border-opacity-20"></v-divider>

          <!-- Usuario + Empresa -->
          <div class="header-user">
            <div class="header-user-texts">
              <span class="header-username">{{ authStore.userName }}</span>
              <span class="header-empresa">{{ authStore.empresaNombre || 'Sin empresa' }}</span>
            </div>
            <v-avatar color="var(--sidebar-accent)" size="38">
              <span style="font-size:14px;font-weight:600;color:#111">{{ avatarInitials }}</span>
            </v-avatar>
          </div>

          <v-btn
            variant="tonal"
            color="error"
            size="small"
            class="ml-2 logout-btn"
            prepend-icon="mdi-logout-variant"
            @click="handleLogout"
          >
            Salir
          </v-btn>
        </div>
      </div>

      <!-- Línea separadora -->
      <div class="header-divider"></div>

      <!-- CONTENIDO -->
      <div class="page-body" :class="{ 'has-bottom-nav': isMobile }">
        <slot />
      </div>

    </v-main>

    <!-- ═══════════════════════════════════ BOTTOM NAVIGATION (mobile) -->
    <div v-if="isMobile" class="bottom-nav">
      <button
        v-for="b in bottomNavButtons"
        :key="b.id"
        class="bn-btn"
        :class="{ 'bn-btn-active': bottomNavActiveId === b.id }"
        :style="{ '--bn-color': b.color }"
        @click="onBottomNavClick(b)"
      >
        <v-icon size="21">{{ b.icon }}</v-icon>
        <span class="bn-label">{{ bottomNavLabel(b) }}</span>
      </button>
      <button class="bn-btn" :class="{ 'bn-btn-active': moreSheet || (activeModuleForSheet && !bottomNavPriority.includes(activeModuleForSheet.id)) }" @click="moreSheet = true">
        <v-icon size="21">mdi-dots-horizontal</v-icon>
        <span class="bn-label">Más</span>
      </button>
    </div>

    <!-- Sheet: grid de módulos restantes -->
    <v-bottom-sheet v-model="moreSheet">
      <div class="sheet-card">
        <div class="sheet-handle"></div>
        <div class="sheet-title">Más Módulos</div>
        <div class="more-grid">
          <button
            v-for="mod in moreModules"
            :key="mod.id"
            class="more-tile"
            :style="{ '--mod-color': mod.color }"
            @click="onMoreTileClick(mod)"
          >
            <div class="more-tile-icon"><v-icon size="22" color="white">{{ mod.icon }}</v-icon></div>
            <span class="more-tile-label">{{ mod.name }}</span>
          </button>
        </div>
      </div>
    </v-bottom-sheet>

    <!-- Sheet: contenido (categorías/ítems) del módulo seleccionado -->
    <v-bottom-sheet v-model="moduleSheet">
      <div class="sheet-card sheet-card--module" v-if="activeModuleForSheet">
        <div class="sheet-handle"></div>
        <div class="sheet-module-header" :style="{ '--mod-color': activeModuleForSheet.color }">
          <div class="sheet-module-icon"><v-icon size="19" color="white">{{ activeModuleForSheet.icon }}</v-icon></div>
          <span class="sheet-module-title">{{ activeModuleForSheet.name }}</span>
        </div>
        <div class="sheet-module-body">
          <div v-for="cat in activeModuleForSheet.children" :key="cat.name" class="sheet-cat-block">
            <div class="sheet-cat-header" @click="toggleSheetCat(cat.name)">
              <v-icon size="15" color="rgba(var(--v-theme-on-surface),.5)">{{ cat.icon }}</v-icon>
              <span>{{ cat.name }}</span>
              <v-icon size="13" class="sheet-chevron" :class="{ rotated: sheetOpenCats[cat.name] }">mdi-chevron-down</v-icon>
            </div>
            <div v-show="sheetOpenCats[cat.name]" class="sheet-items">
              <button
                v-for="item in cat.items"
                :key="item.path"
                class="sheet-item"
                :class="{ 'sheet-item-active': route.path === item.path }"
                @click="goToItem(item.path)"
              >
                {{ item.name }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </v-bottom-sheet>

    <!-- Popup automático de actualizaciones (una vez por usuario, hasta que haya una nueva) -->
    <ActualizacionesModal v-model:mostrar="mostrarActualizacionesAuto" @update:mostrar="onCerrarActualizacionesAuto" />

    <!-- Confirmación al anclar / quitar un favorito -->
    <v-dialog transition="rm-dialog" v-model="confirmFavAbierto" max-width="400">
      <div class="cf-card">
        <div class="cf-icon" :class="confirmFavQuitar ? 'cf-icon-quitar' : 'cf-icon-anclar'">
          <v-icon size="24" color="white">{{ confirmFavQuitar ? 'mdi-star-off' : 'mdi-star' }}</v-icon>
        </div>
        <div class="cf-title">
          {{ confirmFavQuitar ? 'Quitar de favoritos' : 'Anclar a favoritos' }}
        </div>
        <div class="cf-text">
          <template v-if="confirmFavQuitar">
            <strong>{{ confirmFavItem?.name }}</strong> dejará de aparecer en tus accesos rápidos.
          </template>
          <template v-else>
            <strong>{{ confirmFavItem?.name }}</strong> se agregará a tus accesos rápidos del menú.
          </template>
        </div>
        <div class="cf-actions">
          <button class="cf-btn cf-btn-ghost" @click="cancelarToggleFavorito">Cancelar</button>
          <button class="cf-btn" :class="confirmFavQuitar ? 'cf-btn-danger' : 'cf-btn-primary'"
            @click="confirmarToggleFavorito">
            {{ confirmFavQuitar ? 'Quitar' : 'Anclar' }}
          </button>
        </div>
      </div>
    </v-dialog>
  </v-layout>
</template>

<script setup>
import { ref, computed, reactive, onMounted, onBeforeUnmount, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '../../stores/auth'
import { useAppStore } from '../../stores/app'
import { MODULES, NOTIFICACIONES_ACTIVAS } from '../../utils/constants'
import { formatFechaLarga } from '../../utils/formatters'
import { notificacionesService } from '../../services/notificaciones.service'
import ActualizacionesModal from '../ActualizacionesModal.vue'
import { useCalculadora } from '../../composables/useCalculadora'
import { useCommandPalette } from '../../composables/useCommandPalette'
import { useFavoritos } from '../../composables/useFavoritos'
import { useActividad } from '../../composables/useActividad'
import RmLogo from '../../design/components/RmLogo.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const appStore = useAppStore()
const display = useDisplay()
const { open: commandPaletteOpen } = useCommandPalette()
const { favoritos, esFavorito, toggleFavorito, moverFavorito } = useFavoritos()

const isMobile = computed(() => display.mobile.value)
const drawer = ref(true)
const collapsed = ref(localStorage.getItem('_sidebarCollapsed') === '1')
// Presentación del menú recogido (etiquetas, iconos centrados): sigue a `collapsed` con la transición de 1200 ms
const TRANSICION_MENU_MS = 1200
const compacto = ref(collapsed.value)
let timerCompacto = null
watch(collapsed, (v) => {
  clearTimeout(timerCompacto)
  if (v) timerCompacto = setTimeout(() => { compacto.value = true }, TRANSICION_MENU_MS)
  else compacto.value = false
})
function toggleCollapsed() {
  collapsed.value = !collapsed.value
  localStorage.setItem('_sidebarCollapsed', collapsed.value ? '1' : '0')
}

// El menú solo se contrae/expande a mano con la pestaña amarilla (sin autorrecogida).

// En mobile el drawer empieza cerrado
watch(isMobile, (val) => {
  drawer.value = !val
}, { immediate: true })

const currentDate = ref('')

// Una sola definición para menú y router: si divergen, el menú podría ocultar
// algo que el router sí deja pasar (o al revés).
function rutaPermitida(path) {
  return !authStore.rutaBloqueada(path)
}

const modules = computed(() => {
  const tipo = authStore.empresaTipo
  return MODULES
    .filter(mod => rutaPermitida(mod.path) && (!mod.requiredTipo || mod.requiredTipo === tipo))
    .map(mod => ({
      ...mod,
      children: (mod.children || []).map(cat => ({
        ...cat,
        items: (cat.items || []).filter(item =>
          (!item.requiredTipo || item.requiredTipo === tipo) &&
          !item.hidden &&
          rutaPermitida(item.path)
        ),
      })).filter(cat => cat.keepEmpty || !cat.items || cat.items.length > 0),
    }))
})

const openModules = reactive({})
const openCats = reactive({})

const toggleModule = (id) => { openModules[id] = !openModules[id] }
const toggleCat = (key) => { openCats[key] = !openCats[key] }

// Favoritos: desplegable como los módulos. Se recuerda la preferencia porque
// con muchos accesos anclados la lista empuja los módulos fuera de la vista.
const favAbierto = ref(localStorage.getItem('_favAbierto') !== '0')
// Los favoritos abren en modo lectura; el lápiz habilita mover/quitar para
// no exponer controles de edición sobre algo que se usa sobre todo para navegar.
const editandoFavoritos = ref(false)
function toggleFavoritos() {
  favAbierto.value = !favAbierto.value
  localStorage.setItem('_favAbierto', favAbierto.value ? '1' : '0')
}

// Confirmación antes de anclar o quitar un favorito. El item se guarda aparte
// porque el diálogo sigue mostrándose mientras se cierra (la lista ya cambió).
const confirmFavItem   = ref(null)
const confirmFavQuitar = ref(false)
const confirmFavAbierto = ref(false)

function pedirToggleFavorito(item) {
  confirmFavItem.value   = item
  confirmFavQuitar.value = esFavorito(item.path)
  confirmFavAbierto.value = true
}
function cancelarToggleFavorito() {
  confirmFavAbierto.value = false
}
function confirmarToggleFavorito() {
  if (confirmFavItem.value) toggleFavorito(confirmFavItem.value)
  confirmFavAbierto.value = false
}

function onModuleClick(mod, navigate) {
  navigate()
}

// ─── Indicador activo deslizante del menú lateral ───────────────────────────
const menuRef = ref(null)
const indicador = reactive({ top: 0, alto: 40, izq: 10, ancho: 0, visible: false, hoja: false })
// Lista flotante del menú recogido: solo UNA abierta a la vez (antes quedaban varias iluminadas)
const flotAbierto = ref(null)
watch(() => route.path, () => { flotAbierto.value = null })

function oculto(el) { return !el || !!el.closest('.sb-collapse:not(.is-open)') || el.getBoundingClientRect().height === 0 }
function ubicarIndicador() {
  const cont = menuRef.value
  if (!cont) return
  const candidatos = [
    ...cont.querySelectorAll('.menu-leaf-active'),
    ...cont.querySelectorAll('.fav-item-active'),
    ...cont.querySelectorAll('.menu-item-active'),
  ]
  const el = candidatos.find(c => !oculto(c))
  if (!el) { indicador.visible = false; return }
  const rc = cont.getBoundingClientRect()
  const re = el.getBoundingClientRect()
  indicador.top = Math.round(re.top - rc.top + cont.scrollTop)
  indicador.alto = Math.round(re.height)
  indicador.izq = Math.round(re.left - rc.left)
  indicador.ancho = Math.round(re.width)
  indicador.hoja = !el.classList.contains('menu-item')
  indicador.visible = true
}
// Se recalcula al cambiar de ruta y cuando un submenú termina de abrirse/cerrarse.
function reubicar() {
  requestAnimationFrame(ubicarIndicador)
  setTimeout(ubicarIndicador, 340)
}
watch(() => route.path, reubicar)
watch(() => [JSON.stringify(openModules), JSON.stringify(openCats), favAbierto.value, collapsed.value, favoritos.value.length], reubicar)
// Al recoger/expandir el panel el ancho cambia durante 1200 ms: el indicador debe seguirlo hasta el final
let rafSeguir = null
function seguirTransicion() {
  cancelAnimationFrame(rafSeguir)
  const t0 = performance.now()
  const paso = (t) => {
    ubicarIndicador()
    if (t - t0 < TRANSICION_MENU_MS + 150) rafSeguir = requestAnimationFrame(paso)
    else setTimeout(ubicarIndicador, 60)
  }
  rafSeguir = requestAnimationFrame(paso)
}
watch(collapsed, seguirTransicion)
watch(compacto, () => requestAnimationFrame(ubicarIndicador))
onMounted(() => { reubicar(); window.addEventListener('resize', reubicar) })
onUnmounted(() => window.removeEventListener('resize', reubicar))

const currentModuleTitle = computed(() => {
  const found = MODULES.find(m => route.path === m.path || route.path.startsWith(m.path + '/'))
  return found?.name || 'INICIO'
})

// Color del módulo dueño de cada favorito (mismo criterio que arriba para
// detectar el módulo activo). Así el icono de un favorito de Tesorería sale
// azul, uno de Nómina rosado, etc. — se identifica el módulo de un vistazo
// sin tener que leer el texto.
function colorDeFavorito(path) {
  const mod = MODULES.find(m => path === m.path || path.startsWith(m.path + '/'))
  return mod?.color || 'var(--sidebar-accent)'
}

// ─── Bottom Navigation (mobile) ─────────────────────────────────────────────
const bottomNavPriority = ['contabilidad', 'tesoreria', 'almacen', 'nomina']
const BOTTOM_NAV_LABELS = { contabilidad: 'Contab.', tesoreria: 'Tesorería', almacen: 'Almacén', nomina: 'Nómina' }

const moreSheet     = ref(false)
const moduleSheet   = ref(false)
const activeModuleId = ref(null)
const sheetOpenCats  = reactive({})

const bottomNavButtons = computed(() =>
  bottomNavPriority.map(id => modules.value.find(m => m.id === id)).filter(Boolean)
)
const moreModules = computed(() =>
  modules.value.filter(m => !bottomNavPriority.includes(m.id))
)
const activeModuleForSheet = computed(() =>
  modules.value.find(m => m.id === activeModuleId.value) || null
)
const bottomNavActiveId = computed(() => {
  const found = modules.value.find(m => m.path && m.path !== '/' && (route.path === m.path || route.path.startsWith(m.path + '/')))
  return found?.id || null
})

function bottomNavLabel(mod) {
  return BOTTOM_NAV_LABELS[mod.id] || mod.name
}

function openModuleSheet(mod) {
  activeModuleId.value = mod.id
  Object.keys(sheetOpenCats).forEach(k => delete sheetOpenCats[k])
  const firstCat = mod.children?.find(c => c.items?.length)
  if (firstCat) sheetOpenCats[firstCat.name] = true
  moduleSheet.value = true
}

function onBottomNavClick(mod) {
  if (!mod.children?.length) {
    router.push(mod.path)
    return
  }
  openModuleSheet(mod)
}

function onMoreTileClick(mod) {
  moreSheet.value = false
  if (!mod.children?.length) {
    router.push(mod.path)
    return
  }
  openModuleSheet(mod)
}

function toggleSheetCat(name) {
  sheetOpenCats[name] = !sheetOpenCats[name]
}

function goToItem(path) {
  router.push(path)
  moduleSheet.value = false
  moreSheet.value = false
}

const avatarInitials = computed(() => {
  const name = authStore.userNombre || authStore.userName || 'US'
  return name.split(' ').map(p => p.charAt(0)).join('').toUpperCase().slice(0, 2)
})

let timerNotif = null
let quitarAvisoActividad = null
const { activa: activaUsuario, alCambiarActividad } = useActividad()

onMounted(() => {
  currentDate.value = formatFechaLarga()
  MODULES.forEach(mod => {
    const modActive = mod.path !== '/' && (route.path === mod.path || route.path.startsWith(mod.path + '/'))
    if (modActive) {
      openModules[mod.id] = true
      mod.children?.forEach(cat => {
        const catActive = cat.items?.some(item => route.path === item.path || route.path.startsWith(item.path))
        if (catActive) openCats[mod.id + cat.name] = true
      })
    }
  })
  if (NOTIFICACIONES_ACTIVAS) cargarNotificaciones(true)
  // Cada vista monta su propio MainLayout: sin limpiar este temporizador al salir se
  // acumulaba uno por cada pantalla visitada. Además solo consulta si hay alguien presente.
  if (NOTIFICACIONES_ACTIVAS) {
    timerNotif = setInterval(() => { if (activaUsuario.value) cargarNotificaciones(false) }, 60000)
    quitarAvisoActividad = alCambiarActividad((a) => { if (a) cargarNotificaciones(false) })
  }
})

onBeforeUnmount(() => {
  clearInterval(timerNotif)
  quitarAvisoActividad?.()
})

const notificaciones = ref([])
const notificacionesSinLeer = ref(0)
const mostrarActualizacionesAuto = ref(false)
const actualizacionesAutoIds = ref([])

function obtenerIconoTipo(tipo) {
  const iconos = {
    'stock_bajo': 'mdi-alert-circle-outline',
    'success': 'mdi-check-circle-outline',
    'info': 'mdi-information-outline',
    'warning': 'mdi-alert-outline',
    'error': 'mdi-close-circle-outline'
  }
  return iconos[tipo] || 'mdi-bell-outline'
}

function obtenerColorTipo(tipo) {
  const colores = {
    'stock_bajo': 'error',
    'success': 'success',
    'info': 'info',
    'warning': 'warning',
    'error': 'error'
  }
  return colores[tipo] || 'inherit'
}

async function cargarNotificaciones(chequearActualizaciones = false) {
  try {
    const res = await notificacionesService.obtenerNotificaciones()
    notificaciones.value = res.data || []
    const count = await notificacionesService.obtenerCountSinLeer()
    notificacionesSinLeer.value = count.data.total

    if (chequearActualizaciones) {
      const pendientes = notificaciones.value.filter(n => n.tipo === 'actualizaciones' && n.leida === 'NO')
      if (pendientes.length > 0) {
        actualizacionesAutoIds.value = pendientes.map(n => n.id)
        mostrarActualizacionesAuto.value = true
      }
    }
  } catch (e) {
    console.error('Error cargando notificaciones:', e)
  }
}

async function onCerrarActualizacionesAuto(abierto) {
  if (abierto) return
  const ids = actualizacionesAutoIds.value
  actualizacionesAutoIds.value = []
  await Promise.all(ids.map(id => notificacionesService.marcarComoLeida(id).catch(() => {})))
  notificaciones.value = notificaciones.value.map(n =>
    ids.includes(n.id) ? { ...n, leida: 'SI' } : n
  )
  try {
    const count = await notificacionesService.obtenerCountSinLeer()
    notificacionesSinLeer.value = count.data.total
  } catch { /* silencioso */ }
}

async function descartarNotificacion(n) {
  const idx = notificaciones.value.findIndex(x => x.id === n.id)
  if (idx !== -1) {
    if (n.leida === 'NO') notificacionesSinLeer.value = Math.max(0, notificacionesSinLeer.value - 1)
    notificaciones.value.splice(idx, 1)
  }
  notificacionesService.marcarComoLeida(n.id).catch(() => {})
  notificacionesService.eliminarNotificacion(n.id).catch(() => {})
}

async function eliminarTodas() {
  notificaciones.value = []
  notificacionesSinLeer.value = 0
  notificacionesService.eliminarTodasNotificaciones().catch(() => {})
}

function formatFecha(fecha) {
  if (!fecha) return ''
  const d = new Date(fecha)
  const ahora = new Date()
  const diff = Math.floor((ahora - d) / 1000)
  if (diff < 60) return 'Ahora'
  if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `Hace ${Math.floor(diff / 3600)} h`
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`
}

const toggleTema = () => appStore.toggleTema()

const { openCalc } = useCalculadora()

const handleLogout = () => {
  if (confirm('¿Estás seguro de cerrar sesión?')) {
    authStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
/* ─── SIDEBAR (rediseño: panel claro, gerencial; tokens en src/design) ─── */
.sidebar {
  /* Siempre fijo: el v-layout anidado lo deja en 'absolute' y subia con el scroll de la pagina */
  position: fixed !important;
  top: 0 !important;
  height: 100vh !important;
  --sb-bg: #FFFFFF;
  --sb-surface: #F6F7F9;
  --sb-hover: #F3F4F6;
  --sb-ink: #171717;
  --sb-ink-2: #3F3F46;
  --sb-ink-3: #71717A;
  --sb-ink-4: #A1A1AA;
  --sb-line: rgba(23, 23, 23, 0.07);
  --sb-gold: #FFB800;
  --sb-gold-ink: #C88A00;
  --sb-gold-wash: rgba(255, 184, 0, 0.14);
  --sb-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --sb-spring: cubic-bezier(0.34, 1.3, 0.64, 1);
  background: var(--sb-bg) !important;
  border-right: 1px solid var(--sb-line) !important;
  box-shadow: 1px 0 0 rgba(255, 255, 255, 0.8), 8px 0 30px -18px rgba(23, 23, 23, 0.18) !important;
  transition: width 1200ms cubic-bezier(0.4, 0, 0.2, 1) !important;
  overflow-x: hidden;
  font-family: var(--font-ui);
}
@media (prefers-reduced-motion: reduce) {
  .sidebar, .sidebar * { transition-duration: 1ms !important; animation-duration: 1ms !important; }
}
.sidebar :deep(.v-divider) { border-color: var(--sb-line) !important; opacity: 1 !important; }

/* Mobile: header del drawer */
.drawer-mobile-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 20px 16px 16px; padding-top: calc(20px + env(safe-area-inset-top));
}
.drawer-mobile-user { display: flex; align-items: center; gap: 12px; }
.drawer-mobile-user-info { flex: 1; }
.drawer-mobile-username { color: var(--sb-ink); font-size: 13px; font-weight: 600; }
.drawer-mobile-empresa { color: var(--sb-ink-3); font-size: 11px; margin-top: 1px; }
.drawer-close-btn {
  width: 32px; height: 32px; border: none; border-radius: 10px; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  background: var(--sb-surface);
}
.drawer-close-btn :deep(.v-icon) { color: var(--sb-ink-3) !important; }

/* Pestaña de recoger/expandir */
.sb-tirador {
  position: fixed; top: 50%; z-index: 1010;
  width: 22px; height: 64px; margin-left: -1px;
  transform: translateY(-50%);
  display: flex; align-items: center; justify-content: center;
  border: 0; cursor: pointer; color: #171717;
  border-radius: 0 14px 14px 0;
  background: linear-gradient(180deg, #FFC933, #FFB800 55%, #F2A900);
  box-shadow: 0 8px 18px -8px rgba(200, 138, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.5);
  transition: left 1200ms cubic-bezier(0.4, 0, 0.2, 1), width 200ms, filter 200ms;
}
.sb-tirador:hover { width: 26px; filter: brightness(1.06); }
.sb-tirador:focus-visible { outline: 2px solid #171717; outline-offset: 2px; }
.sb-tirador :deep(.v-icon) { transition: transform 1200ms cubic-bezier(0.4, 0, 0.2, 1); }
.sb-tirador--recogido :deep(.v-icon) { transform: rotate(180deg); }
@media (prefers-reduced-motion: reduce) { .sb-tirador, .sb-tirador :deep(.v-icon) { transition-duration: 1ms; } }

/* Desktop: logo */
.sidebar-logo {
  display: flex; align-items: center; gap: 10px;
  padding: 6px 12px 8px; position: relative;
}
.sidebar--collapsed .sidebar-logo { padding-inline: 17px; flex-direction: column; gap: 12px; }
.sidebar-logo-text { flex: 1; min-width: 0; animation: sb-in 520ms var(--sb-ease) 240ms both; }
.sidebar-logo-text .sidebar-brand { width: 100%; max-width: 188px; }
.sidebar-logo-text .sidebar-logo-sub { margin-top: 4px; padding-left: 4px; }
.sidebar-logo-title {
  color: var(--sb-ink);    
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: var(--heading-app); font-weight: var(--font-semibold); letter-spacing: var(--tracking-subtitle); line-height: var(--line-height-title); }
.sidebar-logo-sub { color: var(--sb-ink-3);   white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; font-family: var(--font-numeric); font-size: var(--nav-version); font-weight: var(--font-regular); font-variant-numeric: tabular-nums lining-nums; letter-spacing: 0; }
.sidebar-collapse-btn {
  width: 26px; height: 26px; border-radius: 9px; flex-shrink: 0; cursor: pointer;
  border: 0; background: var(--sb-surface); color: var(--sb-ink-3);
  display: flex; align-items: center; justify-content: center;
  box-shadow: inset 0 0 0 1px var(--sb-line);
  transition: transform 320ms var(--sb-spring), color 150ms, background-color 150ms, box-shadow 150ms;
}
.sidebar-collapse-btn:hover { color: var(--sb-ink); background: #fff; box-shadow: inset 0 0 0 1px var(--sb-line), 0 4px 10px -4px rgba(23, 23, 23, 0.25); }
.sidebar-collapse-btn:active { transform: scale(0.92); }
.sidebar-collapse-btn--collapsed { transform: rotate(180deg); }
.sidebar-collapse-btn--collapsed:active { transform: rotate(180deg) scale(0.92); }


/* Modo oscuro del panel lateral */
.v-theme--dark .sidebar {
  --sb-bg: #0f0f0f; --sb-surface: #181818; --sb-hover: #1f1f1f;
  --sb-ink: #f5f5f5; --sb-ink-2: #d4d4d4; --sb-ink-3: #a3a3a3; --sb-ink-4: #6b6b6b;
  --sb-line: rgba(245, 241, 232, 0.08); --sb-gold-wash: rgba(255, 184, 0, 0.16);
}
.v-theme--dark .sb-indicador { background: linear-gradient(180deg, #232323, #1c1c1c); box-shadow: 0 0 0 1px rgba(245,241,232,.08), 0 6px 14px -8px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.05); }
.v-theme--dark .sidebar-collapse-btn:hover { background: #232323; }

/* ─── MENÚ ─── */
.sidebar-menu { position: relative; padding: 4px 10px 10px; overflow-y: auto; flex: 1; scrollbar-width: thin; scrollbar-color: rgba(23, 23, 23, 0.15) transparent; }
.sidebar-menu > *:not(.sb-indicador) { position: relative; z-index: 1; }

/* Píldora activa que se desliza entre opciones */
.sb-indicador {
  position: absolute; z-index: 0; left: 0; top: 0;
  border-radius: 11px;
  background: linear-gradient(180deg, #FFFFFF, #FBFBFC);
  box-shadow: 0 0 0 1px rgba(23, 23, 23, 0.06), 0 1px 2px rgba(23, 23, 23, 0.06), 0 6px 14px -8px rgba(23, 23, 23, 0.22), inset 0 1px 0 #fff;
  opacity: 0;
  pointer-events: none;
  transition: transform 380ms var(--sb-spring), height 300ms var(--sb-ease), width 300ms var(--sb-ease), opacity 200ms var(--sb-ease);
}
.sb-indicador::before {
  content: ''; position: absolute; left: 0; top: 22%; bottom: 22%; width: 3px; border-radius: 0 3px 3px 0;
  background: var(--sb-gold);
  box-shadow: 0 0 10px rgba(255, 184, 0, 0.6);
}
.sb-indicador--on { opacity: 1; }

/* Submenús: se expanden/contraen con altura animada (grid 0fr → 1fr) */
.sb-collapse {
  display: grid; grid-template-rows: 0fr;
  transition: grid-template-rows 320ms var(--sb-ease), opacity 220ms var(--sb-ease);
  opacity: 0;
}
.sb-collapse.is-open { grid-template-rows: 1fr; opacity: 1; }
.sb-collapse-inner { min-height: 0; overflow: hidden; }
.sb-collapse.is-open > .sb-collapse-inner > * { animation: sb-in 340ms var(--sb-ease) both; }
.sb-collapse.is-open > .sb-collapse-inner > :nth-child(2) { animation-delay: 30ms; }
.sb-collapse.is-open > .sb-collapse-inner > :nth-child(3) { animation-delay: 60ms; }
.sb-collapse.is-open > .sb-collapse-inner > :nth-child(4) { animation-delay: 90ms; }
.sb-collapse.is-open > .sb-collapse-inner > :nth-child(n+5) { animation-delay: 120ms; }
@keyframes sb-in { from { opacity: 0; transform: translate3d(-6px, 0, 0); } to { opacity: 1; transform: none; } }

/* Nivel 1 */
.menu-item {
  display: flex; align-items: center; gap: 11px;
  padding: 5px 10px; border-radius: 11px; cursor: pointer;
  color: var(--sb-ink-2); margin-bottom: 0; min-height: 32px; user-select: none;
  transition: background-color 150ms var(--sb-ease), color 150ms var(--sb-ease), transform 150ms var(--sb-ease);
}
.sidebar-menu { overflow-x: hidden; }
.sidebar--collapsed .sidebar-menu { scrollbar-width: none; }
.sidebar--collapsed .sidebar-menu::-webkit-scrollbar { display: none; }
.sidebar--collapsed .menu-item { justify-content: center; padding-inline: 0; position: relative; }
.fav-badge--mini { position: absolute; top: 2px; right: 8px; min-width: 15px; height: 15px; padding: 0 4px; font-size: 9px; line-height: 15px; border-radius: 8px; }
.fav-flotante { min-width: 230px; max-height: 70vh; overflow-y: auto; }
.menu-item:hover { background: var(--sb-hover); color: var(--sb-ink); }
.menu-item:active { transform: scale(0.985); }
.menu-item-active { color: var(--sb-ink); }
.menu-item-active:hover { background: transparent; }
.menu-item-open { color: var(--sb-ink); }
.menu-icon {
  flex-shrink: 0; width: 28px !important; height: 28px !important; border-radius: 8px;
  display: inline-flex !important; align-items: center; justify-content: center;
  color: var(--sb-ink-3) !important;
  transition: color 150ms, background-color 200ms var(--sb-ease), transform 320ms var(--sb-spring), box-shadow 200ms;
}
.menu-item:hover .menu-icon { color: var(--sb-ink) !important; transform: scale(1.06); }
.menu-item-active .menu-icon,
.menu-item-open .menu-icon {
  color: #171717 !important;
  background: linear-gradient(180deg, #FFC933, var(--sb-gold));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 4px 10px -4px rgba(200, 138, 0, 0.7);
}
.menu-label {
  flex: 1;   
  text-transform: lowercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: var(--nav-primary); font-weight: var(--font-medium); letter-spacing: 0; line-height: var(--line-height-subtitle); }
.menu-label::first-letter { text-transform: uppercase; }
.menu-item-active .menu-label, .menu-item-open .menu-label { font-weight: 600; }
.menu-chevron { flex-shrink: 0; color: var(--sb-ink-4) !important; transition: transform 320ms var(--sb-spring), color 150ms; }
.menu-chevron.rotated { transform: rotate(180deg); color: var(--sb-ink-2) !important; }

/* Guía vertical de los submenús */
.menu-item-open + .sb-collapse > .sb-collapse-inner,
.fav-section .menu-item-open + .sb-collapse > .sb-collapse-inner {
  margin-left: 23px; padding-left: 8px;
  border-left: 1px solid var(--sb-line);
}

/* Nivel 2 — categoría */
.menu-cat {
  display: flex; align-items: center; gap: 8px;
  padding: 3px 8px; margin: 2px 0 0; min-height: 24px; border-radius: 8px;
  cursor: pointer; user-select: none; color: var(--sb-ink-3);
  transition: background-color 150ms var(--sb-ease), color 150ms var(--sb-ease);
}
.menu-cat:hover { background: var(--sb-hover); color: var(--sb-ink); }
.menu-cat-open { color: var(--sb-ink); }
.cat-icon { flex-shrink: 0; color: inherit !important; opacity: 0.8; }
.cat-label {
  flex: 1;    text-transform: uppercase;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: var(--nav-category); font-weight: var(--font-semibold); letter-spacing: var(--tracking-caps); }

/* Nivel 3 — hoja */
.menu-leaf {
  display: flex; align-items: center; gap: 9px;
  padding: 3px 8px 3px 10px; margin-bottom: 0; min-height: 26px; border-radius: 9px;
  cursor: pointer; user-select: none; color: var(--sb-ink-3);
  transition: background-color 150ms var(--sb-ease), color 150ms var(--sb-ease), transform 200ms var(--sb-ease); font-weight: var(--font-regular); }
.menu-leaf:hover { background: var(--sb-hover); color: var(--sb-ink); transform: translate3d(2px, 0, 0); }
.menu-leaf-active { color: var(--sb-ink) !important; font-weight: var(--font-semibold); }
.menu-leaf-active:hover { background: transparent; transform: none; }
.leaf-dot {
  width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0;
  background: var(--sb-ink-4); opacity: 0.6;
  transition: background-color 200ms, transform 320ms var(--sb-spring), box-shadow 200ms, opacity 200ms;
}
.menu-leaf:hover .leaf-dot { opacity: 1; background: var(--sb-ink-3); }
.menu-leaf-active .leaf-dot { background: var(--sb-gold) !important; opacity: 1; transform: scale(1.3); box-shadow: 0 0 0 3px var(--sb-gold-wash); }
.leaf-label { flex: 1;   white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: var(--nav-secondary); font-weight: inherit; line-height: var(--line-height-subtitle); }
.leaf-pin {
  flex-shrink: 0; border: none; background: transparent; cursor: pointer; line-height: 0; padding: 3px; border-radius: 6px;
  color: var(--sb-ink-4); opacity: 0; transform: scale(0.8);
  transition: opacity 150ms, color 150ms, transform 260ms var(--sb-spring), background-color 150ms;
}
.menu-leaf:hover .leaf-pin { opacity: 1; transform: none; }
.leaf-pin:hover { color: var(--sb-ink); background: var(--sb-surface); }
.leaf-pin-activo { opacity: 1; transform: none; color: var(--sb-gold-ink) !important; }

/* Jerarquía visual: módulo (amarillo) > submenú (gris con amarillo) > ítems (sangrados bajo el texto del submenú) */
.sidebar { --sb-mod-bg: rgba(255, 184, 0, 0.16); --sb-cat-bg: rgba(23, 23, 23, 0.06); --sb-cat-ink: #8a5f00; }
.v-theme--dark .sidebar { --sb-mod-bg: rgba(255, 184, 0, 0.18); --sb-cat-bg: rgba(255, 255, 255, 0.07); --sb-cat-ink: #FFB800; }
.menu-item-open, .menu-item-active { background: var(--sb-mod-bg); }
.menu-item-open:hover, .menu-item-active:hover { background: var(--sb-mod-bg); }
.menu-item-active .menu-label, .menu-item-open .menu-label { color: var(--sb-ink); }
/* Icono con los colores invertidos: fondo oscuro, símbolo amarillo */
.menu-item-active .menu-icon,
.menu-item-open .menu-icon {
  color: #FFB800 !important;
  background: linear-gradient(180deg, #2a2a2a, #121212);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 10px -4px rgba(0, 0, 0, 0.5);
}
.menu-item-active:hover .menu-icon,
.menu-item-open:hover .menu-icon { color: #FFB800 !important; }
/* Submenú abierto: sombreado gris con filo amarillo */
.menu-cat-open { background: var(--sb-cat-bg); color: var(--sb-cat-ink); box-shadow: inset 2px 0 0 var(--sb-gold); }
.menu-cat-open:hover { background: var(--sb-cat-bg); color: var(--sb-cat-ink); }
.menu-cat-open .menu-chevron { color: var(--sb-cat-ink) !important; }
/* Ítems: el punto empieza justo bajo el texto del submenú padre (8 + icono 14 + espacio 8 = 30 px) */
.sb-collapse .sb-collapse-inner > .menu-leaf, .sb-collapse .sb-collapse-inner > a > .menu-leaf { margin-left: 22px; padding-left: 8px; }

/* Con una lista flotante abierta, el resalte pasa al módulo abierto: los demás se ven en reposo */
.sidebar-menu:has(.menu-flot-abierto) .sb-indicador { opacity: 0; }
.sidebar-menu:has(.menu-flot-abierto) .menu-item-active:not(.menu-flot-abierto) { background: transparent; color: var(--sb-ink-2); }
.sidebar-menu:has(.menu-flot-abierto) .menu-item-active:not(.menu-flot-abierto) .menu-icon {
  color: var(--sb-ink-3) !important; background: none; box-shadow: none;
}
.flot-modulo { font-weight: 700 !important; color: var(--sb-ink) !important; text-transform: uppercase; letter-spacing: .06em; min-height: 30px !important; }
.flot-cat { font-size: 11px !important; text-transform: uppercase; letter-spacing: .08em; color: #C88A00 !important; min-height: 26px !important; }
/* Favoritos anclados */
.fav-section { margin-bottom: 4px; padding-bottom: 4px; border-bottom: 1px solid var(--sb-line); }
.fav-badge {
  flex-shrink: 0;   
  color: var(--sb-gold-ink); background: var(--sb-gold-wash);
  padding: 1px 7px; border-radius: 99px; margin-right: 2px; font-family: var(--font-numeric); font-size: var(--badge-size); font-weight: var(--font-semibold); font-variant-numeric: tabular-nums lining-nums; }
.fav-editar-btn {
  flex-shrink: 0; border: none; background: transparent; cursor: pointer; line-height: 0; padding: 4px; border-radius: 7px;
  color: var(--sb-ink-4); transition: color 150ms, background-color 150ms;
}
.fav-editar-btn:hover { color: var(--sb-ink); background: var(--sb-surface); }
.fav-editar-btn-on { color: var(--sb-gold-ink); background: var(--sb-gold-wash); }
.fav-item {
  display: flex; align-items: center; gap: 9px;
  padding: 3px 8px 3px 10px; border-radius: 9px; cursor: pointer; margin-bottom: 0; min-height: 26px;
  color: var(--sb-ink-2);
  transition: background-color 150ms var(--sb-ease), color 150ms var(--sb-ease), transform 200ms var(--sb-ease);
}
.fav-item:hover { background: var(--sb-hover); color: var(--sb-ink); transform: translate3d(2px, 0, 0); }
.fav-item-active { color: var(--sb-ink); font-weight: var(--font-semibold); }
.fav-item-active:hover { background: transparent; transform: none; }
.fav-icon { flex-shrink: 0; color: var(--sb-gold-ink) !important; }
.fav-label-txt { flex: 1;  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: var(--nav-secondary); font-weight: var(--font-medium); }
.fav-unpin {
  flex-shrink: 0; border: none; background: transparent; cursor: pointer; line-height: 0; padding: 3px; border-radius: 6px;
  color: var(--sb-ink-4); transition: color 150ms, background-color 150ms;
}
.fav-unpin:hover { color: var(--sb-ink); background: var(--sb-surface); }
.fav-reordenar { flex-shrink: 0; display: flex; flex-direction: column; }
.fav-mover {
  border: none; background: transparent; cursor: pointer; line-height: 0; padding: 0; height: 12px;
  display: flex; align-items: center; justify-content: center;
  color: var(--sb-ink-4); transition: color 150ms;
}
.fav-mover:hover:not(:disabled) { color: var(--sb-ink); }
.fav-mover:disabled { opacity: 0.3; cursor: default; }

/* Foco con teclado */
.menu-item:focus-visible, .menu-cat:focus-visible, .menu-leaf:focus-visible, .fav-item:focus-visible,
.leaf-pin:focus-visible, .sidebar-collapse-btn:focus-visible { outline: 2px solid var(--sb-gold); outline-offset: 1px; }

/* Footer desktop */
.sidebar-footer {
  display: flex; align-items: center; gap: 10px;
  margin: 10px; padding: 10px; border-radius: 13px;
  background: var(--sb-surface);
  box-shadow: inset 0 0 0 1px var(--sb-line);
}
.sidebar--collapsed .sidebar-footer { margin-inline: 12px; padding: 8px; justify-content: center; }
.sidebar-footer :deep(.v-avatar) { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 4px 10px -4px rgba(200, 138, 0, 0.7); }
.sidebar-footer-info { flex: 1; min-width: 0; }
.sidebar-footer-user { color: var(--sb-ink);   white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: var(--nav-user); font-weight: var(--font-semibold); }
.sidebar-footer-empresa { color: var(--sb-ink-3);  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: var(--nav-company); font-weight: var(--font-medium); }

/* Footer mobile: logout */
.mobile-drawer-footer { padding: 12px 16px; padding-bottom: calc(12px + env(safe-area-inset-bottom)); }
.mobile-logout-btn {
  display: flex; align-items: center; gap: 10px; width: 100%;
  padding: 12px 14px; border: none; border-radius: 12px; cursor: pointer;
  background: rgba(220, 38, 38, 0.08); color: #DC2626; font-size: 13px; font-weight: 600;
  transition: background-color 150ms;
}
.mobile-logout-btn:hover { background: rgba(220, 38, 38, 0.14); }

/* ─── MOBILE HEADER ─── */
.mobile-header {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 16px;
  padding-top: env(safe-area-inset-top);
  height: calc(56px + env(safe-area-inset-top));
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  position: sticky;
  top: 0;
  z-index: 10;
}

.mobile-page-title {
  flex: 1;
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  text-transform: uppercase;
  letter-spacing: 0.5px;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 0 4px;
}

.mobile-header-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

.mobile-action-btn {
  position: relative;
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: rgb(var(--v-theme-on-surface));
}
.mobile-action-btn:active { background: rgba(var(--v-theme-on-surface), 0.08); }

.mobile-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 16px;
  height: 16px;
  background: #ef4444;
  border-radius: 8px;
  font-size: 9px;
  font-weight: 600;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 3px;
  border: 1.5px solid rgb(var(--v-theme-surface));
}

/* ─── DESKTOP HEADER ─── */
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 64px;
  background: rgb(var(--v-theme-surface));
  transition: background 0.3s;
}
.header-page-title::first-letter { text-transform: uppercase; }
.header-page-title {
  
  
  color: rgb(var(--v-theme-on-surface)); font-size: var(--heading-module); font-weight: var(--font-semibold); letter-spacing: var(--tracking-subtitle); text-transform: lowercase; line-height: var(--line-height-title); }
.header-date {
  
  color: rgba(var(--v-theme-on-surface), 0.45);
  
  text-transform: capitalize;
  margin-top: 1px; font-family: var(--font-numeric); font-variant-numeric: tabular-nums lining-nums; font-size: var(--text-xs); font-weight: var(--font-regular); }
.header-right { display: flex; align-items: center; gap: 4px; }
.header-btn { color: rgba(var(--v-theme-on-surface), 0.5) !important; }
.header-search-btn {
  display: flex; align-items: center; gap: 8px;
  border: 1px solid rgba(var(--v-theme-on-surface), .1);
  background: rgba(var(--v-theme-on-surface), .03);
  color: rgba(var(--v-theme-on-surface), .5);
  padding: 7px 10px 7px 12px; border-radius: 9px; cursor: pointer;
   margin-right: 10px;
  transition: border-color 150ms ease-out, background-color 150ms ease-out; font-size: var(--text-sm); font-family: var(--font-ui); }
.header-search-btn:hover { border-color: var(--indigo); background: var(--indigo-wash); }
.header-search-txt { min-width: 46px; text-align: left; }
.header-search-kbd {
  font-family: var(--font-numeric); font-size: 10px; font-weight: 600;
  color: rgba(var(--v-theme-on-surface), .5);
  background: rgba(var(--v-theme-on-surface), .08);
  border-radius: 5px; padding: 2px 6px;
}
.header-user { display: flex; align-items: center; gap: 10px; }
.header-user-texts { display: flex; flex-direction: column; text-align: right; }
.header-username {
  
  
  color: rgb(var(--v-theme-on-surface)); font-size: var(--nav-user); font-weight: var(--font-semibold); text-transform: none; letter-spacing: 0; line-height: var(--line-height-subtitle); }
.header-empresa {
  
  color: var(--gold);
  
  line-height: 1.3; font-size: var(--nav-company); font-weight: var(--font-medium); }
.logout-btn { font-size: 12px !important; font-weight: 600 !important; letter-spacing: 0.8px !important; }

/* Línea separadora */
.header-divider {
  height: 1px;
  background: var(--border);
}

/* ─── CONTENT ─── */
.main-content { background: rgb(var(--v-theme-background)) !important; transition: background 0.3s; }

.page-body {
  padding: 24px;
}

@media (max-width: 600px) {
  .page-body {
    padding: 14px 14px calc(24px + env(safe-area-inset-bottom));
  }
}
.page-body.has-bottom-nav {
  padding-bottom: calc(88px + env(safe-area-inset-bottom));
}

/* ─── BOTTOM NAVIGATION (mobile) ─── */
.bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: flex;
  background: var(--sidebar-bg);
  border-top: 1px solid rgba(255,255,255,0.06);
  padding-bottom: env(safe-area-inset-bottom);
}
.bn-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 8px 2px 7px;
  border: none;
  background: transparent;
  color: rgba(255,255,255,0.45);
  cursor: pointer;
  min-width: 0;
}
.bn-btn:active { background: rgba(255,255,255,0.05); }
.bn-btn-active { color: var(--bn-color, var(--sidebar-accent)); }
.bn-label {
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

/* ─── BOTTOM SHEETS ─── */
.sheet-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 20px 20px 0 0;
  padding: 10px 16px calc(20px + env(safe-area-inset-bottom));
  max-height: 78vh;
  overflow-y: auto;
}
.sheet-handle {
  width: 40px;
  height: 4px;
  border-radius: 2px;
  background: rgba(var(--v-theme-on-surface), 0.18);
  margin: 4px auto 14px;
}
.sheet-title {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), 0.5);
  margin-bottom: 14px;
}

/* Grid de "Más módulos" */
.more-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.more-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 6px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  border-radius: 14px;
  background: transparent;
  cursor: pointer;
}
.more-tile:active { background: rgba(var(--v-theme-on-surface), 0.05); }
.more-tile-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--mod-color, #64748b);
  display: flex;
  align-items: center;
  justify-content: center;
}
.more-tile-label {
  font-size: 11px;
  font-weight: 600;
  text-align: center;
  color: rgb(var(--v-theme-on-surface));
  line-height: 1.25;
}

/* Contenido de módulo (categorías/ítems) */
.sheet-module-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}
.sheet-module-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--mod-color, #64748b);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.sheet-module-title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  color: rgb(var(--v-theme-on-surface));
}
.sheet-cat-block { margin-bottom: 6px; }
.sheet-cat-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 4px;
  cursor: pointer;
  user-select: none;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), 0.6);
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.06);
}
.sheet-chevron { margin-left: auto; transition: transform 0.2s ease; opacity: 0.6; }
.sheet-chevron.rotated { transform: rotate(180deg); }
.sheet-items { padding: 4px 0 8px; }
.sheet-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 11px 12px 11px 24px;
  border: none;
  background: transparent;
  border-radius: 9px;
  font-size: 13.5px;
  color: rgba(var(--v-theme-on-surface), 0.75);
  cursor: pointer;
}
.sheet-item:active { background: rgba(var(--v-theme-on-surface), 0.06); }
.sheet-item-active {
  background: rgba(245,166,35,0.1) !important;
  color: var(--gold) !important;
  font-weight: 600;
}

/* ─── NOTIFICACIONES ─── */
.notif-panel {
  width: 340px;
  max-height: 480px;
  display: flex;
  flex-direction: column;
  background: rgb(var(--v-theme-surface));
}

@media (max-width: 600px) {
  .notif-panel {
    width: 300px;
  }
}

.notif-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px 8px;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  flex-shrink: 0;
}
.notif-panel-title {
  
  
  color: rgb(var(--v-theme-on-surface)); font-size: var(--toast-title-size); font-weight: var(--font-semibold); }
.notif-header-btns { display: flex; gap: 4px; }
.notif-hbtn {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background: transparent;
  transition: background .15s;
}
.notif-hbtn-red { color: #ef4444; }
.notif-hbtn-red:hover { background: rgba(239,68,68,.1); }
.notif-action-btn {
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  transition: background .15s;
  flex-shrink: 0;
}
.notif-action-del { color: #ef4444; }
.notif-action-del:hover { background: rgba(239,68,68,.15); }
.notif-empty {
  text-align: center;
  padding: 40px 20px;
  color: rgba(var(--v-theme-on-surface), 0.4);
  font-size: 12px;
}
.notif-empty p { margin: 8px 0 0; }
.notif-list { overflow-y: auto; flex: 1; }
.notif-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.05);
  transition: background .15s;
}
.notif-item:hover { background: rgba(var(--v-theme-on-surface), 0.03); }
.notif-sin-leer {
  background: rgba(8,145,178,0.05) !important;
  border-left: 3px solid #C88A00;
}
.notif-icon { flex-shrink: 0; margin-top: 2px; }
.notif-body { flex: 1; min-width: 0; }
.notif-titulo {
  
  
  color: rgb(var(--v-theme-on-surface));
  
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis; font-size: var(--toast-title-size); font-weight: var(--font-semibold); line-height: var(--line-height-desc); }
.notif-mensaje {
  
  color: rgba(var(--v-theme-on-surface), 0.6);
  margin-top: 2px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden; font-size: var(--toast-desc-size); font-weight: var(--font-regular); }
.notif-fecha {
  
  color: rgba(var(--v-theme-on-surface), 0.4);
  margin-top: 4px; font-family: var(--font-numeric); font-size: var(--toast-time-size); font-weight: var(--font-regular); font-variant-numeric: tabular-nums lining-nums; }

/* Confirmación de favoritos */
.cf-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 16px;
  padding: 26px 24px 20px;
  text-align: center;
}
.cf-icon {
  width: 52px; height: 52px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 14px;
}
.cf-icon-anclar { background: linear-gradient(135deg, var(--gold), var(--gold-soft, var(--gold))); }
.cf-icon-quitar { background: linear-gradient(135deg, var(--error), #b91c1c); }
.cf-title { font-size: 16px; font-weight: 600; margin-bottom: 6px; }
.cf-text {
  font-size: 13px; line-height: 1.5;
  color: rgba(var(--v-theme-on-surface), .6);
  margin-bottom: 20px;
}
.cf-actions { display: flex; gap: 8px; justify-content: center; }
.cf-btn {
  border: none; cursor: pointer; border-radius: 9px;
  padding: 10px 20px; font-size: 13px; font-weight: 600;
  transition: filter 150ms var(--ease-out), background-color 150ms var(--ease-out), transform 150ms var(--ease-out);
}
.cf-btn:active { transform: scale(.97); }
.cf-btn-ghost { background: transparent; color: rgba(var(--v-theme-on-surface), .6); }
.cf-btn-ghost:hover { background: rgba(var(--v-theme-on-surface), .07); }
.cf-btn-primary { background: var(--gold); color: var(--on-gold, #1b1508); }
.cf-btn-danger  { background: var(--error); color: white; }
.cf-btn-primary:hover, .cf-btn-danger:hover { filter: brightness(1.08); }

@media (prefers-reduced-motion: reduce) {
  .cf-btn { transition: none; }
  .cf-btn:active { transform: none; }
}
</style>

<style>
/* Al abrir la lista flotante, el resto de la app se desenfoca (el menú lateral queda nítido) */
.sb-flot > .v-overlay__scrim {
  left: 76px !important; opacity: 1 !important;
  background: rgba(15, 15, 15, 0.28) !important;
  -webkit-backdrop-filter: blur(7px); backdrop-filter: blur(7px);
}
/* El contenido y la barra superior acompañan al menú lateral con la misma transición de 1200 ms */
.v-main, .v-app-bar, .v-layout-item:not(.v-navigation-drawer--temporary) {
  transition-duration: 1200ms !important;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1) !important;
}
</style>
