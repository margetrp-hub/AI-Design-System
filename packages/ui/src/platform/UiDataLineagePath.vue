<script setup lang="ts">
export interface LineageNode {
  id: string;
  name: string;
  kind?: string;
}

const activeId = defineModel<string>("activeId", { default: "" });

withDefaults(
  defineProps<{
    nodes: ReadonlyArray<LineageNode>;
    label?: string;
  }>(),
  { label: "数据血缘链路" },
);
</script>

<template>
  <nav class="ui-lineage-path" :aria-label="label">
    <template v-for="(node, idx) in nodes" :key="node.id">
      <button
        type="button"
        class="ui-lineage-node"
        :aria-current="activeId === node.id ? 'true' : undefined"
        @click="activeId = node.id"
      >
        <strong>{{ node.name }}</strong>
        <small v-if="node.kind" style="color: var(--ui-muted)">{{ node.kind }}</small>
      </button>
      <span v-if="idx < nodes.length - 1" class="ui-lineage-arrow" aria-hidden="true">→</span>
    </template>
  </nav>
</template>
