<script setup lang="ts">
export interface BentoTile {
  id: string;
  title: string;
  summary: string;
  tag?: string;
}

defineProps<{
  tiles: ReadonlyArray<BentoTile>;
  label?: string;
}>();
</script>

<template>
  <section class="ui-bento-grid" :aria-label="label || '特性网格'">
    <article v-for="tile in tiles" :key="tile.id" class="ui-bento-tile">
      <div class="ui-endpoint-head">
        <strong>{{ tile.title }}</strong>
        <span v-if="tile.tag" class="ui-badge" data-tone="neutral">{{ tile.tag }}</span>
      </div>
      <p style="margin: 0; font-size: var(--ui-font-caption); color: var(--ui-muted)">
        {{ tile.summary }}
      </p>
    </article>
  </section>
</template>
