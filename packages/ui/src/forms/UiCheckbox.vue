<script setup lang="ts">
import { useId } from "vue";
import { CheckboxRoot, CheckboxIndicator } from "reka-ui";
defineOptions({ inheritAttrs: false });
const model = defineModel<boolean | "indeterminate">({ default: false });
defineProps<{
  label: string;
  hideLabel?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string;
  required?: boolean;
}>();
const id = useId();
</script>
<template>
  <div class="ui-check-field">
    <CheckboxRoot
      v-bind="$attrs"
      :id="id"
      v-model="model"
      class="ui-checkbox"
      :disabled="disabled"
      :name="name"
      :value="value"
      :required="required"
      ><CheckboxIndicator aria-hidden="true"
        ><svg
          viewBox="0 0 12 12"
          width="13"
          height="13"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path v-if="model === 'indeterminate'" d="M2.5 6h7" />
          <path v-else d="M2.2 6.2 4.8 8.8 9.8 3.2" /></svg
      ></CheckboxIndicator></CheckboxRoot
    ><label :for="id" :class="{ 'ui-sr-only': hideLabel }">{{ label }}</label>
  </div>
</template>
