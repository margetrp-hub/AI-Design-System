<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    id: string;
    metric: string;
    threshold: string;
    channel: string;
    enabled?: boolean;
  }>(),
  { enabled: true },
);

const emit = defineEmits<{ toggle: [id: string] }>();
</script>

<template>
  <div class="ui-threshold-row">
    <div class="ui-actions">
      <strong>{{ metric }}</strong>
      <span class="ui-badge" data-tone="warning">{{ threshold }}</span>
      <small style="color: var(--ui-muted)">通知：{{ channel }}</small>
    </div>
    <UiButton size="sm" variant="ghost" @click="emit('toggle', id)">
      {{ enabled ? "启用中" : "已暂停" }}
    </UiButton>
  </div>
</template>
