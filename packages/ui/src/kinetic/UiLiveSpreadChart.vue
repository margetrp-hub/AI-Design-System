<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";
import {
  computeSpreadRibbonLayout,
  formatCompactMetric,
  sampleSmoothSeries,
  type KineticFeel,
  type SpreadRibbonPointInput,
} from "@ai-design-system/effects";
import UiRollingNumber from "./UiRollingNumber.vue";

const props = withDefaults(
  defineProps<{
    points: ReadonlyArray<SpreadRibbonPointInput>;
    primaryLabel?: string;
    secondaryLabel?: string;
    diffLabel?: string;
    summaryTag?: string;
    formatValue?: (val: number) => string;
    formatAxis?: (val: number) => string;
    height?: number;
    feel?: KineticFeel;
    emptyText?: string;
  }>(),
  {
    primaryLabel: "主指标",
    secondaryLabel: "对比基线",
    diffLabel: "净差",
    summaryTag: "划过曲线实时追焦",
    formatValue: (v: number) => formatCompactMetric(v, 2),
    formatAxis: (v: number) => `${v < 0 ? "-" : ""}${formatCompactMetric(Math.abs(v))}`,
    height: 240,
    feel: "fluid",
    emptyText: "暂无趋势数据",
  },
);

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const scrubU = ref<number | null>(null);
const showRibbon = ref(true);
const showSecondary = ref(true);
const stageRef = ref<HTMLElement | null>(null);
const stageWidth = ref(760);
let stageResizeObserver: ResizeObserver | null = null;

onMounted(() => {
  const el = stageRef.value;
  if (!el) return;
  const updateW = (w: number) => {
    if (w > 0) stageWidth.value = Math.max(300, Math.min(760, Math.round(w)));
  };
  updateW(el.getBoundingClientRect().width);
  if (typeof ResizeObserver !== "undefined") {
    stageResizeObserver = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width ?? 0;
      updateW(w);
    });
    stageResizeObserver.observe(el);
  }
});

const layout = computed(() =>
  computeSpreadRibbonLayout(props.points, { width: stageWidth.value, height: props.height }),
);
const visibleXTicks = computed(() => {
  const ticks = layout.value.xTicks;
  if (stageWidth.value >= 440 || ticks.length <= 4) return ticks;
  const step = Math.ceil((ticks.length - 1) / 3);
  return ticks.filter((_, i) => i === 0 || i === ticks.length - 1 || i % step === 0);
});
const primarySeries = computed(() => layout.value.points.map((p) => p.primary));
const secondarySeries = computed(() => layout.value.points.map((p) => p.secondary));

const activeReadout = computed(() => {
  const lay = layout.value;
  if (lay.points.length === 0) return null;
  if (scrubU.value == null) {
    const diff = lay.avgPrimary - lay.avgSecondary;
    const rate = lay.avgPrimary > 0 ? (diff / lay.avgPrimary) * 100 : null;
    return {
      tag: props.summaryTag,
      primary: lay.avgPrimary,
      secondary: lay.avgSecondary,
      diff,
      rate,
      x: null as number | null,
      py: null as number | null,
      sy: null as number | null,
    };
  }
  const maxIdx = Math.max(0, lay.points.length - 1);
  const idxFloat = scrubU.value * maxIdx;
  const pVal = sampleSmoothSeries(primarySeries.value, idxFloat);
  const sVal = sampleSmoothSeries(secondarySeries.value, idxFloat);
  const nearest = lay.points[Math.round(idxFloat)] ?? lay.points[0];
  const syMap = (v: number) =>
    lay.pad.top + lay.plotH - ((v - lay.minY) / Math.max(1e-6, lay.maxY - lay.minY)) * lay.plotH;
  const diff = pVal - sVal;
  const rate = pVal > 0 ? (diff / pVal) * 100 : null;
  return {
    tag: nearest.meta ? `${nearest.label} · ${nearest.meta}` : nearest.label,
    primary: pVal,
    secondary: sVal,
    diff,
    rate,
    x: lay.pad.left + scrubU.value * lay.plotW,
    py: syMap(pVal),
    sy: syMap(sVal),
  };
});

