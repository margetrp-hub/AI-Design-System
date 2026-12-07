<script setup lang="ts">
/**
 * @deprecated 推荐直接使用支持多端点的 `<UiSlider v-model="[start, end]" />`，本组件作为兼容薄壳保留。
 */
import { computed } from "vue";
import UiSlider from "../forms/UiSlider.vue";

const start = defineModel<number>("start", { default: 0 });
const end = defineModel<number>("end", { default: 100 });

const props = withDefaults(
  defineProps<{
    label: string;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
  }>(),
  {
    min: 0,
    max: 100,
    step: 1,
    unit: "",
  },
);

const rangeModel = computed<number[]>({
  get: () => [
    Math.min(start.value, end.value),
    Math.max(start.value, end.value),
  ],
  set: (next) => {
    if (!Array.isArray(next) || next.length < 2) return;
    const nextStart = Math.min(next[0], next[1]);
    const nextEnd = Math.max(next[0], next[1]);
    if (nextStart !== start.value) start.value = nextStart;
    if (nextEnd !== end.value) end.value = nextEnd;
  },
});
</script>

<template>
  <!-- @deprecated 推荐直接使用 <UiSlider /> -->
  <UiSlider
    v-model="rangeModel"
    :label="props.label"
    :min="props.min"
    :max="props.max"
    :step="props.step"
    :unit="props.unit"
  />
</template>
