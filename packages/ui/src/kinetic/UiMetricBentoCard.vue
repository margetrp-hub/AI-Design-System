<script setup lang="ts">
import { computed, ref } from "vue";
import {
  monotoneCubicPath,
  resolveChartToneColor,
  type ChartTone,
  type KineticFeel,
  type KineticSurface,
} from "@ai-design-system/effects";
import UiCraftCard from "./UiCraftCard.vue";
import UiRollingNumber from "./UiRollingNumber.vue";

export interface MetricBentoPoint {
  label: string;
  value: number;
  formatted?: string;
}

const props = withDefaults(
  defineProps<{
    label: string;
    value: string;
    delta?: string;
    tone?: "default" | "success" | "warning" | "danger";
    sparkline?: ReadonlyArray<MetricBentoPoint | number>;
    sparkTone?: ChartTone;
    formatPoint?: (val: number) => string;
    formula?: string;
    hint?: string;
    surface?: KineticSurface;
    feel?: KineticFeel;
  }>(),
  {
    tone: "default",
    sparkTone: "accent",
    surface: "porcelain",
    feel: "fluid",
  },
);

const scrubIdx = ref<number | null>(null);
const expanded = ref(false);

const normalizedSpark = computed(() =>
  (props.sparkline ?? []).map((pt, idx) =>
    typeof pt === "number"
      ? { label: `#${idx + 1}`, value: pt, formatted: props.formatPoint ? props.formatPoint(pt) : String(pt) }
      : {
          label: pt.label,
          value: pt.value,
          formatted: pt.formatted ?? (props.formatPoint ? props.formatPoint(pt.value) : String(pt.value)),
        },
  ),
);

const sparkGeo = computed(() => {
  if (normalizedSpark.value.length < 2) return null;
  const w = 104;
  const h = 38;
  const pad = 5;
  const vals = normalizedSpark.value.map((p) => p.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = Math.max(1e-4, max - min);
  const pts = vals.map((v, i) => ({
    x: pad + (i / (vals.length - 1)) * (w - pad * 2),
    y: pad + (h - pad * 2) - ((v - min) / span) * (h - pad * 2),
  }));
  return { w, h, pts, path: monotoneCubicPath(pts) };
});

const activePoint = computed(() =>
  scrubIdx.value != null ? normalizedSpark.value[scrubIdx.value] ?? null : null,
);
const shownValue = computed(() => (activePoint.value ? activePoint.value.formatted : props.value));
const shownTime = computed(() => (activePoint.value ? activePoint.value.label : props.hint));
const strokeColor = computed(() => resolveChartToneColor(props.sparkTone, 0));
const activeCoord = computed(() => {
  if (!sparkGeo.value) return null;
  const i = scrubIdx.value != null ? scrubIdx.value : sparkGeo.value.pts.length - 1;
  return sparkGeo.value.pts[i] ?? null;
});

function onSparkMove(e: PointerEvent) {
  if (!normalizedSpark.value.length) return;
  const el = e.currentTarget as HTMLElement | null;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
  scrubIdx.value = Math.round(ratio * (normalizedSpark.value.length - 1));
}
</script>

<template>
  <UiCraftCard
    :surface="surface"
    :feel="feel"
    :interactive="Boolean(formula || $slots.formula)"
    class="ui-metric-bento"
    @click="(formula || $slots.formula) && (expanded = !expanded)"
  >
    <div class="ui-metric-bento-body">
      <div class="ui-metric-bento-top">
        <div class="ui-metric-bento-meta">
          <div class="ui-metric-bento-head">
            <span>{{ label }}</span>
            <span v-if="shownTime" class="ui-metric-bento-time">{{ shownTime }}</span>
          </div>
          <div class="ui-metric-bento-val" :data-tone="tone === 'danger' || tone === 'success' ? tone : undefined">
            <UiRollingNumber :value="shownValue" />
          </div>
        </div>

        <div
          v-if="sparkGeo && activeCoord"
          class="ui-metric-bento-spark"
          aria-hidden="true"
          @pointermove.stop="onSparkMove"
          @pointerleave="scrubIdx = null"
          @click.stop
        >
          <svg :viewBox="`0 0 ${sparkGeo.w} ${sparkGeo.h}`" :width="sparkGeo.w" :height="sparkGeo.h">
            <path :d="sparkGeo.path" fill="none" :stroke="strokeColor" stroke-width="2" stroke-linecap="round" />
            <circle :cx="activeCoord.x" :cy="activeCoord.y" r="3.4" :fill="strokeColor" stroke="var(--ui-surface)" stroke-width="1.8" />
          </svg>
        </div>
      </div>

      <div v-if="delta || formula || $slots.formula" class="ui-metric-bento-foot">
        <span v-if="delta" class="ui-metric-bento-delta" :data-tone="tone !== 'default' ? tone : undefined">{{ delta }}</span>
        <span v-else />
        <span v-if="formula || $slots.formula">{{ expanded ? "收起明细" : "展开口径" }}</span>
      </div>

      <div v-if="formula || $slots.formula" class="ui-k-drawer" :data-open="expanded ? 'true' : 'false'">
        <div>
          <div class="ui-metric-bento-formula">
            <slot name="formula">{{ formula }}</slot>
          </div>
        </div>
      </div>
    </div>
  </UiCraftCard>
</template>