const isNeg = computed(() => (activeReadout.value?.diff ?? 0) < 0);

let stageRect: DOMRect | null = null;
let stageRaf = 0;
let pendingClientX = 0;

function flushStageMove() {
  stageRaf = 0;
  const lay = layout.value;
  if (lay.points.length === 0 || !stageRect) return;
  const svgX = ((pendingClientX - stageRect.left) / Math.max(1, stageRect.width)) * lay.width;
  scrubU.value = Math.max(0, Math.min(1, (svgX - lay.pad.left) / Math.max(1, lay.plotW)));
}

function onStageEnter(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement | null;
  if (!el || layout.value.points.length === 0) return;
  stageRect = el.getBoundingClientRect();
  pendingClientX = e.clientX;
  if (!stageRaf && typeof window !== "undefined") {
    stageRaf = window.requestAnimationFrame(flushStageMove);
  }
}

function onStageMove(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement | null;
  if (!el || layout.value.points.length === 0) return;
  if (!stageRect) stageRect = el.getBoundingClientRect();
  pendingClientX = e.clientX;
  if (!stageRaf && typeof window !== "undefined") {
    stageRaf = window.requestAnimationFrame(flushStageMove);
  }
}

function onStageLeave() {
  stageRect = null;
  if (stageRaf && typeof window !== "undefined") {
    window.cancelAnimationFrame(stageRaf);
    stageRaf = 0;
  }
  scrubU.value = null;
}

onBeforeUnmount(() => {
  onStageLeave();
  stageResizeObserver?.disconnect();
  stageResizeObserver = null;
});
</script>

