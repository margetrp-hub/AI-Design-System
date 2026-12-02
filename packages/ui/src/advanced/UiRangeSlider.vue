<script setup lang="ts">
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

function updateStart(val: number) {
  start.value = Math.min(val, end.value);
}

function updateEnd(val: number) {
  end.value = Math.max(val, start.value);
}
</script>

<template>
  <section class="ui-range-slider" :aria-label="label">
    <div class="ui-endpoint-head">
      <strong style="font-size: var(--ui-font-caption)">{{ label }}</strong>
      <span style="font-family: var(--ui-font-mono); font-size: 12px">
        {{ start }}{{ unit }} ~ {{ end }}{{ unit }}
      </span>
    </div>
    <div class="ui-range-inputs">
      <input
        type="range"
        :min="props.min"
        :max="props.max"
        :step="props.step"
        :value="start"
        :aria-label="`${label} 最小值`"
        @input="updateStart(Number(($event.target as HTMLInputElement).value))"
      />
      <input
        type="range"
        :min="props.min"
        :max="props.max"
        :step="props.step"
        :value="end"
        :aria-label="`${label} 最大值`"
        @input="updateEnd(Number(($event.target as HTMLInputElement).value))"
      />
    </div>
  </section>
</template>
