<script setup lang="ts">
export interface ToolParam {
  name: string;
  type: string;
  required?: boolean;
  description?: string;
}

defineProps<{
  toolName: string;
  description?: string;
  parameters: ReadonlyArray<ToolParam>;
}>();
</script>

<template>
  <article class="ui-tool-schema" :aria-label="toolName">
    <header class="ui-endpoint-head">
      <code>{{ toolName }}</code>
      <span class="ui-badge" data-tone="info">Tool Schema</span>
    </header>
    <p v-if="description" style="margin: 0; font-size: var(--ui-font-caption); color: var(--ui-muted)">
      {{ description }}
    </p>
    <div v-for="param in parameters" :key="param.name" class="ui-schema-row">
      <div class="ui-actions">
        <code class="ui-schema-name">{{ param.name }}</code>
        <span class="ui-badge" data-tone="neutral">{{ param.type }}</span>
        <span v-if="param.required" class="ui-badge" data-tone="warning">必填</span>
      </div>
      <small v-if="param.description" style="color: var(--ui-muted)">{{ param.description }}</small>
    </div>
  </article>
</template>