<template>
  <div class="ui-spread-chart" :data-feel="feel">
    <div v-if="layout.points.length === 0" style="padding: 32px 0; text-align: center; font-size: var(--ui-font-caption); color: var(--ui-muted)">
      {{ emptyText }}
    </div>
    <template v-else>
      <div v-if="activeReadout" class="ui-spread-header">
        <div class="ui-spread-readouts">
          <div>
            <div class="ui-spread-readout-lbl">{{ primaryLabel }}</div>
            <div class="ui-spread-readout-val"><UiRollingNumber :value="formatValue(activeReadout.primary)" /></div>
          </div>
          <div>
            <div class="ui-spread-readout-lbl">{{ secondaryLabel }}</div>
            <div class="ui-spread-readout-val" style="color: var(--ui-muted)"><UiRollingNumber :value="formatValue(activeReadout.secondary)" /></div>
          </div>
          <div>
            <div class="ui-spread-readout-lbl">{{ diffLabel }}</div>
            <div class="ui-spread-readout-val" :style="{ color: isNeg ? 'var(--ui-danger)' : 'var(--ui-success)' }">
              <UiRollingNumber :value="`${activeReadout.diff >= 0 ? '+' : ''}${formatValue(activeReadout.diff)}`" />
              <span v-if="activeReadout.rate != null" style="font-size: 12px; margin-left: var(--ui-space-15); opacity: 0.85">{{ activeReadout.rate.toFixed(1) }}%</span>
            </div>
          </div>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--ui-space-15)">
          <span class="ui-stacked-deck-badge">{{ activeReadout.tag }}</span>
          <button type="button" class="ui-k-btn" :style="{ padding: 'var(--ui-space-1) var(--ui-space-25)', opacity: showRibbon ? 1 : 0.45 }" @click="showRibbon = !showRibbon">差值带</button>
          <button type="button" class="ui-k-btn" :style="{ padding: 'var(--ui-space-1) var(--ui-space-25)', opacity: showSecondary ? 1 : 0.45 }" @click="showSecondary = !showSecondary">{{ secondaryLabel }}</button>
        </div>
      </div>

      <div ref="stageRef" class="ui-spread-stage" role="img" :aria-label="`${primaryLabel}与${secondaryLabel}差值趋势图`" @pointerenter="onStageEnter" @pointermove="onStageMove" @pointerleave="onStageLeave">
        <svg :viewBox="`0 0 ${layout.width} ${layout.height}`" class="ui-spread-svg">
          <defs>
            <linearGradient :id="`${uid}-pos`" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--ui-success)" stop-opacity="0.22" />
              <stop offset="100%" stop-color="var(--ui-success)" stop-opacity="0.03" />
            </linearGradient>
            <linearGradient :id="`${uid}-neg`" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--ui-danger)" stop-opacity="0.28" />
              <stop offset="100%" stop-color="var(--ui-danger)" stop-opacity="0.05" />
            </linearGradient>
            <clipPath :id="`${uid}-above`"><path :d="layout.aboveSecondaryClip" /></clipPath>
            <clipPath :id="`${uid}-below`"><path :d="layout.belowSecondaryClip" /></clipPath>
          </defs>

          <g v-for="tick in layout.yTicks" :key="tick.value">
            <line :x1="layout.pad.left" :y1="tick.y" :x2="layout.width - layout.pad.right" :y2="tick.y" stroke="var(--ui-border)" stroke-opacity="0.55" stroke-dasharray="2 4" />
            <text :x="layout.pad.left - 8" :y="tick.y + 4" text-anchor="end" font-size="11" font-family="var(--ui-font-mono, ui-monospace, monospace)" fill="var(--ui-muted)">{{ formatAxis(tick.value) }}</text>
          </g>

          <g v-if="showRibbon && layout.bandPath">
            <path :d="layout.bandPath" :fill="`url(#${uid}-pos)`" :clip-path="`url(#${uid}-above)`" />
            <path :d="layout.bandPath" :fill="`url(#${uid}-neg)`" :clip-path="`url(#${uid}-below)`" />
          </g>

          <path v-if="showSecondary && layout.secondaryPath" :d="layout.secondaryPath" fill="none" stroke="var(--ui-muted)" stroke-width="1.5" stroke-dasharray="4 4" stroke-opacity="0.72" stroke-linecap="round" />
          <path v-if="layout.primaryPath" :d="layout.primaryPath" fill="none" stroke="var(--ui-accent)" stroke-width="2.4" stroke-linecap="round" />

          <g v-if="activeReadout && activeReadout.x != null && activeReadout.py != null && activeReadout.sy != null">
            <line :x1="activeReadout.x" :y1="layout.pad.top" :x2="activeReadout.x" :y2="layout.pad.top + layout.plotH" stroke="var(--ui-text)" stroke-opacity="0.22" stroke-width="1" />
            <line :x1="activeReadout.x" :y1="activeReadout.py" :x2="activeReadout.x" :y2="activeReadout.sy" :stroke="isNeg ? 'var(--ui-danger)' : 'var(--ui-success)'" stroke-width="3.2" stroke-linecap="round" />
            <circle :cx="activeReadout.x" :cy="activeReadout.sy" r="4" fill="var(--ui-surface)" stroke="var(--ui-muted)" stroke-width="1.8" />
            <circle :cx="activeReadout.x" :cy="activeReadout.py" r="9" :fill="isNeg ? 'var(--ui-danger)' : 'var(--ui-accent)'" class="ui-spread-pulse" />
            <circle :cx="activeReadout.x" :cy="activeReadout.py" r="4.8" :fill="isNeg ? 'var(--ui-danger)' : 'var(--ui-accent)'" stroke="var(--ui-surface)" stroke-width="2" />
          </g>

          <text
            v-for="(xt, xi) in visibleXTicks"
            :key="xt.index"
            :x="xt.x"
            :y="layout.height - 8"
            :text-anchor="xi === 0 ? 'start' : xi === visibleXTicks.length - 1 ? 'end' : 'middle'"
            font-size="11"
            font-family="var(--ui-font-mono, ui-monospace, monospace)"
            fill="var(--ui-muted)"
          >{{ xt.label }}</text>
        </svg>
      </div>
    </template>
  </div>
</template>
