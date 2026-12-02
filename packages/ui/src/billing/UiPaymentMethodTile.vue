<script setup lang="ts">
withDefaults(
  defineProps<{
    brand: string;
    last4?: string;
    expiresAt?: string;
    selected?: boolean;
    isDefault?: boolean;
  }>(),
  { selected: false, isDefault: false },
);

const emit = defineEmits<{ select: [] }>();
</script>

<template>
  <button
    type="button"
    class="ui-payment-tile"
    :aria-pressed="selected"
    style="width: 100%; cursor: pointer; text-align: left"
    @click="emit('select')"
  >
    <div class="ui-actions">
      <strong>{{ brand }}</strong>
      <code v-if="last4" style="font-size: 12px; color: var(--ui-muted)">•••• {{ last4 }}</code>
      <span v-if="isDefault" class="ui-badge" data-tone="info">默认方式</span>
    </div>
    <small v-if="expiresAt" style="color: var(--ui-muted)">有效期 {{ expiresAt }}</small>
  </button>
</template>
