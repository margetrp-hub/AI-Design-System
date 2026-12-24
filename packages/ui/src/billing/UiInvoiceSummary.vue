<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

export interface InvoiceLine {
  label: string;
  amount: string;
}

withDefaults(
  defineProps<{
    invoiceNo: string;
    period: string;
    total: string;
    status?: "paid" | "due" | "overdue" | "draft";
    lines?: ReadonlyArray<InvoiceLine>;
  }>(),
  { status: "due", lines: () => [] },
);

const emit = defineEmits<{ download: [] }>();
</script>

<template>
  <article class="ui-invoice-summary" :aria-label="invoiceNo">
    <header class="ui-endpoint-head">
      <div>
        <strong>{{ invoiceNo }}</strong>
        <small style="margin-left: 8px; color: var(--ui-muted)">{{ period }}</small>
      </div>
      <span
        class="ui-badge"
        :data-tone="status === 'paid' ? 'success' : status === 'overdue' ? 'danger' : status === 'due' ? 'warning' : 'neutral'"
      >
        {{ status === "paid" ? "已结清" : status === "overdue" ? "已逾期" : status === "due" ? "待支付" : "草稿" }}
      </span>
    </header>
    <div v-for="line in lines" :key="line.label" class="ui-endpoint-head" style="font-size: var(--ui-font-caption)">
      <span style="color: var(--ui-muted)">{{ line.label }}</span>
      <span style="font-family: var(--ui-font-mono)">{{ line.amount }}</span>
    </div>
    <footer class="ui-endpoint-head" style="border-top: 1px solid var(--ui-border); padding-top: var(--ui-space-2)">
      <strong>应付合计 {{ total }}</strong>
      <UiButton size="sm" variant="secondary" @click="emit('download')">下载账单</UiButton>
    </footer>
  </article>
</template>
