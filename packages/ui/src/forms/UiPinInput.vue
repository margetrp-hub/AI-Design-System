<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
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
    hint?: string;
    size?: "sm" | "md" | "lg";
    /** 在第 N 位后插入分隔符，如 6 位码 separator-after=3。 */
    separatorAfter?: number;
  }>(),
  { length: 6, size: "md" },
);
const emit = defineEmits<{ complete: [value: string] }>();
const id = useId();
const count = computed(() =>
  Math.max(1, Math.min(12, Math.floor(props.length) || 6)),
);
const digits = computed({
  get: () =>
    model.value.map((value) => (value === "" ? undefined : Number(value))),
  set: (value: (number | undefined)[]) => {
    model.value = value.map((digit) =>
      digit === undefined ? "" : String(digit),
    );
  },
});
const shaking = ref(false);
watch(
  () => props.error,
  (error, prev) => {
    if (!error || error === prev) return;
    shaking.value = false;
    requestAnimationFrame(() => {
      shaking.value = true;
    });
  },
);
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
      :data-size="size"
      :data-invalid="error ? 'true' : undefined"
      @complete="emit('complete', $event.join(''))"
      @animationend="shaking = false"
    >
      <template v-for="i in count" :key="i">
        <PinInputInput
          :id="id + '-pin-' + (i - 1)"
          :index="i - 1"
          class="ui-input ui-pin-digit"
          :data-filled="model[i - 1] ? 'true' : undefined"
          inputmode="numeric"
          :autocomplete="i === 1 ? 'one-time-code' : 'off'"
          :aria-label="label + '，第' + i + '位'"
          :aria-invalid="!!error"
          :aria-describedby="
            error ? id + '-error' : hint ? id + '-hint' : undefined
          "
        />
        <span
          v-if="separatorAfter === i && i < count"
          class="ui-pin-separator"
          aria-hidden="true"
        />
      </template>
    </PinInputRoot>
    <small v-if="error" :id="id + '-error'" class="ui-error" role="alert">{{
      error
    }}</small>
    <small v-else-if="hint" :id="id + '-hint'">{{ hint }}</small>
  </div>
</template>
