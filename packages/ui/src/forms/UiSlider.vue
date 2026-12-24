<script setup lang="ts">
// 统一滑块基础控件：支持单值 [v] 与多端点区间 [start, end]，含精密刻度尺与实时悬浮气泡
import { computed } from "vue";
import { SliderRoot, SliderTrack, SliderRange, SliderThumb } from "reka-ui";

const model = defineModel<number[]>({ default: () => [50] });
const props = withDefaults(
  defineProps<{
    label: string;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    name?: string;
    unit?: string;
    showTicks?: boolean;
    tickCount?: number;
    alwaysShowValue?: boolean;
  }>(),
  { min: 0, max: 100, step: 1, unit: "", showTicks: undefined, tickCount: 21, alwaysShowValue: false },
);
const emit = defineEmits<{ commit: [value: number[]] }>();

const ticksVisible = computed(() =>
  props.showTicks !== undefined ? props.showTicks : model.value.length >= 2,
);

const ticks = computed(() => {
  const count = Math.max(5, Math.min(41, Math.floor(props.tickCount) || 21));
  const span = Math.max(1e-6, props.max - props.min);
  const lo = model.value.length >= 2 ? Math.min(...model.value) : props.min;
  const hi = model.value.length ? Math.max(...model.value) : props.min;
  const majorEvery = Math.max(1, Math.round((count - 1) / 4));
  return Array.from({ length: count }, (_, idx) => {
    const val = props.min + (span * idx) / (count - 1);
    return {
      idx,
      major: idx === 0 || idx === count - 1 || idx % majorEvery === 0,
      inRange: val >= lo - 1e-6 && val <= hi + 1e-6,
    };
  });
});
</script>
<template>
  <div class="ui-field">
    <div class="ui-progress-label">
      <span>{{ label }}</span>
      <output>{{ model.map((value) => value + unit).join(" – ") }}</output>
    </div>
    <div class="ui-slider-wrap">
      <SliderRoot
        :model-value="model"
        :min="min"
        :max="max"
        :step="step"
        :disabled="disabled"
        :name="name"
        class="ui-slider"
        :data-always-bubble="alwaysShowValue || undefined"
        @update:model-value="model = $event || []"
        @value-commit="emit('commit', $event)"
      >
        <SliderTrack class="ui-slider-track">
          <SliderRange class="ui-slider-range" />
        </SliderTrack>
        <SliderThumb
          v-for="(val, i) in model"
          :key="i"
          class="ui-slider-thumb"
          :aria-label="
            model.length > 2
              ? label + ' 第' + (i + 1) + '个值'
              : model.length > 1
                ? label + ' ' + (i === 0 ? '下限' : '上限')
                : label
          "
        >
          <span class="ui-slider-bubble" aria-hidden="true">{{ val }}{{ unit }}</span>
        </SliderThumb>
      </SliderRoot>
      <div v-if="ticksVisible" class="ui-slider-ticks" aria-hidden="true">
        <span
          v-for="tk in ticks"
          :key="tk.idx"
          class="ui-slider-tick"
          :data-major="tk.major || undefined"
          :data-in-range="tk.inRange || undefined"
        />
      </div>
      <div v-if="ticksVisible" class="ui-slider-scale-labels" aria-hidden="true">
        <span>{{ min }}{{ unit }}</span>
        <span>{{ Math.round((min + max) / 2) }}{{ unit }}</span>
        <span>{{ max }}{{ unit }}</span>
      </div>
    </div>
  </div>
</template>
