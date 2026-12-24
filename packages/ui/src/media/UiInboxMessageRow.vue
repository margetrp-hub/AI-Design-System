<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

defineProps<{
  id: string;
  sender: string;
  subject: string;
  preview: string;
  receivedAt: string;
  unread?: boolean;
}>();

const emit = defineEmits<{ open: [id: string] }>();
</script>

<template>
  <article class="ui-inbox-row" :data-unread="unread ? 'true' : 'false'" :aria-label="subject">
    <div style="display: grid; gap: var(--ui-space-05)">
      <div class="ui-actions">
        <strong>{{ sender }}</strong>
        <span class="ui-badge" :data-tone="unread ? 'accent' : 'neutral'">
          {{ unread ? "未读" : "已读" }}
        </span>
      </div>
      <div style="font-size: var(--ui-font-caption)">{{ subject }}</div>
      <small style="color: var(--ui-muted)">{{ preview }}</small>
    </div>
    <div class="ui-actions">
      <small style="color: var(--ui-muted)">{{ receivedAt }}</small>
      <UiButton size="sm" variant="ghost" @click="emit('open', id)">阅读</UiButton>
    </div>
  </article>
</template>
