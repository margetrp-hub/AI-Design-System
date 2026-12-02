<script setup lang="ts">
import { computed, ref } from "vue";
import UiButton from "../primitives/UiButton.vue";

const props = withDefaults(
  defineProps<{
    tags: ReadonlyArray<string>;
    maxVisible?: number;
  }>(),
  { maxVisible: 4 },
);

const expanded = ref(false);
const visible = computed(() =>
  expanded.value ? props.tags : props.tags.slice(0, props.maxVisible),
);
const hiddenCount = computed(() => Math.max(0, props.tags.length - props.maxVisible));
</script>

<template>
  <div class="ui-stacked-tags">
    <span v-for="tag in visible" :key="tag" class="ui-badge" data-tone="neutral">{{ tag }}</span>
    <UiButton
      v-if="hiddenCount > 0"
      size="sm"
      variant="ghost"
      @click="expanded = !expanded"
    >
      {{ expanded ? "收起" : `+${hiddenCount}` }}
    </UiButton>
  </div>
</template>
