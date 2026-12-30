<script setup lang="ts">
import { computed, ref } from "vue";
import {
  computeCalendarMonthGrid,
  formatCalendarMonthTitle,
  getCalendarWeekdays,
  resolveChartToneColor,
  type ChartTone,
} from "@ai-design-system/effects";
import UiButton from "../primitives/UiButton.vue";

export type CalendarMarkTone = ChartTone;

export interface CalendarDayMark {
  date: string;
  count?: number;
  label?: string;
  tone?: CalendarMarkTone;
  color?: string;
  series?: string;
  meta?: string;
}

export interface CalendarLegendItem {
  id?: string;
  label: string;
  meta?: string;
  tone?: CalendarMarkTone;
  color?: string;
  date?: string;
  series?: string;
}

const selected = defineModel<string>("selected", { default: "" });
const activeSeries = defineModel<string | null>("activeSeries", { default: null });

const props = withDefaults(
  defineProps<{
    year: number;
    month: number;
    marks?: ReadonlyArray<CalendarDayMark>;
    legend?: ReadonlyArray<CalendarLegendItem>;
    label?: string;
    subtitle?: string;
    monthLabel?: string;
    locale?: "zh" | "en";
    weekStartsOn?: 0 | 1;
    weekdays?: ReadonlyArray<string>;
    variant?: "grid" | "schedule";
    today?: string;
    showNavigation?: boolean;
    fixedWeeks?: boolean;
  }>(),
  {
    marks: () => [],
    legend: () => [],
    label: "月度日历",
    locale: "zh",
    weekStartsOn: 1,
    variant: "grid",
    showNavigation: true,
    fixedWeeks: undefined,
  },
);

const emit = defineEmits<{
  changeMonth: [payload: { year: number; month: number }];
  selectDay: [payload: { date: string; marks: CalendarDayMark[] }];
  selectLegend: [item: CalendarLegendItem];
}>();

const hoveredSeries = ref<string | null>(null);
const effectiveSeries = computed(() => hoveredSeries.value ?? activeSeries.value ?? null);

const resolvedWeekdays = computed(() =>
  props.weekdays && props.weekdays.length === 7
    ? props.weekdays
    : getCalendarWeekdays(props.locale, props.weekStartsOn),
);

const resolvedMonthTitle = computed(
  () => props.monthLabel || formatCalendarMonthTitle(props.year, props.month, props.locale),
);

const markMap = computed(() => {
  const m = new Map<string, CalendarDayMark[]>();
  for (const item of props.marks) {
    const list = m.get(item.date);
    if (list) list.push(item);
    else m.set(item.date, [item]);
  }
  return m;
});

function resolveTone(tone?: CalendarMarkTone, color?: string, idx = 0) {
  return resolveChartToneColor(tone || "accent", idx, color);
}

const cells = computed(() => {
  const useFixed = props.fixedWeeks !== undefined ? props.fixedWeeks : props.variant !== "schedule";
  const grid = computeCalendarMonthGrid(props.year, props.month, {
    weekStartsOn: props.weekStartsOn,
    fixedWeeks: useFixed,
  });
  return grid.cells.map((c) => {
    const dayMarks = markMap.value.get(c.iso) ?? [];
    const primary = dayMarks[0];
    const primaryColor = primary ? resolveTone(primary.tone, primary.color, 0) : undefined;
    const seriesList = dayMarks.map((x) => x.series).filter(Boolean) as string[];
    const tooltip = dayMarks
      .map((x) => [x.label, x.meta].filter(Boolean).join(" · "))
      .filter(Boolean)
      .join(" / ");
    return {
      ...c,
      marks: dayMarks,
      primary,
      primaryColor,
      seriesList,
      tooltip,
      isToday: Boolean(props.today && props.today === c.iso),
    };
  });
});

function isSeriesMatch(seriesList: string[]) {
  if (!effectiveSeries.value || !seriesList.length) return false;
  return seriesList.includes(effectiveSeries.value);
}

function isSeriesDim(seriesList: string[]) {
  if (!effectiveSeries.value || !seriesList.length) return false;
  return !seriesList.includes(effectiveSeries.value);
}

