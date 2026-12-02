<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  title: string;
  ledgerTotal: number;
  statementTotal: number;
  currency?: string;
  period?: string;
}>();

const diff = computed(() => Number((props.ledgerTotal - props.statementTotal).toFixed(2)));
const matched = computed(() => Math.abs(diff.value) < 0.005);
</script>

<template>
  <article class="ui-reconcile-diff" :data-matched="matched ? 'true' : 'false'" :aria-label="title">
    <header class="ui-endpoint-head">
      <div class="ui-actions">
        <strong>{{ title }}</strong>
        <small v-if="period" style="color: var(--ui-muted)">{{ period }}</small>
      </div>
      <span class="ui-badge" :data-tone="matched ? 'success' : 'warning'">
        {{ matched ? "平账一致" : `差额 ${diff > 0 ? '+' : ''}${diff} ${currency || 'CNY'}` }}
      </span>
    </header>
    <div class="ui-model-meta">
      <span>系统账面：{{ ledgerTotal.toLocaleString() }} {{ currency || "CNY" }}</span>
      <span>对账单：{{ statementTotal.toLocaleString() }} {{ currency || "CNY" }}</span>
    </div>
  </article>
</template>
