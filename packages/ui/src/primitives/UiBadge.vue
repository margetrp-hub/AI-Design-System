<script setup lang="ts">
import { computed, ref, useSlots, watch } from "vue";
import type { CategoryColor } from "@ai-design-system/tokens";

const props = withDefaults(
  defineProps<{
    tone?: "neutral" | "accent" | "info" | "success" | "warning" | "danger";
    variant?: "pill" | "dot" | "compound" | "quiet";
    emphasis?: "prefix" | "body";
    prefix?: string | number;
    mono?: boolean;
    color?: CategoryColor;
    value?: string | number;
    pop?: boolean;
  }>(),
  { tone: "neutral", variant: undefined, emphasis: "prefix", mono: false, pop: true },
);

const slots = useSlots();
const hasPrefix = computed(() => props.prefix !== undefined && props.prefix !== "" || Boolean(slots.prefix));
const resolvedVariant = computed(() => props.variant ?? (hasPrefix.value ? "compound" : "pill"));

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
    :data-variant="resolvedVariant !== 'pill' ? resolvedVariant : undefined"
    :data-emphasis="resolvedVariant === 'compound' && emphasis === 'body' ? 'body' : undefined"
    :data-mono="mono ? 'true' : undefined"
    :data-pop="pop && popCycle > 0 ? 'true' : undefined"
    :data-ui-color="tone === 'neutral' ? color : undefined"
  >
    <span v-if="resolvedVariant === 'dot'" class="ui-badge-dot" aria-hidden="true" />
    <template v-if="resolvedVariant === 'compound' && hasPrefix">
      <span class="ui-badge-prefix">
        <slot name="prefix">{{ prefix }}</slot>
      </span>
      <span class="ui-badge-body">
        <template v-if="value !== undefined">{{ value }}</template>
        <slot v-else />
      </span>
    </template>
    <template v-else>
      <template v-if="value !== undefined">{{ value }}</template>
      <slot v-else />
    </template>
  </span>
</template>
