<script setup lang="ts">
import { computed } from "vue";
import { AvatarRoot, AvatarImage, AvatarFallback } from "reka-ui";
import type { CategoryColor } from "@ai-design-system/tokens";
const props = withDefaults(
  defineProps<{
    name: string;
    fallback?: string;
    src?: string;
    size?: "sm" | "md" | "lg";
    color?: CategoryColor;
  }>(),
  { size: "md" },
);
const label = computed(
  () =>
    props.fallback?.trim() ||
    Array.from(props.name.trim()).slice(0, 2).join("") ||
    "?",
);
</script>
<template>
  <AvatarRoot
    class="ui-avatar"
    :data-size="size"
    :data-ui-color="color"
    :data-dense="Array.from(label).length > 2 ? 'true' : undefined"
    ><AvatarImage
      v-if="src"
      :src="src"
      :alt="name"
      class="ui-avatar-image"
    /><AvatarFallback :aria-label="name" role="img">{{
      label
    }}</AvatarFallback></AvatarRoot
  >
</template>
