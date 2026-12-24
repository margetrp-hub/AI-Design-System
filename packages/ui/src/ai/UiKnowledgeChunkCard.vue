<script setup lang="ts">
withDefaults(
  defineProps<{
    source: string;
    snippet: string;
    similarity: number;
    chunkIndex?: number;
  }>(),
  {},
);
</script>

<template>
  <article class="ui-knowledge-chunk" :aria-label="source">
    <header class="ui-endpoint-head">
      <strong>{{ source }}</strong>
      <div class="ui-actions">
        <small v-if="chunkIndex !== undefined" style="color: var(--ui-muted)">#{{ chunkIndex }}</small>
        <span class="ui-badge" data-tone="accent">相似度 {{ Math.round(similarity * 100) }}%</span>
      </div>
    </header>
    <p style="margin: 0; font-size: var(--ui-font-small); color: var(--ui-muted)">{{ snippet }}</p>
  </article>
</template>
