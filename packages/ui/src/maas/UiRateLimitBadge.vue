<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    metric: "RPM" | "TPM" | "RPD" | "CONCURRENCY";
    remaining: number;
    limit: number;
    resetSeconds?: number;
  }>(),
  { metric: "RPM" },
);

const status = computed(() => {
  if (props.remaining <= 0) return "exhausted";
  if (props.limit > 0 && props.remaining / props.limit <= 0.15) return "throttled";
  return "ok";
});
</script>

<template>
  <span class="ui-ratelimit-badge" :data-status="status">
    <strong>{{ metric }}</strong>
    <span>{{ remaining }} / {{ limit }}</span>
    <small v-if="resetSeconds !== undefined">{{ resetSeconds }}s 后重置</small>
  </span>
</template>
