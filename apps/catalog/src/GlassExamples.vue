<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { UiSurface, UiButton, UiSlider } from '@ai-design-system/ui'
const props = withDefaults(defineProps<{ forceGlass?: boolean }>(), { forceGlass: false })
const offset = ref([36])
const tab = ref('概览')
const puckOffset = ref({ x: -64, y: -10 })
const sysReducedTransparency = ref(false)
const respectSystemReduce = ref(false)
const effectiveForceGlass = computed(() => props.forceGlass && !respectSystemReduce.value)
let dragging = false
let startX = 0
let startY = 0
let origX = 0
let origY = 0

onMounted(() => {
  sysReducedTransparency.value =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-transparency: reduce)')?.matches)
})

function onPuckDown(e: PointerEvent) {
  dragging = true
  startX = e.clientX
  startY = e.clientY
  origX = puckOffset.value.x
  origY = puckOffset.value.y
  ;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
}
function onPuckMove(e: PointerEvent) {
  if (!dragging) return
  puckOffset.value = {
    x: Math.max(-180, Math.min(180, origX + (e.clientX - startX))),
    y: Math.max(-70, Math.min(70, origY + (e.clientY - startY))),
  }
}
function onPuckUp() {
  dragging = false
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
        <strong>iOS 26 液态折射与光学边缘实验台</strong>
        <p>拖拽水滴胶囊压过红色圆环与竖线，直接观察边缘凸面弯曲折射、光学微色散与按压回弹。</p>
        <p v-if="forceGlass && sysReducedTransparency" class="glass-study-hint">
          检测到当前系统开启了「减少透明效果」，演示台已开启预览穿透模式；
          <button
            type="button"
            class="glass-study-toggle"
            @click="respectSystemReduce = !respectSystemReduce"
          >
            {{ respectSystemReduce ? '开启预览穿透' : '切换为遵循系统无障碍实色降级' }}
          </button>
        </p>
      </div>
      <div class="glass-study-controls">
        <UiButton size="sm" variant="secondary" @click="puckOffset = { x: -64, y: -10 }">水滴归位</UiButton>
        <UiSlider v-model="offset" label="背景位置" unit="%" />
      </div>
    </div>
    <div class="glass-study-scene" :style="{ '--glass-position': offset[0] + '%' }">
      <div class="glass-study-art" aria-hidden="true">
        <span class="glass-art-stripe" />
        <span class="glass-art-ring" />
        <span class="glass-art-orb" />
        <span class="glass-art-caption">LIQUID<br />GLASS 26</span>
      </div>
      <UiSurface material="liquid" glass-variant="clear" interactive class="glass-study-toolbar">
        <div class="glass-study-tabs" role="group" aria-label="玻璃导航示例">
          <UiButton
            v-for="name in ['概览', '作品', '折射', '动态']"
            :key="name"
            :variant="tab === name ? 'secondary' : 'ghost'"
            :aria-pressed="tab === name"
            @click="tab = name"
          >{{ name }}</UiButton>
        </div>
      </UiSurface>
      <div
        class="glass-study-puck-wrap"
        :style="{ transform: `translate3d(${puckOffset.x}px, ${puckOffset.y}px, 0)` }"
        @pointerdown="onPuckDown"
        @pointermove="onPuckMove"
        @pointerup="onPuckUp"
        @pointercancel="onPuckUp"
      >
        <UiSurface material="liquid" glass-variant="clear" interactive class="glass-study-puck">
          <span class="glass-puck-dot" aria-hidden="true" />
          <strong>按住拖拽这颗液态水滴</strong>
          <small>弧边弯曲折射 + 光学色散</small>
        </UiSurface>
      </div>
      <UiSurface material="liquid" glass-variant="regular" interactive class="glass-study-caption">
        <span>正在浏览</span>
        <strong>{{ tab }} <small>光与水滴的折射交叠</small></strong>
      </UiSurface>
    </div>
  </section>
</template>
<style>
.glass-study { margin-bottom: 24px; }
.glass-study-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 4px 4px 14px; }
.glass-study-heading p { margin: 5px 0 0; font-size: .82em; color: var(--ui-muted); }
.glass-study-hint { font-size: .78em; color: var(--ui-info, #0e63e5); }
.glass-study-toggle { padding: 0; border: 0; background: transparent; color: inherit; text-decoration: underline; cursor: pointer; font: inherit; }
.glass-study-controls { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; }
.glass-study-controls .ui-field { width: 180px; }
.glass-study-scene {
  position: relative;
  overflow: hidden;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 26px 24px;
  border-radius: 28px;
  background: #87b5d8;
  color: #0e1e2b;
  box-shadow: inset 0 1px 0 #ffffff88, 0 18px 42px -12px #0f234224;
}
.glass-study-art {
  position: absolute;
  inset: -20% -35%;
  transform: translateX(calc((var(--glass-position) - 50%) * .35));
  background:
    radial-gradient(circle at 24% 28%, #fef3c7 0%, transparent 40%),
    radial-gradient(circle at 76% 68%, #f472b6 0%, transparent 44%),
    linear-gradient(125deg, #38bdf8 0%, #818cf8 34%, #1e3a8a 34.4%, #0f172a 48%, #fb923c 48.4%, #fde047 68%, #2dd4bf 68.4%, #0284c7 100%);
}
.glass-art-stripe {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(90deg, #ffffff44 0px, #ffffff44 3px, transparent 3px, transparent 28px);
}
.glass-art-ring {
  position: absolute;
  left: 36%;
  top: 6%;
  width: 340px;
  height: 340px;
  border: 42px solid #f43f5e;
  border-radius: 50%;
  box-shadow: inset 0 4px 10px #ffffff99, 0 24px 48px #0f172a45;
}
.glass-art-orb {
  position: absolute;
  left: 56%;
  top: 42%;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 30%, #fef08a, #22d3ee 62%, #4f46e5 100%);
  box-shadow: 0 20px 44px #0f172a40;
}
.glass-art-caption {
  position: absolute;
  left: 26%;
  top: 24%;
  font: 800 72px/.94 Georgia, serif;
  letter-spacing: -.05em;
  color: #ffffffea;
  text-shadow: 0 6px 24px #0f172a40;
  user-select: none;
}
.glass-study .glass-study-toolbar {
  padding: 6px;
  border-radius: 999px;
  min-height: 0;
  z-index: 2;
}
.glass-study-tabs { display: flex; gap: 4px; flex-wrap: wrap; }
.glass-study-tabs .ui-button {
  min-width: 64px;
  border-color: transparent;
  background: transparent;
  color: #0f172a;
}
.glass-study-tabs .ui-button[aria-pressed="true"] {
  background: #ffffffbf;
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 8px #0f172a1c;
}
.glass-study-puck-wrap {
  z-index: 3;
  cursor: grab;
  user-select: none;
  touch-action: none;
}
.glass-study-puck-wrap:active { cursor: grabbing; }
.glass-study .glass-study-puck {
  padding: 15px 26px;
  border-radius: 999px;
  color: #0f172a;
}
.glass-study .glass-study-puck .ui-surface-content {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}
.glass-puck-dot {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--ui-accent, #0e63e5);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--ui-accent, #0e63e5) 28%, transparent);
}
.glass-study-puck small { font-size: 12px; opacity: .8; }
.glass-study .glass-study-caption {
  padding: 15px 22px;
  border-radius: 26px;
  max-width: 100%;
  width: 320px;
  min-height: 0;
  align-self: flex-end;
  z-index: 2;
  color: #0f172a;
}
.glass-study-caption span { font-size: 11px; display: block; margin-bottom: 4px; opacity: .78; }
.glass-study-caption strong { font-size: 18px; }
.glass-study-caption small { font-size: 12px; font-weight: 400; opacity: .82; }
.glass-study-scene .ui-surface {
  --ui-surface: #ffffff;
  --ui-glass-fill: color-mix(in srgb, #ffffff var(--ui-glass-tint, 10%), transparent);
}
.ui-theme[data-ui-mode="dark"] .glass-study-scene .ui-surface,
.ui-theme[data-ui-mode="dark"] .glass-study-tabs .ui-button {
  color: #f8fafc;
}
.ui-theme[data-ui-mode="dark"] .glass-study-scene .ui-surface {
  --ui-glass-fill: color-mix(in srgb, #0f172a var(--ui-glass-tint, 16%), transparent);
}
.ui-theme[data-ui-mode="dark"] .glass-study-tabs .ui-button[aria-pressed="true"] {
  background: #ffffff30;
  color: #ffffff;
}
@media (max-width: 600px) {
  .glass-study-scene { padding: 18px 12px; min-height: 320px; }
  .glass-study-controls .ui-field { width: 100%; }
  .glass-art-caption { font-size: 48px; left: 10%; }
  .glass-study .glass-study-puck { padding: 12px 18px; }
  .glass-study .glass-study-puck .ui-surface-content { white-space: normal; flex-wrap: wrap; justify-content: center; }
  .glass-study .glass-study-caption { width: 100%; }
}
</style>
