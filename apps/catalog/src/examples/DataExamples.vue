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
  useToast,
} from "@ai-design-system/ui";
import DemoCard from "../DemoCard.vue";
import { catalogCounts } from "../catalog-meta";
import { demoSelectedRows } from "./demo-state";
const tab = defineModel<"all" | "table" | "focus">("tab", { default: "all" });

const toast = useToast();
const paging = ref(1);
const pagingSize = ref(10);
const tableState = ref("ready");
const tableQuery = ref("");
const focusedCard = ref("design-system");
const qrText = ref("https://ohlao.dev/design-assets/v1.19");
const qrScanline = ref(true);
const gaugePressure = ref(12);
const sparkSeries = ref([42, 48, 45, 58, 63, 74, 69, 86, 92]);

const rows = Array.from({ length: 26 }, (_, i) => ({
  id: "WS-" + String(i + 1).padStart(3, "0"),
  name:
    ["产品设计", "研发工作台", "运营后台", "客户支持", "资源中心"][i % 5] +
    " " +
    (i + 1),
  owner: ["OHLAO", "陈默", "周禾"][i % 3],
  status: i % 4 === 0 ? "待处理" : "使用中",
  usage: i === 5 ? null : Math.round((i + 1) * 124.35),
}));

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
        { value: 'all', label: '全部 (9)' },
        { value: 'table', label: '数据表格与分页' },
        { value: 'focus', label: '聚焦卡片与对比' },
      ]"
    />
  </div>
  <DemoCard
    v-if="tab === 'all' || tab === 'table'"
    title="信息摘要"
    names="UiMetadataList"
    code='<UiMetadataList label="任务信息" :items="facts"><template #status><UiBadge tone="success">已完成</UiBadge></template></UiMetadataList>'
  >
    <UiMetadataList
      label="任务信息"
      :items="[
        {
          id: 'name',
          label: '任务',
          value: '跨团队的设计组件与多语言界面可用性检查',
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
    title="一张可工作的表格"
    names="UiDataTable · UiTable · UiPagination"
    :code="`<UiDataTable :rows=&quot;rows&quot; :columns=&quot;columns&quot; row-key=&quot;id&quot;\n  caption=&quot;空间列表&quot; selectable v-model:selected=&quot;selected&quot;\n  :loading=&quot;loading&quot; :error=&quot;error&quot; @retry=&quot;loadRows&quot;>\n  <template #cell-status=&quot;{value}&quot;><UiBadge>{{ value }}</UiBadge></template>\n</UiDataTable>`"
  >
    <UiDataTable
      v-model:selected="demoSelectedRows"
      v-model:query="tableQuery"
      :rows="tableState === 'empty' ? [] : rows"
      :columns="columns"
      row-key="id"
      caption="演示空间列表"
      selectable
      :loading="tableState === 'refreshing'"
      :error="
        tableState === 'error'
          ? '失败状态演示。已有记录和选择保持可见。'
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
        <UiButton
          size="sm"
          variant="ghost"
          @click="
            toast.notify({
              title: String(row.name),
              description: '记录 ID：' + String(row.id),
            })
          "
        >
          查看
        </UiButton>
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
      </template>
    </UiDataTable>
  </DemoCard>
  <div class="demo-grid supplementary">
    <DemoCard
      v-if="tab === 'all' || tab === 'table'"
      title="分页可以独立使用"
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
      title="只需要表面时"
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
      title="v1.6.0 主次聚焦虚化卡片（移动端主卡置顶）"
      names="UiFocusCards"
      :code="`<UiFocusCards :items=&quot;cards&quot; @select=&quot;onSelect&quot; />`"
    >
      <div class="form-stack">
        <UiFocusCards
          :items="[
            {
              id: 'design-system',
              eyebrow: 'PRIMARY · DESIGN TOKENS',
              title: '6 套核心视觉语言与语义色分离',
              summary: '桌面端呈一大两小非对称主次构图，悬停或聚焦一卡时其余卡片柔和虚化；移动端自动单列并将主卡置顶。',
              actionLabel: '查看选中状态',
              primary: true,
            },
            {
              id: 'cross-framework',
              eyebrow: 'PARITY',
              title: `Vue ${catalogCounts.vue} + React ${catalogCounts.react} 齐平`,
              summary: '共享同一套 CSS 分层、WebGL2 光学渲染器与语义 Token。',
              actionLabel: '选择此卡片',
            },
            {
              id: 'cross-platform',
              eyebrow: 'RUNTIME',
              title: 'Web / 桌面壳 / 移动 H5',
              summary: '内置安全区、双向滚动条与无边框拖拽。',
              actionLabel: '选择此卡片',
            },
          ]"
          @select="focusedCard = $event"
        />
        <p class="demo-result" role="status">
          当前选中的聚焦卡片：<code>{{ focusedCard }}</code>
        </p>
      </div>
    </DemoCard>
    <DemoCard
      v-if="tab === 'all' || tab === 'focus'"
      class="settings-demo-card"
      title="方案能力对比表（横向渐隐滑条）"
      names="UiFeatureCompareTable"
      :code="`<UiFeatureCompareTable :tier-names=&quot;['Core 层', '全量全端']&quot; :rows=&quot;rows&quot; />`"
    >
      <UiFeatureCompareTable
        :tier-names="['Core 轻量', 'AI 套件', '全端/桌面']"
        :rows="[
          {
            feature: '零 Tailwind 分层 CSS',
            tiers: { 'Core 轻量': true, 'AI 套件': true, '全端/桌面': true },
          },
          {
            feature: 'UiAppearancePicker 卡片',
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
      title="离线真二维码与弧形压力仪表"
      names="UiQrCode · UiArcGauge"
      :recommended-designs="['carbon', 'geist', 'nexus']"
      :code="`<UiQrCode :value=&quot;url&quot; :scanline=&quot;true&quot; caption=&quot;内网离线直连码&quot; />\n<UiArcGauge :value=&quot;pressure&quot; :min=&quot;-25&quot; :max=&quot;25&quot; :safe-range=&quot;[-10, 18]&quot; unit=&quot; Pa&quot; label=&quot;手术室压差&quot; />`"
    >
      <div class="two-fields">
        <div class="form-stack">
          <UiQrCode :value="qrText" :size="148" :scanline="qrScanline" caption="零依赖 ISO/IEC 18004 矢量码" />
          <UiInput v-model="qrText" label="编码文本" />
          <UiSwitch v-model="qrScanline" label="启用收银台扫光线" />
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
            调节采样值（{{ gaugePressure }} Pa）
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
      title="流光趋势面积图（键盘十字准星）"
      names="UiSparkAreaChart"
      :recommended-designs="['nexus', 'carbon', 'atelier']"
      :code="`<UiSparkAreaChart title=&quot;网关每分钟吞吐&quot; :data=&quot;points&quot; :labels=&quot;labels&quot; unit=&quot; req/s&quot; />`"
    >
      <div class="form-stack">
        <UiSparkAreaChart
          title="边缘集群实时请求趋势"
          :data="sparkSeries"
          :labels="['09:00', '09:10', '09:20', '09:30', '09:40', '09:50', '10:00', '10:10', '10:20']"
          unit=" req/s"
          tone="accent"
        />
        <p class="muted small">悬停采样节点或聚焦后按左右方向键精确读取瞬时数值。</p>
      </div>
    </DemoCard>
  </div>
</template>
