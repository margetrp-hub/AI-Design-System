<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from "vue";
import {
  UiAiComposer,
  UiAiSuggestion,
  UiToolActivity,
  UiAgentShell,
  UiChatMessage,
  UiThinkingBlock,
  UiApprovalCard,
  UiCitationList,
  UiCodeBlock,
  UiSlashCommandMenu,
  UiAgentPlanBar,
  UiMessageFeedback,
  UiButton,
  UiTextarea,
  UiSwitch,
  UiBadge,
  UiCopyButton,
  UiTransition,
  UiTabs,
  UiContextMeter,
  UiAgentQueue,
  UiEvalScoreCard,
  UiToolSchemaPreview,
  UiVoiceWaveBar,
} from "@ai-design-system/ui";
import { openSse } from "@ai-design-system/stream";
import { createDemoTransport } from "../../../examples/shared/demo-stream";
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
  previous = ref(""),
  proposal =
    "一套共享的基础，多种完整的视觉语言。自由组合布局、字体、材质和动态，把好的设计带到每一个项目。";
const busy = computed(() => status.value === "running");
let controller: AbortController | undefined;
const caption = computed(() =>
  status.value === "unknown"
    ? "连接中断，已收到的内容保留。继续将沿同一个 runId 和事件游标恢复。"
    : status.value === "paused"
      ? "你已停止生成。内容与提问保留，可继续接收本次流。"
      : status.value === "success"
        ? "模拟回答已展示完成。"
        : status.value === "error"
          ? error.value
          : "浏览器模拟流式回答；未连接 AI 模型或后台服务。",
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
          throw Error("事件序号不连续，需要继续核对");
        const data = JSON.parse(event.data);
        if (typeof data.text !== "string") throw Error("无效的内容事件");
        const follow = following.value;
        output.value += data.text;
        cursor.value = seq;
        if (follow) await latest();
      } else if (event.event === "done") {
        const receipt = JSON.parse(event.data);
        if (receipt.runId !== runId.value)
          throw Error("完成回执不属于本次请求");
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
  previous.value = documentText.value;
  documentText.value = proposal;
  suggestion.value = false;
  applied.value = true;
}
const agentMode = ref<"standalone" | "embedded" | "qa">("standalone");
const approvalStatus = ref<"pending" | "approved" | "rejected">("pending");
const agentPrompt = ref("梳理上周部署回滚原因并给出修复步骤");
const agentCitations = [
  { id: "c1", title: "deploy-2026-11.log", source: "日志归档", excerpt: "端口健康检查在 1200ms 超时后触发回滚" },
  { id: "c2", title: "release-playbook.md", source: "运维手册", excerpt: "灰度窗口需开启双副本探针" },
];
const agentPlanSteps = [
  { id: "s1", label: "读取归档部署日志与退出码", status: "done" as const, detail: "命中端口就绪窗口 1200ms" },
  { id: "s2", label: "核对 Helm readiness 探针参数", status: "running" as const, detail: "等待人工审批确认" },
  { id: "s3", label: "生成回滚验证清单", status: "pending" as const },
];
const agentPatchSnippet = `readinessProbe:
  httpGet:
    path: /healthz
    port: 8080
  initialDelaySeconds: 10
  timeoutSeconds: 3`;
