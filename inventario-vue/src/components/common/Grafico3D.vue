<template>
  <div ref="host" class="g3d" :style="{ height: altura + 'px' }">
    <canvas ref="canvas" class="g3d-canvas"></canvas>
    <div v-if="tipo === 'dona' && centro" class="g3d-centro">
      <div class="g3d-centro-val">{{ centro.valor }}</div>
      <div class="g3d-centro-lbl">{{ centro.etiqueta }}</div>
    </div>
    <div ref="tip" class="g3d-tip" v-show="tipVisible">
      <b>{{ tipTitulo }}</b>
      <span v-for="l in tipLineas" :key="l.n"><i :style="{ background: l.c }"></i>{{ l.n }}: {{ l.v }}</span>
    </div>
    <div class="g3d-hint">Arrastra para girar</div>
  </div>
</template>

<script setup>
/**
 * Gráfico 3D real (three.js).
 *  tipo="barras": categorías en X, varias series una al lado de otra.
 *    :categorias=['Ene',..]  :series=[{ nombre, color, datos:[..] }]
 *  tipo="barras-h": igual pero horizontal (ranking). Una sola serie.
 *  tipo="dona": :series=[{ nombre, color, valor }]  (una porción por serie)
 *  :formato(valor) => string
 */
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  tipo: { type: String, default: 'barras' },
  categorias: { type: Array, default: () => [] },
  series: { type: Array, default: () => [] },
  formato: { type: Function, default: (v) => String(v) },
  altura: { type: Number, default: 300 },
  centro: { type: Object, default: null },
  apilado: { type: Boolean, default: false },
})

const host = ref(null)
const canvas = ref(null)
const tipVisible = ref(false)
const tipTitulo = ref('')
const tipLineas = ref([])
const tip = ref(null)

let renderer, scene, camera, controls, raf, ro, grupo
let meshes = []          // { mesh, info, base }
let t0 = 0
const ray = new THREE.Raycaster()
const mouse = new THREE.Vector2()
let hover = null

const NEGRO = 0x141414
const AMARILLO = 0xffb800

function textoSprite(txt, { size = 44, color = '#2a2a2a', bold = false } = {}) {
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')
  const f = `${bold ? '700 ' : '600 '}${size}px Inter, Arial, sans-serif`
  ctx.font = f
  const w = Math.ceil(ctx.measureText(txt).width) + 16
  c.width = w; c.height = size + 16
  ctx.font = f; ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'
  ctx.fillText(txt, w / 2, c.height / 2)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }))
  sp.renderOrder = 10
  const k = 0.0075
  sp.scale.set(w * k, c.height * k, 1)
  return sp
}

function limpiar() {
  if (!grupo) return
  grupo.traverse((o) => {
    if (o.geometry) o.geometry.dispose()
    if (o.material) {
      if (o.material.map) o.material.map.dispose()
      o.material.dispose()
    }
  })
  scene.remove(grupo)
  grupo = null
  meshes = []
}

function material(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.05 })
}

function construirBarras(horizontal) {
  const cats = props.categorias
  const ser = props.series
  const nS = Math.max(ser.length, 1)
  const max = props.apilado
    ? Math.max(1, ...cats.map((_, ci) => ser.reduce((a, s) => a + (+s.datos[ci] || 0), 0)))
    : Math.max(1, ...ser.flatMap((s) => s.datos.map((d) => +d || 0)))
  const ancho = props.apilado ? 0.7 : 0.62 / nS
  const acum = cats.map(() => 0)
  const maxLen = Math.max(0, ...cats.map((c) => String(c).length))
  const sep = horizontal ? 1.0 : Math.max(1.25, maxLen * 0.19)
  const alto = 4
  const total = cats.length * sep

  // piso
  const piso = new THREE.Mesh(
    new THREE.BoxGeometry(horizontal ? alto + 1.2 : total + 0.6, 0.12, horizontal ? total + 0.4 : 2.2),
    new THREE.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.9 }),
  )
  piso.position.set(horizontal ? (alto + 1.2) / 2 - 0.6 : total / 2 - sep / 2, -0.06, horizontal ? total / 2 - sep / 2 : 0)
  grupo.add(piso)

  // líneas guía
  for (let i = 1; i <= 4; i++) {
    const h = (alto * i) / 4
    const pts = horizontal
      ? [new THREE.Vector3(h, 0.01, -0.5), new THREE.Vector3(h, 0.01, total - 0.5)]
      : [new THREE.Vector3(-0.6, h, -0.6), new THREE.Vector3(total - 0.4, h, -0.6)]
    const ln = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x8a6a00, transparent: true, opacity: 0.35 }),
    )
    grupo.add(ln)
    if (!horizontal) {
      const s = textoSprite(props.formato((max * i) / 4), { size: 34, color: '#6b6b6b' })
      s.position.set(-0.85, h, -0.6); s.center.set(1, 0.5)
      grupo.add(s)
    }
  }

  cats.forEach((cat, ci) => {
    ser.forEach((s, si) => {
      const v = +s.datos[ci] || 0
      const h = Math.max(props.apilado ? 0.01 : 0.04, (v / max) * alto)
      const geo = horizontal ? new THREE.BoxGeometry(1, ancho * 1.2, ancho * 1.2) : new THREE.BoxGeometry(ancho, 1, ancho * 1.5)
      const m = new THREE.Mesh(geo, material(new THREE.Color(s.color)))
      const off = props.apilado ? 0 : (si - (nS - 1) / 2) * ancho * 1.15
      const base = props.apilado ? acum[ci] : 0
      if (props.apilado) acum[ci] += h
      if (horizontal) m.position.set(0, 0, ci * sep + off)
      else m.position.set(ci * sep + off, 0, 0)
      m.userData = { titulo: cat, lineas: [{ n: s.nombre, v: props.formato(v), c: s.color }] }
      grupo.add(m)
      if (horizontal) {
        const vs = textoSprite(props.formato(v), { size: 34, color: '#7a5a00', bold: true })
        vs.center.set(0, 0.5); vs.position.set(h + 0.25, 0.35, ci * sep)
        grupo.add(vs)
      }
      meshes.push({ mesh: m, h, base, horizontal, hover: 0 })
    })
    const lbl = textoSprite(String(cat), { size: 38, bold: true })
    if (horizontal) { lbl.position.set(-0.45, 0.1, ci * sep); lbl.center.set(1, 0.5) }
    else lbl.position.set(ci * sep, -0.35, 1.5)
    grupo.add(lbl)
  })

  const cx = horizontal ? alto / 2 : total / 2 - sep / 2
  const cz = horizontal ? total / 2 - sep / 2 : 0
  controls.target.set(cx, horizontal ? 0.6 : alto / 2.4, cz)
}

