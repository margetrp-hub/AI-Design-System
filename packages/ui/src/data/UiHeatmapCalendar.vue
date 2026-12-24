<script setup lang="ts">
import { computed, ref, watch } from "vue";

export interface HeatmapCalendarDatum {
  date: string;
  value: number;
}

const props = withDefaults(
  defineProps<{
    values: ReadonlyArray<HeatmapCalendarDatum>;
    height?: number;
    title?: string;
    ariaLabel?: string;
    formatValue?: (n: number) => string;
    highlightKey?: string | null;
    lockedKey?: string | null;
    emptyText?: string;
  }>(),
  { height: 320, emptyText: "暂无日历数据" },
);
const emit = defineEmits<{
  highlight: [key: string | null];
  select: [item: HeatmapCalendarDatum | null];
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
function toggle(key: string, item: HeatmapCalendarDatum) {
  const next = locked.value === key ? null : key;
  if (props.lockedKey === undefined) internalLocked.value = next;
  emit("select", next ? item : null);
}
function keySelect(e: KeyboardEvent, key: string, item: HeatmapCalendarDatum) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggle(key, item);
  }
}
watch(
  () => props.values,
  () => {
    tooltip.value = null;
    hoverKey.value = null;
  },
);

const DAY_MS = 86_400_000;
function parseDate(s: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (!m) {
    const t = Date.parse(s);
    return Number.isNaN(t) ? null : t;
  }
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}
function isoOf(t: number) {
  return new Date(t).toISOString().slice(0, 10);
}
/** Monday-based weekday row: Mon=0 … Sun=6. */
function rowOf(t: number) {
  return (new Date(t).getUTCDay() + 6) % 7;
}

const layout = computed(() => {
  const parsed = props.values
    .map((v) => ({ datum: v, t: parseDate(v.date) }))
    .filter((v): v is { datum: HeatmapCalendarDatum; t: number } => v.t !== null && Number.isFinite(v.datum.value));
  if (!parsed.length) return null;
  const byDay = new Map<string, HeatmapCalendarDatum>();
  for (const p of parsed) byDay.set(isoOf(p.t), p.datum);
  const minT = Math.min(...parsed.map((p) => p.t));
  const maxT = Math.max(...parsed.map((p) => p.t));
  const start = minT - rowOf(minT) * DAY_MS;
  const end = maxT + (6 - rowOf(maxT)) * DAY_MS;
  const weeks = Math.round((end - start) / (7 * DAY_MS)) + 1;
  const pad = { top: 30, right: 12, bottom: 34, left: 34 };
  const gap = 3;
  const cellW = (W - pad.left - pad.right - gap * (weeks - 1)) / weeks;
  const cellH = (props.height - pad.top - pad.bottom - gap * 6) / 7;
  const cell = Math.max(3, Math.min(cellW, cellH));
  const gridW = weeks * cell + gap * (weeks - 1);
  const originX = pad.left + Math.max(0, (W - pad.left - pad.right - gridW) / 2);
  const maxPos = Math.max(0, ...parsed.map((p) => p.datum.value));
  const maxNeg = Math.max(0, ...parsed.map((p) => -p.datum.value));
  const cells: Array<{
    key: string;
    datum: HeatmapCalendarDatum | null;
    x: number;
    y: number;
    cls: string;
    delay: number;
  }> = [];
  const months: Array<{ x: number; label: string }> = [];
  let lastMonth = -1;
  for (let w = 0; w < weeks; w++) {
    const weekStart = start + w * 7 * DAY_MS;
    const month = new Date(weekStart).getUTCMonth();
    if (month !== lastMonth) {
      lastMonth = month;
      months.push({ x: originX + w * (cell + gap), label: `${month + 1}月` });
    }
    for (let r = 0; r < 7; r++) {
      const t = weekStart + r * DAY_MS;
      const key = isoOf(t);
      const datum = byDay.get(key) ?? null;
      let cls = "ui-chart-heat-0";
      if (datum && datum.value > 0 && maxPos > 0) {
        cls = `ui-chart-positive ui-chart-heat-${1 + Math.min(3, Math.floor((datum.value / maxPos) * 4))}`;
      } else if (datum && datum.value < 0 && maxNeg > 0) {
        cls = `ui-chart-negative ui-chart-heat-${1 + Math.min(3, Math.floor((-datum.value / maxNeg) * 4))}`;
      }
      cells.push({
        key,
        datum,
        x: originX + w * (cell + gap),
        y: pad.top + r * (cell + gap),
        cls,
        delay: Math.min(w * 14 + r * 8, 640),
      });
    }
  }
  const weekdays = ["一", "二", "三", "四", "五", "六", "日"].map((label, r) => ({
    label,
    y: pad.top + r * (cell + gap) + cell / 2 + 3.5,
    show: r % 2 === 0,
  }));
  const legendY = pad.top + 7 * cell + gap * 6 + 14;
  return { cells, months, weekdays, cell, originX, legendY, maxPos, maxNeg };
});
</script>

