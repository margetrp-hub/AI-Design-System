<script lang="ts">
export const HANDLED_NAMES = [
  "UiActionTriageCard",
  "UiAppShell",
  "UiAutonomySwitch",
  "UiBackToTop",
  "UiBeeswarmChart",
  "UiBottomSheet",
  "UiBulletBar",
  "UiBulletChart",
  "UiCarousel",
  "UiChoicePoll",
  "UiCoachMark",
  "UiContextMenu",
  "UiCraftCard",
  "UiCritiqueCard",
  "UiDeltaBadge",
  "UiDesktopShell",
  "UiDirectionTabs",
  "UiFamilyDrawer",
  "UiFlipGroup",
  "UiGenerativeView",
  "UiHeatmapCalendar",
  "UiIcon",
  "UiInstanceSwitcher",
  "UiKineticRing",
  "UiLiveSpreadChart",
  "UiMagneticWaffle",
  "UiMetricBarChart",
  "UiMetricBentoCard",
  "UiMorphText",
  "UiPaneResizer",
  "UiPreviewBanner",
  "UiProportionBar",
  "UiPullToRefresh",
  "UiReleasePipelineCard",
  "UiReveal",
  "UiRiverChart",
  "UiRollingNumber",
  "UiRoseChart",
  "UiRuntimeStatusPill",
  "UiSankeyChart",
  "UiScrollProgress",
  "UiSearchField",
  "UiSharedElement",
  "UiSidePanelOverview",
  "UiSlopeChart",
  "UiSortableList",
  "UiStackedDeckCard",
  "UiSuccessCheck",
  "UiSwipeAction",
  "UiTactileDumbbell",
  "UiThemeToggle",
  "UiThemeTokenEditor",
  "UiTopbar",
  "UiTreemapChart",
  "UiTrendChart",
  "UiUserMenu",
  "UiWaterfallBridge",
] as const;
</script>

<script setup lang="ts">
import { ref } from "vue";
import release from "../../../../../package.json";
import { catalogCounts } from "../../catalog-meta";
import { type DesktopAutonomyMode } from "@ai-design-system/tokens";
import {
  THEME_PACKS,
  UiActionTriageCard,
  UiAppShell,
  UiAutonomySwitch,
  UiBackToTop,
  UiBadge,
  UiBeeswarmChart,
  UiBottomSheet,
  UiBulletBar,
  UiBulletChart,
  UiButton,
  UiCarousel,
  UiCoachMark,
  UiContextMenu,
  UiCraftCard,
  UiDeltaBadge,
  UiDesktopShell,
  UiDirectionTabs,
  UiFamilyDrawer,
  UiFlipGroup,
  UiHeatmapCalendar,
  UiIcon,
  UiInstanceSwitcher,
  UiKineticRing,
  UiLiveSpreadChart,
  UiMagneticWaffle,
  UiMetricBarChart,
  UiMetricBentoCard,
  UiPaneResizer,
  UiProportionBar,
  UiPullToRefresh,
  UiReleasePipelineCard,
  UiReveal,
  UiRiverChart,
  UiRollingNumber,
  UiRoseChart,
  UiRuntimeStatusPill,
  UiSankeyChart,
  UiScrollProgress,
  UiSearchField,
  UiSharedElement,
  UiSidePanelOverview,
  UiSlopeChart,
  UiSortableList,
  UiStackedDeckCard,
  UiSuccessCheck,
  UiSwipeAction,
  UiTactileDumbbell,
  UiThemeToggle,
  UiTopbar,
  UiTreemapChart,
  UiTrendChart,
  UiUserMenu,
  UiWaterfallBridge,
  type UiIconName,
} from "@ai-design-system/ui/core";
import {
  UiChoicePoll,
  UiCritiqueCard,
  UiGenerativeView,
  UiPreviewBanner,
  UiThemeTokenEditor,
} from "@ai-design-system/ui/ai";
import { UiMorphText } from "@ai-design-system/ui/effects";

defineProps<{ name: string }>();

