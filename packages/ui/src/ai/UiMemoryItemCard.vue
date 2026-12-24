<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    id: string;
    content: string;
    category?: string;
    confidence?: number;
    updatedAt?: string;
  }>(),
  {},
);

const emit = defineEmits<{ pin: [id: string]; forget: [id: string] }>();
</script>

<template>
  <article class="ui-memory-card" :aria-label="category || '长期记忆'">
    <header class="ui-endpoint-head">
      <div class="ui-actions">
        <span v-if="category" class="ui-badge" data-tone="info">{{ category }}</span>
        <small v-if="confidence !== undefined" style="color: var(--ui-muted)">
          置信度 {{ Math.round(confidence * 100) }}%
        </small>
      </div>
      <small v-if="updatedAt" style="color: var(--ui-muted)">{{ updatedAt }}</small>
    </header>
    <p style="margin: 0; font-size: var(--ui-font-small)">{{ content }}</p>
    <div class="ui-actions">
      <UiButton size="sm" variant="ghost" @click="emit('pin', id)">置顶保留</UiButton>
      <UiButton size="sm" variant="danger" @click="emit('forget', id)">遗忘删除</UiButton>
    </div>
  </article>
</template>
