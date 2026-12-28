<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { useReducedMotion } from "../core/motion-preference";

const RING_RADIUS = 19;
const RING_CIRCUMFERENCE = Number((2 * Math.PI * RING_RADIUS).toFixed(2));

const props = withDefaults(
  defineProps<{
    threshold?: number;
    label?: string;
    showProgress?: boolean;
  }>(),
  { threshold: 400, label: "回到顶部", showProgress: true },
);

const reduced = useReducedMotion();
const visible = ref(false);
const launching = ref(false);
const progressEl = ref<SVGCircleElement | null>(null);
let frame = 0;
let launchTimer = 0;
let lastOffset = RING_CIRCUMFERENCE;

function update() {
  frame = 0;
  const top = window.scrollY || document.documentElement.scrollTop || 0;
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  visible.value = top > props.threshold;
  if (props.showProgress && progressEl.value) {
    const ratio = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
    const nextOffset = Number((RING_CIRCUMFERENCE * (1 - ratio)).toFixed(2));
    if (nextOffset !== lastOffset) {
      lastOffset = nextOffset;
      progressEl.value.style.strokeDashoffset = String(nextOffset);
    }
  }
}

function onScroll() {
  if (!frame) frame = requestAnimationFrame(update);
}

function scrollToTop() {
  if (!reduced.value) {
    launching.value = true;
    if (launchTimer) window.clearTimeout(launchTimer);
    launchTimer = window.setTimeout(() => {
      launchTimer = 0;
      launching.value = false;
    }, 460);
  }
  window.scrollTo({ top: 0, behavior: reduced.value ? "auto" : "smooth" });
}

onMounted(() => {
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onScroll);
  if (frame) cancelAnimationFrame(frame);
  if (launchTimer) window.clearTimeout(launchTimer);
});
</script>

<template>
  <button
    type="button"
    class="ui-back-to-top ui-circle"
    data-ui-shape="circle"
    :data-visible="visible ? 'true' : undefined"
    :data-launching="launching ? 'true' : undefined"
    :aria-label="label"
    :aria-hidden="!visible || undefined"
    :tabindex="visible ? 0 : -1"
    @click="scrollToTop"
  >
    <svg
      v-if="showProgress"
      class="ui-back-to-top-ring"
      viewBox="0 0 44 44"
      aria-hidden="true"
      focusable="false"
    >
      <circle class="ui-back-to-top-track" cx="22" cy="22" :r="RING_RADIUS" />
      <circle
        ref="progressEl"
        class="ui-back-to-top-progress"
        cx="22"
        cy="22"
        :r="RING_RADIUS"
        :stroke-dasharray="RING_CIRCUMFERENCE"
        :stroke-dashoffset="RING_CIRCUMFERENCE"
      />
    </svg>
    <span class="ui-back-to-top-arrows" aria-hidden="true">
      <svg
        class="ui-back-to-top-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        focusable="false"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
      <svg
        class="ui-back-to-top-icon"
        data-relay="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        focusable="false"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </span>
    <span class="ui-back-to-top-label">{{ label }}</span>
  </button>
</template>
