<script setup lang="ts">
import { computed, useId } from "vue";

export interface DateRangePreset {
  id: string;
  label: string;
  start: string;
  end: string;
}

const startModel = defineModel<string>("start", { default: "" });
const endModel = defineModel<string>("end", { default: "" });

const props = withDefaults(
  defineProps<{
    label: string;
    min?: string;
    max?: string;
    presets?: ReadonlyArray<DateRangePreset>;
    error?: string;
    disabled?: boolean;
  }>(),
  {
    presets: () => [],
    disabled: false,
  },
);

const id = useId();

const resolvedError = computed(() => {
  if (props.error) return props.error;
  if (startModel.value && endModel.value && startModel.value > endModel.value) {
    return "开始日期不能晚于结束日期";
  }
  return "";
});

function applyPreset(preset: DateRangePreset) {
  if (props.disabled) return;
  startModel.value = preset.start;
  endModel.value = preset.end;
}
</script>

<template>
  <fieldset class="ui-date-range" :disabled="disabled || undefined">
    <legend class="ui-date-range-label">{{ label }}</legend>
    <div class="ui-date-range-inputs">
      <input
        :id="`${id}-start`"
        v-model="startModel"
        type="date"
        class="ui-input"
        :min="min"
        :max="max"
        :aria-label="`${label}开始日期`"
        :aria-invalid="Boolean(resolvedError)"
      />
      <span class="ui-date-range-sep" aria-hidden="true">至</span>
      <input
        :id="`${id}-end`"
        v-model="endModel"
        type="date"
        class="ui-input"
        :min="min"
        :max="max"
        :aria-label="`${label}结束日期`"
        :aria-invalid="Boolean(resolvedError)"
      />
    </div>
    <div v-if="presets.length" class="ui-date-range-presets">
      <button
        v-for="preset in presets"
        :key="preset.id"
        type="button"
        class="ui-date-range-preset"
        :data-active="
          startModel === preset.start && endModel === preset.end ? 'true' : undefined
        "
        @click="applyPreset(preset)"
      >
        {{ preset.label }}
      </button>
    </div>
    <p v-if="resolvedError" class="ui-date-range-error" role="alert">
      {{ resolvedError }}
    </p>
  </fieldset>
</template>
