<script setup lang="ts">
import { useId } from "vue";

export interface PropertyField {
  key: string;
  label: string;
  value: string;
  type?: "text" | "number" | "select";
  options?: ReadonlyArray<{ value: string; label: string }>;
  readonly?: boolean;
}

const props = withDefaults(
  defineProps<{
    title?: string;
    fields: ReadonlyArray<PropertyField>;
    label?: string;
  }>(),
  {
    title: "属性检查面板",
    label: "属性面板",
  },
);

const emit = defineEmits<{ changeField: [payload: { key: string; value: string }] }>();
const uid = useId();
</script>

<template>
  <section class="ui-property-sheet" :aria-label="label || title">
    <header v-if="title">
      <strong style="font-size: var(--ui-font-caption)">{{ title }}</strong>
    </header>
    <div>
      <div v-for="field in props.fields" :key="field.key" class="ui-property-row">
        <label :for="`${uid}-${field.key}`" style="color: var(--ui-muted)">{{ field.label }}</label>
        <select
          v-if="field.type === 'select' && field.options?.length"
          :id="`${uid}-${field.key}`"
          class="ui-select"
          :value="field.value"
          :disabled="field.readonly"
          @change="emit('changeField', { key: field.key, value: ($event.target as HTMLSelectElement).value })"
        >
          <option v-for="opt in field.options" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
        <input
          v-else
          :id="`${uid}-${field.key}`"
          :type="field.type === 'number' ? 'number' : 'text'"
          class="ui-input"
          :value="field.value"
          :readonly="field.readonly"
          @input="emit('changeField', { key: field.key, value: ($event.target as HTMLInputElement).value })"
        />
      </div>
    </div>
  </section>
</template>
