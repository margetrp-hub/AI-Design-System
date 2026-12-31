<script setup lang="ts">
import { computed } from "vue";
import {
  computeDotMatrixLayout,
  resolveChartToneColor,
  type ChartTone,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    value: string | number;
    label?: string;
    unit?: string;
    dotSize?: number;
    gap?: number;
    showGhost?: boolean;
    tone?: "text" | ChartTone;
    ariaLabel?: string;
  }>(),
  {
    dotSize: 4,
    gap: 2,
    showGhost: true,
    tone: "text",
  },
);

const layout = computed(() =>
  computeDotMatrixLayout(props.value, {
    dotSize: props.dotSize,
    gap: props.gap,
  }),
);

const activeColor = computed(() =>
  props.tone === "text" ? "var(--ui-text)" : resolveChartToneColor(props.tone, 0),
);

const accessibleLabel = computed(
  () =>
    props.ariaLabel ||
    `${props.label ? `${props.label} ` : ""}${props.value}${props.unit || ""}`.trim(),
);
</script>

<template>
  <figure class="ui-dot-matrix" :aria-label="accessibleLabel">
    <figcaption v-if="label" class="ui-dot-matrix-head">
      <span class="ui-dot-matrix-label">{{ label }}</span>
    </figcaption>
    <div class="ui-dot-matrix-row">
      <svg
        class="ui-dot-matrix-svg"
        :width="layout.width"
        :height="layout.height"
        :viewBox="layout.viewBox"
        role="img"
        :aria-label="accessibleLabel"
        :style="{ '--_dm-color': activeColor }"
      >
        <template v-for="(cell, idx) in layout.cells" :key="idx">
          <circle
            v-if="cell.on || showGhost"
            :class="cell.on ? 'ui-dot-matrix-dot' : 'ui-dot-matrix-ghost'"
            :cx="cell.cx"
            :cy="cell.cy"
            :r="layout.radius"
          />
        </template>
      </svg>
      <span v-if="unit" class="ui-dot-matrix-unit">{{ unit }}</span>
    </div>
  </figure>
</template>
