<script setup lang="ts">
import { computed, ref } from "vue";
import {
  UiMetadataList,
  UiBadge,
  UiDataTable,
  UiFilterBar,
  UiDrawer,
  UiSelect,
  UiButton,
  UiPagination,
  UiTable,
  UiFocusCards,
  UiFeatureCompareTable,
  UiTabs,
  UiInput,
  UiSwitch,
  UiQrCode,
  UiSparkAreaChart,
  UiArcGauge,
  UiSplitArcChart,
  UiFunnelChart,
  UiMetricBarChart,
  UiStepper,
  UiCalendarMonth,
  UiWorkspaceCustomizer,
  UiExpandableCard,
  UiDotMatrixNumber,
  type CalendarDayMark,
  type CalendarLegendItem,
  type RowId,
  useToast,
} from "@ai-design-system/ui";
import DemoCard from "../DemoCard.vue";
import { catalogCounts } from "../catalog-meta";
import { pushWorkshopUndo } from "../workshop-context";
import { demoSelectedRows } from "./demo-state";
const tab = defineModel<"all" | "table" | "focus">("tab", { default: "all" });

const toast = useToast();
const paging = ref(1);
const pagingSize = ref(10);
const tableState = ref("ready");
const tableQuery = ref("");
const focusedCard = ref("design-system");
const qrText = ref("https://ohlao.github.io/CraftUI/");
const qrScanline = ref(true);
const gaugePressure = ref(12);
const sparkSeries = ref([42, 48, 45, 58, 63, 74, 69, 86, 92]);
const codex5h = ref(7);
const codex7d = ref(85);
const agy5h = ref(62);
const agy7d = ref(61);
const quotaCalDate = ref("2026-12-27");
const activeQuotaSeries = ref<string | null>(null);
const quotaCalMarks: CalendarDayMark[] = [
  { date: "2026-12-27", label: "Antigravity 重置", meta: "12/27 10:46", tone: "blue", series: "antigravity" },
  { date: "2027-01-02", label: "Codex 重置", meta: "1/2 10:52", tone: "success", series: "codex" },
];
const quotaCalLegend: CalendarLegendItem[] = [
  { id: "codex", series: "codex", label: "Codex", meta: "1/2 10:52", tone: "success", date: "2027-01-02" },
  { id: "antigravity", series: "antigravity", label: "Antigravity", meta: "12/27 10:46", tone: "blue", date: "2026-12-27" },
];

interface WorkspaceRow {
  id: string;
  name: string;
  owner: string;
  status: string;
  usage: number | null;
  [key: string]: unknown;
}

const initialRows: WorkspaceRow[] = Array.from({ length: 26 }, (_, i) => ({
  id: "WS-" + String(i + 1).padStart(3, "0"),
  name:
    ["产品设计", "研发工作台", "运营后台", "客户支持", "资源中心"][i % 5] +
    " " +
    (i + 1),
  owner: ["OHLAO", "陈默", "周禾"][i % 3],
  status: i % 4 === 0 ? "待处理" : "使用中",
  usage: i === 5 ? null : Math.round((i + 1) * 124.35),
}));

const activeRows = ref<WorkspaceRow[]>([...initialRows]);
const statusFilter = ref("all");
const inspectedId = ref<string | null>(null);
const drawerOpen = ref(false);
const funnelMode = ref<"monochrome" | "semantic">("monochrome");
const selectedFunnelStage = ref("访问");
const funnelStages = [
  { id: "visit", label: "访问", value: 120000, formattedValue: "120,000" },
  { id: "download", label: "下载", value: 78000, formattedValue: "78,000" },
  { id: "signup", label: "注册", value: 38500, formattedValue: "38,500" },
  { id: "trial", label: "试用", value: 16200, formattedValue: "16,200" },
  { id: "paid", label: "付费", value: 4920, formattedValue: "4,920" },
];
const milestoneSteps = [
  { id: "req", title: "需求", metric: "38/38", status: "done" as const },
  { id: "des", title: "设计", metric: "26/26", status: "done" as const },
  { id: "dev", title: "开发", metric: "64/64", status: "done" as const },
  { id: "qa", title: "测试", metric: "31/47", status: "current" as const },
  { id: "ship", title: "上线", metric: "0/12", status: "pending" as const },
];
const rankedChannels = [
  { id: "video", label: "短视频", value: 14200, formattedValue: "14,200" },
  { id: "search", label: "搜索", value: 6400, formattedValue: "6,400" },
  { id: "live", label: "品牌自播", value: 9800, formattedValue: "9,800" },
  { id: "community", label: "社群", value: 2500, formattedValue: "2,500" },
  { id: "offline", label: "线下活动", value: 1300, formattedValue: "1,300" },
];
const wsSections = [
  { id: "telemetry", label: "点阵遥测读数", locked: true },
  { id: "funnel", label: "转化漏斗", defaultHidden: false },
  { id: "milestones", label: "节点进度", defaultHidden: false },
];
const wsVisible = ref<string[]>(["telemetry", "funnel", "milestones"]);
const wsOrder = ref<string[]>(["telemetry", "funnel", "milestones"]);
const wsDensity = ref<"comfortable" | "compact">("comfortable");
const orderedWsVisible = computed(() =>
  wsOrder.value.filter((id) => wsVisible.value.includes(id)),
);

