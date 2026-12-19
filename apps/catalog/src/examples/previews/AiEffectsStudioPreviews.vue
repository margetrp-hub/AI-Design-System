<script lang="ts">
export const HANDLED_NAMES = [
  // ai (22)
  "UiAgentHandoffCard",
  "UiAgentQueue",
  "UiAgentShell",
  "UiAiSuggestion",
  "UiChatMessage",
  "UiCitationList",
  "UiCodeBlock",
  "UiGhostInput",
  "UiKnowledgeChunkCard",
  "UiMemoryItemCard",
  "UiMessageFeedback",
  "UiPresenceOrb",
  "UiPromptCompare",
  "UiPromptVersionList",
  "UiSlashCommandMenu",
  "UiTaskLog",
  "UiToolActivity",
  "UiToolSchemaPreview",
  "UiVariableChip",
  "UiVoiceCallBar",
  "UiVoicePicker",
  "UiVoiceWaveBar",
  "UiWorkflowNodeCard",
  // effects (21)
  "UiAuthCharacters",
  "UiAuthLayout",
  "UiBackdrop",
  "UiCommandDock",
  "UiDitherCanvas",
  "UiGlowBorder",
  "UiGyroResonator",
  "UiLiquidGlassDock",
  "UiLiquidMorphButton",
  "UiMagneticField",
  "UiMagneticVernier",
  "UiMorphPopover",
  "UiOpticalCommandBar",
  "UiOrbitalMagnifier",
  "UiPaymentSeal",
  "UiProgressiveBlur",
  "UiRippleSurface",
  "UiSignalOrbit",
  "UiTaglineReveal",
  "UiTerminal",
  "UiTimeline",
  // motion (3)
  "UiMotionSurface",
  "UiSpotlight",
  "UiTransition",
  // studio (3)
  "UiStudioAvatar",
  "UiStudioScene",
  "UiStudioWorkbench",
] as const;
</script>

<script setup lang="ts">
import { ref } from "vue";
import {
  UiAgentHandoffCard,
  UiAgentQueue,
  UiAgentShell,
  UiAiComposer,
  UiAiSuggestion,
  UiBadge,
  UiButton,
  UiChatMessage,
  UiCitationList,
  UiCodeBlock,
  UiCommandDock,
  UiDitherCanvas,
  UiGhostInput,
  UiGlowBorder,
  UiGyroResonator,
  UiInput,
  UiKnowledgeChunkCard,
  UiLiquidGlassDock,
  UiLiquidMorphButton,
  UiMagneticField,
  UiMagneticVernier,
  UiMemoryItemCard,
  UiMessageFeedback,
  UiMorphPopover,
  UiMotionSurface,
  UiOpticalCommandBar,
  UiOrbitalMagnifier,
  UiPaymentSeal,
  UiPresenceOrb,
  UiProgressiveBlur,
  UiPromptCompare,
  UiPromptVersionList,
  UiRippleSurface,
  UiSignalOrbit,
  UiSlashCommandMenu,
  UiSpotlight,
  UiStudioAvatar,
  UiStudioScene,
  UiStudioWorkbench,
  UiTaglineReveal,
  UiTaskLog,
  UiTerminal,
  UiTimeline,
  UiToolActivity,
  UiToolSchemaPreview,
  UiTransition,
  UiVariableChip,
  UiVoiceCallBar,
  UiVoicePicker,
  UiVoiceWaveBar,
  UiWorkflowNodeCard,
  UiBackdrop,
  UiAuthCharacters,
  UiAuthLayout,
  type BackdropKind,
  type CharacterMode,
  type DitherMode,
  type MorphButtonPhase,
  type PaymentSealStatus,
  type PresenceOrbState,
  type ProgressiveBlurDirection,
  type StudioMember,
  type TaskLogEntry,
  type TaskStatus,
  type TimelineStep,
} from "@ai-design-system/ui";

defineProps<{ name: string }>();

// --- ai state ---
const handoffNote = ref("");
const queueSelected = ref("q1");
const agentShellMode = ref<"qa" | "embedded" | "standalone">("qa");
const agentShellInput = ref("");
const suggestionStatus = ref<"idle" | "applied" | "dismissed">("idle");
const ghostPreviewVal = ref("帮我生成");
const ghostAcceptedCount = ref(0);
const memoryPinned = ref(false);
const memoryForgotten = ref(false);
const feedbackVote = ref<"up" | "down" | null>(null);
const feedbackNote = ref("");
const orbState = ref<PresenceOrbState>("listening");
const promptSelected = ref("v1");
const promptVersion = ref("v2.3");
const slashOpen = ref(true);
const slashQuery = ref("");
const slashSelected = ref("");
const taskLogStatus = ref<TaskStatus>("running");
const taskEntries = ref<TaskLogEntry[]>([
  { id: "t1", time: "22:01:02", level: "info", message: "初始化上下文索引与工具白名单" },
  { id: "t2", time: "22:01:04", level: "success", message: "命中 3 条相关设计规范切片" },
  { id: "t3", time: "22:01:06", level: "warning", message: "等待人工核验高危写入步骤" },
]);
const toolStatus = ref<"running" | "success" | "error" | "approval" | "paused" | "cancelled">("approval");
const varSelected = ref("tenant_id");
const callState = ref<PresenceOrbState>("speaking");
const callMuted = ref(false);
const speakerMuted = ref(false);
const callRate = ref(1.0);
const callEnded = ref(false);
const voiceSelected = ref("zh-xiaoxiao");
const voicePreviewing = ref<string | null>(null);
const waveActive = ref(true);
const wfNodeNote = ref("");

