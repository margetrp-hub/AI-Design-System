<script setup lang="ts">
import { computed, onUnmounted, ref, useId } from "vue";
import { computeElasticStretch } from "@ai-design-system/effects";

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
let dragRect: DOMRect | null = null;
let rafId = 0;
let lastClientX = 0;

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

function onPointerDown(event: PointerEvent) {
  if (props.disabled) return;
  dragging.value = true;
  dragRect = (event.currentTarget as HTMLInputElement | null)?.getBoundingClientRect() ?? null;
}

function flushStretch() {
  rafId = 0;
  if (!dragging.value || props.disabled || !dragRect || dragRect.width <= 0) return;
  stretchX.value = computeElasticStretch(lastClientX, dragRect.left, dragRect.right);
}

function onPointerMove(event: PointerEvent) {
  if (!dragging.value || props.disabled) return;
  if (!dragRect) {
    dragRect = (event.currentTarget as HTMLInputElement | null)?.getBoundingClientRect() ?? null;
  }
  lastClientX = event.clientX;
  if (!rafId) rafId = requestAnimationFrame(flushStretch);
}

function releaseDrag() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  dragRect = null;
  dragging.value = false;
  stretchX.value = 0;
}

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId);
});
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
