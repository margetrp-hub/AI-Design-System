<script setup lang="ts">
withDefaults(
  defineProps<{
    name: string;
    fieldType: string;
    nullable?: boolean;
    primaryKey?: boolean;
    description?: string;
  }>(),
  {
    nullable: false,
    primaryKey: false,
  },
);
</script>

<template>
  <div class="ui-schema-row">
    <div class="ui-actions">
      <code class="ui-schema-name">{{ name }}</code>
      <span class="ui-badge" data-tone="info">{{ fieldType }}</span>
      <span v-if="primaryKey" class="ui-badge" data-tone="accent">PK</span>
      <span v-if="nullable" class="ui-badge" data-tone="neutral">Nullable</span>
    </div>
    <small v-if="description" style="color: var(--ui-muted)">{{ description }}</small>
  </div>
</template>
