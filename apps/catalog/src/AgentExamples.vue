<script setup lang="ts">
import { ref } from "vue";
import "@ai-design-system/styles/ai.css";
import {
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
  UiTabs,
  UiAiComposer,
  UiContextMeter,
  UiAgentQueue,
  UiEvalScoreCard,
  UiToolSchemaPreview,
  UiVoiceWaveBar,
} from "@ai-design-system/ui";
import { pushWorkshopUndo } from "./workshop-context";

const agentMode = ref<"standalone" | "embedded" | "qa">("standalone");
const approvalStatus = ref<"pending" | "approved" | "rejected">("pending");
const agentPrompt = ref("梳理上周部署回滚原因");
const agentCitations = [
  { id: "c1", title: "deploy-2026-11.log", source: "日志", excerpt: "1200ms 超时触发回滚" },
  { id: "c2", title: "release-playbook.md", source: "手册", excerpt: "灰度需开启双副本探针" },
];
const agentPlanSteps = [
  { id: "s1", label: "读取部署日志", status: "done" as const, detail: "1200ms" },
  { id: "s2", label: "核对探针参数", status: "running" as const, detail: "待审批" },
  { id: "s3", label: "生成验证清单", status: "pending" as const },
];
const agentPatchSnippet = `readinessProbe:
  httpGet:
    path: /healthz
    port: 8080
  initialDelaySeconds: 10
  timeoutSeconds: 3`;
const slashOpen = ref(false);
const slashItems = [
  { id: "audit", trigger: "/audit", label: "只读预检日志", group: "运维", shortcut: "↵" },
  { id: "diff", trigger: "/diff", label: "比对配置差异", group: "运维" },
  { id: "ctx-log", trigger: "@deploy-log", label: "deploy-2026-11.log", group: "附件" },
];
const feedbackVote = ref<"up" | "down" | null>(null);
const feedbackTip = ref("");

function submitAgentPrompt() {
  const clean = agentPrompt.value.trim();
  if (!clean) return;
  approvalStatus.value = "pending";
  feedbackTip.value = `已提交：「${clean}」`;
}

function stopAgentPrompt() {
  feedbackTip.value = "已停止，草稿保留。";
}

function resetApproval() {
  const prev = approvalStatus.value;
  approvalStatus.value = "pending";
  if (prev !== "pending") {
    pushWorkshopUndo({
      title: "已重置审批状态",
      rollback: () => {
        approvalStatus.value = prev;
      },
    });
  }
}
</script>

