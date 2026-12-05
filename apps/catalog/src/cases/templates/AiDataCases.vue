<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import {
  UiThinkingBlock,
  UiApprovalCard,
  UiCitationList,
  UiTextarea,
  UiGyroResonator,
  UiTelemetryTile,
  UiUptimeCard,
  UiDataTable,
  UiButton,
  UiBadge,
  type ApprovalDetail,
  type CitationItem,
  type UptimeSlice,
  type DataColumn,
  type RowId,
  type SortState,
} from "@ai-design-system/ui";

const props = withDefaults(
  defineProps<{
    caseId: "claude" | "ibm";
    preview?: boolean;
  }>(),
  { preview: false },
);

const emit = defineEmits<{ action: [name: string] }>();

/* --- Claude · 纸语 · Agent 思考伙伴 --- */
const draft = ref("");
const activeTopic = ref("梳理 Q4 企业版续费率回落的归因假设与验证顺序");
const agentState = ref<"idle" | "thinking" | "done">("done");
const approvalStatus = ref<"pending" | "approved" | "rejected">("pending");
let thinkTimer: ReturnType<typeof setTimeout> | undefined;

const presetPrompts = [
  "梳理 Q4 企业版续费率回落的归因假设与验证顺序",
  "比对新版跨境数据留存条款与现有日志归档策略的差异",
  "整理本周架构评审纪要并提炼三项待负责人拍板的风险",
] as const;

const thinkingSteps = computed(() => [
  `界定问题边界：围绕「${activeTopic.value}」区分可观测指标波动与季节性账期错位。`,
  "交叉核对账单分群样本：剔除年付改月付导致的名义金额折算干扰，定位 11–50 席位区间的活跃度拐点。",
  "检查外部动作权限：生成周报修订草稿属于写入团队共享目录操作，需先发起人工审批确认。",
  "汇总可溯源结论：关联 3 份内部实测报告页码，确保每条建议均可回到原始数据表复核。",
]);

const approvalDetails: ApprovalDetail[] = [
  { label: "目标路径", value: "/workspace/reviews/2026-q4-retention-brief.md" },
  { label: "变更范围", value: "新建只读审阅草稿（不修改正式主干与客户账单库）" },
  { label: "回滚方式", value: "会话内随时丢弃草稿快照" },
];

const citations: CitationItem[] = [
  {
    id: "cit-1",
    title: "2026 Q4 席位活跃度与续费队列分群底稿",
    source: "cohort-analysis-2026q4.csv · 第 14–29 行",
    excerpt: "首月未配置自动化 Webhook 的团队，在第 90 天续费窗口的流失概率高出均值 2.34 倍。",
  },
  {
    id: "cit-2",
    title: "企业客户入驻首周关键动作漏斗复盘",
    source: "onboarding-audit-nov.md · §3.2",
    excerpt: "将沙盒密钥生成步骤前置到控制台首页后，首周接口首调完成率由 41.8% 升至 67.5%。",
  },
  {
    id: "cit-3",
    title: "客户成功工单高频阻塞原因月度归档",
    source: "support-taxonomy-11.json · Top 3",
    excerpt: "38.2% 的接入咨询集中在多主体分账测试卡状态模拟与对账字段映射。",
  },
];

function applyPromptSuggestion(prompt: string) {
  draft.value = prompt;
  emit("action", "已填入建议研究议题，可继续编辑或直接提交推演。");
}

function submitDiscussion() {
  const value = draft.value.trim();
  if (!value) return;
  clearTimeout(thinkTimer);
  activeTopic.value = value;
  agentState.value = "thinking";
  approvalStatus.value = "pending";
  thinkTimer = setTimeout(() => {
    agentState.value = "done";
    emit("action", "已完成四步推理链更新，输入草稿仍保留在编辑框供继续追问。");
  }, 600);
}

function stopDiscussion() {
  clearTimeout(thinkTimer);
  agentState.value = "done";
  emit("action", "已中止本次推演模拟，当前输入草稿完整保留。");
}

function onApproveWrite() {
  approvalStatus.value = "approved";
  emit("action", "已批准在本地模拟生成审阅草稿，未执行外部文件写入。");
}

