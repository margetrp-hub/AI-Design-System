<script setup lang="ts">
/**
 * @deprecated 运维故障通告区块薄壳；新场景推荐直接使用 `<UiAlert tone="danger" live>` 搭配 `#action` 插槽。
 */
import UiAlert from "../data/UiAlert.vue";
import UiButton from "../primitives/UiButton.vue";

defineProps<{
  incidentId: string;
  title: string;
  impact: string;
  startedAt: string;
}>();

const emit = defineEmits<{ viewStatus: [id: string] }>();
</script>

<template>
  <!-- @deprecated 推荐直接使用 <UiAlert tone="danger" live> -->
  <UiAlert
    as="aside"
    tone="danger"
    live
    :aria-label="title"
    :title="`${title} (${incidentId})`"
    :description="`影响范围：${impact} · 开始时间 ${startedAt}`"
  >
    <slot />
    <template #action>
      <slot name="action">
        <UiButton size="sm" variant="danger" @click="emit('viewStatus', incidentId)">查看通告</UiButton>
      </slot>
    </template>
  </UiAlert>
</template>
