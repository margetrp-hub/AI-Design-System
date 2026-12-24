<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface TreemapDatum {
  label: string;
  value: number;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<TreemapDatum>;
    height?: number;
    title?: string;
    ariaLabel?: string;
    formatValue?: (n: number) => string;
    highlightKey?: string | null;
    lockedKey?: string | null;
    emptyText?: string;
  }>(),
  { height: 320, emptyText: "暂无占比数据" },
);
const emit = defineEmits<{
  highlight: [key: string | null];
  select: [item: TreemapDatum | null];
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
function toggle(key: string, item: TreemapDatum) {
  const next = locked.value === key ? null : key;
  if (props.lockedKey === undefined) internalLocked.value = next;
  emit("select", next ? item : null);
}
function keySelect(e: KeyboardEvent, key: string, item: TreemapDatum) {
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

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Cell extends Rect {
  datum: TreemapDatum;
  series: number;
  pct: number;
  delay: number;
}

/** Squarified treemap: keep adding to a row while the worst aspect ratio improves. */
function squarify(items: Array<{ datum: TreemapDatum; area: number; series: number }>, rect: Rect, out: Cell[], total: number) {
  if (!items.length || rect.w <= 0 || rect.h <= 0) return;
  if (items.length === 1) {
    out.push({ ...rect, datum: items[0].datum, series: items[0].series, pct: items[0].datum.value / total, delay: out.length * 50 });
    return;
  }
  const side = Math.min(rect.w, rect.h);
  const worst = (row: typeof items) => {
    const sum = row.reduce((s, i) => s + i.area, 0);
    const thickness = sum / side;
    return Math.max(...row.map((i) => {
      const len = i.area / thickness;
      return Math.max(thickness / len, len / thickness);
    }));
  };
  let row = [items[0]];
  let i = 1;
  while (i < items.length && worst([...row, items[i]]) <= worst(row)) {
    row = [...row, items[i]];
    i++;
  }
  const rowArea = row.reduce((s, r) => s + r.area, 0);
  const rest = items.slice(i);
  if (rect.w >= rect.h) {
    const colW = rowArea / rect.h;
    let y = rect.y;
    for (const r of row) {
      const h = r.area / colW;
      out.push({ x: rect.x, y, w: colW, h, datum: r.datum, series: r.series, pct: r.datum.value / total, delay: out.length * 50 });
      y += h;
    }
    squarify(rest, { x: rect.x + colW, y: rect.y, w: rect.w - colW, h: rect.h }, out, total);
  } else {
    const rowH = rowArea / rect.w;
    let x = rect.x;
    for (const r of row) {
      const w = r.area / rowH;
      out.push({ x, y: rect.y, w, h: rowH, datum: r.datum, series: r.series, pct: r.datum.value / total, delay: out.length * 50 });
      x += w;
    }
    squarify(rest, { x: rect.x, y: rect.y + rowH, w: rect.w, h: rect.h - rowH }, out, total);
  }
}

const layout = computed(() => {
  const items = props.items.filter((i) => i.value > 0 && Number.isFinite(i.value));
  if (!items.length) return null;
  const total = items.reduce((s, i) => s + i.value, 0);
  const rect: Rect = { x: 2, y: 2, w: W - 4, h: props.height - 4 };
  const scaled = [...items]
    .sort((a, b) => b.value - a.value)
    .map((datum, i) => ({ datum, area: (datum.value / total) * rect.w * rect.h, series: i % 6 }));
  const cells: Cell[] = [];
  squarify(scaled, rect, cells, total);
  return { cells };
});
</script>

<template>
  <figure
    ref="root"
    class="ui-chart ui-chart-treemap"
    :aria-label="ariaLabel || title || '树图占比'"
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
      :aria-label="ariaLabel || title || '树图占比'"
    >
      <g
        v-for="c in layout.cells"
        :key="c.datum.label"
        tabindex="0"
        :data-key="c.datum.label"
        :class="[
          'ui-chart-treemap-cell ui-chart-enter ui-chart-grow ui-chart-morph',
          stateCls(c.datum.label),
          locked === c.datum.label ? 'ui-chart-locked' : '',
        ]"
        :style="{ '--ui-chart-delay': `${c.delay}ms` }"
        :aria-label="`${c.datum.label}：${fmt(c.datum.value)}（${(c.pct * 100).toFixed(1)}%）`"
        @mouseenter="enter(c.datum.label, `${c.datum.label} · ${fmt(c.datum.value)} · ${(c.pct * 100).toFixed(1)}%`, $event)"
        @mouseleave="leave"
        @focus="enter(c.datum.label, `${c.datum.label} · ${fmt(c.datum.value)} · ${(c.pct * 100).toFixed(1)}%`, $event)"
        @blur="leave"
        @click="toggle(c.datum.label, c.datum)"
        @keydown="keySelect($event, c.datum.label, c.datum)"
      >
        <rect
          :x="c.x + 1.5"
          :y="c.y + 1.5"
          :width="Math.max(0, c.w - 3)"
          :height="Math.max(0, c.h - 3)"
          rx="6"
          :class="`ui-chart-series-${c.series}`"
        />
        <template v-if="c.w > 64 && c.h > 40">
          <text class="ui-chart-label ui-chart-treemap-label" :x="c.x + 12" :y="c.y + 24">
            {{ c.datum.label }}
          </text>
          <text class="ui-chart-value ui-chart-treemap-label" :x="c.x + 12" :y="c.y + 42">
            {{ fmt(c.datum.value) }} · {{ (c.pct * 100).toFixed(1) }}%
          </text>
        </template>
        <text
          v-else-if="c.w > 44 && c.h > 22"
          class="ui-chart-label ui-chart-treemap-label"
          :x="c.x + c.w / 2"
          :y="c.y + c.h / 2 + 4"
          text-anchor="middle"
        >
          {{ c.datum.label }}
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
