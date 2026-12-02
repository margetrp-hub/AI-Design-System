<script setup lang="ts">
defineProps<{
  title: string;
  eyebrow?: string;
  description?: string;
}>();
</script>

<template>
  <header class="ui-page-header">
    <div style="display: grid; gap: 4px">
      <small v-if="eyebrow" style="text-transform: uppercase; letter-spacing: 0.06em; color: var(--ui-muted)">
        {{ eyebrow }}
      </small>
      <h2 style="margin: 0">{{ title }}</h2>
      <p v-if="description" style="margin: 0; font-size: var(--ui-font-caption); color: var(--ui-muted)">
        {{ description }}
      </p>
    </div>
    <div v-if="$slots.actions" class="ui-actions">
      <slot name="actions" />
    </div>
  </header>
</template>
