<script setup lang="ts">
import { computed } from "vue";
import UiButton from "../primitives/UiButton.vue";

export interface ApprovalDetail {
  label: string;
  value: string;
}

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    risk?: "low" | "medium" | "high";
    status?: "pending" | "approved" | "rejected" | "expired";
    details?: ReadonlyArray<ApprovalDetail>;
    approveLabel?: string;
    rejectLabel?: string;
    busy?: boolean;
    resolvedNote?: string;
  }>(),
  {
    risk: "medium",
    status: "pending",
    details: () => [],
    approveLabel: "确认执行",
    rejectLabel: "暂不执行",
    busy: false,
  },
);

const emit = defineEmits<{ approve: []; reject: [] }>();

const riskLabel = computed(() =>
  props.risk === "high" ? "高风险操作" : props.risk === "low" ? "低风险操作" : "需确认操作",
);

const statusText = computed(() => {
  if (props.resolvedNote) return props.resolvedNote;
  if (props.status === "approved") return "已确认并交由服务执行";
  if (props.status === "rejected") return "已拒绝该操作";
  if (props.status === "expired") return "该确认请求已过期";
  return "";
});
</script>

<template>
  <section
    class="ui-approval-card"
    :data-risk="risk"
    :data-status="status"
    :aria-label="title"
  >
    <header class="ui-approval-head">
      <h3 class="ui-approval-title">{{ title }}</h3>
      <span class="ui-approval-risk">{{ riskLabel }}</span>
    </header>
    <p v-if="description" class="ui-approval-desc">{{ description }}</p>
    <dl v-if="details.length" class="ui-approval-details">
      <div v-for="(item, idx) in details" :key="idx">
        <dt>{{ item.label }}</dt>
        <dd>{{ item.value }}</dd>
      </div>
    </dl>
    <div v-if="status === 'pending'" class="ui-approval-actions">
      <UiButton
        :variant="risk === 'high' ? 'danger' : 'primary'"
        size="sm"
        :loading="busy"
        :disabled="busy"
        @click="emit('approve')"
      >
        {{ approveLabel }}
      </UiButton>
      <UiButton
        variant="secondary"
        size="sm"
        :disabled="busy"
        @click="emit('reject')"
      >
        {{ rejectLabel }}
      </UiButton>
    </div>
    <p v-else class="ui-approval-resolved" role="status">
      {{ statusText }}
    </p>
  </section>
</template>
