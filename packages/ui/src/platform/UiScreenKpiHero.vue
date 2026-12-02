<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    suffix?: string;
    delta?: string;
    deltaTone?: "neutral" | "success" | "warning" | "danger";
    footnote?: string;
  }>(),
  { deltaTone: "neutral" },
);
</script>

<template>
  <article class="ui-screen-kpi" :aria-label="label">
    <div class="ui-endpoint-head">
      <span style="font-size: var(--ui-font-caption); color: var(--ui-muted)">{{ label }}</span>
      <span v-if="delta" class="ui-badge" :data-tone="deltaTone">{{ delta }}</span>
    </div>
    <div class="ui-screen-kpi-num">
      {{ value }}
      <small v-if="suffix" style="font-size: 0.45em; font-weight: 500; color: var(--ui-muted)">
        {{ suffix }}
      </small>
    </div>
    <small v-if="footnote" style="color: var(--ui-muted)">{{ footnote }}</small>
  </article>
</template>
