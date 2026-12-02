<script setup lang="ts">
const time = defineModel<string>({ default: "09:00" });

withDefaults(
  defineProps<{
    label?: string;
    presets?: ReadonlyArray<string>;
  }>(),
  {
    label: "时间选择",
    presets: () => ["09:00", "12:00", "18:00", "23:59"],
  },
);
</script>

<template>
  <section class="ui-time-picker" :aria-label="label">
    <div class="ui-endpoint-head">
      <strong style="font-size: var(--ui-font-caption)">{{ label }}</strong>
      <input v-model="time" type="time" class="ui-input" :aria-label="label" />
    </div>
    <div class="ui-actions">
      <button
        v-for="preset in presets"
        :key="preset"
        type="button"
        class="ui-seg-btn"
        style="border: 1px solid var(--ui-border)"
        :aria-pressed="time === preset"
        @click="time = preset"
      >
        {{ preset }}
      </button>
    </div>
  </section>
</template>
