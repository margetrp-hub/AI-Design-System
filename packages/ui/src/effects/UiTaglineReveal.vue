<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  computeWordRevealOpacities,
  observeTaglineProgress,
  tokenizeTagline,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    text: string;
    maxWidth?: number | string;
    progress?: number;
    label?: string;
  }>(),
  {
    maxWidth: "680px",
    progress: undefined,
  },
);

const host = ref<HTMLElement>();
const autoProgress = ref(1);
const reducedMotion = ref(false);
let stopObserver: (() => void) | undefined;

const cssMaxWidth = computed(() =>
  typeof props.maxWidth === "number" ? `${props.maxWidth}px` : props.maxWidth,
);

const effectiveProgress = computed(() =>
  props.progress !== undefined ? props.progress : autoProgress.value,
);

const words = computed(() => tokenizeTagline(props.text));
const opacities = computed(() =>
  computeWordRevealOpacities(
    words.value.length,
    effectiveProgress.value,
    reducedMotion.value,
  ),
);

function setupObserver() {
  stopObserver?.();
  stopObserver = undefined;
  if (typeof window === "undefined" || !host.value) return;
  reducedMotion.value = Boolean(
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
  );
  if (props.progress !== undefined) return;
  stopObserver = observeTaglineProgress(host.value, (next) => {
    autoProgress.value = next;
  });
}

onMounted(() => setupObserver());
watch(() => props.progress, () => setupObserver());
onBeforeUnmount(() => stopObserver?.());
</script>

<template>
  <p
    ref="host"
    class="ui-tagline-reveal"
    :style="{ '--ui-tagline-max-w': cssMaxWidth }"
    :aria-label="label || undefined"
  >
    <span class="ui-tagline-sr">{{ text }}</span>
    <span aria-hidden="true">
      <template v-for="(word, idx) in words" :key="idx">
        <span
          class="ui-tagline-word"
          :style="{ '--ui-word-opacity': String(opacities[idx] ?? 1) }"
        >{{ word.text }}</span>{{ word.spaceAfter ? " " : "" }}
      </template>
    </span>
  </p>
</template>
