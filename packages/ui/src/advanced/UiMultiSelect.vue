<script setup lang="ts">
import type { UiOption } from "../core/types";

const selected = defineModel<string[]>({ default: () => [] });

defineProps<{
  label: string;
  options: ReadonlyArray<UiOption>;
}>();

function toggle(value: string) {
  if (selected.value.includes(value)) {
    selected.value = selected.value.filter((v) => v !== value);
  } else {
    selected.value = [...selected.value, value];
  }
}
</script>

<template>
  <section class="ui-multi-select" :aria-label="label">
    <header class="ui-endpoint-head">
      <strong style="font-size: var(--ui-font-caption)">{{ label }}</strong>
      <small style="color: var(--ui-muted)">已选 {{ selected.length }}</small>
    </header>
    <div class="ui-multi-options">
      <button
        v-for="opt in options"
        :key="opt.value"
        type="button"
        class="ui-seg-btn"
        style="border: 1px solid var(--ui-border)"
        :aria-pressed="selected.includes(String(opt.value))"
        @click="toggle(String(opt.value))"
      >
        {{ opt.label }}
      </button>
    </div>
  </section>
</template>
