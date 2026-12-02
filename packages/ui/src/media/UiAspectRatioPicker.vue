<script setup lang="ts">
const ratio = defineModel<string>({ default: "16:9" });

withDefaults(
  defineProps<{
    ratios?: ReadonlyArray<string>;
    label?: string;
  }>(),
  {
    ratios: () => ["1:1", "4:3", "16:9", "9:16", "21:9"],
    label: "画面比例",
  },
);
</script>

<template>
  <div class="ui-ratio-picker" role="group" :aria-label="label">
    <button
      v-for="r in ratios"
      :key="r"
      type="button"
      class="ui-seg-btn"
      style="border: 1px solid var(--ui-border)"
      :aria-pressed="ratio === r"
      @click="ratio = r"
    >
      {{ r }}
    </button>
  </div>
</template>
