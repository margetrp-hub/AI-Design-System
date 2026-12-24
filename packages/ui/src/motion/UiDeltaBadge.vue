<script setup lang="ts">
import { computed, ref, watch } from "vue";

export type DeltaDirection = "up" | "down" | "flat";
export type DeltaTone = "good" | "bad" | "neutral";

const props = withDefaults(
  defineProps<{
    /** Current value. When neither `previous` nor `delta` is given, treated as the delta itself. */
    value: number;
    /** Previous value; delta is computed as percent change from it. */
    previous?: number;
    /** Explicit delta; wins over the `previous`-derived one. */
    delta?: number;
    suffix?: string;
    precision?: number;
    /** Flip good/bad semantics (e.g. latency or cost going down is good). */
    invert?: boolean;
  }>(),
  { suffix: "%", precision: 1, invert: false },
);

const rawDelta = computed(() => {
  if (props.delta !== undefined) return props.delta;
  if (props.previous !== undefined) {
    if (props.previous === 0) return props.value === 0 ? 0 : props.value;
    return ((props.value - props.previous) / Math.abs(props.previous)) * 100;
  }
  return props.value;
});

const rounded = computed(() =>
  Number(rawDelta.value.toFixed(props.precision)),
);

const direction = computed<DeltaDirection>(() =>
  rounded.value > 0 ? "up" : rounded.value < 0 ? "down" : "flat",
);

const tone = computed<DeltaTone>(() => {
  if (direction.value === "flat") return "neutral";
  const good = direction.value === "up" ? !props.invert : props.invert;
  return good ? "good" : "bad";
});

const arrow = computed(() =>
  direction.value === "up" ? "↑" : direction.value === "down" ? "↓" : "→",
);

const formatted = computed(() => {
  const sign = rounded.value > 0 ? "+" : "";
  return `${sign}${rounded.value.toFixed(props.precision)}${props.suffix}`;
});

const ariaLabel = computed(() => {
  const word =
    direction.value === "up" ? "上升" : direction.value === "down" ? "下降" : "持平";
  return `较前期${word} ${formatted.value}`;
});

// Re-trigger the float-up animation whenever the displayed value changes.
const floatKey = ref(0);
const showFloat = ref(false);
watch(
  () => [props.value, props.delta, props.previous],
  () => {
    floatKey.value += 1;
    showFloat.value = true;
  },
);
</script>

<template>
  <span
    class="ui-delta-badge"
    :data-direction="direction"
    :data-tone="tone"
    role="status"
    :aria-label="ariaLabel"
  >
    <span aria-hidden="true" class="ui-delta-arrow">{{ arrow }}</span>
    <span aria-hidden="true">{{ formatted }}</span>
    <span
      v-if="showFloat"
      :key="floatKey"
      class="ui-delta-float"
      aria-hidden="true"
      @animationend="showFloat = false"
    >
      {{ formatted }}
    </span>
  </span>
</template>
