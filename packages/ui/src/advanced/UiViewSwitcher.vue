<script setup lang="ts">
export interface ViewOption {
  id: string;
  label: string;
}

const model = defineModel<string>({ default: "" });

withDefaults(
  defineProps<{
    views: ReadonlyArray<ViewOption>;
    label?: string;
  }>(),
  { label: "视图切换" },
);
</script>

<template>
  <div class="ui-view-switcher" role="group" :aria-label="label">
    <button
      v-for="item in views"
      :key="item.id"
      type="button"
      class="ui-seg-btn"
      :aria-pressed="model === item.id"
      @click="model = item.id"
    >
      {{ item.label }}
    </button>
  </div>
</template>
