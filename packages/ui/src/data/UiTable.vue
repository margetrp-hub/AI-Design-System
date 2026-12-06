<script setup lang="ts">
import { computed, ref } from "vue";
const props = defineProps<{
  caption: string;
  stickyHeader?: boolean;
  maxHeight?: string | number;
}>();
const emit = defineEmits<{ scroll: [event: Event] }>();
const scrollEl = ref<HTMLElement | null>(null);
const scrollStyle = computed(() =>
  props.maxHeight != null
    ? {
        maxHeight:
          typeof props.maxHeight === "number"
            ? `${props.maxHeight}px`
            : props.maxHeight,
      }
    : undefined,
);
defineExpose({ scrollEl });
</script>
<template>
  <div
    ref="scrollEl"
    class="ui-table-scroll"
    :data-sticky-header="stickyHeader || undefined"
    :style="scrollStyle"
    tabindex="0"
    role="region"
    :aria-label="caption"
    @scroll.passive="emit('scroll', $event)"
  >
    <table class="ui-table">
      <caption class="ui-sr-only">
        {{
          caption
        }}
      </caption>
      <thead>
        <slot name="head" />
      </thead>
      <tbody>
        <slot />
      </tbody>
    </table>
  </div>
</template>
