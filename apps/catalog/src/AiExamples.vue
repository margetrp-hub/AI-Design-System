<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from "vue";
import "@ai-design-system/styles/ai.css";
import {
  UiAiComposer,
  UiAiSuggestion,
  UiGhostInput,
  UiToolActivity,
  UiButton,
  UiTextarea,
  UiSwitch,
  UiBadge,
  UiCopyButton,
  UiSkeleton,
  UiTransition,
} from "@ai-design-system/ui";
import { openSse } from "@ai-design-system/stream";
import { createDemoTransport } from "../../../examples/shared/demo-stream";
import { pushWorkshopUndo } from "./workshop-context";

const demo = createDemoTransport();
const prompt = ref("帮我改善这段介绍的表达"),
  output = ref(""),
  status = ref<"idle" | "running" | "success" | "error" | "unknown" | "paused">(
    "idle",
  ),
  fault = ref(false),
  cursor = ref(0),
  runId = ref(""),
  error = ref(""),
  feed = ref<HTMLElement>(),
  following = ref(true),
  suggestion = ref(false),
  applied = ref(false);
const documentText = ref("这是我们的组件库。可以选择组件和换颜色。"),
  ghostCommand = ref("请帮我润色"),
  ghostAcceptedNote = ref(""),
  previous = ref(""),
  proposal =
    "一套共享基础，多套视觉语言。按需组合布局、字体与材质。";
