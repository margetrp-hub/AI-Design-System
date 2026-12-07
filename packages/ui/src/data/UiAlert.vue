<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string;
    description?: string;
    tone?: "neutral" | "info" | "success" | "warning" | "danger";
    live?: boolean;
    compact?: boolean;
    as?: "div" | "aside" | "section";
  }>(),
  { tone: "neutral", as: "div" },
);
</script>
<template>
  <component
    :is="as"
    class="ui-alert"
    :data-tone="tone"
    :data-compact="compact ? 'true' : undefined"
    :role="live ? (tone === 'danger' ? 'alert' : 'status') : undefined"
  >
    <span class="ui-alert-marker" aria-hidden="true">{{
      tone === "success"
        ? "✓"
        : tone === "neutral" || tone === "info"
          ? "i"
          : "!"
    }}</span>
    <div class="ui-alert-copy">
      <strong><slot name="title">{{ title }}</slot></strong>
      <p v-if="description || $slots.description">
        <slot name="description">{{ description }}</slot>
      </p>
      <slot />
    </div>
    <div v-if="$slots.action" class="ui-alert-action">
      <slot name="action" />
    </div>
  </component>
</template>