function construirDona() {
  const ser = props.series.filter((s) => +s.valor > 0)
  const suma = ser.reduce((a, s) => a + +s.valor, 0)
  const R = 2.4, r = 1.4
  let ang = Math.PI / 2
  const vacia = ser.length === 0
  const lista = vacia ? [{ nombre: 'Sin datos', color: '#3a3a3a', valor: 1 }] : ser
  const tot = vacia ? 1 : suma
  lista.forEach((s) => {
    const frac = +s.valor / tot
    const a0 = ang, a1 = ang - frac * Math.PI * 2
    const gap = lista.length > 1 ? 0.025 : 0
    const sh = new THREE.Shape()
    sh.absarc(0, 0, R, a0 - gap, a1 + gap, true)
    sh.absarc(0, 0, r, a1 + gap, a0 - gap, false)
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 48 })
    geo.translate(0, 0, -0.45)
    const m = new THREE.Mesh(geo, material(new THREE.Color(s.color)))
    const mid = (a0 + a1) / 2
    m.userData = {
      titulo: s.nombre,
      lineas: [{ n: 'Cantidad', v: vacia ? '0' : props.formato(s.valor), c: s.color }, { n: 'Porción', v: vacia ? '0%' : Math.round(frac * 100) + '%', c: s.color }],
      dir: new THREE.Vector3(Math.cos(mid), Math.sin(mid), 0),
    }
    grupo.add(m)
    meshes.push({ mesh: m, dona: true, hover: 0 })
    ang = a1
  })
  grupo.rotation.x = -1.05
  controls.target.set(0, 0, 0)
}

function encuadrar() {
  if (!grupo || !camera) return
  grupo.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(grupo)
  const size = box.getSize(new THREE.Vector3())
  const centro = box.getCenter(new THREE.Vector3())
  const vfov = (camera.fov * Math.PI) / 180
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect)
  const radio = Math.sqrt(size.x ** 2 + size.y ** 2 + size.z ** 2) / 2
  const dist = Math.max(radio / Math.sin(Math.min(vfov, hfov) / 2), 6) * (props.tipo === 'dona' ? 1.12 : 0.92)
  const dir = props.tipo === 'dona' ? new THREE.Vector3(0, 0.35, 1) : props.tipo === 'barras-h' ? new THREE.Vector3(0.15, 0.85, 1) : new THREE.Vector3(0.25, 0.55, 1)
  controls.target.copy(centro)
  camera.position.copy(centro).add(dir.normalize().multiplyScalar(dist))
  controls.minDistance = dist * 0.4
  controls.maxDistance = dist * 2
  camera.near = dist / 50; camera.far = dist * 6
  camera.updateProjectionMatrix()
  controls.update()
}

function construir() {
  if (!scene) return
  limpiar()
  grupo = new THREE.Group()
  scene.add(grupo)
  if (props.tipo === 'dona') construirDona()
  else construirBarras(props.tipo === 'barras-h')
  encuadrar()
  t0 = performance.now()
}

