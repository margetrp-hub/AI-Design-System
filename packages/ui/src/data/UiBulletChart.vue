<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface BulletDatum {
  label: string;
  value: number;
  target: number;
  max?: number;
  ranges?: [number, number];
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<BulletDatum>;
    height?: number;
    title?: string;
    ariaLabel?: string;
    formatValue?: (n: number) => string;
    highlightKey?: string | null;
    lockedKey?: string | null;
    emptyText?: string;
  }>(),
  { height: 320, emptyText: "暂无指标数据" },
);
const emit = defineEmits<{
  highlight: [key: string | null];
  select: [item: BulletDatum | null];
}>();

const W = 640;
const root = ref<HTMLElement | null>(null);
const hoverKey = ref<string | null>(null);
const internalLocked = ref<string | null>(null);
const tooltip = ref<{ text: string; x: number; y: number } | null>(null);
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
function enter(key: string, text: string, e: MouseEvent | FocusEvent) {
  hoverKey.value = key;
  emit("highlight", key);
  tooltip.value = { text, ...pos(e) };
}
function leave() {
  hoverKey.value = null;
  emit("highlight", null);
  tooltip.value = null;
}
function move(e: MouseEvent) {
  if (tooltip.value) tooltip.value = { ...tooltip.value, ...pos(e) };
}
function toggle(key: string, item: BulletDatum) {
  const next = locked.value === key ? null : key;
  if (props.lockedKey === undefined) internalLocked.value = next;
  emit("select", next ? item : null);
}
function keySelect(e: KeyboardEvent, key: string, item: BulletDatum) {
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
  },
);

const layout = computed(() => {
  const items = props.items.filter((i) => Number.isFinite(i.value) && Number.isFinite(i.target));
  if (!items.length) return null;
  const pad = { top: 14, right: 92, bottom: 14, left: 124 };
  const plotW = W - pad.left - pad.right;
  const rowH = (props.height - pad.top - pad.bottom) / items.length;
  const globalMax = Math.max(
    ...items.map((i) => Math.max(i.value, i.target, i.ranges?.[1] ?? 0)),
    1,
  );
  const rows = items.map((item, i) => {
    const max = item.max && item.max > 0 ? item.max : globalMax * 1.08;
    const xOf = (v: number) => pad.left + (Math.max(0, Math.min(v, max)) / max) * plotW;
    const cy = pad.top + rowH * i + rowH / 2;
    const rangeH = Math.min(30, rowH * 0.62);
    const barH = Math.max(8, rangeH * 0.42);
    const bounds = item.ranges
      ? [0, Math.min(item.ranges[0], item.ranges[1]), Math.max(item.ranges[0], item.ranges[1]), max]
      : [0, max];
    const zones = bounds.slice(0, -1).map((from, zi) => ({
      x: xOf(from),
      w: Math.max(0, xOf(bounds[zi + 1]) - xOf(from)),
      level: zi,
    }));
    const reached = item.value >= item.target;
    return {
      datum: item,
      cy,
      rangeY: cy - rangeH / 2,
      rangeH,
      barY: cy - barH / 2,
      barH,
      barW: Math.max(0, xOf(item.value) - pad.left),
      targetX: xOf(item.target),
      zones,
      reached,
      delay: i * 70,
      tip: `${item.label} · ${fmt(item.value)} / 目标 ${fmt(item.target)}${reached ? "（已达标）" : "（未达标）"}`,
    };
  });
  return { rows, pad, plotW };
});
</script>

<template>
  <figure
    ref="root"
    class="ui-chart ui-chart-bullet"
    :aria-label="ariaLabel || title || '子弹指标图'"
    @mousemove="move"
    @mouseleave="leave"
  >
    <div v-if="title" class="ui-chart-head"><span class="ui-chart-title">{{ title }}</span></div>
    <div v-if="!layout" class="ui-chart-empty" role="status">{{ emptyText }}</div>
    <svg
      v-else
      class="ui-chart-svg"
      :viewBox="`0 0 ${W} ${height}`"
      width="100%"
      role="group"
      :aria-label="ariaLabel || title || '子弹指标图'"
    >
      <g
        v-for="row in layout.rows"
        :key="row.datum.label"
        tabindex="0"
        :data-key="row.datum.label"
        :class="[
          'ui-chart-bullet-item ui-chart-enter ui-chart-morph',
          stateCls(row.datum.label),
          locked === row.datum.label ? 'ui-chart-locked' : '',
        ]"
        :style="{ '--ui-chart-delay': `${row.delay}ms` }"
        :aria-label="row.tip"
        @mouseenter="enter(row.datum.label, row.tip, $event)"
        @mouseleave="leave"
        @focus="enter(row.datum.label, row.tip, $event)"
        @blur="leave"
        @click="toggle(row.datum.label, row.datum)"
        @keydown="keySelect($event, row.datum.label, row.datum)"
      >
        <text class="ui-chart-label" :x="layout.pad.left - 12" :y="row.cy + 4" text-anchor="end">
          {{ row.datum.label }}
        </text>
        <rect
          v-for="z in row.zones"
          :key="z.level"
          :x="z.x"
          :y="row.rangeY"
          :width="z.w"
          :height="row.rangeH"
          :class="`ui-chart-bullet-range ui-chart-range-${z.level}`"
        />
        <rect
          :x="layout.pad.left"
          :y="row.barY"
          :width="row.barW"
          :height="row.barH"
          rx="3"
          :class="[
            'ui-chart-bullet-bar ui-chart-grow',
            row.reached ? 'ui-chart-positive' : 'ui-chart-warning',
          ]"
        />
        <line
          class="ui-chart-bullet-target"
          :x1="row.targetX"
          :x2="row.targetX"
          :y1="row.rangeY - 5"
          :y2="row.rangeY + row.rangeH + 5"
        />
        <text
          :class="['ui-chart-value', row.reached ? 'ui-chart-positive' : 'ui-chart-warning']"
          :x="W - layout.pad.right + 12"
          :y="row.cy + 4"
        >
          {{ fmt(row.datum.value) }}
          <tspan class="ui-chart-axis"> / {{ fmt(row.datum.target) }}</tspan>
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
