<script setup lang="ts">
const query = defineModel<string>("query", { default: "" });

withDefaults(
  defineProps<{
    placeholder?: string;
    shortcutHint?: string;
    label?: string;
  }>(),
  {
    placeholder: "搜索或输入指令…",
    shortcutHint: "Ctrl K",
    label: "命令检索",
  },
);

const emit = defineEmits<{ submit: [query: string] }>();

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape" && query.value) {
    event.preventDefault();
    query.value = "";
  }
}
</script>

<template>
  <form class="ui-search-cmdbar" @submit.prevent="emit('submit', query)">
    <input
      v-model="query"
      type="search"
      :placeholder="placeholder"
      :aria-label="label"
      @keydown="onKeyDown"
    />
    <kbd v-if="shortcutHint" class="ui-kbd">{{ shortcutHint }}</kbd>
  </form>
</template>
