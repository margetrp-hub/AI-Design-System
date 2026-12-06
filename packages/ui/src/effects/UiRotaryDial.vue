<script setup lang="ts">
import { computed, ref } from "vue";
import {
  DIAL_ARC_CIRCUMFERENCE,
  DIAL_ARC_TOTAL,
  DIAL_TICKS,
  clampDialValue,
  formatDialReadout,
  pointerDeltaToDialValue,
  valueToDialAngle,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    modelValue?: number;
    defaultValue?: number;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    label?: string;
  }>(),
  {
    modelValue: undefined,
    defaultValue: 50,
    min: 0,
    max: 100,
    step: 1,
    unit: "",
    label: "精密阻尼旋钮",
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: number];
  change: [value: number];
}>();

const knobRef = ref<HTMLElement>();
const dragging = ref(false);
const innerValue = ref(
  clampDialValue(props.defaultValue, props.min, props.max, props.step),
);

const currentValue = computed(() =>
  clampDialValue(
    props.modelValue !== undefined ? props.modelValue : innerValue.value,
    props.min,
    props.max,
    props.step,
  ),
);

const angle = computed(() =>
  valueToDialAngle(currentValue.value, props.min, props.max),
);

const ratio = computed(() => (angle.value + 135) / 270);
const activeArc = computed(() => DIAL_ARC_TOTAL * ratio.value);

function commitValue(nextRaw: number) {
  const next = clampDialValue(nextRaw, props.min, props.max, props.step);
  if (next === currentValue.value) return;
  if (props.modelValue === undefined) {
    innerValue.value = next;
  }
  emit("update:modelValue", next);
  emit("change", next);
}

function updateFromPointer(event: PointerEvent) {
  const el = knobRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const next = pointerDeltaToDialValue(
    event.clientX - (rect.left + rect.width * 0.5),
    event.clientY - (rect.top + rect.height * 0.5),
    angle.value,
    props.min,
    props.max,
    props.step,
  );
  if (next !== null) commitValue(next);
}

function onPointerDown(event: PointerEvent) {
  dragging.value = true;
  knobRef.value?.focus();
  knobRef.value?.setPointerCapture?.(event.pointerId);
  updateFromPointer(event);
}

function onPointerMove(event: PointerEvent) {
  if (!dragging.value) return;
  updateFromPointer(event);
}

function onPointerUp(event: PointerEvent) {
  if (!dragging.value) return;
  dragging.value = false;
  knobRef.value?.releasePointerCapture?.(event.pointerId);
}

function onKeyDown(event: KeyboardEvent) {
  const step = props.step > 0 ? props.step : 1;
  let next: number | null = null;
  if (event.key === "ArrowUp" || event.key === "ArrowRight") {
    next = currentValue.value + step;
  } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
    next = currentValue.value - step;
  } else if (event.key === "PageUp") {
    next = currentValue.value + step * 10;
  } else if (event.key === "PageDown") {
    next = currentValue.value - step * 10;
  } else if (event.key === "Home") {
    next = props.min;
  } else if (event.key === "End") {
    next = props.max;
  }
  if (next !== null) {
    event.preventDefault();
    commitValue(next);
  }
}

const displayValue = computed(() =>
  formatDialReadout(currentValue.value, props.step, props.unit),
);
</script>

<template>
  <div class="ui-rotary-dial" :data-dragging="dragging ? 'true' : 'false'">
    <div
      ref="knobRef"
      class="ui-rotary-dial-knob"
      role="slider"
      tabindex="0"
      :aria-label="label"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="currentValue"
      :aria-valuetext="displayValue"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @keydown="onKeyDown"
    >
      <svg
        class="ui-rotary-dial-svg"
        viewBox="0 0 132 132"
        aria-hidden="true"
      >
        <g class="ui-rotary-dial-ticks">
          <line
            v-for="tick in DIAL_TICKS"
            :key="tick.idx"
            :x1="tick.x1"
            :y1="tick.y1"
            :x2="tick.x2"
            :y2="tick.y2"
            :stroke="tick.deg <= angle + 0.5 ? 'var(--ui-accent)' : 'var(--ui-border)'"
            :stroke-width="tick.major ? 1.8 : 1.15"
            stroke-linecap="round"
          />
        </g>
        <circle
          cx="66"
          cy="66"
          r="43"
          fill="none"
          stroke="var(--ui-border)"
          stroke-width="3"
          stroke-linecap="round"
          :stroke-dasharray="`${DIAL_ARC_TOTAL} ${DIAL_ARC_CIRCUMFERENCE}`"
          transform="rotate(135 66 66)"
        />
        <circle
          cx="66"
          cy="66"
          r="43"
          fill="none"
          stroke="var(--ui-accent)"
          stroke-width="3"
          stroke-linecap="round"
          :stroke-dasharray="`${activeArc} ${DIAL_ARC_CIRCUMFERENCE}`"
          transform="rotate(135 66 66)"
        />
        <g
          class="ui-rotary-dial-rotor"
          :style="{ transform: `rotate(${angle}deg)` }"
        >
          <circle
            cx="66"
            cy="66"
            r="33"
            fill="var(--ui-soft)"
            stroke="var(--ui-input-border)"
            stroke-width="1.25"
          />
          <circle
            cx="66"
            cy="66"
            r="27"
            fill="var(--ui-raised, var(--ui-surface))"
            stroke="var(--ui-border)"
            stroke-width="1"
          />
          <line
            x1="66"
            y1="42"
            x2="66"
            y2="51"
            stroke="var(--ui-accent)"
            stroke-width="2.5"
            stroke-linecap="round"
          />
        </g>
      </svg>
    </div>
    <div class="ui-rotary-dial-meta">
      <span class="ui-rotary-dial-readout">{{ displayValue }}</span>
      <span v-if="label" class="ui-rotary-dial-label">{{ label }}</span>
    </div>
  </div>
</template>
