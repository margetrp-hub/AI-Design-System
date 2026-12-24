<script setup lang="ts">
import { computed } from "vue";

export interface FocusCardItem {
  id: string;
  title: string;
  summary: string;
  eyebrow?: string;
  actionLabel?: string;
  primary?: boolean;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<FocusCardItem>;
    label?: string;
  }>(),
  { label: "焦点推荐卡片" },
);

const emit = defineEmits<{ select: [id: string] }>();

const hasExplicitPrimary = computed(() => props.items.some((item) => item.primary));
const isPrimary = (item: FocusCardItem, index: number) =>
  Boolean(item.primary || (!hasExplicitPrimary.value && index === 0));
</script>

<template>
  <section class="ui-focus-cards" :aria-label="label">
    <button
      v-for="(item, index) in items"
      :key="item.id"
      type="button"
      class="ui-focus-card"
      :data-primary="isPrimary(item, index) ? 'true' : undefined"
      @click="emit('select', item.id)"
    >
      <div style="display: grid; gap: var(--ui-space-15)">
        <small
          v-if="item.eyebrow"
          style="text-transform: uppercase; letter-spacing: 0.06em; color: var(--ui-muted)"
        >
          {{ item.eyebrow }}
        </small>
        <h3 class="ui-focus-card-title">{{ item.title }}</h3>
        <p class="ui-focus-card-summary">{{ item.summary }}</p>
      </div>
      <span
        v-if="item.actionLabel"
        style="font-size: var(--ui-font-caption); color: var(--ui-accent); font-weight: 600"
      >
        {{ item.actionLabel }} →
      </span>
    </button>
  </section>
</template>
