<script setup lang="ts">
import { computed, ref, useId } from "vue";
import {
  computeTrendChartLayout,
  formatCompactMetric,
  type ChartTone,
} from "@ai-design-system/effects";

export interface TrendSeries {
  id?: string;
  label: string;
  data: ReadonlyArray<number>;
  tone?: ChartTone;
  color?: string;
  dashed?: boolean;
  area?: boolean;
  yAxis?: "left" | "right";
  unit?: string;
}

const props = withDefaults(
  defineProps<{
    labels: ReadonlyArray<string>;
    series: ReadonlyArray<TrendSeries>;
    height?: number;
    curve?: "crisp" | "smooth" | "step";
    referenceLine?: { value: number; label?: string };
    showGrid?: boolean;
    showLegend?: boolean;
    emptyText?: string;
    ariaLabel?: string;
  }>(),
  {
    height: 184,
    curve: "crisp",
    showGrid: true,
    showLegend: true,
    emptyText: "暂无趋势数据",
  },
);

const uid = useId();
const activeIdx = ref<number | null>(null);
const layout = computed(() =>
  computeTrendChartLayout(props.series, props.labels, {
    width: 560,
    height: props.height,
    curve: props.curve,
    referenceValue: props.referenceLine?.value,
  }),
);

const focusIdx = computed(() => {
  if (!layout.value.count) return -1;
  if (activeIdx.value !== null && activeIdx.value < layout.value.count) return activeIdx.value;
  return layout.value.count - 1;
});

const denseLegend = computed(() => layout.value.series.length > 4);

function seriesFocusValue(seriesItem: (typeof layout.value.series)[number]) {
  return focusIdx.value >= 0
    ? (seriesItem.points[focusIdx.value]?.value ?? seriesItem.latest)
    : seriesItem.latest;
}

function onKeyDown(event: KeyboardEvent) {
  const n = layout.value.count;
  if (!n) return;
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    activeIdx.value = Math.max(0, (activeIdx.value ?? n - 1) - 1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    activeIdx.value = Math.min(n - 1, (activeIdx.value ?? 0) + 1);
  }
}

function onPointerMove(event: PointerEvent) {
  const svg = event.currentTarget as SVGSVGElement | null;
  if (!svg || layout.value.count <= 1) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const relX = ((event.clientX - rect.left) / rect.width) * layout.value.width;
  const ratio = (relX - layout.value.pad.left) / layout.value.plotW;
  activeIdx.value = Math.max(
    0,
    Math.min(layout.value.count - 1, Math.round(ratio * (layout.value.count - 1))),
  );
}
</script>

<template>
  <figure
    class="ui-trend"
    tabindex="0"
    :aria-label="ariaLabel || '时序趋势图'"
    @keydown="onKeyDown"
    @pointerleave="activeIdx = null"
  >
    <header
      v-if="showLegend && layout.series.length"
      class="ui-viz-head"
      :data-dense-legend="denseLegend ? 'true' : undefined"
    >
      <div v-if="denseLegend && focusIdx >= 0 && labels[focusIdx]" class="ui-viz-head-meta">
        <span class="ui-viz-muted">{{ labels[focusIdx] }}</span>
      </div>
      <div class="ui-viz-legend">
        <span
          v-for="s in layout.series"
          :key="s.id"
          class="ui-viz-legend-item"
          :data-dim="denseLegend && activeIdx !== null && seriesFocusValue(s) <= 0 ? 'true' : undefined"
          :data-active="denseLegend && activeIdx !== null && seriesFocusValue(s) > 0 ? 'true' : undefined"
        >
          <span
            class="ui-viz-legend-line"
            :data-dashed="s.dashed ? 'true' : undefined"
            :style="{ color: s.color }"
            aria-hidden="true"
          />
          <span class="ui-viz-legend-label" :title="s.label">{{ s.label }}</span>
          <strong>
            {{ formatCompactMetric(seriesFocusValue(s)) }}{{ s.unit }}
          </strong>
        </span>
      </div>
      <span v-if="!denseLegend && focusIdx >= 0 && labels[focusIdx]" class="ui-viz-muted">
        {{ labels[focusIdx] }}
      </span>
    </header>

    <div v-if="!layout.count || !layout.series.length" class="ui-viz-empty" role="status">
      {{ emptyText }}
    </div>

    <svg
      v-else
      class="ui-trend-svg"
      :viewBox="`0 0 ${layout.width} ${layout.height}`"
      role="img"
      :aria-label="ariaLabel || '时序折线图'"
      @pointermove="onPointerMove"
    >
      <defs>
        <linearGradient
          v-for="s in layout.series.filter((x) => x.area)"
          :key="`g-${s.id}`"
          :id="`${uid}-${s.id}`"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" :stop-color="s.color" stop-opacity="0.11" />
          <stop offset="100%" :stop-color="s.color" stop-opacity="0" />
        </linearGradient>
      </defs>

      <g v-if="showGrid">
        <g v-for="g in layout.gridLines" :key="g.value">
          <line
            class="ui-viz-grid"
            :x1="layout.pad.left"
            :x2="layout.width - layout.pad.right"
            :y1="g.y"
            :y2="g.y"
          />
          <text class="ui-viz-axis" :x="layout.pad.left - 6" :y="g.y + 3.5" text-anchor="end">
            {{ g.label }}
          </text>
        </g>
        <text
          v-for="rt in layout.rightTicks"
          :key="`r-${rt.value}`"
          class="ui-viz-axis"
          :x="layout.width - layout.pad.right + 6"
          :y="rt.y + 3.5"
          text-anchor="start"
        >
          {{ rt.label }}
        </text>
      </g>

      <g v-if="layout.referenceY !== null">
        <line
          class="ui-trend-ref"
          :x1="layout.pad.left"
          :x2="layout.width - layout.pad.right"
          :y1="layout.referenceY"
          :y2="layout.referenceY"
        />
        <text
          v-if="referenceLine?.label"
          class="ui-viz-axis"
          :x="layout.width - layout.pad.right"
          :y="layout.referenceY - 4"
          text-anchor="end"
        >
          {{ referenceLine.label }}
        </text>
      </g>

      <path
        v-for="s in layout.series.filter((x) => x.areaPath)"
        :key="`a-${s.id}`"
        :d="s.areaPath"
        :fill="`url(#${uid}-${s.id})`"
      />
      <path
        v-for="s in layout.series"
        :key="`l-${s.id}`"
        :d="s.linePath"
        fill="none"
        :stroke="s.color"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        :stroke-dasharray="s.dashed ? '4 3' : undefined"
      />

      <g v-if="activeIdx !== null && layout.series[0]?.points[activeIdx]">
        <line
          class="ui-trend-guide"
          :x1="layout.series[0].points[activeIdx].x"
          :x2="layout.series[0].points[activeIdx].x"
          :y1="layout.pad.top"
          :y2="layout.height - layout.pad.bottom"
        />
        <circle
          v-for="s in layout.series.filter((x) => x.points[activeIdx!])"
          :key="`d-${s.id}`"
          :cx="s.points[activeIdx].x"
          :cy="s.points[activeIdx].y"
          r="3.2"
          fill="var(--ui-surface)"
          :stroke="s.color"
          stroke-width="1.75"
        />
      </g>

      <text
        v-for="xt in layout.xTicks"
        :key="xt.index"
        class="ui-viz-axis"
        :x="xt.x"
        :y="layout.height - 6"
        text-anchor="middle"
      >
        {{ xt.label }}
      </text>
    </svg>
  </figure>
</template>
