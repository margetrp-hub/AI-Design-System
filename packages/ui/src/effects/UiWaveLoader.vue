<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { observeActivity } from "@ai-design-system/effects";

export type WaveLoaderVariant = "rings" | "bars" | "orbit" | "pulse" | "heartbeat";

const props = withDefaults(
  defineProps<{
    variant?: WaveLoaderVariant;
    size?: "sm" | "md" | "lg";
    label?: string;
    paused?: boolean;
    showPauseToggle?: boolean;
  }>(),
  {
    variant: "bars",
    size: "md",
    label: "加载中",
    paused: false,
    showPauseToggle: false,
  },
);

const emit = defineEmits<{
  "update:paused": [value: boolean];
}>();

const localPaused = ref(props.paused);
const host = ref<HTMLElement>();
const inView = ref(true);
let stopActivity: (() => void) | undefined;
onMounted(() => {
  if (host.value) {
    stopActivity = observeActivity(host.value, (visible) => {
      inView.value = visible;
    });
  }
});
onBeforeUnmount(() => {
  stopActivity?.();
  stopActivity = undefined;
});
watch(
  () => props.paused,
  (next) => {
    localPaused.value = next;
  },
);

function togglePause() {
  localPaused.value = !localPaused.value;
  emit("update:paused", localPaused.value);
}
</script>

<template>
  <div
    ref="host"
    class="ui-wave-loader"
    role="status"
    aria-live="polite"
    :aria-label="label"
    :data-variant="variant"
    :data-size="size"
    :data-paused="localPaused || !inView ? 'true' : undefined"
  >
    <span class="ui-wave-loader-stage" aria-hidden="true">
      <svg
        v-if="variant === 'heartbeat'"
        class="ui-wave-loader-ecg"
        viewBox="0 0 48 20"
        fill="none"
      >
        <path
          d="M2 10h9l3-7 4 14 4-10 3 3h21"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <template v-else>
        <span class="ui-wave-loader-node" />
        <span class="ui-wave-loader-node" />
        <span class="ui-wave-loader-node" />
        <span v-if="variant === 'bars'" class="ui-wave-loader-node" />
      </template>
    </span>
    <span class="ui-wave-loader-text">{{ label }}</span>
    <button
      v-if="showPauseToggle"
      type="button"
      class="ui-wave-loader-toggle"
      @click="togglePause"
    >
      {{ localPaused ? "继续" : "暂停" }}
    </button>
  </div>
</template>
