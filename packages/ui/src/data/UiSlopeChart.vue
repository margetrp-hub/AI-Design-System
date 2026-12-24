<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface SlopeDatum {
  label: string;
  before: number;
  after: number;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<SlopeDatum>;
    beforeLabel?: string;
    afterLabel?: string;
    height?: number;
    title?: string;
    ariaLabel?: string;
    formatValue?: (n: number) => string;
    highlightKey?: string | null;
    lockedKey?: string | null;
    emptyText?: string;
  }>(),
  { height: 320, beforeLabel: "之前", afterLabel: "之后", emptyText: "暂无对比数据" },
);
const emit = defineEmits<{
  highlight: [key: string | null];
  select: [item: SlopeDatum | null];
}>();

const W = 640;
const root = ref<HTMLElement | null>(null);
const svgEl = ref<SVGSVGElement | null>(null);
const hoverKey = ref<string | null>(null);
const internalLocked = ref<string | null>(null);
const tooltip = ref<{ text: string; x: number; y: number } | null>(null);
const cross = ref<{ x: number; y: number } | null>(null);
const locked = computed(() =>
  props.lockedKey !== undefined ? props.lockedKey : internalLocked.value,
);
const activeKey = computed(() =>
  props.highlightKey !== undefined ? props.highlightKey : (hoverKey.value ?? locked.value),
);
const fmt = (n: number) =>
  props.formatValue ? props.formatValue(n) : n.toLocaleString("zh-CN", { maximumFractionDigits: 2 });

function stateCls(key: string) {
  if (!activeKey.value) return "";
  return key === activeKey.value ? "ui-chart-highlighted" : "ui-chart-dimmed";
}
function pos(e: MouseEvent | FocusEvent) {
  const r = root.value?.getBoundingClientRect();
  if (!r) return { x: 0, y: 0 };
  if (e instanceof MouseEvent) return { x: e.clientX - r.left + 12, y: e.clientY - r.top + 12 };
  const t = (e.currentTarget as Element).getBoundingClientRect();
  return { x: t.left - r.left + t.width / 2, y: t.top - r.top - 8 };
}
function enter(key: string, text: string, e: MouseEvent | FocusEvent, at?: { x: number; y: number }) {
  hoverKey.value = key;
  emit("highlight", key);
  tooltip.value = { text, ...pos(e) };
  if (at) cross.value = at;
}
function leave() {
  hoverKey.value = null;
  emit("highlight", null);
  tooltip.value = null;
  cross.value = null;
}
function move(e: MouseEvent) {
  if (tooltip.value) tooltip.value = { ...tooltip.value, ...pos(e) };
  const svg = svgEl.value;
  if (svg && tooltip.value) {
    const r = svg.getBoundingClientRect();
    if (r.width) {
      cross.value = {
        x: ((e.clientX - r.left) / r.width) * W,
        y: ((e.clientY - r.top) / r.height) * props.height,
      };
    }
  }
}
function toggle(key: string, item: SlopeDatum) {
  const next = locked.value === key ? null : key;
  if (props.lockedKey === undefined) internalLocked.value = next;
  emit("select", next ? item : null);
}
function keySelect(e: KeyboardEvent, key: string, item: SlopeDatum) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggle(key, item);
  }
}
watch(
  () => props.items,
  () => {
    tooltip.value = null;
    hoverKey.value = null;
    cross.value = null;
  },
);

const layout = computed(() => {
  const items = props.items.filter((i) => Number.isFinite(i.before) && Number.isFinite(i.after));
  if (!items.length) return null;
  const pad = { top: 36, bottom: 24 };
  const xL = 196;
  const xR = W - 196;
  let min = Math.min(...items.flatMap((i) => [i.before, i.after]));
  let max = Math.max(...items.flatMap((i) => [i.before, i.after]));
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const span = max - min;
  min -= span * 0.08;
  max += span * 0.08;
  const yOf = (v: number) =>
    pad.top + (1 - (v - min) / (max - min)) * (props.height - pad.top - pad.bottom);
  const rows = items.map((item, i) => {
    const y1 = yOf(item.before);
    const y2 = yOf(item.after);
    const delta = item.after - item.before;
    return {
      datum: item,
      y1,
      y2,
      delta,
      series: i % 6,
      delay: i * 70,
      tip: `${item.label} · ${props.beforeLabel} ${fmt(item.before)} → ${props.afterLabel} ${fmt(item.after)}（${delta >= 0 ? "+" : ""}${fmt(delta)}）`,
    };
  });
  return { rows, xL, xR, pad };
});
</script>

