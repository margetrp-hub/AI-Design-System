<script setup lang="ts">
export type EmptyIllustration =
  | "none"
  | "empty"
  | "search"
  | "offline"
  | "locked"
  | "agent";

withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    illustration?: EmptyIllustration;
    compact?: boolean;
  }>(),
  {
    title: "暂无内容",
    description: "",
    illustration: "none",
    compact: false,
  },
);
</script>
<template>
  <div
    class="ui-empty"
    :data-illustration="illustration !== 'none' ? illustration : undefined"
    :data-compact="compact ? 'true' : undefined"
  >
    <svg
      v-if="illustration !== 'none'"
      class="ui-empty-illustration"
      viewBox="0 0 72 56"
      fill="none"
      aria-hidden="true"
    >
      <template v-if="illustration === 'empty'">
        <rect
          x="12"
          y="14"
          width="48"
          height="32"
          rx="6"
          fill="color-mix(in srgb, var(--ui-accent) 7%, transparent)"
          stroke="var(--ui-border)"
          stroke-width="1.5"
        />
        <path
          d="M12 24h16l4 5h8l4-5h16"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
        <circle cx="36" cy="37" r="2.2" fill="var(--ui-accent)" />
      </template>
      <template v-else-if="illustration === 'search'">
        <circle
          cx="32"
          cy="25"
          r="13"
          fill="color-mix(in srgb, var(--ui-accent) 8%, transparent)"
          stroke="currentColor"
          stroke-width="1.5"
        />
        <path
          d="M41.5 34.5L53 46"
          stroke="var(--ui-accent)"
          stroke-width="1.8"
          stroke-linecap="round"
        />
        <path
          d="M26 25h12"
          stroke="var(--ui-border)"
          stroke-width="1.5"
          stroke-linecap="round"
        />
      </template>
      <template v-else-if="illustration === 'offline'">
        <circle cx="19" cy="28" r="6" stroke="var(--ui-border)" stroke-width="1.5" />
        <circle
          cx="53"
          cy="28"
          r="6"
          fill="color-mix(in srgb, var(--ui-accent) 8%, transparent)"
          stroke="currentColor"
          stroke-width="1.5"
        />
        <path
          d="M25 28h7m8 0h7"
          stroke="var(--ui-border)"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-dasharray="3 3"
        />
        <path
          d="M33 21l6 14"
          stroke="var(--ui-accent)"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </template>
      <template v-else-if="illustration === 'locked'">
        <rect
          x="18"
          y="24"
          width="36"
          height="24"
          rx="6"
          fill="color-mix(in srgb, var(--ui-accent) 7%, transparent)"
          stroke="var(--ui-border)"
          stroke-width="1.5"
        />
        <path d="M26 24v-5a10 10 0 0 1 20 0v5" stroke="currentColor" stroke-width="1.5" />
        <circle cx="36" cy="36" r="2.5" fill="var(--ui-accent)" />
      </template>
      <template v-else-if="illustration === 'agent'">
        <rect
          x="14"
          y="12"
          width="44"
          height="32"
          rx="8"
          fill="color-mix(in srgb, var(--ui-accent) 8%, transparent)"
          stroke="var(--ui-border)"
          stroke-width="1.5"
        />
        <path
          d="M26 24h20M26 32h12"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
        <circle cx="44" cy="32" r="2.4" fill="var(--ui-accent)" />
      </template>
    </svg>
    <strong>{{ title }}</strong>
    <p v-if="description || $slots.description">
      <slot name="description">{{ description }}</slot>
    </p>
    <div v-if="$slots.default" class="ui-empty-actions">
      <slot />
    </div>
  </div>
</template>
