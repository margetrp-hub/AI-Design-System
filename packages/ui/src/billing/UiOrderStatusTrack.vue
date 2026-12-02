<script setup lang="ts">
export interface OrderStage {
  id: string;
  label: string;
  time?: string;
  status: "done" | "current" | "pending";
}

defineProps<{
  orderNo: string;
  stages: ReadonlyArray<OrderStage>;
}>();
</script>

<template>
  <section class="ui-order-track" :aria-label="`订单 ${orderNo} 进度`">
    <strong style="margin-right: 6px">#{{ orderNo }}</strong>
    <template v-for="(stage, idx) in stages" :key="stage.id">
      <span
        class="ui-badge"
        :data-tone="stage.status === 'done' ? 'success' : stage.status === 'current' ? 'info' : 'neutral'"
      >
        {{ stage.label }}{{ stage.time ? ` (${stage.time})` : "" }}
      </span>
      <span v-if="idx < stages.length - 1" aria-hidden="true" style="color: var(--ui-muted)">→</span>
    </template>
  </section>
</template>
