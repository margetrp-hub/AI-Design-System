<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watchEffect } from "vue";
import "@ai-design-system/styles/ai.css";
import "@ai-design-system/styles/effects.css";
import "@ai-design-system/styles/desktop-shell.css";
import "@ai-design-system/styles/studio.css";
import release from "../../../../package.json";
import {
  UiAccordion,
  UiActionFeedbackButton,
  UiAgentPlanBar,
  UiAiComposer,
  UiAlert,
  UiAnimatedChecklist,
  UiAppearancePicker,
  UiApprovalCard,
  UiArcGauge,
  UiSplitArcChart,
  UiFunnelChart,
  UiAvatar,
  UiBadge,
  UiBentoGrid,
  UiBookmarkToggle,
  UiBreadcrumbs,
  UiButton,
  UiCheckbox,
  UiCombobox,
  UiContextMeter,
  UiCopyButton,
  UiCtaBand,
  UiDataTable,
  UiDualCompare,
  UiDynamicIsland,
  UiElasticSlider,
  UiEmptyState,
  UiEvalScoreCard,
  UiExpandableSearch,
  UiField,
  UiFocusCards,
  UiInput,
  UiKanbanBoard,
  UiLedgerRow,
  UiLiquidActionButton,
  UiMarquee,
  UiMetadataList,
  UiMetricSparkCard,
  UiNotificationBell,
  UiNumberInput,
  UiNumberTicker,
  UiPageHeader,
  UiPagination,
  UiPaginationDots,
  UiPinInput,
  UiPopconfirm,
  UiPopover,
  UiProgress,
  UiPullCordSwitch,
  UiQrCode,
  UiQuotaGauge,
  UiRadioGroup,
  UiRateLimitBadge,
  UiRotaryDial,
  UiSelect,
  UiSeparator,
  UiSkeleton,
  UiSlideToConfirm,
  UiSlider,
  UiSlotCounter,
  UiSparkAreaChart,
  UiStatCard,
  UiStatusIsland,
  UiSurface,
  UiSwitch,
  UiTabs,
  UiTagsInput,
  UiTextReveal,
  UiTextScramble,
  UiTextarea,
  UiThinkingBlock,
  UiTooltip,
  UiWaveLoader,
  UiWordSwitch,
  type KanbanColumn,
  type ChecklistItem,
  type DataColumn,
  type DynamicIslandStatus,
  type Palette,
  type Mode,
  type DesignStyle,
} from "@ai-design-system/ui";
import type { ActionFeedbackState } from "@ai-design-system/ui";
import { resolveComponentRoute } from "./component-routes";

export interface PreviewComponentItem {
  id: string;
  name: string;
  framework: "vue" | "react";
  layer: string;
  domain: string;
  purpose: string;
  props: string[];
  events: string[];
}

const props = defineProps<{ item: PreviewComponentItem; hideHeader?: boolean }>();
const emit = defineEmits<{
  openDemo: [];
  coverage: [payload: { exact: number; ready: boolean }];
}>();

const routeInfo = computed(() =>
  resolveComponentRoute(props.item.name, props.item.domain, props.item.layer),
);

const headerFrosted = ref(true);
const headerTint = ref("#0f172a");
const headerProgress = ref([32]);

const inputText = ref("production-gateway");
const textareaText = ref("支持 10 套视觉语言与双端对齐。");
const numberVal = ref<number | undefined>(24);
const selectVal = ref("production");
const switchVal = ref(true);
const switchCompact = ref(false);
const switchLarge = ref(true);
const checkboxVal = ref(true);
const radioVal = ref("liquid");
const sliderVal = ref([24, 78]);
const singleSliderVal = ref([64]);
const elasticVal = ref(58);
const dialVal = ref(42);
const pullSwitchVal = ref(true);
const pinVal = ref(["4", "8", "", "", "", ""]);
const pinMask = ref(false);
const pinErr = ref("");
const tagsVal = ref(["Vue 3", "React 19", "Tactile"]);
const comboVal = ref("ios");
const tabsVal = ref("overview");
const accordionVal = ref(["a1"]);
const searchVal = ref("");
const searchSubmitted = ref("");
const slideConfirmed = ref(false);
const actionState = ref<ActionFeedbackState>("idle");
const bookmarked = ref(true);
const bookmarkCount = ref(128);
const bellCount = ref(3);
const islandStatus = ref<DynamicIslandStatus>("progress");
const pageVal = ref(2);
const dotVal = ref(1);
const popoverOpen = ref(false);
const popconfirmOpen = ref(false);
const popconfirmResult = ref("等待确认");
const focusedCardId = ref("");
const quotaUsed = ref(7820);
const aiPrompt = ref("");
const approvalStatus = ref<"pending" | "approved" | "rejected">("pending");
const compareMode = ref<"split" | "side-by-side">("split");
const comparePos = ref(52);
const scrambleKey = ref(0);
const pickerMode = ref<Mode>("light");
const pickerDesign = ref<DesignStyle>("ios");
const pickerPalette = ref<Palette>("ios");
const checklistItems = ref<ChecklistItem[]>([
  { id: "c1", label: "对齐光学透镜色彩映射", done: true },
  { id: "c2", label: "验证亮暗模式文字对比度", done: false },
]);

