<script setup lang="ts">
import UiProgress from "../data/UiProgress.vue";
import UiButton from "../primitives/UiButton.vue";

defineProps<{
  code: string;
  discountLabel: string;
  redeemed: number;
  total: number;
  expiresAt: string;
}>();

const emit = defineEmits<{ exportCodes: [] }>();
</script>

<template>
  <article class="ui-coupon-card" :aria-label="code">
    <header class="ui-endpoint-head">
      <div class="ui-actions">
        <strong>{{ code }}</strong>
        <span class="ui-badge" data-tone="accent">{{ discountLabel }}</span>
      </div>
      <small style="color: var(--ui-muted)">有效期至 {{ expiresAt }}</small>
    </header>
    <UiProgress label="核销进度" :value="redeemed" :max="Math.max(1, total)" />
    <div class="ui-endpoint-head">
      <small style="color: var(--ui-muted)">已领 {{ redeemed }} / {{ total }}</small>
      <UiButton size="sm" variant="ghost" @click="emit('exportCodes')">导出批次</UiButton>
    </div>
  </article>
</template>
