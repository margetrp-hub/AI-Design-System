<script lang="ts">
export const HANDLED_NAMES = [
  // governance (12)
  "UiAccessPolicyRow",
  "UiAccountMenu",
  "UiAuditDiffRow",
  "UiConsentBanner",
  "UiDangerZoneCard",
  "UiMemberListRow",
  "UiPermissionMatrix",
  "UiRoleBadge",
  "UiSessionDeviceRow",
  "UiShareInvitePanel",
  "UiTenantSwitcher",
  "UiTwoFactorSetup",
  // billing (11)
  "UiBalanceCard",
  "UiCostAttributionBar",
  "UiCouponBatchCard",
  "UiCurrencyInput",
  "UiInvoiceSummary",
  "UiOrderStatusTrack",
  "UiPaymentMethodTile",
  "UiPricingTierCard",
  "UiReceiptCard",
  "UiReconcileDiff",
  "UiThresholdRuleRow",
  // ops (12)
  "UiBatchProgressCard",
  "UiCronPreview",
  "UiDiagnosticBuckets",
  "UiHealthCheckList",
  "UiHeartbeatDot",
  "UiHeartbeatMatrix",
  "UiIncidentBanner",
  "UiLogStreamPanel",
  "UiPipelineStageBar",
  "UiQuotaAlertStrip",
  "UiTaskLifecycleBadge",
  "UiUptimeCard",
  // platform (12)
  "UiAuditStamp",
  "UiChecklistCard",
  "UiDataLineagePath",
  "UiEdgeDeviceCard",
  "UiEntityBanner",
  "UiMilestoneTrack",
  "UiResourceSlotTile",
  "UiRuleAlertBanner",
  "UiSchemaFieldRow",
  "UiScreenKpiHero",
  "UiScreenTickerList",
  "UiTelemetryTile",
  // media (13)
  "UiAspectRatioPicker",
  "UiAssetMetaDrawer",
  "UiAttachmentChip",
  "UiCanvasToolbar",
  "UiColorSwatchPicker",
  "UiFormatConverterBar",
  "UiImageCompareSlider",
  "UiInboxMessageRow",
  "UiLightboxModal",
  "UiMediaGalleryGrid",
  "UiRichCardPreview",
  "UiVerificationCodeCard",
  "UiVideoMarkerBar",
] as const;
</script>

<script setup lang="ts">
import { ref } from "vue";
import release from "../../../../../package.json";
import {
  UiAccessPolicyRow,
  UiAccountMenu,
  UiAspectRatioPicker,
  UiAssetMetaDrawer,
  UiAttachmentChip,
  UiAuditDiffRow,
  UiAuditStamp,
  UiBadge,
  UiBalanceCard,
  UiBatchProgressCard,
  UiButton,
  UiCanvasToolbar,
  UiChecklistCard,
  UiColorSwatchPicker,
  UiConsentBanner,
  UiCostAttributionBar,
  UiCouponBatchCard,
  UiCronPreview,
  UiCurrencyInput,
  UiDangerZoneCard,
  UiDataLineagePath,
  UiDiagnosticBuckets,
  UiEdgeDeviceCard,
  UiEntityBanner,
  UiFormatConverterBar,
  UiHealthCheckList,
  UiHeartbeatDot,
  UiHeartbeatMatrix,
  UiImageCompareSlider,
  UiInboxMessageRow,
  UiIncidentBanner,
  UiInvoiceSummary,
  UiLightboxModal,
  UiLogStreamPanel,
  UiMediaGalleryGrid,
  UiMemberListRow,
  UiMilestoneTrack,
  UiOrderStatusTrack,
  UiPaymentMethodTile,
  UiPermissionMatrix,
  UiPipelineStageBar,
  UiPricingTierCard,
  UiQuotaAlertStrip,
  UiReceiptCard,
  UiReconcileDiff,
  UiResourceSlotTile,
  UiRichCardPreview,
  UiRoleBadge,
  UiRuleAlertBanner,
  UiSchemaFieldRow,
  UiScreenKpiHero,
  UiScreenTickerList,
  UiSessionDeviceRow,
  UiShareInvitePanel,
  UiTaskLifecycleBadge,
  UiTelemetryTile,
  UiTenantSwitcher,
  UiThresholdRuleRow,
  UiTwoFactorSetup,
  UiUptimeCard,
  UiVerificationCodeCard,
  UiVideoMarkerBar,
  type ChecklistEntry,
  type PermissionResourceRow,
  type TaskLifecycleStatus,
} from "@ai-design-system/ui";

defineProps<{ name: string }>();