const kanbanCols = ref<KanbanColumn[]>([
  {
    id: "todo",
    title: "待处理",
    wipLimit: 3,
    cards: [
      { id: "k1", title: "页头毛玻璃校验", tag: "UI", tone: "info" },
    ],
  },
  {
    id: "done",
    title: "已完成",
    cards: [
      { id: "k2", title: "双端组件齐平", tag: "Core", tone: "success" },
    ],
  },
]);

function handleKanbanMove(payload: {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
}) {
  const src = kanbanCols.value.find((c) => c.id === payload.fromColumnId);
  const dst = kanbanCols.value.find((c) => c.id === payload.toColumnId);
  if (!src || !dst) return;
  const card = src.cards.find((c) => c.id === payload.cardId);
  if (!card) return;
  src.cards = src.cards.filter((c) => c.id !== payload.cardId);
  dst.cards = [...dst.cards, card];
}

function triggerFeedbackDemo() {
  if (actionState.value === "pending" || actionState.value === "progress") return;
  actionState.value = "pending";
  setTimeout(() => {
    actionState.value = "success";
  }, 650);
}

const tableCols: DataColumn<{ name: string; layer: string; status: string }>[] = [
  { key: "name", label: "组件" },
  { key: "layer", label: "分层" },
  { key: "status", label: "状态" },
];
const tableRows = [
  { id: "r1", name: "UiPageHeader", layer: "core", status: "已就绪" },
  { id: "r2", name: "UiSurface", layer: "core", status: "折射" },
];

const EXACT_HANDLED = new Set([
  "UiPageHeader",
  "UiAppearancePicker",
  "UiExpandableSearch",
  "UiFocusCards",
  "UiQuotaGauge",
  "UiKanbanBoard",
  "UiLedgerRow",
  "UiSurface",
  "UiButton",
  "UiCopyButton",
  "UiInput",
  "UiTextarea",
  "UiField",
  "UiNumberInput",
  "UiSelect",
  "UiCombobox",
  "UiSwitch",
  "UiCheckbox",
  "UiRadioGroup",
  "UiSlider",
  "UiElasticSlider",
  "UiRotaryDial",
  "UiPullCordSwitch",
  "UiPinInput",
  "UiTagsInput",
  "UiTabs",
  "UiAccordion",
  "UiBreadcrumbs",
  "UiSeparator",
  "UiBadge",
  "UiAlert",
  "UiProgress",
  "UiSkeleton",
  "UiAvatar",
  "UiEmptyState",
  "UiDynamicIsland",
  "UiStatusIsland",
  "UiNotificationBell",
  "UiSlideToConfirm",
  "UiActionFeedbackButton",
  "UiLiquidActionButton",
  "UiBookmarkToggle",
  "UiPagination",
  "UiPaginationDots",
  "UiStatCard",
  "UiSparkAreaChart",
  "UiArcGauge",
  "UiSplitArcChart",
  "UiFunnelChart",
  "UiQrCode",
  "UiMetadataList",
  "UiDataTable",
  "UiBentoGrid",
  "UiCtaBand",
  "UiPopover",
  "UiPopconfirm",
  "UiTooltip",
  "UiSlotCounter",
  "UiNumberTicker",
  "UiTextReveal",
  "UiTextScramble",
  "UiMarquee",
  "UiWordSwitch",
  "UiWaveLoader",
  "UiDualCompare",
  "UiAnimatedChecklist",
  "UiApprovalCard",
  "UiAiComposer",
  "UiThinkingBlock",
  "UiAgentPlanBar",
  "UiContextMeter",
  "UiEvalScoreCard",
  "UiMetricSparkCard",
  "UiRateLimitBadge",
]);

const CoreShellPreviews = defineAsyncComponent(
  () => import("./previews/CoreShellPreviews.vue"),
);
const WorkbenchMaasPreviews = defineAsyncComponent(
  () => import("./previews/WorkbenchMaasPreviews.vue"),
);
const EnterpriseDomainPreviews = defineAsyncComponent(
  () => import("./previews/EnterpriseDomainPreviews.vue"),
);
const AiEffectsStudioPreviews = defineAsyncComponent(
  () => import("./previews/AiEffectsStudioPreviews.vue"),
);
const ModernCraftPreviews = defineAsyncComponent(
  () => import("./previews/ModernCraftPreviews.vue"),
);

type PreviewModule = { HANDLED_NAMES?: readonly string[] };

const coreHandled = ref<ReadonlySet<string>>(new Set());
const workbenchHandled = ref<ReadonlySet<string>>(new Set());
const enterpriseHandled = ref<ReadonlySet<string>>(new Set());
const aiEffectsHandled = ref<ReadonlySet<string>>(new Set());
const modernCraftHandled = ref<ReadonlySet<string>>(new Set());
const previewsReady = ref(false);

