<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

defineProps<{
  fromAgent: string;
  toAgent: string;
  reason: string;
  contextSummary?: string;
  timestamp?: string;
}>();

const emit = defineEmits<{ inspect: [] }>();
</script>

<template>
  <article class="ui-handoff-card" :aria-label="`${fromAgent} 转交 ${toAgent}`">
    <header class="ui-handoff-route">
      <span>{{ fromAgent }} → {{ toAgent }}</span>
      <small v-if="timestamp" style="color: var(--ui-muted)">{{ timestamp }}</small>
    </header>
    <div>
      <strong style="font-size: var(--ui-font-caption)">{{ reason }}</strong>
      <p v-if="contextSummary" class="ui-handoff-summary">{{ contextSummary }}</p>
    </div>
    <div class="ui-actions">
      <UiButton size="sm" variant="ghost" @click="emit('inspect')">查看交接上下文</UiButton>
    </div>
  </article>
</template>
