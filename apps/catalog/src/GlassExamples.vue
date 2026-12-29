<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { UiSurface, UiButton, UiSlider, UiSwitch } from '@ai-design-system/ui'
import { createAnalyticSpring } from '@ai-design-system/effects'

const props = withDefaults(
  defineProps<{ forceGlass?: boolean; respectSystemReduce?: boolean }>(),
  { forceGlass: false, respectSystemReduce: false },
)
const emit = defineEmits<{ 'update:respectSystemReduce': [value: boolean] }>()

const tabs = [
  { name: '概览', icon: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z' },
  { name: '作品', icon: 'm12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5' },
  { name: '折射', icon: 'M12 3s6 6.8 6 11a6 6 0 1 1-12 0c0-4.2 6-11 6-11z' },
  { name: '动态', icon: 'M3 12h4l2.5-6 4 12 2.5-6h5' },
] as const
type TabName = (typeof tabs)[number]['name']

const wallpapers = [
  { id: 'ventura', label: 'Ventura 橙红', swatch: 'linear-gradient(135deg, #ff7a1a, #d81b60)' },
  { id: 'sonoma', label: 'Sonoma 极光', swatch: 'linear-gradient(135deg, #2dd4bf, #0284c7)' },
  { id: 'optics', label: '折射标尺', swatch: 'linear-gradient(135deg, #f43f5e, #0ea5e9)' },
] as const

const offset = ref([36])
const tab = ref<TabName>('概览')
const wallpaper = ref<(typeof wallpapers)[number]['id']>('optics')
const puckOffset = ref({ x: -64, y: -4 })
const sysReducedTransparency = ref(false)
const localRespectReduce = ref(false)
const quickSwitch = ref(true)

const opticsPresets = [
  { id: 'crystal', label: '晶莹水滴', size: 100, depth: 48, bend: 95, dispersion: 140, zoom: 112, frost: 1 },
  { id: 'prism', label: '霓虹棱镜', size: 120, depth: 78, bend: 145, dispersion: 285, zoom: 132, frost: 0 },
  { id: 'soft', label: '柔和磨砂', size: 100, depth: 42, bend: 80, dispersion: 60, zoom: 104, frost: 20 },
] as const

type OpticsPreset = (typeof opticsPresets)[number]

const lensSize = ref([100])
const lensDepth = ref([48])
const lensBend = ref([95])
const lensDispersion = ref([140])
const lensZoom = ref([112])
const lensFrost = ref([1])

function applyOpticsPreset(preset: OpticsPreset) {
  lensSize.value = [preset.size]
  lensDepth.value = [preset.depth]
  lensBend.value = [preset.bend]
  lensDispersion.value = [preset.dispersion]
  lensZoom.value = [preset.zoom]
  lensFrost.value = [preset.frost]
}

const activeOpticsPreset = computed(() =>
  opticsPresets.find(
    (p) =>
      lensSize.value[0] === p.size &&
      lensDepth.value[0] === p.depth &&
      lensBend.value[0] === p.bend &&
      lensDispersion.value[0] === p.dispersion &&
      lensZoom.value[0] === p.zoom &&
      lensFrost.value[0] === p.frost,
  )?.id ?? null,
)

function resetOptics() {
  applyOpticsPreset(opticsPresets[0])
}

const respectReduceModel = computed({
  get: () => props.respectSystemReduce ?? localRespectReduce.value,
  set: (v: boolean) => {
    localRespectReduce.value = v
    emit('update:respectSystemReduce', v)
  },
})
const effectiveForceGlass = computed(() => props.forceGlass && !respectReduceModel.value)

const tabsEl = ref<HTMLElement>()
const thumbLifted = ref(false)
const thumbRect = ref({ x: 0, w: 78, h: 52, lift: 0, ready: false })

const xSpring = createAnalyticSpring(0, { stiffness: 380, damping: 29, mass: 1 })
const wSpring = createAnalyticSpring(78, { stiffness: 380, damping: 29, mass: 1 })
const liftSpring = createAnalyticSpring(0, { stiffness: 360, damping: 27, mass: 1 })

let thumbRaf = 0
let lastTick = 0
let liftTimer: ReturnType<typeof setTimeout> | null = null
let tabsObserver: ResizeObserver | undefined

let draggingPuck = false
let puckStartX = 0
let puckStartY = 0
let puckOrigX = 0
let puckOrigY = 0

let tabPointerId: number | null = null
let tabStartClientX = 0
let tabDragOffsetX = 0
let draggingTab = false

function isReducedMotion() {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
}

function getTabButtons(): HTMLElement[] {
  if (!tabsEl.value) return []
  return Array.from(tabsEl.value.querySelectorAll<HTMLElement>('.glass-study-tab'))
}

function getTabGeometry(name: string) {
  const buttons = getTabButtons()
  const idx = tabs.findIndex((t) => t.name === name)
  const btn = buttons[idx >= 0 ? idx : 0]
  if (!btn) return null
  return { x: btn.offsetLeft, w: btn.offsetWidth, h: btn.offsetHeight }
}

function tickThumb(now: number) {
  const dt = lastTick ? Math.min(0.05, Math.max(0.001, (now - lastTick) / 1000)) : 1 / 60
  lastTick = now
  xSpring.step(dt)
  wSpring.step(dt)
  liftSpring.step(dt)
  thumbRect.value = {
    x: xSpring.value,
    w: wSpring.value,
    h: thumbRect.value.h,
    lift: Math.max(0, liftSpring.value),
    ready: true,
  }
  if (!xSpring.isSettled() || !wSpring.isSettled() || !liftSpring.isSettled()) {
    thumbRaf = requestAnimationFrame(tickThumb)
  } else {
    thumbRaf = 0
    lastTick = 0
  }
}

function startThumbLoop() {
  if (!thumbRaf && typeof requestAnimationFrame === 'function') {
    lastTick = 0
    thumbRaf = requestAnimationFrame(tickThumb)
  }
}

function syncThumbToTab(name: string, immediate = false) {
  const geom = getTabGeometry(name)
  if (!geom || geom.w <= 0) return
  thumbRect.value = { ...thumbRect.value, h: geom.h }
  if (immediate || isReducedMotion() || !thumbRect.value.ready) {
    xSpring.snap(geom.x)
    wSpring.snap(geom.w)
    liftSpring.snap(0)
    thumbRect.value = { x: geom.x, w: geom.w, h: geom.h, lift: 0, ready: true }
    return
  }
  xSpring.setTarget(geom.x)
  wSpring.setTarget(geom.w)
  startThumbLoop()
}

function pulseLift() {
  if (isReducedMotion()) return
  if (liftTimer) clearTimeout(liftTimer)
  thumbLifted.value = true
  liftSpring.setTarget(1)
  startThumbLoop()
  liftTimer = setTimeout(() => {
    liftTimer = null
    if (!draggingTab) {
      thumbLifted.value = false
      liftSpring.setTarget(0)
      startThumbLoop()
    }
  }, 170)
}

function selectTab(name: TabName) {
  if (tab.value !== name) {
    tab.value = name
  }
  pulseLift()
}

function onTabsPointerDown(e: PointerEvent) {
  if (e.button !== 0 && e.pointerType !== 'touch') return
  const container = tabsEl.value
  if (!container) return
  tabPointerId = e.pointerId
  tabStartClientX = e.clientX
  const containerRect = container.getBoundingClientRect()
  const pointerX = e.clientX - containerRect.left
  tabDragOffsetX = pointerX - xSpring.value
  draggingTab = false
  if (!isReducedMotion()) {
    thumbLifted.value = true
    liftSpring.setTarget(1)
    startThumbLoop()
  }
}

function onTabsPointerMove(e: PointerEvent) {
  if (tabPointerId === null || e.pointerId !== tabPointerId) return
  const container = tabsEl.value
  if (!container) return
  if (!draggingTab && Math.abs(e.clientX - tabStartClientX) < 5) return
  if (!draggingTab) {
    draggingTab = true
    container.setPointerCapture?.(e.pointerId)
  }
  const buttons = getTabButtons()
  if (!buttons.length) return
  const first = buttons[0]
  const last = buttons[buttons.length - 1]
  const minX = first.offsetLeft
  const maxX = last.offsetLeft + last.offsetWidth - thumbRect.value.w
  const containerRect = container.getBoundingClientRect()
  const rawX = e.clientX - containerRect.left - tabDragOffsetX
  const clampedX = Math.max(minX, Math.min(maxX, rawX))
  xSpring.setTarget(clampedX)
  startThumbLoop()

  const center = clampedX + thumbRect.value.w * 0.5
  let closestIdx = 0
  let bestDist = Infinity
  buttons.forEach((btn, idx) => {
    const btnCenter = btn.offsetLeft + btn.offsetWidth * 0.5
    const d = Math.abs(center - btnCenter)
    if (d < bestDist) {
      bestDist = d
      closestIdx = idx
    }
  })
  const nextTab = tabs[closestIdx]?.name
  if (nextTab && nextTab !== tab.value) {
    tab.value = nextTab
    wSpring.setTarget(buttons[closestIdx].offsetWidth)
  }
}

function finishTabsPointer(e: PointerEvent) {
  if (tabPointerId === null || e.pointerId !== tabPointerId) return
  const wasDragging = draggingTab
  tabPointerId = null
  draggingTab = false
  if (liftTimer) {
    clearTimeout(liftTimer)
    liftTimer = null
  }
  thumbLifted.value = false
  liftSpring.setTarget(0)
  if (wasDragging) {
    syncThumbToTab(tab.value, false)
  } else {
    startThumbLoop()
  }
}

// Compute Glisse-style expanding lens transform & centered optical zoom copy row.
const thumbScale = computed(() => {
  const lift = thumbRect.value.lift
  const w = Math.max(1, thumbRect.value.w)
  const h = Math.max(1, thumbRect.value.h)
  const sizeRatio = lensSize.value[0] / 100
  const baseRatio = 1 + (sizeRatio - 1) * 0.28
  const sx = baseRatio + ((10 * sizeRatio) / w) * lift
  const sy = baseRatio + ((9 * sizeRatio) / h) * lift
  return { sx, sy }
})

const thumbStyle = computed(() => {
  const { sx, sy } = thumbScale.value
  return {
    width: `${thumbRect.value.w.toFixed(2)}px`,
    height: `${thumbRect.value.h.toFixed(2)}px`,
    transform: `translate3d(${thumbRect.value.x.toFixed(2)}px, 0, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
    opacity: thumbRect.value.ready ? 1 : 0,
  }
})

const isThumbAway = computed(() => {
  const geom = getTabGeometry(tab.value)
  return !geom || Math.abs(thumbRect.value.x - geom.x) > 1.5
})

const rowSyncStyle = computed(() => {
  const { sx, sy } = thumbScale.value
  const w = thumbRect.value.w
  const h = thumbRect.value.h
  const lift = thumbRect.value.lift
  const zoomRatio = lensZoom.value[0] / 100
  const baseZoom = 1 + (zoomRatio - 1) * 0.72
  const z = isThumbAway.value ? baseZoom : baseZoom + (zoomRatio - baseZoom) * Math.max(lift, 0.2)
  const cx = thumbRect.value.x + w / 2
  const cy = h / 2
  return {
    transform: `translate3d(${(w / 2).toFixed(2)}px, ${(h / 2).toFixed(2)}px, 0) scale(${(z / sx).toFixed(5)}, ${(z / sy).toFixed(5)}) translate3d(${(-cx).toFixed(2)}px, ${(-cy).toFixed(2)}px, 0)`,
  }
})

function previewLift() {
  if (isReducedMotion()) return
  if (liftTimer) clearTimeout(liftTimer)
  thumbLifted.value = true
  liftSpring.setTarget(1)
  startThumbLoop()
  liftTimer = setTimeout(() => {
    liftTimer = null
    if (!draggingTab) {
      thumbLifted.value = false
      liftSpring.setTarget(0)
      startThumbLoop()
    }
  }, 750)
}

watch([() => lensSize.value[0], () => lensZoom.value[0]], () => {
  previewLift()
})

watch(tab, (next) => {
  if (!draggingTab) {
    syncThumbToTab(next, false)
  }
})

onMounted(() => {
  sysReducedTransparency.value =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-transparency: reduce)')?.matches)
  nextTick(() => {
    syncThumbToTab(tab.value, true)
  })
  if (typeof ResizeObserver !== 'undefined' && tabsEl.value) {
    tabsObserver = new ResizeObserver(() => {
      if (!draggingTab) syncThumbToTab(tab.value, true)
    })
    tabsObserver.observe(tabsEl.value)
  }
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (!draggingTab) syncThumbToTab(tab.value, true)
    })
  }
})

onUnmounted(() => {
  if (thumbRaf) cancelAnimationFrame(thumbRaf)
  if (liftTimer) clearTimeout(liftTimer)
  tabsObserver?.disconnect()
})

function onPuckDown(e: PointerEvent) {
  draggingPuck = true
  puckStartX = e.clientX
  puckStartY = e.clientY
  puckOrigX = puckOffset.value.x
  puckOrigY = puckOffset.value.y
  ;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
}
function onPuckMove(e: PointerEvent) {
  if (!draggingPuck) return
  puckOffset.value = {
    x: Math.max(-180, Math.min(180, puckOrigX + (e.clientX - puckStartX))),
    y: Math.max(-70, Math.min(70, puckOrigY + (e.clientY - puckStartY))),
  }
}
function onPuckUp() {
  draggingPuck = false
}
</script>
<template>
  <section
    class="glass-study"
    :data-ui-force-glass="effectiveForceGlass ? 'true' : undefined"
    aria-label="液态玻璃材质预览"
  >
    <div class="glass-study-heading">
      <div>
        <strong>液态玻璃</strong>
      </div>
      <div class="glass-study-controls">
        <div class="glass-wallpapers" role="group" aria-label="壁纸氛围">
          <button
            v-for="wp in wallpapers"
            :key="wp.id"
            type="button"
            class="glass-wallpaper-dot"
            :aria-label="wp.label"
            :title="wp.label"
            :aria-pressed="wallpaper === wp.id"
            :style="{ background: wp.swatch }"
            @click="wallpaper = wp.id"
          />
        </div>
        <UiButton
          v-if="forceGlass && sysReducedTransparency"
          size="sm"
          variant="ghost"
          title="检测到系统开启了「减少透明效果」，可切换预览穿透或遵循实色降级"
          @click="respectReduceModel = !respectReduceModel"
        >
          {{ respectReduceModel ? '开启透明预览' : '遵循实色降级' }}
        </UiButton>
        <UiButton size="sm" variant="secondary" @click="puckOffset = { x: -64, y: -4 }">水滴归位</UiButton>
        <UiSlider v-model="offset" label="背景位置" unit="%" />
      </div>
    </div>
    <div
      class="glass-study-scene"
      :data-wallpaper="wallpaper"
      :style="{
        '--glass-position': offset[0] + '%',
        '--glass-study-frost': lensFrost[0] + 'px',
        '--glass-study-toolbar-frost': Math.max(0, lensFrost[0]) + 'px',
      }"
    >
      <div class="glass-study-art" aria-hidden="true">
        <span class="glass-art-stripe" />
        <span class="glass-art-ring" />
        <span class="glass-art-orb" />
      </div>
      <UiSurface
        material="liquid"
        glass-variant="clear"
        interactive
        :lens-depth="lensDepth[0] / 100"
        :lens-bend="lensBend[0] / 100"
        :lens-dispersion="lensDispersion[0] / 100"
        :lens-zoom="lensZoom[0] / 100"
        class="glass-study-toolbar"
      >
        <div
          ref="tabsEl"
          class="glass-study-tabs"
          :data-away="isThumbAway ? 'true' : undefined"
          role="group"
          aria-label="玻璃导航示例"
          @pointerdown="onTabsPointerDown"
          @pointermove="onTabsPointerMove"
          @pointerup="finishTabsPointer"
          @pointercancel="finishTabsPointer"
        >
          <UiButton
            v-for="item in tabs"
            :key="item.name"
            variant="ghost"
            class="glass-study-tab"
            :aria-pressed="tab === item.name"
            @click="selectTab(item.name)"
          >
            <svg class="glass-tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path :d="item.icon" />
            </svg>
            <span class="glass-tab-label">{{ item.name }}</span>
          </UiButton>
          <span
            class="glass-tab-tint"
            :data-lifted="thumbLifted ? 'true' : undefined"
            :style="thumbStyle"
            aria-hidden="true"
          >
            <span class="glass-tab-row" :style="rowSyncStyle">
              <span v-for="item in tabs" :key="item.name" class="glass-tab-copy">
                <svg class="glass-tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path :d="item.icon" />
                </svg>
                <span class="glass-tab-label">{{ item.name }}</span>
              </span>
            </span>
          </span>
        </div>
      </UiSurface>
      <div
        class="glass-study-puck-wrap"
        :style="{
          transform: `translate3d(${puckOffset.x}px, ${puckOffset.y}px, 0) scale(${(lensSize[0] / 100).toFixed(3)})`,
        }"
        @pointerdown="onPuckDown"
        @pointermove="onPuckMove"
        @pointerup="onPuckUp"
        @pointercancel="onPuckUp"
      >
        <UiSurface
          material="liquid"
          glass-variant="clear"
          interactive
          :lens-depth="lensDepth[0] / 100"
          :lens-bend="lensBend[0] / 100"
          :lens-dispersion="lensDispersion[0] / 100"
          :lens-zoom="lensZoom[0] / 100"
          class="glass-study-puck"
        >
          <span class="glass-puck-dot" aria-hidden="true" />
          <strong>按住拖拽这颗液态水滴</strong>
          <small>斯涅尔导角折射 + 光学色散</small>
        </UiSurface>
      </div>
      <div class="glass-study-bottom">
        <UiSurface
          material="liquid"
          glass-variant="regular"
          :lens-depth="lensDepth[0] / 100"
          :lens-bend="lensBend[0] / 100"
          :lens-dispersion="lensDispersion[0] / 100"
          :lens-zoom="lensZoom[0] / 100"
          class="glass-study-widgets"
        >
          <UiSwitch v-model="quickSwitch" label="液态开关" />
          <UiButton size="sm" variant="outline">玻璃胶囊</UiButton>
        </UiSurface>
        <UiSurface
          material="liquid"
          glass-variant="regular"
          interactive
          :lens-depth="lensDepth[0] / 100"
          :lens-bend="lensBend[0] / 100"
          :lens-dispersion="lensDispersion[0] / 100"
          :lens-zoom="lensZoom[0] / 100"
          class="glass-study-caption"
        >
          <span>正在浏览</span>
          <strong>{{ tab }} <small>光与水滴的折射交叠</small></strong>
        </UiSurface>
      </div>
    </div>
    <div class="glass-study-tuners" aria-label="液态玻璃光学参数调节">
      <div class="glass-tuners-head">
        <div>
          <strong>光学参数</strong>
        </div>
        <div class="glass-tuners-actions" role="group" aria-label="光学预设">
          <UiButton
            v-for="preset in opticsPresets"
            :key="preset.id"
            size="sm"
            :variant="activeOpticsPreset === preset.id ? 'primary' : 'secondary'"
            :aria-pressed="activeOpticsPreset === preset.id"
            @click="applyOpticsPreset(preset)"
          >
            {{ preset.label }}
          </UiButton>
          <UiButton size="sm" variant="ghost" @click="resetOptics">恢复默认</UiButton>
        </div>
      </div>
      <div class="glass-tuners-grid">
        <div class="glass-tuner-item">
          <div class="glass-tuner-meta">
            <span>尺寸 <em>Size</em></span>
            <output>{{ lensSize[0] }}%</output>
          </div>
          <UiSlider v-model="lensSize" :min="75" :max="140" :step="1" label="尺寸 Size" unit="%" />
        </div>
        <div class="glass-tuner-item">
          <div class="glass-tuner-meta">
            <span>厚度 <em>Depth</em></span>
            <output>{{ (lensDepth[0] / 100).toFixed(2) }}</output>
          </div>
          <UiSlider v-model="lensDepth" :min="15" :max="85" :step="1" label="厚度 Depth" />
        </div>
        <div class="glass-tuner-item">
          <div class="glass-tuner-meta">
            <span>折射 <em>Bend</em></span>
            <output>{{ (lensBend[0] / 100).toFixed(2) }}</output>
          </div>
          <UiSlider v-model="lensBend" :min="20" :max="150" :step="5" label="折射 Bend" />
        </div>
        <div class="glass-tuner-item">
          <div class="glass-tuner-meta">
            <span>色散 <em>Dispersion</em></span>
            <output>{{ (lensDispersion[0] / 100).toFixed(2) }}</output>
          </div>
          <UiSlider v-model="lensDispersion" :min="0" :max="300" :step="5" label="色散 Dispersion" />
        </div>
        <div class="glass-tuner-item">
          <div class="glass-tuner-meta">
            <span>放大 <em>Zoom</em></span>
            <output>{{ (lensZoom[0] / 100).toFixed(2) }}x</output>
          </div>
          <UiSlider v-model="lensZoom" :min="100" :max="136" :step="1" label="放大 Zoom" />
        </div>
        <div class="glass-tuner-item">
          <div class="glass-tuner-meta">
            <span>磨砂 <em>Frost</em></span>
            <output>{{ lensFrost[0] }}px</output>
          </div>
          <UiSlider v-model="lensFrost" :min="0" :max="24" :step="1" label="磨砂 Frost" unit="px" />
        </div>
      </div>
    </div>
  </section>
</template>
<style>
.glass-study { margin-bottom: 24px; }
.glass-study-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 4px 4px 14px; }
.glass-study-heading p { margin: 5px 0 0; font-size: .82em; color: var(--ui-muted); }
.glass-study-hint { font-size: .78em; color: var(--ui-info); }
.glass-study-toggle { padding: 0; border: 0; background: transparent; color: inherit; text-decoration: underline; cursor: pointer; font: inherit; }
.glass-study-controls { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; }
.glass-study-controls .ui-field { width: 180px; }
.glass-wallpapers { display: inline-flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 999px; background: color-mix(in srgb, var(--ui-surface) 55%, transparent); border: 1px solid color-mix(in srgb, var(--ui-border) 70%, transparent); }
.glass-wallpaper-dot { width: 16px; height: 16px; border-radius: 50%; border: 1.5px solid color-mix(in srgb, var(--ui-lg-specular) 85%, transparent); cursor: pointer; padding: 0; transition: transform var(--ui-fast) ease, box-shadow var(--ui-fast) ease; }
.glass-wallpaper-dot[aria-pressed="true"] { transform: scale(1.16); box-shadow: 0 0 0 2px var(--ui-accent); }

.glass-study-scene {
  position: relative;
  overflow: hidden;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 28px 24px;
  border-radius: 28px;
  background: #c2410c;
  color: #0e1e2b;
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--ui-lg-specular) 40%, transparent), 0 18px 42px -12px color-mix(in srgb, var(--ui-text) 18%, transparent);
}
.glass-study-art {
  position: absolute;
  inset: -20% -35%;
  transform: translateX(calc((var(--glass-position) - 50%) * .35));
  background:
    radial-gradient(ellipse 56% 72% at 62% 24%, #fb923c 0%, #ea580c 42%, transparent 72%),
    radial-gradient(ellipse 68% 74% at 38% 72%, #e11d48 0%, #881337 52%, transparent 78%),
    linear-gradient(128deg, #fdba74 0%, #f97316 28%, #be123c 56%, #4c0519 82%, #1e1b4b 100%);
}
.glass-study-scene[data-wallpaper="sonoma"] .glass-study-art {
  background:
    radial-gradient(ellipse 60% 70% at 30% 30%, #34d399 0%, #059669 44%, transparent 72%),
    radial-gradient(ellipse 64% 72% at 72% 68%, #38bdf8 0%, #1d4ed8 54%, transparent 80%),
    linear-gradient(135deg, #0f766e 0%, #0369a1 50%, #1e1b4b 100%);
}
.glass-study-scene[data-wallpaper="optics"] .glass-study-art {
  background:
    radial-gradient(ellipse 56% 64% at 24% 26%, rgba(186, 230, 253, 0.36) 0%, transparent 56%),
    radial-gradient(ellipse 52% 62% at 78% 72%, rgba(56, 189, 248, 0.28) 0%, transparent 58%),
    linear-gradient(135deg, #0f172a 0%, #1e293b 48%, #0c4a6e 100%);
}
.glass-art-stripe,
.glass-art-ring,
.glass-art-orb {
  opacity: 0;
  pointer-events: none;
}
.glass-study-scene[data-wallpaper="optics"] :is(.glass-art-stripe, .glass-art-ring, .glass-art-orb) {
  opacity: 1;
}
.glass-art-stripe {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.08) 0px, rgba(255, 255, 255, 0.08) 1px, transparent 1px, transparent 28px);
}
.glass-art-ring {
  position: absolute;
  left: 38%;
  top: 8%;
  width: 320px;
  height: 320px;
  border: 24px solid rgba(125, 211, 252, 0.28);
  border-radius: 50%;
  box-shadow: inset 0 2px 10px rgba(255, 255, 255, 0.24), 0 24px 48px rgba(15, 23, 42, 0.35);
}
.glass-art-orb {
  position: absolute;
  left: 56%;
  top: 42%;
  width: 190px;
  height: 190px;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 30%, rgba(224, 242, 254, 0.85), rgba(56, 189, 248, 0.65) 58%, rgba(14, 116, 144, 0.8) 100%);
  box-shadow: 0 20px 44px rgba(15, 23, 42, 0.35);
}

/* Genuine Glisse TabBar: neutral silver-white / deep charcoal capsule + synced blue clip-row + lifted magnifying lens */
.glass-study .glass-study-toolbar {
  padding: 4px;
  border-radius: 999px;
  min-height: 0;
  z-index: 4;
  overflow: visible;
}
.glass-study .glass-study-toolbar .ui-lens {
  overflow: hidden;
  border-radius: inherit;
}
.glass-study-scene .glass-study-toolbar.ui-surface[data-ui-glass] {
  --ui-glass-fill: rgba(238, 240, 246, 0.44);
  --ui-glass-blur: var(--glass-study-toolbar-frost, 3px);
  --ui-glass-saturation: 1.45;
  --ui-glass-brightness: 1.0;
}
.glass-study .glass-study-tabs {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-wrap: nowrap;
  touch-action: none;
  user-select: none;
}
.glass-study .glass-study-tabs .ui-button.glass-study-tab,
.glass-study .glass-study-tabs .ui-button.glass-study-tab[data-variant="ghost"] {
  position: relative;
  z-index: 2;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 78px;
  min-width: 78px;
  height: 52px;
  min-height: 52px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow: none;
  color: color-mix(in srgb, var(--ui-text) 80%, transparent);
  font-size: 11px;
  font-weight: 600;
  line-height: 1.1;
  transition: color var(--ui-fast) ease;
}
.glass-study .glass-study-tabs .ui-button.glass-study-tab:hover:not(:disabled):not([aria-pressed="true"]),
.glass-study .glass-study-tabs .ui-button.glass-study-tab[data-variant="ghost"]:hover:not(:disabled):not([aria-pressed="true"]) {
  background: transparent;
  border-color: transparent;
  box-shadow: none;
  color: var(--ui-text);
}
.ui-theme .glass-study .glass-study-tabs .ui-button.glass-study-tab:active:not(:disabled),
.ui-theme .glass-study .glass-study-tabs .ui-button.glass-study-tab[data-variant="ghost"]:active:not(:disabled),
.glass-study .glass-study-tabs .ui-button.glass-study-tab:active:not(:disabled),
.glass-study .glass-study-tabs .ui-button.glass-study-tab[data-variant="ghost"]:active:not(:disabled) {
  transform: none;
  background: transparent;
  border-color: transparent;
  box-shadow: none;
}
.glass-study .glass-study-tabs:not([data-away="true"]) .ui-button.glass-study-tab[aria-pressed="true"],
.glass-study .glass-study-tabs:not([data-away="true"]) .ui-button.glass-study-tab[data-variant="ghost"][aria-pressed="true"] {
  color: transparent;
}
.glass-study .glass-study-tabs .ui-button.glass-study-tab:focus-visible {
  outline: 2px solid var(--ui-accent);
  outline-offset: -3px;
}
.glass-study .glass-study-tabs .ui-button.glass-study-tab .glass-tab-icon,
.glass-study .glass-tab-copy .glass-tab-icon,
.glass-tab-icon {
  width: 22px;
  height: 22px;
  flex: none;
}
.glass-tab-label {
  display: block;
}
.glass-tab-tint {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 3;
  overflow: hidden;
  border-radius: 999px;
  pointer-events: none;
  color: var(--ui-accent);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--ui-lg-specular) 90%, transparent) 0%,
    color-mix(in srgb, var(--ui-lg-specular) 72%, transparent) 56%,
    color-mix(in srgb, var(--ui-lg-specular) 82%, transparent) 100%
  );
  -webkit-backdrop-filter: blur(var(--glass-study-frost, 3px)) saturate(1.85) brightness(1.04);
  backdrop-filter: blur(var(--glass-study-frost, 3px)) saturate(1.85) brightness(1.04);
  box-shadow:
    inset 0 1.5px 0 color-mix(in srgb, var(--ui-lg-specular) 98%, transparent),
    inset 0 -1px 0 color-mix(in srgb, var(--ui-lg-specular) 45%, transparent),
    0 1px 2px color-mix(in srgb, var(--ui-text) 8%, transparent),
    0 4px 12px -2px color-mix(in srgb, var(--ui-text) 16%, transparent),
    0 8px 20px -6px color-mix(in srgb, var(--ui-text) 12%, transparent);
  transform-origin: center center;
  will-change: transform, width;
  transition: background var(--ui-fast) ease, box-shadow var(--ui-fast) ease, backdrop-filter var(--ui-fast) ease;
}
.glass-tab-tint::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--ui-lg-specular) 98%, transparent) 0%,
    color-mix(in srgb, var(--ui-lg-specular) 24%, transparent) 38%,
    color-mix(in srgb, var(--ui-lg-specular) 12%, transparent) 64%,
    color-mix(in srgb, var(--ui-lg-specular) 76%, transparent) 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  pointer-events: none;
}
.glass-tab-tint[data-lifted="true"] {
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--ui-lg-specular) 62%, transparent) 0%,
    color-mix(in srgb, var(--ui-lg-specular) 36%, transparent) 54%,
    color-mix(in srgb, var(--ui-lg-specular) 50%, transparent) 100%
  );
  -webkit-backdrop-filter: blur(var(--glass-study-frost, 3px)) saturate(2.1) brightness(1.06);
  backdrop-filter: blur(var(--glass-study-frost, 3px)) saturate(2.1) brightness(1.06);
  box-shadow:
    inset 0 1.5px 0 var(--ui-lg-specular),
    inset 0 -1px 0 color-mix(in srgb, var(--ui-lg-specular) 55%, transparent),
    0 4px 10px color-mix(in srgb, var(--ui-text) 14%, transparent),
    0 14px 32px -4px color-mix(in srgb, var(--ui-text) 28%, transparent);
}
.glass-tab-row {
  display: flex;
  height: 100%;
  transform-origin: 0 0;
  will-change: transform;
}
.glass-tab-copy {
  display: inline-flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 78px;
  height: 52px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.1;
}

.glass-study-puck-wrap {
  z-index: 3;
  cursor: grab;
  user-select: none;
  touch-action: none;
}
.glass-study-puck-wrap:active { cursor: grabbing; }
.glass-study .glass-study-puck {
  padding: 14px 24px;
  border-radius: 999px;
  color: #ffffff;
  text-shadow:
    0 1px 2px rgba(6, 10, 20, 0.56),
    0 2px 10px rgba(6, 10, 20, 0.42);
}
.glass-study .glass-study-puck .ui-surface-content {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
  padding: 2px 8px;
  border-radius: 999px;
  background: radial-gradient(
    ellipse at center,
    rgba(10, 15, 30, 0.24) 0%,
    rgba(10, 15, 30, 0.08) 72%,
    transparent 100%
  );
}
.glass-puck-dot {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--ui-accent);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--ui-accent) 28%, transparent);
}
.glass-study-puck small { font-size: 12px; opacity: .88; }

.glass-study-bottom {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  z-index: 2;
}
.glass-study .glass-study-widgets {
  padding: 10px 16px;
  border-radius: 999px;
  min-height: 0;
  color: #ffffff;
}
.glass-study .glass-study-widgets .ui-surface-content {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}
.glass-study .glass-study-widgets .ui-button[data-variant="outline"] {
  color: var(--ui-text);
}
.glass-study .glass-study-caption {
  padding: 14px 20px;
  border-radius: 26px;
  max-width: 100%;
  width: 300px;
  min-height: 0;
  color: var(--ui-lg-specular);
  --ui-glass-fill: color-mix(in srgb, var(--ui-surface-inverse) 48%, transparent);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
}
.glass-study-caption span { font-size: 11px; display: block; margin-bottom: 4px; opacity: .88; }
.glass-study-caption strong { font-size: 18px; }
.glass-study-caption small { font-size: 12px; font-weight: 400; opacity: .9; }

.glass-study-scene .ui-surface {
  --ui-glass-fill: color-mix(in srgb, var(--ui-surface-inverse) 38%, transparent);
  --ui-glass-blur: var(--glass-study-frost, 3px);
}
.ui-theme[data-ui-mode="dark"] .glass-study-scene .ui-surface {
  color: var(--ui-text);
  --ui-glass-fill: color-mix(in srgb, var(--ui-surface) var(--ui-glass-tint, 22%), transparent);
  --ui-glass-blur: var(--glass-study-frost, 3px);
}
.ui-theme[data-ui-mode="dark"] .glass-study-scene .glass-study-toolbar.ui-surface[data-ui-glass] {
  --ui-glass-fill: color-mix(in srgb, var(--ui-surface) 48%, transparent);
  --ui-glass-blur: var(--glass-study-toolbar-frost, 3px);
  --ui-glass-saturation: 1.35;
  --ui-glass-brightness: 1.0;
}
.ui-theme[data-ui-mode="dark"] .glass-study .glass-study-puck {
  text-shadow:
    0 1px 2px rgba(0, 0, 0, 0.86),
    0 2px 12px rgba(0, 0, 0, 0.65);
}
.ui-theme[data-ui-mode="dark"] .glass-study .glass-study-puck .ui-surface-content {
  background: radial-gradient(
    ellipse at center,
    rgba(6, 10, 22, 0.42) 0%,
    rgba(6, 10, 22, 0.16) 72%,
    transparent 100%
  );
}
.ui-theme[data-ui-mode="dark"] .glass-study .glass-study-widgets .ui-button[data-variant="outline"] {
  color: #ffffff;
}
.ui-theme[data-ui-mode="dark"] .glass-study .glass-study-tabs .ui-button.glass-study-tab,
.ui-theme[data-ui-mode="dark"] .glass-study .glass-study-tabs .ui-button.glass-study-tab[data-variant="ghost"] {
  color: rgba(255, 255, 255, 0.90);
}
.ui-theme[data-ui-mode="dark"] .glass-study .glass-study-tabs .ui-button.glass-study-tab:hover:not(:disabled):not([aria-pressed="true"]),
.ui-theme[data-ui-mode="dark"] .glass-study .glass-study-tabs .ui-button.glass-study-tab[data-variant="ghost"]:hover:not(:disabled):not([aria-pressed="true"]) {
  color: #ffffff;
}
.ui-theme[data-ui-mode="dark"] .glass-study .glass-study-tabs:not([data-away="true"]) .ui-button.glass-study-tab[aria-pressed="true"],
.ui-theme[data-ui-mode="dark"] .glass-study .glass-study-tabs:not([data-away="true"]) .ui-button.glass-study-tab[data-variant="ghost"][aria-pressed="true"] {
  color: transparent;
}
.ui-theme[data-ui-mode="dark"] .glass-tab-tint {
  color: var(--ui-accent);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--ui-lg-specular) 25%, transparent) 0%,
    color-mix(in srgb, var(--ui-lg-specular) 13%, transparent) 56%,
    color-mix(in srgb, var(--ui-lg-specular) 19%, transparent) 100%
  );
  -webkit-backdrop-filter: blur(var(--glass-study-frost, 3px)) saturate(1.75) brightness(1.08);
  backdrop-filter: blur(var(--glass-study-frost, 3px)) saturate(1.75) brightness(1.08);
  box-shadow:
    inset 0 1.25px 0 color-mix(in srgb, var(--ui-lg-specular) 54%, transparent),
    inset 0 -0.75px 0 color-mix(in srgb, var(--ui-lg-specular) 16%, transparent),
    0 2px 6px rgba(0, 0, 0, 0.36),
    0 8px 20px -4px rgba(0, 0, 0, 0.48);
}
.ui-theme[data-ui-mode="dark"] .glass-tab-tint::after {
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--ui-lg-specular) 62%, transparent) 0%,
    color-mix(in srgb, var(--ui-lg-specular) 12%, transparent) 42%,
    color-mix(in srgb, var(--ui-lg-specular) 8%, transparent) 64%,
    color-mix(in srgb, var(--ui-lg-specular) 38%, transparent) 100%
  );
}
.ui-theme[data-ui-mode="dark"] .glass-tab-tint[data-lifted="true"] {
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--ui-lg-specular) 18%, transparent) 0%,
    color-mix(in srgb, var(--ui-lg-specular) 8%, transparent) 54%,
    color-mix(in srgb, var(--ui-lg-specular) 14%, transparent) 100%
  );
  -webkit-backdrop-filter: blur(var(--glass-study-frost, 3px)) saturate(2) brightness(1.12);
  backdrop-filter: blur(var(--glass-study-frost, 3px)) saturate(2) brightness(1.12);
  box-shadow:
    inset 0 1.5px 0 color-mix(in srgb, var(--ui-lg-specular) 72%, transparent),
    inset 0 -0.75px 0 color-mix(in srgb, var(--ui-lg-specular) 22%, transparent),
    0 4px 10px rgba(0, 0, 0, 0.44),
    0 14px 32px -4px rgba(0, 0, 0, 0.62);
}
@media (prefers-reduced-transparency: reduce) {
  .glass-study:not([data-ui-force-glass="true"]) .glass-tab-tint {
    background: var(--ui-surface);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .glass-study:not([data-ui-force-glass="true"]) :is(.glass-study-puck, .glass-study-widgets, .glass-study-caption) {
    color: var(--ui-text);
    text-shadow: none;
  }
  .glass-study:not([data-ui-force-glass="true"]) .glass-study-puck .ui-surface-content {
    background: transparent;
  }
  .ui-theme[data-ui-mode="dark"] .glass-study:not([data-ui-force-glass="true"]) .glass-tab-tint {
    background: var(--ui-raised);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}
@media (max-width: 600px) {
  .glass-study-scene { padding: 18px 12px; min-height: 320px; }
  .glass-study-controls .ui-field { width: 100%; }
  .glass-art-caption { font-size: 46px; left: 10%; }
  .glass-study .glass-study-tabs .ui-button.glass-study-tab,
  .glass-tab-copy { width: 64px; min-width: 64px; height: 48px; min-height: 48px; }
  .glass-study .glass-study-puck { padding: 12px 18px; }
  .glass-study .glass-study-puck .ui-surface-content { white-space: normal; flex-wrap: wrap; justify-content: center; }
  .glass-study .glass-study-widgets,
  .glass-study .glass-study-caption { width: 100%; justify-content: center; }
}
.glass-study-tuners {
  margin-top: 14px;
  padding: 16px 20px 18px;
  border-radius: 22px;
  background: color-mix(in srgb, var(--ui-surface) 78%, transparent);
  border: 1px solid color-mix(in srgb, var(--ui-border) 82%, transparent);
  -webkit-backdrop-filter: blur(16px) saturate(1.4);
  backdrop-filter: blur(16px) saturate(1.4);
}
.glass-tuners-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 12px;
  margin-bottom: 14px;
}
.glass-tuners-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.glass-tuners-head strong {
  display: block;
  font-size: 14px;
}
.glass-tuners-head span {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  color: var(--ui-muted);
}
.glass-tuners-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 28px;
}
.glass-tuner-item {
  min-width: 0;
}
.glass-tuner-item .ui-field {
  width: 100%;
  gap: 0;
}
.glass-tuner-item .ui-progress-label {
  display: none;
}
.glass-tuner-meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 500;
}
.glass-tuner-meta em {
  font-style: normal;
  font-size: 11px;
  font-weight: 400;
  color: var(--ui-muted);
  margin-left: 4px;
}
.glass-tuner-meta output {
  font-variant-numeric: tabular-nums;
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-muted);
}
@media (max-width: 720px) {
  .glass-tuners-grid { grid-template-columns: 1fr; gap: 12px; }
}
</style>