// 8 v1.33 charts sample data
const sankeyNodes = [
  { id: "c1", label: "按量客户", column: 0 },
  { id: "c2", label: "订阅团队", column: 0 },
  { id: "m1", label: "Claude-Pro", column: 1 },
  { id: "m2", label: "GPT-5", column: 1 },
  { id: "ch1", label: "Acme Relay", column: 2 },
  { id: "ch2", label: "CloudPeak", column: 2 },
  { id: "out1", label: "上游成本", column: 3 },
  { id: "out2", label: "留存毛利", column: 3 },
];
const sankeyLinks = [
  { source: "c1", target: "m1", value: 640 },
  { source: "c1", target: "m2", value: 420 },
  { source: "c2", target: "m1", value: 310 },
  { source: "m1", target: "ch1", value: 580 },
  { source: "m1", target: "ch2", value: 370 },
  { source: "m2", target: "ch2", value: 420 },
  { source: "ch1", target: "out1", value: 410 },
  { source: "ch1", target: "out2", value: 170 },
  { source: "ch2", target: "out1", value: 540 },
  { source: "ch2", target: "out2", value: 250 },
];

const heatmapValues = Array.from({ length: 42 }, (_, idx) => {
  const day = String((idx % 28) + 1).padStart(2, "0");
  const month = idx < 28 ? "11" : "12";
  const wave = ((idx * 17 + 9) % 23) + (idx % 7 === 0 ? 4 : 12);
  return { date: `2026-${month}-${day}`, value: wave };
});

const beeswarmPoints = [
  { label: "Acme-01", value: 24, group: "主通道" },
  { label: "Acme-02", value: 31, group: "主通道" },
  { label: "Cloud-01", value: 48, group: "备用池" },
  { label: "Cloud-02", value: 52, group: "备用池" },
  { label: "Nova-01", value: 67, group: "灰度" },
  { label: "Open-01", value: 94, group: "异常" },
];

const slopeItems = [
  { label: "Acme Relay", before: 62, after: 86 },
  { label: "CloudPeak API", before: 74, after: 79 },
  { label: "NovaGate AI", before: 58, after: 71 },
  { label: "OpenRoute Hub", before: 66, after: 48 },
];

const bulletItems = [
  { label: "留存毛利率", value: 78, target: 85, max: 100, ranges: [50, 80] as [number, number] },
  { label: "首台准点率", value: 91, target: 88, max: 100, ranges: [60, 85] as [number, number] },
  { label: "网关可用性", value: 99, target: 99.5, max: 100, ranges: [90, 98] as [number, number] },
];

const treemapItems = [
  { label: "Claude-Pro", value: 520 },
  { label: "GPT-5", value: 380 },
  { label: "Gemini-2.5", value: 260 },
  { label: "DeepSeek-R1", value: 190 },
  { label: "Grok-3", value: 110 },
];

const riverLabels = ["周一", "周二", "周三", "周四", "周五", "周六"];
const riverSeries = [
  { label: "Claude", values: [22, 28, 34, 31, 42, 39] },
  { label: "GPT-5", values: [18, 21, 25, 29, 27, 33] },
  { label: "Gemini", values: [12, 16, 19, 22, 24, 21] },
];

const roseItems = [
  { label: "延迟", value: 92, max: 100 },
  { label: "吞吐", value: 84, max: 100 },
  { label: "毛利", value: 76, max: 100 },
  { label: "稳定", value: 95, max: 100 },
  { label: "配额", value: 68, max: 100 },
  { label: "合规", value: 89, max: 100 },
];

