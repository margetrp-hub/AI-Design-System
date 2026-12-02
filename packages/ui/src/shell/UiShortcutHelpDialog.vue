<script setup lang="ts">
import { onUnmounted, watch } from "vue";
import UiButton from "../primitives/UiButton.vue";

export interface ShortcutBinding {
  action: string;
  keys: ReadonlyArray<string>;
}

const open = defineModel<boolean>("open", { default: true });

defineProps<{
  title?: string;
  bindings: ReadonlyArray<ShortcutBinding>;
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
  <section v-if="open" class="ui-shortcut-dialog" role="dialog" :aria-label="title || '快捷键速查'">
    <header class="ui-endpoint-head">
      <strong>{{ title || "键盘快捷键速查" }}</strong>
      <UiButton size="sm" variant="ghost" @click="open = false">关闭</UiButton>
    </header>
    <div v-for="item in bindings" :key="item.action" class="ui-endpoint-head" style="font-size: var(--ui-font-caption)">
      <span>{{ item.action }}</span>
      <span class="ui-actions" style="gap: 4px">
        <kbd v-for="(k, idx) in item.keys" :key="k + idx" class="ui-kbd">{{ k }}</kbd>
      </span>
    </div>
  </section>
</template>
