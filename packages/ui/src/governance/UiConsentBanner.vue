<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    title?: string;
    description: string;
    acceptLabel?: string;
    essentialOnlyLabel?: string;
  }>(),
  {
    title: "数据合规与偏好确认",
    acceptLabel: "全部接受",
    essentialOnlyLabel: "仅必要项",
  },
);

const emit = defineEmits<{ acceptAll: []; acceptEssential: [] }>();
</script>

<template>
  <aside class="ui-consent-banner" :aria-label="title">
    <div style="display: grid; gap: var(--ui-space-05); max-width: 60ch">
      <strong>{{ title }}</strong>
      <small style="color: var(--ui-muted)">{{ description }}</small>
    </div>
    <div class="ui-actions">
      <UiButton size="sm" variant="ghost" @click="emit('acceptEssential')">
        {{ essentialOnlyLabel }}
      </UiButton>
      <UiButton size="sm" variant="primary" @click="emit('acceptAll')">
        {{ acceptLabel }}
      </UiButton>
    </div>
  </aside>
</template>
