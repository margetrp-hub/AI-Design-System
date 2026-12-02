<script setup lang="ts">
import { computed, ref } from "vue";
import UiButton from "../primitives/UiButton.vue";

const props = withDefaults(
  defineProps<{
    before: string;
    after: string;
    beforeLabel?: string;
    afterLabel?: string;
    view?: "split" | "unified";
    title?: string;
  }>(),
  {
    beforeLabel: "变更前",
    afterLabel: "变更后",
    view: "split",
    title: "文本差异对比",
  },
);

const currentView = ref(props.view);

const diff = computed(() => {
  const oldLines = props.before.split(/\r?\n/);
  const newLines = props.after.split(/\r?\n/);
  const oldSet = new Set(oldLines);
  const newSet = new Set(newLines);
  const removed = oldLines.map((text) => ({
    kind: newSet.has(text) ? ("same" as const) : ("remove" as const),
    text,
  }));
  const added = newLines.map((text) => ({
    kind: oldSet.has(text) ? ("same" as const) : ("add" as const),
    text,
  }));
  const addCount = added.filter((l) => l.kind === "add").length;
  const removeCount = removed.filter((l) => l.kind === "remove").length;
  return { removed, added, addCount, removeCount };
});
</script>

<template>
  <section class="ui-diff" :aria-label="title">
    <header class="ui-diff-head">
      <div class="ui-actions">
        <strong>{{ title }}</strong>
        <span class="ui-diff-stats">
          <span style="color: var(--ui-success)">+{{ diff.addCount }}</span>
          <span style="color: var(--ui-danger)">-{{ diff.removeCount }}</span>
        </span>
      </div>
      <div class="ui-actions">
        <UiButton
          size="sm"
          :variant="currentView === 'split' ? 'primary' : 'ghost'"
          @click="currentView = 'split'"
        >
          双栏
        </UiButton>
        <UiButton
          size="sm"
          :variant="currentView === 'unified' ? 'primary' : 'ghost'"
          @click="currentView = 'unified'"
        >
          合并
        </UiButton>
      </div>
    </header>
    <div class="ui-diff-grid" :data-view="currentView">
      <pre class="ui-diff-pane" :aria-label="beforeLabel"><code><span v-for="(line, idx) in diff.removed" :key="`r-${idx}`" class="ui-diff-line" :data-kind="line.kind">{{ line.kind === "remove" ? "- " : "  " }}{{ line.text }}</span></code></pre>
      <pre class="ui-diff-pane" :aria-label="afterLabel"><code><span v-for="(line, idx) in diff.added" :key="`a-${idx}`" class="ui-diff-line" :data-kind="line.kind">{{ line.kind === "add" ? "+ " : "  " }}{{ line.text }}</span></code></pre>
    </div>
  </section>
</template>
