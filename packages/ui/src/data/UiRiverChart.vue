<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface RiverSeriesDatum {
  label: string;
  values: ReadonlyArray<number>;
}

const props = withDefaults(
  defineProps<{
    series: ReadonlyArray<RiverSeriesDatum>;
    labels?: ReadonlyArray<string>;
    height?: number;
    title?: string;
    ariaLabel?: string;
    formatValue?: (n: number) => string;
    highlightKey?: string | null;
    lockedKey?: string | null;
    emptyText?: string;
  }>(),
  { height: 320, emptyText: "暂无流量数据" },
);
const emit = defineEmits<{
  highlight: [key: string | null];
  select: [item: RiverSeriesDatum | null];
}>();

const W = 640;
const root = ref<HTMLElement | null>(null);
const svgEl = ref<SVGSVGElement | null>(null);
const hoverKey = ref<string | null>(null);
const internalLocked = ref<string | null>(null);
const tooltip = ref<{ text: string; x: number; y: number } | null>(null);
const hoverIdx = ref<number | null>(null);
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
function tipText(label: string, idx: number | null) {
  const s = props.series.find((x) => x.label === label);
  const at = idx !== null && props.labels?.[idx] ? `${props.labels[idx]} · ` : "";
  const v = s && idx !== null ? s.values[idx] : undefined;
  return v === undefined ? `${at}${label}` : `${at}${label} · ${fmt(v)}`;
}
function enter(key: string, e: MouseEvent | FocusEvent, idx?: number) {
  hoverKey.value = key;
  emit("highlight", key);
  if (idx !== undefined) hoverIdx.value = idx;
  tooltip.value = { text: tipText(key, hoverIdx.value), ...pos(e) };
}
function leave() {
  hoverKey.value = null;
  emit("highlight", null);
  tooltip.value = null;
  hoverIdx.value = null;
}
function move(e: MouseEvent) {
  if (!tooltip.value) return;
  tooltip.value = { ...tooltip.value, ...pos(e) };
  const svg = svgEl.value;
  const lay = layout.value;
  if (svg && lay && lay.count > 1) {
    const r = svg.getBoundingClientRect();
    if (r.width) {
      const vx = ((e.clientX - r.left) / r.width) * W;
      const ratio = (vx - lay.pad.left) / lay.plotW;
      hoverIdx.value = Math.max(0, Math.min(lay.count - 1, Math.round(ratio * (lay.count - 1))));
      if (hoverKey.value) tooltip.value = { ...tooltip.value, text: tipText(hoverKey.value, hoverIdx.value) };
    }
  }
}
function toggle(key: string, item: RiverSeriesDatum) {
  const next = locked.value === key ? null : key;
  if (props.lockedKey === undefined) internalLocked.value = next;
  emit("select", next ? item : null);
}
function keySelect(e: KeyboardEvent, key: string, item: RiverSeriesDatum) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggle(key, item);
  } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && layout.value) {
    e.preventDefault();
    const n = layout.value.count;
    const cur = hoverIdx.value ?? n - 1;
    hoverIdx.value = Math.max(0, Math.min(n - 1, cur + (e.key === "ArrowRight" ? 1 : -1)));
    if (tooltip.value) tooltip.value = { ...tooltip.value, text: tipText(key, hoverIdx.value) };
  }
}
watch(
  () => props.series,
  () => {
    tooltip.value = null;
    hoverKey.value = null;
    hoverIdx.value = null;
  },
);

