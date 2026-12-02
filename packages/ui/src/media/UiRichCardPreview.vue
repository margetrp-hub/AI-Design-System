<script setup lang="ts">
defineProps<{
  title: string;
  summary: string;
  domain: string;
  tag?: string;
}>();
</script>

<template>
  <article class="ui-rich-preview" :aria-label="title">
    <header class="ui-endpoint-head">
      <small style="color: var(--ui-muted)">{{ domain }}</small>
      <span v-if="tag" class="ui-badge" data-tone="neutral">{{ tag }}</span>
    </header>
    <strong>{{ title }}</strong>
    <p style="margin: 0; font-size: var(--ui-font-caption); color: var(--ui-muted)">{{ summary }}</p>
  </article>
</template>
