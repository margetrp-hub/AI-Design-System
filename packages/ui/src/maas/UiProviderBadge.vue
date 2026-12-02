<script setup lang="ts">
withDefaults(
  defineProps<{
    provider: string;
    status?: "active" | "degraded" | "paused";
    region?: string;
  }>(),
  {},
);
</script>

<template>
  <span class="ui-provider-badge">
    <span>{{ provider }}</span>
    <span v-if="region" style="font-weight: 400; color: var(--ui-muted)">· {{ region }}</span>
    <span
      v-if="status"
      class="ui-badge"
      :data-tone="status === 'active' ? 'success' : status === 'degraded' ? 'warning' : 'neutral'"
    >
      {{ status === "active" ? "正常" : status === "degraded" ? "受限" : "暂停" }}
    </span>
  </span>
</template>
