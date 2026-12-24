<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    name: string;
    price: string;
    period?: string;
    description?: string;
    features: ReadonlyArray<string>;
    recommended?: boolean;
    ctaLabel?: string;
  }>(),
  {
    period: "/ 月",
    recommended: false,
    ctaLabel: "选择方案",
  },
);

const emit = defineEmits<{ select: [] }>();
</script>

<template>
  <article
    class="ui-pricing-tier"
    :style="recommended ? 'border-color: var(--ui-accent)' : undefined"
    :aria-label="name"
  >
    <header class="ui-endpoint-head">
      <strong>{{ name }}</strong>
      <span v-if="recommended" class="ui-badge" data-tone="accent">推荐方案</span>
    </header>
    <div>
      <strong class="ui-balance-amount">{{ price }}</strong>
      <small style="color: var(--ui-muted)"> {{ period }}</small>
    </div>
    <p v-if="description" style="margin: 0; font-size: var(--ui-font-caption); color: var(--ui-muted)">
      {{ description }}
    </p>
    <ul style="margin: 0; padding-left: var(--ui-space-4); display: grid; gap: var(--ui-space-1); font-size: var(--ui-font-caption)">
      <li v-for="feat in features" :key="feat">{{ feat }}</li>
    </ul>
    <UiButton :variant="recommended ? 'primary' : 'secondary'" size="sm" @click="emit('select')">
      {{ ctaLabel }}
    </UiButton>
  </article>
</template>