const slashOpen = ref(false);
const slashItems = [
  { id: "audit", trigger: "/audit", label: "只读预检日志", group: "运维指令", shortcut: "↵", description: "扫描最近 24 小时探针异常" },
  { id: "diff", trigger: "/diff", label: "查看 Helm 配置差异", group: "运维指令", description: "比对当前分支与生产清单" },
  { id: "ctx-log", trigger: "@deploy-log", label: "deploy-2026-11.log", group: "上下文附件", description: "挂载日志归档" },
];
const feedbackVote = ref<"up" | "down" | null>(null);
const feedbackTip = ref("");
onBeforeUnmount(() => { stop(); demo.destroy(); });
</script>
<template>
  <div class="asset-stack">
    <div class="ai-demo-heading">
      <div>
        <span class="asset-kicker">IN-CONTEXT ASSISTANT</span>
        <h2>让 AI，留在你的工作里。</h2>
        <p>当前内容、建议审阅与流式回答，在同一个页面。</p>
      </div>
      <UiBadge tone="info">流式 UI · 浏览器模拟</UiBadge>
    </div>
    <div class="ai-demo-layout">
      <section class="ai-document">
        <header>
          <span>▤</span>
          <div>
            <strong>组件库介绍</strong><small>当前页面 / 本次编辑</small>
          </div>
          <UiButton size="sm" @click="suggestion = !suggestion"
            >✳ 查看改写建议</UiButton
          >
        </header>
        <div class="ai-document-body">
          <span class="asset-kicker">OUR DESIGN SYSTEM</span>
          <h2>好的设计，<br />值得留下来。</h2>
          <UiTextarea v-model="documentText" label="页面介绍" :rows="5" />
          <div v-if="applied" class="ui-actions">
            <span class="integration-muted">建议已应用到本次草稿</span
            ><UiButton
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
              title="预置文案建议"
              @apply="apply"
              @dismiss="suggestion = false"
          /></UiTransition>
          <div class="ai-document-footnote">
            <span>01 / 上下文</span>
            <p>
              助手知道正在处理哪一段内容。修改前后并排展示，由你决定是否采用。
            </p>
          </div>
        </div>
      </section>
      <aside class="ai-assistant" aria-label="页面助手">
        <header>
          <span class="ui-ai-mark">✳</span><strong>页面助手</strong
          ><span>当前文档</span>
        </header>
        <div
          ref="feed"
          class="ai-stream-feed"
          tabindex="0"
          aria-label="流式回答"
          @scroll="scrollState"
        >
          <div class="ai-assistant-intro">
            <h3>从这里，继续想。</h3>
            <p>试着发送消息，观察真实 SSE 增量、停止与断流恢复。</p>
          </div>
          <article v-if="output" class="ai-stream-message">
            <div>
              <span class="ui-ai-mark">✳</span><strong>演示回答</strong
              ><UiCopyButton :text="output" label="复制回答" />
            </div>
            <p :data-streaming="busy">{{ output }}</p>
          </article>
          <UiToolActivity
            v-if="status !== 'idle'"
            title="接收内容流"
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
          >回到最新内容 ↓</UiButton
        >
        <div class="ai-composer-wrap">
          <UiAiComposer
            v-model="prompt"
            context="组件库介绍 · 当前草稿"
            :busy="busy"
            :suggestions="['改善表达', '提炼三个重点']"
            @submit="start(false)"
            @stop="stop"
          />
          <div class="ai-demo-controls">
            <UiSwitch
              v-model="fault"
              label="演示中途断流"
              :disabled="busy"
            /><small>不连接模型，不发送文档内容</small>
          </div>
        </div>
      </aside>
    </div>
    <div class="ai-demo-heading" style="margin-top: 28px">
      <div>
        <span class="asset-kicker">AGENT UI SUITE</span>
        <h2>独立、内嵌与问答三态 Agent 外壳</h2>
        <p>覆盖二呆智能体（standalone）、后台侧栏伴随（embedded）与轻量悬浮问答（qa）的完整原语组合。</p>
      </div>
      <UiTabs
        v-model="agentMode"
        label="Agent 外壳模式"
        variant="segment"
        :items="[
          { value: 'standalone', label: '独立工作台' },
          { value: 'embedded', label: '内嵌侧栏' },
          { value: 'qa', label: '轻量问答' },
        ]"
      />
    </div>
    <UiAgentShell
      :mode="agentMode"
      title="二呆助手 · 发布与运维审阅"
      subtitle="只读预检完成，高危动作均经人机审批卡授权"
      :status="approvalStatus === 'pending' ? 'thinking' : 'idle'"
    >
      <template #sidebar>
        <p class="ui-muted-label">最近会话</p>
        <div class="ui-stack-sm">
          <UiBadge tone="info">上线前风险复核</UiBadge>
          <UiBadge>CSS 分层按需迁移</UiBadge>
        </div>
      </template>
      <template #inspector>
        <p class="ui-muted-label">运行上下文</p>
        <p style="font-size: 12px; color: var(--ui-muted)">模式：{{ agentMode }}</p>
        <p style="font-size: 12px; color: var(--ui-muted)">审批状态：{{ approvalStatus }}</p>
      </template>
      <template #header>
        <UiButton size="sm" variant="ghost" @click="slashOpen = !slashOpen">
          {{ slashOpen ? "收起 / 指令" : "查看 / 指令" }}
        </UiButton>
        <UiButton size="sm" variant="secondary" @click="approvalStatus = 'pending'">
          重置审批演示
        </UiButton>
      </template>
      <UiAgentPlanBar title="上线排查计划" :steps="agentPlanSteps" />
      <UiChatMessage role="user" author="研发工程师" timestamp="10:12">
        帮我核对这次发布为何被健康检查拦截，并准备重新上线清单。
      </UiChatMessage>
      <UiChatMessage role="assistant" author="二呆" timestamp="10:12">
        <template #thinking>
          <UiThinkingBlock
            title="已检索 2 份归档日志与运维手册"
            duration-label="1.4s"
            status="done"
            :steps="['读取 deploy-2026-11.log 失败退出码', '比对 release-playbook 探针阈值']"
            :default-open="true"
          />
        </template>
        失败源于健康检查端口就绪窗口（1200ms）小于容器冷启动耗时。建议先将就绪延迟提高到 3000ms，再执行只读预检。
        <UiCodeBlock
          style="margin-top: 10px"
          language="yaml"
          title="建议探针配置片段"
          :code="agentPatchSnippet"
        />
        <template #citations>
          <UiCitationList :items="agentCitations" variant="cards" />
        </template>
      </UiChatMessage>
      <UiMessageFeedback
        v-model="feedbackVote"
        :follow-ups="['导出回滚演练清单', '查看历史同类故障']"
        @reason="(r) => (feedbackTip = `已记录反馈原因：${r}`)"
        @follow-up="(q) => (agentPrompt = q)"
        @regenerate="feedbackTip = '已请求服务端重新生成回答'"
      />
      <p v-if="feedbackTip" style="font-size: 12px; color: var(--ui-muted); margin: 0">
        {{ feedbackTip }}
      </p>
      <UiApprovalCard
        title="更新生产探针超时参数（仅预演演示）"
        description="将 readiness timeout 从 1200ms 调整为 3000ms，等待人工确认后交由部署服务执行。"
        risk="high"
        :status="approvalStatus"
        :details="[
          { label: '目标配置', value: 'helm/values-prod.yaml' },
          { label: '变更字段', value: 'readinessProbe.timeoutSeconds: 3' },
        ]"
        @approve="approvalStatus = 'approved'"
        @reject="approvalStatus = 'rejected'"
      />
      <template #composer>
        <UiSlashCommandMenu
          :open="slashOpen"
          :items="slashItems"
          style="margin-bottom: 8px"
          @select="(id) => { agentPrompt = `执行 ${id}`; slashOpen = false; }"
          @close="slashOpen = false"
        />
        <UiAiComposer
          v-model="agentPrompt"
          label="向二呆 Agent 提问"
          context="Agent 外壳演示"
          :suggestions="['补充回滚预案', '导出审批记录']"
          @submit="() => {}"
          @stop="() => {}"
        />
      </template>
    </UiAgentShell>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; margin-top: 20px">
      <UiContextMeter
        :used="42000"
        :limit="128000"
        :segments="[
          { label: '系统提示', tokens: 6000, tone: 'neutral' },
          { label: '知识切片', tokens: 24000, tone: 'info' },
          { label: '当前对话', tokens: 12000, tone: 'accent' },
        ]"
      />
      <UiEvalScoreCard suite-name="回归评测基线" :score="96" :passed-count="48" :total-count="50" delta="+2.4%" />
      <UiVoiceWaveBar :active="true" duration-label="00:14" />
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; margin-top: 14px">
      <UiAgentQueue
        :items="[
          { id: 'q1', agent: 'Planner', task: '生成变更清单', status: 'done', elapsed: '1.2s' },
          { id: 'q2', agent: 'Reviewer', task: '核对安全策略', status: 'running', elapsed: '0.8s' },
          { id: 'q3', agent: 'Deployer', task: '等待上线授权', status: 'approval' },
        ]"
      />
      <UiToolSchemaPreview
        tool-name="query_telemetry"
        description="按时间区间与节点分组检索遥测切片"
        :parameters="[
          { name: 'cluster', type: 'string', required: true, description: '目标集群标识' },
          { name: 'limit', type: 'number', description: '最大返回条数' },
        ]"
      />
    </div>
  </div>
