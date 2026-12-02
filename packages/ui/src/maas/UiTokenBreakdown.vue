<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    inputTokens: number;
    outputTokens: number;
    cachedTokens?: number;
    label?: string;
  }>(),
  {
    cachedTokens: 0,
    label: "Token 用量构成",
  },
);

const total = computed(() =>
  Math.max(1, props.inputTokens + props.outputTokens + props.cachedTokens),
);
</script>

<template>
  <section class="ui-token-breakdown" :aria-label="label">
    <div class="ui-quota-numbers">
      <strong>{{ label }}</strong>
      <span>合计 {{ (inputTokens + outputTokens + cachedTokens).toLocaleString() }} tokens</span>
    </div>
    <div class="ui-token-bar" role="img" :aria-label="`${label} 分布条`">
      <span
        :style="{
          width: `${(inputTokens / total) * 100}%`,
          background: 'var(--ui-category-blue-solid)',
        }"
      />
      <span
        :style="{
          width: `${(outputTokens / total) * 100}%`,
          background: 'var(--ui-category-teal-solid)',
        }"
      />
      <span
        v-if="cachedTokens > 0"
        :style="{
          width: `${(cachedTokens / total) * 100}%`,
          background: 'var(--ui-category-amber-solid)',
        }"
      />
    </div>
    <div class="ui-model-meta">
      <span>输入：{{ inputTokens.toLocaleString() }}</span>
      <span>输出：{{ outputTokens.toLocaleString() }}</span>
      <span v-if="cachedTokens > 0">缓存命中：{{ cachedTokens.toLocaleString() }}</span>
    </div>
  </section>
</template>
