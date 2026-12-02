<script setup lang="ts">
import { computed } from "vue";

export interface ScheduleLane {
  id: string;
  label: string;
  subtitle?: string;
}

export interface ScheduleEvent {
  id: string;
  laneId: string;
  title: string;
  startHour: number;
  endHour: number;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  meta?: string;
}

const props = withDefaults(
  defineProps<{
    lanes: ReadonlyArray<ScheduleLane>;
    items: ReadonlyArray<ScheduleEvent>;
    startHour?: number;
    endHour?: number;
    label?: string;
  }>(),
  {
    startHour: 8,
    endHour: 20,
    label: "排期时间轴",
  },
);

const emit = defineEmits<{ selectEvent: [id: string] }>();

const span = computed(() => Math.max(1, props.endHour - props.startHour));
const ticks = computed(() => {
  const step = Math.max(1, Math.round(span.value / 4));
  const out: number[] = [];
  for (let h = props.startHour; h <= props.endHour; h += step) out.push(h);
  return out;
});

function barStyle(event: ScheduleEvent) {
  const s = Math.max(props.startHour, Math.min(props.endHour, event.startHour));
  const e = Math.max(s + 0.5, Math.min(props.endHour, event.endHour));
  const left = Math.min(96, ((s - props.startHour) / span.value) * 100);
  const width = Math.min(100 - left, Math.max(4, ((e - s) / span.value) * 100));
  return { left: `${left}%`, width: `${width}%` };
}
</script>

<template>
  <section class="ui-timeline-grid" :aria-label="label">
    <header class="ui-timeline-header">
      <span>资源泳道</span>
      <div class="ui-timeline-ticks">
        <span v-for="hour in ticks" :key="hour">{{ String(hour).padStart(2, "0") }}:00</span>
      </div>
    </header>
    <div v-for="lane in lanes" :key="lane.id" class="ui-timeline-lane">
      <div class="ui-timeline-lane-label">
        <strong>{{ lane.label }}</strong>
        <small v-if="lane.subtitle">{{ lane.subtitle }}</small>
      </div>
      <div class="ui-timeline-track">
        <button
          v-for="ev in items.filter((i) => i.laneId === lane.id)"
          :key="ev.id"
          type="button"
          class="ui-timeline-bar"
          :data-tone="ev.tone || 'neutral'"
          :style="barStyle(ev)"
          :title="ev.meta ? `${ev.title} (${ev.meta})` : ev.title"
          @click="emit('selectEvent', ev.id)"
        >
          {{ ev.title }}
        </button>
      </div>
    </div>
  </section>
</template>
