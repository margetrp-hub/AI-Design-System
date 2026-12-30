<script setup lang="ts">
import { ref } from "vue";
import {
  UiMetadataList,
  UiBadge,
  UiDataTable,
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
  UiCalendarMonth,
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
  { key: "name", label: "空间名称", sortable: true },
  { key: "owner", label: "负责人", sortable: true },
  { key: "status", label: "状态", sortable: true },
  { key: "usage", label: "用量", sortable: true, numeric: true },
  { key: "id", label: "操作" },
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
    names="UiDataTable · UiTable · UiPagination"
    :code="`<UiDataTable :rows=&quot;rows&quot; :columns=&quot;columns&quot; row-key=&quot;id&quot;\n  caption=&quot;空间列表&quot; selectable v-model:selected=&quot;selected&quot;\n  :loading=&quot;loading&quot; :error=&quot;error&quot; @retry=&quot;loadRows&quot;>\n  <template #cell-status=&quot;{value}&quot;><UiBadge>{{ value }}</UiBadge></template>\n</UiDataTable>`"
  >
    <UiDataTable
      v-model:selected="demoSelectedRows"
      v-model:query="tableQuery"
      :rows="tableState === 'empty' ? [] : activeRows"
      :columns="columns"
      row-key="id"
      caption="演示空间列表"
      selectable
      :loading="tableState === 'refreshing'"
      :error="
        tableState === 'error'
          ? '加载失败，已有记录与勾选保留。'
          : undefined
      "
      @retry="tableState = 'ready'"
    >
      <template #toolbar>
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
      <template #cell-status="{ value }">
        <UiBadge :tone="value === '使用中' ? 'success' : 'warning'">
          {{ value }}
        </UiBadge>
      </template>
      <template #cell-id="{ row }">
        <div class="ui-actions" style="gap: 4px">
          <UiButton
            size="sm"
            variant="ghost"
            @click="
              toast.notify({
                title: String(row.name),
                description: String(row.id),
              })
            "
          >
            查看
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
