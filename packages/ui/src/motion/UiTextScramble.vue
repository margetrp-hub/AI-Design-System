<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import { useReducedMotion } from "../core/motion-preference";
const props = withDefaults(
  defineProps<{ text: string; replay?: number; duration?: number }>(),
  { replay: 0, duration: 550 },
);
const reduced = useReducedMotion();
const display = ref(props.text);
const visualEl = ref<HTMLElement>();
let frame = 0;
function finish() {
  cancelAnimationFrame(frame);
  frame = 0;
  display.value = props.text;
  if (visualEl.value) visualEl.value.textContent = props.text;
}
function run() {
  finish();
  if (reduced.value || document.hidden || props.duration <= 0) return;
  const segments =
    typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
      ? Array.from(
          new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(
            props.text,
          ),
          (part) => part.segment,
        )
      : Array.from(props.text);
  const started = performance.now();
  const duration = Math.min(props.duration, 1600);
  const symbols = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const tick = (now: number) => {
    const progress = Math.min(1, (now - started) / duration);
    const nextText = segments
      .map((part, index) =>
        index / segments.length < progress || /\s/.test(part)
          ? part
          : symbols[(Math.floor(now / 45) + index * 7) % symbols.length],
      )
      .join("");
    if (visualEl.value) visualEl.value.textContent = nextText;
    else display.value = nextText;
    if (progress < 1) frame = requestAnimationFrame(tick);
    else {
      frame = 0;
      display.value = props.text;
      if (visualEl.value) visualEl.value.textContent = props.text;
    }
  };
  frame = requestAnimationFrame(tick);
}
watch([() => props.text, () => props.replay, reduced], run);
onMounted(() => {
  run();
  document.addEventListener("visibilitychange", finish);
});
onUnmounted(() => {
  cancelAnimationFrame(frame);
  document.removeEventListener("visibilitychange", finish);
});
</script>
<template>
  <span class="ui-text-scramble"
    ><span class="ui-text-scramble-source">{{ text }}</span
    ><span ref="visualEl" class="ui-text-scramble-visual" aria-hidden="true">{{
      display
    }}</span></span
  >
</template>
