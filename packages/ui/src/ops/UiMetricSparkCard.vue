<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    points: ReadonlyArray<number>;
    delta?: string;
    tone?: "neutral" | "success" | "warning" | "danger";
  }>(),
  { tone: "neutral" },
);

const polylinePoints = computed(() => {
  if (!props.points.length) return "";
  const min = Math.min(...props.points);
  const max = Math.max(...props.points);
  const span = Math.max(1e-6, max - min);
  return props.points
    .map((p, idx) => {
      const x = (idx / Math.max(1, props.points.length - 1)) * 120;
      const y = 26 - ((p - min) / span) * 22;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
});
</script>

<template>
  <article class="ui-spark-card" :aria-label="label">
    <div class="ui-endpoint-head">
      <span style="font-size: var(--ui-font-caption); color: var(--ui-muted)">{{ label }}</span>
      <span v-if="delta" class="ui-badge" :data-tone="tone">{{ delta }}</span>
    </div>
    <div class="ui-endpoint-head">
      <strong style="font-family: var(--ui-font-mono); font-size: var(--ui-font-xl)">{{ value }}</strong>
      <svg width="120" height="28" viewBox="0 0 120 28" aria-hidden="true">
        <polyline
          fill="none"
          stroke="var(--ui-accent)"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          :points="polylinePoints"
        />
      </svg>
    </div>
  </article>
</template>
