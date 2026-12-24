<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import {
  NumberFieldRoot,
  NumberFieldInput,
  NumberFieldIncrement,
  NumberFieldDecrement,
} from "reka-ui";
import UiField from "./UiField.vue";

defineOptions({ inheritAttrs: false });
const model = defineModel<number | undefined>();
withDefaults(
  defineProps<{
    label: string;
    hint?: string;
    error?: string;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    locale?: string;
    formatOptions?: Intl.NumberFormatOptions;
    name?: string;
    disabled?: boolean;
    readonly?: boolean;
    required?: boolean;
  }>(),
  { step: 1, locale: "zh-CN" },
);

const stepDir = ref<"" | "up" | "down">("");
let stepTimer: ReturnType<typeof setTimeout> | undefined;

watch(model, (next, prev) => {
  if (typeof next !== "number" || typeof prev !== "number" || next === prev) return;
  stepDir.value = "";
  clearTimeout(stepTimer);
  requestAnimationFrame(() => {
    stepDir.value = next > prev ? "up" : "down";
    stepTimer = setTimeout(() => {
      stepDir.value = "";
    }, 240);
  });
});

onBeforeUnmount(() => {
  clearTimeout(stepTimer);
});
</script>
<template>
  <UiField
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
    v-slot="field"
  >
    <NumberFieldRoot
      v-model="model"
      :id="field.id"
      :min="min"
      :max="max"
      :step="step"
      :locale="locale"
      :format-options="formatOptions"
      :name="name"
      :disabled="disabled"
      :readonly="readonly"
      :disable-wheel-change="true"
      class="ui-number-input"
      :data-invalid="field.invalid || undefined"
      :data-step-dir="stepDir || undefined"
    >
      <NumberFieldDecrement class="ui-number-step" :aria-label="'减少' + label">
        <svg viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">
          <path d="M3 7h8" />
        </svg>
      </NumberFieldDecrement>
      <NumberFieldInput
        v-bind="$attrs"
        class="ui-number-value"
        :required="required"
        :aria-invalid="field.invalid"
        :aria-describedby="
          [field.describedby, unit ? field.id + '-unit' : undefined]
            .filter(Boolean)
            .join(' ') || undefined
        "
        :aria-required="required"
      />
      <span v-if="unit" :id="field.id + '-unit'" class="ui-number-unit">{{
        unit
      }}</span>
      <NumberFieldIncrement class="ui-number-step" :aria-label="'增加' + label">
        <svg viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">
          <path d="M7 3v8M3 7h8" />
        </svg>
      </NumberFieldIncrement>
    </NumberFieldRoot>
  </UiField>
</template>
