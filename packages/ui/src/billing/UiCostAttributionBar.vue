<script setup lang="ts">
import { computed } from "vue";

export interface CostSlice {
  label: string;
  amount: number;
  colorToken?: string;
}

const props = withDefaults(
  defineProps<{
    title?: string;
    slices: ReadonlyArray<CostSlice>;
    currency?: string;
  }>(),
  { title: "成本归因拆分", currency: "CNY" },
);

const total = computed(() =>
  Math.max(0.01, props.slices.reduce((sum, item) => sum + item.amount, 0)),
);

const fallbackColors = [
  "var(--ui-category-blue-solid)",
  "var(--ui-category-teal-solid)",
  "var(--ui-category-violet-solid)",
  "var(--ui-category-amber-solid)",
];
</script>

<template>
  <section class="ui-cost-bar" :aria-label="title">
    <header class="ui-endpoint-head">
      <strong>{{ title }}</strong>
      <span style="font-family: var(--ui-font-mono)">
        {{ slices.reduce((s, i) => s + i.amount, 0).toLocaleString() }} {{ currency }}
      </span>
    </header>
    <div class="ui-token-bar" role="img" :aria-label="`${title} 比例`">
      <span
        v-for="(item, idx) in slices"
        :key="item.label"
        :style="{
          width: `${(item.amount / total) * 100}%`,
          background: item.colorToken || fallbackColors[idx % fallbackColors.length],
        }"
      />
    </div>
    <div class="ui-model-meta">
      <span v-for="item in slices" :key="item.label">
        {{ item.label }}：{{ item.amount.toLocaleString() }} {{ currency }}
      </span>
    </div>
  </section>
</template>
