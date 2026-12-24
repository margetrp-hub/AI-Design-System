<script setup lang="ts">
export interface WorkspaceTabItem {
  id: string;
  title: string;
  closable?: boolean;
  dirty?: boolean;
}

const activeId = defineModel<string>("activeId", { default: "" });

withDefaults(
  defineProps<{
    tabs: ReadonlyArray<WorkspaceTabItem>;
    label?: string;
    edgeFade?: boolean;
  }>(),
  { label: "工作区多文档标签栏", edgeFade: true },
);

const emit = defineEmits<{ close: [id: string]; add: [] }>();
</script>

<template>
  <div
    :class="['ui-workspace-tabs', edgeFade && 'ui-scroll-x']"
    :data-edge-fade="edgeFade ? 'true' : undefined"
    role="tablist"
    :aria-label="label"
  >
    <div
      v-for="tab in tabs"
      :key="tab.id"
      class="ui-workspace-tab"
      :data-active="activeId === tab.id ? 'true' : undefined"
    >
      <button
        type="button"
        role="tab"
        :aria-selected="activeId === tab.id"
        style="border: 0; background: transparent; padding: 0; font: inherit; color: inherit; cursor: pointer"
        @click="activeId = tab.id"
      >
        {{ tab.title }}{{ tab.dirty ? " •" : "" }}
      </button>
      <button
        v-if="tab.closable"
        type="button"
        :aria-label="`关闭 ${tab.title}`"
        style="border: 0; background: transparent; padding: 0 var(--ui-space-05); color: var(--ui-muted); cursor: pointer"
        @click="emit('close', tab.id)"
      >
        ×
      </button>
    </div>
    <button
      type="button"
      class="ui-button"
      data-variant="ghost"
      data-size="sm"
      aria-label="新建标签页"
      @click="emit('add')"
    >
      +
    </button>
  </div>
</template>
