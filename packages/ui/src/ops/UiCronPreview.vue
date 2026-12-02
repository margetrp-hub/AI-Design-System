<script setup lang="ts">
defineProps<{
  expression: string;
  humanSummary: string;
  nextRunAt?: string;
}>();
</script>

<template>
  <div class="ui-cron-preview">
    <div class="ui-actions">
      <code>{{ expression }}</code>
      <span>{{ humanSummary }}</span>
    </div>
    <small v-if="nextRunAt" style="color: var(--ui-muted)">下次触发：{{ nextRunAt }}</small>
  </div>
</template>
