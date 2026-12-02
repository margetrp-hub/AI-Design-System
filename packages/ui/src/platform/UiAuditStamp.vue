<script setup lang="ts">
withDefaults(
  defineProps<{
    actor: string;
    action: string;
    timestamp: string;
    digest?: string;
  }>(),
  {},
);
</script>

<template>
  <span class="ui-audit-stamp">
    <strong>{{ actor }}</strong>
    <span>{{ action }}</span>
    <small style="color: var(--ui-muted)">{{ timestamp }}</small>
    <code v-if="digest" style="font-size: 11px; color: var(--ui-muted)">{{ digest }}</code>
  </span>
</template>
