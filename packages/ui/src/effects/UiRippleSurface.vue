<script setup lang="ts">
import { ref } from "vue";

const props = withDefaults(
  defineProps<{
    disabled?: boolean;
    bouncy?: boolean;
    as?: "div" | "button";
  }>(),
  {
    disabled: false,
    bouncy: false,
    as: "div",
  },
);

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

const ripples = ref<RippleItem[]>([]);
let seq = 0;

function onPointerDown(event: PointerEvent) {
  if (props.disabled) return;
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const el = event.currentTarget as HTMLElement | null;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 1.4;
  const id = ++seq;
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  ripples.value = [...ripples.value.slice(-2), { id, x, y, size }];
  setTimeout(() => {
    ripples.value = ripples.value.filter((item) => item.id !== id);
  }, 560);
}
</script>

<template>
  <component
    :is="as"
    :type="as === 'button' ? 'button' : undefined"
    class="ui-ripple-surface"
    :data-bouncy="bouncy ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
    :disabled="as === 'button' ? disabled : undefined"
    @pointerdown="onPointerDown"
  >
    <span class="ui-ripple-layer" aria-hidden="true">
      <span
        v-for="item in ripples"
        :key="item.id"
        class="ui-ripple-ring"
        :style="{
          left: `${item.x}px`,
          top: `${item.y}px`,
          width: `${item.size}px`,
          height: `${item.size}px`,
        }"
      />
    </span>
    <span class="ui-ripple-content"><slot /></span>
  </component>
</template>
