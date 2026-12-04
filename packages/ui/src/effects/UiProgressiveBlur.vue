<script setup lang="ts">
import { computed, useSlots } from "vue";
import {
  computeProgressiveBlurLayers,
  type ProgressiveBlurDirection,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    direction?: ProgressiveBlurDirection;
    blurPx?: number;
    height?: number | string;
    label?: string;
  }>(),
  {
    direction: "bottom",
    blurPx: 18,
    height: 72,
  },
);

const slots = useSlots();
const cssHeight = computed(() =>
  typeof props.height === "number" ? `${props.height}px` : props.height,
);
const layers = computed(() =>
  computeProgressiveBlurLayers(props.blurPx, 5, props.direction),
);
</script>

<template>
  <div
    class="ui-progressive-blur"
    :data-direction="direction"
    :style="{ '--ui-pblur-height': cssHeight }"
    :role="label ? 'region' : undefined"
    :aria-label="label || undefined"
  >
    <div v-if="slots.default" class="ui-progressive-blur-content">
      <slot />
    </div>
    <div
      class="ui-progressive-blur-stack"
      :data-direction="direction"
      aria-hidden="true"
    >
      <span
        v-for="layer in layers"
        :key="layer.index"
        class="ui-progressive-blur-layer"
        :style="{
          '--ui-pblur-step': `${layer.blurPx}px`,
          '--ui-pblur-mask': layer.maskImage,
        }"
      />
    </div>
  </div>
</template>
