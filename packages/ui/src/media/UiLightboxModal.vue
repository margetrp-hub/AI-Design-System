<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

const open = defineModel<boolean>("open", { default: false });

withDefaults(
  defineProps<{
    title: string;
    caption?: string;
  }>(),
  {},
);
</script>

<template>
  <div v-if="open" class="ui-lightbox-backdrop" role="dialog" aria-modal="true" :aria-label="title">
    <article class="ui-lightbox-card">
      <header class="ui-endpoint-head">
        <strong>{{ title }}</strong>
        <UiButton size="sm" variant="ghost" @click="open = false">关闭</UiButton>
      </header>
      <slot />
      <small v-if="caption" style="color: var(--ui-muted)">{{ caption }}</small>
    </article>
  </div>
</template>
