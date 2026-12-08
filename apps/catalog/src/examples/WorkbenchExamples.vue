<script setup lang="ts">
import { ref } from "vue";
import {
  UiPanel,
  UiButton,
  UiBadge,
  UiTabs,
  UiStatCard,
  UiFilterBar,
  UiDateRangePicker,
  UiBottomNav,
  UiChartCard,
  UiKeyValueEditor,
  UiBulkActionBar,
  UiEmptyState,
  UiModelSelector,
  UiRateLimitBadge,
  UiRangeSlider,
  UiDualCompare,
  UiAnimatedChecklist,
  type ChecklistItem,
  useToast,
} from "@ai-design-system/ui";
import { catalogCounts } from "../catalog-meta";

const toast = useToast();
const totalCount = catalogCounts.total;

const filterSearch = ref("");
const checklistItems = ref<ChecklistItem[]>([
  { id: "c1", label: "梳理业务组件盘点清单", done: true, note: "覆盖 13 个在建仓库" },
  { id: "c2", label: "对齐 Vue 与 React 导出契约", done: true, note: `${totalCount} 个生产组件` },
  { id: "c3", label: "跑通 2x 实拍 QA 与单主题 Skill", done: false, note: "发版前最终复核" },
]);
const activeFilters = ref([
  { id: "env", label: "环境", value: "预发" },
  { id: "lang", label: "语言", value: "astryx" },
]);
const rangeStart = ref("2026-11-25");
const rangeEnd = ref("2026-12-02");
const rangePresets = [
  { id: "7d", label: "近 7 天", start: "2026-11-25", end: "2026-12-02" },
  { id: "30d", label: "近 30 天", start: "2026-11-02", end: "2026-12-02" },
];
const navVariant = ref<"minimal" | "floating" | "grouped" | "indicator" | "expandable">("indicator");
const navCurrent = ref("home");
const navItems = [
  { id: "home", label: "首页" },
  { id: "discover", label: "发现", badge: true },
  { id: "agent", label: "助手", badge: "3" },
  { id: "mine", label: "我的" },
];
const navSecondary = [
  { id: "sync", label: "同步仓库资产" },
  { id: "prefs", label: "工作区偏好" },
  { id: "reset", label: "重置本地缓存", danger: true },
];
function removeDemoFilter(id: string) {
  activeFilters.value = activeFilters.value.filter((f) => f.id !== id);
}
const kvEntries = ref([
  { id: "k1", key: "UPSTREAM_TIMEOUT", value: "3000ms" },
  { id: "k2", key: "API_TOKEN", value: "demo-secret", masked: true },
]);
const bulkSelected = ref(3);
const demoModel = ref("gpt-4o");
const demoRateMin = ref(20);
const demoRateMax = ref(80);
const chartSeries = [
  { day: "Mon", req: 54, hit: 41 },
  { day: "Tue", req: 78, hit: 60 },
  { day: "Wed", req: 66, hit: 52 },
  { day: "Thu", req: 89, hit: 74 },
  { day: "Fri", req: 94, hit: 81 },
  { day: "Sat", req: 72, hit: 58 },
];
</script>

