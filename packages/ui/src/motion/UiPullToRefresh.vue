<script setup lang="ts">
import { computed, ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    /** Pull distance in px that triggers a refresh on release. */
    threshold?: number;
    disabled?: boolean;
    /** Controlled refreshing state; while true the indicator stays pinned. */
    refreshing?: boolean;
  }>(),
  { threshold: 64, disabled: false, refreshing: false },
);

const emit = defineEmits<{
  refresh: [];
}>();

const rootEl = ref<HTMLElement>();
const distance = ref(0);
const dragging = ref(false);
let startY = 0;
let pointerId: number | null = null;

const state = computed(() => {
  if (props.refreshing) return "refreshing";
  if (distance.value >= props.threshold) return "ready";
  if (distance.value > 0) return "pulling";
  return "idle";
});

const statusText = computed(() => {
  switch (state.value) {
    case "refreshing":
      return "正在刷新";
    case "ready":
      return "松开刷新";
    case "pulling":
      return "下拉刷新";
    default:
      return "";
  }
});

watch(
  () => props.refreshing,
  (refreshing) => {
    distance.value = refreshing ? props.threshold : 0;
  },
);

function onPointerDown(event: PointerEvent) {
  if (props.disabled || props.refreshing || pointerId !== null) return;
  if ((rootEl.value?.scrollTop ?? 0) > 0) return;
  pointerId = event.pointerId;
  startY = event.clientY;
  dragging.value = false;
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerId !== pointerId) return;
  const dy = event.clientY - startY;
  if (dy <= 0) {
    distance.value = 0;
    return;
  }
  // Only take over once the gesture is clearly a downward pull from the top,
  // so normal scrolling and clicks inside the content keep working.
  if (!dragging.value && dy < 6) return;
  if ((rootEl.value?.scrollTop ?? 0) > 0) return;
  dragging.value = true;
  // Resistance past the threshold so the pull feels elastic.
  const raw = dy * 0.55;
  distance.value =
    raw <= props.threshold
      ? raw
      : props.threshold + (raw - props.threshold) * 0.35;
}

function endPointer(event: PointerEvent) {
  if (event.pointerId !== pointerId) return;
  pointerId = null;
  if (!dragging.value) return;
  dragging.value = false;
  if (distance.value >= props.threshold && !props.disabled) {
    distance.value = props.threshold;
    emit("refresh");
    // If the parent does not flip `refreshing`, settle back shortly after.
    window.setTimeout(() => {
      if (!props.refreshing && pointerId === null) distance.value = 0;
    }, 600);
  } else {
    distance.value = 0;
  }
}
</script>

<template>
  <div
    ref="rootEl"
    class="ui-pull-to-refresh"
    :data-state="state"
    :data-disabled="disabled || undefined"
    :style="{ '--ui-pull-distance': `${distance}px` }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="endPointer"
    @pointercancel="endPointer"
  >
    <div class="ui-pull-indicator" aria-hidden="true">
      <slot name="indicator" :state="state" :distance="distance">
        <span class="ui-pull-indicator-icon">{{
          state === "refreshing" ? "◌" : "↓"
        }}</span>
      </slot>
    </div>
    <div class="ui-pull-content">
      <slot />
    </div>
    <span class="ui-visually-hidden" role="status" aria-live="polite">
      {{ statusText }}
    </span>
  </div>
</template>
