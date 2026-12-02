<script setup lang="ts">
import { computed } from "vue";
import UiProgress from "../data/UiProgress.vue";

const props = withDefaults(
  defineProps<{
    label: string;
    used: number;
    limit: number;
    unit?: string;
    resetHint?: string;
  }>(),
  { unit: "" },
);

const toneColor = computed(() => {
  if (props.limit <= 0) return undefined;
  const ratio = props.used / props.limit;
  if (ratio >= 0.9) return "rose" as const;
  if (ratio >= 0.75) return "amber" as const;
  return "teal" as const;
});
</script>

<template>
  <section class="ui-quota-gauge" :aria-label="label">
    <UiProgress :label="label" :value="used" :max="limit" :color="toneColor" />
    <div class="ui-quota-numbers">
      <span>已用 {{ used.toLocaleString() }} {{ unit }}</span>
      <span>配额上限 {{ limit.toLocaleString() }} {{ unit }}</span>
    </div>
    <small v-if="resetHint" style="color: var(--ui-muted)">{{ resetHint }}</small>
  </section>
</template>
