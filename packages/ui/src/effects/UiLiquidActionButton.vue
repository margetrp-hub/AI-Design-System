<script setup lang="ts">
import { ref } from "vue";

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
const spotX = ref("50%");
const spotY = ref("50%");
const pressed = ref(false);

function onPointerMove(event: PointerEvent) {
  const el = event.currentTarget as HTMLElement | null;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  spotX.value = `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`;
  spotY.value = `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`;
}
</script>

<template>
  <button
    :type="type"
    class="ui-liquid-btn"
    :data-variant="variant"
    :data-size="size"
    :data-loading="loading ? 'true' : undefined"
    :data-pressed="pressed ? 'true' : undefined"
    :disabled="disabled || loading"
    :style="{ '--ui-spot-x': spotX, '--ui-spot-y': spotY }"
    @pointermove="onPointerMove"
    @pointerdown="pressed = true"
    @pointerup="pressed = false"
    @pointercancel="pressed = false"
    @pointerleave="pressed = false"
    @click="emit('click', $event)"
  >
    <span class="ui-liquid-btn-sheen" aria-hidden="true" />
    <span v-if="loading" class="ui-liquid-btn-spinner" aria-hidden="true" />
    <span class="ui-liquid-btn-content"><slot /></span>
  </button>
</template>
