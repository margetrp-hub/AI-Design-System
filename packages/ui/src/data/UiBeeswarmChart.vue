<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface BeeswarmDatum {
  label: string;
  value: number;
  group?: string;
}

const props = withDefaults(
  defineProps<{
    points: ReadonlyArray<BeeswarmDatum>;
    height?: number;
    title?: string;
    ariaLabel?: string;
    formatValue?: (n: number) => string;
    highlightKey?: string | null;
    lockedKey?: string | null;
    emptyText?: string;
  }>(),
  { height: 320, emptyText: "暂无分布数据" },
);
const emit = defineEmits<{
  highlight: [key: string | null];
  select: [item: BeeswarmDatum | null];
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

function stateCls(keys: string | string[]) {
  if (!activeKey.value) return "";
  const list = Array.isArray(keys) ? keys : [keys];
  return list.includes(activeKey.value) ? "ui-chart-highlighted" : "ui-chart-dimmed";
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
function toggle(key: string, item: BeeswarmDatum) {
  const next = locked.value === key ? null : key;
  if (props.lockedKey === undefined) internalLocked.value = next;
  emit("select", next ? item : null);
}
function keySelect(e: KeyboardEvent, key: string, item: BeeswarmDatum) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggle(key, item);
  }
}
watch(
  () => props.points,
  () => {
    tooltip.value = null;
    hoverKey.value = null;
    cross.value = null;
  },
);

const layout = computed(() => {
  const pts = props.points.filter((p) => Number.isFinite(p.value));
  if (!pts.length) return null;
  const pad = { top: 24, right: 28, bottom: 40, left: 28 };
  const plotW = W - pad.left - pad.right;
  const centerY = pad.top + (props.height - pad.top - pad.bottom) / 2;
  let min = Math.min(...pts.map((p) => p.value));
  let max = Math.max(...pts.map((p) => p.value));
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const span = max - min;
  min -= span * 0.06;
  max += span * 0.06;
  const xOf = (v: number) => pad.left + ((v - min) / (max - min)) * plotW;
  const groups = [...new Set(pts.map((p) => p.group).filter((g): g is string => !!g))];
  const groupSeries = new Map(groups.map((g, i) => [g, i % 6]));
  const r = Math.max(4, Math.min(9, 150 / Math.sqrt(pts.length)));
  // Deterministic dodge: sort by value, try symmetric offsets nearest the axis first.
  const sorted = [...pts].sort((a, b) => a.value - b.value || a.label.localeCompare(b.label));
  const placed: Array<{ datum: BeeswarmDatum; x: number; y: number; series: number; delay: number }> = [];
  const maxOffset = Math.max(r, (props.height - pad.top - pad.bottom) / 2 - r - 4);
  sorted.forEach((p, i) => {
    const x = xOf(p.value);
    let y = centerY;
    outer: for (let step = 0; step * r * 1.9 <= maxOffset + r; step++) {
      for (const sign of step === 0 ? [0] : [1, -1]) {
        const cand = centerY + sign * step * r * 1.9;
        if (Math.abs(cand - centerY) > maxOffset) continue;
        const clash = placed.some((q) => Math.hypot(q.x - x, q.y - cand) < r * 2 + 1.5);
        if (!clash) {
          y = cand;
          break outer;
        }
      }
      y = centerY + (i % 2 === 0 ? 1 : -1) * maxOffset;
    }
    placed.push({
      datum: p,
      x,
      y,
      series: p.group ? (groupSeries.get(p.group) ?? 0) : i % 6,
      delay: Math.min(i * 28, 560),
    });
  });
  const ticks = Array.from({ length: 5 }, (_, i) => {
    const v = min + ((max - min) * i) / 4;
    return { v, x: xOf(v) };
  });
  const legend = groups.map((g) => ({ label: g, series: groupSeries.get(g) ?? 0 }));
  return { placed, ticks, centerY, pad, r, legend };
});
</script>

