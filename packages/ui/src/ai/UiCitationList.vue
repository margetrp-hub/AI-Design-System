<script setup lang="ts">
export interface CitationItem {
  id: string;
  title: string;
  source?: string;
  href?: string;
  excerpt?: string;
}

withDefaults(
  defineProps<{
    items: ReadonlyArray<CitationItem>;
    label?: string;
    variant?: "chips" | "cards";
  }>(),
  {
    label: "引用来源",
    variant: "chips",
  },
);
</script>

<template>
  <ol class="ui-citation-list" :data-variant="variant" :aria-label="label">
    <li v-for="(item, index) in items" :key="item.id" class="ui-citation-item">
      <a
        v-if="item.href"
        class="ui-citation-link"
        :href="item.href"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span class="ui-citation-index">[{{ index + 1 }}]</span>
        <span>{{ item.title }}</span>
        <small v-if="item.source" class="ui-citation-source">{{ item.source }}</small>
      </a>
      <span v-else class="ui-citation-link">
        <span class="ui-citation-index">[{{ index + 1 }}]</span>
        <span>{{ item.title }}</span>
        <small v-if="item.source" class="ui-citation-source">{{ item.source }}</small>
      </span>
      <p v-if="variant === 'cards' && item.excerpt" class="ui-citation-excerpt">
        {{ item.excerpt }}
      </p>
    </li>
  </ol>
</template>
