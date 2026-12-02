<script setup lang="ts">
export interface SwatchOption {
  id: string;
  label: string;
  hex: string;
}

const selected = defineModel<string>({ default: "" });

defineProps<{
  swatches: ReadonlyArray<SwatchOption>;
  label?: string;
}>();
</script>

<template>
  <div class="ui-swatch-picker" role="group" :aria-label="label || '色板选择'">
    <button
      v-for="item in swatches"
      :key="item.id"
      type="button"
      class="ui-swatch-btn"
      :style="{ backgroundColor: item.hex }"
      :aria-label="item.label"
      :aria-pressed="selected === item.id"
      @click="selected = item.id"
    />
  </div>
</template>
