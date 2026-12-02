<script setup lang="ts">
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
