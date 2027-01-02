<script setup lang="ts">
import { computed, useId } from "vue";
import type { CategoryColor } from "@ai-design-system/tokens";
import { sampleSparkSeries } from "@ai-design-system/effects";
import UiSkeleton from "./UiSkeleton.vue";

export interface UiStatSubMetric {
  label: string;
  value: string | number;
  tone?: "neutral" | "success" | "warning" | "danger";
}

const props = withDefaults(
  defineProps<{
    label: string;
    value?: string | number | null;
    prefix?: string;
    unit?: string;
    period?: string;
    delta?: string;
    baseline?: string;
    deltaTone?: "neutral" | "success" | "warning" | "danger";
    status?: "ready" | "uncollected" | "error";
    statusBadge?: string;
    subMetrics?: ReadonlyArray<UiStatSubMetric>;
    syncedAt?: string;
    hint?: string;
    loading?: boolean;
    emphasis?: "default" | "primary" | "inverse";
    variant?: "card" | "strip";
    sparkline?: ReadonlyArray<number>;
    sparkVariant?: "area" | "dots" | "ticks";
    sparkFocusRange?: readonly [number, number];
    sparkNote?: string;
    color?: CategoryColor;
  }>(),
  {
    deltaTone: "neutral",
    status: "ready",
    loading: false,
    emphasis: "default",
    variant: "card",
    sparkVariant: "area",
  },
);

const sparkGradId = useId();
const hasSpark = computed(() => Boolean(props.sparkline && props.sparkline.length >= 2));
const spark = computed(() =>
  hasSpark.value && props.sparkVariant === "area"
    ? sampleSparkSeries(props.sparkline!, 68, 22, 3)
    : null,
);
const sparkEnd = computed(() =>
  spark.value && spark.value.points.length
    ? spark.value.points[spark.value.points.length - 1]
    : null,
);

function isFocusedIndex(idx: number): boolean {
  if (!props.sparkFocusRange) return true;
  const [from, to] = props.sparkFocusRange;
  return idx >= from && idx <= to;
}

const dotItems = computed(() => {
  if (!hasSpark.value || props.sparkVariant !== "dots") return [];
  const vals = props.sparkline!;
  const max = Math.max(...vals, 1);
  const rows = 5;
  const gap = 5;
  const dots: Array<{ key: string; cx: number; cy: number; focused: boolean }> = [];
  vals.forEach((v, i) => {
    const count = v > 0 ? Math.max(1, Math.round((v / max) * rows)) : 0;
    const focused = isFocusedIndex(i);
    for (let k = 0; k < count; k += 1) {
      dots.push({
        key: `${i}-${k}`,
        cx: i * gap + gap / 2,
        cy: rows * gap - k * gap - gap / 2,
        focused,
      });
    }
  });
  return dots;
});

const dotWidth = computed(() => Math.max(20, (props.sparkline?.length ?? 0) * 5));

const tickItems = computed(() => {
  if (!hasSpark.value || props.sparkVariant !== "ticks") return [];
  const vals = props.sparkline!;
  const max = Math.max(...vals, 1);
  const gap = 5.5;
  const height = 22;
  return vals.map((v, i) => {
    const h = Math.max(2, (v / max) * (height - 2));
    return {
      key: i,
      x: i * gap + gap / 2,
      y1: height,
      y2: height - h,
      focused: isFocusedIndex(i),
    };
  });
});

const tickWidth = computed(() => Math.max(22, (props.sparkline?.length ?? 0) * 5.5));

const isUncollected = computed(
  () =>
    props.status === "uncollected" ||
    props.value === null ||
    props.value === undefined ||
    props.value === "",
);
const resolvedStatus = computed(() =>
  props.status === "error" ? "error" : isUncollected.value ? "uncollected" : "ready",
);
const displayValue = computed(() => (isUncollected.value ? "—" : props.value));
const formattedDelta = computed(() =>
  props.delta ? (props.baseline ? `${props.baseline} ${props.delta}` : props.delta) : "",
);
const resolvedSyncedAt = computed(
  () => props.syncedAt ?? (resolvedStatus.value === "uncollected" ? "尚未同步" : ""),
);
</script>

