<script setup lang="ts">
import { computed, ref } from "vue";
import UiButton from "../primitives/UiButton.vue";
import UiCopyButton from "../primitives/UiCopyButton.vue";

export interface CodeSnippetTab {
  id: string;
  label: string;
  code: string;
}

const props = withDefaults(
  defineProps<{
    title?: string;
    snippets: ReadonlyArray<CodeSnippetTab>;
  }>(),
  { title: "SDK 调用示例" },
);

const activeId = ref(props.snippets[0]?.id || "");
const current = computed(
  () => props.snippets.find((s) => s.id === activeId.value) ?? props.snippets[0],
);
</script>

<template>
  <section class="ui-curl-preview" :aria-label="title">
    <header class="ui-endpoint-head">
      <strong>{{ title }}</strong>
      <div class="ui-actions">
        <UiButton
          v-for="tab in snippets"
          :key="tab.id"
          size="sm"
          :variant="current?.id === tab.id ? 'primary' : 'ghost'"
          @click="activeId = tab.id"
        >
          {{ tab.label }}
        </UiButton>
        <UiCopyButton v-if="current" :text="current.code" label="复制示例" />
      </div>
    </header>
    <pre v-if="current" class="ui-curl-pre"><code>{{ current.code }}</code></pre>
  </section>
</template>
