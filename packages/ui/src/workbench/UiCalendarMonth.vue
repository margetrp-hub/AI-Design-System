<script setup lang="ts">
import { computed } from "vue";
import UiButton from "../primitives/UiButton.vue";

export interface CalendarDayMark {
  date: string;
  count?: number;
  label?: string;
}

const selected = defineModel<string>("selected", { default: "" });

const props = withDefaults(
  defineProps<{
    year: number;
    month: number;
    marks?: ReadonlyArray<CalendarDayMark>;
    label?: string;
  }>(),
  {
    marks: () => [],
    label: "月度日历",
  },
);

const emit = defineEmits<{ changeMonth: [payload: { year: number; month: number }] }>();

const weekdays = ["一", "二", "三", "四", "五", "六", "日"];

const markMap = computed(() => {
  const m = new Map<string, CalendarDayMark>();
  for (const item of props.marks) m.set(item.date, item);
  return m;
});

const cells = computed(() => {
  const first = new Date(props.year, props.month - 1, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(props.year, props.month, 0).getDate();
  const out: Array<{ iso: string; day: number; outside: boolean; mark?: CalendarDayMark }> = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(props.year, props.month - 1, i - startOffset + 1);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const outside = i < startOffset || i >= startOffset + daysInMonth;
    out.push({ iso, day: d.getDate(), outside, mark: markMap.value.get(iso) });
  }
  return out;
});

function stepMonth(delta: number) {
  const d = new Date(props.year, props.month - 1 + delta, 1);
  emit("changeMonth", { year: d.getFullYear(), month: d.getMonth() + 1 });
}
</script>

<template>
  <section class="ui-calendar-month" :aria-label="label">
    <header class="ui-calendar-head">
      <UiButton size="sm" variant="ghost" aria-label="上一月" @click="stepMonth(-1)">‹</UiButton>
      <strong>{{ year }} 年 {{ month }} 月</strong>
      <UiButton size="sm" variant="ghost" aria-label="下一月" @click="stepMonth(1)">›</UiButton>
    </header>
    <div class="ui-calendar-grid">
      <span v-for="w in weekdays" :key="w" class="ui-calendar-weekday">{{ w }}</span>
      <button
        v-for="cell in cells"
        :key="cell.iso"
        type="button"
        class="ui-calendar-day"
        :data-outside="cell.outside ? 'true' : undefined"
        :aria-pressed="selected === cell.iso"
        @click="selected = cell.iso"
      >
        <span>{{ cell.day }}</span>
        <span v-if="cell.mark?.label || cell.mark?.count" class="ui-calendar-badge">
          {{ cell.mark.label || `${cell.mark.count}项` }}
        </span>
      </button>
    </div>
  </section>
</template>
