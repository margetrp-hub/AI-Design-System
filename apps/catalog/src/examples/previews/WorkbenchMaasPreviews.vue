<script lang="ts">
export const HANDLED_NAMES = [
  "UiAvatarStack",
  "UiCalendarMonth",
  "UiCurlPreview",
  "UiDiffViewer",
  "UiDotMatrixNumber",
  "UiEndpointCard",
  "UiExpandableCard",
  "UiHoverDetailCard",
  "UiInlineEditableText",
  "UiJsonEditorField",
  "UiModelSelector",
  "UiMultiSelect",
  "UiPricingMatrix",
  "UiPropertySheet",
  "UiProviderBadge",
  "UiProxyNodeCard",
  "UiRangeSlider",
  "UiRatingInput",
  "UiRoutingRuleCard",
  "UiScheduleTimeline",
  "UiSearchCommandBar",
  "UiSecretField",
  "UiSectionNav",
  "UiSegmentedControl",
  "UiShortcutKey",
  "UiSplitInspector",
  "UiStackedTags",
  "UiStepper",
  "UiTimePicker",
  "UiTokenBreakdown",
  "UiToolbar",
  "UiTreeView",
  "UiViewSwitcher",
  "UiWebhookLogRow",
  "UiWorkspaceCustomizer",
  "UiWorkspaceTabs",
] as const;
</script>

<script setup lang="ts">
import { ref } from "vue";
import {
  UiAvatarStack,
  UiBadge,
  UiButton,
  UiCalendarMonth,
  UiCurlPreview,
  UiDiffViewer,
  UiDotMatrixNumber,
  UiEndpointCard,
  UiExpandableCard,
  UiHoverDetailCard,
  UiInlineEditableText,
  UiJsonEditorField,
  UiModelSelector,
  UiMultiSelect,
  UiPricingMatrix,
  UiPropertySheet,
  UiProviderBadge,
  UiProxyNodeCard,
  UiRangeSlider,
  UiRatingInput,
  UiRoutingRuleCard,
  UiScheduleTimeline,
  UiSearchCommandBar,
  UiSecretField,
  UiSectionNav,
  UiSegmentedControl,
  UiShortcutKey,
  UiSplitInspector,
  UiStackedTags,
  UiStepper,
  UiTabs,
  UiTimePicker,
  UiTokenBreakdown,
  UiToolbar,
  UiTreeView,
  UiViewSwitcher,
  UiWebhookLogRow,
  UiWorkspaceCustomizer,
  UiWorkspaceTabs,
  type AvatarStackItem,
  type CalendarDayMark,
  type CalendarLegendItem,
  type CodeSnippetTab,
  type ModelOption,
  type PricingRow,
  type PropertyField,
  type RoutingTarget,
  type ScheduleEvent,
  type ScheduleLane,
  type SectionNavItem,
  type StepperItem,
  type TreeNode,
  type UiOption,
  type ViewOption,
  type WorkspaceTabItem,
} from "@ai-design-system/ui";

defineProps<{ name: string }>();

// UiAvatarStack
const avatarItems: AvatarStackItem[] = [
  { id: "a1", name: "陈默", role: "架构" },
  { id: "a2", name: "周禾", role: "视觉" },
  { id: "a3", name: "林致远", role: "网关" },
  { id: "a4", name: "苏叶", role: "QA" },
  { id: "a5", name: "沈星", role: "运维" },
];
const avatarMax = ref(3);

// UiCalendarMonth
const calYear = ref(2026);
const calMonth = ref(12);
const calSelected = ref("2026-12-27");
const calVariant = ref<"schedule" | "grid">("schedule");
const calSeries = ref<string | null>(null);
const calMarks: CalendarDayMark[] = [
  { date: "2026-12-27", count: 1, label: "Antigravity 重置", meta: "12/27 10:46", tone: "info", series: "antigravity" },
  { date: "2027-01-02", count: 1, label: "Codex 重置", meta: "1/2 10:52", tone: "success", series: "codex" },
];
const calLegend: CalendarLegendItem[] = [
  { id: "codex", series: "codex", label: "Codex", meta: "1/2 10:52", tone: "success", date: "2027-01-02" },
  { id: "antigravity", series: "antigravity", label: "Antigravity", meta: "12/27 10:46", tone: "info", date: "2026-12-27" },
];
function onMonthChange(payload: { year: number; month: number }) {
  calYear.value = payload.year;
  calMonth.value = payload.month;
}

