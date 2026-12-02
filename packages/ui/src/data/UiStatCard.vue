<script setup lang="ts">
import type { CategoryColor } from "@ai-design-system/tokens";
import UiSkeleton from "./UiSkeleton.vue";

withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    unit?: string;
    period?: string;
    delta?: string;
    deltaTone?: "neutral" | "success" | "warning" | "danger";
    hint?: string;
    loading?: boolean;
    emphasis?: "default" | "primary";
    color?: CategoryColor;
  }>(),
  {
    deltaTone: "neutral",
    loading: false,
    emphasis: "default",
  },
);
</script>

<template>
  <article
    class="ui-stat-card"
    :data-emphasis="emphasis"
    :data-ui-color="color"
    :aria-busy="loading || undefined"
  >
    <header class="ui-stat-head">
      <p class="ui-stat-label">{{ label }}</p>
      <span v-if="period" class="ui-stat-period">{{ period }}</span>
    </header>
    <UiSkeleton v-if="loading" :lines="2" />
    <template v-else>
      <div class="ui-stat-body">
        <span class="ui-stat-value">{{ value }}</span>
        <span v-if="unit" class="ui-stat-unit">{{ unit }}</span>
      </div>
      <div v-if="delta || hint || $slots.meta" class="ui-stat-meta">
        <span v-if="delta" class="ui-stat-delta" :data-tone="deltaTone">{{
          delta
        }}</span>
        <slot name="meta" />
        <p v-if="hint" class="ui-stat-hint">{{ hint }}</p>
      </div>
    </template>
  </article>
</template>
