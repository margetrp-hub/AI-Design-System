<script setup lang="ts">
import { computed, ref } from "vue";

const props = withDefaults(
  defineProps<{
    actionLabel?: string;
    /** Reveal width in px; swiping well past it fires the action directly. */
    threshold?: number;
    disabled?: boolean;
  }>(),
  { actionLabel: "删除", threshold: 72, disabled: false },
);

const emit = defineEmits<{
  action: [];
}>();

const offset = ref(0);
const dragging = ref(false);
const open = computed(() => offset.value > 0);

let startX = 0;
let startY = 0;
let startOffset = 0;
let pointerId: number | null = null;
let horizontal: boolean | null = null;

function clampOffset(value: number) {
  // Allow overswipe past the reveal width with resistance.
  if (value <= props.threshold) return Math.max(0, value);
  return props.threshold + (value - props.threshold) * 0.4;
}

function close() {
  offset.value = 0;
}

function fire() {
  if (props.disabled) return;
  close();
  emit("action");
}

function onPointerDown(event: PointerEvent) {
  if (props.disabled || pointerId !== null) return;
  // Presses on the action button itself are clicks, not drags.
  if ((event.target as HTMLElement).closest(".ui-swipe-action-btn")) return;
  pointerId = event.pointerId;
  startX = event.clientX;
  startY = event.clientY;
  startOffset = offset.value;
  horizontal = null;
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerId !== pointerId) return;
  const dx = event.clientX - startX;
  const dy = event.clientY - startY;
  if (horizontal === null) {
    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
    horizontal = Math.abs(dx) > Math.abs(dy);
    if (!horizontal) {
      pointerId = null;
      return;
    }
    dragging.value = true;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  }
  offset.value = clampOffset(startOffset - dx);
}

function endPointer(event: PointerEvent) {
  if (event.pointerId !== pointerId) return;
  pointerId = null;
  if (!dragging.value) return;
  dragging.value = false;
  if (offset.value >= props.threshold * 1.5) {
    fire();
  } else {
    offset.value = offset.value >= props.threshold * 0.5 ? props.threshold : 0;
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && open.value) {
    event.preventDefault();
    close();
  }
}
</script>

<template>
  <div
    class="ui-swipe-action"
    :data-open="open || undefined"
    :data-dragging="dragging || undefined"
    :data-disabled="disabled || undefined"
    :style="{ '--ui-swipe-offset': `${offset}px` }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="endPointer"
    @pointercancel="endPointer"
    @keydown="onKeydown"
  >
    <button
      type="button"
      class="ui-swipe-action-btn"
      :disabled="disabled"
      :style="{ width: `${threshold}px` }"
      @click="fire"
      @focus="offset = threshold"
    >
      {{ actionLabel }}
    </button>
    <div
      class="ui-swipe-action-content"
      :style="{ transform: `translateX(${-offset}px)` }"
    >
      <slot />
    </div>
  </div>
</template>
