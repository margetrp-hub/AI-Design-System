<script setup lang="ts">
import { ref, watch } from "vue";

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
    class="ui-wave-loader"
    role="status"
    aria-live="polite"
    :aria-label="label"
    :data-variant="variant"
    :data-size="size"
    :data-paused="localPaused ? 'true' : undefined"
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
