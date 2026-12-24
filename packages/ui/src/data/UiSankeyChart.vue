<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface SankeyNodeDatum {
  id: string;
  label: string;
  column: number;
}
export interface SankeyLinkDatum {
  source: string;
  target: string;
  value: number;
}
export type SankeyDatum = SankeyNodeDatum | SankeyLinkDatum;

const props = withDefaults(
  defineProps<{
    nodes: ReadonlyArray<SankeyNodeDatum>;
    links: ReadonlyArray<SankeyLinkDatum>;
    height?: number;
    title?: string;
    ariaLabel?: string;
    formatValue?: (n: number) => string;
    highlightKey?: string | null;
    lockedKey?: string | null;
    emptyText?: string;
  }>(),
  { height: 320, emptyText: "暂无流向数据" },
);
const emit = defineEmits<{
  highlight: [key: string | null];
  select: [item: SankeyDatum | null];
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
function toggle(key: string, item: SankeyDatum) {
  const next = locked.value === key ? null : key;
  if (props.lockedKey === undefined) internalLocked.value = next;
  emit("select", next ? item : null);
}
function keySelect(e: KeyboardEvent, key: string, item: SankeyDatum) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggle(key, item);
  }
}
watch(
  () => [props.nodes, props.links],
  () => {
    tooltip.value = null;
    hoverKey.value = null;
  },
);

const layout = computed(() => {
  const nodes = props.nodes.filter((n) => n.id);
  const links = props.links.filter(
    (l) => l.value > 0 && nodes.some((n) => n.id === l.source) && nodes.some((n) => n.id === l.target),
  );
  if (!nodes.length || !links.length) return null;
  const columns = [...new Set(nodes.map((n) => n.column))].sort((a, b) => a - b);
  const colIndex = new Map(columns.map((c, i) => [c, i]));
  const valueOf = new Map<string, number>();
  for (const n of nodes) {
    const inflow = links.filter((l) => l.target === n.id).reduce((s, l) => s + l.value, 0);
    const outflow = links.filter((l) => l.source === n.id).reduce((s, l) => s + l.value, 0);
    valueOf.set(n.id, Math.max(inflow, outflow));
  }
  const pad = { top: 16, right: 108, bottom: 16, left: 108 };
  const nodeW = 14;
  const plotH = Math.max(40, props.height - pad.top - pad.bottom);
  const gap = 14;
  let scale = Infinity;
  for (const c of columns) {
    const inCol = nodes.filter((n) => n.column === c);
    const total = inCol.reduce((s, n) => s + (valueOf.get(n.id) ?? 0), 0);
    if (total > 0) scale = Math.min(scale, (plotH - gap * Math.max(0, inCol.length - 1)) / total);
  }
  if (!Number.isFinite(scale) || scale <= 0) scale = 1;
  const xOf = (c: number) =>
    columns.length === 1
      ? W / 2 - nodeW / 2
      : pad.left + (colIndex.get(c)! / (columns.length - 1)) * (W - pad.left - pad.right - nodeW);
  const placed = new Map<string, { datum: SankeyNodeDatum; x: number; y: number; h: number; value: number; series: number }>();
  columns.forEach((c, ci) => {
    const inCol = nodes.filter((n) => n.column === c);
    const totalH = inCol.reduce((s, n) => s + (valueOf.get(n.id) ?? 0) * scale, 0) + gap * Math.max(0, inCol.length - 1);
    let y = pad.top + Math.max(0, (plotH - totalH) / 2);
    for (const n of inCol) {
      const value = valueOf.get(n.id) ?? 0;
      const h = Math.max(3, value * scale);
      placed.set(n.id, { datum: n, x: xOf(c), y, h, value, series: ci % 6 });
      y += h + gap;
    }
  });
  const srcOffset = new Map<string, number>();
  const tgtOffset = new Map<string, number>();
  const flows = links.map((l, i) => {
    const s = placed.get(l.source)!;
    const t = placed.get(l.target)!;
    const thickness = Math.max(1.5, l.value * scale);
    const sy = s.y + (srcOffset.get(l.source) ?? 0);
    const ty = t.y + (tgtOffset.get(l.target) ?? 0);
    srcOffset.set(l.source, (srcOffset.get(l.source) ?? 0) + thickness);
    tgtOffset.set(l.target, (tgtOffset.get(l.target) ?? 0) + thickness);
    const x1 = s.x + nodeW;
    const x2 = t.x;
    const mx = (x1 + x2) / 2;
    const d = `M ${x1} ${sy} C ${mx} ${sy}, ${mx} ${ty}, ${x2} ${ty} L ${x2} ${ty + thickness} C ${mx} ${ty + thickness}, ${mx} ${sy + thickness}, ${x1} ${sy + thickness} Z`;
    return {
      datum: l,
      key: `${l.source}->${l.target}`,
      d,
      series: s.series,
      delay: i * 60,
      sourceLabel: s.datum.label,
      targetLabel: t.datum.label,
    };
  });
  const nodeList = [...placed.values()].map((p, i) => ({
    ...p,
    isLast: colIndex.get(p.datum.column) === columns.length - 1 && columns.length > 1,
    delay: i * 60,
  }));
  return { flows, nodeList, nodeW };
});
</script>

