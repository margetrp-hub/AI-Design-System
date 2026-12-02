<script setup lang="ts">
import { computed, ref } from "vue";

export interface TreeNode {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
  children?: ReadonlyArray<TreeNode>;
}

const selected = defineModel<string>("selected", { default: "" });
const expanded = defineModel<string[]>("expanded", { default: () => [] });

const props = withDefaults(
  defineProps<{
    nodes: ReadonlyArray<TreeNode>;
    searchable?: boolean;
    searchPlaceholder?: string;
    label?: string;
  }>(),
  {
    searchable: false,
    searchPlaceholder: "搜索节点…",
    label: "层级树",
  },
);

const query = ref("");

interface FlatTreeNode {
  node: TreeNode;
  depth: number;
  hasChildren: boolean;
  isExpanded: boolean;
}

function filterTree(list: ReadonlyArray<TreeNode>, q: string): TreeNode[] {
  if (!q) return [...list];
  const out: TreeNode[] = [];
  for (const item of list) {
    const matchedChildren = item.children ? filterTree(item.children, q) : [];
    if (item.label.toLowerCase().includes(q) || matchedChildren.length) {
      out.push({ ...item, children: matchedChildren });
    }
  }
  return out;
}

const flatRows = computed(() => {
  const q = query.value.trim().toLowerCase();
  const filtered = filterTree(props.nodes, q);
  const rows: FlatTreeNode[] = [];
  function walk(list: ReadonlyArray<TreeNode>, depth: number) {
    for (const node of list) {
      const hasChildren = Boolean(node.children?.length);
      const isExpanded = q ? hasChildren : expanded.value.includes(node.id);
      rows.push({ node, depth, hasChildren, isExpanded });
      if (hasChildren && isExpanded && node.children) {
        walk(node.children, depth + 1);
      }
    }
  }
  walk(filtered, 0);
  return rows;
});

function toggleExpand(id: string) {
  expanded.value = expanded.value.includes(id)
    ? expanded.value.filter((item) => item !== id)
    : [...expanded.value, id];
}
</script>

<template>
  <section class="ui-tree" :aria-label="label">
    <input
      v-if="searchable"
      v-model="query"
      type="search"
      class="ui-input ui-tree-search"
      :placeholder="searchPlaceholder"
      :aria-label="`${label}搜索`"
    />
    <ul class="ui-tree-list" role="tree" :aria-label="label">
      <li
        v-for="row in flatRows"
        :key="row.node.id"
        class="ui-tree-row"
        role="treeitem"
        :aria-level="row.depth + 1"
        :aria-selected="selected === row.node.id"
        :aria-expanded="row.hasChildren ? row.isExpanded : undefined"
        :style="{ paddingLeft: `${row.depth * 18}px` }"
      >
        <button
          v-if="row.hasChildren"
          type="button"
          class="ui-tree-toggle"
          :aria-label="row.isExpanded ? `收起 ${row.node.label}` : `展开 ${row.node.label}`"
          @click="toggleExpand(row.node.id)"
        >
          {{ row.isExpanded ? "▾" : "▸" }}
        </button>
        <span v-else class="ui-tree-toggle" aria-hidden="true" />
        <button
          type="button"
          class="ui-tree-item"
          :aria-selected="selected === row.node.id"
          :disabled="row.node.disabled"
          @click="selected = row.node.id"
        >
          <span>{{ row.node.label }}</span>
          <span v-if="row.node.badge !== undefined" class="ui-badge" data-tone="neutral">
            {{ row.node.badge }}
          </span>
        </button>
      </li>
    </ul>
  </section>
</template>
