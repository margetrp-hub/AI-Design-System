<script setup lang="ts">
import { computed, ref } from "vue";
import UiCopyButton from "../primitives/UiCopyButton.vue";

const props = withDefaults(
  defineProps<{
    code: string;
    language?: string;
    title?: string;
    collapsible?: boolean;
    maxLines?: number;
    showLineNumbers?: boolean;
    copyLabel?: string;
  }>(),
  {
    language: "text",
    collapsible: true,
    maxLines: 14,
    showLineNumbers: true,
    copyLabel: "复制代码",
  },
);

const lines = computed(() => props.code.split(/\r?\n/));
const isLong = computed(() => props.collapsible && lines.value.length > props.maxLines);
const expanded = ref(false);
const visibleLines = computed(() =>
  isLong.value && !expanded.value
    ? lines.value.slice(0, props.maxLines)
    : lines.value,
);
</script>

<template>
  <section class="ui-code-block" :aria-label="title || `${language} 代码块`">
    <header class="ui-code-block-head">
      <div class="ui-code-block-meta">
        <span class="ui-code-block-lang">{{ language }}</span>
        <span v-if="title" class="ui-code-block-title">{{ title }}</span>
      </div>
      <div class="ui-actions">
        <slot name="actions" />
        <UiCopyButton :text="code" :label="copyLabel" />
      </div>
    </header>
    <pre
      class="ui-code-block-pre"
      :data-collapsed="isLong && !expanded ? 'true' : undefined"
    ><code><span class="ui-code-block-lines"><span v-for="(line, idx) in visibleLines" :key="idx" class="ui-code-block-line"><span v-if="showLineNumbers" class="ui-code-block-num" aria-hidden="true">{{ idx + 1 }}</span><span>{{ line || " " }}</span></span></span></code></pre>
    <button
      v-if="isLong"
      type="button"
      class="ui-code-block-toggle"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      {{ expanded ? "收起代码" : `展开全部 (${lines.length} 行)` }}
    </button>
  </section>
</template>
