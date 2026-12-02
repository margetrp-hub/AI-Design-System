<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

defineProps<{
  resource: string;
  percentUsed: number;
  ctaLabel?: string;
}>();

const emit = defineEmits<{ upgrade: [] }>();
</script>

<template>
  <div class="ui-quota-strip" role="status">
    <span>
      <strong>{{ resource }}</strong> 配额已使用 <strong>{{ percentUsed }}%</strong>
    </span>
    <UiButton size="sm" variant="secondary" @click="emit('upgrade')">{{ ctaLabel || "扩容配额" }}</UiButton>
  </div>
</template>
