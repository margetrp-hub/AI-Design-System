<script setup lang="ts">
import { computed, ref, useId } from "vue";

const value = defineModel<number>({ default: 50 });

const props = withDefaults(
  defineProps<{
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    label?: string;
    disabled?: boolean;
  }>(),
  {
    min: 0,
    max: 100,
    step: 1,
    unit: "",
    label: "弹性滑块",
    disabled: false,
  },
);

const inputId = useId();
const dragging = ref(false);
const stretchX = ref(0);

const span = computed(() => Math.max(0.0001, props.max - props.min));
const clampedValue = computed(() =>
  Math.min(props.max, Math.max(props.min, Number.isFinite(value.value) ? value.value : props.min)),
);
const percent = computed(() => ((clampedValue.value - props.min) / span.value) * 100);
const displayValue = computed(() => `${clampedValue.value}${props.unit}`);

function onInput(event: Event) {
  const next = Number((event.target as HTMLInputElement).value);
  if (Number.isFinite(next)) value.value = next;
}

function onPointerDown() {
  if (!props.disabled) dragging.value = true;
}

function onPointerMove(event: PointerEvent) {
  if (!dragging.value || props.disabled) return;
  const el = event.currentTarget as HTMLInputElement | null;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0) return;
  let over = 0;
  if (event.clientX < rect.left) {
    over = -Math.min(10, (rect.left - event.clientX) * 0.25);
  } else if (event.clientX > rect.right) {
    over = Math.min(10, (event.clientX - rect.right) * 0.25);
  }
  stretchX.value = Math.round(over * 10) / 10;
}

function releaseDrag() {
  dragging.value = false;
  stretchX.value = 0;
}
</script>

<template>
  <div
    class="ui-elastic-slider"
    :data-dragging="dragging ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
    :style="{
      '--ui-elastic-x': `${stretchX}px`,
      '--ui-elastic-bulge': dragging ? '1.38' : '1',
    }"
  >
    <div class="ui-elastic-slider-head">
      <label :for="inputId" class="ui-elastic-slider-label">{{ label }}</label>
      <span class="ui-elastic-slider-value">{{ displayValue }}</span>
    </div>
    <div class="ui-elastic-slider-stage">
      <div class="ui-elastic-slider-track" aria-hidden="true">
        <div class="ui-elastic-slider-fill" :style="{ width: `${percent}%` }" />
      </div>
      <input
        :id="inputId"
        type="range"
        class="ui-elastic-slider-input"
        :min="min"
        :max="max"
        :step="step"
        :value="clampedValue"
        :disabled="disabled"
        :aria-valuetext="displayValue"
        @input="onInput"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="releaseDrag"
        @pointercancel="releaseDrag"
        @blur="releaseDrag"
      />
    </div>
  </div>
</template>
