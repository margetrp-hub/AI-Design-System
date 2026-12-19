<script setup lang="ts">
import { onUnmounted, ref } from "vue";
import { computeMagneticOffset } from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    strength?: number;
    radius?: number;
    tilt?: boolean;
    disabled?: boolean;
  }>(),
  {
    strength: 12,
    radius: 140,
    tilt: false,
    disabled: false,
  },
);

const hostRef = ref<HTMLElement | null>(null);
const tx = ref(0);
const ty = ref(0);
const rx = ref(0);
const ry = ref(0);
const active = ref(false);

let cachedRect: DOMRect | null = null;
let rafId = 0;
let lastClientX = 0;
let lastClientY = 0;

function refreshRect() {
  if (hostRef.value) cachedRect = hostRef.value.getBoundingClientRect();
}

function flushMove() {
  rafId = 0;
  const el = hostRef.value;
  if (!el || props.disabled) return;
  const rect = cachedRect ?? (cachedRect = el.getBoundingClientRect());
  const offset = computeMagneticOffset(lastClientX, lastClientY, rect, {
    strength: props.strength,
    radius: props.radius,
  });
  tx.value = offset.x;
  ty.value = offset.y;
  rx.value = props.tilt ? offset.rx : 0;
  ry.value = props.tilt ? offset.ry : 0;
  active.value = offset.active;
}

function onPointerMove(event: PointerEvent) {
  if (props.disabled || event.pointerType === "touch") return;
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  lastClientX = event.clientX;
  lastClientY = event.clientY;
  if (!rafId) rafId = requestAnimationFrame(flushMove);
}

function reset() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  cachedRect = null;
  tx.value = 0;
  ty.value = 0;
  rx.value = 0;
  ry.value = 0;
  active.value = false;
}

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId);
});
</script>

<template>
  <div
    ref="hostRef"
    class="ui-magnetic-field"
    :data-active="active ? 'true' : 'false'"
    :data-disabled="disabled ? 'true' : undefined"
    :style="{
      '--ui-mag-x': `${tx}px`,
      '--ui-mag-y': `${ty}px`,
      '--ui-mag-rx': `${rx}deg`,
      '--ui-mag-ry': `${ry}deg`,
    }"
    @pointerenter="refreshRect"
    @pointermove="onPointerMove"
    @pointerleave="reset"
    @pointercancel="reset"
  >
    <div class="ui-magnetic-field-inner">
      <slot />
    </div>
  </div>
</template>