// Kinetic & Interactive state
const rollingVal = ref(1642.8);
const triageResolved = ref(false);
const pollChoice = ref<string[]>(["paper"]);
const tokenDraft = ref<Record<string, string>>({
  accent: "#18191c",
  radius: "10px",
});
const autonomyMode = ref<DesktopAutonomyMode>("approve");
const paneWidth = ref(210);
const sidePanelOpen = ref(true);
const dirTab = ref("preview");
const familyOpen = ref(false);
const familyView = ref("root");
const activeInstance = ref("prod");
const carouselIdx = ref(0);
const themePackCount = Object.keys(THEME_PACKS).length;
const carouselSlides = [
  { id: "c1", badge: "01 · 视觉重量", title: "五阶表面与深色锚点", subtitle: `一套派生令牌贯穿 ${themePackCount} 套主题包的明暗态`, accent: "var(--ui-info)" },
  { id: "c2", badge: "02 · 精工六件套", title: "硬件级触感输入控件", subtitle: "开关、分段滑块、精密刻度尺、步进器、标签与 OTP 格", accent: "var(--ui-success)" },
  { id: "c3", badge: "03 · 八大图表", title: "超越柱状图的经营洞察", subtitle: "桑基、热力、蜂群、坡度、子弹、树图、河流与玫瑰图", accent: "var(--ui-warning)" },
];
const morphTexts = ["OHLao Craft UI", `${catalogCounts.total} Dual Exports`, `${themePackCount} Theme Packs`];
const morphIdx = ref(0);
const checkKey = ref(0);
const revealKey = ref(0);
const flipItems = ref([
  { id: "a", label: "01 · 令牌基座" },
  { id: "b", label: "02 · 视觉重量" },
  { id: "c", label: "03 · 层叠门禁" },
]);
const sortableItems = ref([
  { id: "s1", label: "1. 素构 · 温润纸墨" },
  { id: "s2", label: "2. 液态 · 玻璃" },
  { id: "s3", label: "3. 霜降 · 黑金" },
]);
const localThemeMode = ref<"light" | "dark">("light");
const contextSelection = ref("右键下方区域试试");
const sharedDocked = ref(false);
const pullRefreshing = ref(false);
const swipeNote = ref("向左滑动或拖拽卡片触发归档");
const sheetOpen = ref(false);
const motionSearch = ref("");
const coachOpen = ref(false);
const coachStep = ref(0);
const iconShowcase: UiIconName[] = ["home", "sparkles", "chart", "shield", "bot", "layers"];

const genUiSpec = {
  type: "stack",
  children: [
    {
      type: "panel",
      props: { title: "AI 生成式经营摘要" },
      children: [
        {
          type: "stat-strip",
          children: [
            { type: "stat-card", props: { label: "今日扣费", value: "$1,642.80", delta: "+14.2%" } },
            { type: "stat-card", props: { label: "留存毛利", value: "$456.40", delta: "27.8%" } },
          ],
        },
      ],
    },
  ],
};

function shuffleFlip() {
  flipItems.value = [...flipItems.value].reverse();
}

function triggerPullRefresh() {
  pullRefreshing.value = true;
  setTimeout(() => {
    pullRefreshing.value = false;
  }, 900);
}
</script>

