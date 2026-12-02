<script setup lang="ts">
import { onUnmounted, watch } from "vue";
import UiButton from "../primitives/UiButton.vue";

const open = defineModel<boolean>("open", { default: false });

defineProps<{
  title: string;
}>();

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
  <aside v-if="open" class="ui-mobile-sheet" role="dialog" aria-modal="true" :aria-label="title">
    <header class="ui-endpoint-head">
      <strong>{{ title }}</strong>
      <UiButton size="sm" variant="ghost" @click="open = false">关闭</UiButton>
    </header>
    <div class="ui-scroll-y" style="max-height: 55vh">
      <slot />
    </div>
  </aside>
</template>
