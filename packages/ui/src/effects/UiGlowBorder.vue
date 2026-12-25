<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import { observeActivity } from "@ai-design-system/effects";
withDefaults(
  defineProps<{
    paused?: boolean;
    color?: string;
    duration?: number;
    intensity?: "subtle" | "standard" | "vivid";
    trigger?: "always" | "hover" | "focus";
    frame?: "tray" | "flush";
    dual?: boolean;
  }>(),
  { paused: false, duration: 6, intensity: "standard", trigger: "always", frame: "tray", dual: false },
);
const host = ref<HTMLElement>(),
  active = ref(false);
let stop: (() => void) | undefined;
onMounted(() => {
  stop = observeActivity(host.value!, (value) => (active.value = value));
});
onBeforeUnmount(() => stop?.());
</script>
<template>
  <div
    ref="host"
    class="ui-glow-border"
    :data-paused="paused || !active"
    :data-intensity="intensity !== 'standard' ? intensity : undefined"
    :data-trigger="trigger !== 'always' ? trigger : undefined"
    :data-frame="frame === 'flush' ? 'flush' : undefined"
    :data-dual="dual ? 'true' : undefined"
    :style="{
      '--ui-glow-color': color,
      '--ui-glow-duration': Math.max(1, duration) + 's',
    }"
  >
    <slot />
  </div>
</template>
