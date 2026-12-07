<script setup lang="ts">
import { computed, ref } from "vue";

export interface UptimeSlice {
  date: string;
  status: "up" | "degraded" | "down";
  note?: string;
}

const props = withDefaults(
  defineProps<{
    service: string;
    uptimePercent: string | number;
    status?: "up" | "degraded" | "down";
    variant?: "flat" | "stepped";
    slices: ReadonlyArray<UptimeSlice>;
  }>(),
  { status: "up", variant: "flat" },
);

const activeIndex = ref<number | null>(null);
const currentSlice = computed(() =>
  activeIndex.value !== null ? props.slices[activeIndex.value] : undefined,
);
</script>

<template>
  <article class="ui-uptime-card" :data-variant="variant" :aria-label="service">
    <header class="ui-uptime-head">
      <div class="ui-actions">
        <strong>{{ service }}</strong>
        <span
          class="ui-badge"
          :data-tone="status === 'up' ? 'success' : status === 'degraded' ? 'warning' : 'danger'"
        >
          {{ status === "up" ? "运行正常" : status === "degraded" ? "部分降级" : "中断" }}
        </span>
      </div>
      <span style="font-family: var(--ui-font-mono); font-weight: 600">{{ uptimePercent }}%</span>
    </header>
    <div class="ui-uptime-bars" role="group" :aria-label="`${service} 可用性切片`">
      <button
        v-for="(slice, idx) in slices"
        :key="slice.date + idx"
        type="button"
        class="ui-uptime-bar"
        :data-status="slice.status"
        :aria-label="`${slice.date} ${slice.status}`"
        @click="activeIndex = idx === activeIndex ? null : idx"
      />
    </div>
    <p class="ui-uptime-detail">
      {{ currentSlice ? `${currentSlice.date} · ${currentSlice.note || currentSlice.status}` : "点击任意切片查看当日明细" }}
    </p>
  </article>
</template>