<template>
  <div class="catalog-preview-stack">
    <!-- 8 New v1.33 Charts -->
    <UiSankeyChart
      v-if="name === 'UiSankeyChart'"
      :nodes="sankeyNodes"
      :links="sankeyLinks"
      :height="220"
      title="渠道资金流向"
    />

    <UiHeatmapCalendar
      v-else-if="name === 'UiHeatmapCalendar'"
      :values="heatmapValues"
      :height="156"
      title="近 6 周调用热力"
    />

    <UiBeeswarmChart
      v-else-if="name === 'UiBeeswarmChart'"
      :points="beeswarmPoints"
      :height="180"
      title="通道延迟蜂群分布"
    />

    <UiSlopeChart
      v-else-if="name === 'UiSlopeChart'"
      :items="slopeItems"
      before-label="上周"
      after-label="本周"
      :height="190"
      title="渠道得分环比变化"
    />

    <UiBulletChart
      v-else-if="name === 'UiBulletChart'"
      :items="bulletItems"
      :height="170"
      title="核心指标达标进度"
    />

    <UiTreemapChart
      v-else-if="name === 'UiTreemapChart'"
      :items="treemapItems"
      :height="200"
      title="模型调用占比树图"
    />

    <UiRiverChart
      v-else-if="name === 'UiRiverChart'"
      :series="riverSeries"
      :labels="riverLabels"
      :height="190"
      title="多模型吞吐河流图"
    />

    <UiRoseChart
      v-else-if="name === 'UiRoseChart'"
      :items="roseItems"
      :height="210"
      title="网关六维健康度"
    />

    <UiCarousel
      v-else-if="name === 'UiCarousel'"
      v-model="carouselIdx"
      label="旗舰特性轮播"
      :slides="carouselSlides"
    />

    <!-- 4 Editorial Charts -->
    <UiBulletBar
      v-else-if="name === 'UiBulletBar'"
      label="首台准点达标率"
      :value="84"
      :target="85"
      :max="100"
      unit="%"
      delta-label="距国考线 -1%"
    />

    <UiProportionBar
      v-else-if="name === 'UiProportionBar'"
      title="今日用量结构"
      total-value="$118.63"
      :items="[
        { label: '客户按量扣费', value: 104.4, formattedValue: '$104.40' },
        { label: '管理员用量', value: 14.23, formattedValue: '$14.23' },
      ]"
    />

    <UiMetricBarChart
      v-else-if="name === 'UiMetricBarChart'"
      orientation="horizontal"
      prefix="$"
      :items="[
        { label: 'Acme Relay', value: 68 },
        { label: 'CloudPeak', value: 52 },
        { label: 'NovaGate', value: 34 },
      ]"
    />

    <UiTrendChart
      v-else-if="name === 'UiTrendChart'"
      :labels="['09:00', '11:00', '13:00', '15:00', '17:00']"
      :series="[
        { label: 'QPS', data: [24, 38, 31, 49, 44], area: true },
        { label: '基线', data: [20, 26, 28, 32, 35], dashed: true },
      ]"
      :height="180"
    />

    <!-- 10 Kinetic Cards & Charts -->
    <div v-else-if="name === 'UiRollingNumber'" class="ui-actions" style="justify-content: space-between">
      <div style="font-size: 28px; font-weight: 650">
        $<UiRollingNumber :value="rollingVal.toFixed(2)" aria-label="实时营收" />
      </div>
      <UiButton size="sm" variant="secondary" @click="rollingVal += 128.45">
        +$128.45 滚动跳字
      </UiButton>
    </div>

    <UiCraftCard
      v-else-if="name === 'UiCraftCard'"
      surface="porcelain"
      feel="fluid"
      interactive
      aria-label="精工表面卡"
    >
      <div style="padding: 16px; display: grid; gap: 6px">
        <div class="ui-actions" style="justify-content: space-between">
          <strong>液态微雕卡片</strong>
          <UiBadge tone="success">零缩放位移</UiBadge>
        </div>
        <p class="small muted" style="margin: 0">
          支持光晕追焦、内嵌高光边界与多主题材质派生。
        </p>
      </div>
    </UiCraftCard>

    <UiMetricBentoCard
      v-else-if="name === 'UiMetricBentoCard'"
      label="今日留存毛利"
      value="$456.40"
      delta="+27.8%"
      tone="success"
      :sparkline="[280, 310, 345, 390, 420, 456]"
      formula="客户扣费 - 上游实付"
    />

    <UiStackedDeckCard
      v-else-if="name === 'UiStackedDeckCard'"
      title="待复核渠道异常"
      subtitle="点击展开堆叠卡明细"
      badge="3 项"
      :items="[
        { title: 'OpenRoute Hub', meta: '成本倒挂', value: '-24.5%', tone: 'danger' },
        { title: 'Acme Relay', meta: '延迟波动', value: '420ms', tone: 'warning' },
        { title: 'NovaGate AI', meta: '运行平稳', value: '+18.2%', tone: 'success' },
      ]"
    />

    <UiActionTriageCard
      v-else-if="name === 'UiActionTriageCard'"
      title="渠道余额低于阈值"
      description="CloudPeak API 预计 4 小时后耗尽，建议补足额度。"
      badge="待处理"
      tone="warning"
      action-label="立即补足"
      :resolved="triageResolved"
      @action="triageResolved = true"
      @undo="triageResolved = false"
    />

    <UiLiveSpreadChart
      v-else-if="name === 'UiLiveSpreadChart'"
      :points="[
        { label: '10:00', primary: 142, secondary: 98 },
        { label: '12:00', primary: 186, secondary: 120 },
        { label: '14:00', primary: 210, secondary: 138 },
        { label: '16:00', primary: 194, secondary: 131 },
        { label: '18:00', primary: 248, secondary: 152 },
      ]"
      primary-label="客户扣费"
      secondary-label="上游成本"
      :height="200"
    />

    <UiTactileDumbbell
      v-else-if="name === 'UiTactileDumbbell'"
      :items="[
        { label: 'Acme Relay', actual: 640, baseline: 420 },
        { label: 'CloudPeak', actual: 480, baseline: 360 },
        { label: 'OpenRoute', actual: 210, baseline: 260 },
      ]"
      actual-label="收入"
      baseline-label="成本"
    />

    <UiKineticRing
      v-else-if="name === 'UiKineticRing'"
      :slices="[
        { label: 'Claude-Pro', value: 520 },
        { label: 'GPT-5', value: 380 },
        { label: 'Gemini', value: 240 },
      ]"
      center-label="总调用"
    />

    <UiMagneticWaffle
      v-else-if="name === 'UiMagneticWaffle'"
      :slices="[
        { label: '正常节点', value: 78 },
        { label: '限流观察', value: 14 },
        { label: '异常隔离', value: 8 },
      ]"
      hero-label="健康率"
      hero-value="78%"
    />

    <UiWaterfallBridge
      v-else-if="name === 'UiWaterfallBridge'"
      :steps="[
        { label: '计费收入', value: 1642 },
        { label: '渠道成本', value: -986 },
        { label: '外购支出', value: -200 },
        { label: '留存毛利', isTotal: true },
      ]"
      :height="190"
    />

    <!-- Ops & AI -->
    <UiReleasePipelineCard
      v-else-if="name === 'UiReleasePipelineCard'"
      :title="`OHLao Craft UI v${release.version}`"
      subtitle="main · 零回归发布流"
      status="running"
      status-label="校验中"
      :steps="[
        { id: 'css', label: 'CSS 层叠门禁', status: 'completed', duration: '0.2s' },
        { id: 'test', label: '单测与双端对齐', status: 'running', duration: '12s' },
        { id: 'tag', label: '发布 Tag', status: 'pending' },
      ]"
      :summary-metrics="[
        { label: '双端导出', value: String(catalogCounts.total) },
        { label: '主题包', value: String(themePackCount) },
      ]"
    />

    <UiChoicePoll
      v-else-if="name === 'UiChoicePoll'"
      v-model="pollChoice"
      title="选择默认主题包"
      description="整套切换配色、材质与字体"
      :options="[
        { id: 'paper', label: '素构 · 温润纸墨', description: '宣纸衬线 · 朱砂印', recommended: true, votes: 18 },
        { id: 'liquid', label: '液态 · 玻璃', description: '流体折射 · 悬浮双岛', votes: 14 },
        { id: 'ink', label: '墨界 · 极简工程', description: '坐标网格 · 1px 描边', votes: 9 },
      ]"
    />

    <UiCritiqueCard
      v-else-if="name === 'UiCritiqueCard'"
      :round="2"
      status="passed"
      title="视觉降噪自检"
      :score="94"
      :target-score="90"
      :history="[
        { round: 1, score: 76 },
        { round: 2, score: 94 },
      ]"
      summary="已对齐五阶视觉重量，清除硬编码圆角与冗余副标题。"
    />

    <UiGenerativeView
      v-else-if="name === 'UiGenerativeView'"
      :spec="genUiSpec"
      label="生成式视图预览"
    />

    <UiPreviewBanner
      v-else-if="name === 'UiPreviewBanner'"
      active
      subject="霜降 · 黑金 试穿模式"
      badge="试穿中"
      primary-label="应用全站"
      exit-label="退出"
    />

    <UiThemeTokenEditor
      v-else-if="name === 'UiThemeTokenEditor'"
      v-model="tokenDraft"
      title="设计变量微调"
      :fields="[
        { key: 'accent', label: '强调色 Accent', cssVar: '--ui-accent', fallback: '#18191c' },
        { key: 'radius', label: '基础圆角', cssVar: '--ui-radius', fallback: '8px' },
      ]"
    />

    <!-- Desktop Islands & App Shell -->
    <UiAppShell
      v-else-if="name === 'UiAppShell'"
      :sidebar-width="136"
      style="min-height: 150px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius)"
    >
      <template #sidebar>
        <div style="padding: 10px; font-size: 12px; color: var(--ui-muted)">侧栏导航区</div>
      </template>
      <template #topbar>
        <div style="padding: 8px 12px; font-size: 12px; font-weight: 600">AppShell 顶栏</div>
      </template>
      <div style="padding: 12px; font-size: 12px; color: var(--ui-muted)">主工作区内容自适应填充</div>
    </UiAppShell>

    <UiDesktopShell
      v-else-if="name === 'UiDesktopShell'"
      :default-left-width="124"
      :default-right-width="140"
      style="min-height: 160px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius)"
    >
      <template #topbar>
        <div style="padding: 6px 12px; font-size: 12px; font-weight: 600">三栏悬浮桌面壳</div>
      </template>
      <template #sidebar>
        <div style="padding: 10px; font-size: 12px; color: var(--ui-muted)">左侧导航岛</div>
      </template>
      <div style="padding: 12px; font-size: 12px">主舞台内容区</div>
      <template #inspector>
        <div style="padding: 10px; font-size: 12px; color: var(--ui-muted)">右侧检查器</div>
      </template>
    </UiDesktopShell>

    <div v-else-if="name === 'UiPaneResizer'" class="ui-actions" style="gap: 12px">
      <div
        :style="{
          width: `${Math.min(paneWidth, 240)}px`,
          padding: '10px 12px',
          border: '1px solid var(--ui-border)',
          borderRadius: 'var(--ui-radius)',
          fontSize: '12px',
        }"
      >
        当前宽度：{{ paneWidth }}px
      </div>
      <UiPaneResizer
        side="left"
        :width="paneWidth"
        :min-width="140"
        :max-width="260"
        @update:width="paneWidth = $event"
      />
      <span class="small muted">左右拖动分割线调整宽度</span>
    </div>

    <UiAutonomySwitch
      v-else-if="name === 'UiAutonomySwitch'"
      v-model="autonomyMode"
      label="Agent 自治模式"
    />

    <UiSidePanelOverview
      v-else-if="name === 'UiSidePanelOverview'"
      :panel-open="sidePanelOpen"
      title="工作区侧栏总览"
      :items="[
        { id: 'i1', label: 'Core 30 主力件', badge: 30, active: true },
        { id: 'i2', label: '8 大经营图表', deltaAdd: 8 },
      ]"
      :stats="[{ id: 's1', label: '总导出', count: catalogCounts.total }]"
      @update:panel-open="sidePanelOpen = $event"
    />

    <UiRuntimeStatusPill
      v-else-if="name === 'UiRuntimeStatusPill'"
      v-model:autonomy-mode="autonomyMode"
      title="Craft Registry"
      status="online"
      status-label="运行中"
      :metrics="[
        { label: '组件', value: catalogCounts.total },
        { label: '预算', value: 'PASS' },
      ]"
      show-autonomy
    />

    <UiDirectionTabs
      v-else-if="name === 'UiDirectionTabs'"
      v-model="dirTab"
      label="方向感知页签"
      :items="[
        { id: 'preview', label: '实时预览' },
        { id: 'code', label: '代码示例' },
        { id: 'api', label: '接口参数', badge: 8 },
      ]"
    />

    <div v-else-if="name === 'UiFamilyDrawer'" class="ui-actions">
      <UiButton size="sm" variant="secondary" @click="familyOpen = true">
        打开多层级抽屉
      </UiButton>
      <UiFamilyDrawer
        v-model:open="familyOpen"
        v-model:active-view="familyView"
        title="多层级操作栈"
        :views="[
          { id: 'root', title: '操作菜单' },
          { id: 'detail', title: '详情设置' },
        ]"
        :can-go-back="familyView !== 'root'"
        @back="familyView = 'root'"
      >
        <div style="display: grid; gap: 8px">
          <p class="small muted" style="margin: 0">当前视图：{{ familyView }}</p>
          <UiButton
            v-if="familyView === 'root'"
            size="sm"
            variant="primary"
            @click="familyView = 'detail'"
          >
            进入二级视图 →
          </UiButton>
          <UiButton v-else size="sm" variant="ghost" @click="familyView = 'root'">
            ← 返回上一层
          </UiButton>
        </div>
      </UiFamilyDrawer>
    </div>

    <UiTopbar
      v-else-if="name === 'UiTopbar'"
      title="OHLao Craft Studio"
      :subtitle="`v${release.version}`"
      shortcut="⌘K"
    />

    <UiUserMenu
      v-else-if="name === 'UiUserMenu'"
      name="KingBoss"
      email="studio@ohlao.ai"
      avatar-text="KB"
      :items="[
        { id: 'profile', label: '偏好设置' },
        { id: 'tokens', label: '设计变量' },
        { id: 'logout', label: '退出登录', danger: true },
      ]"
    />

    <UiInstanceSwitcher
      v-else-if="name === 'UiInstanceSwitcher'"
      v-model="activeInstance"
      label="切换部署实例"
      :instances="[
        { id: 'prod', label: '生产主站', status: 'online', hint: 'cn-east' },
        { id: 'staging', label: '预发工坊', status: 'degraded', hint: 'v1.34' },
      ]"
    />

    <!-- Motion & Daily Micro-interactions -->
    <div v-else-if="name === 'UiMorphText'" class="ui-actions" style="justify-content: space-between">
      <strong style="font-size: 18px">
        <UiMorphText :text="morphTexts[morphIdx]" />
      </strong>
      <UiButton size="sm" variant="secondary" @click="morphIdx = (morphIdx + 1) % morphTexts.length">
        变形切换
      </UiButton>
    </div>

    <div v-else-if="name === 'UiIcon'" class="ui-actions" style="gap: 14px">
      <span
        v-for="ic in iconShowcase"
        :key="ic"
        style="display: inline-flex; flex-direction: column; align-items: center; gap: 4px; font-size: 11px; color: var(--ui-muted)"
      >
        <UiIcon :name="ic" :size="20" :label="ic" />
        <code>{{ ic }}</code>
      </span>
    </div>

    <div v-else-if="name === 'UiSuccessCheck'" class="ui-actions" style="gap: 12px">
      <UiSuccessCheck :key="checkKey" :size="36" label="提交成功" />
      <UiButton size="sm" variant="secondary" @click="checkKey++">重播描边动画</UiButton>
    </div>

    <div v-else-if="name === 'UiFlipGroup'" class="catalog-preview-stack">
      <div class="ui-actions" style="justify-content: space-between">
        <span class="small muted">FLIP 布局平滑重排</span>
        <UiButton size="sm" variant="secondary" @click="shuffleFlip">反转顺序</UiButton>
      </div>
      <UiFlipGroup :items="flipItems" style="display: grid; gap: 6px">
        <template #default="{ item }">
          <div style="padding: 8px 12px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius); background: var(--ui-surface)">
            {{ item.label }}
          </div>
        </template>
      </UiFlipGroup>
    </div>

    <UiSortableList
      v-else-if="name === 'UiSortableList'"
      :items="sortableItems"
      label="拖拽或键盘重排主题"
      @reorder="sortableItems = $event"
    />

    <div v-else-if="name === 'UiThemeToggle'" class="ui-actions" style="gap: 12px">
      <UiThemeToggle v-model="localThemeMode" label="切换明暗" />
      <span class="small muted">当前模式：{{ localThemeMode }}</span>
    </div>

    <div v-else-if="name === 'UiContextMenu'" class="catalog-preview-stack">
      <UiContextMenu
        :items="[
          { id: 'copy', label: '复制导入代码', shortcut: '⌘C' },
          { id: 'preview', label: '打开独立页' },
          { id: 'archive', label: '归档组件', danger: true },
        ]"
        @select="contextSelection = `已选择操作：${$event}`"
      >
        <div
          style="padding: 18px; text-align: center; border: 1px dashed var(--ui-border); border-radius: var(--ui-radius); font-size: 13px; color: var(--ui-muted)"
        >
          在此区域点击鼠标右键打开上下文菜单
        </div>
      </UiContextMenu>
      <span class="small muted">{{ contextSelection }}</span>
    </div>

    <div v-else-if="name === 'UiBackToTop'" class="ui-actions" style="justify-content: space-between">
      <span class="small muted">页面滚动超过阈值后自动悬浮显现（支持降级动效）</span>
      <UiBackToTop :threshold="120" label="返回顶部" />
    </div>

    <div v-else-if="name === 'UiReveal'" class="catalog-preview-stack">
      <UiReveal :key="revealKey" :delay="40">
        <div style="padding: 12px 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius)">
          视口渐现容器：滚动进入可视区域后触发柔和显影。
        </div>
      </UiReveal>
      <div>
        <UiButton size="sm" variant="secondary" @click="revealKey++">重新触发显现</UiButton>
      </div>
    </div>

    <div v-else-if="name === 'UiScrollProgress'" class="catalog-preview-stack">
      <UiScrollProgress />
      <span class="small muted">顶部已挂载阅读进度条，滚动页面即可实时映射进度。</span>
    </div>

    <div v-else-if="name === 'UiSharedElement'" class="catalog-preview-stack">
      <div class="ui-actions" style="justify-content: space-between">
        <UiSharedElement name="demo-shared-pill">
          <UiBadge tone="accent">{{ sharedDocked ? "已停靠右侧" : "初始位" }}</UiBadge>
        </UiSharedElement>
        <UiButton size="sm" variant="secondary" @click="sharedDocked = !sharedDocked">
          切换共享元素状态
        </UiButton>
      </div>
    </div>

    <UiPullToRefresh
      v-else-if="name === 'UiPullToRefresh'"
      :refreshing="pullRefreshing"
      @refresh="triggerPullRefresh"
    >
      <div
        style="padding: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius); display: flex; justify-content: space-between; align-items: center"
      >
        <span class="small muted">下拉触发刷新或点击右侧体验加载态</span>
        <UiButton size="sm" variant="secondary" @click="triggerPullRefresh">
          {{ pullRefreshing ? "刷新中..." : "模拟刷新" }}
        </UiButton>
      </div>
    </UiPullToRefresh>

    <div v-else-if="name === 'UiSwipeAction'" class="catalog-preview-stack">
      <UiSwipeAction action-label="归档" @action="swipeNote = '已触发左滑归档动作'">
        <div
          style="padding: 12px 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius); background: var(--ui-surface)"
        >
          <strong>待办事项：升级设计库至 v{{ release.version }}</strong>
          <div class="small muted">{{ swipeNote }}</div>
        </div>
      </UiSwipeAction>
    </div>

    <div v-else-if="name === 'UiBottomSheet'" class="ui-actions">
      <UiButton size="sm" variant="secondary" @click="sheetOpen = true">
        打开底部多档抽屉
      </UiButton>
      <UiBottomSheet v-model:open="sheetOpen" title="多档位底部抽屉" :snap-points="[0.45, 0.85]">
        <div style="padding: 12px; display: grid; gap: 8px">
          <p class="small muted" style="margin: 0">支持手势吸附 45% / 85% 两个高度档位与 Esc 关闭。</p>
          <UiButton size="sm" variant="primary" @click="sheetOpen = false">完成并关闭</UiButton>
        </div>
      </UiBottomSheet>
    </div>

    <div v-else-if="name === 'UiDeltaBadge'" class="ui-actions" style="gap: 10px">
      <UiDeltaBadge :value="128" :previous="104" />
      <UiDeltaBadge :value="82" :previous="96" />
      <UiDeltaBadge :value="100" :previous="100" />
    </div>

    <UiSearchField
      v-else-if="name === 'UiSearchField'"
      v-model="motionSearch"
      label="快捷搜索框"
      placeholder="搜索组件或命令..."
      shortcut="⌘K"
      :suggestions="['UiSankeyChart', 'UiCraftCard', 'UiButton']"
    />

    <div v-else-if="name === 'UiCoachMark'" class="ui-actions">
      <UiButton size="sm" variant="secondary" @click="coachStep = 0; coachOpen = true">
        启动分步引导气泡
      </UiButton>
      <UiCoachMark
        v-model:open="coachOpen"
        v-model:step="coachStep"
        :steps="[
          { title: '1 / 2 · 选择风格包', body: '顶部外观选择器支持 13 套整包换肤与 ⌘Z 撤销。' },
          { title: '2 / 2 · 进入独立组件页', body: '点击任意组件卡片即可查看真机交互、双端代码与接口表。' },
        ]"
      />
    </div>
  </div>
</template>
