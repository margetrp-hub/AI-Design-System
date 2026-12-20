<script setup lang="ts">
import { computed } from "vue";
import UiButton from "../primitives/UiButton.vue";
import UiProgress from "./UiProgress.vue";
import UiSkeleton from "./UiSkeleton.vue";

const props = withDefaults(
  defineProps<{
    status: "idle" | "pending" | "refreshing" | "success" | "error" | "cancelled";
    label: string;
    message?: string;
    progress?: number;
    retainContent?: boolean;
    cancellable?: boolean;
    cancelLabel?: string;
    retryLabel?: string;
    minHeight?: number | string;
  }>(),
  {
    retainContent: false,
    cancellable: false,
    cancelLabel: "取消等待",
    retryLabel: "重试加载",
  },
);

defineEmits<{ retry: []; cancel: [] }>();

const statusText = computed(() => {
  if (props.message) return props.message;
  if (props.status === "pending") return "加载中…";
  if (props.status === "refreshing") return "同步中…";
  if (props.status === "error") return "加载未完成，可重试。";
  if (props.status === "cancelled") return "已取消，可重新开始。";
  return "";
});

const showStatusRow = computed(
  () =>
    props.status !== "idle" &&
    (props.status !== "success" || Boolean(props.message)),
);

const rootStyle = computed(() =>
  props.minHeight !== undefined
    ? {
        "--ui-async-min-h":
          typeof props.minHeight === "number"
            ? `${props.minHeight}px`
            : props.minHeight,
      }
    : undefined,
);
</script>
<template>
  <section
    class="ui-async-state"
    :data-status="status"
    :style="rootStyle"
    :aria-label="label"
    :aria-busy="status === 'pending' || status === 'refreshing'"
  >
    <div v-if="showStatusRow" class="ui-async-status">
      <p :role="status === 'error' ? 'alert' : 'status'">{{ statusText }}</p>
      <UiButton
        v-if="(status === 'pending' || status === 'refreshing') && cancellable"
        size="sm"
        variant="ghost"
        @click="$emit('cancel')"
      >
        {{ cancelLabel }}
      </UiButton>
      <UiButton
        v-if="status === 'error' || status === 'cancelled'"
        size="sm"
        variant="secondary"
        @click="$emit('retry')"
      >
        {{ retryLabel }}
      </UiButton>
    </div>
    <UiProgress
      v-if="status === 'pending' || status === 'refreshing'"
      :label="label + '进度'"
      :value="progress"
    />
    <div class="ui-async-stage">
      <slot v-if="retainContent || status === 'success' || status === 'idle'" />
      <slot v-else-if="status === 'pending'" name="loading">
        <UiSkeleton :lines="3" />
      </slot>
      <slot v-if="status === 'error'" name="error" />
    </div>
  </section>
</template>
