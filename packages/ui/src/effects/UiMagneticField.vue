<script setup lang="ts">
import { ref } from "vue";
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

const tx = ref(0);
const ty = ref(0);
const rx = ref(0);
const ry = ref(0);
const active = ref(false);

function onPointerMove(event: PointerEvent) {
  if (props.disabled) return;
  if (event.pointerType === "touch") return;
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const el = event.currentTarget as HTMLElement | null;
  if (!el) return;
  const offset = computeMagneticOffset(
    event.clientX,
    event.clientY,
    el.getBoundingClientRect(),
    { strength: props.strength, radius: props.radius },
  );
  tx.value = offset.x;
  ty.value = offset.y;
  rx.value = props.tilt ? offset.rx : 0;
  ry.value = props.tilt ? offset.ry : 0;
  active.value = offset.active;
}

function reset() {
  tx.value = 0;
  ty.value = 0;
  rx.value = 0;
  ry.value = 0;
  active.value = false;
}
</script>

<template>
  <div
    class="ui-magnetic-field"
    :data-active="active ? 'true' : 'false'"
    :data-disabled="disabled ? 'true' : undefined"
    :style="{
      '--ui-mag-x': `${tx}px`,
      '--ui-mag-y': `${ty}px`,
      '--ui-mag-rx': `${rx}deg`,
      '--ui-mag-ry': `${ry}deg`,
    }"
    @pointermove="onPointerMove"
    @pointerleave="reset"
    @pointercancel="reset"
  >
    <div class="ui-magnetic-field-inner">
      <slot />
    </div>
  </div>
</template>
