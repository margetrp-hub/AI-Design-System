<script setup lang="ts">
import { computed, ref } from "vue";
import {
  computeWaterfallLayout,
  formatCompactMetric,
  type KineticFeel,
  type WaterfallStepInput,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    steps: ReadonlyArray<WaterfallStepInput>;
    formatValue?: (val: number) => string;
    formatAxis?: (val: number) => string;
    height?: number;
    feel?: KineticFeel;
    emptyText?: string;
  }>(),
  {
    formatValue: (v: number) => `${v > 0 ? "+" : v < 0 ? "-" : ""}${formatCompactMetric(Math.abs(v), 2)}`,
    formatAxis: (v: number) => `${v < 0 ? "-" : ""}${formatCompactMetric(Math.abs(v))}`,
    height: 200,
    feel: "fluid",
    emptyText: "暂无流向数据",
  },
);

const hoveredId = ref<string | null>(null);
const layout = computed(() => computeWaterfallLayout(props.steps, { width: 520, height: props.height }));
</script>

<template>
  <div class="ui-waterfall" :data-feel="feel" @pointerleave="hoveredId = null">
    <div v-if="layout.bars.length === 0" style="padding: 24px 0; text-align: center; font-size: var(--ui-font-caption); color: var(--ui-muted)">
      {{ emptyText }}
    </div>
    <svg v-else :viewBox="`0 0 ${layout.width} ${layout.height}`" class="ui-waterfall-svg" role="img" aria-label="财务流向瀑布桥">
      <g v-for="tk in layout.yTicks" :key="tk.value">
        <line :x1="layout.pad.left" :y1="tk.y" :x2="layout.width - layout.pad.right" :y2="tk.y" :stroke="tk.value === 0 ? 'var(--ui-text)' : 'var(--ui-border)'" :stroke-opacity="tk.value === 0 ? 0.5 : 0.55" :stroke-dasharray="tk.value === 0 ? undefined : '2 4'" />
        <text :x="layout.pad.left - 8" :y="tk.y + 4" text-anchor="end" font-size="11" font-family="var(--ui-font-mono, ui-monospace, monospace)" :fill="tk.value < 0 ? 'var(--ui-danger)' : 'var(--ui-muted)'">{{ formatAxis(tk.value) }}</text>
      </g>

      <line v-for="(c, idx) in layout.connectors" :key="idx" :x1="c.x1" :y1="c.y" :x2="c.x2" :y2="c.y" stroke="var(--ui-muted)" stroke-opacity="0.45" stroke-dasharray="2 3" />

      <g v-for="bar in layout.bars" :key="bar.id" @pointerenter="hoveredId = bar.id">
        <rect
          class="ui-waterfall-bar"
          :x="bar.x"
          :y="bar.y"
          :width="bar.width"
          :height="bar.height"
          rx="5"
          :fill="bar.delta === 0 ? 'var(--ui-border)' : bar.color"
          :fill-opacity="hoveredId !== null && hoveredId !== bar.id ? 0.35 : bar.delta === 0 ? 0.6 : 0.9"
        />
        <text :x="bar.cx" :y="bar.labelY" text-anchor="middle" font-size="11" font-family="var(--ui-font-mono, ui-monospace, monospace)" font-weight="500" :fill="bar.delta < 0 ? 'var(--ui-danger)' : bar.delta === 0 ? 'var(--ui-muted)' : 'var(--ui-text)'">
          {{ bar.formattedValue || formatValue(bar.delta) }}
        </text>
        <text :x="bar.cx" :y="layout.height - 6" text-anchor="middle" font-size="11" fill="var(--ui-muted)">{{ bar.label }}</text>
      </g>
    </svg>
  </div>
</template>