// --- governance ---
const policyEnabled = ref(true);
const accountNote = ref("等待选择账号操作");
const consentNote = ref("尚未确认隐私授权偏好");
const dangerNote = ref("未执行高危操作");
const memberRole = ref("Developer");
const memberStatus = ref<"active" | "invited" | "suspended">("active");
const permRows = ref<PermissionResourceRow[]>([
  {
    resource: "keys",
    label: "API 密钥",
    permissions: { Owner: true, Admin: true, Member: false },
  },
  {
    resource: "billing",
    label: "账单结算",
    permissions: { Owner: true, Admin: false, Member: false },
  },
  {
    resource: "logs",
    label: "审计日志",
    permissions: { Owner: true, Admin: true, Member: true },
  },
]);
function togglePermission(resource: string, role: string, granted: boolean) {
  permRows.value = permRows.value.map((row) =>
    row.resource === resource
      ? { ...row, permissions: { ...row.permissions, [role]: granted } }
      : row,
  );
}
const sessionRevoked = ref(false);
const inviteHistory = ref<string[]>([]);
const currentTenantId = ref("t-prod");
const twoFactorVerified = ref(false);
const twoFactorHint = ref("");

// --- billing ---
const balanceAvailable = ref(12840.5);
const couponNote = ref("");
const currencyAmount = ref("1280.00");
const invoiceNote = ref("");
const paymentSelected = ref<"visa" | "alipay">("visa");
const pricingSelected = ref("");
const receiptNote = ref("");
const ledgerTotal = ref(24800);
const statementTotal = ref(24800);
const thresholdEnabled = ref(true);

// --- ops ---
const batchCompleted = ref(48);
const batchCancelled = ref(false);
const heartbeatStatus = ref<"alive" | "degraded" | "dead">("alive");
const incidentNote = ref("");
const quotaUpgradeNote = ref("");
const lifecycleStatus = ref<TaskLifecycleStatus>("running");
const uptimeVariant = ref<"flat" | "stepped">("flat");

// --- platform ---
const checklistEntries = ref<ChecklistEntry[]>([
  { id: "c1", label: "核对生产数据库连接池上限", checked: true, required: true },
  { id: "c2", label: "验证异地容灾 DNS TTL", checked: false, required: true },
  { id: "c3", label: "归档发布前基线快照", checked: false },
]);
function toggleChecklist(id: string, checked: boolean) {
  checklistEntries.value = checklistEntries.value.map((item) =>
    item.id === id ? { ...item, checked } : item,
  );
}
const lineageActiveId = ref("n2");
const deviceStatus = ref<"online" | "syncing" | "offline">("online");
const deviceInspectNote = ref("");
const bannerAcked = ref(false);
const slotState = ref<"idle" | "allocated" | "maintenance">("allocated");

// --- media ---
const aspectRatio = ref("16:9");
const attachmentRemoved = ref(false);
const attachmentNote = ref("");
const canvasZoom = ref(100);
const canvasMode = ref<"select" | "pan">("select");
const swatchColor = ref("#3b82f6");
const convertFormat = ref("webp");
const convertNote = ref("");
const compareSplit = ref(54);
const inboxUnread = ref(true);
const inboxNote = ref("");
const lightboxOpen = ref(false);
const gallerySelectedId = ref("m1");
const activeMarkerId = ref("mk2");
</script>

