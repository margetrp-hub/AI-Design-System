<script setup lang="ts">
export interface SidebarNavItem {
  id: string;
  label: string;
  badge?: string | number;
}

const activeId = defineModel<string>("activeId", { default: "" });

defineProps<{
  items: ReadonlyArray<SidebarNavItem>;
  label?: string;
}>();
</script>

<template>
  <nav class="ui-sidebar-nav" :aria-label="label || '侧边导航'">
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      class="ui-sidebar-link"
      :aria-current="activeId === item.id ? 'page' : undefined"
      @click="activeId = item.id"
    >
      <span>{{ item.label }}</span>
      <span v-if="item.badge !== undefined" class="ui-badge" data-tone="neutral">{{ item.badge }}</span>
    </button>
  </nav>
</template>
