<script setup lang="ts">
import { computed, ref } from "vue";
import UiButton from "../primitives/UiButton.vue";

export interface AgentPlanStep {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error" | "skipped";
  detail?: string;
}

const props = withDefaults(
  defineProps<{
    title?: string;
    steps: ReadonlyArray<AgentPlanStep>;
    collapsible?: boolean;
    defaultExpanded?: boolean;
  }>(),
  {
    title: "执行计划",
    collapsible: true,
    defaultExpanded: true,
  },
);

const expanded = ref(props.defaultExpanded);
const doneCount = computed(
  () => props.steps.filter((s) => s.status === "done").length,
);

const statusMarks: Record<AgentPlanStep["status"], string> = {
  pending: "○",
  running: "●",
  done: "✓",
  error: "!",
  skipped: "–",
};
</script>

<template>
  <section class="ui-agent-plan" :aria-label="title">
    <header class="ui-agent-plan-head">
      <div>
        <h3 class="ui-agent-plan-title">{{ title }}</h3>
      </div>
      <div class="ui-actions">
        <span class="ui-agent-plan-progress"
          >已完成 {{ doneCount }} / {{ steps.length }}</span
        >
        <UiButton
          v-if="collapsible"
          variant="ghost"
          size="sm"
          :aria-expanded="expanded"
          @click="expanded = !expanded"
        >
          {{ expanded ? "收起" : "展开" }}
        </UiButton>
      </div>
    </header>
    <ol v-if="!collapsible || expanded" class="ui-agent-plan-list">
      <li
        v-for="step in steps"
        :key="step.id"
        class="ui-agent-plan-step"
        :data-status="step.status"
      >
        <span aria-hidden="true">{{ statusMarks[step.status] }}</span>
        <div>
          <span>{{ step.label }}</span>
          <span v-if="step.detail" class="ui-agent-plan-detail">{{
            step.detail
          }}</span>
        </div>
      </li>
    </ol>
  </section>
</template>