<template>
  <figure
    ref="root"
    class="ui-chart ui-chart-beeswarm"
    :aria-label="ariaLabel || title || '蜂群分布图'"
    @mousemove="move"
    @mouseleave="leave"
  >
    <div v-if="title || layout?.legend.length" class="ui-chart-head">
      <span v-if="title" class="ui-chart-title">{{ title }}</span>
      <span v-if="layout?.legend.length" class="ui-chart-legend">
        <span
          v-for="g in layout.legend"
          :key="g.label"
          class="ui-chart-legend-item"
          tabindex="0"
          :data-key="g.label"
          :class="stateCls(g.label)"
          @mouseenter="enter(g.label, g.label, $event)"
          @mouseleave="leave"
          @focus="enter(g.label, g.label, $event)"
          @blur="leave"
        >
          <span :class="`ui-chart-legend-swatch ui-chart-series-${g.series}`" aria-hidden="true" />
          {{ g.label }}
        </span>
      </span>
    </div>
    <div v-if="!layout" class="ui-chart-empty" role="status">{{ emptyText }}</div>
    <svg
      v-else
      ref="svgEl"
      class="ui-chart-svg"
      :viewBox="`0 0 ${W} ${height}`"
      width="100%"
      role="group"
      :aria-label="ariaLabel || title || '蜂群分布图'"
    >
      <g aria-hidden="true">
        <line
          v-for="t in layout.ticks"
          :key="t.v"
          class="ui-chart-grid"
          :x1="t.x"
          :x2="t.x"
          :y1="layout.pad.top - 6"
          :y2="height - layout.pad.bottom + 6"
        />
        <line
          class="ui-chart-axis-line"
          :x1="layout.pad.left"
          :x2="W - layout.pad.right"
          :y1="layout.centerY"
          :y2="layout.centerY"
        />
        <text
          v-for="t in layout.ticks"
          :key="`t-${t.v}`"
          class="ui-chart-axis"
          :x="t.x"
          :y="height - 14"
          text-anchor="middle"
        >
          {{ fmt(t.v) }}
        </text>
      </g>
      <g v-if="cross" class="ui-chart-crosshair" aria-hidden="true">
        <line :x1="cross.x" :x2="cross.x" :y1="layout.pad.top - 6" :y2="height - layout.pad.bottom + 6" />
        <line :x1="layout.pad.left" :x2="W - layout.pad.right" :y1="cross.y" :y2="cross.y" />
      </g>
      <circle
        v-for="p in layout.placed"
        :key="p.datum.label"
        :cx="p.x"
        :cy="p.y"
        :r="layout.r"
        tabindex="0"
        :data-key="p.datum.label"
        :class="[
          'ui-chart-point ui-chart-enter ui-chart-grow ui-chart-morph',
          `ui-chart-series-${p.series}`,
          stateCls(p.datum.group ? [p.datum.label, p.datum.group] : p.datum.label),
          locked === p.datum.label ? 'ui-chart-locked' : '',
        ]"
        :style="{ '--ui-chart-delay': `${p.delay}ms` }"
        :aria-label="`${p.datum.label}${p.datum.group ? `（${p.datum.group}）` : ''}：${fmt(p.datum.value)}`"
        @mouseenter="enter(p.datum.label, `${p.datum.label}${p.datum.group ? ` · ${p.datum.group}` : ''} · ${fmt(p.datum.value)}`, $event, { x: p.x, y: p.y })"
        @mouseleave="leave"
        @focus="enter(p.datum.label, `${p.datum.label}${p.datum.group ? ` · ${p.datum.group}` : ''} · ${fmt(p.datum.value)}`, $event, { x: p.x, y: p.y })"
        @blur="leave"
        @click="toggle(p.datum.label, p.datum)"
        @keydown="keySelect($event, p.datum.label, p.datum)"
      />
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
