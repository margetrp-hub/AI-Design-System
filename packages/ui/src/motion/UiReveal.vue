<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

const props = withDefaults(
  defineProps<{
    delay?: number;
    once?: boolean;
    tag?: string;
  }>(),
  { delay: 0, once: true, tag: "div" },
);

const rootEl = ref<HTMLElement>();
const revealed = ref(false);
let observer: IntersectionObserver | null = null;

onMounted(() => {
  if (!rootEl.value || typeof IntersectionObserver === "undefined") {
    revealed.value = true;
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          revealed.value = true;
          if (props.once) {
            observer?.disconnect();
            observer = null;
          }
        } else if (!props.once) {
          revealed.value = false;
        }
      }
    },
    { threshold: 0.1, rootMargin: "0px 0px -8% 0px" },
  );
  observer.observe(rootEl.value);
});

onBeforeUnmount(() => {
  observer?.disconnect();
  observer = null;
});
</script>

<template>
  <component
    :is="tag"
    ref="rootEl"
    class="ui-reveal"
    :data-revealed="revealed ? 'true' : undefined"
    :style="{ '--ui-reveal-delay': `${delay}ms` }"
  >
    <slot />
  </component>
</template>
