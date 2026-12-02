<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    label: string;
    available: string | number;
    frozen?: string | number;
    currency?: string;
    lowThresholdHint?: string;
  }>(),
  { currency: "CNY" },
);

const emit = defineEmits<{ topUp: [] }>();
</script>

<template>
  <article class="ui-balance-card" :aria-label="label">
    <header class="ui-endpoint-head">
      <span style="font-size: var(--ui-font-caption); color: var(--ui-muted)">{{ label }}</span>
      <UiButton size="sm" variant="primary" @click="emit('topUp')">充值额度</UiButton>
    </header>
    <div class="ui-balance-amount">
      {{ available }} <small style="font-size: 0.5em; color: var(--ui-muted)">{{ currency }}</small>
    </div>
    <div class="ui-model-meta">
      <span v-if="frozen !== undefined">冻结中：{{ frozen }} {{ currency }}</span>
      <span v-if="lowThresholdHint">{{ lowThresholdHint }}</span>
    </div>
  </article>
</template>
