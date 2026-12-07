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
</script>

<template>
  <h2 class="ui-sr-only">业务工作台套件</h2>
  <div class="overview-grid">
    <UiPanel
      data-demo-names="UiStatCard UiFilterBar UiDateRangePicker UiChartCard UiEmptyState UiKeyValueEditor UiBulkActionBar"
      style="grid-column: 1 / -1; min-width: 0; max-width: 100%"
      title="业务指标、筛选、环境变量与批量操作"
      description="UiStatCard、UiFilterBar、UiDateRangePicker、UiKeyValueEditor 与 UiBulkActionBar 组合"
    >
      <div class="form-stack">
        <div class="two-fields">
          <UiStatCard
            label="周活跃工作区"
            value="1,284"
            unit="个"
            period="近 7 天"
            delta="+18.4%"
            delta-tone="success"
            emphasis="primary"
            hint="已包含 Vue 与 React 同步接入站点"
          />
          <UiStatCard
            label="平均构建拦截耗时"
            value="3.2"
            unit="秒"
            period="v1.11.1"
            delta="-14%"
            delta-tone="success"
            hint="开启 Tier-1 单语言按需 CSS 后继续降低"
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
        <div class="two-fields">
          <UiChartCard
            title="主题自适配图表外壳"
            subtitle="配套 tokens.getChartPalette() 自动适配明暗模式"
            :legend="[
              { label: '成功请求', color: 'var(--ui-category-blue-solid)' },
              { label: '缓存命中', color: 'var(--ui-category-teal-solid)' },
            ]"
          >
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; align-items: end; height: 110px; padding-top: 8px">
              <div style="height: 55%; background: var(--ui-category-blue-solid); border-radius: 6px" />
              <div style="height: 82%; background: var(--ui-category-blue-solid); border-radius: 6px" />
              <div style="height: 68%; background: var(--ui-category-teal-solid); border-radius: 6px" />
              <div style="height: 92%; background: var(--ui-category-teal-solid); border-radius: 6px" />
            </div>
          </UiChartCard>
          <UiEmptyState
            illustration="agent"
            title="尚未选择知识库上下文"
            description="支持 empty / search / offline / locked / agent 五套随主题变色的几何线性插画。"
          >
            <UiButton size="sm" variant="secondary" @click="bulkSelected = 3">
              恢复批量勾选演示
            </UiButton>
          </UiEmptyState>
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
    </UiPanel>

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
