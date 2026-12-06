<script setup lang="ts">
import { computed } from "vue";
import { useUiLocale } from "../core/theme";

export type TaskLifecycleStatus =
  | "ready"
  | "queued"
  | "running"
  | "succeeded"
  | "failed"
  | "unknown"
  | "manual"
  | "interrupted";

const props = defineProps<{
  status: TaskLifecycleStatus;
  label?: string;
  nextAction?: string;
  evidence?: string;
}>();

const emit = defineEmits<{
  (e: "action"): void;
}>();

const { t } = useUiLocale();
const resolvedLabel = computed(() => props.label ?? t(`taskLifecycle.${props.status}`));
</script>

<template>
  <span class="ui-task-lifecycle" :data-status="status" role="status">
    <span class="ui-task-lifecycle-dot" aria-hidden="true" />
    <span class="ui-task-lifecycle-label">{{ resolvedLabel }}</span>
    <code v-if="evidence" class="ui-task-lifecycle-evidence">{{ evidence }}</code>
    <button
      v-if="nextAction"
      type="button"
      class="ui-task-lifecycle-action"
      @click="emit('action')"
    >
      {{ nextAction }}
    </button>
  </span>
</template>
