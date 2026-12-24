<script setup lang="ts">
import { ref, watch } from "vue";
import type { CategoryColor } from "@ai-design-system/tokens";

const props = withDefaults(
  defineProps<{
    tone?: "neutral" | "accent" | "info" | "success" | "warning" | "danger";
    color?: CategoryColor;
    value?: string | number;
    pop?: boolean;
  }>(),
  { tone: "neutral", pop: true },
);

// Bumping the key remounts the badge so the data-pop animation replays
// whenever the value changes (but not on first mount).
const popCycle = ref(0);
watch(
  () => props.value,
  (next, prev) => {
    if (props.pop && next !== prev) popCycle.value += 1;
  },
);
</script>
<template>
  <span
    :key="popCycle"
    class="ui-badge"
    :data-tone="tone"
    :data-pop="pop && popCycle > 0 ? 'true' : undefined"
    :data-ui-color="tone === 'neutral' ? color : undefined"
  >
    <template v-if="value !== undefined">{{ value }}</template>
    <slot v-else />
  </span>
</template>
