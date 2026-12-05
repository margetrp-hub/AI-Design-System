<script setup lang="ts">
import { onUnmounted, ref } from "vue";

const props = withDefaults(
  defineProps<{
    variant?:
      | "primary"
      | "secondary"
      | "outline"
      | "ghost"
      | "danger"
      | "link";
    size?: "sm" | "md" | "lg" | "icon" | "icon-sm" | "icon-lg";
    loading?: boolean;
    disabled?: boolean;
    block?: boolean;
    holdDuration?: number;
    type?: "button" | "submit" | "reset";
  }>(),
  { variant: "secondary", size: "md", holdDuration: 0, type: "button" },
);

const emit = defineEmits<{ holdConfirm: [] }>();
const btnEl = ref<HTMLButtonElement>();
let rafId: number | null = null;
let startTime = 0;

function setHoldCss(ratio: number) {
  btnEl.value?.style.setProperty("--ui-hold-progress", String(ratio));
}

function cancelHold() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  setHoldCss(0);
}

function tickHold(now: number) {
  const duration = props.holdDuration ?? 0;
  if (duration <= 0) {
    cancelHold();
    return;
  }
  const elapsed = now - startTime;
  const ratio = Math.min(1, elapsed / duration);
  setHoldCss(ratio);
  if (ratio >= 1) {
    rafId = null;
    setHoldCss(0);
    emit("holdConfirm");
    return;
  }
  rafId = requestAnimationFrame(tickHold);
}

function startHold() {
  if (
    !props.holdDuration ||
    props.holdDuration <= 0 ||
    props.disabled ||
    props.loading
  )
    return;
  if (rafId !== null) return;
  startTime = performance.now();
  setHoldCss(0);
  rafId = requestAnimationFrame(tickHold);
}

function onPointerDown(event: PointerEvent) {
  if (event.button !== 0) return;
  startHold();
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape") {
    cancelHold();
    return;
  }
  if (
    props.holdDuration &&
    props.holdDuration > 0 &&
    (event.key === " " || event.key === "Enter")
  ) {
    event.preventDefault();
    if (!event.repeat) startHold();
  }
}

function onKeyUp(event: KeyboardEvent) {
  if (event.key === " " || event.key === "Enter") cancelHold();
}

onUnmounted(cancelHold);
</script>
<template>
  <button
    ref="btnEl"
    class="ui-button"
    :data-variant="variant"
    :data-size="size"
    :data-block="block || undefined"
    :data-hold="holdDuration && holdDuration > 0 ? 'true' : undefined"
    :style="
      holdDuration && holdDuration > 0
        ? { '--ui-hold-progress': '0' }
        : undefined
    "
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    @pointerdown="onPointerDown"
    @pointerup="cancelHold"
    @pointerleave="cancelHold"
    @pointercancel="cancelHold"
    @keydown="onKeyDown"
    @keyup="onKeyUp"
    @blur="cancelHold"
  >
    <span
      v-if="holdDuration && holdDuration > 0"
      class="ui-button-hold-bar"
      aria-hidden="true"
    />
    <span v-if="loading" class="ui-spinner" aria-hidden="true" /><slot />
  </button>
</template>
