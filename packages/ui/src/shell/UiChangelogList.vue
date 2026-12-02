<script setup lang="ts">
export interface ChangelogEntry {
  version: string;
  date: string;
  summary: string;
  tag?: string;
}

defineProps<{
  entries: ReadonlyArray<ChangelogEntry>;
  title?: string;
}>();
</script>

<template>
  <section class="ui-changelog-list" :aria-label="title || '更新日志'">
    <strong>{{ title || "版本更新日志" }}</strong>
    <article
      v-for="entry in entries"
      :key="entry.version"
      style="padding-left: 12px; border-left: 2px solid var(--ui-border)"
    >
      <div class="ui-actions">
        <strong>{{ entry.version }}</strong>
        <small style="color: var(--ui-muted)">{{ entry.date }}</small>
        <span v-if="entry.tag" class="ui-badge" data-tone="info">{{ entry.tag }}</span>
      </div>
      <p style="margin: 4px 0 0; font-size: var(--ui-font-caption); color: var(--ui-muted)">
        {{ entry.summary }}
      </p>
    </article>
  </section>
</template>
