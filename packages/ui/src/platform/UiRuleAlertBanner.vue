<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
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
</script>

<template>
  <div class="ui-rule-alert" :data-severity="severity" role="alert">
    <div style="display: grid; gap: 2px">
      <strong>{{ ruleName }}</strong>
      <span style="font-size: var(--ui-font-caption)">{{ message }}</span>
    </div>
    <UiButton size="sm" variant="secondary" @click="emit('acknowledge')">{{ ackText }}</UiButton>
  </div>
</template>
