<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string;
    sticky?: boolean;
    density?: "comfortable" | "compact";
  }>(),
  {
    label: "工作台工具栏",
    sticky: false,
    density: "comfortable",
  },
);
</script>

<template>
  <div
    class="ui-toolbar"
    role="toolbar"
    :aria-label="label"
    :data-sticky="sticky ? 'true' : undefined"
    :data-density="density"
  >
    <div v-if="$slots.start" class="ui-toolbar-group">
      <slot name="start" />
    </div>
    <div v-if="$slots.default" class="ui-toolbar-group">
      <slot />
    </div>
    <div v-if="$slots.end" class="ui-toolbar-group">
      <slot name="end" />
    </div>
  </div>
</template>
