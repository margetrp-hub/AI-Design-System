<script setup lang="ts">
import { ref } from "vue";
import UiButton from "../primitives/UiButton.vue";

const model = defineModel<"up" | "down" | null>({ default: null });

const props = withDefaults(
  defineProps<{
    reasons?: ReadonlyArray<string>;
    followUps?: ReadonlyArray<string>;
    showRegenerate?: boolean;
    label?: string;
  }>(),
  {
    reasons: () => ["内容不准确", "未命中上下文", "步骤不够清晰"],
    followUps: () => [],
    showRegenerate: true,
    label: "回答反馈与追问",
  },
);

const emit = defineEmits<{
  reason: [value: string];
  followUp: [text: string];
  regenerate: [];
}>();

const selectedReason = ref("");

function toggleVote(next: "up" | "down") {
  model.value = model.value === next ? null : next;
  if (model.value !== "down") {
    selectedReason.value = "";
  }
}

function chooseReason(item: string) {
  selectedReason.value = item;
  emit("reason", item);
}
</script>

<template>
  <div class="ui-msg-feedback" role="group" :aria-label="label">
    <div class="ui-msg-feedback-actions">
      <button
        type="button"
        class="ui-msg-feedback-chip"
        :aria-pressed="model === 'up'"
        @click="toggleVote('up')"
      >
        有帮助
      </button>
      <button
        type="button"
        class="ui-msg-feedback-chip"
        :aria-pressed="model === 'down'"
        @click="toggleVote('down')"
      >
        待改进
      </button>
      <UiButton
        v-if="showRegenerate"
        variant="ghost"
        size="sm"
        @click="emit('regenerate')"
      >
        重新生成
      </UiButton>
    </div>
    <div
      v-if="model === 'down' && props.reasons.length"
      class="ui-msg-feedback-reasons"
      aria-label="反馈原因"
    >
      <button
        v-for="item in props.reasons"
        :key="item"
        type="button"
        class="ui-msg-feedback-chip"
        :aria-pressed="selectedReason === item"
        @click="chooseReason(item)"
      >
        {{ item }}
      </button>
    </div>
    <div
      v-if="props.followUps.length"
      class="ui-msg-feedback-followups"
      aria-label="建议继续追问"
    >
      <button
        v-for="q in props.followUps"
        :key="q"
        type="button"
        class="ui-msg-feedback-chip"
        @click="emit('followUp', q)"
      >
        {{ q }}
      </button>
    </div>
  </div>
</template>
