<script setup lang="ts">
const amount = defineModel<string>("amount", { default: "" });

withDefaults(
  defineProps<{
    currencySymbol?: string;
    label?: string;
    placeholder?: string;
  }>(),
  {
    currencySymbol: "¥",
    label: "金额",
    placeholder: "0.00",
  },
);
</script>

<template>
  <label class="ui-currency-input" :aria-label="label">
    <span style="color: var(--ui-muted); font-weight: 600">{{ currencySymbol }}</span>
    <input
      v-model="amount"
      type="text"
      inputmode="decimal"
      :placeholder="placeholder"
      :aria-label="label"
    />
  </label>
</template>
