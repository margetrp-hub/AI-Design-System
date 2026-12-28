<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    subtitle?: string;
    searchLabel?: string;
    shortcut?: string;
  }>(),
  {
    searchLabel: "搜索",
    shortcut: "⌘K",
  },
);

const emit = defineEmits<{ search: [] }>();

defineSlots<{
  left?: () => unknown;
  secondary?: () => unknown;
  right?: () => unknown;
  overflow?: () => unknown;
}>();
</script>

<template>
  <header class="ui-topbar">
    <div v-if="$slots.left" class="ui-topbar-left">
      <slot name="left" />
    </div>
    <div v-if="title || subtitle" class="ui-topbar-titles">
      <strong v-if="title" class="ui-topbar-title">{{ title }}</strong>
      <small v-if="subtitle" class="ui-topbar-subtitle">{{ subtitle }}</small>
    </div>
    <button
      type="button"
      class="ui-topbar-search"
      :aria-label="searchLabel"
      @click="emit('search')"
    >
      <svg
        class="ui-topbar-search-icon"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m15.5 15.5 5 5" />
      </svg>
      <span class="ui-topbar-search-label">{{ searchLabel }}</span>
      <kbd v-if="shortcut" class="ui-topbar-kbd">{{ shortcut }}</kbd>
    </button>
    <div v-if="$slots.secondary" class="ui-topbar-secondary">
      <slot name="secondary" />
    </div>
    <div v-if="$slots.right" class="ui-topbar-right">
      <slot name="right" />
    </div>
    <div v-if="$slots.overflow" class="ui-topbar-overflow">
      <slot name="overflow" />
    </div>
  </header>
</template>
