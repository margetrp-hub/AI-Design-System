<script setup lang="ts">
import { computed } from "vue";
import { describeArcPath } from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    value: number;
    min?: number;
    max?: number;
    unit?: string;
    label: string;
    safeRange?: [number, number];
    warningAt?: number;
    dangerAt?: number;
    size?: number;
  }>(),
  {
    min: 0,
    max: 100,
    size: 160,
  },
);

const START = -130;
const END = 130;
const SPAN = END - START;

const toDeg = (val: number) => {
  const denom = Math.max(1e-6, props.max - props.min);
  const ratio = Math.max(0, Math.min(1, (val - props.min) / denom));
  return START + ratio * SPAN;
};

const trackPath = computed(() => describeArcPath(80, 82, 58, START, END));
const valuePath = computed(() => describeArcPath(80, 82, 58, START, toDeg(props.value)));
const safePath = computed(() => {
  if (!props.safeRange) return "";
  return describeArcPath(80, 82, 66, toDeg(props.safeRange[0]), toDeg(props.safeRange[1]));
});

const needleDeg = computed(() => toDeg(props.value));
const tone = computed(() => {
  if (props.dangerAt !== undefined && props.value >= props.dangerAt) return "danger";
  if (props.safeRange && (props.value < props.safeRange[0] || props.value > props.safeRange[1])) {
    return "danger";
  }
  if (props.warningAt !== undefined && props.value >= props.warningAt) return "warning";
  return "success";
});
</script>

<template>
  <figure class="ui-arc-gauge" :data-tone="tone" :aria-label="label">
    <svg :width="size" :height="Math.round(size * 0.84)" viewBox="0 0 160 134" role="img" :aria-label="`${label}: ${value}${unit || ''}`">
      <path class="ui-arc-gauge-track" :d="trackPath" fill="none" stroke-width="10" stroke-linecap="round" />
      <path v-if="safePath" class="ui-arc-gauge-safe" :d="safePath" fill="none" stroke-width="3" stroke-linecap="round" />
      <path class="ui-arc-gauge-fill" :d="valuePath" fill="none" stroke-width="10" stroke-linecap="round" />
      <g :transform="`rotate(${needleDeg} 80 82)`">
        <line x1="80" y1="82" x2="80" y2="34" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
        <circle cx="80" cy="82" r="4.5" fill="currentColor" />
      </g>
      <text x="80" y="108" text-anchor="middle" class="ui-arc-gauge-val ui-tabular-nums">
        {{ value }}{{ unit || "" }}
      </text>
      <text x="80" y="124" text-anchor="middle" class="ui-arc-gauge-lbl">
        {{ label }}
      </text>
    </svg>
  </figure>
</template>