let modulesLoadPromise: Promise<void> | null = null;
function loadPreviewRegistries() {
  if (!modulesLoadPromise) {
    modulesLoadPromise = Promise.all([
      import("./previews/CoreShellPreviews.vue") as Promise<PreviewModule>,
      import("./previews/WorkbenchMaasPreviews.vue") as Promise<PreviewModule>,
      import("./previews/EnterpriseDomainPreviews.vue") as Promise<PreviewModule>,
      import("./previews/AiEffectsStudioPreviews.vue") as Promise<PreviewModule>,
      import("./previews/ModernCraftPreviews.vue") as Promise<PreviewModule>,
    ]).then(([coreMod, workbenchMod, enterpriseMod, aiEffectsMod, modernMod]) => {
      coreHandled.value = new Set(coreMod.HANDLED_NAMES ?? []);
      workbenchHandled.value = new Set(workbenchMod.HANDLED_NAMES ?? []);
      enterpriseHandled.value = new Set(enterpriseMod.HANDLED_NAMES ?? []);
      aiEffectsHandled.value = new Set(aiEffectsMod.HANDLED_NAMES ?? []);
      modernCraftHandled.value = new Set(modernMod.HANDLED_NAMES ?? []);
      previewsReady.value = true;
    });
  }
  return modulesLoadPromise;
}

void loadPreviewRegistries();

const allExactHandled = computed(() => {
  const merged = new Set(EXACT_HANDLED);
  for (const n of coreHandled.value) merged.add(n);
  for (const n of workbenchHandled.value) merged.add(n);
  for (const n of enterpriseHandled.value) merged.add(n);
  for (const n of aiEffectsHandled.value) merged.add(n);
  for (const n of modernCraftHandled.value) merged.add(n);
  return merged;
});

const isExactPreview = computed(() => allExactHandled.value.has(props.item.name));

watchEffect(() => {
  emit("coverage", {
    exact: allExactHandled.value.size,
    ready: previewsReady.value,
  });
});
</script>