<template>
  <!-- 1. governance (12) -->
  <div v-if="name === 'UiAccessPolicyRow'" class="catalog-preview-stack">
    <UiAccessPolicyRow
      id="acl-prod"
      name="管理后台内网白名单"
      effect="allow"
      cidr-or-scope="10.24.0.0/16 · VPC"
      :enabled="policyEnabled"
      @toggle="policyEnabled = !policyEnabled"
    />
    <span class="small muted">规则状态：{{ policyEnabled ? "已启用" : "已停用" }}</span>
  </div>

  <div v-else-if="name === 'UiAccountMenu'" class="catalog-preview-stack">
    <UiAccountMenu
      name="林深"
      email="linshen@company.dev"
      role="Workspace Owner"
      :actions="[
        { id: 'profile', label: '个人资料设置' },
        { id: 'tokens', label: '管理访问令牌' },
        { id: 'leave', label: '离开当前组织', danger: true },
      ]"
      @action="accountNote = `触发动作：${$event}`"
      @sign-out="accountNote = '已触发安全退出登录'"
    />
    <span class="small muted">{{ accountNote }}</span>
  </div>

  <div v-else-if="name === 'UiAuditDiffRow'" class="catalog-preview-stack">
    <UiAuditDiffRow
      actor="security-bot"
      target="auth.session_ttl"
      timestamp="2026-12-07 21:40"
      before-value="24h (sliding)"
      after-value="8h (strict)"
    />
  </div>

  <div v-else-if="name === 'UiConsentBanner'" class="catalog-preview-stack">
    <UiConsentBanner
      title="数据采集与 Cookie 偏好"
      description="仅保存本地外观偏好"
      @accept-all="consentNote = '已允许全部偏好项'"
      @accept-essential="consentNote = '仅保留必要功能存储'"
    />
    <span class="small muted">{{ consentNote }}</span>
  </div>

  <div v-else-if="name === 'UiDangerZoneCard'" class="catalog-preview-stack">
    <UiDangerZoneCard
      title="清空测试工作区索引"
      description="清理本地缓存与检索游标"
      confirm-keyword="RESET"
      action-label="确认重置"
      @confirm="dangerNote = '已通过口令校验并触发重置'"
    />
    <span class="small muted">{{ dangerNote }}</span>
  </div>

  <div v-else-if="name === 'UiMemberListRow'" class="catalog-preview-stack">
    <UiMemberListRow
      id="m-01"
      name="陈默"
      email="chenmo@company.dev"
      :role="memberRole"
      :status="memberStatus"
      @change-role="memberRole = memberRole === 'Developer' ? 'Admin' : 'Developer'"
      @remove="memberStatus = memberStatus === 'suspended' ? 'active' : 'suspended'"
    />
  </div>

  <div v-else-if="name === 'UiPermissionMatrix'" class="catalog-preview-stack">
    <UiPermissionMatrix
      label="角色资源矩阵"
      :roles="['Owner', 'Admin', 'Member']"
      :rows="permRows"
      editable
      @toggle="togglePermission"
    />
  </div>

  <div v-else-if="name === 'UiRoleBadge'" class="ui-actions">
    <UiRoleBadge role="所有者" tier="owner" />
    <UiRoleBadge role="管理员" tier="admin" />
    <UiRoleBadge role="成员" tier="member" />
    <UiRoleBadge role="只读访客" tier="guest" />
  </div>

  <div v-else-if="name === 'UiSessionDeviceRow'" class="catalog-preview-stack">
    <UiSessionDeviceRow
      id="sess-win"
      device="Windows 11 · Chrome 131"
      location="上海, CN"
      ip="10.88.14.21"
      last-active="刚刚"
      current
    />
    <UiSessionDeviceRow
      v-if="!sessionRevoked"
      id="sess-mac"
      device="macOS · Safari 18"
      location="杭州, CN"
      ip="10.88.19.6"
      last-active="2 小时前"
      @revoke="sessionRevoked = true"
    />
    <UiButton v-else size="sm" variant="ghost" @click="sessionRevoked = false">
      恢复远端设备会话示例
    </UiButton>
  </div>

  <div v-else-if="name === 'UiShareInvitePanel'" class="catalog-preview-stack">
    <UiShareInvitePanel
      title="邀请协作成员"
      invite-link="https://studio.local/invite/ws-9821"
      default-role="member"
      :role-options="['admin', 'member', 'viewer']"
      @invite="(email, role) => inviteHistory.push(`${email} (${role})`)"
    />
    <span v-if="inviteHistory.length" class="small muted">
      最近邀请：{{ inviteHistory[inviteHistory.length - 1] }}
    </span>
  </div>

  <div v-else-if="name === 'UiTenantSwitcher'" class="catalog-preview-stack">
    <UiTenantSwitcher
      v-model:current-id="currentTenantId"
      label="切换租户空间"
      :tenants="[
        { id: 't-prod', name: '主生产组织', plan: 'Enterprise', membersCount: 42 },
        { id: 't-lab', name: 'AI 研发沙盒', plan: 'Pro', membersCount: 14 },
      ]"
    />
    <span class="small muted">当前租户 ID：{{ currentTenantId }}</span>
  </div>

  <div v-else-if="name === 'UiTwoFactorSetup'" class="catalog-preview-stack">
    <UiTwoFactorSetup
      setup-key="JBSW Y3DP EHPK 3PXP"
      :recovery-codes="['A9K2-4M1Q', 'B7N8-2W5E']"
      :verified="twoFactorVerified"
      @verify="(code) => { twoFactorVerified = true; twoFactorHint = `已校验动态码 ${code}`; }"
    />
    <span v-if="twoFactorHint" class="small muted">{{ twoFactorHint }}</span>
  </div>

  <!-- 2. billing (11) -->
  <div v-else-if="name === 'UiBalanceCard'" class="catalog-preview-stack">
    <UiBalanceCard
      label="企业算力可用余额"
      :available="balanceAvailable.toFixed(2)"
      frozen="1,200.00"
      currency="¥"
      low-threshold-hint="低于 ¥2,000 自动触发短信与 Webhook 预警"
      @top-up="balanceAvailable += 5000"
    />
  </div>

  <div v-else-if="name === 'UiCostAttributionBar'" class="catalog-preview-stack">
    <UiCostAttributionBar
      title="本月算力成本归因"
      currency="¥"
      :slices="[
        { label: '推理网关', amount: 18400 },
        { label: '向量检索', amount: 6200 },
        { label: '对象存储', amount: 2800 },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiCouponBatchCard'" class="catalog-preview-stack">
    <UiCouponBatchCard
      code="WINTER-2026"
      discount-label="85 折算力抵扣券"
      :redeemed="142"
      :total="200"
      expires-at="2026-12-31"
      @export-codes="couponNote = '已导出 200 条兑换码清单'"
    />
    <span v-if="couponNote" class="small muted">{{ couponNote }}</span>
  </div>

  <div v-else-if="name === 'UiCurrencyInput'" class="catalog-preview-stack">
    <UiCurrencyInput
      v-model:amount="currencyAmount"
      currency-symbol="¥"
      label="单笔充值金额"
      placeholder="0.00"
    />
    <span class="small muted">当前输入：¥ {{ currencyAmount || "0.00" }}</span>
  </div>

  <div v-else-if="name === 'UiInvoiceSummary'" class="catalog-preview-stack">
    <UiInvoiceSummary
      invoice-no="INV-2026-1201"
      period="2026-11-01 ~ 2026-11-30"
      total="¥ 14,920.00"
      status="paid"
      :lines="[
        { label: 'LLM Token 消耗 (184M)', amount: '¥ 11,400.00' },
        { label: '独享 GPU 节点预留', amount: '¥ 3,520.00' },
      ]"
      @download="invoiceNote = '已生成 PDF 电子发票下载任务'"
    />
    <span v-if="invoiceNote" class="small muted">{{ invoiceNote }}</span>
  </div>

  <div v-else-if="name === 'UiOrderStatusTrack'" class="catalog-preview-stack">
    <UiOrderStatusTrack
      order-no="ORD-20261207-88"
      :stages="[
        { id: 's1', label: '提交订单', time: '10:02', status: 'done' },
        { id: 's2', label: '财务核销', time: '10:05', status: 'done' },
        { id: 's3', label: '配额下发', time: '进行中', status: 'current' },
        { id: 's4', label: '开票归档', status: 'pending' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiPaymentMethodTile'" class="catalog-preview-stack">
    <UiPaymentMethodTile
      brand="Visa 企业卡"
      last4="4242"
      expires-at="08/29"
      is-default
      :selected="paymentSelected === 'visa'"
      @select="paymentSelected = 'visa'"
    />
    <UiPaymentMethodTile
      brand="支付宝对公代扣"
      :selected="paymentSelected === 'alipay'"
      @select="paymentSelected = 'alipay'"
    />
  </div>

  <div v-else-if="name === 'UiPricingTierCard'" class="catalog-preview-stack">
    <UiPricingTierCard
      name="Pro 团队版"
      price="¥ 499"
      period="/ 月"
      description="面向中大型前端与 AI 应用研发团队"
      recommended
      :features="['247 个双端 UI 组件', '10 套视觉语言实时切换', '私有化主题令牌工坊']"
      cta-label="选择 Pro 方案"
      @select="pricingSelected = '已选中 Pro 团队版'"
    />
    <span v-if="pricingSelected" class="small muted">{{ pricingSelected }}</span>
  </div>

  <div v-else-if="name === 'UiReceiptCard'" class="catalog-preview-stack">
    <UiReceiptCard
      receipt-no="RCP-904821"
      merchant="AI Design Cloud"
      paid-at="2026-12-07 14:22"
      amount="¥ 1,280.00"
      method="Visa ···· 4242"
      @print="receiptNote = '已调用浏览器打印凭证预览'"
    />
    <span v-if="receiptNote" class="small muted">{{ receiptNote }}</span>
  </div>

  <div v-else-if="name === 'UiReconcileDiff'" class="catalog-preview-stack">
    <UiReconcileDiff
      title="11 月支付流水对账"
      :ledger-total="ledgerTotal"
      :statement-total="statementTotal"
      currency="¥"
      period="2026-11"
    />
    <div class="ui-actions">
      <UiButton size="sm" variant="secondary" @click="statementTotal = ledgerTotal">平账</UiButton>
      <UiButton size="sm" variant="ghost" @click="statementTotal = ledgerTotal - 125.5">模拟差异</UiButton>
    </div>
  </div>

  <div v-else-if="name === 'UiThresholdRuleRow'" class="catalog-preview-stack">
    <UiThresholdRuleRow
      id="rule-spend"
      metric="单日消费总额"
      threshold=">= ¥ 3,000"
      channel="企微群 + 邮件"
      :enabled="thresholdEnabled"
      @toggle="thresholdEnabled = !thresholdEnabled"
    />
  </div>

  <!-- 3. ops (12) -->
  <div v-else-if="name === 'UiBatchProgressCard'" class="catalog-preview-stack">
    <UiBatchProgressCard
      job-name="向量索引全量重建"
      :completed="batchCompleted"
      :failed="2"
      :total="64"
      :cancellable="!batchCancelled"
      @cancel="batchCancelled = true"
    />
    <div class="ui-actions">
      <UiButton
        size="sm"
        variant="secondary"
        @click="batchCompleted = Math.min(64, batchCompleted + 4)"
      >
        推进进度 (+4)
      </UiButton>
      <UiButton
        v-if="batchCancelled"
        size="sm"
        variant="ghost"
        @click="batchCancelled = false"
      >
        恢复任务
      </UiButton>
    </div>
  </div>

  <div v-else-if="name === 'UiCronPreview'" class="catalog-preview-stack">
    <UiCronPreview
      expression="0 */2 * * 1-5"
      human-summary="工作日每 2 小时整点执行一次巡检"
      next-run-at="今天 22:00:00"
    />
  </div>

  <div v-else-if="name === 'UiDiagnosticBuckets'" class="catalog-preview-stack">
    <UiDiagnosticBuckets
      title="近 1 小时状态码分布"
      :buckets="[
        { label: '2xx 成功', count: 18420, tone: 'success' },
        { label: '429 限流', count: 48, tone: 'warning' },
        { label: '5xx 异常', count: 3, tone: 'danger' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiHealthCheckList'" class="catalog-preview-stack">
    <UiHealthCheckList
      title="核心依赖探活"
      :checks="[
        { id: 'pg', name: 'PostgreSQL 主库', status: 'pass', latencyMs: 6 },
        { id: 'redis', name: 'Redis 限流缓存', status: 'pass', latencyMs: 2 },
        { id: 'vdb', name: 'Qdrant 向量集群', status: 'warn', latencyMs: 148 },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiHeartbeatDot'" class="catalog-preview-stack">
    <div class="ui-actions">
      <UiHeartbeatDot label="实时心跳状态" :status="heartbeatStatus" />
    </div>
    <div class="ui-actions">
      <UiButton size="sm" variant="ghost" @click="heartbeatStatus = 'alive'">在线</UiButton>
      <UiButton size="sm" variant="ghost" @click="heartbeatStatus = 'degraded'">抖动</UiButton>
      <UiButton size="sm" variant="ghost" @click="heartbeatStatus = 'dead'">离线</UiButton>
    </div>
  </div>

  <div v-else-if="name === 'UiHeartbeatMatrix'" class="catalog-preview-stack">
    <UiHeartbeatMatrix
      title="边缘探针延迟矩阵"
      :columns="4"
      :items="[
        { id: 'n1', label: 'cn-east', status: 'ok', latencyMs: 14, detail: '可用区 A 健康' },
        { id: 'n2', label: 'cn-north', status: 'ok', latencyMs: 22, detail: '可用区 B 健康' },
        { id: 'n3', label: 'ap-sg', status: 'warn', latencyMs: 164, detail: '跨区延迟偏高' },
        { id: 'n4', label: 'us-west', status: 'ok', latencyMs: 92, detail: '跨境链路正常' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiIncidentBanner'" class="catalog-preview-stack">
    <UiIncidentBanner
      incident-id="INC-2026-412"
      title="华南区域部分推理网关响应延迟升高"
      impact="影响约 6% 异步批处理请求，主对话路由已切换备用节点"
      started-at="21:15 UTC+8"
      @view-status="incidentNote = `正在查看 ${$event} 处置进度`"
    />
    <span v-if="incidentNote" class="small muted">{{ incidentNote }}</span>
  </div>

  <div v-else-if="name === 'UiLogStreamPanel'" class="catalog-preview-stack">
    <UiLogStreamPanel
      title="Gateway 实时运行日志"
      :lines="[
        { id: 'l1', time: '22:01:02', level: 'info', message: 'upstream/cn-east health probe ok (12ms)' },
        { id: 'l2', time: '22:01:05', level: 'warn', message: 'tenant t-lab reached 85% RPM soft quota' },
        { id: 'l3', time: '22:01:08', level: 'error', message: 'retry timeout on node-03, fallback to node-01' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiPipelineStageBar'" class="catalog-preview-stack">
    <UiPipelineStageBar
      title="CI/CD 发布流水线 #1084"
      :stages="[
        { id: 'st1', name: '类型校验', status: 'success', duration: '14s' },
        { id: 'st2', name: '视觉回归', status: 'success', duration: '42s' },
        { id: 'st3', name: '灰度放量', status: 'running', duration: '18s' },
        { id: 'st4', name: '全量切换', status: 'pending' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiQuotaAlertStrip'" class="catalog-preview-stack">
    <UiQuotaAlertStrip
      resource="月度并发推理配额"
      :percent-used="88"
      cta-label="扩容配额"
      @upgrade="quotaUpgradeNote = '已打开配额扩容申请'"
    />
    <span v-if="quotaUpgradeNote" class="small muted">{{ quotaUpgradeNote }}</span>
  </div>

  <div v-else-if="name === 'UiTaskLifecycleBadge'" class="catalog-preview-stack">
    <UiTaskLifecycleBadge
      :status="lifecycleStatus"
      next-action="切换下一态"
      evidence="exit=0 · 142ms"
      @action="lifecycleStatus = lifecycleStatus === 'running' ? 'succeeded' : lifecycleStatus === 'succeeded' ? 'failed' : 'running'"
    />
  </div>

  <div v-else-if="name === 'UiUptimeCard'" class="catalog-preview-stack">
    <div class="ui-actions" style="justify-content: space-between">
      <span class="small muted">柱形风格</span>
      <UiButton
        size="sm"
        variant="ghost"
        @click="uptimeVariant = uptimeVariant === 'flat' ? 'stepped' : 'flat'"
      >
        {{ uptimeVariant === "flat" ? "切换阶梯波纹" : "切换等高条" }}
      </UiButton>
    </div>
    <UiUptimeCard
      service="推理网关 Core API"
      uptime-percent="99.96%"
      status="up"
      :variant="uptimeVariant"
      :slices="[
        { date: '12-01', status: 'up', note: '100% 可用' },
        { date: '12-02', status: 'up', note: '100% 可用' },
        { date: '12-03', status: 'degraded', note: '延迟波动 4 分钟' },
        { date: '12-04', status: 'up', note: '100% 可用' },
        { date: '12-05', status: 'up', note: '100% 可用' },
        { date: '12-06', status: 'up', note: '100% 可用' },
        { date: '12-07', status: 'up', note: '当前健康' },
      ]"
    />
  </div>

  <!-- 4. platform (12) -->
  <div v-else-if="name === 'UiAuditStamp'" class="catalog-preview-stack">
    <UiAuditStamp
      actor="operator@linshen"
      :action="`批准发布 design-assets v${release.version}`"
      timestamp="2026-12-07 22:00:14"
      digest="sha256:9f4c...3a1b"
    />
  </div>

  <div v-else-if="name === 'UiChecklistCard'" class="catalog-preview-stack">
    <UiChecklistCard
      title="上线门禁核对清单"
      :items="checklistEntries"
      @toggle="toggleChecklist"
    />
  </div>

  <div v-else-if="name === 'UiDataLineagePath'" class="catalog-preview-stack">
    <UiDataLineagePath
      v-model:active-id="lineageActiveId"
      label="数据资产血缘链路"
      :nodes="[
        { id: 'n1', name: 'raw_events', kind: 'Source' },
        { id: 'n2', name: 'etl_session_agg', kind: 'Spark Job' },
        { id: 'n3', name: 'dm_billing_daily', kind: 'Mart' },
      ]"
    />
    <span class="small muted">当前聚焦节点：{{ lineageActiveId }}</span>
  </div>

  <div v-else-if="name === 'UiEdgeDeviceCard'" class="catalog-preview-stack">
    <UiEdgeDeviceCard
      name="边缘网关 · GW-SH-09"
      device-type="ARM64 Inference Box"
      firmware="v2.4.8-lts"
      :status="deviceStatus"
      last-heartbeat="3s 前"
      @inspect="deviceInspectNote = `已打开设备诊断：状态=${deviceStatus}`"
    />
    <div class="ui-actions">
      <UiButton size="sm" variant="ghost" @click="deviceStatus = 'online'">在线</UiButton>
      <UiButton size="sm" variant="ghost" @click="deviceStatus = 'syncing'">同步中</UiButton>
      <UiButton size="sm" variant="ghost" @click="deviceStatus = 'offline'">离线</UiButton>
    </div>
    <span v-if="deviceInspectNote" class="small muted">{{ deviceInspectNote }}</span>
  </div>

  <div v-else-if="name === 'UiEntityBanner'" class="catalog-preview-stack">
    <UiEntityBanner
      title="多模态推理工作空间"
      subtitle="统一编排检索、工具调用与审计回溯"
      identifier="WS-88412"
      status="运行中"
      tone="success"
      :facts="[
        { label: '区域', value: 'cn-east-1' },
        { label: '实例规格', value: '8 × H800' },
      ]"
    >
      <template #actions>
        <UiButton size="sm" variant="secondary">管理</UiButton>
      </template>
    </UiEntityBanner>
  </div>

  <div v-else-if="name === 'UiMilestoneTrack'" class="catalog-preview-stack">
    <UiMilestoneTrack
      label="版本交付里程碑"
      :milestones="[
        { id: 'ms1', title: '令牌体系冻结', date: '11-28', status: 'done', note: '10 套风格全量对齐' },
        { id: 'ms2', title: '目录真机预览补齐', date: '12-07', status: 'active', note: '覆盖 247 组件' },
        { id: 'ms3', title: 'v1.20 正式发布', date: '12-15', status: 'upcoming' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiResourceSlotTile'" class="catalog-preview-stack">
    <UiResourceSlotTile
      code="GPU-A04"
      label="推理算力槽位 #04"
      :state="slotState"
      assignee="agent-runtime"
      window-label="14:00 - 18:00"
    />
    <div class="ui-actions">
      <UiButton size="sm" variant="ghost" @click="slotState = 'idle'">空闲</UiButton>
      <UiButton size="sm" variant="ghost" @click="slotState = 'allocated'">已分配</UiButton>
      <UiButton size="sm" variant="ghost" @click="slotState = 'maintenance'">维护中</UiButton>
    </div>
  </div>

  <div v-else-if="name === 'UiRuleAlertBanner'" class="catalog-preview-stack">
    <UiRuleAlertBanner
      rule-name="SLO_P99_BUDGET"
      message="P99 延迟连续 3 分钟超出 450ms 阈值，建议开启降级策略。"
      severity="warning"
      :ack-text="bannerAcked ? '已确认告警' : '确认知悉'"
      @acknowledge="bannerAcked = true"
    />
  </div>

  <div v-else-if="name === 'UiSchemaFieldRow'" class="catalog-preview-stack">
    <UiSchemaFieldRow
      name="tenant_id"
      field-type="uuid"
      primary-key
      description="多租户隔离主键，索引分片键"
    />
    <UiSchemaFieldRow
      name="quota_limit"
      field-type="bigint"
      nullable
      description="月度软配额上限（空表示不限制）"
    />
  </div>

  <div v-else-if="name === 'UiScreenKpiHero'" class="catalog-preview-stack">
    <UiScreenKpiHero
      label="全网实时请求吞吐"
      value="42,860"
      suffix="req/s"
      delta="+12.4% 环比"
      delta-tone="success"
      footnote="统计周期：最近 5 分钟滑动窗口"
    />
  </div>

  <div v-else-if="name === 'UiScreenTickerList'" class="catalog-preview-stack">
    <UiScreenTickerList
      title="大屏实时动态流"
      :items="[
        { id: 'tk1', tag: 'DEPLOY', text: 'catalog-web 完成灰度切换', time: '22:04', tone: 'success' },
        { id: 'tk2', tag: 'QUOTA', text: '亚太节点自动扩容 +2 实例', time: '22:01', tone: 'info' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiTelemetryTile'" class="catalog-preview-stack">
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">
      <UiTelemetryTile
        label="显存利用率"
        :value="74.2"
        unit="%"
        severity="normal"
        range-hint="安全区间 0–85%"
        updated-at="2s 前"
      />
      <UiTelemetryTile
        label="队列积压"
        :value="128"
        unit="jobs"
        severity="warning"
        range-hint="阈值 100"
        updated-at="刚刚"
      />
    </div>
  </div>

  <!-- 5. media (13) -->
  <div v-else-if="name === 'UiAspectRatioPicker'" class="catalog-preview-stack">
    <UiAspectRatioPicker
      v-model="aspectRatio"
      label="输出画幅比例"
      :ratios="['1:1', '4:3', '16:9', '9:16', '21:9']"
    />
    <span class="small muted">当前画幅：{{ aspectRatio }}</span>
  </div>

  <div v-else-if="name === 'UiAssetMetaDrawer'" class="catalog-preview-stack">
    <UiAssetMetaDrawer
      title="hero-optical-render.webp"
      format="WEBP · Lossless"
      dimensions="2560 × 1440"
      file-size="428 KB"
      :attributes="[
        { key: '色彩空间', value: 'Display P3' },
        { key: '生成模型', value: 'Veo / Optics v3' },
      ]"
    />
  </div>

  <div v-else-if="name === 'UiAttachmentChip'" class="catalog-preview-stack">
    <div class="ui-actions">
      <UiAttachmentChip
        v-if="!attachmentRemoved"
        filename="design-tokens-v1.19.json"
        size-label="48 KB"
        removable
        @download="attachmentNote = '触发下载 design-tokens-v1.19.json'"
        @remove="attachmentRemoved = true"
      />
      <UiButton v-else size="sm" variant="ghost" @click="attachmentRemoved = false">
        恢复附件胶囊
      </UiButton>
    </div>
    <span v-if="attachmentNote" class="small muted">{{ attachmentNote }}</span>
  </div>

  <div v-else-if="name === 'UiCanvasToolbar'" class="catalog-preview-stack">
    <UiCanvasToolbar
      :zoom="canvasZoom"
      :mode="canvasMode"
      show-mode-switch
      @zoom-in="canvasZoom = $event"
      @zoom-out="canvasZoom = $event"
      @zoom-reset="canvasZoom = $event"
      @fit-view="canvasZoom = 100"
      @update:mode="canvasMode = $event"
    />
    <span class="small muted">模式：{{ canvasMode }} · 缩放：{{ canvasZoom }}%</span>
  </div>

  <div v-else-if="name === 'UiColorSwatchPicker'" class="catalog-preview-stack">
    <UiColorSwatchPicker
      v-model="swatchColor"
      label="主光场色板"
      :swatches="[
        { id: 'blue', label: '流璃蓝', hex: '#3b82f6' },
        { id: 'emerald', label: '翡翠绿', hex: '#10b981' },
        { id: 'amber', label: '琥珀金', hex: '#f59e0b' },
        { id: 'rose', label: '珊瑚红', hex: '#f43f5e' },
      ]"
    />
    <span class="small muted">选中色值：{{ swatchColor }}</span>
  </div>

  <div v-else-if="name === 'UiFormatConverterBar'" class="catalog-preview-stack">
    <UiFormatConverterBar
      v-model:target-format="convertFormat"
      source-name="showcase-demo.mov"
      :formats="['webp', 'mp4', 'webm', 'gif']"
      @convert="convertNote = `已创建转换任务：→ ${$event}`"
    />
    <span v-if="convertNote" class="small muted">{{ convertNote }}</span>
  </div>

  <div v-else-if="name === 'UiImageCompareSlider'" class="catalog-preview-stack">
    <UiImageCompareSlider
      v-model:split="compareSplit"
      before-label="原始基线"
      after-label="光学渲染"
      before-text="纯色静态表面，无环境高光与景深过渡"
      after-text="液态玻璃折射 + 动态边缘菲涅尔亮边"
    />
  </div>

  <div v-else-if="name === 'UiInboxMessageRow'" class="catalog-preview-stack">
    <UiInboxMessageRow
      id="msg-1"
      sender="安全巡检机器人"
      subject="本周双端组件齐平审计报告已生成"
      preview="Vue 与 React 共 247 个组件通过契约校验，0 项缺失导出。"
      received-at="10 分钟前"
      :unread="inboxUnread"
      @open="inboxUnread = false; inboxNote = '已打开并标记已读'"
    />
    <span v-if="inboxNote" class="small muted">{{ inboxNote }}</span>
  </div>

  <div v-else-if="name === 'UiLightboxModal'" class="catalog-preview-stack">
    <div class="ui-actions">
      <UiButton size="sm" variant="primary" @click="lightboxOpen = true">打开媒体灯箱预览</UiButton>
      <UiBadge :tone="lightboxOpen ? 'info' : 'neutral'">
        {{ lightboxOpen ? "灯箱已展开" : "点击触发模态" }}
      </UiBadge>
    </div>
    <UiLightboxModal
      v-model:open="lightboxOpen"
      title="光学液态玻璃渲染图"
      caption="支持点击遮罩或按 Escape 关闭"
    >
      <div
        style="
          padding: 28px 18px;
          border-radius: var(--ui-radius);
          background: radial-gradient(circle at 30% 30%, rgba(56, 189, 248, 0.35), transparent 65%), var(--ui-soft);
          text-align: center;
        "
      >
        <strong>2560 × 1440 · Display P3</strong>
        <p class="small muted" style="margin: 6px 0 0">真实模态灯箱预览画布</p>
      </div>
    </UiLightboxModal>
  </div>

  <div v-else-if="name === 'UiMediaGalleryGrid'" class="catalog-preview-stack">
    <UiMediaGalleryGrid
      v-model:selected-id="gallerySelectedId"
      label="资产素材网格"
      :items="[
        { id: 'm1', title: '玻璃光束背景', kind: 'image', meta: '2560×1440' },
        { id: 'm2', title: '交互录屏片段', kind: 'video', meta: '00:18' },
        { id: 'm3', title: '提示音效包', kind: 'audio', meta: '48kHz' },
      ]"
    />
    <span class="small muted">当前选中素材：{{ gallerySelectedId }}</span>
  </div>

  <div v-else-if="name === 'UiRichCardPreview'" class="catalog-preview-stack">
    <UiRichCardPreview
      title="AI Design System · 视觉工坊"
      summary="双端对齐的 Vue 3 + React 19 组件库，内置 10 套可切换视觉语言与 WebGL2 光学微交互。"
      domain="design-system.local"
      tag="DOCS"
    />
  </div>

  <div v-else-if="name === 'UiVerificationCodeCard'" class="catalog-preview-stack">
    <UiVerificationCodeCard
      service="企业统一身份认证"
      code="849206"
      expires-in="5 分钟内有效"
      sender="Auth Center"
    />
  </div>

  <div v-else-if="name === 'UiVideoMarkerBar'" class="catalog-preview-stack">
    <UiVideoMarkerBar
      duration-label="02:18"
      :active-marker-id="activeMarkerId"
      :markers="[
        { id: 'mk1', timeLabel: '00:14', label: '片头入场' },
        { id: 'mk2', timeLabel: '00:58', label: '主交互切换' },
        { id: 'mk3', timeLabel: '01:46', label: '状态收口' },
      ]"
      @jump="activeMarkerId = $event"
    />
    <span class="small muted">当前定位标记：{{ activeMarkerId }}</span>
  </div>
</template>
