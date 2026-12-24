<script setup lang="ts">
// 数值步进器 Stepper（与流程步进 UiStepper 区分）：Reka NumberField 提供
// 长按连发、键盘上下/Home/End 与本地化格式；这里补数字滚动方向反馈。
import { ref, watch } from "vue";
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
    size?: "sm" | "md" | "lg";
  }>(),
  { step: 1, locale: "zh-CN", size: "md" },
);
const roll = ref<"up" | "down" | undefined>(undefined);
let rollTimer: ReturnType<typeof setTimeout> | undefined;
watch(model, (next, prev) => {
  if (next === undefined || prev === undefined || next === prev) return;
  roll.value = undefined;
  requestAnimationFrame(() => {
    roll.value = next > prev ? "up" : "down";
    clearTimeout(rollTimer);
    rollTimer = setTimeout(() => {
      roll.value = undefined;
    }, 420);
  });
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
      :data-size="size"
      :data-roll="roll"
      :data-invalid="field.invalid || undefined"
    >
      <NumberFieldDecrement class="ui-number-step" :aria-label="'减少' + label"
        >−</NumberFieldDecrement
      >
      <NumberFieldInput
        v-bind="$attrs"
        class="ui-number-value"
        inputmode="decimal"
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
      <NumberFieldIncrement class="ui-number-step" :aria-label="'增加' + label"
        >+</NumberFieldIncrement
      >
    </NumberFieldRoot>
  </UiField>
</template>
