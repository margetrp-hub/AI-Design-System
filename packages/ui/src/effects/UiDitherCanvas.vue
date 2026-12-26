<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useSlots, watch } from "vue";
import {
  DITHER_DEFAULT_COLOR,
  mountDitherCanvas,
  type DitherCanvasHandle,
  type DitherMode,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    mode?: DitherMode;
    color?: string;
    intensity?: number;
    paused?: boolean;
    label?: string;
  }>(),
  {
    mode: "bayer",
    color: DITHER_DEFAULT_COLOR,
    intensity: 1,
    paused: false,
    label: "有序抖动与半色调光影画布",
  },
);

const slots = useSlots();
const root = ref<HTMLElement>();
const stage = ref<HTMLElement>();
let handle: DitherCanvasHandle | undefined;

onMounted(() => {
  handle = mountDitherCanvas(stage.value!, {
    mode: props.mode,
    color: props.color,
    intensity: props.intensity,
    paused: props.paused,
    pointerTarget: root.value,
  });
});

watch(
  () => ({
    mode: props.mode,
    color: props.color,
    intensity: props.intensity,
    paused: props.paused,
  }),
  (next) => handle?.update(next),
);

onBeforeUnmount(() => handle?.destroy());
</script>

<template>
  <div
    ref="root"
    class="ui-dither-canvas"
    :data-mode="mode"
    :style="{ '--ui-dither-color': color }"
    :role="slots.default ? 'region' : 'img'"
    :aria-label="label"
  >
    <div ref="stage" class="ui-dither-canvas-stage" aria-hidden="true" />
    <div v-if="slots.default" class="ui-dither-canvas-content">
      <slot />
    </div>
  </div>
</template>