// UiCurlPreview
const curlSnippets: CodeSnippetTab[] = [
  {
    id: "curl",
    label: "cURL",
    code: 'curl -X POST https://api.ohlao.dev/v1/chat/completions \\\n  -H "Authorization: Bearer $API_KEY" \\\n  -d \'{"model":"gpt-4o","stream":true}\'',
  },
  {
    id: "ts",
    label: "TypeScript",
    code: 'const res = await client.chat.completions.create({\n  model: "gpt-4o",\n  messages: [{ role: "user", content: "Hello" }],\n});',
  },
];

// UiDiffViewer
const diffBefore = "export const theme = {\n  design: 'base',\n  radius: 8,\n};";
const diffAfter = "export const theme = {\n  design: 'ios',\n  material: 'liquid',\n  radius: 16,\n};";

// UiEndpointCard
const endpointStatus = ref<"healthy" | "degraded" | "offline" | "unknown">("healthy");
const endpointLatency = ref(24);
const endpointNote = ref("");
function probeEndpoint() {
  endpointStatus.value = endpointStatus.value === "healthy" ? "degraded" : "healthy";
  endpointLatency.value = endpointStatus.value === "healthy" ? 21 : 148;
  endpointNote.value = `探活完成：${endpointLatency.value}ms`;
}

// UiInlineEditableText
const inlineTitle = ref("生产网关主集群 v1.17");

// UiJsonEditorField
const jsonDraft = ref('{\n  "model": "gpt-4o",\n  "temperature": 0.4,\n  "stream": true\n}');

// UiModelSelector
const selectedModel = ref("gpt-4o");
const maasModels: ModelOption[] = [
  {
    id: "gpt-4o",
    name: "GPT-4o Omni",
    provider: "OpenAI",
    contextWindow: "128K",
    pricingLabel: "$2.5 / 1M",
    capabilities: ["Vision", "Tools"],
    status: "available",
  },
  {
    id: "claude-3.7",
    name: "Claude 3.7 Sonnet",
    provider: "Anthropic",
    contextWindow: "200K",
    pricingLabel: "$3.0 / 1M",
    capabilities: ["Thinking", "Code"],
    status: "available",
  },
  {
    id: "deepseek-r1",
    name: "DeepSeek-R1",
    provider: "DeepSeek",
    contextWindow: "64K",
    pricingLabel: "$0.55 / 1M",
    capabilities: ["Reasoning"],
    status: "degraded",
  },
];

// UiMultiSelect
const multiSelected = ref(["vue", "tokens"]);
const multiOptions: UiOption[] = [
  { value: "vue", label: "Vue 3" },
  { value: "react", label: "React 19" },
  { value: "tokens", label: "Tokens CSS" },
  { value: "webgl", label: "WebGL2 Optics" },
];

// UiPricingMatrix
const pricingRows: PricingRow[] = [
  {
    id: "p1",
    model: "gpt-4o",
    provider: "OpenAI",
    inputPrice: "$2.50",
    outputPrice: "$10.00",
    cachePrice: "$1.25",
    multiplier: "1.0x",
    unit: "/ 1M",
  },
  {
    id: "p2",
    model: "claude-3.7-sonnet",
    provider: "Anthropic",
    inputPrice: "$3.00",
    outputPrice: "$15.00",
    cachePrice: "$0.30",
    multiplier: "1.2x",
    unit: "/ 1M",
  },
];

// UiPropertySheet
const propFields = ref<PropertyField[]>([
  { key: "name", label: "节点名称", value: "edge-gateway-01", type: "text" },
  { key: "timeout", label: "超时 (ms)", value: "3000", type: "number" },
  {
    key: "mode",
    label: "调度策略",
    value: "latency",
    type: "select",
    options: [
      { value: "latency", label: "最低延迟" },
      { value: "weighted", label: "按权重" },
    ],
  },
]);
function handlePropChange(payload: { key: string; value: string }) {
  propFields.value = propFields.value.map((f) =>
    f.key === payload.key ? { ...f, value: payload.value } : f,
  );
}

