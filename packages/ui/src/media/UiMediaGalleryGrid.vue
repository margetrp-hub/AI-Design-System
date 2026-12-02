<script setup lang="ts">
export interface MediaGalleryItem {
  id: string;
  title: string;
  kind: "image" | "video" | "audio" | "doc";
  thumbUrl?: string;
  meta?: string;
}

const selectedId = defineModel<string>("selectedId", { default: "" });

withDefaults(
  defineProps<{
    items: ReadonlyArray<MediaGalleryItem>;
    label?: string;
  }>(),
  { label: "媒体素材库" },
);
</script>

<template>
  <section class="ui-media-gallery" :aria-label="label">
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      class="ui-media-tile"
      :aria-pressed="selectedId === item.id"
      @click="selectedId = item.id"
    >
      <img v-if="item.thumbUrl" class="ui-media-thumb" :src="item.thumbUrl" :alt="item.title" />
      <div v-else class="ui-media-thumb">{{ item.kind.toUpperCase() }}</div>
      <strong style="font-size: var(--ui-font-caption)">{{ item.title }}</strong>
      <small v-if="item.meta" style="color: var(--ui-muted)">{{ item.meta }}</small>
    </button>
  </section>
</template>
