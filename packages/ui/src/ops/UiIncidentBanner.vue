<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

defineProps<{
  incidentId: string;
  title: string;
  impact: string;
  startedAt: string;
}>();

const emit = defineEmits<{ viewStatus: [id: string] }>();
</script>

<template>
  <aside class="ui-incident-banner" :aria-label="title" role="alert">
    <div style="display: grid; gap: 2px">
      <strong>{{ title }} ({{ incidentId }})</strong>
      <small>影响范围：{{ impact }} · 开始时间 {{ startedAt }}</small>
    </div>
    <UiButton size="sm" variant="danger" @click="emit('viewStatus', incidentId)">查看通告</UiButton>
  </aside>
</template>
