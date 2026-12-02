<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

defineProps<{
  filename: string;
  sizeLabel?: string;
  removable?: boolean;
}>();

const emit = defineEmits<{ remove: []; download: [] }>();
</script>

<template>
  <span class="ui-attachment-chip">
    <span>{{ filename }}</span>
    <small v-if="sizeLabel" style="color: var(--ui-muted)">({{ sizeLabel }})</small>
    <UiButton size="sm" variant="ghost" @click="emit('download')">下载</UiButton>
    <UiButton v-if="removable" size="sm" variant="ghost" @click="emit('remove')">移除</UiButton>
  </span>
</template>
