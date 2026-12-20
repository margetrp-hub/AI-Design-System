<script setup lang="ts">
import { onBeforeUnmount } from "vue";
import type { KineticFeel, KineticSurface } from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    surface?: KineticSurface;
    feel?: KineticFeel;
    interactive?: boolean;
    ariaLabel?: string;
  }>(),
  {
    surface: "porcelain",
    feel: "fluid",
    interactive: false,
  },
);

const emit = defineEmits<{
  click: [];
}>();

let cachedRect: DOMRect | null = null;
let targetEl: HTMLElement | null = null;
let rafId = 0;
let pendingX = 0;
let pendingY = 0;
let lastX = -999;
let lastY = -999;

function flushPointer() {
  rafId = 0;
  if (!targetEl || !cachedRect) return;
  const x = Math.round(pendingX - cachedRect.left);
  const y = Math.round(pendingY - cachedRect.top);
  if (Math.abs(x - lastX) + Math.abs(y - lastY) < 6) return;
  lastX = x;
  lastY = y;
  targetEl.style.setProperty("--ui-kx", `${x}px`);
  targetEl.style.setProperty("--ui-ky", `${y}px`);
}

function onPointerEnter(e: PointerEvent) {
  if (props.surface !== "porcelain" || e.pointerType === "touch") return;
  const el = e.currentTarget as HTMLElement | null;
  if (!el) return;
  targetEl = el;
  cachedRect = el.getBoundingClientRect();
  pendingX = e.clientX;
  pendingY = e.clientY;
  if (!rafId && typeof window !== "undefined") {
    rafId = window.requestAnimationFrame(flushPointer);
  }
}

function onPointerMove(e: PointerEvent) {
  if (props.surface !== "porcelain" || e.pointerType === "touch") return;
  const el = e.currentTarget as HTMLElement | null;
  if (!el) return;
  if (targetEl !== el || !cachedRect) {
    targetEl = el;
    cachedRect = el.getBoundingClientRect();
  }
  pendingX = e.clientX;
  pendingY = e.clientY;
  if (!rafId && typeof window !== "undefined") {
    rafId = window.requestAnimationFrame(flushPointer);
  }
}

function onPointerLeave() {
  cachedRect = null;
  targetEl = null;
  lastX = -999;
  lastY = -999;
  if (rafId && typeof window !== "undefined") {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

onBeforeUnmount(onPointerLeave);

function onKeyDown(e: KeyboardEvent) {
  if (!props.interactive) return;
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    emit("click");
  }
}
</script>

<template>
  <div
    class="ui-craft-card"
    :data-surface="surface"
    :data-feel="feel"
    :data-interactive="interactive ? 'true' : undefined"
    :role="interactive ? 'button' : undefined"
    :tabindex="interactive ? 0 : undefined"
    :aria-label="ariaLabel"
    @pointerenter="onPointerEnter"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
    @click="emit('click')"
    @keydown="onKeyDown"
  >
    <div class="ui-craft-card-inner">
      <slot />
    </div>
  </div>
</template>