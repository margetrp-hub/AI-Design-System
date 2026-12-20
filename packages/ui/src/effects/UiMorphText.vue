<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  computeMorphTextTokens,
  type MorphTextGranularity,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    text: string;
    granularity?: MorphTextGranularity;
    label?: string;
  }>(),
  {
    granularity: "word",
    label: "",
  },
);

const prevText = ref(props.text);
const generation = ref(0);

watch(
  () => props.text,
  (next, old) => {
    if (next !== old) {
      prevText.value = old ?? "";
      generation.value += 1;
    }
  },
);

const tokens = computed(() =>
  computeMorphTextTokens(prevText.value, props.text, {
    granularity: props.granularity,
  }),
);

const srText = computed(() =>
  props.label ? `${props.label}: ${props.text}` : props.text,
);
</script>

<template>
  <span
    class="ui-morph-text"
    role="status"
    aria-live="polite"
    :aria-label="srText"
    :data-granularity="granularity"
  >
    <span class="ui-sr-only">{{ srText }}</span>
    <span class="ui-morph-text-visual" aria-hidden="true">
      <span
        v-for="(token, idx) in tokens"
        :key="token.state === 'enter' ? `${generation}:${token.key}` : token.key"
        class="ui-morph-token"
        :data-state="token.state"
        :style="token.state === 'enter' ? { '--ui-morph-i': String(Math.min(idx, 12)) } : undefined"
      >{{ token.text }}</span>
    </span>
  </span>
</template>