<template>
  <figure
    ref="root"
    class="ui-chart ui-chart-sankey"
    :aria-label="ariaLabel || title || '桑基流向图'"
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
      :aria-label="ariaLabel || title || '桑基流向图'"
    >
      <path
        v-for="f in layout.flows"
        :key="f.key"
        :d="f.d"
        tabindex="0"
        :data-key="f.key"
        :class="[
          'ui-chart-flow ui-chart-enter ui-chart-grow ui-chart-morph',
          `ui-chart-series-${f.series}`,
          stateCls([f.key, f.datum.source, f.datum.target]),
          locked === f.key ? 'ui-chart-locked' : '',
        ]"
        :style="{ '--ui-chart-delay': `${f.delay}ms` }"
        :aria-label="`${f.sourceLabel} 到 ${f.targetLabel}：${fmt(f.datum.value)}`"
        @mouseenter="enter(f.key, `${f.sourceLabel} → ${f.targetLabel} · ${fmt(f.datum.value)}`, $event)"
        @mouseleave="leave"
        @focus="enter(f.key, `${f.sourceLabel} → ${f.targetLabel} · ${fmt(f.datum.value)}`, $event)"
        @blur="leave"
        @click="toggle(f.key, f.datum)"
        @keydown="keySelect($event, f.key, f.datum)"
      />
      <g
        v-for="n in layout.nodeList"
        :key="n.datum.id"
        tabindex="0"
        :data-key="n.datum.id"
        :class="[
          'ui-chart-node ui-chart-enter ui-chart-morph',
          stateCls(n.datum.id),
          locked === n.datum.id ? 'ui-chart-locked' : '',
        ]"
        :style="{ '--ui-chart-delay': `${n.delay}ms` }"
        :aria-label="`${n.datum.label}：${fmt(n.value)}`"
        @mouseenter="enter(n.datum.id, `${n.datum.label} · ${fmt(n.value)}`, $event)"
        @mouseleave="leave"
        @focus="enter(n.datum.id, `${n.datum.label} · ${fmt(n.value)}`, $event)"
        @blur="leave"
        @click="toggle(n.datum.id, n.datum)"
        @keydown="keySelect($event, n.datum.id, n.datum)"
      >
        <rect
          :x="n.x"
          :y="n.y"
          :width="layout.nodeW"
          :height="n.h"
          rx="3"
          :class="`ui-chart-series-${n.series}`"
        />
        <text
          class="ui-chart-label"
          :x="n.isLast ? n.x - 8 : n.x + layout.nodeW + 8"
          :y="n.y + n.h / 2 - 2"
          :text-anchor="n.isLast ? 'end' : 'start'"
        >
          {{ n.datum.label }}
        </text>
        <text
          class="ui-chart-value"
          :x="n.isLast ? n.x - 8 : n.x + layout.nodeW + 8"
          :y="n.y + n.h / 2 + 12"
          :text-anchor="n.isLast ? 'end' : 'start'"
        >
          {{ fmt(n.value) }}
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
