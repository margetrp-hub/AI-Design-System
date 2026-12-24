<script setup lang="ts">
import { computed, useId } from "vue";
import type { CategoryColor } from "@ai-design-system/tokens";
import { sampleSparkSeries } from "@ai-design-system/effects";
import UiSkeleton from "./UiSkeleton.vue";

const props = withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    unit?: string;
    period?: string;
    delta?: string;
    deltaTone?: "neutral" | "success" | "warning" | "danger";
    hint?: string;
    loading?: boolean;
    emphasis?: "default" | "primary" | "inverse";
    variant?: "card" | "strip";
    sparkline?: ReadonlyArray<number>;
    color?: CategoryColor;
  }>(),
  {
    deltaTone: "neutral",
    loading: false,
    emphasis: "default",
    variant: "card",
  },
);

const sparkGradId = useId();
const spark = computed(() =>
  props.sparkline && props.sparkline.length >= 2
    ? sampleSparkSeries(props.sparkline, 68, 22, 3)
    : null,
);
const sparkEnd = computed(() =>
  spark.value && spark.value.points.length
    ? spark.value.points[spark.value.points.length - 1]
    : null,
);
</script>

<template>
  <article
    class="ui-stat-card"
    :data-emphasis="emphasis"
    :data-variant="variant"
    :data-ui-color="color"
    :aria-busy="loading || undefined"
  >
    <header class="ui-stat-head">
      <p class="ui-stat-label">{{ label }}</p>
      <svg
        v-if="spark && !loading"
        class="ui-stat-spark"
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
      <span v-else-if="period" class="ui-stat-period">{{ period }}</span>
    </header>
    <UiSkeleton v-if="loading" :lines="2" />
    <template v-else>
      <div class="ui-stat-body">
        <span class="ui-stat-value">{{ value }}</span>
        <span v-if="unit" class="ui-stat-unit">{{ unit }}</span>
      </div>
      <div v-if="delta || hint || $slots.meta" class="ui-stat-meta">
        <span v-if="delta" class="ui-stat-delta" :data-tone="deltaTone">{{
          delta
        }}</span>
        <slot name="meta" />
        <p v-if="hint" class="ui-stat-hint">{{ hint }}</p>
      </div>
    </template>
  </article>
</template>
