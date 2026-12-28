<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import {
  createDelayedLoading,
  type DelayedLoadingController,
} from "@ai-design-system/effects";

export type UiSkeletonVariant = "lines" | "block" | "card" | "table" | "page";

const props = withDefaults(
  defineProps<{
    variant?: UiSkeletonVariant;
    lines?: number;
    avatar?: boolean;
    cards?: number;
    panels?: number;
    rows?: number;
    columns?: number;
    width?: string | number;
    height?: string | number;
    label?: string;
    loading?: boolean;
    delayMs?: number;
    minDurationMs?: number;
  }>(),
  {
    variant: "lines",
    lines: 3,
    cards: 4,
    panels: 2,
    rows: 5,
    columns: 4,
    label: "正在加载…",
    loading: true,
    delayMs: 0,
    minDurationMs: 320,
  },
);

const visible = ref(props.delayMs <= 0 ? props.loading : false);
let controller: DelayedLoadingController | null = null;

const blockStyle = computed(() => {
  const style: Record<string, string> = {};
  if (props.width !== undefined) {
    style.width = typeof props.width === "number" ? `${props.width}px` : props.width;
  }
  if (props.height !== undefined) {
    style.height = typeof props.height === "number" ? `${props.height}px` : props.height;
  }
  return Object.keys(style).length ? style : undefined;
});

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
  <template v-if="visible">
    <span
      v-if="variant === 'block'"
      class="ui-skeleton ui-skel-block"
      :style="blockStyle"
      aria-hidden="true"
    />
    <div
      v-else-if="variant === 'card'"
      class="ui-skel-card"
      role="status"
      aria-busy="true"
      :aria-label="label"
    >
      <div class="ui-skel-card-head">
        <span v-if="avatar" class="ui-skeleton ui-skeleton-avatar" aria-hidden="true" />
        <span class="ui-skeleton ui-skel-title" aria-hidden="true" />
      </div>
      <span class="ui-skeleton ui-skel-kpi" aria-hidden="true" />
      <div v-if="lines > 0" class="ui-skeleton-lines" aria-hidden="true">
        <span v-for="i in lines" :key="i" class="ui-skeleton" />
      </div>
    </div>
    <div
      v-else-if="variant === 'table'"
      class="ui-skel-card ui-skel-table"
      role="status"
      aria-busy="true"
      :aria-label="label"
    >
      <div class="ui-skel-table-head" aria-hidden="true">
        <span v-for="c in columns" :key="c" class="ui-skeleton" />
      </div>
      <div
        v-for="r in rows"
        :key="r"
        class="ui-skel-table-row"
        aria-hidden="true"
      >
        <span v-for="c in columns" :key="c" class="ui-skeleton" />
      </div>
    </div>
    <div
      v-else-if="variant === 'page'"
      class="ui-skel-page"
      role="status"
      aria-live="polite"
      aria-busy="true"
      :aria-label="label"
    >
      <div class="ui-skel-card ui-skel-bar" aria-hidden="true">
        <span class="ui-skeleton ui-skel-title" />
        <span class="ui-skeleton ui-skel-pill" />
      </div>
      <div v-if="cards > 0" class="ui-skel-kpis" aria-hidden="true">
        <div v-for="c in cards" :key="c" class="ui-skel-card">
          <span class="ui-skeleton ui-skel-title" />
          <span class="ui-skeleton ui-skel-kpi" />
          <span class="ui-skeleton ui-skel-meta" />
        </div>
      </div>
      <div v-if="panels > 0" class="ui-skel-panels" aria-hidden="true">
        <div v-for="p in panels" :key="p" class="ui-skel-card ui-skel-panel">
          <span class="ui-skeleton ui-skel-title" />
          <div class="ui-skeleton-lines">
            <span v-for="l in Math.max(3, lines)" :key="l" class="ui-skeleton" />
          </div>
        </div>
      </div>
    </div>
    <div
      v-else
      class="ui-skeleton-group ui-skeleton-exit"
      aria-hidden="true"
    >
      <span v-if="avatar" class="ui-skeleton ui-skeleton-avatar" />
      <div class="ui-skeleton-lines">
        <span v-for="i in lines" :key="i" class="ui-skeleton" />
      </div>
    </div>
  </template>
  <div v-else class="ui-skeleton-content">
    <slot />
  </div>
</template>
