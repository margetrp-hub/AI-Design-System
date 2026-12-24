<script setup lang="ts">
import {
  DESKTOP_AUTONOMY_MODES,
  type DesktopAutonomyMode,
} from "@ai-design-system/tokens/desktop-shell";

const modelValue = defineModel<DesktopAutonomyMode>({ default: "approve" });

withDefaults(
  defineProps<{
    size?: "sm" | "md";
    label?: string;
    disabled?: boolean;
  }>(),
  {
    size: "sm",
    label: "自治模式",
    disabled: false,
  },
);
</script>

<template>
  <div
    class="ui-desktop-autonomy"
    :class="size === 'sm' ? 'is-inline' : undefined"
    role="group"
    :aria-label="label"
    :data-size="size"
  >
    <button
      v-for="opt in DESKTOP_AUTONOMY_MODES"
      :key="opt.id"
      type="button"
      class="ui-desktop-autonomy-btn"
      :data-mode="opt.id"
      :aria-pressed="modelValue === opt.id"
      :disabled="disabled"
      :title="opt.description"
      @click="modelValue = opt.id"
    >
      {{ opt.label }}
    </button>
  </div>
</template>
