<script setup lang="ts">
import { onUnmounted, watch } from "vue";
import UiButton from "../primitives/UiButton.vue";

const open = defineModel<boolean>("open", { default: false });

withDefaults(
  defineProps<{
    title: string;
    caption?: string;
  }>(),
  {},
);

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") open.value = false;
}

watch(
  open,
  (isOpen) => {
    if (typeof window === "undefined") return;
    if (isOpen) window.addEventListener("keydown", onKeydown);
    else window.removeEventListener("keydown", onKeydown);
  },
  { immediate: true },
);

onUnmounted(() => {
  if (typeof window !== "undefined") window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <div
    v-if="open"
    class="ui-lightbox-backdrop"
    role="dialog"
    aria-modal="true"
    :aria-label="title"
    @click.self="open = false"
  >
    <article class="ui-lightbox-card">
      <header class="ui-endpoint-head">
        <strong>{{ title }}</strong>
        <UiButton size="sm" variant="ghost" @click="open = false">关闭</UiButton>
      </header>
      <slot />
      <small v-if="caption" style="color: var(--ui-muted)">{{ caption }}</small>
    </article>
  </div>
</template>
