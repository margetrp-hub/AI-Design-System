<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import {
  UiOpticalCommandBar,
  UiLiquidMorphButton,
  UiPipelineStageBar,
  UiLogStreamPanel,
  UiCurlPreview,
  UiKanbanBoard,
  UiTabs,
  UiMorphPopover,
  UiShortcutKey,
  UiTextarea,
  UiInput,
  UiButton,
  UiBadge,
  UiSparkAreaChart,
  UiArcGauge,
  UiHeartbeatMatrix,
  UiDynamicIsland,
  UiPaymentSeal,
  UiUptimeCard,
  UiAnimatedChecklist,
  UiActionFeedbackButton,
  UiNotificationBell,
  type ChecklistItem,
  type ActionFeedbackState,
  type PaymentSealStatus,
  type PipelineStage,
  type LogStreamLine,
  type CodeSnippetTab,
  type KanbanColumn,
  type KanbanCard,
  type UiTab,
} from "@ai-design-system/ui";
import type { MorphButtonPhase, OpticalCommandItem } from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    caseId: "vercel" | "linear" | "nexus-command" | "material-flow";
    preview?: boolean;
  }>(),
  { preview: false },
);

const emit = defineEmits<{ action: [name: string] }>();

/* --- Vercel · 墨界 · 部署与网关中枢 --- */
const buildState = ref<"idle" | "pending" | "success" | "error">("idle");
let buildTimer: ReturnType<typeof setTimeout> | undefined;

const edgeCommands: OpticalCommandItem[] = [
  { cmd: "edge deploy --prod --region hkg1,nrt1", kbd: "⌘D" },
  { cmd: "db branch diff main..preview-402", kbd: "⌘B" },
  { cmd: "gateway logs --tail --filter 5xx", kbd: "⌘L" },
];

const morphPhase = computed<MorphButtonPhase>(() => {
  if (buildState.value === "pending") return "syncing";
  if (buildState.value === "success") return "complete";
  return "deploy";
});

const pipelineStages = computed<PipelineStage[]>(() => {
  if (buildState.value === "pending") {
    return [
      { id: "checkout", name: "01 / 源码与子模块检出", status: "success", duration: "2.4s" },
      { id: "schema", name: "02 / Postgres 只读分支校验", status: "running", duration: "执行中" },
      { id: "bundle", name: "03 / 边缘 Worker 编译打包", status: "pending", duration: "待定" },
      { id: "propagate", name: "04 / 全球 18 节点路由生效", status: "pending", duration: "待定" },
    ];
  }
  if (buildState.value === "error") {
    return [
      { id: "checkout", name: "01 / 源码与子模块检出", status: "success", duration: "2.4s" },
      { id: "schema", name: "02 / Postgres 只读分支校验", status: "success", duration: "1.9s" },
      { id: "bundle", name: "03 / 边缘 Worker 编译打包", status: "failed", duration: "6.1s" },
      { id: "propagate", name: "04 / 全球 18 节点路由生效", status: "pending", duration: "已中止" },
    ];
  }
  return [
    { id: "checkout", name: "01 / 源码与子模块检出", status: "success", duration: "2.4s" },
    { id: "schema", name: "02 / Postgres 只读分支校验", status: "success", duration: "1.8s" },
    { id: "bundle", name: "03 / 边缘 Worker 编译打包", status: "success", duration: "8.7s" },
    { id: "propagate", name: "04 / 全球 18 节点路由生效", status: "success", duration: "0.6s" },
  ];
});