function onRejectWrite() {
  approvalStatus.value = "rejected";
  emit("action", "已拒绝写入请求，结论仅保留在当前对话视图。");
}

/* --- IBM / Carbon · 格构 · 算力与数据总控 --- */
interface ClusterNodeRow extends Record<string, unknown> {
  id: string;
  cluster: string;
  region: string;
  accelerator: string;
  vramUtil: number;
  qps: number;
  status: "运行正常" | "高水位预警" | "热备待命";
}

const dispatchPolicy = ref<"balanced" | "latency" | "batch">("balanced");
const nodeQuery = ref("");
const nodeSort = ref<SortState>({ key: "vramUtil", direction: "desc" });
const selectedNodes = ref<RowId[]>([]);

const policyProfiles = {
  balanced: { vram: "78.4", throughput: "642.8", p99: 148, label: "均衡吞吐调度" },
  latency: { vram: "69.2", throughput: "588.5", p99: 112, label: "首字低延迟优先" },
  batch: { vram: "91.6", throughput: "784.2", p99: 226, label: "夜间离线批处理" },
} as const;

const currentProfile = computed(() => policyProfiles[dispatchPolicy.value]);

const shanghaiSlices: UptimeSlice[] = [
  { date: "11-21", status: "up", note: "全天 0 告警 · 峰值 QPS 4,820" },
  { date: "11-22", status: "up", note: "全天 0 告警 · 例行滚动热更新" },
  { date: "11-23", status: "up", note: "全天 0 告警" },
  { date: "11-24", status: "up", note: "全天 0 告警" },
  { date: "11-25", status: "up", note: "全天 0 告警" },
  { date: "11-26", status: "up", note: "NVLink 拓扑自检通过" },
  { date: "11-27", status: "up", note: "全天 0 告警" },
  { date: "11-28", status: "up", note: "全天 0 告警" },
  { date: "11-29", status: "up", note: "全天 0 告警" },
  { date: "11-30", status: "up", note: "全天 0 告警" },
  { date: "12-01", status: "up", note: "月度账期快照归档完成" },
  { date: "12-02", status: "up", note: "全天 0 告警 · P99 139 ms" },
];

const tokyoSlices: UptimeSlice[] = [
  { date: "11-21", status: "up", note: "KV 缓存命中率 93.4%" },
  { date: "11-22", status: "up", note: "全天稳定" },
  { date: "11-23", status: "up", note: "全天稳定" },
  { date: "11-24", status: "up", note: "全天稳定" },
  { date: "11-25", status: "degraded", note: "跨可用区 KV 副本重平衡耗时 11 分钟，自动切流上海热备" },
  { date: "11-26", status: "up", note: "重平衡策略调优后恢复稳定" },
  { date: "11-27", status: "up", note: "全天稳定" },
  { date: "11-28", status: "up", note: "全天稳定" },
  { date: "11-29", status: "up", note: "全天稳定" },
  { date: "11-30", status: "up", note: "全天稳定" },
  { date: "12-01", status: "up", note: "全天稳定" },
  { date: "12-02", status: "up", note: "当前命中率 94.8%" },
];

const clusterNodes: ClusterNodeRow[] = [
  {
    id: "atlas-sh-h200-01",
    cluster: "atlas-sh-h200-01",
    region: "CN-上海-B",
    accelerator: "8 × H200 141GB",
    vramUtil: 82.6,
    qps: 1840,
    status: "运行正常",
  },
  {
    id: "atlas-tyo-h200-04",
    cluster: "atlas-tyo-h200-04",
    region: "JP-东京-A",
    accelerator: "8 × H200 141GB",
    vramUtil: 88.9,
    qps: 2130,
    status: "高水位预警",
  },
  {
    id: "atlas-sg-l40s-02",
    cluster: "atlas-sg-l40s-02",
    region: "SG-新加坡-C",
    accelerator: "8 × L40S 48GB",
    vramUtil: 61.4,
    qps: 960,
    status: "运行正常",
  },
  {
    id: "atlas-sh-nvme-09",
    cluster: "atlas-sh-nvme-09",
    region: "CN-上海-A",
    accelerator: "分布式向量存储池",
    vramUtil: 34.2,
    qps: 3420,
    status: "热备待命",
  },
];

