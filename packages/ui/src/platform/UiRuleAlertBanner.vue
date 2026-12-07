<script setup lang="ts">
/**
 * @deprecated 规则告警横幅薄壳；新场景推荐直接使用 `<UiAlert>` 搭配 `#action` 插槽。
 */
import { computed } from "vue";
import UiAlert from "../data/UiAlert.vue";
import UiButton from "../primitives/UiButton.vue";

const props = withDefaults(
  defineProps<{
    ruleName: string;
    message: string;
    severity?: "info" | "warning" | "critical";
    ackText?: string;
  }>(),
  {
    severity: "info",
    ackText: "确认知悉",
  },
);

const emit = defineEmits<{ acknowledge: [] }>();
const alertTone = computed(() =>
  props.severity === "critical" ? "danger" : props.severity,
);
</script>

<template>
  <!-- @deprecated 推荐直接使用 <UiAlert> -->
  <UiAlert
    :title="ruleName"
    :description="message"
    :tone="alertTone"
    :data-severity="severity"
    role="alert"
  >
    <slot />
    <template #action>
      <slot name="action">
        <UiButton size="sm" variant="secondary" @click="emit('acknowledge')">{{ ackText }}</UiButton>
      </slot>
    </template>
  </UiAlert>
</template>