const filteredWorkspaceRows = computed(() => {
  if (tableState.value === "empty") return [];
  const q = tableQuery.value.trim().toLowerCase();
  return activeRows.value.filter((row) => {
    if (statusFilter.value !== "all" && row.status !== statusFilter.value) return false;
    if (!q) return true;
    return (
      row.name.toLowerCase().includes(q) ||
      row.id.toLowerCase().includes(q) ||
      row.owner.toLowerCase().includes(q)
    );
  });
});

const inspectedIndex = computed(() =>
  inspectedId.value
    ? filteredWorkspaceRows.value.findIndex((r) => r.id === inspectedId.value)
    : -1,
);
const inspectedRow = computed(() =>
  inspectedIndex.value >= 0 ? filteredWorkspaceRows.value[inspectedIndex.value] : null,
);

function openRowDetail(row: WorkspaceRow) {
  inspectedId.value = row.id;
  drawerOpen.value = true;
}

function stepInspectedRow(delta: -1 | 1) {
  const list = filteredWorkspaceRows.value;
  const next = inspectedIndex.value + delta;
  if (next >= 0 && next < list.length) {
    inspectedId.value = list[next].id;
  }
}

function updateRowStatus(row: WorkspaceRow, nextStatus: string) {
  const prev = row.status;
  if (prev === nextStatus) return;
  row.status = nextStatus;
  pushWorkshopUndo({
    title: `${row.id} 状态改为「${nextStatus}」`,
    rollback: () => {
      row.status = prev;
    },
  });
}

function archiveSingleRow(row: Record<string, unknown>) {
  const id = String(row.id);
  const prevRows = [...activeRows.value];
  const prevSelected = [...demoSelectedRows.value];
  activeRows.value = activeRows.value.filter((r) => r.id !== id);
  demoSelectedRows.value = demoSelectedRows.value.filter((k) => String(k) !== id);
  pushWorkshopUndo({
    title: `已归档 ${id}`,
    rollback: () => {
      activeRows.value = prevRows;
      demoSelectedRows.value = prevSelected;
    },
  });
}

function archiveSelectedRows(ids: RowId[]) {
  if (!ids.length) return;
  const idSet = new Set(ids.map(String));
  const prevRows = [...activeRows.value];
  const prevSelected = [...demoSelectedRows.value];
  activeRows.value = activeRows.value.filter((r) => !idSet.has(r.id));
  demoSelectedRows.value = [];
  pushWorkshopUndo({
    title: `已批量归档 ${ids.length} 项`,
    rollback: () => {
      activeRows.value = prevRows;
      demoSelectedRows.value = prevSelected;
    },
  });
}

const columns = [
  { key: "name", label: "空间信息", sortable: true, locked: true },
  { key: "owner", label: "负责人", sortable: true },
  { key: "status", label: "状态", sortable: true },
  { key: "usage", label: "用量", sortable: true, numeric: true },
  { key: "id", label: "操作", defaultHidden: false },
] as const;
</script>

