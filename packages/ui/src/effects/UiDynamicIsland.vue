<script setup lang="ts">
import { computed } from "vue";

export type DynamicIslandStatus = "idle" | "live" | "progress" | "success" | "error";

const expanded = defineModel<boolean>("expanded", { default: false });

const props = withDefaults(
  defineProps<{
    status?: DynamicIslandStatus;
    title: string;
    subtitle?: string;
    progress?: number;
    expandable?: boolean;
  }>(),
  {
    status: "idle",
    expandable: true,
  },
);

const clampedProgress = computed(() => {
  if (props.progress === undefined || !Number.isFinite(props.progress)) return undefined;
  return Math.max(0, Math.min(100, Math.round(props.progress)));
});

const dashOffset = computed(() => {
  const c = 2 * Math.PI * 8;
  const p = clampedProgress.value ?? 0;
  return Number((c * (1 - p / 100)).toFixed(2));
});
</script>

<template>
  <aside
    class="ui-dynamic-island"
    :data-status="status"
    :data-expanded="expanded ? 'true' : 'false'"
    :aria-label="title"
  >
    <div class="ui-dynamic-island-pill">
      <span class="ui-dynamic-island-indicator" aria-hidden="true">
        <svg v-if="status === 'progress' && clampedProgress !== undefined" viewBox="0 0 22 22" width="18" height="18">
          <circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="2.4" />
          <circle
            cx="11"
            cy="11"
            r="8"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            :stroke-dasharray="50.27"
            :stroke-dashoffset="dashOffset"
            transform="rotate(-90 11 11)"
          />
        </svg>
        <span v-else-if="status === 'live'" class="ui-dynamic-island-bars">
          <i /><i /><i />
        </span>
        <span v-else class="ui-dynamic-island-dot" />
      </span>

      <div class="ui-dynamic-island-copy">
        <strong>{{ title }}</strong>
        <small v-if="subtitle">{{ subtitle }}</small>
      </div>

      <span v-if="status === 'progress' && clampedProgress !== undefined" class="ui-dynamic-island-pct ui-tabular-nums">
        {{ clampedProgress }}%
      </span>

      <button
        v-if="expandable"
        type="button"
        class="ui-dynamic-island-toggle"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        {{ expanded ? "收起" : "详情" }}
      </button>
    </div>

    <div v-if="expanded" class="ui-dynamic-island-panel">
      <div v-if="$slots.detail" class="ui-dynamic-island-detail">
        <slot name="detail" />
      </div>
      <div v-if="$slots.actions" class="ui-dynamic-island-actions">
        <slot name="actions" />
      </div>
    </div>
  </aside>
</template>