function stepMonth(delta: number) {
  const d = new Date(props.year, props.month - 1 + delta, 1);
  emit("changeMonth", { year: d.getFullYear(), month: d.getMonth() + 1 });
}

function handleDayClick(cell: (typeof cells.value)[number]) {
  selected.value = cell.iso;
  emit("selectDay", { date: cell.iso, marks: cell.marks });
}

function handleLegendClick(item: CalendarLegendItem) {
  const key = item.series ?? item.id ?? item.label;
  activeSeries.value = activeSeries.value === key ? null : key;
  if (item.date) selected.value = item.date;
  emit("selectLegend", item);
}
</script>

<template>
  <section class="ui-calendar-month" :data-variant="variant" :aria-label="label">
    <header class="ui-calendar-head">
      <div class="ui-calendar-title-group">
        <strong class="ui-calendar-title">{{ resolvedMonthTitle }}</strong>
        <span v-if="showNavigation" class="ui-calendar-nav">
          <UiButton class="ui-calendar-nav-prev" size="sm" variant="ghost" aria-label="上一月" @click="stepMonth(-1)">‹</UiButton>
          <UiButton class="ui-calendar-nav-next" size="sm" variant="ghost" aria-label="下一月" @click="stepMonth(1)">›</UiButton>
        </span>
      </div>
      <span v-if="subtitle" class="ui-calendar-subtitle">{{ subtitle }}</span>
    </header>

    <div class="ui-calendar-grid">
      <span v-for="w in resolvedWeekdays" :key="w" class="ui-calendar-weekday">{{ w }}</span>
      <button
        v-for="cell in cells"
        :key="cell.iso"
        type="button"
        class="ui-calendar-day"
        :data-outside="cell.outside ? 'true' : undefined"
        :data-today="cell.isToday ? 'true' : undefined"
        :data-has-mark="cell.marks.length ? 'true' : undefined"
        :data-series-match="isSeriesMatch(cell.seriesList) ? 'true' : undefined"
        :data-series-dim="isSeriesDim(cell.seriesList) ? 'true' : undefined"
        :style="cell.primaryColor ? { '--_cal-tone': cell.primaryColor } : undefined"
        :title="cell.tooltip || undefined"
        :aria-pressed="selected === cell.iso"
        :aria-current="cell.isToday ? 'date' : undefined"
        @click="handleDayClick(cell)"
      >
        <span class="ui-calendar-day-num">{{ cell.day }}</span>
        <span v-if="variant === 'schedule'" class="ui-calendar-dots" aria-hidden="true">
          <template v-if="cell.marks.length">
            <span
              v-for="(mk, mIdx) in cell.marks.slice(0, 3)"
              :key="mIdx"
              class="ui-calendar-dot"
              :style="{ '--_dot-color': resolveTone(mk.tone, mk.color, mIdx) }"
            />
          </template>
          <span v-else-if="cell.isToday" class="ui-calendar-dot" data-today="true" />
        </span>
        <span v-else-if="cell.primary?.label || cell.primary?.count" class="ui-calendar-badge">
          {{ cell.primary.label || `${cell.primary.count}项` }}
        </span>
      </button>
    </div>

    <footer
      v-if="legend.length"
      class="ui-calendar-legend"
      @pointerleave="hoveredSeries = null"
    >
      <button
        v-for="(item, idx) in legend"
        :key="item.id ?? item.series ?? item.label"
        type="button"
        class="ui-calendar-legend-item"
        :data-active="effectiveSeries === (item.series ?? item.id ?? item.label) ? 'true' : undefined"
        :data-dim="effectiveSeries !== null && effectiveSeries !== (item.series ?? item.id ?? item.label) ? 'true' : undefined"
        @pointerenter="hoveredSeries = item.series ?? item.id ?? item.label"
        @click="handleLegendClick(item)"
      >
        <span
          class="ui-calendar-legend-dot"
          :style="{ '--_dot-color': resolveTone(item.tone, item.color, idx) }"
          aria-hidden="true"
        />
        <span class="ui-calendar-legend-label">{{ item.label }}</span>
        <span v-if="item.meta" class="ui-calendar-legend-meta">{{ item.meta }}</span>
      </button>
    </footer>
  </section>
</template>