const logLines = computed<LogStreamLine[]>(() => {
  const base: LogStreamLine[] = [
    { id: "l1", time: "14:20:02", level: "info", message: "克隆提交 a8f2c61（feat: tighten edge cache key & pooler）" },
    { id: "l2", time: "14:20:04", level: "info", message: "连接池网关 pg-pool-ap-east 只读副本延迟 3.2 ms，Schema 哈希一致" },
  ];
  if (buildState.value === "pending") {
    base.push({
      id: "l3",
      time: "14:20:06",
      level: "warn",
      message: "正在编译 14 个边缘路由模块并生成 SourceMap 摘要…",
    });
  } else if (buildState.value === "error") {
    base.push(
      {
        id: "l3",
        time: "14:20:08",
        level: "error",
        message: "edge/session-guard.ts:42 缺少 EDGE_SIGNING_PUBLIC_KEY 构建环境变量",
      },
      {
        id: "l4",
        time: "14:20:08",
        level: "warn",
        message: "生产流量仍停留在上一个稳定快照 d491b0c，补齐变量后可点击重试构建。",
      },
    );
  } else {
    base.push(
      {
        id: "l3",
        time: "14:20:11",
        level: "info",
        message: "边缘包体积 94.6 kB（gzip 31.2 kB），已分发至 HKG1 / NRT1 / SIN1",
      },
      {
        id: "l4",
        time: "14:20:12",
        level: "info",
        message: "健康探针 200 OK · 首字节响应 18.4 ms",
      },
    );
  }
  return base;
});

const gatewaySnippets: CodeSnippetTab[] = [
  {
    id: "curl",
    label: "Edge cURL",
    code: `curl -sS https://edge.studio.internal/v1/deployments?limit=3 \\
  -H "Authorization: Bearer $EDGE_READ_TOKEN" \\
  -H "X-Region-Prefer: hkg1"`,
  },
  {
    id: "sql",
    label: "只读数据分支",
    code: `SELECT id, region, p95_ms, pool_active
FROM edge_gateway.region_health
WHERE deployed_sha = 'a8f2c61'
ORDER BY p95_ms ASC LIMIT 3;`,
  },
  {
    id: "sdk",
    label: "TypeScript",
    code: `import { createEdgeClient } from "@internal/edge-sdk";
const gateway = createEdgeClient({ region: "hkg1", readOnly: true });
const health = await gateway.deployments.inspect("a8f2c61");`,
  },
];

function simulateBuild(fail = false) {
  clearTimeout(buildTimer);
  buildState.value = "pending";
  buildTimer = setTimeout(() => {
    buildState.value = fail ? "error" : "success";
    emit(
      "action",
      fail
        ? "模拟构建失败：缺少 EDGE_SIGNING_PUBLIC_KEY，线上流量未受影响，可立即重试。"
        : "边缘构建与只读数据分支校验已完成，仅在本地模拟状态。",
    );
  }, 650);
}

function onEdgeCommand(_index: number, item: OpticalCommandItem) {
  emit("action", `已载入网关命令：${item.cmd}`);
}

function onMorphPhase(phase: MorphButtonPhase) {
  if (phase === "syncing" && buildState.value !== "pending") {
    simulateBuild(false);
  }
}

/* --- Linear · 静序 · 敏捷协作工作台 --- */
const workspaceTab = ref("board");
const quickCreateOpen = ref(false);
const quickIssueTitle = ref("");
const selectedCardId = ref("ORB-204");
const reviewComment = ref("");

const workspaceTabs: UiTab[] = [
  { value: "board", label: "Cycle 18 状态看板" },
  { value: "specs", label: "验收基线与快捷键" },
];

interface MutableTask extends KanbanCard {
  columnId: "todo" | "doing" | "done";
}

const tasks = ref<MutableTask[]>([
  {
    id: "ORB-204",
    title: "ORB-204 · 统一窄屏导航抽屉关闭后的焦点归还",
    description: "验证 Escape 与遮罩点击后焦点准确回到触发按钮。",
    tag: "无障碍",
    tone: "info",
    assignee: "林夏",
    columnId: "doing",
  },
  {
    id: "ORB-208",
    title: "ORB-208 · 双弹簧指示线在减少动态偏好下的回退",
    description: "开启 prefers-reduced-motion 时直接定位无弹性过冲。",
    tag: "动效系统",
    tone: "warning",
    assignee: "陈默",
    columnId: "todo",
  },
  {
    id: "ORB-211",
    title: "ORB-211 · 暗色面板次要说明文字对比度基线巡检",
    description: "清退全部低于 11px 的辅助标签并锁定 >= 4.5:1 对比。",
    tag: "视觉质量",
    tone: "success",
    assignee: "苏青",
    columnId: "done",
  },
  {
    id: "ORB-215",
    title: "ORB-215 · 表格与代码块在 390px 视口下的零横滑约束",
    description: "采用容器查询与弹性列宽消除页面级水平滚动条。",
    tag: "响应式",
    tone: "neutral",
    assignee: "周野",
    columnId: "todo",
  },
]);

