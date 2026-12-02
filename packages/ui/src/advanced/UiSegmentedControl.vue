<script setup lang="ts">
import type { UiOption } from "../core/types";

const model = defineModel<string | number>({ default: "" });

withDefaults(
  defineProps<{
    options: ReadonlyArray<UiOption>;
    label?: string;
  }>(),
  { label: "分段选择" },
);
</script>

<template>
  <div class="ui-segmented-ctrl" role="group" :aria-label="label">
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      class="ui-seg-btn"
      :aria-pressed="model === opt.value"
      @click="model = opt.value"
    >
      {{ opt.label }}
    </button>
  </div>
</template>
