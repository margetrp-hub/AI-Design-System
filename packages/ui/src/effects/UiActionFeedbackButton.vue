<script setup lang="ts">
import { computed } from "vue";

export type ActionFeedbackState = "idle" | "pending" | "progress" | "success" | "error";

const props = withDefaults(
  defineProps<{
    state?: ActionFeedbackState;
    variant?: "send" | "download" | "toggle";
    progress?: number;
    label?: string;
    pendingLabel?: string;
    successLabel?: string;
    errorLabel?: string;
    disabled?: boolean;
  }>(),
  {
    state: "idle",
    variant: "download",
    progress: 0,
    disabled: false,
  },
);

const emit = defineEmits<{
  trigger: [];
  retry: [];
  cancel: [];
}>();

const clampedProgress = computed(() =>
  Math.max(0, Math.min(100, Math.round(Number(props.progress) || 0))),
);
const dashOffset = computed(() =>
  Number((50.27 * (1 - clampedProgress.value / 100)).toFixed(2)),
);

const currentLabel = computed(() => {
  if (props.state === "pending" || props.state === "progress") {
    return props.pendingLabel ?? (props.variant === "send" ? "发送中" : "下载中");
  }
  if (props.state === "success") {
    return props.successLabel ?? (props.variant === "send" ? "已发送" : "已完成");
  }
  if (props.state === "error") {
    return props.errorLabel ?? "点击重试";
  }
  return props.label ?? (props.variant === "send" ? "发送" : props.variant === "toggle" ? "播放" : "下载");
});

function handleClick() {
  if (props.disabled) return;
  if (props.state === "error") emit("retry");
  else if (props.state === "pending" || props.state === "progress") emit("cancel");
  else emit("trigger");
}
</script>

<template>
  <button
    type="button"
    class="ui-action-feedback"
    :data-state="state"
    :data-variant="variant"
    :disabled="disabled"
    :aria-busy="state === 'pending' || state === 'progress' ? 'true' : undefined"
    @click="handleClick"
  >
    <span class="ui-action-feedback-icon" aria-hidden="true">
      <svg v-if="state === 'progress'" viewBox="0 0 22 22" width="16" height="16">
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
      <span v-else-if="state === 'pending'" class="ui-liquid-btn-spinner" />
      <svg v-else-if="state === 'success'" viewBox="0 0 16 16" width="15" height="15">
        <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <svg v-else-if="state === 'error'" viewBox="0 0 16 16" width="15" height="15">
        <path d="M13 8a5 5 0 1 1-1.5-3.5M13 2.5v3h-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <svg v-else-if="variant === 'send'" class="ui-send-plane" viewBox="0 0 16 16" width="15" height="15">
        <path d="M14 2 7 9m7-7-4.5 12-2.5-5-5-2.5L14 2Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <svg v-else-if="variant === 'toggle'" viewBox="0 0 16 16" width="15" height="15">
        <path d="M5 3.5 12.5 8 5 12.5V3.5Z" fill="currentColor" />
      </svg>
      <svg v-else viewBox="0 0 16 16" width="15" height="15">
        <path d="M8 2.5v7.5m0 0L4.8 6.8M8 10l3.2-3.2M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </span>
    <span class="ui-action-feedback-text">
      {{ currentLabel }}
      <small v-if="state === 'progress'" class="ui-tabular-nums"> {{ clampedProgress }}%</small>
    </span>
  </button>
</template>
