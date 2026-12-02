<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

export interface AgentQueueItem {
  id: string;
  agent: string;
  task: string;
  status: "queued" | "running" | "approval" | "done" | "error";
  elapsed?: string;
}

withDefaults(
  defineProps<{
    title?: string;
    items: ReadonlyArray<AgentQueueItem>;
  }>(),
  { title: "并发 Agent 任务队列" },
);

const emit = defineEmits<{ select: [id: string] }>();

const statusLabel = {
  queued: "排队中",
  running: "执行中",
  approval: "待审批",
  done: "已完成",
  error: "异常",
} as const;

const statusTone = {
  queued: "neutral",
  running: "info",
  approval: "warning",
  done: "success",
  error: "danger",
} as const;
</script>

<template>
  <section class="ui-agent-queue" :aria-label="title">
    <header class="ui-agent-queue-head">
      <span>{{ title }}</span>
      <span class="ui-badge" data-tone="neutral">{{ items.length }} 项</span>
    </header>
    <ul class="ui-agent-queue-list">
      <li
        v-for="item in items"
        :key="item.id"
        class="ui-agent-queue-item"
        :data-status="item.status"
      >
        <div>
          <strong>{{ item.agent }}</strong> · <span>{{ item.task }}</span>
          <small v-if="item.elapsed" style="margin-left: 8px; color: var(--ui-muted)">{{ item.elapsed }}</small>
        </div>
        <div class="ui-actions">
          <span class="ui-badge" :data-tone="statusTone[item.status]">{{ statusLabel[item.status] }}</span>
          <UiButton size="sm" variant="ghost" @click="emit('select', item.id)">查看</UiButton>
        </div>
      </li>
    </ul>
  </section>
</template>
