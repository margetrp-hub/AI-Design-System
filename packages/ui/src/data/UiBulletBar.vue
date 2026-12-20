<script setup lang="ts">
import { computed } from "vue";
import {
  computeBulletLayout,
  formatCompactMetric,
  resolveChartToneColor,
  type ChartTone,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    label: string;
    value: number;
    max?: number;
    min?: number;
    target?: number | null;
    targetLabel?: string;
    unit?: string;
    invert?: boolean;
    tone?: "auto" | ChartTone;
    formattedValue?: string;
    deltaLabel?: string;
    ranges?: ReadonlyArray<number>;
    hint?: string;
    compact?: boolean;
  }>(),
  {
    min: 0,
    invert: false,
    tone: "auto",
    compact: false,
  },
);

const layout = computed(() =>
  computeBulletLayout({
    value: props.value,
    target: props.target,
    max: props.max,
    min: props.min,
    invert: props.invert,
    ranges: props.ranges,
    tone: props.tone,
  }),
);

const fillColor = computed(() => resolveChartToneColor(layout.value.tone, 0));
const displayValue = computed(
  () => props.formattedValue ?? `${formatCompactMetric(layout.value.value)}${props.unit || ""}`,
);
const displayTarget = computed(() => {
  if (props.targetLabel) return props.targetLabel;
  if (layout.value.target === null) return "";
  return `${props.invert ? "≤" : "≥"}${formatCompactMetric(layout.value.target)}${props.unit || ""}`;
});
const autoDelta = computed(() => {
  if (props.deltaLabel !== undefined) return props.deltaLabel;
  if (layout.value.delta === null) return "";
  const sign = layout.value.delta > 0 ? "+" : "";
  return `${sign}${formatCompactMetric(layout.value.delta)}${props.unit || ""}`;
});
</script>

<template>
  <div
    class="ui-bullet"
    :data-compact="compact ? 'true' : undefined"
    role="meter"
    :aria-label="label"
    :aria-valuemin="layout.min"
    :aria-valuemax="layout.max"
    :aria-valuenow="layout.value"
  >
    <div class="ui-bullet-head">
      <span class="ui-bullet-label">{{ label }}</span>
      <span class="ui-bullet-nums">
        <span class="ui-bullet-val">{{ displayValue }}</span>
        <span v-if="displayTarget" class="ui-bullet-target">{{ displayTarget }}</span>
        <span
          v-if="autoDelta"
          class="ui-bullet-delta"
          :data-tone="layout.tone === 'success' || layout.tone === 'warning' || layout.tone === 'danger' ? layout.tone : undefined"
        >
          {{ autoDelta }}
        </span>
      </span>
    </div>
    <div class="ui-bullet-track">
      <span
        v-for="(pct, idx) in layout.ranges"
        :key="idx"
        class="ui-bullet-band"
        :style="{ width: `${pct}%` }"
        aria-hidden="true"
      />
      <span
        class="ui-bullet-fill"
        :style="{ width: `${layout.valuePct}%`, '--ui-bullet-color': fillColor }"
      />
      <span
        v-if="layout.targetPct !== null"
        class="ui-bullet-marker"
        :style="{ left: `${layout.targetPct}%` }"
        :title="displayTarget"
        aria-hidden="true"
      />
    </div>
    <span v-if="hint" class="ui-mbar-hint">{{ hint }}</span>
  </div>
</template>