<template>
  <div class="catalog-preview-stage" :aria-label="`${item.name} 实时效果预览`">
    <div v-if="!hideHeader" class="catalog-preview-head">
      <div class="ui-actions" style="gap: 6px">
        <span class="small muted">实时效果预览</span>
        <UiBadge :tone="isExactPreview ? 'success' : 'neutral'">
          {{ isExactPreview ? "真机交互" : "域组合样例" }}
        </UiBadge>
      </div>
      <UiButton size="sm" variant="ghost" @click="emit('openDemo')">
        前往「{{ routeInfo.groupLabel }}」↗
      </UiButton>
    </div>

    <div class="catalog-preview-body">
      <!-- 1. 热词 & 高频核心 -->
      <div v-if="item.name === 'UiPageHeader'" class="catalog-preview-stack">
        <div class="catalog-preview-controls">
          <UiSwitch v-model="headerFrosted" label="24px 毛玻璃" />
          <div class="ui-actions" style="gap: 4px">
            <UiButton
              size="sm"
              :variant="headerTint === '' ? 'primary' : 'ghost'"
              @click="headerTint = ''"
            >
              默认底
            </UiButton>
            <UiButton
              size="sm"
              :variant="headerTint === '#0f172a' ? 'primary' : 'ghost'"
              @click="headerTint = '#0f172a'"
            >
              深海蓝
            </UiButton>
            <UiButton
              size="sm"
              :variant="headerTint === '#fef3c7' ? 'primary' : 'ghost'"
              @click="headerTint = '#fef3c7'"
            >
              暖沙金
            </UiButton>
          </div>
        </div>
        <UiSlider
          v-model="headerProgress"
          label="模拟滚动收缩"
          :min="0"
          :max="100"
          unit="%"
        />
        <div class="catalog-preview-header-stage">
          <UiPageHeader
            eyebrow="CRAFT UI · HEADER"
            title="吸顶毛玻璃页头"
            description="支持滚动收缩与背景取色自动反色"
            :frosted="headerFrosted"
            collapsible
            :collapse-progress="(headerProgress[0] ?? 0) / 100"
            :tint-color="headerTint || undefined"
          >
            <template #actions>
              <UiButton size="sm" variant="primary">发布</UiButton>
            </template>
          </UiPageHeader>
        </div>
      </div>

      <div v-else-if="item.name === 'UiAppearancePicker'" class="catalog-preview-stack">
        <UiAppearancePicker
          v-model:mode="pickerMode"
          v-model:design="pickerDesign"
          v-model:palette="pickerPalette"
          label="外观选择器"
          show-reset
        />
        <span class="small muted">
          已选：{{ pickerDesign }} · {{ pickerPalette }} · {{ pickerMode }}
        </span>
      </div>

      <div v-else-if="item.name === 'UiExpandableSearch'" class="catalog-preview-stack">
        <div class="ui-actions" style="justify-content: space-between">
          <UiExpandableSearch
            v-model="searchVal"
            label="快捷检索"
            placeholder="输入后回车..."
            @submit="searchSubmitted = $event"
          />
          <span class="small muted">
            {{ searchSubmitted ? `已提交：${searchSubmitted}` : "点击放大镜展开输入" }}
          </span>
        </div>
      </div>

      <div v-else-if="item.name === 'UiFocusCards'" class="catalog-preview-stack">
        <UiFocusCards
          :items="[
            {
              id: 'fc1',
              eyebrow: 'PRIMARY',
              title: '主聚焦卡',
              summary: '悬停其余卡自动虚化降噪',
              actionLabel: '选择',
              primary: true,
            },
            {
              id: 'fc2',
              eyebrow: 'SECONDARY',
              title: '次级特性卡',
              summary: '双端视觉令牌对齐',
              actionLabel: '选择',
            },
          ]"
          @select="focusedCardId = $event"
        />
        <span v-if="focusedCardId" class="small muted">当前选中卡片：{{ focusedCardId }}</span>
      </div>

      <div v-else-if="item.name === 'UiQuotaGauge'" class="catalog-preview-stack">
        <UiQuotaGauge
          label="月度 API Token 配额"
          :used="quotaUsed"
          :limit="10000"
          unit="K"
          reset-hint="每月 1 日 00:00 重置"
        />
        <div class="ui-actions">
          <UiButton size="sm" variant="secondary" @click="quotaUsed = 4200">健康 42%</UiButton>
          <UiButton size="sm" variant="secondary" @click="quotaUsed = 8200">告警 82%</UiButton>
          <UiButton size="sm" variant="secondary" @click="quotaUsed = 9500">熔断 95%</UiButton>
        </div>
      </div>

      <div v-else-if="item.name === 'UiKanbanBoard'" class="catalog-preview-stack">
        <UiKanbanBoard :columns="kanbanCols" label="快捷流转看板" @move="handleKanbanMove" />
      </div>

      <div v-else-if="item.name === 'UiLedgerRow'" class="catalog-preview-stack">
        <UiLedgerRow
          id="TX-20261207"
          summary="企业算力按量结算"
          direction="out"
          amount="¥ 1,280.00"
          balance-after="¥ 18,420.00"
          timestamp="19:20"
        />
        <UiLedgerRow
          id="TX-20261206"
          summary="账户对公充值到账"
          direction="in"
          amount="¥ 20,000.00"
          balance-after="¥ 19,700.00"
          timestamp="10:05"
        />
      </div>

      <div v-else-if="item.name === 'UiSurface'" class="catalog-preview-stack">
        <div class="catalog-surface-preview-bg">
          <UiSurface material="liquid" glass-variant="clear" interactive style="padding: 14px 18px; border-radius: 18px">
            <strong>液态折射表面 Surface</strong>
            <div class="small muted">支持 solid / frosted / glass / liquid 材质切换</div>
          </UiSurface>
        </div>
      </div>

      <!-- 2. 基础表单与操作 -->
      <div v-else-if="item.name === 'UiButton'" class="ui-actions">
        <UiButton variant="primary">主按钮</UiButton>
        <UiButton variant="secondary">次按钮</UiButton>
        <UiButton variant="outline">描边</UiButton>
        <UiButton variant="ghost">幽灵</UiButton>
      </div>

      <div v-else-if="item.name === 'UiCopyButton'" class="ui-actions">
        <UiCopyButton text="npm i @ai-design-system/ui" label="复制安装命令" />
      </div>

      <div v-else-if="item.name === 'UiInput' || item.name === 'UiField'" class="catalog-preview-stack">
        <UiField label="实例名称" hint="将同步应用当前主题与圆角">
          <template #default="{ id }">
            <UiInput :id="id" v-model="inputText" label="工作空间标识" />
          </template>
        </UiField>
      </div>

      <div v-else-if="item.name === 'UiTextarea'" class="catalog-preview-stack">
        <UiTextarea v-model="textareaText" label="多行说明" :rows="2" />
      </div>

      <div v-else-if="item.name === 'UiNumberInput'" class="catalog-preview-stack">
        <UiNumberInput v-model="numberVal" label="并发通道" :min="1" :max="64" unit="路" />
      </div>

      <div v-else-if="item.name === 'UiSelect'" class="catalog-preview-stack">
        <UiSelect
          v-model="selectVal"
          label="运行环境"
          :options="[
            { value: 'production', label: '生产环境' },
            { value: 'staging', label: '预发灰度' },
            { value: 'dev', label: '本地开发' },
          ]"
        />
      </div>

      <div v-else-if="item.name === 'UiCombobox'" class="catalog-preview-stack">
        <UiCombobox
          v-model="comboVal"
          label="视觉语言检索"
          :options="[
            { value: 'ios', label: '流璃 iOS' },
            { value: 'glass', label: '霜降 Glass' },
            { value: 'geist', label: '墨界 Geist' },
          ]"
        />
      </div>

      <div v-else-if="item.name === 'UiSwitch'" class="ui-actions" style="gap: 18px; flex-wrap: wrap">
        <UiSwitch v-model="switchCompact" size="sm" label="紧凑" />
        <UiSwitch v-model="switchVal" size="md" label="光学折射" />
        <UiSwitch v-model="switchLarge" size="lg" label="大号" />
      </div>

      <div v-else-if="item.name === 'UiCheckbox'" class="ui-actions">
        <UiCheckbox v-model="checkboxVal" label="同步全部子组件视觉令牌" />
      </div>

      <div v-else-if="item.name === 'UiRadioGroup'" class="catalog-preview-stack">
        <UiRadioGroup
          v-model="radioVal"
          label="表面材质"
          variant="segment"
          :options="[
            { value: 'solid', label: '实色' },
            { value: 'frosted', label: '磨砂' },
            { value: 'liquid', label: '液态' },
          ]"
        />
      </div>

      <div v-else-if="item.name === 'UiSlider'" class="catalog-preview-stack">
        <UiSlider v-model="sliderVal" label="安全区间" :min="0" :max="100" unit="%" show-ticks />
        <UiSlider v-model="singleSliderVal" label="折射强度" :min="0" :max="100" unit="%" show-ticks />
      </div>

      <div v-else-if="item.name === 'UiElasticSlider'" class="catalog-preview-stack">
        <UiElasticSlider v-model="elasticVal" label="阻尼弹性滑块" :min="0" :max="100" unit="%" />
      </div>

      <div v-else-if="item.name === 'UiRotaryDial'" class="ui-actions">
        <UiRotaryDial v-model="dialVal" label="光学增益旋钮" :min="0" :max="100" unit="%" />
      </div>

      <div v-else-if="item.name === 'UiPullCordSwitch'" class="ui-actions">
        <UiPullCordSwitch v-model="pullSwitchVal" label="拉绳开关" />
      </div>

      <div v-else-if="item.name === 'UiPinInput'" class="catalog-preview-stack">
        <UiPinInput
          v-model="pinVal"
          label="验证码"
          :length="6"
          :mask="pinMask"
          :error="pinErr || undefined"
        />
        <div class="ui-actions" style="flex-wrap: wrap">
          <UiButton
            size="sm"
            variant="secondary"
            @click="pinErr = ''; pinVal = ['4', '8', '2', '9', '1', '6']"
          >
            填满
          </UiButton>
          <UiButton size="sm" variant="ghost" @click="pinErr = ''; pinVal = ['', '', '', '', '', '']">
            清空
          </UiButton>
          <UiButton size="sm" variant="ghost" @click="pinMask = !pinMask">
            {{ pinMask ? "明文" : "掩码" }}
          </UiButton>
          <UiButton
            size="sm"
            variant="ghost"
            @click="pinErr = pinErr ? '' : '验证码无效'"
          >
            {{ pinErr ? "清除错误" : "错误态" }}
          </UiButton>
        </div>
      </div>

      <div v-else-if="item.name === 'UiTagsInput'" class="catalog-preview-stack">
        <UiTagsInput v-model="tagsVal" label="项目标签" :max="6" />
      </div>

      <!-- 3. 导航、反馈与交互反馈 -->
      <div v-else-if="item.name === 'UiTabs'" class="catalog-preview-stack">
        <UiTabs
          v-model="tabsVal"
          label="预览页签"
          variant="segment"
          :items="[
            { value: 'overview', label: '概览' },
            { value: 'tokens', label: '令牌' },
            { value: 'api', label: '接口' },
          ]"
        />
        <UiTabs
          v-model="tabsVal"
          label="文件夹页签预览"
          variant="folder"
          :items="[
            { value: 'overview', label: '首页' },
            { value: 'tokens', label: '设计稿' },
            { value: 'api', label: '会议纪要' },
          ]"
        >
          <template #overview><span class="small muted">首页 · 外凹圆角与正文无缝衔接</span></template>
          <template #tokens><span class="small muted">设计稿 · 非对称 240ms / 420ms 弹性伸缩</span></template>
          <template #api><span class="small muted">会议纪要 · 文字零位移</span></template>
        </UiTabs>
      </div>

      <div v-else-if="item.name === 'UiAccordion'" class="catalog-preview-stack">
        <UiAccordion
          v-model="accordionVal"
          :items="[
            { value: 'a1', title: '展开查看令牌继承', description: '所有子浮层与表单控件自动跟随当前主题。' },
            { value: 'a2', title: '无障碍焦点隔离', description: '支持键盘上下切换并保持减少动态适配。' },
          ]"
        />
      </div>

      <div v-else-if="item.name === 'UiBreadcrumbs'" class="catalog-preview-stack">
        <UiBreadcrumbs
          label="面包屑示例"
          :items="[
            { label: '组件库', href: '#overview' },
            { label: '导航与选择' },
            { label: 'UiBreadcrumbs' },
          ]"
        />
      </div>

      <div v-else-if="item.name === 'UiSeparator'" class="catalog-preview-stack">
        <span class="small muted">上方内容区块</span>
        <UiSeparator label="语义分割线" />
        <span class="small muted">下方内容区块</span>
      </div>

      <div v-else-if="item.name === 'UiBadge'" class="ui-actions">
        <UiBadge tone="neutral">Neutral</UiBadge>
        <UiBadge tone="accent">Accent</UiBadge>
        <UiBadge tone="info">Info</UiBadge>
        <UiBadge tone="success">Success</UiBadge>
        <UiBadge tone="warning">Warning</UiBadge>
        <UiBadge tone="danger">Danger</UiBadge>
      </div>

      <div v-else-if="item.name === 'UiAlert'" class="catalog-preview-stack">
        <UiAlert
          tone="info"
          title="系统契约校验通过"
          description="双端导出与 CSS 变量对齐"
        />
      </div>

      <div v-else-if="item.name === 'UiProgress'" class="catalog-preview-stack">
        <UiProgress label="同步构建进度" :value="76" :max="100" color="blue" />
      </div>

      <div v-else-if="item.name === 'UiSkeleton'" class="catalog-preview-stack">
        <UiSkeleton :lines="3" avatar />
      </div>

      <div v-else-if="item.name === 'UiAvatar'" class="ui-actions">
        <UiAvatar name="林深" size="sm" color="blue" />
        <UiAvatar name="Craft UI" size="md" color="violet" />
        <UiAvatar name="AI Agent" size="lg" color="teal" />
      </div>

      <div v-else-if="item.name === 'UiEmptyState'" class="catalog-preview-stack">
        <UiEmptyState
          illustration="search"
          title="暂无匹配工单"
          description="可调整筛选条件或新建一条任务记录。"
        />
      </div>

      <div v-else-if="item.name === 'UiDynamicIsland'" class="catalog-preview-stack">
        <UiDynamicIsland
          :status="islandStatus"
          title="镜像构建同步中"
          subtitle="eu-west-1"
          :progress="76"
        />
        <div class="ui-actions">
          <UiButton size="sm" variant="ghost" @click="islandStatus = 'progress'">进度</UiButton>
          <UiButton size="sm" variant="ghost" @click="islandStatus = 'live'">实时</UiButton>
          <UiButton size="sm" variant="ghost" @click="islandStatus = 'success'">完成</UiButton>
        </div>
      </div>

      <div v-else-if="item.name === 'UiStatusIsland'" class="catalog-preview-stack">
        <UiStatusIsland title="集群巡检任务" status="running" summary="已检查 12/16 个节点" />
      </div>

      <div v-else-if="item.name === 'UiNotificationBell'" class="ui-actions">
        <UiNotificationBell :count="bellCount" @click="bellCount = bellCount > 0 ? bellCount - 1 : 3" />
        <span class="small muted">点击铃铛消减未读（当前 {{ bellCount }}）</span>
      </div>

      <div v-else-if="item.name === 'UiSlideToConfirm'" class="catalog-preview-stack">
        <UiSlideToConfirm
          v-model="slideConfirmed"
          label="向右滑动确认发布"
          confirmed-label="已确认发布"
        />
        <UiButton v-if="slideConfirmed" size="sm" variant="ghost" @click="slideConfirmed = false">
          重置滑轨
        </UiButton>
      </div>

      <div v-else-if="item.name === 'UiActionFeedbackButton'" class="ui-actions">
        <UiActionFeedbackButton
          :state="actionState"
          label="执行校验"
          pending-label="校验中..."
          success-label="已通过"
          @trigger="triggerFeedbackDemo"
          @retry="actionState = 'idle'"
        />
        <UiButton size="sm" variant="ghost" @click="actionState = 'error'">模拟失败态</UiButton>
      </div>

      <div v-else-if="item.name === 'UiLiquidActionButton'" class="ui-actions">
        <UiLiquidActionButton variant="primary">指针追踪高光按钮</UiLiquidActionButton>
      </div>

      <div v-else-if="item.name === 'UiBookmarkToggle'" class="ui-actions">
        <UiBookmarkToggle v-model="bookmarked" icon="star" label="收藏模板" :count="bookmarkCount" />
      </div>

      <div v-else-if="item.name === 'UiPagination'" class="catalog-preview-stack">
        <UiPagination v-model="pageVal" :page-size="10" :total="50" />
      </div>

      <div v-else-if="item.name === 'UiPaginationDots'" class="ui-actions">
        <UiPaginationDots v-model="dotVal" :total="5" label="步骤分页圆点" />
      </div>

      <!-- 4. 数据、仪表、区块与 AI -->
      <div v-else-if="item.name === 'UiStatCard'" class="catalog-preview-stack">
        <UiStatCard
          label="月度活跃请求"
          value="1,284,900"
          unit="次"
          period="较上周期"
          delta="+14.8%"
          delta-tone="success"
        />
      </div>

      <div v-else-if="item.name === 'UiSparkAreaChart'" class="catalog-preview-stack">
        <UiSparkAreaChart
          title="7 日吞吐趋势"
          unit="req/s"
          tone="accent"
          :data="[120, 148, 136, 182, 210, 198, 246]"
          :labels="['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7']"
        />
      </div>

      <div v-else-if="item.name === 'UiArcGauge'" class="ui-actions">
        <UiArcGauge label="节点负载" :value="78" :min="0" :max="100" :warning-at="75" :danger-at="90" unit="%" />
      </div>

      <div v-else-if="item.name === 'UiSplitArcChart'" class="catalog-preview-stack" style="max-width: 260px; margin-inline: auto">
        <UiSplitArcChart
          title="Codex"
          :arcs="[
            { id: 'p-5h', label: '5h', value: 7, tone: 'auto', meta: '1h 29m' },
            { id: 'p-7d', label: '7d', value: 85, tone: 'auto', meta: '6d 20h' },
          ]"
          center-value="85%"
          center-label="7d"
        />
      </div>

      <div v-else-if="item.name === 'UiFunnelChart'" class="catalog-preview-stack">
        <UiFunnelChart
          title="转化漏斗"
          :stages="[
            { id: 'f1', label: '访问', value: 120000, formattedValue: '120,000' },
            { id: 'f2', label: '下载', value: 78000, formattedValue: '78,000' },
            { id: 'f3', label: '注册', value: 38500, formattedValue: '38,500' },
            { id: 'f4', label: '付费', value: 4920, formattedValue: '4,920' },
          ]"
        />
      </div>

      <div v-else-if="item.name === 'UiQrCode'" class="ui-actions">
        <UiQrCode value="https://ohlao.github.io/CraftUI/" :size="112" caption="扫码直达线上工坊" />
      </div>

      <div v-else-if="item.name === 'UiMetadataList'" class="catalog-preview-stack">
        <UiMetadataList
          label="版本摘要"
          :items="[
            { id: 'v', label: '当前版本', value: `v${release.version}` },
            { id: 'c', label: '双端组件', value: 'Vue + React 对齐' },
          ]"
        />
      </div>

      <div v-else-if="item.name === 'UiDataTable'" class="catalog-preview-stack">
        <UiDataTable caption="组件概览" :columns="tableCols" :rows="tableRows" row-key="name" />
      </div>

      <div v-else-if="item.name === 'UiBentoGrid'" class="catalog-preview-stack">
        <UiBentoGrid
          :tiles="[
            { id: 'b1', title: '语义令牌隔离', summary: '切换风格零改业务代码', tag: 'TOKENS' },
            { id: 'b2', title: '双端架构齐平', summary: 'Vue 3 与 React 19 同步导出', tag: 'PARITY' },
          ]"
        />
      </div>

      <div v-else-if="item.name === 'UiCtaBand'" class="catalog-preview-stack">
        <UiCtaBand
          eyebrow="QUICK START"
          title="3 分钟接入设计工坊"
          description="按需导入分层样式"
          layout="banner"
          surface="tinted"
        >
          <template #actions>
            <UiButton size="sm" variant="primary">查看文档</UiButton>
          </template>
        </UiCtaBand>
      </div>

      <div v-else-if="item.name === 'UiPopover'" class="ui-actions">
        <UiPopover v-model:open="popoverOpen" label="示例浮层">
          <template #trigger>
            <UiButton size="sm" variant="secondary">点击打开浮层</UiButton>
          </template>
          <div class="catalog-preview-stack">
            <strong>主题自动继承</strong>
            <span class="small muted">支持 Escape 关闭与焦点归还</span>
          </div>
        </UiPopover>
      </div>

      <div v-else-if="item.name === 'UiPopconfirm'" class="ui-actions">
        <UiPopconfirm
          v-model:open="popconfirmOpen"
          title="确认归档此配置？"
          confirm-label="确认"
          @confirm="popconfirmResult = '已确认归档'"
        >
          <UiButton size="sm" variant="outline">归档操作</UiButton>
        </UiPopconfirm>
        <span class="small muted">{{ popconfirmResult }}</span>
      </div>

      <div v-else-if="item.name === 'UiTooltip'" class="ui-actions">
        <UiTooltip text="悬停或聚焦触发说明提示" side="top">
          <UiButton size="sm" variant="secondary">悬停看提示</UiButton>
        </UiTooltip>
      </div>

      <div v-else-if="item.name === 'UiSlotCounter'" class="ui-actions">
        <UiSlotCounter :value="1928" suffix=" ops/s" label="滚轮数字计数器" />
      </div>

      <div v-else-if="item.name === 'UiNumberTicker'" class="ui-actions">
        <UiNumberTicker :value="98.6" :decimals="1" label="可用性指标" />
      </div>

      <div v-else-if="item.name === 'UiTextReveal'" class="catalog-preview-stack">
        <UiTextReveal text="逐字柔和揭示：清晰而不失克制" effect="blur" by="character" />
      </div>

      <div v-else-if="item.name === 'UiTextScramble'" class="catalog-preview-stack">
        <div class="ui-actions" style="justify-content: space-between">
          <UiTextScramble :key="scrambleKey" text="SYSTEM ONLINE · 200 OK" />
          <UiButton size="sm" variant="ghost" @click="scrambleKey++">重播</UiButton>
        </div>
      </div>

      <div v-else-if="item.name === 'UiMarquee'" class="catalog-preview-stack">
        <UiMarquee :items="['Tokens', 'Liquid Glass', 'WebGL2 Optics', 'Zero Runtime Bloat']" label="能力跑马灯" />
      </div>

      <div v-else-if="item.name === 'UiWordSwitch'" class="ui-actions">
        <span>适用于</span>
        <UiWordSwitch :words="['控制台', 'AI 工作台', '光学展示页']" />
      </div>

      <div v-else-if="item.name === 'UiWaveLoader'" class="ui-actions">
        <UiWaveLoader variant="bars" label="声波加载指示器" />
      </div>

      <div v-else-if="item.name === 'UiDualCompare'" class="catalog-preview-stack">
        <UiDualCompare
          v-model:mode="compareMode"
          v-model:position="comparePos"
          before-label="优化前"
          after-label="液态透镜"
        >
          <template #before>
            <div style="padding: 16px; background: var(--ui-soft); border-radius: 10px">实色基线对比视图</div>
          </template>
          <template #after>
            <div style="padding: 16px; background: var(--ui-accent-soft); border-radius: 10px">光学透明与对比度升级视图</div>
          </template>
        </UiDualCompare>
      </div>

      <div v-else-if="item.name === 'UiAnimatedChecklist'" class="catalog-preview-stack">
        <UiAnimatedChecklist v-model="checklistItems" title="发布前检查项" show-progress />
      </div>

      <div v-else-if="item.name === 'UiApprovalCard'" class="catalog-preview-stack">
        <UiApprovalCard
          title="允许写入生产路由规则"
          description="需人工二次授权后生效"
          risk="medium"
          :status="approvalStatus"
          @approve="approvalStatus = 'approved'"
          @reject="approvalStatus = 'rejected'"
        />
      </div>

      <div v-else-if="item.name === 'UiAiComposer'" class="catalog-preview-stack">
        <UiAiComposer
          v-model="aiPrompt"
          placeholder="输入问题或 / 调用快捷工具..."
          :suggestions="['生成回归测试', '解释光学差异']"
        />
      </div>

      <div v-else-if="item.name === 'UiThinkingBlock'" class="catalog-preview-stack">
        <UiThinkingBlock
          title="正在分析样式优先级与对比度"
          duration-label="0.8s"
          status="done"
          :steps="['扫描 CSS 选择器权重', '验证暗色玻璃底色透明度']"
        />
      </div>

      <div v-else-if="item.name === 'UiAgentPlanBar'" class="catalog-preview-stack">
        <UiAgentPlanBar
          title="构建与测试流程"
          :steps="[
            { id: 's1', label: '生成样式表', status: 'done' },
            { id: 's2', label: '端到端核验', status: 'running' },
          ]"
        />
      </div>

      <div v-else-if="item.name === 'UiContextMeter'" class="catalog-preview-stack">
        <UiContextMeter
          :used="42000"
          :limit="128000"
          :segments="[
            { label: '系统契约', tokens: 12000, tone: 'accent' },
            { label: '源码上下文', tokens: 30000, tone: 'info' },
          ]"
        />
      </div>

      <div v-else-if="item.name === 'UiEvalScoreCard'" class="catalog-preview-stack">
        <UiEvalScoreCard
          suite-name="UI 交互回归集"
          :score="98"
          :passed-count="60"
          :total-count="60"
          delta="+2%"
        />
      </div>

      <div v-else-if="item.name === 'UiMetricSparkCard'" class="catalog-preview-stack">
        <UiMetricSparkCard
          label="P95 响应延迟"
          value="18ms"
          :points="[24, 22, 20, 19, 18, 18]"
        />
      </div>

      <div v-else-if="item.name === 'UiRateLimitBadge'" class="ui-actions">
        <UiRateLimitBadge metric="RPM" :remaining="180" :limit="200" :reset-seconds="18" />
        <UiRateLimitBadge metric="TPM" :remaining="12000" :limit="100000" :reset-seconds="42" />
      </div>

      <!-- 5. 懒加载全量真机预览子模块 (Core/Shell, Workbench/MaaS, Enterprise, AI/Effects/Studio) -->
      <CoreShellPreviews
        v-else-if="coreHandled.has(item.name)"
        :name="item.name"
      />
      <WorkbenchMaasPreviews
        v-else-if="workbenchHandled.has(item.name)"
        :name="item.name"
      />
      <EnterpriseDomainPreviews
        v-else-if="enterpriseHandled.has(item.name)"
        :name="item.name"
      />
      <AiEffectsStudioPreviews
        v-else-if="aiEffectsHandled.has(item.name)"
        :name="item.name"
      />
      <ModernCraftPreviews
        v-else-if="modernCraftHandled.has(item.name)"
        :name="item.name"
      />

      <!-- 6. 其余域组件兜底样板 -->
      <div v-else class="catalog-preview-stack">
        <p v-if="!previewsReady" class="small muted" role="status">
          正在装载扩展真机预览模块...
        </p>
        <template v-if="item.domain === 'maas'">
          <UiQuotaGauge label="MaaS 域组件样式样例" :used="6200" :limit="10000" unit="K" />
          <div class="ui-actions">
            <UiRateLimitBadge metric="RPM" :remaining="160" :limit="200" :reset-seconds="12" />
          </div>
        </template>
        <template v-else-if="item.domain === 'billing'">
          <UiLedgerRow
            id="BIL-SAMPLE"
            summary="Billing 结算域样式样例"
            direction="out"
            amount="¥ 640.00"
            balance-after="¥ 12,800.00"
            timestamp="实时跟随当前主题"
          />
        </template>
        <template v-else-if="item.domain === 'ops'">
          <UiStatusIsland title="Ops 探针监控样例" status="success" summary="所有工作节点运行正常" />
        </template>
        <template v-else-if="item.domain === 'ai'">
          <UiThinkingBlock
            title="AI 域组件主题跟随样例"
            duration-label="0.6s"
            status="done"
            :steps="[`组件：${item.name}`, '共享全站主题、配色与圆角体系']"
          />
        </template>
        <template v-else-if="item.domain === 'workbench'">
          <UiStatCard label="Workbench 域样例" value="99.4%" period="可用率" delta="+0.2%" delta-tone="success" />
        </template>
        <template v-else>
          <UiSurface material="frosted" style="padding: 12px 14px; border-radius: var(--ui-radius)">
            <div class="ui-actions" style="justify-content: space-between; margin-bottom: 6px">
              <strong style="font-family: var(--ui-font-mono); font-size: 13px">{{ item.name }}</strong>
              <UiBadge tone="info">{{ routeInfo.groupLabel }}</UiBadge>
            </div>
            <p class="small muted" style="margin: 0">
              {{ item.props.length ? `接口覆盖：${item.props.slice(0, 4).join(" / ")}` : item.purpose }}
            </p>
          </UiSurface>
        </template>
        <span class="small muted">
          完整场景展示位于左侧「{{ routeInfo.groupLabel }}」分组，点击右上角可直达。
        </span>
      </div>

      <p v-if="item.framework === 'react'" class="catalog-preview-parity-note">
        Vue / React 双端共用同套 CSS Token 与交互规范，此处以同态视觉内核实时渲染。
      </p>
    </div>
  </div>
</template>
