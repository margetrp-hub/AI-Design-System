<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    id: string;
    title: string;
    nodeType: string;
    status?: "idle" | "running" | "done" | "error";
    durationMs?: number;
  }>(),
  { status: "idle" },
);

const emit = defineEmits<{ inspect: [id: string] }>();
</script>

<template>
  <article class="ui-workflow-node" :data-status="status" :aria-label="title">
    <header class="ui-endpoint-head">
      <div class="ui-actions">
        <span class="ui-badge" data-tone="neutral">{{ nodeType }}</span>
        <strong>{{ title }}</strong>
      </div>
      <span
        class="ui-badge"
        :data-tone="status === 'done' ? 'success' : status === 'running' ? 'info' : status === 'error' ? 'danger' : 'neutral'"
      >
        {{ status === "done" ? "完成" : status === "running" ? "运行" : status === "error" ? "失败" : "待执行" }}
      </span>
    </header>
    <div class="ui-endpoint-head">
      <small style="color: var(--ui-muted)">{{ durationMs !== undefined ? `耗时 ${durationMs} ms` : "未触发" }}</small>
      <UiButton size="sm" variant="ghost" @click="emit('inspect', id)">节点配置</UiButton>
    </div>
  </article>
</template>