function ajustar() {
  if (!renderer || !host.value) return
  const w = host.value.clientWidth, h = host.value.clientHeight
  renderer.setSize(w, h, false)
  camera.aspect = w / Math.max(h, 1)
  camera.updateProjectionMatrix()
  encuadrar()
}

function bucle() {
  raf = requestAnimationFrame(bucle)
  const k = Math.min(1, (performance.now() - t0) / 900)
  const e = 1 - Math.pow(1 - k, 3)
  meshes.forEach((o) => {
    const dest = o.mesh === hover ? 1 : 0
    o.hover += (dest - o.hover) * 0.18
    if (o.dona) {
      const d = o.mesh.userData.dir
      const out = 0.28 * o.hover
      o.mesh.position.set(d.x * out, d.y * out, 0)
      o.mesh.scale.setScalar(0.4 + 0.6 * e)
    } else {
      const h = o.h * e, b = (o.base || 0) * e
      if (o.horizontal) { o.mesh.scale.x = Math.max(h, 0.001); o.mesh.position.x = b + h / 2 }
      else { o.mesh.scale.y = Math.max(h, 0.001); o.mesh.position.y = b + h / 2 }
      o.mesh.material.emissive.setHex(o.hover > 0.05 ? AMARILLO : 0x000000)
      o.mesh.material.emissiveIntensity = 0.28 * o.hover
    }
  })
  if (props.tipo === 'dona' && !hover && grupo && k >= 1) grupo.rotation.z += 0.0015
  controls.update()
  renderer.render(scene, camera)
}

function moverRaton(ev) {
  const rc = canvas.value.getBoundingClientRect()
  mouse.x = ((ev.clientX - rc.left) / rc.width) * 2 - 1
  mouse.y = -((ev.clientY - rc.top) / rc.height) * 2 + 1
  ray.setFromCamera(mouse, camera)
  const hit = ray.intersectObjects(meshes.map((m) => m.mesh), false)[0]
  hover = hit ? hit.object : null
  canvas.value.style.cursor = hover ? 'pointer' : 'grab'
  if (hover) {
    tipTitulo.value = hover.userData.titulo
    tipLineas.value = hover.userData.lineas
    tipVisible.value = true
    nextFrame(() => {
      const t = tip.value
      if (!t) return
      const x = Math.min(ev.clientX - rc.left + 14, rc.width - t.offsetWidth - 6)
      const y = Math.max(ev.clientY - rc.top - t.offsetHeight - 10, 4)
      t.style.transform = `translate(${x}px, ${y}px)`
    })
  } else tipVisible.value = false
}
const nextFrame = (f) => requestAnimationFrame(f)

onMounted(() => {
  renderer = new THREE.WebGLRenderer({ canvas: canvas.value, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200)
  controls = new OrbitControls(camera, canvas.value)
  controls.enableDamping = true
  controls.enablePan = false
    controls.maxPolarAngle = Math.PI / 2.05
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc6b0, 1.6))
  const sol = new THREE.DirectionalLight(0xffffff, 1.7)
  sol.position.set(6, 12, 9)
  scene.add(sol)
  const rel = new THREE.DirectionalLight(0xfff0cc, 0.6)
  rel.position.set(-8, 4, -6)
  scene.add(rel)
  ro = new ResizeObserver(ajustar)
  ro.observe(host.value)
  canvas.value.addEventListener('pointermove', moverRaton)
  canvas.value.addEventListener('pointerleave', () => { hover = null; tipVisible.value = false })
  ajustar()
  construir()
  bucle()
})

watch(() => [props.tipo, props.categorias, props.series], construir, { deep: true })

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  ro && ro.disconnect()
  limpiar()
  controls && controls.dispose()
  renderer && renderer.dispose()
})
</script>

<style>
.g3d { position: relative; width: 100%; border-radius: 12px; background: linear-gradient(180deg, #ffffff 0%, #f4efe3 100%); border: 1px solid rgba(0,0,0,.08); overflow: hidden; }
.g3d-canvas { width: 100%; height: 100%; display: block; cursor: grab; touch-action: none; }
.g3d-centro { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
.g3d-centro-val { font-size: 24px; font-weight: 800; color: #141414; }
.g3d-centro-lbl { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: rgba(0,0,0,.5); }
.g3d-tip { position: absolute; left: 0; top: 0; pointer-events: none; background: #fff; color: #141414; border-radius: 10px; border-left: 4px solid #FFB800; padding: 7px 11px; font-size: 12px; display: flex; flex-direction: column; gap: 2px; box-shadow: 0 6px 18px rgba(0,0,0,.4); white-space: nowrap; z-index: 2; }
.g3d-tip i { display: inline-block; width: 9px; height: 9px; border-radius: 3px; margin-right: 6px; }
.g3d-hint { position: absolute; right: 10px; bottom: 6px; font-size: 10px; color: rgba(0,0,0,.35); pointer-events: none; }
</style>
