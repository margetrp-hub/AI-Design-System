<script setup lang="ts">
const active = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    icon?: "bookmark" | "heart" | "star";
    label?: string;
    count?: number;
    disabled?: boolean;
  }>(),
  {
    icon: "bookmark",
    label: "收藏",
    disabled: false,
  },
);

function toggle() {
  if (props.disabled) return;
  active.value = !active.value;
}
</script>

<template>
  <button
    type="button"
    class="ui-bookmark-toggle"
    :data-active="active ? 'true' : 'false'"
    :data-icon="icon"
    :aria-pressed="active"
    :aria-label="label"
    :disabled="disabled"
    @click="toggle"
  >
    <span class="ui-bookmark-burst" aria-hidden="true">
      <i /><i /><i /><i /><i /><i />
    </span>
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" class="ui-bookmark-svg">
      <path
        v-if="icon === 'heart'"
        d="M10 17.2s-6.5-4.1-6.5-8.9A3.8 3.8 0 0 1 10 5.6a3.8 3.8 0 0 1 6.5 2.7c0 4.8-6.5 8.9-6.5 8.9Z"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linejoin="round"
        :fill="active ? 'currentColor' : 'none'"
      />
      <path
        v-else-if="icon === 'star'"
        d="M10 2.6 12.2 7l4.9.7-3.5 3.4.8 4.9L10 13.7 5.6 16l.8-4.9L2.9 7.7 7.8 7 10 2.6Z"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linejoin="round"
        :fill="active ? 'currentColor' : 'none'"
      />
      <path
        v-else
        d="M5.5 3.2h9a1 1 0 0 1 1 1v12.8l-5.5-3.4-5.5 3.4V4.2a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linejoin="round"
        :fill="active ? 'currentColor' : 'none'"
      />
    </svg>
    <span class="ui-bookmark-label">{{ label }}</span>
    <span v-if="count !== undefined" class="ui-bookmark-count ui-tabular-nums">
      {{ active ? count + 1 : count }}
    </span>
  </button>
</template>