function smoothPath(pts: Array<{ x: number; y: number }>) {
  if (!pts.length) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

const layout = computed(() => {
  const series = props.series.filter((s) => s.values.length);
  const count = Math.max(0, ...series.map((s) => s.values.length));
  if (!series.length || count < 2) return null;
  const pad = { top: 22, right: 20, bottom: 36, left: 20 };
  const plotW = W - pad.left - pad.right;
  const centerY = pad.top + (props.height - pad.top - pad.bottom) / 2;
  const totals = Array.from({ length: count }, (_, i) =>
    series.reduce((sum, s) => sum + Math.max(0, s.values[i] ?? 0), 0),
  );
  const maxTotal = Math.max(...totals, 1);
  const scale = (props.height - pad.top - pad.bottom) / maxTotal;
  const xOf = (i: number) => pad.left + (i / (count - 1)) * plotW;
  const running = totals.map((t) => -t / 2);
  const bands = series.map((s, si) => {
    const top: Array<{ x: number; y: number }> = [];
    const bottom: Array<{ x: number; y: number }> = [];
    const mids: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < count; i++) {
      const v = Math.max(0, s.values[i] ?? 0);
      const y0 = centerY + running[i] * scale;
      const y1 = centerY + (running[i] + v) * scale;
      bottom.push({ x: xOf(i), y: y0 });
      top.push({ x: xOf(i), y: y1 });
      mids.push({ x: xOf(i), y: (y0 + y1) / 2 });
      running[i] += v;
    }
    const d = `${smoothPath(top)} ${smoothPath([...bottom].reverse()).replace(/^M/, "L")} Z`;
    return { datum: s, d, mids, series: si % 6, delay: si * 90 };
  });
  const labelStep = Math.max(1, Math.ceil(count / 8));
  const xLabels = (props.labels ?? [])
    .map((label, i) => ({ label, x: xOf(i), i }))
    .filter((l) => l.i % labelStep === 0 || l.i === count - 1);
  return { bands, count, pad, plotW, centerY, xOf, xLabels };
});
</script>

<template>
  <figure
    ref="root"
    class="ui-chart ui-chart-river"
    :aria-label="ariaLabel || title || '河流堆叠图'"
    @mousemove="move"
    @mouseleave="leave"
  >
    <div v-if="title || layout" class="ui-chart-head">
      <span v-if="title" class="ui-chart-title">{{ title }}</span>
      <span v-if="layout" class="ui-chart-legend">
        <span
          v-for="b in layout.bands"
          :key="b.datum.label"
          class="ui-chart-legend-item"
          tabindex="0"
          :data-key="b.datum.label"
          :class="stateCls(b.datum.label)"
          @mouseenter="enter(b.datum.label, $event, layout.count - 1)"
          @mouseleave="leave"
          @focus="enter(b.datum.label, $event, layout.count - 1)"
          @blur="leave"
          @click="toggle(b.datum.label, b.datum)"
          @keydown="keySelect($event, b.datum.label, b.datum)"
        >
          <span :class="`ui-chart-legend-swatch ui-chart-series-${b.series}`" aria-hidden="true" />
          {{ b.datum.label }}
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
      :aria-label="ariaLabel || title || '河流堆叠图'"
    >
      <line
        class="ui-chart-grid"
        :x1="layout.pad.left"
        :x2="W - layout.pad.right"
        :y1="layout.centerY"
        :y2="layout.centerY"
        aria-hidden="true"
      />
      <path
        v-for="b in layout.bands"
        :key="b.datum.label"
        :d="b.d"
        tabindex="0"
        :data-key="b.datum.label"
        :class="[
          'ui-chart-band ui-chart-enter ui-chart-grow ui-chart-morph',
          `ui-chart-series-${b.series}`,
          stateCls(b.datum.label),
          locked === b.datum.label ? 'ui-chart-locked' : '',
        ]"
        :style="{ '--ui-chart-delay': `${b.delay}ms` }"
        :aria-label="b.datum.label"
        @mouseenter="enter(b.datum.label, $event)"
        @mouseleave="leave"
        @focus="enter(b.datum.label, $event, layout.count - 1)"
        @blur="leave"
        @click="toggle(b.datum.label, b.datum)"
        @keydown="keySelect($event, b.datum.label, b.datum)"
      />
      <g v-if="hoverIdx !== null" class="ui-chart-crosshair" aria-hidden="true">
        <line
          :x1="layout.xOf(hoverIdx)"
          :x2="layout.xOf(hoverIdx)"
          :y1="layout.pad.top - 8"
          :y2="height - layout.pad.bottom + 8"
        />
        <circle
          v-for="b in layout.bands"
          :key="`dot-${b.datum.label}`"
          :cx="b.mids[hoverIdx].x"
          :cy="b.mids[hoverIdx].y"
          r="3.5"
          :class="`ui-chart-point ui-chart-series-${b.series} ${stateCls(b.datum.label)}`"
        />
      </g>
      <text
        v-for="l in layout.xLabels"
        :key="l.i"
        class="ui-chart-axis"
        :x="l.x"
        :y="height - 12"
        text-anchor="middle"
        aria-hidden="true"
      >
        {{ l.label }}
      </text>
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