// --- effects state ---
const charMode = ref<CharacterMode>("idle");
const charPaused = ref(false);
const authPattern = ref<"split" | "centered">("centered");
const authPaused = ref(false);
const authEmail = ref("");
const backdropKind = ref<BackdropKind>("rays");
const backdropPaused = ref(false);
const backdropState = ref("running");
const dockSelected = ref("design");
const ditherMode = ref<DitherMode>("bayer");
const ditherPaused = ref(false);
const glowPaused = ref(false);
const gyroPaused = ref(false);
const glassDockPaused = ref(false);
const glassDockLabel = ref("首页");
const morphBtnPhase = ref<MorphButtonPhase>("deploy");
const morphBtnPaused = ref(false);
const vernierPaused = ref(false);
const vernierMm = ref(35);
const morphPopoverOpen = ref(false);
const morphTarget = ref("生产灰度通道");
const opticalCmdPaused = ref(false);
const opticalCmdText = ref("Search tokens");
const magnifierPaused = ref(false);
const sealStatus = ref<PaymentSealStatus>("idle");
const blurDirection = ref<ProgressiveBlurDirection>("bottom");
const rippleCount = ref(0);
const orbitSelected = ref("core");
const orbitPaused = ref(false);
const taglineProgress = ref(1);
const timelineSteps = ref<TimelineStep[]>([
  { id: "s1", title: "读取配置基线", status: "done", time: "21:58" },
  { id: "s2", title: "核验主题对比度", status: "current", description: "等待点击确认", action: "标记完成" },
  { id: "s3", title: "完成真机发布", status: "pending" },
]);
function toggleTimelineAction(id: string) {
  timelineSteps.value = timelineSteps.value.map((s) =>
    s.id === id
      ? {
          ...s,
          status: s.status === "done" ? "current" : "done",
          action: s.status === "done" ? "标记完成" : "重新检查",
        }
      : s,
  );
}

// --- motion state ---
const motionEffect = ref<"tilt" | "magnetic" | "reveal">("tilt");
const spotlightDisabled = ref(false);
const transitionShown = ref(true);
const transitionPreset = ref<"fade" | "slide" | "scale" | "page">("slide");

// --- studio state ---
const avatarState = ref<"idle" | "working" | "resting">("working");
const avatarColor = ref<"sage" | "coral" | "sky" | "sand">("sage");
const studioMembers: StudioMember[] = [
  { id: "fern", name: "小苔", role: "整理灵感", color: "sage", state: "working" },
  { id: "clay", name: "陶陶", role: "打磨细节", color: "coral", state: "idle" },
  { id: "cloud", name: "云仔", role: "观察变化", color: "sky", state: "working" },
];
const studioSelectedId = ref("fern");
</script>