<template>
  <div class="asset-stack">
    <div class="catalog-subbar">
      <h2 class="catalog-subbar-title">三态 Agent 外壳</h2>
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
      data-demo-names="UiAgentShell"
      :mode="agentMode"
      title="二呆助手 · 发布审阅"
      subtitle="浏览器模拟"
      :status="approvalStatus === 'pending' ? 'thinking' : 'idle'"
    >
      <template #sidebar>
        <p class="agent-side-heading">最近会话</p>
        <ul class="agent-session-list">
          <li class="is-active">
            <strong>发布与运维审阅</strong>
            <span>10:12 · 待审批</span>
          </li>
          <li>
            <strong>CSS 分层迁移</strong>
            <span>昨天 · 已完成</span>
          </li>
          <li>
            <strong>慢查询核验</strong>
            <span>周二 · 已归档</span>
          </li>
        </ul>
      </template>
      <template #inspector>
        <p class="agent-side-heading">上下文</p>
        <dl class="agent-inspector-meta">
          <div><dt>模式</dt><dd>{{ agentMode }}</dd></div>
          <div><dt>审批</dt><dd>{{ approvalStatus }}</dd></div>
          <div><dt>集群</dt><dd>cn-east-prod</dd></div>
          <div><dt>变更</dt><dd>#CHG-2048</dd></div>
        </dl>
      </template>
      <template #header>
        <UiButton size="sm" variant="ghost" @click="slashOpen = !slashOpen">
          {{ slashOpen ? "收起 / 指令" : "查看 / 指令" }}
        </UiButton>
        <UiButton size="sm" variant="secondary" @click="resetApproval">
          重置审批演示
        </UiButton>
      </template>
      <UiAgentPlanBar data-demo-names="UiAgentPlanBar" title="排查计划" :steps="agentPlanSteps" />
      <UiChatMessage data-demo-names="UiChatMessage" role="user" author="研发" timestamp="10:12">
        核对发布健康检查拦截原因。
      </UiChatMessage>
      <UiChatMessage role="assistant" author="二呆" timestamp="10:12">
        <template #thinking>
          <UiThinkingBlock
            data-demo-names="UiThinkingBlock"
            title="已检索 2 份日志与手册"
            duration-label="1.4s"
            status="done"
            :steps="['读取退出码', '比对探针阈值']"
            :default-open="true"
          />
        </template>
        端口就绪窗口（1200ms）小于冷启动耗时，建议调至 3000ms。
        <UiCodeBlock
          data-demo-names="UiCodeBlock"
          style="margin-top: 10px"
          language="yaml"
          title="探针配置"
          :code="agentPatchSnippet"
        />
        <template #citations>
          <UiCitationList data-demo-names="UiCitationList" :items="agentCitations" variant="cards" />
        </template>
      </UiChatMessage>
      <UiMessageFeedback
        v-model="feedbackVote"
        data-demo-names="UiMessageFeedback"
        :follow-ups="['回滚清单', '同类故障']"
        @reason="(r) => (feedbackTip = `已记录：${r}`)"
        @follow-up="(q) => (agentPrompt = q)"
        @regenerate="feedbackTip = '已重新生成'"
      />
      <p v-if="feedbackTip" role="status" style="font-size: 12px; color: var(--ui-muted); margin: 0">
        {{ feedbackTip }}
      </p>
      <UiApprovalCard
        data-demo-names="UiApprovalCard"
        title="更新探针超时参数（模拟）"
        risk="high"
        :status="approvalStatus"
        :details="[
          { label: '文件', value: 'helm/values-prod.yaml' },
          { label: '变更', value: 'timeoutSeconds: 3' },
        ]"
        @approve="approvalStatus = 'approved'"
        @reject="approvalStatus = 'rejected'"
      />
      <template #composer>
        <UiSlashCommandMenu
          data-demo-names="UiSlashCommandMenu"
          :open="slashOpen"
          :items="slashItems"
          style="margin-bottom: 8px"
          @select="(id) => { agentPrompt = `执行 ${id}`; slashOpen = false; }"
          @close="slashOpen = false"
        />
        <UiAiComposer
          v-model="agentPrompt"
          data-demo-names="UiAiComposer"
          label="向二呆 Agent 提问"
          context="Agent 外壳"
          :suggestions="['补充预案', '导出记录']"
          @submit="submitAgentPrompt"
          @stop="stopAgentPrompt"
        />
      </template>
    </UiAgentShell>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 14px; margin-top: 14px">
      <UiContextMeter
        data-demo-names="UiContextMeter"
        :used="42000"
        :limit="128000"
        :segments="[
          { label: '系统', tokens: 6000, tone: 'neutral' },
          { label: '知识', tokens: 24000, tone: 'info' },
          { label: '对话', tokens: 12000, tone: 'accent' },
        ]"
      />
      <UiEvalScoreCard data-demo-names="UiEvalScoreCard" suite-name="评测基线" :score="96" :passed-count="48" :total-count="50" delta="+2.4%" />
      <UiVoiceWaveBar data-demo-names="UiVoiceWaveBar" :active="true" duration-label="00:14" />
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 14px; margin-top: 14px">
      <UiAgentQueue
        data-demo-names="UiAgentQueue"
        :items="[
          { id: 'q1', agent: 'Planner', task: '变更清单', status: 'done', elapsed: '1.2s' },
          { id: 'q2', agent: 'Reviewer', task: '安全策略', status: 'running', elapsed: '0.8s' },
          { id: 'q3', agent: 'Deployer', task: '上线授权', status: 'approval' },
        ]"
      />
      <UiToolSchemaPreview
        data-demo-names="UiToolSchemaPreview"
        tool-name="query_telemetry"
        :parameters="[
          { name: 'cluster', type: 'string', required: true },
          { name: 'limit', type: 'number' },
        ]"
      />
    </div>
  </div>
</template>