// UiProviderBadge
const providerStatus = ref<"active" | "degraded" | "paused">("active");

// UiProxyNodeCard
const proxyStatus = ref<"online" | "slow" | "down" | "unknown">("online");
const proxyLatency = ref(34);
function probeProxy() {
  proxyStatus.value = proxyStatus.value === "online" ? "slow" : "online";
  proxyLatency.value = proxyStatus.value === "online" ? 28 : 165;
}

// UiRangeSlider
const rangeMin = ref(20);
const rangeMax = ref(80);

// UiRatingInput
const ratingVal = ref(4);

// UiRoutingRuleCard
const ruleEnabled = ref(true);
const ruleNote = ref("");
const routingTargets: RoutingTarget[] = [
  { id: "rt1", name: "azure-east-2", weight: 70 },
  { id: "rt2", name: "openai-backup", weight: 30, fallback: true },
];

// UiScheduleTimeline
const scheduleSelected = ref("");
const scheduleLanes: ScheduleLane[] = [
  { id: "lane1", label: "推理集群 A", subtitle: "H100 x 8" },
  { id: "lane2", label: "微调队列 B", subtitle: "A100 x 4" },
];
const scheduleEvents: ScheduleEvent[] = [
  { id: "ev1", laneId: "lane1", title: "高峰流量护航", startHour: 9, endHour: 14, tone: "info", meta: "QPS 1.2k" },
  { id: "ev2", laneId: "lane2", title: "LoRA 权重合并", startHour: 12, endHour: 18, tone: "success", meta: "45 min" },
];

// UiSearchCommandBar
const cmdBarQuery = ref("");
const cmdBarSubmitted = ref("");

// UiSecretField
const secretVal = ref("sk-live-98f21a4b6c3d0042");
const secretActionNote = ref("");

// UiSectionNav
const sectionActive = ref("intro");
const sectionItems: SectionNavItem[] = [
  { id: "intro", label: "设计原则", level: 1 },
  { id: "tokens", label: "语义色阶映射", level: 2 },
  { id: "api", label: "组件接口契约", level: 1 },
];
function preventHashJump(event: MouseEvent) {
  const anchor = (event.target as HTMLElement | null)?.closest("a");
  if (anchor) event.preventDefault();
}

// UiSegmentedControl
const segmentedVal = ref("preview");
const segmentedOptions: UiOption[] = [
  { value: "preview", label: "实时预览" },
  { value: "tokens", label: "令牌变量" },
  { value: "code", label: "代码片段" },
];

// UiSplitInspector
const splitInspectorOpen = ref(true);

// UiStackedTags
const stackedTagsList = [
  "Vue 3",
  "React 19",
  "Tokens",
  "WebGL2",
  "Optical Glass",
  "Zero Runtime",
];

// UiStepper
const stepperCurrent = ref("build");
const stepperItems: StepperItem[] = [
  { id: "design", title: "规范锁定", status: "done" },
  { id: "build", title: "构建包产物" },
  { id: "verify", title: "视觉门禁" },
];

// UiTimePicker
const pickedTime = ref("14:30");

// UiTokenBreakdown
const tokenMode = ref<"normal" | "cached">("cached");

// UiToolbar
const toolbarDensity = ref<"comfortable" | "compact">("comfortable");
const toolbarActionNote = ref("");

// UiTreeView
const treeSelected = ref("tokens");
const treeExpanded = ref(["packages", "ui"]);
const treeNodes: TreeNode[] = [
  {
    id: "packages",
    label: "packages",
    badge: 3,
    children: [
      {
        id: "ui",
        label: "ui/src",
        children: [
          { id: "tokens", label: "tokens.ts", badge: "TS" },
          { id: "workbench", label: "workbench/", badge: 12 },
        ],
      },
      { id: "styles", label: "styles", badge: "CSS" },
    ],
  },
];

// UiViewSwitcher
const viewMode = ref("grid");
const viewOptions: ViewOption[] = [
  { id: "list", label: "列表" },
  { id: "grid", label: "网格" },
  { id: "board", label: "看板" },
];

