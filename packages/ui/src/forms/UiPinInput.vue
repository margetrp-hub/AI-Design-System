<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId, watch } from "vue";
import { PinInputRoot, PinInputInput } from "reka-ui";

const model = defineModel<string[]>({ default: () => [] });
const props = withDefaults(
  defineProps<{
    label: string;
    length?: number;
    disabled?: boolean;
    mask?: boolean;
    name?: string;
    error?: string;
    separator?: boolean;
  }>(),
  { length: 6, separator: true },
);
const emit = defineEmits<{ complete: [value: string] }>();
const id = useId();
const focusedIndex = ref<number | null>(null);
const shaking = ref(false);
let shakeTimer: ReturnType<typeof setTimeout> | undefined;

const count = computed(() =>
  Math.max(1, Math.min(12, Math.floor(props.length) || 6)),
);

const splitAfter = computed(() => {
  if (!props.separator) return -1;
  if (count.value === 6) return 3;
  if (count.value === 8) return 4;
  return -1;
});

const digits = computed({
  get: () =>
    model.value.map((value) => (value === "" ? undefined : Number(value))),
  set: (value: (number | undefined)[]) => {
    model.value = value.map((digit) =>
      digit === undefined ? "" : String(digit),
    );
  },
});

const isComplete = computed(
  () =>
    !props.error &&
    model.value.length >= count.value &&
    model.value.slice(0, count.value).every((v) => v !== undefined && v !== ""),
);

watch(
  () => props.error,
  (next, prev) => {
    if (!next || next === prev) return;
    shaking.value = false;
    clearTimeout(shakeTimer);
    requestAnimationFrame(() => {
      shaking.value = true;
      shakeTimer = setTimeout(() => {
        shaking.value = false;
      }, 450);
    });
  },
);

onBeforeUnmount(() => {
  clearTimeout(shakeTimer);
});
</script>
<template>
  <div class="ui-field">
    <label :for="id + '-pin-0'">{{ label }}</label>
    <PinInputRoot
      v-model="digits"
      type="number"
      otp
      :mask="mask"
      :disabled="disabled"
      :name="name"
      class="ui-pin-input"
      :class="{ 'ui-shake': shaking }"
      :data-complete="isComplete || undefined"
      :data-invalid="!!error || undefined"
      @complete="emit('complete', $event.join(''))"
    >
      <template v-for="i in count" :key="i">
        <span
          class="ui-pin-slot"
          :data-filled="(model[i - 1] !== undefined && model[i - 1] !== '') || undefined"
          :data-active="focusedIndex === i - 1 || undefined"
        >
          <PinInputInput
            :id="id + '-pin-' + (i - 1)"
            :index="i - 1"
            class="ui-input ui-pin-digit"
            :style="{ '--pin-i': i - 1 }"
            :data-filled="(model[i - 1] !== undefined && model[i - 1] !== '') || undefined"
            :aria-label="label + '，第' + i + '位'"
            :aria-invalid="!!error"
            :aria-describedby="error ? id + '-error' : undefined"
            @focus="focusedIndex = i - 1"
            @blur="focusedIndex = focusedIndex === i - 1 ? null : focusedIndex"
          />
        </span>
        <span v-if="i === splitAfter" class="ui-pin-sep" aria-hidden="true" />
      </template>
    </PinInputRoot>
    <small v-if="error" :id="id + '-error'" class="ui-error ui-error-enter">{{
      error
    }}</small>
  </div>
</template>
