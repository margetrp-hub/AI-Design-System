<script setup lang="ts">
import { ref } from "vue";
import UiButton from "../primitives/UiButton.vue";

defineProps<{
  triggerLabel: string;
  title: string;
  description: string;
  meta?: string;
}>();

const open = ref(false);
</script>

<template>
  <div class="ui-hover-card-wrap">
    <UiButton
      size="sm"
      variant="ghost"
      :aria-expanded="open"
      @mouseenter="open = true"
      @mouseleave="open = false"
      @click="open = !open"
    >
      {{ triggerLabel }}
    </UiButton>
    <aside v-if="open" class="ui-hover-card-pop" role="region" :aria-label="title">
      <strong style="font-size: var(--ui-font-caption)">{{ title }}</strong>
      <p style="margin: 4px 0 0; font-size: 12px; color: var(--ui-muted)">{{ description }}</p>
      <small v-if="meta" style="display: block; margin-top: 6px; color: var(--ui-muted)">{{ meta }}</small>
    </aside>
  </div>
</template>
