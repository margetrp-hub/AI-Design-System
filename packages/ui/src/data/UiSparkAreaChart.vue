<script setup lang="ts">
import { computed, ref, useId } from "vue";
import { sampleSparkSeries } from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    data: ReadonlyArray<number>;
    labels?: ReadonlyArray<string>;
    title?: string;
    unit?: string;
    tone?: "accent" | "success" | "warning" | "danger";
    height?: number;
    streaming?: boolean;
  }>(),
  {
    tone: "accent",
    height: 120,
    streaming: true,
  },
);

const gradId = useId();
const activeIdx = ref<number | null>(null);
const width = 320;
const series = computed(() => sampleSparkSeries(props.data, width, props.height, 12));

const displayIdx = computed(() => {
  if (!series.value.points.length) return -1;
  if (activeIdx.value !== null && activeIdx.value < series.value.points.length) {
    return activeIdx.value;
  }
  return series.value.points.length - 1;
});

const activePoint = computed(() =>
  displayIdx.value >= 0 ? series.value.points[displayIdx.value] : undefined,
);

function onKeyDown(event: KeyboardEvent) {
  const len = series.value.points.length;
  if (!len) return;
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    activeIdx.value = Math.max(0, (activeIdx.value ?? len - 1) - 1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    activeIdx.value = Math.min(len - 1, (activeIdx.value ?? 0) + 1);
  }
}
</script>

<template>
  <figure
    class="ui-spark-area-card"
    :data-tone="tone"
    :data-streaming="streaming ? 'true' : undefined"
    tabindex="0"
    :aria-label="title || '趋势面积图'"
    @keydown="onKeyDown"
    @pointerleave="activeIdx = null"
  >
    <header class="ui-spark-area-head">
      <span class="ui-spark-area-title">{{ title || "趋势监测" }}</span>
      <strong v-if="activePoint" class="ui-spark-area-value ui-tabular-nums">
        <small v-if="labels?.[activePoint.index]">{{ labels[activePoint.index] }} · </small>
        {{ activePoint.value }}{{ unit || "" }}
      </strong>
    </header>
    <svg
      class="ui-spark-area-svg"
      :viewBox="`0 0 ${width} ${height}`"
      preserveAspectRatio="none"
      role="img"
      :aria-label="title || '折线面积趋势'"
    >
      <defs>
        <linearGradient :id="gradId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="currentColor" stop-opacity="0.24" />
          <stop offset="100%" stop-color="currentColor" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      <line class="ui-spark-area-grid" x1="12" :y1="height * 0.25" :x2="width - 12" :y2="height * 0.25" />
      <line class="ui-spark-area-grid" x1="12" :y1="height * 0.5" :x2="width - 12" :y2="height * 0.5" />
      <line class="ui-spark-area-grid" x1="12" :y1="height * 0.75" :x2="width - 12" :y2="height * 0.75" />
      <path v-if="series.areaPath" :d="series.areaPath" :fill="`url(#${gradId})`" />
      <path v-if="series.linePath" class="ui-spark-area-line" :d="series.linePath" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <line
        v-if="activePoint"
        class="ui-spark-area-guide"
        :x1="activePoint.x"
        :y1="8"
        :x2="activePoint.x"
        :y2="height - 8"
      />
      <circle
        v-for="pt in series.points"
        :key="pt.index"
        class="ui-spark-area-hit"
        :cx="pt.x"
        :cy="pt.y"
        r="12"
        fill="transparent"
        @pointerenter="activeIdx = pt.index"
      />
      <circle
        v-if="activePoint"
        class="ui-spark-area-halo"
        :cx="activePoint.x"
        :cy="activePoint.y"
        r="8"
      />
      <circle
        v-if="activePoint"
        class="ui-spark-area-dot"
        :cx="activePoint.x"
        :cy="activePoint.y"
        r="3.8"
      />
    </svg>
  </figure>
</template>