<template>
  <article
    class="ui-stat-card"
    :data-emphasis="emphasis"
    :data-variant="variant"
    :data-status="resolvedStatus"
    :data-ui-color="color"
    :aria-busy="loading || undefined"
  >
    <header class="ui-stat-head">
      <p class="ui-stat-label">{{ label }}</p>
      <span v-if="statusBadge" class="ui-stat-status-badge" :data-tone="resolvedStatus === 'error' ? 'danger' : deltaTone">
        {{ statusBadge }}
      </span>
      <div v-else-if="hasSpark && !loading" class="ui-stat-spark-wrap">
        <span v-if="sparkNote" class="ui-stat-spark-note">{{ sparkNote }}</span>
        <svg
          v-if="sparkVariant === 'dots'"
          class="ui-stat-spark"
          data-spark-variant="dots"
          :data-tone="deltaTone"
          :width="dotWidth"
          height="25"
          :viewBox="`0 0 ${dotWidth} 25`"
          fill="none"
          aria-hidden="true"
        >
          <circle
            v-for="d in dotItems"
            :key="d.key"
            :cx="d.cx"
            :cy="d.cy"
            r="1.6"
            fill="currentColor"
            :opacity="d.focused ? 1 : 0.26"
          />
        </svg>
        <svg
          v-else-if="sparkVariant === 'ticks'"
          class="ui-stat-spark"
          data-spark-variant="ticks"
          :data-tone="deltaTone"
          :width="tickWidth"
          height="22"
          :viewBox="`0 0 ${tickWidth} 22`"
          fill="none"
          aria-hidden="true"
        >
          <line
            v-for="tk in tickItems"
            :key="tk.key"
            :x1="tk.x"
            :x2="tk.x"
            :y1="tk.y1"
            :y2="tk.y2"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            :opacity="tk.focused ? 1 : 0.26"
          />
        </svg>
        <svg
          v-else-if="spark"
          class="ui-stat-spark"
          data-spark-variant="area"
          :data-tone="deltaTone"
          width="68"
          height="22"
          viewBox="0 0 68 22"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient :id="sparkGradId" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="currentColor" stop-opacity="0.24" />
              <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
            </linearGradient>
          </defs>
          <path v-if="spark.areaPath" :d="spark.areaPath" :fill="`url(#${sparkGradId})`" />
          <path v-if="spark.linePath" :d="spark.linePath" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" />
          <circle v-if="sparkEnd" :cx="sparkEnd.x" :cy="sparkEnd.y" r="2.2" fill="currentColor" />
        </svg>
      </div>
      <span v-else-if="period" class="ui-stat-period">{{ period }}</span>
    </header>
    <UiSkeleton v-if="loading" :lines="2" />
    <template v-else>
      <div class="ui-stat-body">
        <span v-if="prefix && !isUncollected" class="ui-stat-prefix">{{ prefix }}</span>
        <span class="ui-stat-value" :data-status="resolvedStatus">{{ displayValue }}</span>
        <span v-if="unit && !isUncollected" class="ui-stat-unit">{{ unit }}</span>
      </div>
      <div v-if="subMetrics && subMetrics.length" class="ui-stat-submetrics">
        <span
          v-for="item in subMetrics"
          :key="item.label"
          class="ui-stat-submetric"
          :data-tone="item.tone || 'neutral'"
        >
          <span class="ui-stat-submetric-label">{{ item.label }}</span>
          <span class="ui-stat-submetric-value">{{ item.value }}</span>
        </span>
      </div>
      <div v-if="formattedDelta || hint || $slots.meta || resolvedSyncedAt" class="ui-stat-meta">
        <span v-if="formattedDelta" class="ui-stat-delta" :data-tone="deltaTone">{{
          formattedDelta
        }}</span>
        <slot name="meta" />
        <p v-if="hint" class="ui-stat-hint">{{ hint }}</p>
        <span v-if="resolvedSyncedAt" class="ui-stat-synced">{{ resolvedSyncedAt }}</span>
      </div>
    </template>
  </article>
</template>
