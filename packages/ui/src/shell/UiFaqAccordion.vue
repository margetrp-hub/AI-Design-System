<script setup lang="ts">
export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

defineProps<{
  items: ReadonlyArray<FaqItem>;
  title?: string;
}>();
</script>

<template>
  <section class="ui-faq-accordion" :aria-label="title || '常见问题'">
    <strong v-if="title">{{ title }}</strong>
    <details
      v-for="item in items"
      :key="item.id"
      style="padding: 8px 10px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius)"
    >
      <summary style="cursor: pointer; font-weight: 600">{{ item.question }}</summary>
      <p style="margin: 8px 0 0; font-size: var(--ui-font-caption); color: var(--ui-muted)">
        {{ item.answer }}
      </p>
    </details>
  </section>
</template>
