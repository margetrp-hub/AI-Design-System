<script setup lang="ts">
import { computed, ref } from "vue";
import {
  clampDialValue,
  dialAngleToValue,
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
const ARC_CIRCUMFERENCE = 2 * Math.PI * 43;
const ARC_TOTAL = ARC_CIRCUMFERENCE * 0.75;
const activeArc = computed(() => ARC_TOTAL * ratio.value);

const TICKS = Array.from({ length: 29 }, (_, idx) => {
  const deg = -135 + (idx / 28) * 270;
  const rad = ((deg - 90) * Math.PI) / 180;
  const major = idx % 7 === 0;
  const rInner = major ? 49 : 52;
  const rOuter = 58;
  return {
    idx,
    deg,
    major,
    x1: Number((66 + Math.cos(rad) * rInner).toFixed(2)),
    y1: Number((66 + Math.sin(rad) * rInner).toFixed(2)),
    x2: Number((66 + Math.cos(rad) * rOuter).toFixed(2)),
    y2: Number((66 + Math.sin(rad) * rOuter).toFixed(2)),
  };
});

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
  const dx = event.clientX - (rect.left + rect.width * 0.5);
  const dy = event.clientY - (rect.top + rect.height * 0.5);
  if (Math.hypot(dx, dy) < 6) return;
  const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  if (Math.abs(deg) > 155) {
    commitValue(angle.value >= 0 ? props.max : props.min);
    return;
  }
  commitValue(dialAngleToValue(deg, props.min, props.max, props.step));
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

const stepDecimals = computed(() =>
  Math.min(4, (String(props.step).split(".")[1] || "").length),
);
const displayValue = computed(
  () => `${currentValue.value.toFixed(stepDecimals.value)}${props.unit}`,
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
            v-for="tick in TICKS"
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
          :stroke-dasharray="`${ARC_TOTAL} ${ARC_CIRCUMFERENCE}`"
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
          :stroke-dasharray="`${activeArc} ${ARC_CIRCUMFERENCE}`"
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
