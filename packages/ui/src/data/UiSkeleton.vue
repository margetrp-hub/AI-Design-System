<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import {
  createDelayedLoading,
  type DelayedLoadingController,
} from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    lines?: number;
    avatar?: boolean;
    loading?: boolean;
    delayMs?: number;
    minDurationMs?: number;
  }>(),
  { lines: 3, loading: true, delayMs: 0, minDurationMs: 320 },
);

const visible = ref(props.delayMs <= 0 ? props.loading : false);
let controller: DelayedLoadingController | null = null;

function syncLoading(nextLoading: boolean, delay: number, minDur: number) {
  controller?.destroy();
  controller = null;
  if (delay <= 0) {
    visible.value = nextLoading;
    return;
  }
  controller = createDelayedLoading({
    delayMs: delay,
    minDurationMs: minDur,
    onChange: (next) => {
      visible.value = next;
    },
  });
  controller.setLoading(nextLoading);
}

watch(
  () => [props.delayMs, props.minDurationMs] as const,
  ([delay, minDur]) => {
    syncLoading(props.loading, delay, minDur);
  },
  { immediate: true },
);

watch(
  () => props.loading,
  (next) => {
    if (controller) {
      controller.setLoading(next);
    } else {
      visible.value = next;
    }
  },
);

onBeforeUnmount(() => {
  controller?.destroy();
  controller = null;
});
</script>
<template>
  <div
    v-if="visible"
    class="ui-skeleton-group ui-skeleton-exit"
    aria-hidden="true"
  >
    <span v-if="avatar" class="ui-skeleton ui-skeleton-avatar" />
    <div class="ui-skeleton-lines">
      <span v-for="i in lines" :key="i" class="ui-skeleton" />
    </div>
  </div>
  <div v-else class="ui-skeleton-content">
    <slot />
  </div>
</template>