const nodeColumns: DataColumn<ClusterNodeRow>[] = [
  { key: "cluster", label: "节点实例 ID", sortable: true },
  { key: "region", label: "可用区", sortable: true },
  { key: "accelerator", label: "算力与存储规格" },
  {
    key: "vramUtil",
    label: "显存/缓存水位",
    sortable: true,
    numeric: true,
    format: (val) => `${Number(val).toFixed(1)}%`,
  },
  {
    key: "qps",
    label: "实时吞吐 (req/s)",
    sortable: true,
    numeric: true,
    format: (val) => Number(val).toLocaleString("zh-CN"),
  },
  { key: "status", label: "运行状态", sortable: true },
];

function switchPolicy(next: "balanced" | "latency" | "batch") {
  dispatchPolicy.value = next;
  emit("action", `集群调度策略已切换至：${policyProfiles[next].label}`);
}

onBeforeUnmount(() => clearTimeout(thinkTimer));
</script>

<template>
  <article v-if="caseId === 'claude'" class="case-claude-root">
    <header class="case-claude-header">
      <div class="case-brand-cluster">
        <strong>✳ 纸语 · Editorial Agent</strong>
        <span>可审计研究综述与受控工具协作工作区</span>
      </div>
      <UiBadge tone="neutral">本地沙盒会话</UiBadge>
    </header>

    <section class="case-claude-reader">
      <div class="case-claude-intro">
        <span class="case-kicker">THOUGHTFUL AGENT WORKSPACE</span>
        <h2>先把问题拆解清楚，再决定哪一步授权执行。</h2>
        <p>
          推理假设、外部文件写入请求与原始数据摘录分层展开；切换预览视口或查阅接入说明时，下方编辑框中的长文草稿始终保持不变。
        </p>
      </div>

      <div class="case-claude-suggestions" role="group" aria-label="快捷研究议题">
        <button
          v-for="prompt in presetPrompts"
          :key="prompt"
          type="button"
          class="case-claude-chip"
          @click="applyPromptSuggestion(prompt)"
        >
          {{ prompt }}
        </button>
      </div>

      <form class="case-claude-composer" @submit.prevent="submitDiscussion">
        <UiTextarea
          v-model="draft"
          label="想和助手讨论什么"
          placeholder="输入你想推演的业务归因、文稿审校要求或架构权衡议题…"
        />
        <div class="case-line">
          <small>支持多轮修订草稿 · 不向外部模型发送请求</small>
          <div class="case-inline-actions">
            <UiButton
              v-if="agentState === 'thinking'"
              type="button"
              size="sm"
              variant="secondary"
              @click="stopDiscussion"
            >
              停止推演
            </UiButton>
            <UiButton
              v-else
              type="submit"
              size="sm"
              variant="primary"
              :disabled="!draft.trim()"
            >
              更新推演 ↑
            </UiButton>
          </div>
        </div>
      </form>

      <div class="case-claude-thread">
        <UiThinkingBlock
          :title="`推理链：${activeTopic}`"
          :status="agentState === 'thinking' ? 'thinking' : 'done'"
          :duration-label="agentState === 'thinking' ? '正在核对分群样本…' : '耗时 2.8s · 4 步校验'"
          :steps="thinkingSteps"
          default-open
        />

        <UiApprovalCard
          v-if="!preview"
          title="在共享评阅目录生成季度归因修订草稿"
          description="Agent 请求将归因摘要写入只读评阅草稿文件，以便团队成员逐段批注，不会修改线上配置。"
          risk="medium"
          :status="approvalStatus"
          :details="approvalDetails"
          approve-label="批准生成草稿"
          reject-label="仅保留在当前会话"
          @approve="onApproveWrite"
          @reject="onRejectWrite"
        />

        <div v-if="!preview" class="case-claude-citations">
          <span class="case-kicker">VERIFIED SOURCES · 溯源摘录</span>
          <UiCitationList
            label="推演引用的内部报告与数据底稿"
            variant="cards"
            :items="citations"
          />
        </div>
      </div>
    </section>
  </article>

  <article v-else class="case-ibm-root">
    <header class="case-ibm-header">
      <div class="case-brand-cluster">
        <strong>ATLAS // CARBON</strong>
        <span>多区域推理算力与分布式数据平面总控</span>
      </div>
      <div class="case-inline-actions">
        <span class="case-mono-readout">CN-SH · JP-TYO · SG-01</span>
        <UiBadge tone="info">{{ currentProfile.label }}</UiBadge>
      </div>
    </header>

    <section class="case-ibm-main">
      <div class="case-ibm-top-grid">
        <div class="case-ibm-overview">
          <span class="case-kicker">INFRASTRUCTURE & COMPUTE FABRIC</span>
          <h2>算力水位、可用性与节点拓扑同屏统管。</h2>
          <div class="case-ibm-policy-bar" role="group" aria-label="集群调度策略">
            <UiButton
              size="sm"
              :variant="dispatchPolicy === 'balanced' ? 'primary' : 'secondary'"
              :aria-pressed="dispatchPolicy === 'balanced'"
              @click="switchPolicy('balanced')"
            >
              均衡吞吐
            </UiButton>
            <UiButton
              size="sm"
              :variant="dispatchPolicy === 'latency' ? 'primary' : 'secondary'"
              :aria-pressed="dispatchPolicy === 'latency'"
              @click="switchPolicy('latency')"
            >
              低延迟优先
            </UiButton>
            <UiButton
              size="sm"
              :variant="dispatchPolicy === 'batch' ? 'primary' : 'secondary'"
              :aria-pressed="dispatchPolicy === 'batch'"
              @click="switchPolicy('batch')"
            >
              离线批处理
            </UiButton>
          </div>

          <div class="case-ibm-telemetry-grid">
            <UiTelemetryTile
              label="H200 显存池平均占用"
              :value="currentProfile.vram"
              unit="%"
              :severity="Number(currentProfile.vram) > 85 ? 'warning' : 'normal'"
              range-hint="< 85.0%"
              updated-at="实时采样"
            />
            <UiTelemetryTile
              label="跨机柜 NVLink 聚合带宽"
              :value="currentProfile.throughput"
              unit="GB/s"
              severity="normal"
              range-hint=">= 500 GB/s"
              updated-at="RDMA 正常"
            />
            <UiTelemetryTile
              label="全局首字推理延迟 P99"
              :value="currentProfile.p99"
              unit="ms"
              :severity="currentProfile.p99 > 180 ? 'warning' : 'normal'"
              range-hint="<= 180 ms"
              updated-at="滑动 5m"
            />
            <UiTelemetryTile
              label="冷板液冷回路出水温度"
              value="31.6"
              unit="°C"
              severity="normal"
              range-hint="24 – 38 °C"
              updated-at="回路 A/B"
            />
          </div>
        </div>

        <aside class="case-ibm-gyro-panel" aria-label="集群相位谐振监测">
          <div class="case-line">
            <span class="case-kicker">PHASE RESONATOR</span>
            <span class="case-mono-readout">SYNC 99.94%</span>
          </div>
          <UiGyroResonator
            :paused="preview"
            label="多区域推理流量相位谐振仪"
          />
          <small>监测三地推理网关时钟漂移与负载均衡收敛度</small>
        </aside>
      </div>

      <div v-if="!preview" class="case-ibm-uptime-grid">
        <UiUptimeCard
          service="atlas-infer-shanghai（主力推理池）"
          uptime-percent="99.98"
          status="up"
          :slices="shanghaiSlices"
        />
        <UiUptimeCard
          service="atlas-kv-cache-tokyo（分布式键值池）"
          uptime-percent="99.42"
          status="degraded"
          :slices="tokyoSlices"
        />
      </div>

      <div v-if="!preview" class="case-ibm-table-panel">
        <UiDataTable
          v-model:query="nodeQuery"
          v-model:sort="nodeSort"
          v-model:selected="selectedNodes"
          :rows="clusterNodes"
          :columns="nodeColumns"
          row-key="id"
          caption="多区域算力与存储节点清单"
          searchable
          selectable
        >
          <template #cell-status="{ value }">
            <UiBadge
              :tone="
                value === '高水位预警'
                  ? 'warning'
                  : value === '运行正常'
                    ? 'success'
                    : 'neutral'
              "
            >
              {{ value }}
            </UiBadge>
          </template>
        </UiDataTable>
      </div>
    </section>
  </article>
</template>
