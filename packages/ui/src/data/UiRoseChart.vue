<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface RoseDatum {
  label: string;
  value: number;
  max?: number;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<RoseDatum>;
    height?: number;
    title?: string;
    ariaLabel?: string;
    formatValue?: (n: number) => string;
    highlightKey?: string | null;
    lockedKey?: string | null;
    emptyText?: string;
  }>(),
  { height: 320, emptyText: "暂无玫瑰图数据" },
);
const emit = defineEmits<{
  highlight: [key: string | null];
  select: [item: RoseDatum | null];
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
function toggle(key: string, item: RoseDatum) {
  const next = locked.value === key ? null : key;
  if (props.lockedKey === undefined) internalLocked.value = next;
  emit("select", next ? item : null);
}
function keySelect(e: KeyboardEvent, key: string, item: RoseDatum) {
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
  const items = props.items.filter((i) => Number.isFinite(i.value) && i.value >= 0);
  if (!items.length) return null;
  const cx = W / 2;
  const cy = props.height / 2;
  const maxR = Math.max(30, Math.min(W, props.height) / 2 - 52);
  const innerR = maxR * 0.16;
  const globalMax = Math.max(...items.map((i) => i.max ?? i.value), 1);
  const step = (Math.PI * 2) / items.length;
  const gapAngle = Math.min(0.035, step * 0.08);
  const polar = (r: number, a: number) => ({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  const sectors = items.map((item, i) => {
    const max = item.max && item.max > 0 ? item.max : globalMax;
    const ratio = Math.max(0, Math.min(1, item.value / max));
    const r = innerR + ratio * (maxR - innerR);
    const a0 = -Math.PI / 2 + i * step + gapAngle;
    const a1 = -Math.PI / 2 + (i + 1) * step - gapAngle;
    const mid = (a0 + a1) / 2;
    const p0 = polar(innerR, a0);
    const p1 = polar(r, a0);
    const p2 = polar(r, a1);
    const p3 = polar(innerR, a1);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const d = `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y} A ${r} ${r} 0 ${large} 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${innerR} ${innerR} 0 ${large} 0 ${p0.x} ${p0.y} Z`;
    const labelAt = polar(maxR + 22, mid);
    const anchor = Math.cos(mid) > 0.3 ? "start" : Math.cos(mid) < -0.3 ? "end" : "middle";
    return {
      datum: item,
      d,
      series: i % 6,
      delay: i * 70,
      labelX: labelAt.x,
      labelY: labelAt.y,
      anchor,
      tip: `${item.label} · ${fmt(item.value)}${item.max ? ` / ${fmt(item.max)}` : ""}`,
    };
  });
  const rings = [0.25, 0.5, 0.75, 1].map((f) => innerR + f * (maxR - innerR));
  return { sectors, rings, cx, cy, maxR };
});
</script>

<template>
  <figure
    ref="root"
    class="ui-chart ui-chart-rose"
    :aria-label="ariaLabel || title || '玫瑰图'"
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
      :aria-label="ariaLabel || title || '玫瑰图'"
    >
      <circle
        v-for="r in layout.rings"
        :key="r"
        class="ui-chart-grid"
        :cx="layout.cx"
        :cy="layout.cy"
        :r="r"
        fill="none"
        aria-hidden="true"
      />
      <g
        v-for="s in layout.sectors"
        :key="s.datum.label"
        tabindex="0"
        :data-key="s.datum.label"
        :class="[
          'ui-chart-sector ui-chart-enter ui-chart-grow ui-chart-morph',
          stateCls(s.datum.label),
          locked === s.datum.label ? 'ui-chart-locked' : '',
        ]"
        :style="{ '--ui-chart-delay': `${s.delay}ms` }"
        :aria-label="s.tip"
        @mouseenter="enter(s.datum.label, s.tip, $event)"
        @mouseleave="leave"
        @focus="enter(s.datum.label, s.tip, $event)"
        @blur="leave"
        @click="toggle(s.datum.label, s.datum)"
        @keydown="keySelect($event, s.datum.label, s.datum)"
      >
        <path :d="s.d" :class="`ui-chart-series-${s.series}`" />
        <text class="ui-chart-label" :x="s.labelX" :y="s.labelY" :text-anchor="s.anchor">
          {{ s.datum.label }}
          <tspan class="ui-chart-value"> {{ fmt(s.datum.value) }}</tspan>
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