<template>
  <div class="catalog-subtabs">
    <UiTabs
      v-model="tab"
      label="数据展示筛选"
      variant="segment"
      :items="[
        { value: 'all', label: '全部 (10)' },
        { value: 'table', label: '数据表与分页' },
        { value: 'focus', label: '聚焦卡与对比' },
      ]"
    />
  </div>
  <DemoCard
    v-if="tab === 'all' || tab === 'table'"
    title="键值摘要"
    names="UiMetadataList"
    code='<UiMetadataList label="任务信息" :items="facts"><template #status><UiBadge tone="success">已完成</UiBadge></template></UiMetadataList>'
  >
    <UiMetadataList
      label="任务信息"
      :items="[
        {
          id: 'name',
          label: '任务',
          value: '跨团队组件与多语言可用性检查',
        },
        { id: 'status', label: '状态', value: '已完成' },
        { id: 'errors', label: '错误', value: 0 },
        { id: 'owner', label: '复核人', value: null },
      ]"
    >
      <template #status><UiBadge tone="success">已完成</UiBadge></template>
    </UiMetadataList>
  </DemoCard>
  <DemoCard
    v-if="tab === 'all' || tab === 'table'"
    title="数据表格"
    names="UiDataTable · UiFilterBar · UiDrawer · UiPagination"
    :code="`<UiFilterBar v-model:search=&quot;query&quot; :matched-count=&quot;rows.length&quot; :total-count=&quot;allRows.length&quot; />\n<UiDataTable :rows=&quot;rows&quot; :columns=&quot;columns&quot; row-key=&quot;id&quot; caption=&quot;空间列表&quot;\n  selectable floating-selection column-configurable row-clickable @row-click=&quot;openDetail&quot; />\n<UiDrawer v-model:open=&quot;drawerOpen&quot; :title=&quot;current.name&quot; :pager=&quot;{ current: idx + 1, total: rows.length }&quot; @prev=&quot;step(-1)&quot; @next=&quot;step(1)&quot; />`"
  >
    <UiFilterBar
      v-model:search="tableQuery"
      search-placeholder="搜索空间名、编号或负责人…"
      :matched-count="filteredWorkspaceRows.length"
      :total-count="activeRows.length"
      count-unit="个空间"
      :active-filters="
        statusFilter !== 'all'
          ? [{ id: 'status', label: '状态', value: statusFilter }]
          : []
      "
      @remove-filter="statusFilter = 'all'"
      @clear-filters="statusFilter = 'all'; tableQuery = ''"
    >
      <template #tabs>
        <UiTabs
          v-model="statusFilter"
          variant="segment"
          label="状态分组"
          :items="[
            { value: 'all', label: '全部' },
            { value: '使用中', label: '使用中' },
            { value: '待处理', label: '待处理' },
          ]"
        />
      </template>
      <template #actions>
        <UiSelect
          v-model="tableState"
          label="状态演示"
          :options="[
            { value: 'ready', label: '正常数据' },
            { value: 'refreshing', label: '刷新中' },
            { value: 'error', label: '加载失败' },
            { value: 'empty', label: '空记录' },
          ]"
        />
      </template>
    </UiFilterBar>
    <UiDataTable
      v-model:selected="demoSelectedRows"
      :rows="filteredWorkspaceRows"
      :columns="columns"
      row-key="id"
      caption="演示空间列表"
      :searchable="false"
      selectable
      floating-selection
      column-configurable
      row-clickable
      :active-row-id="drawerOpen ? inspectedId : null"
      :loading="tableState === 'refreshing'"
      :error="
        tableState === 'error'
          ? '加载失败，已有记录与勾选保留。'
          : undefined
      "
      @retry="tableState = 'ready'"
      @row-click="openRowDetail($event as WorkspaceRow)"
    >
      <template #cell-name="{ row }">
        <div class="ui-cell-composite">
          <span
            class="ui-media-thumb"
            style="width: 30px; height: 30px; display: grid; place-items: center; background: var(--ui-soft); color: var(--ui-accent); font-size: var(--ui-font-micro); font-weight: 600"
            aria-hidden="true"
          >
            {{ String(row.name).slice(0, 1) }}
          </span>
          <div class="ui-cell-composite-copy">
            <span class="ui-cell-composite-title">{{ row.name }}</span>
            <span class="ui-cell-composite-meta">{{ row.id }}</span>
          </div>
        </div>
      </template>
      <template #cell-status="{ row }">
        <UiSelect
          :model-value="String(row.status)"
          label="行内状态"
          hide-label
          :options="[
            { value: '使用中', label: '使用中' },
            { value: '待处理', label: '待处理' },
          ]"
          @update:model-value="updateRowStatus(row as WorkspaceRow, String($event))"
        />
      </template>
      <template #cell-id="{ row }">
        <div class="ui-actions" style="gap: 4px">
          <UiButton
            size="sm"
            variant="ghost"
            @click="openRowDetail(row as WorkspaceRow)"
          >
            详情
          </UiButton>
          <UiButton
            size="sm"
            variant="ghost"
            :aria-label="'归档 ' + String(row.id)"
            @click="archiveSingleRow(row)"
          >
            归档
          </UiButton>
        </div>
      </template>
      <template #selection="{ ids }">
        <UiButton
          size="sm"
          :disabled="!ids.length"
          @click="
            toast.notify({
              title: '已读取 ' + ids.length + ' 项选择',
              description: ids.join('、'),
            })
          "
        >
          读取选中项
        </UiButton>
        <UiButton
          size="sm"
          variant="secondary"
          :disabled="!ids.length"
          @click="archiveSelectedRows(ids)"
        >
          归档选中
        </UiButton>
      </template>
    </UiDataTable>
    <UiDrawer
      v-model:open="drawerOpen"
      :title="inspectedRow ? inspectedRow.name : '空间详情'"
      :description="inspectedRow ? `${inspectedRow.id} · 按 [ / ] 连续切换` : undefined"
      :pager="
        inspectedRow
          ? {
              current: inspectedIndex + 1,
              total: filteredWorkspaceRows.length,
              prevLabel: '上一条',
              nextLabel: '下一条',
            }
          : undefined
      "
      @prev="stepInspectedRow(-1)"
      @next="stepInspectedRow(1)"
    >
      <UiMetadataList
        v-if="inspectedRow"
        label="空间明细"
        :items="[
          { id: 'id', label: '空间编号', value: inspectedRow.id },
          { id: 'owner', label: '负责人', value: inspectedRow.owner },
          { id: 'status', label: '当前状态', value: inspectedRow.status },
          { id: 'usage', label: '周期用量', value: inspectedRow.usage },
        ]"
      />
    </UiDrawer>
  </DemoCard>
  <div class="demo-grid supplementary">
    <DemoCard
      v-if="tab === 'all' || tab === 'table'"
      title="独立分页"
      names="UiPagination"
      :code="`<UiPagination v-model=&quot;page&quot; v-model:page-size=&quot;pageSize&quot; :total=&quot;126&quot; />`"
    >
      <UiPagination
        v-model="paging"
        v-model:page-size="pagingSize"
        :total="126"
      />
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'table'"
      title="轻量表格"
      names="UiTable · UiPanel"
      :code="`<UiTable caption=&quot;计量单位&quot;>\n  <template #head><tr><th>项目</th><th>单位</th></tr></template>\n  <tr><td>用量</td><td>次</td></tr>\n</UiTable>`"
    >
      <UiTable caption="示例计量单位">
        <template #head>
          <tr>
            <th scope="col">项目</th>
            <th scope="col">单位</th>
          </tr>
        </template>
        <tr>
          <td>空间容量</td>
          <td>GB</td>
        </tr>
        <tr>
          <td>请求用量</td>
          <td>次</td>
        </tr>
      </UiTable>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'focus'"
      class="settings-demo-card"
      title="主次聚焦卡组"
      names="UiFocusCards"
      :code="`<UiFocusCards :items=&quot;cards&quot; @select=&quot;onSelect&quot; />`"
    >
      <div class="form-stack">
        <UiFocusCards
          :items="[
            {
              id: 'design-system',
              eyebrow: 'PRIMARY · TOKENS',
              title: '视觉语言与语义色分离',
              summary: '一大两小主次构图，悬停聚焦虚化背景卡。',
              actionLabel: '选择主卡',
              primary: true,
            },
            {
              id: 'cross-framework',
              eyebrow: 'PARITY',
              title: `Vue ${catalogCounts.vue} + React ${catalogCounts.react}`,
              summary: '共享 CSS 分层与语义 Token。',
              actionLabel: '选择卡片',
            },
            {
              id: 'cross-platform',
              eyebrow: 'RUNTIME',
              title: 'Web / 桌面 / H5',
              summary: '内置安全区与双向滚动条。',
              actionLabel: '选择卡片',
            },
          ]"
          @select="focusedCard = $event"
        />
        <p class="demo-result" role="status">
          选中：<code>{{ focusedCard }}</code>
        </p>
      </div>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'focus'"
      class="settings-demo-card"
      title="能力对比表"
      names="UiFeatureCompareTable"
      :code="`<UiFeatureCompareTable :tier-names=&quot;['Core 层', '全量全端']&quot; :rows=&quot;rows&quot; />`"
    >
      <UiFeatureCompareTable
        :tier-names="['Core 轻量', 'AI 套件', '全端/桌面']"
        :rows="[
          {
            feature: '分层 CSS',
            tiers: { 'Core 轻量': true, 'AI 套件': true, '全端/桌面': true },
          },
          {
            feature: 'UiAppearancePicker',
            tiers: { 'Core 轻量': true, 'AI 套件': true, '全端/桌面': true },
          },
          {
            feature: 'AG-UI SSE 状态机',
            tiers: { 'Core 轻量': false, 'AI 套件': true, '全端/桌面': true },
          },
          {
            feature: '无边框拖拽与安全区',
            tiers: { 'Core 轻量': '部分', 'AI 套件': true, '全端/桌面': true },
          },
        ]"
      />
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'table'"
      title="二维码与弧形仪表"
      names="UiQrCode · UiArcGauge"
      :recommended-designs="['carbon', 'geist', 'nexus']"
      :code="`<UiQrCode :value=&quot;url&quot; :scanline=&quot;true&quot; />\n<UiArcGauge :value=&quot;pressure&quot; :min=&quot;-25&quot; :max=&quot;25&quot; :safe-range=&quot;[-10, 18]&quot; unit=&quot; Pa&quot; label=&quot;压差&quot; />`"
    >
      <div class="two-fields">
        <div class="form-stack">
          <UiQrCode :value="qrText" :size="148" :scanline="qrScanline" caption="ISO/IEC 18004" />
          <UiInput v-model="qrText" label="编码文本" />
          <UiSwitch v-model="qrScanline" label="扫光线" />
        </div>
        <div class="form-stack">
          <UiArcGauge
            :value="gaugePressure"
            :min="-25"
            :max="25"
            :safe-range="[-10, 18]"
            :warning-at="15"
            :danger-at="20"
            unit=" Pa"
            label="洁净区压差"
          />
          <label class="ui-field">
            采样值（{{ gaugePressure }} Pa）
            <input
              v-model.number="gaugePressure"
              type="range"
              min="-25"
              max="25"
              :aria-label="`调节采样值，当前 ${gaugePressure} Pa`"
              style="width: 100%; max-width: 100%"
            />
          </label>
        </div>
      </div>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'table'"
      class="settings-demo-card"
      title="双弧配额环图与重置日历"
      names="UiSplitArcChart · UiCalendarMonth"
      :recommended-designs="['obsidian', 'glass', 'ios', 'geist']"
      :code="`<UiSplitArcChart title=&quot;Codex&quot; :arcs=&quot;[{ label: '5h', value: 7, tone: 'auto', meta: '1h 29m' }, { label: '7d', value: 85, tone: 'auto', meta: '6d 20h' }]&quot; />\n<UiCalendarMonth variant=&quot;schedule&quot; :year=&quot;2026&quot; :month=&quot;12&quot; locale=&quot;en&quot; today=&quot;2026-12-26&quot; subtitle=&quot;7-day resets&quot; :marks=&quot;marks&quot; :legend=&quot;legend&quot; />`"
    >
      <div class="quota-calendar-stage">
        <div class="quota-ring-pair">
          <UiSplitArcChart
            title="Codex"
            :active="activeQuotaSeries === 'codex'"
            :arcs="[
              { id: 'c-5h', label: '5h', value: codex5h, tone: 'auto', meta: '1h 29m' },
              { id: 'c-7d', label: '7d', value: codex7d, tone: 'auto', meta: '6d 20h' },
            ]"
            @pointerenter="activeQuotaSeries = 'codex'"
            @pointerleave="activeQuotaSeries = null"
            @select="activeQuotaSeries = activeQuotaSeries === 'codex' ? null : 'codex'; quotaCalDate = '2027-01-02'"
          >
            <template #center>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 3a4.5 4.5 0 0 1 3.9 6.75M19.8 7.5a4.5 4.5 0 0 1-3.9 6.75M19.8 16.5a4.5 4.5 0 0 1-7.8 0M12 21a4.5 4.5 0 0 1-3.9-6.75M4.2 16.5a4.5 4.5 0 0 1 3.9-6.75M4.2 7.5a4.5 4.5 0 0 1 7.8 0" />
              </svg>
            </template>
          </UiSplitArcChart>

          <UiSplitArcChart
            title="Antigravity"
            :active="activeQuotaSeries === 'antigravity'"
            :arcs="[
              { id: 'a-5h', label: '5h', value: agy5h, tone: 'violet', meta: '1h 29m' },
              { id: 'a-7d', label: '7d', value: agy7d, tone: 'blue', meta: '20h 23m' },
            ]"
            @pointerenter="activeQuotaSeries = 'antigravity'"
            @pointerleave="activeQuotaSeries = null"
            @select="activeQuotaSeries = activeQuotaSeries === 'antigravity' ? null : 'antigravity'; quotaCalDate = '2026-12-27'"
          >
            <template #center>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 4.2c1.6 0 2.9 1.6 4.7 6.5l2.5 7.4a1.1 1.1 0 0 1-1.7 1.2c-2.2-1.5-3.8-2.4-5.5-2.4s-3.3.9-5.5 2.4a1.1 1.1 0 0 1-1.7-1.2l2.5-7.4C9.1 5.8 10.4 4.2 12 4.2Zm0 4.4c-.6 0-1.3 1.4-2.4 4.6 1.5-.6 3.3-.6 4.8 0-1.1-3.2-1.8-4.6-2.4-4.6Z" />
              </svg>
            </template>
          </UiSplitArcChart>
        </div>

        <UiCalendarMonth
          v-model:selected="quotaCalDate"
          v-model:active-series="activeQuotaSeries"
          variant="schedule"
          locale="en"
          :year="2026"
          :month="12"
          today="2026-12-26"
          subtitle="7-day resets"
          :show-navigation="false"
          :marks="quotaCalMarks"
          :legend="quotaCalLegend"
          label="7-day resets calendar"
        />

        <div class="quota-demo-controls">
          <div class="quota-demo-controls-head">
            <span class="small muted">模拟 Codex 5h 余量（{{ codex5h }}%）</span>
            <span class="small muted ui-tabular-nums">联动日期：{{ quotaCalDate }}</span>
          </div>
          <input
            v-model.number="codex5h"
            type="range"
            min="0"
            max="100"
            aria-label="模拟 Codex 5h 余量百分比"
            style="width: 100%; max-width: 100%"
          />
        </div>
      </div>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'table'"
      class="settings-demo-card"
      title="转化漏斗、节点圆点与排行条"
      names="UiFunnelChart · UiStepper · UiMetricBarChart"
      :recommended-designs="['geist', 'bento', 'nexus', 'obsidian']"
      :code="`<UiFunnelChart title=&quot;转化漏斗&quot; :stages=&quot;stages&quot; color-mode=&quot;monochrome&quot; />\n<UiStepper variant=&quot;dots&quot; :steps=&quot;milestones&quot; />\n<UiMetricBarChart :items=&quot;channels&quot; sort=&quot;desc&quot; color-mode=&quot;monochrome&quot; />`"
    >
      <div style="display: grid; gap: var(--ui-space-4)">
        <div class="ui-actions" style="justify-content: space-between; align-items: center">
          <UiTabs
            v-model="funnelMode"
            variant="segment"
            label="图表配色阶梯"
            :items="[
              { value: 'monochrome', label: '单主色阶梯' },
              { value: 'semantic', label: '语义色' },
            ]"
          />
          <span class="small muted ui-tabular-nums">当前聚焦：{{ selectedFunnelStage }}</span>
        </div>
        <UiFunnelChart
          title="转化漏斗"
          subtitle="直接标注转化率"
          :stages="funnelStages"
          :color-mode="funnelMode"
          @select-stage="selectedFunnelStage = `${$event.stage.label} (${$event.stage.formattedValue})`"
        />
        <UiStepper variant="dots" :steps="milestoneSteps" label="项目节点进度" />
        <UiMetricBarChart
          :items="rankedChannels"
          sort="desc"
          :color-mode="funnelMode"
          aria-label="渠道排行"
        />
      </div>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'table'"
      class="settings-demo-card"
      title="工作台自定义、就地放大与点阵数字"
      names="UiWorkspaceCustomizer · UiExpandableCard · UiDotMatrixNumber"
      :recommended-designs="['bento', 'ios', 'glass', 'obsidian']"
      :code="`<UiWorkspaceCustomizer :sections=&quot;sections&quot; v-model:visible-ids=&quot;visible&quot; v-model:order=&quot;order&quot; v-model:density=&quot;density&quot; />\n<UiExpandableCard title=&quot;核心遥测&quot;><UiDotMatrixNumber value=&quot;27°&quot; label=&quot;机房温度&quot; /></UiExpandableCard>`"
    >
      <div style="display: grid; gap: var(--ui-space-3)">
        <div class="ui-actions" style="justify-content: space-between; align-items: center">
          <span class="small muted">当前密度：{{ wsDensity === "compact" ? "紧凑布局" : "舒展布局" }}</span>
          <UiWorkspaceCustomizer
            v-model:visible-ids="wsVisible"
            v-model:order="wsOrder"
            v-model:density="wsDensity"
            :sections="wsSections"
          />
        </div>
        <div
          :data-ui-density="wsDensity"
          style="display: grid; gap: var(--ui-space-3); grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))"
        >
          <template v-for="secId in orderedWsVisible" :key="secId">
            <UiExpandableCard
              v-if="secId === 'telemetry'"
              title="核心遥测读数"
              subtitle="点击就地展开查看明细"
            >
              <div style="display: flex; flex-wrap: wrap; gap: var(--ui-space-5); align-items: flex-end">
                <UiDotMatrixNumber value="60" label="吞吐指数" unit="%" tone="accent" />
                <UiDotMatrixNumber value="27°" label="节点温控" tone="success" />
              </div>
              <template #detail>
                <UiMetadataList
                  label="遥测明细"
                  :items="[
                    { id: 'm1', label: '采样频率', value: '500ms' },
                    { id: 'm2', label: '稳定状态', value: 'Optimal · 0 丢包' },
                    { id: 'm3', label: '布局密度', value: wsDensity === 'compact' ? '紧凑' : '舒展' },
                  ]"
                />
              </template>
            </UiExpandableCard>
            <UiExpandableCard
              v-else-if="secId === 'funnel'"
              title="即时转化概览"
              subtitle="免跳页展开全阶段数据"
            >
              <UiFunnelChart :stages="funnelStages.slice(0, 3)" :interactive="false" />
              <template #detail>
                <UiFunnelChart title="完整五阶转化漏斗" :stages="funnelStages" />
              </template>
            </UiExpandableCard>
            <UiExpandableCard
              v-else-if="secId === 'milestones'"
              title="版本交付进度"
              subtitle="5 节点里程碑"
              mode="inline"
            >
              <UiStepper variant="dots" :steps="milestoneSteps" />
              <template #detail>
                <span class="small muted">需求/设计/开发已全部验收，当前测试完成 31/47 项，恢复默认布局不会丢失任务进度。</span>
              </template>
            </UiExpandableCard>
          </template>
        </div>
      </div>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'table'"
      class="settings-demo-card"
      title="趋势面积图"
      names="UiSparkAreaChart"
      :recommended-designs="['nexus', 'carbon', 'atelier']"
      :code="`<UiSparkAreaChart title=&quot;网关吞吐&quot; :data=&quot;points&quot; :labels=&quot;labels&quot; unit=&quot; req/s&quot; />`"
    >
      <UiSparkAreaChart
        title="集群吞吐趋势"
        :data="sparkSeries"
        :labels="['09:00', '09:10', '09:20', '09:30', '09:40', '09:50', '10:00', '10:10', '10:20']"
        unit=" req/s"
        tone="accent"
      />
    </DemoCard>
  </div>
</template>

<style scoped>
.quota-calendar-stage {
  display: grid;
  gap: var(--ui-space-3);
  max-width: 540px;
  width: 100%;
  margin-inline: auto;
}
.quota-ring-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--ui-space-3);
}
.quota-demo-controls {
  display: grid;
  gap: var(--ui-space-15);
  padding-top: var(--ui-space-1);
}
.quota-demo-controls-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ui-space-2);
}
@media (max-width: 440px) {
  .quota-ring-pair {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
