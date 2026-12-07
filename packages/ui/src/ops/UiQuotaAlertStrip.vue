<script setup lang="ts">
/**
 * @deprecated 配额告警提示条薄壳；新场景推荐直接使用 `<UiAlert compact live>` 搭配 `#action` 插槽。
 */
import { computed } from "vue";
import UiAlert from "../data/UiAlert.vue";
import UiButton from "../primitives/UiButton.vue";

const props = defineProps<{
  resource: string;
  percentUsed: number;
  ctaLabel?: string;
}>();

const emit = defineEmits<{ upgrade: [] }>();
const alertTone = computed(() => (props.percentUsed >= 85 ? "warning" : "neutral"));
</script>

<template>
  <!-- @deprecated 推荐直接使用 <UiAlert compact live> -->
  <UiAlert
    compact
    live
    :tone="alertTone"
    :title="`${resource} 配额已使用 ${percentUsed}%`"
  >
    <template #title>
      <strong>{{ resource }}</strong> 配额已使用 <strong>{{ percentUsed }}%</strong>
    </template>
    <slot />
    <template #action>
      <slot name="action">
        <UiButton size="sm" variant="secondary" @click="emit('upgrade')">{{ ctaLabel || "扩容配额" }}</UiButton>
      </slot>
    </template>
  </UiAlert>
</template>
