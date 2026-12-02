<script setup lang="ts">
withDefaults(
  defineProps<{
    eyebrow?: string;
    title: string;
    description?: string;
    note?: string;
    layout?: "split" | "centered" | "banner";
    surface?: "plain" | "tinted" | "contrast";
    label?: string;
  }>(),
  {
    layout: "split",
    surface: "tinted",
  },
);
</script>

<template>
  <section
    class="ui-cta-band"
    :data-layout="layout"
    :data-surface="surface"
    :aria-label="label || title"
  >
    <div class="ui-cta-copy">
      <span v-if="eyebrow" class="ui-overline">{{ eyebrow }}</span>
      <h2 class="ui-cta-title">{{ title }}</h2>
      <p v-if="description" class="ui-cta-description">{{ description }}</p>
      <div v-if="$slots.meta" class="ui-cta-meta">
        <slot name="meta" />
      </div>
    </div>
    <div v-if="$slots.actions || note" class="ui-cta-side">
      <div v-if="$slots.actions" class="ui-cta-actions">
        <slot name="actions" />
      </div>
      <p v-if="note" class="ui-cta-note">{{ note }}</p>
    </div>
    <div v-if="$slots.media" class="ui-cta-media">
      <slot name="media" />
    </div>
  </section>
</template>
