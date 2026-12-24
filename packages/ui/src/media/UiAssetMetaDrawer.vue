<script setup lang="ts">
export interface AssetMetaItem {
  key: string;
  value: string;
}

defineProps<{
  title: string;
  format: string;
  dimensions?: string;
  fileSize?: string;
  attributes?: ReadonlyArray<AssetMetaItem>;
}>();
</script>

<template>
  <aside class="ui-asset-drawer" :aria-label="title">
    <header class="ui-endpoint-head">
      <strong>{{ title }}</strong>
      <span class="ui-badge" data-tone="info">{{ format }}</span>
    </header>
    <div class="ui-model-meta">
      <span v-if="dimensions">尺寸：{{ dimensions }}</span>
      <span v-if="fileSize">大小：{{ fileSize }}</span>
    </div>
    <div v-if="attributes?.length" style="display: grid; gap: var(--ui-space-1); font-size: var(--ui-font-caption)">
      <div v-for="attr in attributes" :key="attr.key" class="ui-endpoint-head">
        <span style="color: var(--ui-muted)">{{ attr.key }}</span>
        <span>{{ attr.value }}</span>
      </div>
    </div>
  </aside>
</template>
