<script lang="ts">
/**
 * Run a DOM update inside a View Transition when the browser supports it,
 * so elements wrapped in <UiSharedElement> with the same `name` morph
 * between the old and new layout. Falls back to running the callback
 * directly when the API is missing or the user prefers reduced motion.
 */
export function startSharedTransition(
  callback: () => void | Promise<void>,
): void {
  if (typeof document === "undefined") {
    void callback();
    return;
  }
  const reduced =
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & {
    startViewTransition?: (
      update: () => void | Promise<void>,
    ) => unknown;
  };
  if (!reduced && typeof doc.startViewTransition === "function") {
    doc.startViewTransition(callback);
  } else {
    void callback();
  }
}
</script>

<script setup lang="ts">
import { computed, type CSSProperties } from "vue";

const props = withDefaults(
  defineProps<{
    /** Shared-element name; must be unique per view and match across states. */
    name: string;
    tag?: string;
  }>(),
  { tag: "div" },
);

const style = computed<CSSProperties>(
  () => ({ viewTransitionName: props.name }) as CSSProperties,
);
</script>

<template>
  <component :is="tag" class="ui-shared-element" :style="style">
    <slot />
  </component>
</template>