const lastMove = ref<{ id: string; from: MutableTask["columnId"] } | null>(null);

const commentsByCard = ref<Record<string, Array<{ author: string; time: string; body: string }>>>({
  "ORB-204": [
    {
      author: "林夏",
      time: "10:18",
      body: "已在 390×844 视口复核，按下 Escape 后菜单按钮重新获得 :focus-visible 描边。",
    },
  ],
  "ORB-208": [
    {
      author: "陈默",
      time: "11:05",
      body: "弹簧阻尼系数收敛为前导 0.78 / 尾随 0.64，静态模式直接同步 transform。",
    },
  ],
});

const kanbanColumns = computed<KanbanColumn[]>(() => [
  {
    id: "todo",
    title: "待排期",
    cards: tasks.value.filter((item) => item.columnId === "todo"),
  },
  {
    id: "doing",
    title: "进行中",
    wipLimit: 2,
    cards: tasks.value.filter((item) => item.columnId === "doing"),
  },
  {
    id: "done",
    title: "已验收",
    cards: tasks.value.filter((item) => item.columnId === "done"),
  },
]);

const activeCard = computed(
  () => tasks.value.find((item) => item.id === selectedCardId.value) ?? tasks.value[0],
);

const activeComments = computed(() => commentsByCard.value[activeCard.value.id] ?? []);

function onKanbanMove(payload: { cardId: string; fromColumnId: string; toColumnId: string }) {
  const target = tasks.value.find((item) => item.id === payload.cardId);
  if (!target) return;
  lastMove.value = { id: target.id, from: target.columnId };
  target.columnId = payload.toColumnId as MutableTask["columnId"];
  selectedCardId.value = target.id;
  emit("action", `已将 ${target.id} 移至「${payload.toColumnId === "done" ? "已验收" : payload.toColumnId === "doing" ? "进行中" : "待排期"}」`);
}

function undoLastMove() {
  if (!lastMove.value) return;
  const target = tasks.value.find((item) => item.id === lastMove.value!.id);
  if (target) {
    target.columnId = lastMove.value.from;
    emit("action", `已撤销 ${target.id} 的状态变更。`);
  }
  lastMove.value = null;
}

function selectKanbanCard(cardId: string) {
  selectedCardId.value = cardId;
  emit("action", `已定位事项 ${cardId} 的评审上下文`);
}

function createQuickIssue() {
  const title = quickIssueTitle.value.trim();
  if (!title) return;
  const nextNum = 216 + tasks.value.length;
  const id = `ORB-${nextNum}`;
  tasks.value.unshift({
    id,
    title: `${id} · ${title}`,
    description: "通过速记弹层创建的当期迭代事项。",
    tag: "新增",
    tone: "info",
    assignee: "当前成员",
    columnId: "todo",
  });
  selectedCardId.value = id;
  quickIssueTitle.value = "";
  quickCreateOpen.value = false;
  emit("action", `已创建事项 ${id} 并加入待排期列`);
}

function submitReviewComment() {
  const body = reviewComment.value.trim();
  if (!body || !activeCard.value) return;
  const list = commentsByCard.value[activeCard.value.id] ?? [];
  commentsByCard.value[activeCard.value.id] = [
    ...list,
    { author: "当前评审人", time: "刚刚", body },
  ];
  reviewComment.value = "";
  emit("action", `已在 ${activeCard.value.id} 下追加行内评审记录`);
}

onBeforeUnmount(() => clearTimeout(buildTimer));

