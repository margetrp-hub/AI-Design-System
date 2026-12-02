<script setup lang="ts">
import UiProgress from "../data/UiProgress.vue";
import UiButton from "../primitives/UiButton.vue";

defineProps<{
  jobName: string;
  completed: number;
  failed?: number;
  total: number;
  cancellable?: boolean;
}>();

const emit = defineEmits<{ cancel: [] }>();
</script>

<template>
  <article class="ui-batch-card" :aria-label="jobName">
    <header class="ui-endpoint-head">
      <strong>{{ jobName }}</strong>
      <UiButton v-if="cancellable" size="sm" variant="ghost" @click="emit('cancel')">中止批次</UiButton>
    </header>
    <UiProgress :label="jobName" :value="completed" :max="Math.max(1, total)" />
    <div class="ui-model-meta">
      <span>已完成 {{ completed }} / {{ total }}</span>
      <span v-if="failed" style="color: var(--ui-danger)">失败 {{ failed }}</span>
    </div>
  </article>
</template>
