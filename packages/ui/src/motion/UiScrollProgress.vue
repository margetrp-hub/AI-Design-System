<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";

const progress = ref(0);
let frame = 0;

function update() {
  frame = 0;
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  progress.value =
    max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

onMounted(() => {
  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", schedule);
  if (frame) cancelAnimationFrame(frame);
});
</script>

<template>
  <div class="ui-scroll-progress" aria-hidden="true">
    <span
      class="ui-scroll-progress-bar"
      :style="{ transform: `scaleX(${progress})`, transformOrigin: 'left' }"
    />
  </div>
</template>