// UiWebhookLogRow
const webhookReplayed = ref("");

// UiWorkspaceTabs
const workspaceActive = ref("tab1");
const workspaceTabs = ref<WorkspaceTabItem[]>([
  { id: "tab1", title: "tokens.css", closable: true },
  { id: "tab2", title: "UiTheme.vue", closable: true, dirty: true },
  { id: "tab3", title: "manifest.json", closable: true },
]);
let nextTabSeq = 4;
function closeWorkspaceTab(id: string) {
  if (workspaceTabs.value.length <= 1) return;
  workspaceTabs.value = workspaceTabs.value.filter((t) => t.id !== id);
  if (workspaceActive.value === id) {
    workspaceActive.value = workspaceTabs.value[0]?.id ?? "";
  }
}
function addWorkspaceTab() {
  const id = `tab${nextTabSeq++}`;
  workspaceTabs.value = [...workspaceTabs.value, { id, title: `draft-${id}.ts`, closable: true, dirty: true }];
  workspaceActive.value = id;
}
</script>

<template>
  <div v-if="name === 'UiAvatarStack'" class="catalog-preview-stack">
    <div class="ui-actions" style="justify-content: space-between">
      <UiAvatarStack :items="avatarItems" :max="avatarMax" label="项目协作成员" />
      <div class="ui-actions">
        <UiButton size="sm" variant="ghost" @click="avatarMax = avatarMax === 3 ? 5 : 3">
          {{ avatarMax === 3 ? "展开全部" : "折叠为 3" }}
        </UiButton>
      </div>
    </div>
  </div>

  <div v-else-if="name === 'UiCalendarMonth'" class="catalog-preview-stack" style="min-width: 0; max-width: 100%">
    <div class="ui-actions" style="justify-content: space-between">
      <span class="small muted">已选日期：{{ calSelected || "未选择" }}</span>
      <UiButton size="sm" variant="ghost" @click="calVariant = calVariant === 'schedule' ? 'grid' : 'schedule'">
        切换为{{ calVariant === "schedule" ? "标准网格" : "排期点标" }}
      </UiButton>
    </div>
    <UiCalendarMonth
      v-model:selected="calSelected"
      v-model:active-series="calSeries"
      :variant="calVariant"
      :locale="calVariant === 'schedule' ? 'en' : 'zh'"
      :year="calYear"
      :month="calMonth"
      today="2026-12-26"
      :subtitle="calVariant === 'schedule' ? '7-day resets' : undefined"
      :marks="calMarks"
      :legend="calVariant === 'schedule' ? calLegend : []"
      @change-month="onMonthChange"
    />
  </div>

  <div v-else-if="name === 'UiCurlPreview'" class="catalog-preview-stack" style="min-width: 0; max-width: 100%">
    <UiCurlPreview title="对话补全 API" :snippets="curlSnippets" />
  </div>

  <div v-else-if="name === 'UiDiffViewer'" class="catalog-preview-stack" style="min-width: 0; max-width: 100%">
    <div class="ui-scroll-x" style="max-width: 100%; min-width: 0">
      <UiDiffViewer
        title="主题配置对比"
        before-label="基线"
        after-label="光学升级"
        :before="diffBefore"
        :after="diffAfter"
      />
    </div>
  </div>

  <div v-else-if="name === 'UiEndpointCard'" class="catalog-preview-stack">
    <UiEndpointCard
      name="cn-east-gateway"
      base-url="https://gw-east.ohlao.dev/v1"
      region="华东 · 上海"
      :status="endpointStatus"
      :latency-ms="endpointLatency"
      :models-count="18"
      @test="probeEndpoint"
      @configure="endpointNote = '已打开路由权重配置'"
    />
    <span v-if="endpointNote" class="small muted">{{ endpointNote }}</span>
  </div>

  <div v-else-if="name === 'UiHoverDetailCard'" class="catalog-preview-stack" style="min-height: 110px">
    <UiHoverDetailCard
      trigger-label="悬停或点击查看详情"
      title="光学液态折射引擎"
      description="WebGL2 采样与色散边线"
      meta="GPU 帧耗时 < 1.2ms"
    />
  </div>

  <div v-else-if="name === 'UiInlineEditableText'" class="catalog-preview-stack">
    <UiInlineEditableText v-model="inlineTitle" label="工作区标题（点击编辑）" />
    <span class="small muted">当前值：{{ inlineTitle }}</span>
  </div>

  <div v-else-if="name === 'UiJsonEditorField'" class="catalog-preview-stack">
    <UiJsonEditorField v-model="jsonDraft" label="模型推理参数 JSON" />
  </div>

  <div v-else-if="name === 'UiModelSelector'" class="catalog-preview-stack">
    <UiModelSelector v-model="selectedModel" :models="maasModels" label="推理模型选择" />
    <span class="small muted">已选择模型：{{ selectedModel }}</span>
  </div>

  <div v-else-if="name === 'UiMultiSelect'" class="catalog-preview-stack">
    <UiMultiSelect v-model="multiSelected" label="技术栈标签（多选）" :options="multiOptions" />
    <span class="small muted">已勾选：{{ multiSelected.join(" / ") || "无" }}</span>
  </div>

  <div v-else-if="name === 'UiPricingMatrix'" class="catalog-preview-stack" style="min-width: 0; max-width: 100%">
    <div class="ui-scroll-x" style="max-width: 100%; min-width: 0">
      <UiPricingMatrix :rows="pricingRows" label="MaaS 模型计费矩阵" />
    </div>
  </div>

  <div v-else-if="name === 'UiPropertySheet'" class="catalog-preview-stack">
    <UiPropertySheet title="运行节点属性" :fields="propFields" @change-field="handlePropChange" />
  </div>

  <div v-else-if="name === 'UiProviderBadge'" class="catalog-preview-stack">
    <div class="ui-actions">
      <UiProviderBadge provider="OpenAI" :status="providerStatus" region="us-east" />
      <UiProviderBadge provider="Anthropic" status="active" region="us-west" />
      <UiProviderBadge provider="DeepSeek" status="degraded" region="ap-east" />
    </div>
    <div class="ui-actions">
      <UiButton size="sm" variant="ghost" @click="providerStatus = providerStatus === 'active' ? 'paused' : 'active'">
        切换 OpenAI 状态
      </UiButton>
    </div>
  </div>

  <div v-else-if="name === 'UiProxyNodeCard'" class="catalog-preview-stack">
    <UiProxyNodeCard
      name="tokyo-edge-02"
      protocol="gRPC / TLS 1.3"
      exit-ip="198.51.100.42"
      region="ap-northeast"
      :status="proxyStatus"
      :latency-ms="proxyLatency"
      @probe="probeProxy"
    />
  </div>

  <div v-else-if="name === 'UiRangeSlider'" class="catalog-preview-stack">
    <UiRangeSlider v-model:start="rangeMin" v-model:end="rangeMax" label="并发安全阈值区间" unit="%" />
    <span class="small muted">区间：{{ rangeMin }}% – {{ rangeMax }}%</span>
  </div>

  <div v-else-if="name === 'UiRatingInput'" class="catalog-preview-stack">
    <UiRatingInput v-model="ratingVal" :max="5" label="回答质量评分" />
    <span class="small muted">当前评分：{{ ratingVal }} / 5 星</span>
  </div>

  <div v-else-if="name === 'UiRoutingRuleCard'" class="catalog-preview-stack">
    <UiRoutingRuleCard
      name="主力对话按权重路由"
      strategy="weighted"
      :enabled="ruleEnabled"
      :targets="routingTargets"
      @toggle="ruleEnabled = !ruleEnabled"
      @edit="ruleNote = '已触发编辑权重规则'"
    />
    <span v-if="ruleNote" class="small muted">{{ ruleNote }}</span>
  </div>

  <div v-else-if="name === 'UiScheduleTimeline'" class="catalog-preview-stack" style="min-width: 0; max-width: 100%">
    <div class="ui-scroll-x" style="max-width: 100%; min-width: 0">
      <UiScheduleTimeline
        :lanes="scheduleLanes"
        :items="scheduleEvents"
        :start-hour="8"
        :end-hour="20"
        @select-event="scheduleSelected = $event"
      />
    </div>
    <span class="small muted">
      {{ scheduleSelected ? `选中排期任务：${scheduleSelected}` : "点击时间条选中排期任务" }}
    </span>
  </div>

  <div v-else-if="name === 'UiSearchCommandBar'" class="catalog-preview-stack">
    <UiSearchCommandBar
      v-model:query="cmdBarQuery"
      placeholder="输入组件名或命令并回车…"
      shortcut-hint="Ctrl K"
      @submit="cmdBarSubmitted = $event"
    />
    <span class="small muted">
      {{ cmdBarSubmitted ? `已提交：${cmdBarSubmitted}` : "实时绑定输入关键词" }}
    </span>
  </div>

  <div v-else-if="name === 'UiSecretField'" class="catalog-preview-stack">
    <UiSecretField
      label="Production API Key"
      :secret="secretVal"
      :scopes="['chat:write', 'models:read']"
      last-used="5 分钟前"
      rotatable
      revokable
      @rotate="secretVal = 'sk-live-' + Math.random().toString(16).slice(2, 10); secretActionNote = '密钥已轮换'"
      @revoke="secretActionNote = '已提交吊销请求'"
    />
    <span v-if="secretActionNote" class="small muted">{{ secretActionNote }}</span>
  </div>

  <div v-else-if="name === 'UiSectionNav'" class="catalog-preview-stack" @click.capture="preventHashJump">
    <UiSectionNav v-model:active-id="sectionActive" title="文档章节" :items="sectionItems" />
    <span class="small muted">当前激活章节：{{ sectionActive }}</span>
  </div>

  <div v-else-if="name === 'UiSegmentedControl'" class="catalog-preview-stack">
    <UiSegmentedControl
      v-model="segmentedVal"
      label="视图切换"
      :options="[
        { value: 'overview', label: '概览', badge: 6 },
        { value: 'analytics', label: '经营分析' },
        { value: 'alerts', label: '告警', badge: 2 },
        { value: 'settings', label: '配置' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiShortcutKey'" class="catalog-preview-stack">
    <div class="ui-actions" style="justify-content: space-between">
      <span class="small muted">打开命令面板</span>
      <UiShortcutKey :keys="['Ctrl', 'K']" />
    </div>
    <div class="ui-actions" style="justify-content: space-between">
      <span class="small muted">保存并格式化</span>
      <UiShortcutKey :keys="['⌘', 'Shift', 'S']" />
    </div>
  </div>

  <div v-else-if="name === 'UiSplitInspector'" class="catalog-preview-stack" style="min-width: 0; max-width: 100%">
    <div class="ui-actions" style="justify-content: space-between">
      <span class="small muted">右侧检查器：{{ splitInspectorOpen ? "展开" : "已收起" }}</span>
      <UiButton v-if="!splitInspectorOpen" size="sm" variant="secondary" @click="splitInspectorOpen = true">
        重新展开检查器
      </UiButton>
    </div>
    <UiSplitInspector v-model:inspector-open="splitInspectorOpen" inspector-title="属性详情">
      <div style="padding: 8px; font-size: 12px">主列表画布内容区</div>
      <template #inspector>
        <p class="small muted" style="margin: 0">可随时收起与展开的上下文详情栏。</p>
      </template>
    </UiSplitInspector>
  </div>

  <div v-else-if="name === 'UiStackedTags'" class="catalog-preview-stack">
    <UiStackedTags :tags="stackedTagsList" :max-visible="3" />
  </div>

  <div v-else-if="name === 'UiStepper'" class="catalog-preview-stack">
    <UiStepper v-model:current="stepperCurrent" :steps="stepperItems" clickable />
    <span class="small muted">点击步骤切换当前节点：{{ stepperCurrent }}</span>
  </div>

  <div v-else-if="name === 'UiTimePicker'" class="catalog-preview-stack">
    <UiTimePicker v-model="pickedTime" label="定时任务触发时间" />
    <span class="small muted">当前已选时间：{{ pickedTime }}</span>
  </div>

  <div v-else-if="name === 'UiTokenBreakdown'" class="catalog-preview-stack">
    <UiTabs
      v-model="tokenMode"
      label="缓存命中情景"
      variant="segment"
      :items="[
        { value: 'cached', label: '高缓存命中' },
        { value: 'normal', label: '常规请求' },
      ]"
    />
    <UiTokenBreakdown
      :input-tokens="tokenMode === 'cached' ? 2400 : 8200"
      :output-tokens="tokenMode === 'cached' ? 1200 : 2100"
      :cached-tokens="tokenMode === 'cached' ? 6400 : 400"
    />
  </div>

  <div v-else-if="name === 'UiToolbar'" class="catalog-preview-stack">
    <UiTabs
      v-model="toolbarDensity"
      label="工具栏密度"
      variant="segment"
      :items="[
        { value: 'comfortable', label: '标准' },
        { value: 'compact', label: '紧凑' },
      ]"
    />
    <UiToolbar :density="toolbarDensity" label="文档操作栏">
      <template #start>
        <UiBadge tone="info">Draft</UiBadge>
      </template>
      <UiButton size="sm" variant="ghost" @click="toolbarActionNote = '执行了校验'">校验</UiButton>
      <template #end>
        <UiButton size="sm" variant="primary" @click="toolbarActionNote = '已保存草稿'">保存</UiButton>
      </template>
    </UiToolbar>
    <span v-if="toolbarActionNote" class="small muted">{{ toolbarActionNote }}</span>
  </div>

  <div v-else-if="name === 'UiTreeView'" class="catalog-preview-stack">
    <UiTreeView
      v-model:selected="treeSelected"
      v-model:expanded="treeExpanded"
      :nodes="treeNodes"
      searchable
      label="仓库目录树"
    />
    <span class="small muted">当前选中节点：{{ treeSelected }}</span>
  </div>

  <div v-else-if="name === 'UiViewSwitcher'" class="catalog-preview-stack">
    <UiViewSwitcher v-model="viewMode" :views="viewOptions" label="画布呈现方式" />
    <span class="small muted">当前视图：{{ viewMode }}</span>
  </div>

  <div v-else-if="name === 'UiWebhookLogRow'" class="catalog-preview-stack">
    <UiWebhookLogRow
      event-id="evt_01JEG"
      event-name="invoice.paid"
      :status-code="200"
      :latency-ms="86"
      timestamp="22:04:18"
      payload='{"invoiceId":"inv_9821","amount":12800}'
      @replay="webhookReplayed = `已重放事件：${$event}`"
    />
    <span v-if="webhookReplayed" class="small muted">{{ webhookReplayed }}</span>
  </div>

  <div v-else-if="name === 'UiWorkspaceTabs'" class="catalog-preview-stack" style="min-width: 0; max-width: 100%">
    <UiWorkspaceTabs
      v-model:active-id="workspaceActive"
      :tabs="workspaceTabs"
      @close="closeWorkspaceTab"
      @add="addWorkspaceTab"
    />
    <span class="small muted">当前激活页签：{{ workspaceActive }}（支持新增与关闭）</span>
  </div>

  <div v-else-if="name === 'UiWorkspaceCustomizer'" class="catalog-preview-stack">
    <UiWorkspaceCustomizer
      :sections="[
        { id: 'overview', label: '经营概况', locked: true },
        { id: 'tasks', label: '我的待办' },
        { id: 'insights', label: '业务洞察', defaultHidden: true },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiExpandableCard'" class="catalog-preview-stack">
    <UiExpandableCard title="网关吞吐概览" subtitle="免跳页查看时段明细" mode="inline">
      <UiDotMatrixNumber value="37.9K" unit="req/s" tone="accent" />
      <template #detail>
        <span class="small muted">P95 142ms · P99 268ms · 全部 12 节点正常</span>
      </template>
    </UiExpandableCard>
  </div>

  <div v-else-if="name === 'UiDotMatrixNumber'" class="catalog-preview-stack">
    <div style="display: flex; gap: var(--ui-space-5); align-items: flex-end; flex-wrap: wrap">
      <UiDotMatrixNumber value="60" label="负载指数" unit="%" tone="accent" />
      <UiDotMatrixNumber value="27°" label="机房温度" tone="success" />
    </div>
  </div>
</template>
