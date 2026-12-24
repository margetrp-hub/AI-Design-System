<script setup lang="ts">
const model = defineModel<boolean>({ default: false });
withDefaults(
  defineProps<{
    label: string;
    description?: string;
    size?: "sm" | "md" | "lg";
    showGlyphs?: boolean;
    disabled?: boolean;
  }>(),
  { size: "md", showGlyphs: true },
);
</script>
<template>
  <label class="ui-switch" :data-size="size">
    <input
      type="checkbox"
      role="switch"
      v-model="model"
      :disabled="disabled"
    />
    <span class="ui-switch-track" aria-hidden="true">
      <i v-if="showGlyphs" class="ui-switch-glyph ui-switch-glyph-on" />
      <i v-if="showGlyphs" class="ui-switch-glyph ui-switch-glyph-off" />
      <span class="ui-switch-knob" />
    </span>
    <span v-if="description" class="ui-switch-text">
      <span>{{ label }}</span>
      <span class="ui-switch-desc">{{ description }}</span>
    </span>
    <span v-else>{{ label }}</span>
  </label>
</template>