const nexusSeal = ref<PaymentSealStatus>("sealed");
const nexusLoad = ref(72);
const materialFeedState = ref<ActionFeedbackState>("idle");
const materialBellCount = ref(4);
const materialChecklist = ref<ChecklistItem[]>([
  { id: "m1", label: "检查多端 Token 边界一致性", done: true, note: "16 套色板校对完成" },
  { id: "m2", label: "通过 Playwright 交互与窄屏测试", done: true, note: "390px / 1440px 无溢出" },
  { id: "m3", label: "签署发布单并推送镜像仓库", done: false, note: "等待终审确认" },
]);

function triggerMaterialPublish() {
  materialFeedState.value = "pending";
  setTimeout(() => {
    materialFeedState.value = "success";
    emit("action", "彩阶发版检查已提交完成");
  }, 360);
}
</script>

<template>
  <article v-if="caseId === 'vercel'" class="case-vercel-root">
    <header class="case-vercel-header">
      <div class="case-brand-cluster">
        <strong>▲ edge.gateway</strong>
        <span>team-craft / prod-ap-east · 边缘部署与数据连接池</span>
      </div>
      <UiBadge
        :tone="
          buildState === 'error'
            ? 'danger'
            : buildState === 'pending'
              ? 'warning'
              : 'success'
        "
      >
        {{
          buildState === "error"
            ? "Build Failed"
            : buildState === "pending"
              ? "Building"
              : "Ready · 18.4 ms"
        }}
      </UiBadge>
    </header>

    <section class="case-vercel-stage">
      <div class="case-vercel-hero">
        <div>
          <span class="case-kicker">COORDINATE GRID · ZERO-DOWNTIME SHIP</span>
          <h2>每次推送，同步验证边缘路由与数据分支。</h2>
          <p>
            将构建流水线、只读数据库 Schema 对比与多地域健康探针收敛在同一块单色坐标工作面，构建异常自动隔离在预览层。
          </p>
          <div class="case-inline-actions">
            <UiButton
              variant="primary"
              :disabled="buildState === 'pending'"
              @click="simulateBuild(false)"
            >
              {{ buildState === "pending" ? "构建执行中…" : "模拟生产部署 →" }}
            </UiButton>
            <UiButton
              variant="secondary"
              :disabled="buildState === 'pending'"
              @click="simulateBuild(true)"
            >
              模拟构建失败
            </UiButton>
            <UiButton
              v-if="buildState === 'error'"
              variant="primary"
              @click="simulateBuild(false)"
            >
              重试构建
            </UiButton>
          </div>
        </div>

        <div class="case-vercel-morph-card">
          <span class="case-kicker">RELEASE ACTUATOR</span>
          <UiLiquidMorphButton
            :phase="morphPhase"
            :paused="preview"
            label="边缘发布状态液态胶囊按钮"
            @phase-change="onMorphPhase"
          />
          <small>当前快照：<code>main@a8f2c61</code> · 点击胶囊亦可触发校验</small>
        </div>
      </div>

      <div class="case-vercel-cmd-wrap">
        <UiOpticalCommandBar
          :commands="edgeCommands"
          :paused="preview"
          label="边缘网关光学扫光命令栏"
          @command="onEdgeCommand"
        />
      </div>

      <UiPipelineStageBar
        v-if="!preview"
        title="部署与数据库只读迁移流水线（commit a8f2c61）"
        :stages="pipelineStages"
      />

      <div v-if="!preview" class="case-vercel-split">
        <UiLogStreamPanel
          title="实时构建与连接池探针日志"
          :lines="logLines"
        />
        <UiCurlPreview
          title="边缘只读网关与 SQL 诊断"
          :snippets="gatewaySnippets"
        />
      </div>
    </section>
  </article>

  <article v-else-if="caseId === 'linear'" class="case-linear-root">
    <header class="case-linear-header">
      <div class="case-brand-cluster">
        <strong>◒ ORBIT</strong>
        <span>核心体验组 · Cycle 18（剩余 4 个工作日）</span>
      </div>
      <div class="case-inline-actions">
        <span class="case-shortcut-hint">
          命令面板 <UiShortcutKey :keys="['⌘', 'K']" />
        </span>
        <UiMorphPopover
          v-model:open="quickCreateOpen"
          trigger-label="＋ 快速立项"
          label="新建当期迭代事项"
        >
          <form class="case-linear-quick-form" @submit.prevent="createQuickIssue">
            <UiInput
              v-model="quickIssueTitle"
              label="新事项标题"
              placeholder="例如：补齐键盘跳过导航链接"
            />
            <div class="case-inline-actions">
              <UiButton
                type="submit"
                size="sm"
                variant="primary"
                :disabled="!quickIssueTitle.trim()"
              >
                加入待排期
              </UiButton>
              <UiButton
                type="button"
                size="sm"
                variant="ghost"
                @click="quickCreateOpen = false"
              >
                取消
              </UiButton>
            </div>
          </form>
        </UiMorphPopover>
      </div>
    </header>

    <section class="case-linear-main">
      <div class="case-linear-title-row">
        <div>
          <span class="case-kicker">LOW-NOISE ISSUE TRACKING</span>
          <h2>状态流转与行内评审，留在同一屏上下文。</h2>
        </div>
        <UiButton
          v-if="lastMove"
          size="sm"
          variant="secondary"
          @click="undoLastMove"
        >
          撤销上次移动
        </UiButton>
      </div>

      <UiTabs
        v-model="workspaceTab"
        :items="workspaceTabs"
        label="敏捷协作工作台视图"
        variant="line"
        elastic
      >
        <template #board>
          <UiKanbanBoard
            :columns="kanbanColumns"
            label="Cycle 18 迭代事项看板"
            @move="onKanbanMove"
            @select-card="selectKanbanCard"
          />
        </template>
        <template #specs>
          <div class="case-linear-specs-grid">
            <article class="case-linear-spec-card">
              <h3>当期合入质量基线</h3>
              <ul>
                <li>全部交互浮层关闭后焦点准确归还触发控件</li>
                <li>1440px 与 390px 双视口零水平滚动溢出</li>
                <li>正文及辅助说明对比度实测不低于 4.5:1</li>
              </ul>
            </article>
            <article class="case-linear-spec-card">
              <h3>高频键盘导航流</h3>
              <div class="case-shortcut-rows">
                <div><span>切换看板 / 基线视图</span><UiShortcutKey :keys="['G', 'B']" /></div>
                <div><span>快速新建迭代事项</span><UiShortcutKey :keys="['C']" /></div>
                <div><span>提交当前评审意见</span><UiShortcutKey :keys="['⌘', 'Enter']" /></div>
              </div>
            </article>
          </div>
        </template>
      </UiTabs>

      <section v-if="!preview" class="case-linear-review" aria-label="事项行内评审讨论">
        <div class="case-line">
          <div>
            <span class="case-kicker">INLINE ISSUE REVIEW</span>
            <h3>{{ activeCard.title }}</h3>
          </div>
          <UiBadge tone="info">{{ activeComments.length }} 条评审记录</UiBadge>
        </div>

        <div class="case-linear-comments">
          <article
            v-for="(item, idx) in activeComments"
            :key="idx"
            class="case-linear-comment"
          >
            <div class="case-line">
              <strong>{{ item.author }}</strong>
              <small>{{ item.time }}</small>
            </div>
            <p>{{ item.body }}</p>
          </article>
          <p v-if="!activeComments.length" class="case-muted-note">
            当前事项暂无评审留言，可在下方直接补充走查记录。
          </p>
        </div>

        <form class="case-linear-comment-form" @submit.prevent="submitReviewComment">
          <UiTextarea
            v-model="reviewComment"
            label="行内评审意见"
            placeholder="针对当前选中事项补充验收结果、边界条件或设计修订建议…"
          />
          <div class="case-line">
            <span class="case-shortcut-hint">
              点击看板卡片可切换评审对象 · <UiShortcutKey :keys="['⌘', 'Enter']" />
            </span>
            <UiButton
              type="submit"
              size="sm"
              variant="primary"
              :disabled="!reviewComment.trim()"
            >
              发布评审 ↑
            </UiButton>
          </div>
        </form>
      </section>
    </section>
  </article>

  <article v-else-if="caseId === 'nexus-command'" class="case-linear-shell" style="padding: 24px">
    <section class="case-linear-header">
      <div class="case-linear-brand">
        <span class="case-dot" />
        <strong>玄枢商业中台 · OPSHUB</strong>
        <UiBadge tone="success">多区对账稳态</UiBadge>
      </div>
      <div class="ui-actions">
        <UiDynamicIsland status="progress" title="日终对账批次" subtitle="HK-EAST · 自动平账" :progress="88" :expandable="false" />
      </div>
    </section>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; margin-top: 16px">
      <UiSparkAreaChart
        title="网关清结算吞吐曲线"
        :data="[310, 342, 338, 396, 412, 468, 455, 518, 540]"
        :labels="['10:00', '10:05', '10:10', '10:15', '10:20', '10:25', '10:30', '10:35', '10:40']"
        unit=" tx/s"
        tone="accent"
      />
      <UiArcGauge
        :value="nexusLoad"
        :min="0"
        :max="100"
        :safe-range="[10, 82]"
        :warning-at="78"
        :danger-at="90"
        unit="%"
        label="算力结算水位"
      />
      <UiPaymentSeal
        :status="nexusSeal"
        amount="84,920.00"
        title="华东分账确认凭证"
        subtitle="所有商户通道对账无差异"
        reference-id="NX-2026-0912"
      >
        <template #actions>
          <UiButton size="sm" @click="nexusSeal = 'sealed'; emit('action', '玄枢结算印章已落定')">
            签章落定
          </UiButton>
          <UiButton size="sm" variant="ghost" @click="nexusSeal = 'processing'; emit('action', '已重新发起复核签名')">
            重新核验
          </UiButton>
        </template>
      </UiPaymentSeal>
    </div>

    <div v-if="!preview" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-top: 16px">
      <UiHeartbeatMatrix
        title="清结算边缘节点矩阵"
        :items="[
          { id: 'hz', label: '杭州主力', status: 'ok', latencyMs: 14, detail: '专线低延迟' },
          { id: 'sg', label: '新加坡', status: 'ok', latencyMs: 42, detail: '跨境稳定' },
          { id: 'tyo', label: '东京节点', status: 'warn', latencyMs: 158, detail: '高峰抖动' },
          { id: 'fra', label: '法兰克福', status: 'ok', latencyMs: 88, detail: '备用链路畅通' },
        ]"
      />
      <UiUptimeCard
        service="日终清分通道"
        :uptime-percent="99.98"
        status="up"
        variant="stepped"
        :slices="[
          { date: '12-01', status: 'up', note: '正常' },
          { date: '12-02', status: 'up', note: '正常' },
          { date: '12-03', status: 'degraded', note: '峰值限流 12s' },
          { date: '12-04', status: 'up', note: '正常' },
          { date: '12-05', status: 'up', note: '正常' },
          { date: '12-06', status: 'up', note: '正常' },
        ]"
      />
    </div>
  </article>

  <article v-else class="case-linear-shell" style="padding: 24px">
    <section class="case-linear-header">
      <div class="case-linear-brand">
        <strong>彩阶发版审阅室 · RELEASE HUB</strong>
        <UiBadge tone="accent">3 项待确认</UiBadge>
      </div>
      <div class="ui-actions">
        <UiNotificationBell :count="materialBellCount" @click="materialBellCount++; emit('action', '推送了一条新的审阅通知')" />
        <UiActionFeedbackButton
          variant="send"
          :state="materialFeedState"
          label="提交发布单"
          @trigger="triggerMaterialPublish"
          @retry="triggerMaterialPublish"
        />
      </div>
    </section>

    <div style="margin-top: 16px; display: grid; gap: 16px">
      <UiAnimatedChecklist v-model="materialChecklist" title="发版上线清单" />
    </div>
  </article>
</template>
