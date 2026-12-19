<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import { useReducedMotion } from "../core/motion-preference";
const props = withDefaults(
  defineProps<{
    effect?: "tilt" | "magnetic" | "reveal";
    disabled?: boolean;
  }>(),
  { effect: "tilt" },
);
const reduced = useReducedMotion();
const root = ref<HTMLElement>();
const seen = ref(true);
let observer: IntersectionObserver | undefined;
let pointerRaf = 0;
let pendingPointerX = 0;
let pendingPointerY = 0;
let cachedRect: DOMRect | null = null;
function refreshRect() {
  if (root.value) cachedRect = root.value.getBoundingClientRect();
}
function applyPointerVars(x: number, y: number) {
  root.value?.style.setProperty("--ui-pointer-x", String(x));
  root.value?.style.setProperty("--ui-pointer-y", String(y));
}
function reset() {
  if (pointerRaf) {
    cancelAnimationFrame(pointerRaf);
    pointerRaf = 0;
  }
  cachedRect = null;
  applyPointerVars(0, 0);
}
function flushPointer() {
  pointerRaf = 0;
  const el = root.value;
  if (!el) return;
  const box = cachedRect ?? (cachedRect = el.getBoundingClientRect());
  if (box.width <= 0 || box.height <= 0) return;
  applyPointerVars(
    (pendingPointerX - box.left) / box.width - 0.5,
    (pendingPointerY - box.top) / box.height - 0.5,
  );
}
function move(event: PointerEvent) {
  if (
    reduced.value ||
    props.disabled ||
    event.pointerType !== "mouse" ||
    props.effect === "reveal"
  )
    return;
  pendingPointerX = event.clientX;
  pendingPointerY = event.clientY;
  if (!pointerRaf) pointerRaf = requestAnimationFrame(flushPointer);
}
function observe() {
  observer?.disconnect();
  reset();
  seen.value = true;
  if (
    !root.value ||
    props.effect !== "reveal" ||
    reduced.value ||
    props.disabled
  )
    return;
  seen.value = false;
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        seen.value = true;
        observer?.disconnect();
      }
    },
    { threshold: 0.08 },
  );
  observer.observe(root.value);
}
watch([reduced, () => props.effect, () => props.disabled], observe);
onMounted(() => {
  applyPointerVars(0, 0);
  observe();
  document.addEventListener("visibilitychange", reset);
});
onUnmounted(() => {
  if (pointerRaf) {
    cancelAnimationFrame(pointerRaf);
    pointerRaf = 0;
  }
  observer?.disconnect();
  document.removeEventListener("visibilitychange", reset);
});
</script>
<template>
  <div
    ref="root"
    class="ui-motion-surface"
    :data-effect="effect"
    :data-seen="seen"
    :data-reduced="reduced || disabled"
    @pointerenter="refreshRect"
    @pointermove="move"
    @pointerleave="reset"
    @pointercancel="reset"
    @focusin="seen = true"
  >
    <div class="ui-motion-surface-inner"><slot /></div>
  </div>
</template>
