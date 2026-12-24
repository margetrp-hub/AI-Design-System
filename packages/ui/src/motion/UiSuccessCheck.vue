<script setup lang="ts">
export type SuccessCheckTone = "success" | "accent";

withDefaults(
  defineProps<{
    size?: number;
    label?: string;
    tone?: SuccessCheckTone;
  }>(),
  { size: 48, label: "成功", tone: "success" },
);
</script>

<template>
  <span
    class="ui-success-check"
    :data-tone="tone"
    role="img"
    :aria-label="label || undefined"
    :style="{ width: `${size}px`, height: `${size}px` }"
  >
    <svg
      viewBox="0 0 52 52"
      :width="size"
      :height="size"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        class="ui-success-check-ring"
        cx="26"
        cy="26"
        r="23"
        pathLength="1"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
      />
      <path
        class="ui-success-check-mark"
        d="M15.5 27.5 22.5 34.5 37 19.5"
        pathLength="1"
        stroke="currentColor"
        stroke-width="3.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </span>
</template>
