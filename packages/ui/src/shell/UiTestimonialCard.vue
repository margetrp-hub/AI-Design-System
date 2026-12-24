<script setup lang="ts">
defineProps<{
  quote: string;
  author: string;
  role: string;
  company?: string;
}>();
</script>

<template>
  <article class="ui-testimonial-card" :aria-label="author">
    <blockquote style="margin: 0; font-size: var(--ui-font-small)">“{{ quote }}”</blockquote>
    <footer style="font-size: var(--ui-font-caption); color: var(--ui-muted)">
      <strong style="color: var(--ui-text)">{{ author }}</strong> · {{ role }}
      <span v-if="company"> @ {{ company }}</span>
    </footer>
  </article>
</template>
