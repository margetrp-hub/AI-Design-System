<script setup lang="ts">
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

function onPointerMove(e: PointerEvent) {
  if (props.surface !== "porcelain") return;
  const el = e.currentTarget as HTMLElement | null;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--ui-kx", `${e.clientX - rect.left}px`);
  el.style.setProperty("--ui-ky", `${e.clientY - rect.top}px`);
}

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
    @pointermove="onPointerMove"
    @click="emit('click')"
    @keydown="onKeyDown"
  >
    <div class="ui-craft-card-inner">
      <slot />
    </div>
  </div>
</template>
