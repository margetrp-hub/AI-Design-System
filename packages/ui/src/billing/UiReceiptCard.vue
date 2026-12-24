<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

defineProps<{
  receiptNo: string;
  merchant: string;
  paidAt: string;
  amount: string;
  method?: string;
}>();

const emit = defineEmits<{ print: [] }>();
</script>

<template>
  <article class="ui-receipt-card" :aria-label="receiptNo">
    <header class="ui-endpoint-head">
      <strong>电子凭证 #{{ receiptNo }}</strong>
      <span class="ui-badge" data-tone="success">已核验</span>
    </header>
    <div class="ui-model-meta">
      <span>收款方：{{ merchant }}</span>
      <span>时间：{{ paidAt }}</span>
      <span v-if="method">渠道：{{ method }}</span>
    </div>
    <footer class="ui-endpoint-head" style="border-top: 1px dashed var(--ui-border); padding-top: var(--ui-space-2)">
      <strong style="font-family: var(--ui-font-mono)">实付 {{ amount }}</strong>
      <UiButton size="sm" variant="ghost" @click="emit('print')">导出回执</UiButton>
    </footer>
  </article>
</template>
