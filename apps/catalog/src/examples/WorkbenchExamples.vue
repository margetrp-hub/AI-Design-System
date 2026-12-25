<script setup lang="ts">
import { computed, ref } from "vue";
import {
  UiPanel,
  UiButton,
  UiBadge,
  UiCopyButton,
  UiTabs,
  UiStatCard,
  UiFilterBar,
  UiDateRangePicker,
  UiBottomNav,
  type BottomNavVariant,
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
import {
  buildComponentAiMarkdown,
  pushWorkshopUndo,
  workshopFramework,
} from "../workshop-context";

const toast = useToast();
const totalCount = catalogCounts.total;

const filterSearch = ref("");
const checklistItems = ref<ChecklistItem[]>([
  { id: "c1", label: "梳理组件清单", done: true, note: "13 个仓库" },
  { id: "c2", label: "对齐双端契约", done: true, note: `${totalCount} 导出` },
  { id: "c3", label: "跑通 2x 视觉门禁", done: false, note: "发版复核" },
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
const navVariant = ref<BottomNavVariant>("frosted-lens");
const navCurrent = ref("home");
const navItems = [
  { id: "home", label: "首页", icon: "home" as const },
  { id: "discover", label: "发现", icon: "sparkles" as const, badge: true },
  { id: "agent", label: "助手", icon: "message" as const, badge: "3" },
  { id: "fav", label: "收藏", icon: "bookmark" as const },
  { id: "mine", label: "我的", icon: "user" as const },
];
const navSecondary = [
  { id: "sync", label: "同步资产" },
  { id: "prefs", label: "工作区偏好" },
  { id: "reset", label: "重置缓存", danger: true },
];

function removeDemoFilter(id: string) {
  const prev = [...activeFilters.value];
  const removed = prev.find((f) => f.id === id);
  activeFilters.value = activeFilters.value.filter((f) => f.id !== id);
  if (removed) {
    pushWorkshopUndo({
      title: `已移除筛选 · ${removed.label}`,
      rollback: () => {
        activeFilters.value = prev;
      },
    });
  }
}

function clearDemoFilters() {
  const prev = [...activeFilters.value];
  const prevSearch = filterSearch.value;
  activeFilters.value = [];
  filterSearch.value = "";
  if (prev.length || prevSearch) {
    pushWorkshopUndo({
      title: "已清空全部筛选",
      rollback: () => {
        activeFilters.value = prev;
        filterSearch.value = prevSearch;
      },
    });
  }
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

function clearBulkOptimistically() {
  const prev = bulkSelected.value;
  bulkSelected.value = 0;
  if (prev > 0) {
    pushWorkshopUndo({
      title: `已清空 ${prev} 项勾选`,
      rollback: () => {
        bulkSelected.value = prev;
      },
    });
  }
}

function archiveBulkOptimistically() {
  const prev = bulkSelected.value;
  if (!prev) return;
  bulkSelected.value = 0;
  pushWorkshopUndo({
    title: `已批量归档 ${prev} 项`,
    tone: "success",
    rollback: () => {
      bulkSelected.value = prev;
    },
  });
}

const workbenchFlowMarkdown = computed(() =>
  buildComponentAiMarkdown({
    title: "指标、筛选与批量控制",
    names:
      "UiStatCard UiFilterBar UiDateRangePicker UiChartCard UiKeyValueEditor UiBulkActionBar",
    framework: workshopFramework.value,
    code: `<UiStatCard label="周活跃工作区" value="1,284" unit="个" delta="+18.4%" delta-tone="success" />\n<UiFilterBar v-model:search="search" :active-filters="filters" />\n<UiBulkActionBar :selected-count="selectedCount" @clear="clear" />`,
  }),
);

const gatewayPanelMarkdown = computed(() =>
  buildComponentAiMarkdown({
    title: "MaaS 网关与底部导航",
    names: "UiRateLimitBadge UiModelSelector UiRangeSlider UiBottomNav",
    framework: workshopFramework.value,
    code: `<UiRateLimitBadge metric="RPM" :remaining="180" :limit="200" />\n<UiModelSelector v-model="model" :models="models" />\n<UiBottomNav v-model="current" :items="items" variant="indicator" />`,
  }),
);

const comparePanelMarkdown = computed(() =>
  buildComponentAiMarkdown({
    title: "视觉对比与核对清单",
    names: "UiDualCompare UiAnimatedChecklist",
    framework: workshopFramework.value,
    code: `<UiDualCompare before-label="旧版" after-label="新版" />\n<UiAnimatedChecklist v-model="items" title="发版清单" />`,
  }),
);
</script>

<template>
  <article
    class="demo-card workbench-stage-card"
    data-demo-names="UiStatCard UiFilterBar UiDateRangePicker UiChartCard UiEmptyState UiKeyValueEditor UiBulkActionBar"
  >
    <header class="demo-card-heading">
      <div>
        <h2>指标、筛选与批量控制</h2>
        <p>UiStatCard · UiFilterBar · UiChartCard · UiKeyValueEditor · UiBulkActionBar</p>
      </div>
      <div class="demo-card-actions">
        <UiCopyButton :text="workbenchFlowMarkdown" label="复制 AI Markdown" />
      </div>
    </header>
    <div class="demo-card-body workbench-flow">
    <div class="workbench-kpi-row">
      <UiStatCard
        label="周活跃工作区"
        value="1,284"
        unit="个"
        period="近 7 天"
        delta="+18.4%"
        delta-tone="success"
        emphasis="primary"
      />
      <UiStatCard
        label="平均构建耗时"
        value="3.2"
        unit="秒"
        period="基线"
        delta="-14%"
        delta-tone="success"
      />
    </div>
    <UiFilterBar
      v-model:search="filterSearch"
      :active-filters="activeFilters"
      @remove-filter="removeDemoFilter"
      @clear-filters="clearDemoFilters"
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
        title="吞吐与缓存命中"
        subtitle="千次 / 日"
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
          title="未关联知识库"
        >
          <UiButton size="sm" variant="secondary" @click="bulkSelected = 3">
            恢复 3 项勾选
          </UiButton>
        </UiEmptyState>
      </div>
    </div>
    <UiKeyValueEditor v-model="kvEntries" label="环境变量" />
    <UiBulkActionBar
      :selected-count="bulkSelected"
      @clear="clearBulkOptimistically"
    >
      <UiButton
        size="sm"
        variant="primary"
        @click="archiveBulkOptimistically"
      >
        批量归档
      </UiButton>
      <UiButton
        size="sm"
        variant="secondary"
        @click="toast.notify({ title: `已校验 ${bulkSelected} 项`, tone: 'success' })"
      >
        测活
      </UiButton>
    </UiBulkActionBar>
    </div>
  </article>
  <div class="overview-grid" style="margin-top: 16px">
    <UiPanel
      class="stage-panel-card"
      data-demo-names="UiRateLimitBadge UiModelSelector UiRangeSlider UiBottomNav"
      style="grid-column: 1 / -1; min-width: 0; max-width: 100%"
      title="MaaS 网关与 15 态动效底部导航"
    >
      <template #actions>
        <UiCopyButton :text="gatewayPanelMarkdown" label="复制 AI Markdown" />
      </template>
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
              { id: 'gpt-4o', name: '主力推理模型', provider: 'Gateway Core', contextWindow: '128K', pricingLabel: '¥0.015 / 1K', capabilities: ['JSON', 'Tools'] },
              { id: 'embed-v3', name: '向量模型', provider: 'Gateway Core', contextWindow: '8K', capabilities: ['Embedding'] },
            ]"
          />
          <UiRangeSlider
            v-model:start="demoRateMin"
            v-model:end="demoRateMax"
            label="并发配额阈值"
            unit="%"
          />
        </div>
        <UiTabs
          v-model="navVariant"
          label="底部导航形态"
          variant="segment"
          :items="[
            { value: 'expand-pill', label: '伸缩标签' },
            { value: 'notch-island', label: '浮岛让位' },
            { value: 'elastic-line', label: '弹线落点' },
            { value: 'frosted-lens', label: '磨砂透镜' },
            { value: 'flip-tile', label: '翻面选中' },
            { value: 'orbit-center', label: '环轨居中' },
            { value: 'drawer-bookmark', label: '抽屉书签' },
            { value: 'spotlight', label: '聚光追踪' },
            { value: 'split-island', label: '双岛开合' },
            { value: 'ink-metaball', label: '墨滴相连' },
            { value: 'indicator', label: '经典指示' },
          ]"
        />
        <UiBottomNav
          v-model="navCurrent"
          :items="navItems"
          :variant="navVariant"
          primary-action-label="+"
          :secondary-items="navSecondary"
          @primary-action="toast.notify({ title: '悬浮主动作', tone: 'info' })"
          @select-secondary="(id) => toast.notify({ title: `已选：${id}`, tone: 'neutral' })"
        />
        <div class="ui-scroll-x" style="max-width: 100%; min-width: 0; padding: 8px 0">
          <div style="display: inline-flex; gap: 8px; white-space: nowrap">
            <UiBadge tone="info">横向渐隐滑条</UiBadge>
            <UiBadge>scrollbar-width: thin</UiBadge>
            <UiBadge>overscroll-behavior: contain</UiBadge>
            <UiBadge>{{ totalCount }} 双端导出</UiBadge>
          </div>
        </div>
        <div
          class="ui-scroll-both"
          tabindex="0"
          aria-label="上下左右双向滚动示例容器"
          style="max-width: 100%; min-width: 0; max-height: 96px; border: 1px solid var(--ui-border); border-radius: min(var(--ui-radius), 12px); padding: 10px"
        >
          <div style="min-width: 680px; display: grid; gap: 6px; font-size: 12px; color: var(--ui-muted)">
            <strong>.ui-scroll-both 双向滚动区</strong>
            <span>Row 01 · Gateway / Workbench / Governance / Billing / Media / Shell</span>
            <span>Row 02 · scroll-gutter: stable · 320px 窄屏稳态</span>
          </div>
        </div>
      </div>
    </UiPanel>

    <UiPanel
      class="stage-panel-card"
      data-demo-names="UiDualCompare UiAnimatedChecklist"
      style="grid-column: 1 / -1; min-width: 0; max-width: 100%"
      title="视觉对比与核对清单"
    >
      <template #actions>
        <UiCopyButton :text="comparePanelMarkdown" label="复制 AI Markdown" />
      </template>
      <div class="two-fields" style="align-items: start">
        <UiDualCompare before-label="旧版" after-label="新版">
          <template #before>
            <div style="min-height: 170px; padding: 34px 16px 16px; background: var(--ui-soft); display: grid; align-content: start; justify-items: start; gap: 4px; text-align: left">
              <strong>固定硬框</strong>
              <span class="muted small">无层级区分</span>
            </div>
          </template>
          <template #after>
            <div style="min-height: 170px; padding: 34px 16px 16px; background: color-mix(in srgb, var(--ui-accent) 12%, var(--ui-surface)); display: grid; align-content: end; justify-items: end; gap: 4px; text-align: right">
              <strong>60/30/10 语义高亮</strong>
              <span class="muted small">拖滑或方向键对比</span>
            </div>
          </template>
        </UiDualCompare>
        <UiAnimatedChecklist v-model="checklistItems" title="发版清单" />
      </div>
    </UiPanel>
  </div>
</template>
