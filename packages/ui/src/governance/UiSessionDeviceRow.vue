<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

defineProps<{
  id: string;
  device: string;
  location: string;
  ip: string;
  lastActive: string;
  current?: boolean;
}>();

const emit = defineEmits<{ revoke: [id: string] }>();
</script>

<template>
  <article class="ui-session-row" :aria-label="device">
    <div style="display: grid; gap: var(--ui-space-05)">
      <div class="ui-actions">
        <strong>{{ device }}</strong>
        <span v-if="current" class="ui-badge" data-tone="success">当前会话</span>
      </div>
      <small style="color: var(--ui-muted)">{{ location }} · {{ ip }} · 活跃 {{ lastActive }}</small>
    </div>
    <UiButton v-if="!current" size="sm" variant="danger" @click="emit('revoke', id)">
      强制下线
    </UiButton>
  </article>
</template>