</template>
<style scoped>
.ai-demo-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}
.ai-demo-heading h2 {
  font-family: var(--ui-font-heading);
  font-size: 32px;
  font-weight: 600;
  letter-spacing: -0.04em;
  margin: 12px 0;
}
.ai-demo-heading p {
  font-size: 13px;
  color: var(--ui-muted);
  margin: 0;
}
.ai-demo-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(340px, 0.9fr);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-panel-radius);
  overflow: hidden;
  background: var(--ui-surface);
}
.ai-document > header,
.ai-assistant > header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 22px;
  min-height: 72px;
  border-bottom: 1px solid var(--ui-border);
}
.ai-document > header > div {
  flex: 1;
}
.ai-document header strong,
.ai-assistant header strong {
  font-size: 13px;
}
.ai-document header small {
  display: block;
  font-size: 10px;
  color: var(--ui-muted);
  margin-top: 4px;
}
.ai-assistant header > span:last-child {
  margin-left: auto;
  font-size: 10px;
  color: var(--ui-muted);
}
.ai-document-body {
  padding: 32px;
  display: grid;
  gap: 24px;
}
.ai-document-body > h2 {
  font: 500 clamp(32px, 3vw, 46px)/1.3 var(--ui-font-heading);
  letter-spacing: -0.04em;
  margin: 0;
}
.ai-document-footnote {
  margin-top: 12px;
  padding-top: 24px;
  border-top: 1px solid var(--ui-border);
  color: var(--ui-muted);
  font-size: 12px;
  line-height: 1.7;
}
.ai-document-footnote > span {
  font-size: 10px;
  letter-spacing: 0.12em;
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
  height: 390px;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.ai-assistant-intro h3 {
  font-weight: 500;
  font-size: 21px;
  margin: 0 0 10px;
}
.ai-assistant-intro p {
  font-size: 12px;
  color: var(--ui-muted);
  line-height: 1.7;
  margin: 0;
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
  line-height: 1.9;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  margin: 14px 0 0;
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
  padding: 18px;
  border-top: 1px solid var(--ui-border);
  margin-top: auto;
}
.ai-demo-controls {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
}
.ai-demo-controls small {
  font-size: 10px;
  color: var(--ui-muted);
}
.ai-latest {
  align-self: center;
  margin: -10px 0 8px;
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
    padding: 24px;
  }
  .ai-stream-feed {
    height: 340px;
  }
}
</style>
