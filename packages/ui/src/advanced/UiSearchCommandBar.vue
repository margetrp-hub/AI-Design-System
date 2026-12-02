<script setup lang="ts">
const query = defineModel<string>("query", { default: "" });

withDefaults(
  defineProps<{
    placeholder?: string;
    shortcutHint?: string;
    label?: string;
  }>(),
  {
    placeholder: "搜索命令、组件或资源…",
    shortcutHint: "Ctrl K",
    label: "全局命令检索",
  },
);

const emit = defineEmits<{ submit: [query: string] }>();
</script>

<template>
  <form class="ui-search-cmdbar" @submit.prevent="emit('submit', query)">
    <input
      v-model="query"
      type="search"
      :placeholder="placeholder"
      :aria-label="label"
    />
    <kbd v-if="shortcutHint" class="ui-kbd">{{ shortcutHint }}</kbd>
  </form>
</template>
