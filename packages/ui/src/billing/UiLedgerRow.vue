<script setup lang="ts">
defineProps<{
  id: string;
  summary: string;
  direction: "in" | "out";
  amount: string;
  balanceAfter?: string;
  timestamp: string;
}>();
</script>

<template>
  <div class="ui-ledger-row">
    <div>
      <strong>{{ summary }}</strong>
      <div style="font-size: 11.5px; color: var(--ui-muted)">{{ id }} · {{ timestamp }}</div>
    </div>
    <div style="text-align: right; font-family: var(--ui-font-mono)">
      <strong :style="{ color: direction === 'in' ? 'var(--ui-success)' : 'var(--ui-text)' }">
        {{ direction === "in" ? "+" : "-" }}{{ amount }}
      </strong>
      <div v-if="balanceAfter" style="font-size: 11.5px; color: var(--ui-muted)">余 {{ balanceAfter }}</div>
    </div>
  </div>
</template>
