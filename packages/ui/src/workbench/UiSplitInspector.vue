<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

const inspectorOpen = defineModel<boolean>("inspectorOpen", { default: true });

withDefaults(
  defineProps<{
    inspectorTitle?: string;
    collapsible?: boolean;
    label?: string;
  }>(),
  {
    inspectorTitle: "详情检查器",
    collapsible: true,
    label: "主从分栏工作区",
  },
);
</script>

<template>
  <section class="ui-split-inspector" :aria-label="label">
    <div class="ui-split-main">
      <slot />
    </div>
    <aside v-if="inspectorOpen" class="ui-split-aside" :aria-label="inspectorTitle">
      <header class="ui-actions" style="justify-content: space-between; margin-bottom: var(--ui-space-25)">
        <strong style="font-size: var(--ui-font-caption)">{{ inspectorTitle }}</strong>
        <UiButton
          v-if="collapsible"
          size="sm"
          variant="ghost"
          @click="inspectorOpen = false"
        >
          收起
        </UiButton>
      </header>
      <slot name="inspector" />
    </aside>
  </section>
</template>
