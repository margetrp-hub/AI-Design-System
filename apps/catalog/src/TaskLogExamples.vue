<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import "@ai-design-system/styles/ai.css";
import "@ai-design-system/styles/effects.css";
import "./assets.css";
import {
  UiTaskLog,
  UiCommandDock,
  UiButton,
  UiSelect,
  UiBadge,
} from "@ai-design-system/ui";
import {
  createTaskLogSession,
  type TaskLogSnapshot,
} from "@ai-design-system/stream";
import { createDemoTransport } from "../../../examples/shared/demo-stream";

const demo = createDemoTransport();
const shell = ref("mac"),
  fault = ref("none");
const task = ref<TaskLogSnapshot>({
  runId: "",
  status: "idle",
  connection: "idle",
  entries: [],
  cursor: 0,
  discarded: 0,
  error: "",
  cancelling: false,
});
const session = createTaskLogSession({
  fetcher: demo.fetcher,
  url: "/__design-demo/tasks",
  onChange: (value) => (task.value = value),
});
function run() {
  void session.start({ fault: fault.value });
}
onBeforeUnmount(() => {
  session.destroy();
  demo.destroy();
});
</script>
<template>
  <div class="asset-stack">
    <div class="catalog-subbar">
      <h2 class="catalog-subbar-title">双终端 SSE 任务流</h2>
      <UiBadge tone="info">浏览器模拟</UiBadge>
    </div>
    <div class="asset-toolbar" data-demo-names="UiCommandDock">
      <UiCommandDock
        v-model="shell"
        label="终端外观"
        :items="[
          { id: 'mac', label: 'macOS Terminal', symbol: '●' },
          { id: 'windows', label: 'Windows Terminal', symbol: '⊞' },
        ]"
      /><UiSelect
        v-model="fault"
        label="恢复场景"
        :disabled="task.status === 'running' || task.status === 'unknown'"
        :options="[
          { value: 'none', label: '正常任务' },
          { value: 'disconnect', label: '中途断开连接' },
          { value: 'failure', label: '任务主动失败' },
        ]"
      /><UiButton
        :disabled="task.status === 'running' || task.status === 'unknown'"
        @click="run"
        >开始检查</UiButton
      >
    </div>
    <UiTaskLog
      data-demo-names="UiTaskLog"
      :entries="task.entries"
      :shell="shell as 'mac' | 'windows'"
      title="CraftUI / inspect"
      :status="task.status"
      :connection="task.connection"
      :run-id="task.runId"
      :error="task.error"
      :discarded="task.discarded"
      :cancelling="task.cancelling"
      :can-cancel="['running', 'unknown'].includes(task.status)"
      :can-resume="['paused', 'disconnected'].includes(task.connection)"
      :can-pause="task.connection === 'live'"
      :can-retry="
        ['success', 'failed', 'cancelled'].includes(task.status) &&
        task.connection === 'idle'
      "
      @cancel="session.cancel"
      @resume="session.resume"
      @pause="session.pause"
      @retry="run"
    />
  </div>
</template>