<template>
  <h2 class="ui-sr-only">业务工作台套件</h2>
  <div class="workbench-flow" data-demo-names="UiStatCard UiFilterBar UiDateRangePicker UiChartCard UiEmptyState UiKeyValueEditor UiBulkActionBar">
    <div class="workbench-kpi-row">
      <UiStatCard
        label="周活跃工作区"
        value="1,284"
        unit="个"
        period="近 7 天"
        delta="+18.4%"
        delta-tone="success"
        emphasis="primary"
        hint="包含 Vue 与 React 同步接入站点"
      />
      <UiStatCard
        label="平均样式构建耗时"
        value="3.2"
        unit="秒"
        period="当前基线"
        delta="-14%"
        delta-tone="success"
        hint="按需引入单语言样式表后的平均耗时"
      />
    </div>
    <UiFilterBar
      v-model:search="filterSearch"
      :active-filters="activeFilters"
      @remove-filter="removeDemoFilter"
      @clear-filters="activeFilters = []"
    >
      <template #more>
        <UiDateRangePicker
          v-model:start="rangeStart"
          v-model:end="rangeEnd"
          label="统计日期范围"
          :presets="rangePresets"
        />
      </template>
    </UiFilterBar>
    <div class="workbench-chart-row">
      <UiChartCard
        title="周吞吐与缓存命中率"
        subtitle="每日请求量与缓存命中占比（千次 / 日）"
        :legend="[
          { label: '请求量', color: 'var(--ui-accent)' },
          { label: '缓存命中', color: 'color-mix(in srgb, var(--ui-muted) 45%, var(--ui-border))' },
        ]"
      >
        <svg viewBox="0 0 360 136" class="workbench-chart-svg" role="img" aria-label="本周请求与缓存命中柱状图">
          <g class="workbench-chart-grid">
            <line x1="30" y1="16" x2="352" y2="16" stroke="var(--ui-border)" stroke-dasharray="3 3" />
            <line x1="30" y1="56" x2="352" y2="56" stroke="var(--ui-border)" stroke-dasharray="3 3" />
            <line x1="30" y1="96" x2="352" y2="96" stroke="var(--ui-border)" />
            <text x="24" y="19" fill="var(--ui-muted)" font-size="10" text-anchor="end">100</text>
            <text x="24" y="59" fill="var(--ui-muted)" font-size="10" text-anchor="end">50</text>
            <text x="24" y="99" fill="var(--ui-muted)" font-size="10" text-anchor="end">0</text>
          </g>
          <g v-for="(item, idx) in chartSeries" :key="item.day" :transform="`translate(${46 + idx * 52}, 0)`">
            <rect
              x="0"
              :y="96 - item.req * 0.8"
              width="12"
              :height="item.req * 0.8"
              rx="3"
              fill="var(--ui-accent)"
            />
            <rect
              x="16"
              :y="96 - item.hit * 0.8"
              width="12"
              :height="item.hit * 0.8"
              rx="3"
              fill="color-mix(in srgb, var(--ui-muted) 45%, var(--ui-border))"
            />
            <text x="14" y="116" fill="var(--ui-muted)" font-size="10.5" text-anchor="middle">
              {{ item.day }}
            </text>
          </g>
        </svg>
      </UiChartCard>
      <div class="workbench-empty-card">
        <UiEmptyState
          illustration="agent"
          title="尚未关联知识库"
          description="选择文档来源或接入索引后，这里将展示命中率与调用明细。"
        >
          <UiButton size="sm" variant="secondary" @click="bulkSelected = 3">
            恢复演示勾选
          </UiButton>
        </UiEmptyState>
      </div>
    </div>
    <UiKeyValueEditor v-model="kvEntries" label="运行时环境变量配置" />
    <UiBulkActionBar
      :selected-count="bulkSelected"
      @clear="bulkSelected = 0"
    >
      <UiButton
        size="sm"
        variant="primary"
        @click="toast.notify({ title: `已对 ${bulkSelected} 项执行批量校验`, tone: 'success' })"
      >
        批量测活
      </UiButton>
    </UiBulkActionBar>
  </div>
  <div class="overview-grid" style="margin-top: 16px">

    <UiPanel
      data-demo-names="UiRateLimitBadge UiModelSelector UiRangeSlider UiBottomNav"
      style="grid-column: 1 / -1; min-width: 0; max-width: 100%"
      title="MaaS 网关、移动端五态底部导航与双向滚动条"
      description="模型选择器、配额限流与安全阈值滑条、5 态 UiBottomNav 及渐隐/高对比自适应双向滚动条"
    >
      <div class="form-stack" style="min-width: 0">
        <div class="ui-actions">
          <UiRateLimitBadge metric="RPM" :remaining="180" :limit="200" :reset-seconds="18" />
          <UiRateLimitBadge metric="TPM" :remaining="12000" :limit="100000" :reset-seconds="42" />
        </div>
        <div class="two-fields" style="min-width: 0">
          <UiModelSelector
            v-model="demoModel"
            :searchable="false"
            :models="[
              { id: 'gpt-4o', name: '通用推理主力模型', provider: 'Gateway Core', contextWindow: '128K', pricingLabel: '¥0.015 / 1K', capabilities: ['JSON', 'Tools'] },
              { id: 'embed-v3', name: '高精度向量模型', provider: 'Gateway Core', contextWindow: '8K', capabilities: ['Embedding'] },
            ]"
          />
          <UiRangeSlider
            v-model:start="demoRateMin"
            v-model:end="demoRateMax"
            label="并发配额安全阈值"
            unit="%"
          />
        </div>
        <UiTabs
          v-model="navVariant"
          label="底部导航形态"
          variant="segment"
          :items="[
            { value: 'minimal', label: '极简' },
            { value: 'floating', label: '悬浮加号' },
            { value: 'grouped', label: '分组胶囊' },
            { value: 'indicator', label: '滑动指示线' },
            { value: 'expandable', label: '展开次级' },
          ]"
        />
        <UiBottomNav
          v-model="navCurrent"
          :items="navItems"
          :variant="navVariant"
          primary-action-label="+"
          :secondary-items="navSecondary"
          @primary-action="toast.notify({ title: '触发悬浮主动作', tone: 'info' })"
          @select-secondary="(id) => toast.notify({ title: `已选择次级菜单：${id}`, tone: 'neutral' })"
        />
        <div class="ui-scroll-x" style="max-width: 100%; min-width: 0; padding: 8px 0">
          <div style="display: inline-flex; gap: 8px; white-space: nowrap">
            <UiBadge tone="info">横向渐隐滑条 · RTL 自适应</UiBadge>
            <UiBadge>scrollbar-width: thin</UiBadge>
            <UiBadge>prefers-contrast: more</UiBadge>
            <UiBadge>WebKit corner 透明</UiBadge>
            <UiBadge>overscroll-behavior: contain</UiBadge>
            <UiBadge>{{ totalCount }} 双端导出齐平</UiBadge>
          </div>
        </div>
        <div
          class="ui-scroll-both"
          tabindex="0"
          aria-label="上下左右双向滚动示例容器"
          style="max-width: 100%; min-width: 0; max-height: 110px; border: 1px solid var(--ui-border); border-radius: min(var(--ui-radius), 12px); padding: 10px"
        >
          <div style="min-width: 720px; display: grid; gap: 6px; font-size: 12px; color: var(--ui-muted)">
            <strong>双向精细滚动区（.ui-scroll-both · 上下左右均可独立滑动且锁定滑槽宽度）</strong>
            <span>Row 01 · OHLao Craft UI v1.11.1 — Gateway / Workbench / Governance / Billing / Media / Shell 通用组件套件已就绪。</span>
            <span>Row 02 · 自动适配深浅色模式与系统高对比度，防止页面整体横向溢出，保持 320px 移动端视口稳态。</span>
            <span>Row 03 · Scrollbar corner transparent fallback & scroll-gutter: stable.</span>
          </div>
        </div>
      </div>
    </UiPanel>

    <UiPanel
      data-demo-names="UiDualCompare UiAnimatedChecklist"
      style="grid-column: 1 / -1; min-width: 0; max-width: 100%"
      title="前后视觉对比器与任务核对清单"
      description="分屏拖滑/并排双模式视觉对比（UiDualCompare）与带划线完成反馈的任务清单（UiAnimatedChecklist）"
    >
      <div class="two-fields" style="align-items: start">
        <UiDualCompare before-label="重构前布局" after-label="语义重构后">
          <template #before>
            <div style="min-height: 190px; padding: 38px 18px 18px; background: var(--ui-soft); display: grid; align-content: start; justify-items: start; gap: 4px; text-align: left">
              <strong>静态等宽硬框表</strong>
              <span class="muted small">无层级区分 · 固定浅灰底</span>
            </div>
          </template>
          <template #after>
            <div style="min-height: 190px; padding: 38px 18px 18px; background: color-mix(in srgb, var(--ui-accent) 12%, var(--ui-surface)); display: grid; align-content: end; justify-items: end; gap: 4px; text-align: right">
              <strong>60/30/10 语义高亮</strong>
              <span class="muted small">拖动分割线或按方向键精确对比</span>
            </div>
          </template>
        </UiDualCompare>
        <UiAnimatedChecklist v-model="checklistItems" title="发布前核对清单" />
      </div>
    </UiPanel>
  </div>
</template>