<template>
  <!-- 1. ai (22) -->
  <div v-if="name === 'UiAgentHandoffCard'" class="catalog-preview-stack">
    <UiAgentHandoffCard
      from-agent="Planner-01"
      to-agent="CodeReviewer"
      reason="需校验双端组件导出与类型契约"
      context-summary="已完成 60 个企业域组件草稿，请求核验 defineProps 必填项。"
      timestamp="22:05"
      @inspect="handoffNote = '已展开上下文交接详情'"
    />
    <span v-if="handoffNote" class="small muted">{{ handoffNote }}</span>
  </div>

  <div v-else-if="name === 'UiAgentQueue'" class="catalog-preview-stack">
    <UiAgentQueue
      title="并发 Agent 队列"
      :items="[
        { id: 'q1', agent: 'SchemaCheck', task: '扫描组件 Props 对齐', status: 'running', elapsed: '12s' },
        { id: 'q2', agent: 'DeployGuard', task: '等待灰度发布审批', status: 'approval', elapsed: '4s' },
        { id: 'q3', agent: 'DocSync', task: '更新目录索引', status: 'done', elapsed: '2s' },
      ]"
      @select="queueSelected = $event"
    />
    <span class="small muted">当前选中队列任务：{{ queueSelected }}</span>
  </div>

  <div v-else-if="name === 'UiAgentShell'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <div class="ui-actions" style="gap: 4px">
        <UiButton
          size="sm"
          :variant="agentShellMode === 'qa' ? 'primary' : 'ghost'"
          @click="agentShellMode = 'qa'"
        >
          问答 qa
        </UiButton>
        <UiButton
          size="sm"
          :variant="agentShellMode === 'embedded' ? 'primary' : 'ghost'"
          @click="agentShellMode = 'embedded'"
        >
          内嵌 embedded
        </UiButton>
        <UiButton
          size="sm"
          :variant="agentShellMode === 'standalone' ? 'primary' : 'ghost'"
          @click="agentShellMode = 'standalone'"
        >
          独立 standalone
        </UiButton>
      </div>
    </div>
    <div class="preview-safe-scroll-stage">
      <UiAgentShell
        :mode="agentShellMode"
        title="二呆 Agent 工作台"
        subtitle="紧凑安全容器内的三态响应式外壳"
        status="idle"
      >
        <template #sidebar>
          <span class="small muted">会话：组件巡检</span>
        </template>
        <template #inspector>
          <span class="small muted">模式：{{ agentShellMode }}</span>
        </template>
        <UiChatMessage role="assistant" author="二呆" timestamp="22:06">
          支持在 standalone、embedded 与 qa 三种布局间切换。
        </UiChatMessage>
        <template #composer>
          <UiAiComposer v-model="agentShellInput" placeholder="输入指令演示..." />
        </template>
      </UiAgentShell>
    </div>
  </div>

  <div v-else-if="name === 'UiGhostInput'" class="catalog-preview-stack">
    <UiGhostInput
      v-model="ghostPreviewVal"
      label="AI 幽灵补全指令框"
      :suggestions="[
        '帮我生成一份上线前的无障碍检查清单',
        '帮我总结本季度核心指标环比变化',
        'review design tokens contrast for dark mode',
      ]"
      @accept="ghostAcceptedCount++"
    />
    <span class="small muted">已接纳次数：{{ ghostAcceptedCount }}（试着按 Tab 或 →）</span>
  </div>

  <div v-else-if="name === 'UiAiSuggestion'" class="catalog-preview-stack">
    <UiAiSuggestion
      title="优化玻璃背景模糊半径"
      before="backdrop-filter: blur(8px) saturate(140%);"
      after="backdrop-filter: blur(16px) saturate(180%);"
      @apply="suggestionStatus = 'applied'"
      @dismiss="suggestionStatus = 'dismissed'"
      @retry="suggestionStatus = 'idle'"
    >
      <template #meta>
        <UiBadge :tone="suggestionStatus === 'applied' ? 'success' : 'neutral'">
          {{
            suggestionStatus === "applied"
              ? "已采纳修改"
              : suggestionStatus === "dismissed"
                ? "已忽略"
                : "待审阅"
          }}
        </UiBadge>
      </template>
    </UiAiSuggestion>
  </div>

  <div v-else-if="name === 'UiChatMessage'" class="catalog-preview-stack">
    <UiChatMessage role="user" author="研发" timestamp="22:02">
      请汇总当前视觉语言下对比度异常组件。
    </UiChatMessage>
    <UiChatMessage role="assistant" author="二呆" timestamp="22:02" status="done">
      全部 12 套视觉语言均已通过 WCAG AA 文本对比度基线校验。
    </UiChatMessage>
  </div>

  <div v-else-if="name === 'UiCitationList'" class="catalog-preview-stack">
    <UiCitationList
      label="检索引用来源"
      variant="cards"
      :items="[
        { id: 'c1', title: 'tokens.css · 语义色彩映射', source: 'packages/tokens', excerpt: '定义 --ui-surface 与 --ui-accent 对比度边界' },
        { id: 'c2', title: 'effects.css · 光学玻璃规范', source: 'packages/styles', excerpt: '24px 高斯模糊与菲涅尔亮边' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiCodeBlock'" class="catalog-preview-stack">
    <UiCodeBlock
      title="快速接入示例"
      language="ts"
      show-line-numbers
      :code="`import { UiButton, UiSurface } from '@ai-design-system/ui';\nexport const ready = true;`"
    />
  </div>

  <div v-else-if="name === 'UiKnowledgeChunkCard'" class="catalog-preview-stack">
    <UiKnowledgeChunkCard
      source="docs/design-tokens.md"
      snippet="所有组件优先消费语义变量 --ui-surface、--ui-border 与 --ui-accent，禁止硬编码孤立色值。"
      :similarity="0.94"
      :chunk-index="4"
    />
  </div>

  <div v-else-if="name === 'UiMemoryItemCard'" class="catalog-preview-stack">
    <UiMemoryItemCard
      v-if="!memoryForgotten"
      id="mem-1"
      category="工作区偏好"
      content="代码目录默认启用中文标签与双端 Props 对齐检查。"
      :confidence="0.96"
      updated-at="今天 21:30"
      @pin="memoryPinned = !memoryPinned"
      @forget="memoryForgotten = true"
    />
    <UiButton v-else size="sm" variant="ghost" @click="memoryForgotten = false">
      恢复记忆卡片示例
    </UiButton>
    <span v-if="memoryPinned && !memoryForgotten" class="small muted">已触发置顶记忆</span>
  </div>

  <div v-else-if="name === 'UiMessageFeedback'" class="catalog-preview-stack">
    <UiMessageFeedback
      v-model="feedbackVote"
      label="回答质量评价"
      :follow-ups="['导出差异报告', '补充单元测试']"
      @reason="feedbackNote = `反馈原因：${$event}`"
      @follow-up="feedbackNote = `追问：${$event}`"
      @regenerate="feedbackNote = '已请求重新生成'"
    />
    <span v-if="feedbackNote" class="small muted">{{ feedbackNote }}</span>
  </div>

  <div v-else-if="name === 'UiPresenceOrb'" class="catalog-preview-stack">
    <div class="ui-actions">
      <UiPresenceOrb :state="orbState" size="md" :level="0.65" label="语音态光球" />
    </div>
    <div class="ui-actions">
      <UiButton size="sm" variant="ghost" @click="orbState = 'idle'">待命</UiButton>
      <UiButton size="sm" variant="ghost" @click="orbState = 'listening'">聆听</UiButton>
      <UiButton size="sm" variant="ghost" @click="orbState = 'thinking'">思考</UiButton>
      <UiButton size="sm" variant="ghost" @click="orbState = 'speaking'">播报</UiButton>
    </div>
  </div>

  <div v-else-if="name === 'UiPromptCompare'" class="catalog-preview-stack">
    <UiPromptCompare
      v-model:selected="promptSelected"
      label="双提示词输出对比"
      :variants="[
        { id: 'v1', title: '精简指令', model: 'gemini-2.5-flash', output: '结构清晰，首字节延迟 220ms。', latencyMs: 220, tokens: 148 },
        { id: 'v2', title: '思维链增强', model: 'gemini-2.5-pro', output: '包含完整边界校验与回滚建议。', latencyMs: 680, tokens: 412 },
      ]"
    />
    <span class="small muted">优胜方案：{{ promptSelected }}</span>
  </div>

  <div v-else-if="name === 'UiPromptVersionList'" class="catalog-preview-stack">
    <UiPromptVersionList
      v-model:active-version="promptVersion"
      label="提示词版本历史"
      :versions="[
        { version: 'v2.3', note: '收紧 JSON 输出 schema 约束', updatedAt: '今天 20:10', author: '林深', published: true },
        { version: 'v2.2', note: '补充多语言回退兜底说明', updatedAt: '昨天 16:40', author: '陈默' },
      ]"
    />
    <span class="small muted">当前版本：{{ promptVersion }}</span>
  </div>

  <div v-else-if="name === 'UiSlashCommandMenu'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <UiButton size="sm" variant="secondary" @click="slashOpen = !slashOpen">
        {{ slashOpen ? "收起菜单" : "展开 / 指令菜单" }}
      </UiButton>
      <span class="small muted">{{ slashSelected ? `已执行：${slashSelected}` : "点击项触发选择" }}</span>
    </div>
    <UiSlashCommandMenu
      :open="slashOpen"
      :query="slashQuery"
      :items="[
        { id: 'audit', trigger: '/audit', label: '执行只读巡检', group: '工具', shortcut: '↵' },
        { id: 'diff', trigger: '/diff', label: '查看令牌差异', group: '工具', description: '比对当前主题变量' },
        { id: 'doc', trigger: '@design', label: '引用 DESIGN.md', group: '上下文' },
      ]"
      @select="(id) => { slashSelected = id; slashOpen = false; }"
      @close="slashOpen = false"
    />
  </div>

  <div v-else-if="name === 'UiTaskLog'" class="catalog-preview-stack">
    <div class="preview-safe-scroll-stage">
      <UiTaskLog
        title="构建流水线日志"
        :entries="taskEntries"
        :status="taskLogStatus"
        connection="live"
        can-pause
        can-resume
        can-cancel
        @pause="taskLogStatus = 'idle'"
        @resume="taskLogStatus = 'running'"
        @cancel="taskLogStatus = 'cancelled'"
      />
    </div>
  </div>

  <div v-else-if="name === 'UiToolActivity'" class="catalog-preview-stack">
    <UiToolActivity
      title="写入生产路由配置文件"
      :status="toolStatus"
      description="修改 gateway/routes.yaml（需人工确认）"
      detail="diff: +2 -1 lines"
      @approve="toolStatus = 'success'"
      @reject="toolStatus = 'cancelled'"
      @retry="toolStatus = 'running'"
      @cancel="toolStatus = 'paused'"
    />
  </div>

  <div v-else-if="name === 'UiToolSchemaPreview'" class="catalog-preview-stack">
    <UiToolSchemaPreview
      tool-name="query_audit_logs"
      description="按租户与时间窗口检索只读安全审计日志"
      :parameters="[
        { name: 'tenantId', type: 'string', required: true, description: '目标租户唯一标识' },
        { name: 'limit', type: 'number', required: false, description: '返回最大条数（默认 50）' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiVariableChip'" class="catalog-preview-stack">
    <div class="ui-actions">
      <UiVariableChip name="tenant_id" sample-value="t-prod" required @select="varSelected = $event" />
      <UiVariableChip name="locale" sample-value="zh-CN" @select="varSelected = $event" />
    </div>
    <span class="small muted">点击选中变量：{{ varSelected }}</span>
  </div>

  <div v-else-if="name === 'UiVoiceCallBar'" class="catalog-preview-stack">
    <UiVoiceCallBar
      :state="callEnded ? 'disconnected' : callState"
      :level="0.6"
      duration-label="01:24"
      voice-name="晓晓 · 实时通话"
      :muted="callMuted"
      :speaker-muted="speakerMuted"
      :rate="callRate"
      @toggle-mute="callMuted = !callMuted"
      @toggle-speaker="speakerMuted = !speakerMuted"
      @update:rate="callRate = $event"
      @end-call="callEnded = !callEnded"
    />
  </div>

  <div v-else-if="name === 'UiVoicePicker'" class="catalog-preview-stack">
    <UiVoicePicker
      :model-value="voiceSelected"
      :previewing-id="voicePreviewing"
      label="音色选择"
      :voices="[
        { id: 'zh-xiaoxiao', name: '晓晓', locale: 'zh-CN', style: '温暖自然', sampleText: '你好，我是你的设计助手。' },
        { id: 'en-aria', name: 'Aria', locale: 'en-US', style: 'Crisp Studio', sampleText: 'Tokens synced across platforms.' },
      ]"
      @update:model-value="voiceSelected = $event"
      @preview="voicePreviewing = $event"
      @stop-preview="voicePreviewing = null"
    />
  </div>

  <div v-else-if="name === 'UiVoiceWaveBar'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <UiButton size="sm" variant="secondary" @click="waveActive = !waveActive">
        {{ waveActive ? "暂停波形" : "激活波形" }}
      </UiButton>
    </div>
    <UiVoiceWaveBar
      label="实时语音输入电平"
      :active="waveActive"
      duration-label="00:18"
      :levels="[0.2, 0.55, 0.85, 0.45, 0.7, 0.35, 0.6, 0.25]"
    />
  </div>

  <div v-else-if="name === 'UiWorkflowNodeCard'" class="catalog-preview-stack">
    <UiWorkflowNodeCard
      id="node-rag"
      title="向量知识库召回"
      node-type="Retriever"
      status="done"
      :duration-ms="142"
      @inspect="wfNodeNote = `已查看节点 ${$event} 输入输出`"
    />
    <span v-if="wfNodeNote" class="small muted">{{ wfNodeNote }}</span>
  </div>

  <!-- 2. effects (21) -->
  <div v-else-if="name === 'UiAuthCharacters'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <div class="ui-actions" style="gap: 4px">
        <UiButton size="sm" :variant="charMode === 'idle' ? 'primary' : 'ghost'" @click="charMode = 'idle'">待机</UiButton>
        <UiButton size="sm" :variant="charMode === 'typing' ? 'primary' : 'ghost'" @click="charMode = 'typing'">输入</UiButton>
        <UiButton size="sm" :variant="charMode === 'password' ? 'primary' : 'ghost'" @click="charMode = 'password'">遮眼</UiButton>
        <UiButton size="sm" :variant="charMode === 'reveal' ? 'primary' : 'ghost'" @click="charMode = 'reveal'">偷看</UiButton>
      </div>
      <UiButton size="sm" variant="secondary" @click="charPaused = !charPaused">
        {{ charPaused ? "恢复" : "暂停" }}
      </UiButton>
    </div>
    <div class="preview-safe-dark-stage">
      <UiAuthCharacters :mode="charMode" :paused="charPaused" />
    </div>
  </div>

  <div v-else-if="name === 'UiAuthLayout'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <div class="ui-actions" style="gap: 4px">
        <UiButton size="sm" :variant="authPattern === 'centered' ? 'primary' : 'ghost'" @click="authPattern = 'centered'">居中模式</UiButton>
        <UiButton size="sm" :variant="authPattern === 'split' ? 'primary' : 'ghost'" @click="authPattern = 'split'">分屏模式</UiButton>
      </div>
      <UiButton size="sm" variant="secondary" @click="authPaused = !authPaused">
        {{ authPaused ? "恢复背景" : "暂停背景" }}
      </UiButton>
    </div>
    <div class="preview-safe-auth-stage">
      <UiAuthLayout :pattern="authPattern" label="认证壳紧凑预览">
        <template #visual>
          <UiBackdrop kind="grid" color="#3a82ff" :paused="authPaused" />
        </template>
        <UiInput v-model="authEmail" label="工作邮箱" placeholder="name@company.dev" />
        <template #footer>紧凑容器内的响应式登录外壳</template>
      </UiAuthLayout>
    </div>
  </div>

  <div v-else-if="name === 'UiBackdrop'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <div class="ui-actions" style="gap: 4px">
        <UiButton size="sm" :variant="backdropKind === 'rays' ? 'primary' : 'ghost'" @click="backdropKind = 'rays'">光束</UiButton>
        <UiButton size="sm" :variant="backdropKind === 'grid' ? 'primary' : 'ghost'" @click="backdropKind = 'grid'">隧道</UiButton>
        <UiButton size="sm" :variant="backdropKind === 'fluid' ? 'primary' : 'ghost'" @click="backdropKind = 'fluid'">流体</UiButton>
        <UiButton size="sm" :variant="backdropKind === 'fluted-glass' ? 'primary' : 'ghost'" @click="backdropKind = 'fluted-glass'">棱纹</UiButton>
      </div>
      <UiButton size="sm" variant="secondary" @click="backdropPaused = !backdropPaused">
        {{ backdropPaused ? "恢复" : "暂停" }}
      </UiButton>
    </div>
    <div class="preview-safe-dark-stage">
      <UiBackdrop :kind="backdropKind" :paused="backdropPaused" @state="backdropState = $event" />
      <div class="preview-stage-overlay">
        <UiBadge tone="info">{{ backdropKind }} · {{ backdropState }}</UiBadge>
      </div>
    </div>
  </div>

  <div v-else-if="name === 'UiCommandDock'" class="catalog-preview-stack">
    <UiCommandDock
      v-model="dockSelected"
      label="快捷命令底座"
      :items="[
        { id: 'design', label: '视觉', symbol: '✦' },
        { id: 'tokens', label: '令牌', symbol: '◈' },
        { id: 'audit', label: '巡检', symbol: '✓' },
      ]"
    />
    <span class="small muted">当前选中底座项：{{ dockSelected }}</span>
  </div>

  <div v-else-if="name === 'UiDitherCanvas'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <div class="ui-actions" style="gap: 4px">
        <UiButton size="sm" :variant="ditherMode === 'bayer' ? 'primary' : 'ghost'" @click="ditherMode = 'bayer'">Bayer 抖动</UiButton>
        <UiButton size="sm" :variant="ditherMode === 'halftone' ? 'primary' : 'ghost'" @click="ditherMode = 'halftone'">Halftone 网点</UiButton>
      </div>
      <UiButton size="sm" variant="secondary" @click="ditherPaused = !ditherPaused">
        {{ ditherPaused ? "恢复" : "暂停" }}
      </UiButton>
    </div>
    <div class="preview-safe-stage">
      <UiDitherCanvas
        style="height: 185px"
        :mode="ditherMode"
        color="#3b82f6"
        :paused="ditherPaused"
      >
        <div style="padding: 12px; color: #f8fafc">
          <strong>{{ ditherMode === "bayer" ? "Bayer 有序矩阵" : "半色调印刷网点" }}</strong>
        </div>
      </UiDitherCanvas>
    </div>
  </div>

  <div v-else-if="name === 'UiGlowBorder'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <UiButton size="sm" variant="secondary" @click="glowPaused = !glowPaused">
        {{ glowPaused ? "恢复流光" : "暂停流光" }}
      </UiButton>
    </div>
    <UiGlowBorder color="#60a5fa" :duration="4" :paused="glowPaused">
      <div style="padding: 14px; border-radius: inherit; background: var(--ui-surface)">
        <strong>流光边缘焦点容器</strong>
        <p class="small muted" style="margin: 4px 0 0">可随时暂停，尊重减少动态系统偏好</p>
      </div>
    </UiGlowBorder>
  </div>

  <div v-else-if="name === 'UiGyroResonator'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <span class="small muted">3D 零 GC 陀螺谐振仪</span>
      <UiButton size="sm" variant="secondary" @click="gyroPaused = !gyroPaused">
        {{ gyroPaused ? "恢复运转" : "暂停运转" }}
      </UiButton>
    </div>
    <div class="preview-safe-stage">
      <UiGyroResonator :paused="gyroPaused" />
    </div>
  </div>

  <div v-else-if="name === 'UiLiquidGlassDock'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <span class="small muted">选中项：{{ glassDockLabel }}</span>
      <UiButton size="sm" variant="secondary" @click="glassDockPaused = !glassDockPaused">
        {{ glassDockPaused ? "恢复物理循环" : "暂停物理循环" }}
      </UiButton>
    </div>
    <div class="preview-safe-stage preview-safe-centered">
      <UiLiquidGlassDock
        :paused="glassDockPaused"
        @select="(_idx, item) => (glassDockLabel = item.label)"
      />
    </div>
  </div>

  <div v-else-if="name === 'UiLiquidMorphButton'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <div class="ui-actions" style="gap: 4px">
        <UiButton size="sm" :variant="morphBtnPhase === 'deploy' ? 'primary' : 'ghost'" @click="morphBtnPhase = 'deploy'">Deploy</UiButton>
        <UiButton size="sm" :variant="morphBtnPhase === 'syncing' ? 'primary' : 'ghost'" @click="morphBtnPhase = 'syncing'">Syncing</UiButton>
        <UiButton size="sm" :variant="morphBtnPhase === 'complete' ? 'primary' : 'ghost'" @click="morphBtnPhase = 'complete'">Complete</UiButton>
      </div>
      <UiButton size="sm" variant="secondary" @click="morphBtnPaused = !morphBtnPaused">
        {{ morphBtnPaused ? "恢复" : "暂停" }}
      </UiButton>
    </div>
    <UiLiquidMorphButton
      :phase="morphBtnPhase"
      :paused="morphBtnPaused"
      @phase-change="morphBtnPhase = $event"
    />
  </div>

  <div v-else-if="name === 'UiMagneticField'" class="catalog-preview-stack">
    <UiMagneticField tilt :strength="14">
      <div
        style="
          padding: 16px;
          border: 1px solid var(--ui-border);
          border-radius: var(--ui-radius);
          background: var(--ui-surface);
          text-align: center;
        "
      >
        <strong>磁吸空间响应表面</strong>
        <p class="small muted" style="margin: 4px 0 0">移动指针感受跟随位移与微倾斜</p>
      </div>
    </UiMagneticField>
  </div>

  <div v-else-if="name === 'UiMagneticVernier'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <span class="small muted">当前焦距：{{ vernierMm.toFixed(1) }} mm</span>
      <UiButton size="sm" variant="secondary" @click="vernierPaused = !vernierPaused">
        {{ vernierPaused ? "恢复" : "暂停" }}
      </UiButton>
    </div>
    <UiMagneticVernier
      :value-mm="vernierMm"
      :paused="vernierPaused"
      @change="vernierMm = $event"
    />
  </div>

  <div v-else-if="name === 'UiMorphPopover'" class="catalog-preview-stack">
    <UiMorphPopover
      :open="morphPopoverOpen"
      trigger-label="切换发布通道"
      label="变形胶囊通道选择"
      @update:open="morphPopoverOpen = $event"
    >
      <div class="catalog-preview-stack" style="padding: 8px">
        <UiButton size="sm" variant="ghost" @click="morphTarget = '生产灰度通道'; morphPopoverOpen = false">
          生产灰度通道
        </UiButton>
        <UiButton size="sm" variant="ghost" @click="morphTarget = '金丝雀预演环境'; morphPopoverOpen = false">
          金丝雀预演环境
        </UiButton>
      </div>
    </UiMorphPopover>
    <span class="small muted">当前通道：{{ morphTarget }}</span>
  </div>

  <div v-else-if="name === 'UiOpticalCommandBar'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <span class="small muted">点击指令：{{ opticalCmdText }}</span>
      <UiButton size="sm" variant="secondary" @click="opticalCmdPaused = !opticalCmdPaused">
        {{ opticalCmdPaused ? "恢复巡航" : "暂停巡航" }}
      </UiButton>
    </div>
    <UiOpticalCommandBar
      :paused="opticalCmdPaused"
      @command="(_idx, item) => (opticalCmdText = item.cmd)"
    />
  </div>

  <div v-else-if="name === 'UiOrbitalMagnifier'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <span class="small muted">球面高度场色散透镜</span>
      <UiButton size="sm" variant="secondary" @click="magnifierPaused = !magnifierPaused">
        {{ magnifierPaused ? "恢复" : "暂停" }}
      </UiButton>
    </div>
    <div class="preview-safe-stage">
      <UiOrbitalMagnifier title="Optics" :paused="magnifierPaused" />
    </div>
  </div>

  <div v-else-if="name === 'UiPaymentSeal'" class="catalog-preview-stack">
    <div class="ui-actions" style="gap: 4px">
      <UiButton size="sm" :variant="sealStatus === 'idle' ? 'primary' : 'ghost'" @click="sealStatus = 'idle'">待签</UiButton>
      <UiButton size="sm" :variant="sealStatus === 'processing' ? 'primary' : 'ghost'" @click="sealStatus = 'processing'">核验中</UiButton>
      <UiButton size="sm" :variant="sealStatus === 'sealed' ? 'primary' : 'ghost'" @click="sealStatus = 'sealed'">已落印</UiButton>
      <UiButton size="sm" :variant="sealStatus === 'failed' ? 'primary' : 'ghost'" @click="sealStatus = 'failed'">失败</UiButton>
    </div>
    <UiPaymentSeal
      :status="sealStatus"
      amount="1,280.00"
      currency="¥"
      title="算力结算核验印章"
      subtitle="企业对公账单 · INV-1201"
      reference-id="SEAL-88412"
    />
  </div>

  <div v-else-if="name === 'UiProgressiveBlur'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <UiButton
        size="sm"
        variant="secondary"
        @click="blurDirection = blurDirection === 'bottom' ? 'top' : 'bottom'"
      >
        羽化方向：{{ blurDirection === "bottom" ? "底部" : "顶部" }}
      </UiButton>
    </div>
    <UiProgressiveBlur :direction="blurDirection" :blur-px="16" :height="68">
      <div style="padding: 16px; background: var(--ui-surface); border: 1px solid var(--ui-border); border-radius: var(--ui-radius)">
        <strong>指数阶梯渐进景深遮罩</strong>
        <p class="small muted" style="margin: 6px 0 0">
          支持顶部与底部渐进羽化，保持内容边缘柔和过渡。
        </p>
      </div>
    </UiProgressiveBlur>
  </div>

  <div v-else-if="name === 'UiRippleSurface'" class="catalog-preview-stack">
    <UiRippleSurface
      bouncy
      as="button"
      style="width: 100%; padding: 16px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius); background: var(--ui-surface); cursor: pointer"
      @click="rippleCount++"
    >
      <strong>点击触发同心圆涟漪与回弹</strong>
      <div class="small muted" style="margin-top: 4px">已点击 {{ rippleCount }} 次</div>
    </UiRippleSurface>
  </div>

  <div v-else-if="name === 'UiSignalOrbit'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <span class="small muted">选中节点：{{ orbitSelected }}</span>
      <UiButton size="sm" variant="secondary" @click="orbitPaused = !orbitPaused">
        {{ orbitPaused ? "恢复轨道" : "暂停轨道" }}
      </UiButton>
    </div>
    <div class="preview-safe-stage preview-safe-centered">
      <UiSignalOrbit
        label="信号轨道拓扑"
        center="CORE"
        :selected-id="orbitSelected"
        :paused="orbitPaused"
        :nodes="[
          { id: 'core', label: 'Core', symbol: '◈' },
          { id: 'ai', label: 'AI', symbol: '✳' },
          { id: 'web', label: 'Web', symbol: 'W' },
          { id: 'fx', label: 'Optics', symbol: '◎' },
        ]"
        @select="orbitSelected = $event"
      />
    </div>
  </div>

  <div v-else-if="name === 'UiTaglineReveal'" class="catalog-preview-stack">
    <UiTaglineReveal
      text="让复杂系统的界面语言克制而有响应"
      :progress="taglineProgress"
      label="标语渐显演示"
    />
    <div class="ui-actions">
      <UiButton size="sm" variant="ghost" @click="taglineProgress = 0.35">35% 揭示</UiButton>
      <UiButton size="sm" variant="ghost" @click="taglineProgress = 0.7">70% 揭示</UiButton>
      <UiButton size="sm" variant="ghost" @click="taglineProgress = 1">100% 完整</UiButton>
    </div>
  </div>

  <div v-else-if="name === 'UiTerminal'" class="catalog-preview-stack">
    <UiTerminal
      title="design-assets · check"
      live
      :lines="[
        { id: '1', text: '$ npm run typecheck', tone: 'plain' },
        { id: '2', text: '✓ vue-tsc passed (0 errors)', tone: 'success' },
        { id: '3', text: '! 10 themes verified under dark & light mode', tone: 'warning' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiTimeline'" class="catalog-preview-stack">
    <UiTimeline
      label="发布核对时间线"
      :steps="timelineSteps"
      @action="toggleTimelineAction"
    />
  </div>

  <!-- 3. motion (3) -->
  <div v-else-if="name === 'UiMotionSurface'" class="catalog-preview-stack">
    <div class="ui-actions" style="gap: 4px">
      <UiButton size="sm" :variant="motionEffect === 'tilt' ? 'primary' : 'ghost'" @click="motionEffect = 'tilt'">倾斜 tilt</UiButton>
      <UiButton size="sm" :variant="motionEffect === 'magnetic' ? 'primary' : 'ghost'" @click="motionEffect = 'magnetic'">磁吸 magnetic</UiButton>
      <UiButton size="sm" :variant="motionEffect === 'reveal' ? 'primary' : 'ghost'" @click="motionEffect = 'reveal'">显现 reveal</UiButton>
    </div>
    <UiMotionSurface :effect="motionEffect">
      <div style="padding: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius); background: var(--ui-surface)">
        <strong>动效响应表面（{{ motionEffect }}）</strong>
        <p class="small muted" style="margin: 4px 0 0">指针移动触发实时响应，自动适配减少动态</p>
      </div>
    </UiMotionSurface>
  </div>

  <div v-else-if="name === 'UiSpotlight'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <UiButton size="sm" variant="secondary" @click="spotlightDisabled = !spotlightDisabled">
        {{ spotlightDisabled ? "启用光斑" : "停用光斑" }}
      </UiButton>
    </div>
    <UiSpotlight label="指针聚光面" :disabled="spotlightDisabled">
      <div style="padding: 14px">
        <strong>指针与焦点聚光光斑</strong>
        <p class="small muted" style="margin: 4px 0 0">移动指针或键盘聚焦内部交互元件观察光斑跟随</p>
      </div>
    </UiSpotlight>
  </div>

  <div v-else-if="name === 'UiTransition'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <div class="ui-actions" style="gap: 4px">
        <UiButton size="sm" :variant="transitionPreset === 'fade' ? 'primary' : 'ghost'" @click="transitionPreset = 'fade'">fade</UiButton>
        <UiButton size="sm" :variant="transitionPreset === 'slide' ? 'primary' : 'ghost'" @click="transitionPreset = 'slide'">slide</UiButton>
        <UiButton size="sm" :variant="transitionPreset === 'scale' ? 'primary' : 'ghost'" @click="transitionPreset = 'scale'">scale</UiButton>
      </div>
      <UiButton size="sm" variant="secondary" @click="transitionShown = !transitionShown">
        {{ transitionShown ? "收起" : "显示" }}
      </UiButton>
    </div>
    <UiTransition :preset="transitionPreset" mode="out-in">
      <div
        v-if="transitionShown"
        key="visible"
        style="padding: 12px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius); background: var(--ui-surface)"
      >
        <strong>过渡内容卡片（{{ transitionPreset }}）</strong>
        <p class="small muted" style="margin: 4px 0 0">支持显隐过渡与焦点自动归还</p>
      </div>
    </UiTransition>
  </div>

  <!-- 4. studio (3) -->
  <div v-else-if="name === 'UiStudioAvatar'" class="catalog-preview-stack">
    <div class="catalog-preview-controls">
      <div class="ui-actions" style="gap: 4px">
        <UiButton size="sm" :variant="avatarState === 'working' ? 'primary' : 'ghost'" @click="avatarState = 'working'">专注</UiButton>
        <UiButton size="sm" :variant="avatarState === 'idle' ? 'primary' : 'ghost'" @click="avatarState = 'idle'">待机</UiButton>
        <UiButton size="sm" :variant="avatarState === 'resting' ? 'primary' : 'ghost'" @click="avatarState = 'resting'">小憩</UiButton>
      </div>
      <UiButton
        size="sm"
        variant="secondary"
        @click="avatarColor = avatarColor === 'sage' ? 'coral' : avatarColor === 'coral' ? 'sky' : 'sage'"
      >
        换色
      </UiButton>
    </div>
    <div class="ui-actions" style="justify-content: center; padding: 8px">
      <UiStudioAvatar name="小苔" :color="avatarColor" :state="avatarState" :size="96" />
    </div>
  </div>

  <div v-else-if="name === 'UiStudioScene'" class="catalog-preview-stack">
    <div class="preview-safe-studio-stage">
      <UiStudioScene
        :members="studioMembers"
        :selected-id="studioSelectedId"
        @select="studioSelectedId = $event.id"
      />
    </div>
    <span class="small muted">当前选中工作室伙伴：{{ studioSelectedId }}</span>
  </div>

  <div v-else-if="name === 'UiStudioWorkbench'" class="catalog-preview-stack">
    <div class="preview-safe-studio-stage">
      <UiStudioWorkbench title="栖间工作台">
        <template #header>
          <strong>栖间 / Studio</strong>
          <UiBadge tone="info">{{ studioSelectedId }}</UiBadge>
        </template>
        <UiStudioScene
          :members="studioMembers"
          :selected-id="studioSelectedId"
          @select="studioSelectedId = $event.id"
        />
        <template #inspector>
          <p class="small muted" style="margin: 0">已选：{{ studioSelectedId }}</p>
        </template>
        <template #footer>紧凑容器内的空间工作台骨架</template>
      </UiStudioWorkbench>
    </div>
  </div>
</template>

<style scoped>
.preview-safe-stage {
  position: relative;
  min-height: 170px;
  max-height: 245px;
  overflow: hidden;
  border-radius: var(--ui-radius);
  border: 1px solid var(--ui-border);
  background: var(--ui-surface);
}

.preview-safe-dark-stage {
  position: relative;
  min-height: 170px;
  max-height: 230px;
  overflow: hidden;
  border-radius: var(--ui-radius);
  border: 1px solid var(--ui-border);
  background: #0b1120;
  display: grid;
  place-items: center;
}

.preview-safe-centered {
  display: grid;
  place-items: center;
  padding: 12px;
}

.preview-stage-overlay {
  position: relative;
  z-index: 1;
  pointer-events: none;
}

.preview-safe-scroll-stage {
  position: relative;
  min-height: 170px;
  max-height: 245px;
  overflow: auto;
  border-radius: var(--ui-radius);
}

.preview-safe-auth-stage {
  position: relative;
  min-height: 170px;
  max-height: 235px;
  overflow: hidden;
  border-radius: var(--ui-radius);
  --ui-auth-height: 200px;
  --ui-auth-width: 100%;
}

.preview-safe-auth-stage :deep(.ui-auth-layout-grid) {
  min-height: 190px;
  max-height: 235px;
}

.preview-safe-auth-stage :deep(.ui-auth-visual) {
  min-height: 110px;
  padding: 14px;
  gap: 8px;
}

.preview-safe-auth-stage :deep(.ui-auth-form) {
  padding: 14px;
  gap: 8px;
}

.preview-safe-studio-stage {
  position: relative;
  min-height: 170px;
  max-height: 245px;
  overflow: auto;
  border-radius: var(--ui-radius);
  border: 1px solid var(--ui-border);
}

.preview-safe-studio-stage :deep(.ui-studio-scene) {
  min-height: 200px;
  padding: 64px 12px 14px;
}
</style>
