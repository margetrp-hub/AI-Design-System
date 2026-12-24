<script setup lang="ts">
export interface EntityFact {
  label: string;
  value: string;
}

withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    identifier?: string;
    status?: string;
    tone?: "neutral" | "info" | "success" | "warning" | "danger";
    facts?: ReadonlyArray<EntityFact>;
  }>(),
  {
    tone: "neutral",
    facts: () => [],
  },
);
</script>

<template>
  <section class="ui-entity-banner" :aria-label="title">
    <div style="display: grid; gap: var(--ui-space-1)">
      <div class="ui-actions">
        <strong>{{ title }}</strong>
        <span v-if="identifier" class="ui-badge" data-tone="neutral">{{ identifier }}</span>
        <span v-if="status" class="ui-badge" :data-tone="tone">{{ status }}</span>
      </div>
      <div v-if="subtitle || facts.length" class="ui-entity-meta">
        <span v-if="subtitle">{{ subtitle }}</span>
        <span v-for="fact in facts" :key="fact.label">
          {{ fact.label }}：<strong>{{ fact.value }}</strong>
        </span>
      </div>
    </div>
    <div v-if="$slots.actions" class="ui-actions">
      <slot name="actions" />
    </div>
  </section>
</template>