<template>
  <figure
    ref="root"
    class="ui-chart ui-chart-heatmap"
    :aria-label="ariaLabel || title || '热力日历图'"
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
      :aria-label="ariaLabel || title || '热力日历图'"
    >
      <text
        v-for="(m, i) in layout.months"
        :key="`m-${i}`"
        class="ui-chart-axis"
        :x="m.x"
        y="18"
      >
        {{ m.label }}
      </text>
      <text
        v-for="d in layout.weekdays.filter((x) => x.show)"
        :key="d.label"
        class="ui-chart-axis"
        :x="layout.originX - 8"
        :y="d.y"
        text-anchor="end"
      >
        {{ d.label }}
      </text>
      <template v-for="c in layout.cells" :key="c.key">
        <rect
          v-if="c.datum"
          :x="c.x"
          :y="c.y"
          :width="layout.cell"
          :height="layout.cell"
          rx="3"
          tabindex="0"
          :data-key="c.key"
          :class="[
            'ui-chart-cell ui-chart-enter ui-chart-grow ui-chart-morph',
            c.cls,
            stateCls(c.key),
            locked === c.key ? 'ui-chart-locked' : '',
          ]"
          :style="{ '--ui-chart-delay': `${c.delay}ms` }"
          :aria-label="`${c.key}：${fmt(c.datum.value)}`"
          @mouseenter="enter(c.key, `${c.key} · ${fmt(c.datum.value)}`, $event)"
          @mouseleave="leave"
          @focus="enter(c.key, `${c.key} · ${fmt(c.datum.value)}`, $event)"
          @blur="leave"
          @click="toggle(c.key, c.datum)"
          @keydown="keySelect($event, c.key, c.datum)"
        />
        <rect
          v-else
          :x="c.x"
          :y="c.y"
          :width="layout.cell"
          :height="layout.cell"
          rx="3"
          class="ui-chart-cell ui-chart-heat-0"
          :class="activeKey ? 'ui-chart-dimmed' : ''"
          aria-hidden="true"
        />
      </template>
      <g aria-hidden="true">
        <text class="ui-chart-axis" :x="layout.originX" :y="layout.legendY + 10">少</text>
        <rect
          v-for="level in [0, 1, 2, 3, 4]"
          :key="level"
          :x="layout.originX + 22 + level * 16"
          :y="layout.legendY"
          width="12"
          height="12"
          rx="3"
          :class="`ui-chart-cell ui-chart-positive ui-chart-heat-${level}`"
        />
        <text class="ui-chart-axis" :x="layout.originX + 106" :y="layout.legendY + 10">多</text>
        <template v-if="layout.maxNeg > 0">
          <rect
            v-for="level in [1, 2, 3, 4]"
            :key="`n-${level}`"
            :x="layout.originX + 140 + (level - 1) * 16"
            :y="layout.legendY"
            width="12"
            height="12"
            rx="3"
            :class="`ui-chart-cell ui-chart-negative ui-chart-heat-${level}`"
          />
          <text class="ui-chart-axis" :x="layout.originX + 208" :y="layout.legendY + 10">负值</text>
        </template>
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
