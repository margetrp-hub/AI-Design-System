<script setup lang="ts">
import { computed, onUnmounted, ref, useAttrs } from "vue";
import UiSuccessCheck from "../motion/UiSuccessCheck.vue";

defineOptions({ inheritAttrs: false });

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
    success?: boolean;
    disabled?: boolean;
    block?: boolean;
    holdDuration?: number;
    type?: "button" | "submit" | "reset";
  }>(),
  { variant: "secondary", size: "md", holdDuration: 0, type: "button" },
);

const emit = defineEmits<{ holdConfirm: [] }>();
const attrs = useAttrs();
const forwardedAttrs = computed(() => {
  const { onClick: _onClick, ...rest } = attrs;
  return rest;
});
const successCheckSize = computed(() =>
  props.size === "sm" || props.size === "icon-sm"
    ? 14
    : props.size === "lg" || props.size === "icon-lg"
      ? 18
      : 16,
);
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
  if (props.loading && (event.key === " " || event.key === "Enter")) {
    event.preventDefault();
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

function onClick(event: MouseEvent) {
  if (props.disabled || props.loading) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  const raw = attrs.onClick;
  if (Array.isArray(raw)) {
    for (const fn of raw) {
      if (typeof fn === "function") fn(event);
    }
  } else if (typeof raw === "function") {
    raw(event);
  }
}

onUnmounted(cancelHold);
</script>
<template>
  <button
    v-bind="forwardedAttrs"
    ref="btnEl"
    class="ui-button"
    :data-variant="variant"
    :data-size="size"
    :data-block="block || undefined"
    :data-loading="loading ? 'true' : undefined"
    :data-success="!loading && success ? 'true' : undefined"
    :aria-live="!loading && success ? 'polite' : undefined"
    :data-hold="holdDuration && holdDuration > 0 ? 'true' : undefined"
    :style="
      holdDuration && holdDuration > 0
        ? { '--ui-hold-progress': '0' }
        : undefined
    "
    :type="type"
    :disabled="disabled || undefined"
    :aria-disabled="disabled || loading || undefined"
    :aria-busy="loading || undefined"
    @click="onClick"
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
    <span v-if="loading" class="ui-spinner" aria-hidden="true" /><span
      v-else-if="success"
      class="ui-button-success-check"
      aria-hidden="true"
      ><UiSuccessCheck :size="successCheckSize" label="" /></span
    ><slot />
  </button>
</template>
