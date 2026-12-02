<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    selectedCount: number;
    unitLabel?: string;
    sticky?: boolean;
    clearLabel?: string;
    label?: string;
  }>(),
  {
    unitLabel: "项",
    sticky: false,
    clearLabel: "取消全选",
    label: "批量操作栏",
  },
);

const emit = defineEmits<{ clear: [] }>();
</script>

<template>
  <aside
    v-if="selectedCount > 0"
    class="ui-bulk-bar"
    :data-sticky="sticky ? 'true' : undefined"
    :aria-label="label"
  >
    <span class="ui-bulk-bar-count"
      >已选择 {{ selectedCount }} {{ unitLabel }}</span
    >
    <div class="ui-bulk-bar-actions">
      <slot name="actions" />
      <slot />
      <UiButton size="sm" variant="ghost" @click="emit('clear')">
        {{ clearLabel }}
      </UiButton>
    </div>
  </aside>
</template>
