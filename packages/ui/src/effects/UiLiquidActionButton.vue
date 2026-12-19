<script setup lang="ts">
import { onUnmounted, ref } from "vue";

withDefaults(
  defineProps<{
    variant?: "primary" | "glass" | "ghost";
    size?: "sm" | "md" | "lg";
    loading?: boolean;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
  }>(),
  {
    variant: "primary",
    size: "md",
    loading: false,
    disabled: false,
    type: "button",
  },
);

const emit = defineEmits<{ click: [event: MouseEvent] }>();
const btnRef = ref<HTMLButtonElement | null>(null);
const spotX = ref("50%");
const spotY = ref("50%");
const pressed = ref(false);

let cachedRect: DOMRect | null = null;
let rafId = 0;
let lastClientX = 0;
let lastClientY = 0;

function refreshRect() {
  if (btnRef.value) cachedRect = btnRef.value.getBoundingClientRect();
}

function flushSpot() {
  rafId = 0;
  const el = btnRef.value;
  if (!el) return;
  const rect = cachedRect ?? (cachedRect = el.getBoundingClientRect());
  if (rect.width <= 0 || rect.height <= 0) return;
  spotX.value = `${(((lastClientX - rect.left) / rect.width) * 100).toFixed(1)}%`;
  spotY.value = `${(((lastClientY - rect.top) / rect.height) * 100).toFixed(1)}%`;
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerType === "touch") return;
  lastClientX = event.clientX;
  lastClientY = event.clientY;
  if (!rafId) rafId = requestAnimationFrame(flushSpot);
}

function onPointerLeave() {
  pressed.value = false;
  cachedRect = null;
}

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId);
});
</script>

<template>
  <button
    ref="btnRef"
    :type="type"
    class="ui-liquid-btn"
    :data-variant="variant"
    :data-size="size"
    :data-loading="loading ? 'true' : undefined"
    :data-pressed="pressed ? 'true' : undefined"
    :disabled="disabled || loading"
    :style="{ '--ui-spot-x': spotX, '--ui-spot-y': spotY }"
    @pointerenter="refreshRect"
    @pointermove="onPointerMove"
    @pointerdown="pressed = true"
    @pointerup="pressed = false"
    @pointercancel="pressed = false"
    @pointerleave="onPointerLeave"
    @click="emit('click', $event)"
  >
    <span class="ui-liquid-btn-sheen" aria-hidden="true" />
    <span v-if="loading" class="ui-liquid-btn-spinner" aria-hidden="true" />
    <span class="ui-liquid-btn-content"><slot /></span>
  </button>
</template>
