<script setup lang="ts">
import UiProgress from "../data/UiProgress.vue";

withDefaults(
  defineProps<{
    suiteName: string;
    score: number;
    passedCount: number;
    totalCount: number;
    delta?: string;
  }>(),
  {},
);
</script>

<template>
  <article class="ui-eval-card" :aria-label="suiteName">
    <header class="ui-endpoint-head">
      <strong>{{ suiteName }}</strong>
      <div class="ui-actions">
        <span v-if="delta" class="ui-badge" data-tone="info">{{ delta }}</span>
        <span class="ui-badge" :data-tone="score >= 85 ? 'success' : score >= 65 ? 'warning' : 'danger'">
          {{ score }} 分
        </span>
      </div>
    </header>
    <UiProgress :label="`${suiteName} 通过率`" :value="passedCount" :max="Math.max(1, totalCount)" />
    <small style="color: var(--ui-muted)">通过 {{ passedCount }} / {{ totalCount }} 用例</small>
  </article>
</template>