<template>
  <figure
    ref="root"
    class="ui-chart ui-chart-slope"
    :aria-label="ariaLabel || title || '坡度对比图'"
    @mousemove="move"
    @mouseleave="leave"
  >
    <div v-if="title" class="ui-chart-head"><span class="ui-chart-title">{{ title }}</span></div>
    <div v-if="!layout" class="ui-chart-empty" role="status">{{ emptyText }}</div>
    <svg
      v-else
      ref="svgEl"
      class="ui-chart-svg"
      :viewBox="`0 0 ${W} ${height}`"
      width="100%"
      role="group"
      :aria-label="ariaLabel || title || '坡度对比图'"
    >
      <g aria-hidden="true">
        <line class="ui-chart-grid" :x1="layout.xL" :x2="layout.xL" :y1="layout.pad.top - 10" :y2="height - layout.pad.bottom + 6" />
        <line class="ui-chart-grid" :x1="layout.xR" :x2="layout.xR" :y1="layout.pad.top - 10" :y2="height - layout.pad.bottom + 6" />
        <text class="ui-chart-axis" :x="layout.xL" y="18" text-anchor="middle">{{ beforeLabel }}</text>
        <text class="ui-chart-axis" :x="layout.xR" y="18" text-anchor="middle">{{ afterLabel }}</text>
      </g>
      <g v-if="cross" class="ui-chart-crosshair" aria-hidden="true">
        <line :x1="layout.xL" :x2="layout.xR" :y1="cross.y" :y2="cross.y" />
        <line :x1="cross.x" :x2="cross.x" :y1="layout.pad.top - 10" :y2="height - layout.pad.bottom + 6" />
      </g>
      <g
        v-for="row in layout.rows"
        :key="row.datum.label"
        tabindex="0"
        :data-key="row.datum.label"
        :class="[
          'ui-chart-slope-item ui-chart-enter ui-chart-morph',
          stateCls(row.datum.label),
          locked === row.datum.label ? 'ui-chart-locked' : '',
        ]"
        :style="{ '--ui-chart-delay': `${row.delay}ms` }"
        :aria-label="row.tip"
        @mouseenter="enter(row.datum.label, row.tip, $event, { x: (layout.xL + layout.xR) / 2, y: (row.y1 + row.y2) / 2 })"
        @mouseleave="leave"
        @focus="enter(row.datum.label, row.tip, $event, { x: (layout.xL + layout.xR) / 2, y: (row.y1 + row.y2) / 2 })"
        @blur="leave"
        @click="toggle(row.datum.label, row.datum)"
        @keydown="keySelect($event, row.datum.label, row.datum)"
      >
        <line
          :x1="layout.xL"
          :y1="row.y1"
          :x2="layout.xR"
          :y2="row.y2"
          :class="`ui-chart-line ui-chart-draw ui-chart-series-${row.series}`"
          pathLength="1"
        />
        <circle :cx="layout.xL" :cy="row.y1" r="4" :class="`ui-chart-point ui-chart-series-${row.series}`" />
        <circle :cx="layout.xR" :cy="row.y2" r="4" :class="`ui-chart-point ui-chart-series-${row.series}`" />
        <text class="ui-chart-label" :x="layout.xL - 12" :y="row.y1 + 4" text-anchor="end">
          {{ row.datum.label }}
          <tspan class="ui-chart-value"> {{ fmt(row.datum.before) }}</tspan>
        </text>
        <text class="ui-chart-label" :x="layout.xR + 12" :y="row.y2 + 4" text-anchor="start">
          <tspan class="ui-chart-value">{{ fmt(row.datum.after) }} </tspan>{{ row.datum.label }}
        </text>
        <text
          :class="['ui-chart-value', row.delta >= 0 ? 'ui-chart-positive' : 'ui-chart-negative']"
          :x="(layout.xL + layout.xR) / 2"
          :y="(row.y1 + row.y2) / 2 - 7"
          text-anchor="middle"
        >
          {{ row.delta >= 0 ? "+" : "" }}{{ fmt(row.delta) }}
        </text>
      </g>
    </svg>
    <div
      v-if="tooltip"
      class="ui-chart-tooltip"
      role="status"
      :style="{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }"
    >
      {{ tooltip.text }}
    </div>
  </figure>
</template>
