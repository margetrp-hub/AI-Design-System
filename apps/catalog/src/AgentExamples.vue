<script setup lang="ts">
import { ref } from "vue";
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
  UiBadge,
  UiTabs,
  UiAiComposer,
  UiContextMeter,
  UiAgentQueue,
  UiEvalScoreCard,
  UiToolSchemaPreview,
  UiVoiceWaveBar,
} from "@ai-design-system/ui";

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

function submitAgentPrompt() {
  const clean = agentPrompt.value.trim();
  if (!clean) return;
  approvalStatus.value = "pending";
  feedbackTip.value = `已提交指令：「${clean}」，请在下方审阅人机审批卡。`;
}

function stopAgentPrompt() {
  feedbackTip.value = "已停止当前模拟生成，草稿输入保留。";
}
</script>

<template>
  <div class="asset-stack">
    <div class="catalog-subbar">
      <div class="catalog-subbar-meta">
        <h2 class="catalog-subbar-title">独立、内嵌与问答三态 Agent 外壳</h2>
        <span class="catalog-subbar-desc">覆盖 standalone 独立工作台、embedded 内嵌侧栏与 qa 轻量问答组合</span>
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
      data-demo-names="UiAgentShell"
      :mode="agentMode"
      title="二呆助手 · 发布与运维审阅"
      subtitle="只读预检完成，高危动作均经人机审批卡授权"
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
            <strong>CSS 分层按需迁移</strong>
            <span>昨天 · 已完成</span>
          </li>
          <li>
            <strong>慢查询索引对比核验</strong>
            <span>周二 · 已归档</span>
          </li>
        </ul>
      </template>
      <template #inspector>
        <p class="agent-side-heading">运行上下文</p>
        <dl class="agent-inspector-meta">
          <div><dt>外壳模式</dt><dd>{{ agentMode }}</dd></div>
          <div><dt>审批状态</dt><dd>{{ approvalStatus }}</dd></div>
          <div><dt>目标集群</dt><dd>cn-east-prod</dd></div>
          <div><dt>推理模型</dt><dd>Gateway Core</dd></div>
          <div><dt>关联变更</dt><dd>#CHG-2048</dd></div>
        </dl>
      </template>
      <template #header>
        <UiButton size="sm" variant="ghost" @click="slashOpen = !slashOpen">
          {{ slashOpen ? "收起 / 指令" : "查看 / 指令" }}
        </UiButton>
        <UiButton size="sm" variant="secondary" @click="approvalStatus = 'pending'">
          重置审批演示
        </UiButton>
      </template>
      <UiAgentPlanBar data-demo-names="UiAgentPlanBar" title="上线排查计划" :steps="agentPlanSteps" />
      <UiChatMessage data-demo-names="UiChatMessage" role="user" author="研发工程师" timestamp="10:12">
        帮我核对这次发布为何被健康检查拦截，并准备重新上线清单。
      </UiChatMessage>
      <UiChatMessage role="assistant" author="二呆" timestamp="10:12">
        <template #thinking>
          <UiThinkingBlock
            data-demo-names="UiThinkingBlock"
            title="已检索 2 份归档日志与运维手册"
            duration-label="1.4s"
            status="done"
            :steps="['读取 deploy-2026-11.log 失败退出码', '比对 release-playbook 探针阈值']"
            :default-open="true"
          />
        </template>
        失败源于健康检查端口就绪窗口（1200ms）小于容器冷启动耗时。建议先将就绪延迟提高到 3000ms，再执行只读预检。
        <UiCodeBlock
          data-demo-names="UiCodeBlock"
          style="margin-top: 10px"
          language="yaml"
          title="建议探针配置片段"
          :code="agentPatchSnippet"
        />
        <template #citations>
          <UiCitationList data-demo-names="UiCitationList" :items="agentCitations" variant="cards" />
        </template>
      </UiChatMessage>
      <UiMessageFeedback
        v-model="feedbackVote"
        data-demo-names="UiMessageFeedback"
        :follow-ups="['导出回滚演练清单', '查看历史同类故障']"
        @reason="(r) => (feedbackTip = `已记录反馈原因：${r}`)"
        @follow-up="(q) => (agentPrompt = q)"
        @regenerate="feedbackTip = '已请求服务端重新生成回答'"
      />
      <p v-if="feedbackTip" role="status" style="font-size: 12px; color: var(--ui-muted); margin: 0">
        {{ feedbackTip }}
      </p>
      <UiApprovalCard
        data-demo-names="UiApprovalCard"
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
          context="Agent 外壳演示"
          :suggestions="['补充回滚预案', '导出审批记录']"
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
          { label: '系统提示', tokens: 6000, tone: 'neutral' },
          { label: '知识切片', tokens: 24000, tone: 'info' },
          { label: '当前对话', tokens: 12000, tone: 'accent' },
        ]"
      />
      <UiEvalScoreCard data-demo-names="UiEvalScoreCard" suite-name="回归评测基线" :score="96" :passed-count="48" :total-count="50" delta="+2.4%" />
      <UiVoiceWaveBar data-demo-names="UiVoiceWaveBar" :active="true" duration-label="00:14" />
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 14px; margin-top: 14px">
      <UiAgentQueue
        data-demo-names="UiAgentQueue"
        :items="[
          { id: 'q1', agent: 'Planner', task: '生成变更清单', status: 'done', elapsed: '1.2s' },
          { id: 'q2', agent: 'Reviewer', task: '核对安全策略', status: 'running', elapsed: '0.8s' },
          { id: 'q3', agent: 'Deployer', task: '等待上线授权', status: 'approval' },
        ]"
      />
      <UiToolSchemaPreview
        data-demo-names="UiToolSchemaPreview"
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
