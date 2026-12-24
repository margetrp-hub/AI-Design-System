<script setup lang="ts" generic="T extends FlipGroupItem">
import { TransitionGroup } from "vue";

export interface FlipGroupItem {
  id: string | number;
  label?: string;
}

withDefaults(
  defineProps<{
    items: ReadonlyArray<T>;
    tag?: string;
  }>(),
  { tag: "div" },
);

defineSlots<{
  default?: (props: { item: T; index: number }) => unknown;
}>();
</script>

<template>
  <TransitionGroup
    :tag="tag"
    class="ui-flip-group"
    move-class="ui-flip-move"
    enter-active-class="ui-flip-enter-active"
    leave-active-class="ui-flip-leave-active"
    enter-from-class="ui-flip-enter-from"
    leave-to-class="ui-flip-leave-to"
  >
    <div v-for="(item, index) in items" :key="item.id" class="ui-flip-item">
      <slot :item="item" :index="index">{{ item.label ?? item.id }}</slot>
    </div>
  </TransitionGroup>
</template>
