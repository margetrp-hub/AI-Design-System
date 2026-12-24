<script setup lang="ts">
export interface SectionNavItem {
  id: string;
  label: string;
  href?: string;
  level?: 1 | 2;
}

const activeId = defineModel<string>("activeId", { default: "" });

withDefaults(
  defineProps<{
    items: ReadonlyArray<SectionNavItem>;
    title?: string;
    label?: string;
  }>(),
  {
    title: "页面目录",
    label: "页内目录导航",
  },
);
</script>

<template>
  <nav class="ui-section-nav" :aria-label="label">
    <strong
      v-if="title"
      style="padding: 4px 10px; font-size: var(--ui-font-micro); color: var(--ui-muted); text-transform: uppercase"
    >
      {{ title }}
    </strong>
    <a
      v-for="item in items"
      :key="item.id"
      :href="item.href || `#${item.id}`"
      :aria-current="activeId === item.id ? 'location' : undefined"
      :style="item.level === 2 ? { paddingLeft: '20px' } : undefined"
      @click="activeId = item.id"
    >
      {{ item.label }}
    </a>
  </nav>
</template>
