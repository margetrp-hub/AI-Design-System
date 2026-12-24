<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

export interface PromptCompareVariant {
  id: string;
  title: string;
  model?: string;
  output: string;
  latencyMs?: number;
  tokens?: number;
}

const selected = defineModel<string>("selected", { default: "" });

withDefaults(
  defineProps<{
    variants: ReadonlyArray<PromptCompareVariant>;
    label?: string;
  }>(),
  { label: "输出对比评估" },
);
</script>

<template>
  <section class="ui-prompt-compare" :aria-label="label">
    <div class="ui-prompt-compare-grid">
      <article
        v-for="item in variants"
        :key="item.id"
        class="ui-prompt-compare-col"
        :data-selected="selected === item.id ? 'true' : undefined"
      >
        <header class="ui-endpoint-head">
          <strong>{{ item.title }}</strong>
          <span v-if="item.model" class="ui-badge" data-tone="neutral">{{ item.model }}</span>
        </header>
        <p style="margin: 0; white-space: pre-wrap; font-size: var(--ui-font-small)">{{ item.output }}</p>
        <div class="ui-model-meta">
          <span v-if="item.latencyMs !== undefined">耗时 {{ item.latencyMs }} ms</span>
          <span v-if="item.tokens !== undefined">{{ item.tokens }} tokens</span>
        </div>
        <div class="ui-actions">
          <UiButton
            size="sm"
            :variant="selected === item.id ? 'primary' : 'secondary'"
            @click="selected = item.id"
          >
            {{ selected === item.id ? "已选定" : "采纳此版本" }}
          </UiButton>
        </div>
      </article>
    </div>
  </section>
</template>
