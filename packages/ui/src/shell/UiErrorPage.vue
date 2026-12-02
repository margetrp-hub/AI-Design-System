<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    code: string | number;
    title: string;
    description: string;
    homeLabel?: string;
    retryLabel?: string;
  }>(),
  {
    homeLabel: "返回首页",
    retryLabel: "重试加载",
  },
);

const emit = defineEmits<{ home: []; retry: [] }>();
</script>

<template>
  <section class="ui-error-page" :aria-label="`${code} ${title}`">
    <span class="ui-error-code">{{ code }}</span>
    <h3 style="margin: 0">{{ title }}</h3>
    <p style="margin: 0; font-size: var(--ui-font-caption); color: var(--ui-muted)">{{ description }}</p>
    <div class="ui-actions">
      <UiButton size="sm" variant="primary" @click="emit('home')">{{ homeLabel }}</UiButton>
      <UiButton size="sm" variant="ghost" @click="emit('retry')">{{ retryLabel }}</UiButton>
    </div>
  </section>
</template>
