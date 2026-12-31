<script setup lang="ts">
import { computed, ref } from "vue";
import {
  computeBarChartLayout,
  formatCompactMetric,
  type ChartTone,
} from "@ai-design-system/effects";

export interface MetricBarSeries {
  key: string;
  label: string;
  tone?: ChartTone;
  color?: string;
}

export interface MetricBarItem {
  id?: string;
  label: string;
  value?: number;
  values?: ReadonlyArray<number>;
  formattedValue?: string;
  hint?: string;
  tone?: ChartTone;
  color?: string;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<MetricBarItem>;
    series?: ReadonlyArray<MetricBarSeries>;
    orientation?: "horizontal" | "vertical";
    sort?: "none" | "desc" | "asc";
    colorMode?: "semantic" | "monochrome";
    tone?: ChartTone;
    height?: number;
    prefix?: string;
    unit?: string;
    showValues?: boolean;
    showLegend?: boolean;
    emptyText?: string;
    ariaLabel?: string;
  }>(),
  {
    series: () => [],
    orientation: "horizontal",
    sort: "none",
    colorMode: "semantic",
    height: 176,
    showValues: true,
    showLegend: true,
    emptyText: "暂无对比数据",
  },
);

const activeRow = ref<number | null>(null);
const layout = computed(() =>
  computeBarChartLayout(props.items, props.series, {
    sort: props.sort,
    colorMode: props.colorMode,
    tone: props.tone,
  }),
);
const fmt = (raw: number, explicit?: string) =>
  explicit ?? `${props.prefix || ""}${formatCompactMetric(raw)}${props.unit || ""}`;

const vGeo = computed(() => {
  const width = 520;
  const h = Math.max(120, props.height);
  const pad = { top: 20, right: 12, bottom: 26, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const n = Math.max(1, layout.value.rows.length);
  const groupW = plotW / n;
  const sCount = Math.max(1, layout.value.series.length);
  const barW = Math.min(34, Math.max(6, (groupW * 0.62 - (sCount - 1) * 3) / sCount));
  return { width, h, pad, plotW, plotH, groupW, sCount, barW };
});
</script>

<template>
  <figure class="ui-mbar" :aria-label="ariaLabel || '柱状对比图'">
    <div v-if="showLegend && layout.series.length > 1" class="ui-viz-legend">
      <span v-for="s in layout.series" :key="s.key" class="ui-viz-legend-item">
        <span class="ui-viz-swatch" :style="{ background: s.color }" aria-hidden="true" />
        <span>{{ s.label }}</span>
      </span>
    </div>

    <div v-if="!layout.rows.length" class="ui-viz-empty" role="status">{{ emptyText }}</div>

    <div v-else-if="orientation === 'horizontal'" class="ui-mbar-hlist">
      <div v-for="(row, rIdx) in layout.rows" :key="row.id" class="ui-mbar-hrow">
        <div class="ui-mbar-row-head">
          <span class="ui-mbar-label">
            {{ row.label }}
            <span v-if="row.hint" class="ui-mbar-hint"> {{ row.hint }}</span>
          </span>
          <span v-if="showValues" class="ui-mbar-val">
            <template v-if="row.bars.length === 1">{{ fmt(row.bars[0].value, row.bars[0].formattedValue) }}</template>
            <template v-else>{{ row.bars.map((b) => fmt(b.value)).join(" / ") }}</template>
          </span>
        </div>
        <div class="ui-mbar-bars">
          <div
            v-for="bar in row.bars"
            :key="`${rIdx}-${bar.key}`"
            class="ui-mbar-track"
            :title="`${row.label}${bar.label ? ` · ${bar.label}` : ''}: ${fmt(bar.value, bar.formattedValue)}`"
          >
            <span
              class="ui-mbar-fill"
              :style="{ width: `${bar.pct}%`, background: bar.color }"
            />
          </div>
        </div>
      </div>
    </div>

    <svg
      v-else
      class="ui-mbar-vsvg"
      :viewBox="`0 0 ${vGeo.width} ${vGeo.h}`"
      role="img"
      :aria-label="ariaLabel || '柱状分布图'"
      @pointerleave="activeRow = null"
    >
      <g v-for="t in layout.ticks" :key="t">
        <line
          class="ui-viz-grid"
          :x1="vGeo.pad.left"
          :x2="vGeo.width - vGeo.pad.right"
          :y1="vGeo.pad.top + vGeo.plotH - (t / layout.max) * vGeo.plotH"
          :y2="vGeo.pad.top + vGeo.plotH - (t / layout.max) * vGeo.plotH"
        />
        <text
          class="ui-viz-axis"
          :x="vGeo.pad.left - 6"
          :y="vGeo.pad.top + vGeo.plotH - (t / layout.max) * vGeo.plotH + 3.5"
          text-anchor="end"
        >
          {{ prefix || "" }}{{ formatCompactMetric(t) }}
        </text>
      </g>

      <g
        v-for="(row, rIdx) in layout.rows"
        :key="row.id"
        :opacity="activeRow !== null && activeRow !== rIdx ? 0.42 : 1"
        @pointerenter="activeRow = rIdx"
      >
        <template v-for="(bar, bIdx) in row.bars" :key="bar.key">
          <rect
            :x="vGeo.pad.left + rIdx * vGeo.groupW + (vGeo.groupW - (vGeo.sCount * vGeo.barW + (vGeo.sCount - 1) * 3)) / 2 + bIdx * (vGeo.barW + 3)"
            :y="vGeo.pad.top + vGeo.plotH - Math.max(bar.value > 0 ? 2 : 0, (bar.pct / 100) * vGeo.plotH)"
            :width="vGeo.barW"
            :height="Math.max(bar.value > 0 ? 2 : 0, (bar.pct / 100) * vGeo.plotH)"
            rx="2"
            :fill="bar.color"
          >
            <title>{{ row.label }}{{ bar.label ? ` · ${bar.label}` : '' }}: {{ fmt(bar.value, bar.formattedValue) }}</title>
          </rect>
          <text
            v-if="showValues && bar.value > 0 && (row.bars.length === 1 || activeRow === rIdx)"
            class="ui-viz-vlabel"
            :x="vGeo.pad.left + rIdx * vGeo.groupW + (vGeo.groupW - (vGeo.sCount * vGeo.barW + (vGeo.sCount - 1) * 3)) / 2 + bIdx * (vGeo.barW + 3) + vGeo.barW / 2"
            :y="vGeo.pad.top + vGeo.plotH - Math.max(2, (bar.pct / 100) * vGeo.plotH) - 5"
            text-anchor="middle"
          >
            {{ fmt(bar.value, bar.formattedValue) }}
          </text>
        </template>
        <text
          class="ui-viz-axis"
          :x="vGeo.pad.left + rIdx * vGeo.groupW + vGeo.groupW / 2"
          :y="vGeo.h - 6"
          text-anchor="middle"
        >
          {{ row.label }}
        </text>
      </g>
    </svg>
  </figure>
</template>
