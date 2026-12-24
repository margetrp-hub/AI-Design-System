<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { useReducedMotion } from "../core/motion-preference";

const props = withDefaults(
  defineProps<{
    threshold?: number;
    label?: string;
  }>(),
  { threshold: 400, label: "回到顶部" },
);

const reduced = useReducedMotion();
const visible = ref(false);
let frame = 0;

function update() {
  frame = 0;
  visible.value = window.scrollY > props.threshold;
}

function onScroll() {
  if (!frame) frame = requestAnimationFrame(update);
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: reduced.value ? "auto" : "smooth" });
}

onMounted(() => {
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", onScroll);
  if (frame) cancelAnimationFrame(frame);
});
</script>

<template>
  <button
    type="button"
    class="ui-back-to-top"
    :data-visible="visible ? 'true' : undefined"
    :aria-label="label"
    :aria-hidden="!visible || undefined"
    :tabindex="visible ? 0 : -1"
    @click="scrollToTop"
  >
    <svg
      class="ui-back-to-top-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
    <span class="ui-back-to-top-label">{{ label }}</span>
  </button>
</template>