const busy = computed(() => status.value === "running");
let controller: AbortController | undefined;
const caption = computed(() =>
  status.value === "unknown"
    ? "连接中断，已收内容保留，可沿游标恢复。"
    : status.value === "paused"
      ? "已停止生成，提问草稿保留。"
      : status.value === "success"
        ? "生成完成。"
        : status.value === "error"
          ? error.value
          : "浏览器模拟流",
);
function scrollState() {
  const el = feed.value;
  if (el)
    following.value = el.scrollHeight - el.clientHeight - el.scrollTop < 40;
}
async function latest() {
  await nextTick();
  if (feed.value) feed.value.scrollTop = feed.value.scrollHeight;
  following.value = true;
}
async function start(resume = false) {
  if (busy.value) return;
  if (!resume) {
    runId.value = crypto.randomUUID();
    cursor.value = 0;
    output.value = "";
  }
  controller = new AbortController();
  const current = controller;
  status.value = "running";
  error.value = "";
  let done = false;
  try {
    for await (const event of openSse("/__design-demo/stream", {
      fetcher: demo.fetcher,
      body: { runId: runId.value, fault: fault.value ? "disconnect" : "none" },
      lastEventId: String(cursor.value),
      signal: current.signal,
    })) {
      if (event.event === "delta") {
        const seq = Number(event.id);
        if (!Number.isSafeInteger(seq) || seq < 1)
          throw Error("无效的事件游标");
        if (seq <= cursor.value) continue;
        if (seq !== cursor.value + 1)
          throw Error("事件序号不连续");
        const data = JSON.parse(event.data);
        if (typeof data.text !== "string") throw Error("无效内容事件");
        const follow = following.value;
        output.value += data.text;
        cursor.value = seq;
        if (follow) await latest();
      } else if (event.event === "done") {
        const receipt = JSON.parse(event.data);
        if (receipt.runId !== runId.value)
          throw Error("回执不匹配");
        done = true;
        status.value = "success";
      }
    }
    if (!done) status.value = "unknown";
  } catch (e) {
    if (current.signal.aborted) status.value = "paused";
    else {
      status.value = cursor.value ? "unknown" : "error";
      error.value = (e as Error).message;
    }
  } finally {
    if (controller === current) controller = undefined;
  }
}
function stop() {
  controller?.abort();
}
function apply() {
  const prev = documentText.value;
  previous.value = prev;
  documentText.value = proposal;
  suggestion.value = false;
  applied.value = true;
  pushWorkshopUndo({
    title: "已应用改写建议",
    rollback: () => {
      documentText.value = prev;
      applied.value = false;
    },
  });
}
onBeforeUnmount(() => {
  stop();
  demo.destroy();
});
</script>
<template>
  <div class="asset-stack">
    <div class="catalog-subbar">
      <h2 class="catalog-subbar-title">页内改写与 SSE 流</h2>
      <UiBadge tone="info">浏览器模拟</UiBadge>
    </div>
    <div class="ai-demo-layout">
      <section class="ai-document" data-demo-names="UiAiSuggestion UiTextarea">
        <header>
          <span>▤</span>
          <div>
            <strong>文档草稿</strong>
          </div>
          <UiButton size="sm" @click="suggestion = !suggestion"
            >✳ 查看改写建议</UiButton
          >
        </header>
        <div class="ai-document-body">
          <UiTextarea v-model="documentText" label="页面介绍" :rows="4" />
          <div v-if="applied" class="ui-actions">
            <span class="integration-muted">已应用</span>
            <UiButton
              size="sm"
              @click="
                documentText = previous;
                applied = false;
              "
              >撤销应用</UiButton
            >
          </div>
          <UiTransition preset="slide"
            ><UiAiSuggestion
              v-if="suggestion"
              :before="documentText"
              :after="proposal"
              title="改写对比"
              @apply="apply"
              @dismiss="suggestion = false"
          /></UiTransition>
          <div class="ai-ghost-demo" data-demo-names="UiGhostInput">
            <UiGhostInput
              v-model="ghostCommand"
              label="幽灵补全 (Tab / →)"
              :suggestions="[
                '请帮我润色这段产品发布说明并保持克制语气',
                '请帮我检查当前页面的无障碍焦点顺序与对比度',
                'deploy staging with dry-run verification',
              ]"
              @accept="(_text, mode) => { ghostAcceptedNote = mode === 'full' ? '已接纳整句' : '已接纳单词'; }"
            />
            <small v-if="ghostAcceptedNote" class="integration-muted">{{ ghostAcceptedNote }}</small>
          </div>
        </div>
      </section>
      <aside class="ai-assistant" data-demo-names="UiAiComposer UiToolActivity" aria-label="页面助手">
        <header>
          <span class="ui-ai-mark">✳</span><strong>页面助手</strong>
          <span>模拟 SSE</span>
        </header>
        <div
          ref="feed"
          class="ai-stream-feed"
          tabindex="0"
          aria-label="流式回答"
          @scroll="scrollState"
        >
          <div v-if="!output && status === 'idle'" class="ai-assistant-intro">
            <h3>发送指令体验增量流</h3>
          </div>
          <div v-else-if="!output && busy" class="ai-stream-skeleton">
            <UiSkeleton :lines="3" />
          </div>
          <article v-if="output" class="ai-stream-message">
            <div>
              <span class="ui-ai-mark">✳</span><strong>回答</strong
              ><UiCopyButton :text="output" label="复制" />
            </div>
            <p :data-streaming="busy">{{ output }}</p>
          </article>
          <UiToolActivity
            v-if="status !== 'idle'"
            title="内容流状态"
            :status="status"
            :description="caption"
            :detail="
              'runId: ' +
              runId +
              '\nLast-Event-ID: ' +
              cursor +
              (error ? '\n' + error : '')
            "
            @cancel="stop"
            @retry="start(true)"
          />
        </div>
        <UiButton
          v-if="!following && output"
          size="sm"
          class="ai-latest"
          @click="latest"
          >最新 ↓</UiButton
        >
        <div class="ai-composer-wrap">
          <UiAiComposer
            v-model="prompt"
            context="当前草稿"
            :busy="busy"
            :suggestions="['精简表达', '提炼重点']"
            @submit="start(false)"
            @stop="stop"
          />
          <div class="ai-demo-controls">
            <UiSwitch
              v-model="fault"
              label="演示中途断流"
              :disabled="busy"
            />
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
<style scoped>
.ai-demo-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(min(100%, 340px), 0.9fr);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-panel-radius);
  overflow: hidden;
  background: var(--ui-surface);
}
.ai-document > header,
.ai-assistant > header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 20px;
  min-height: 56px;
  border-bottom: 1px solid var(--ui-border);
}
.ai-document > header > div {
  flex: 1;
  min-width: 0;
}
.ai-document header strong,
.ai-assistant header strong {
  font-size: 13px;
}
.ai-assistant header > span:last-child {
  margin-left: auto;
  font-size: 11px;
  color: var(--ui-muted);
}
.ai-document-body {
  padding: 24px;
  display: grid;
  gap: 18px;
}
.ai-assistant {
  position: relative;
  min-width: 0;
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--ui-border);
  background: color-mix(in srgb, var(--ui-soft) 55%, var(--ui-surface));
}
.ai-stream-feed {
  height: 360px;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.ai-assistant-intro h3 {
  font-weight: 550;
  font-size: 16px;
  margin: 0;
  color: var(--ui-muted);
}
.ai-stream-skeleton {
  min-height: 76px;
}
.ai-stream-message > div {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}
.ai-stream-message > div .ui-button {
  margin-left: auto;
}
.ai-stream-message > p {
  font-size: 14px;
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  margin: 12px 0 0;
}
.ai-stream-message > p[data-streaming="true"]:after {
  content: "";
  display: inline-block;
  width: 5px;
  height: 14px;
  background: var(--ui-accent);
  margin-left: 3px;
  vertical-align: middle;
}
.ai-composer-wrap {
  padding: 16px;
  border-top: 1px solid var(--ui-border);
  margin-top: auto;
}
.ai-demo-controls {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
  margin-top: 10px;
}
.ai-latest {
  align-self: center;
  margin: -8px 0 8px;
}
.ai-ghost-demo {
  display: grid;
  gap: 6px;
  padding: 12px 14px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-panel-radius, 12px);
  background: color-mix(in srgb, var(--ui-soft) 45%, var(--ui-surface));
}
@media (max-width: 1000px) {
  .ai-demo-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .ai-assistant {
    border-left: 0;
    border-top: 1px solid var(--ui-border);
  }
  .ai-document-body {
    padding: 18px;
  }
  .ai-stream-feed {
    height: 320px;
  }
}
</style>
