<script setup lang="ts">
import { computed, ref } from "vue";
import {
  UiOrbitalMagnifier,
  UiLiquidGlassDock,
  UiProgressiveBlur,
  UiTaglineReveal,
  UiSiteFooter,
  UiDialog,
  UiButton,
  UiBadge,
  UiBentoGrid,
  UiSlotCounter,
  UiPricingTierCard,
  UiFeatureCompareTable,
  UiCtaBand,
  UiSlideToConfirm,
  UiQrCode,
  UiDynamicIsland,
  UiLiquidActionButton,
  UiPaginationDots,
  UiBookmarkToggle,
  type FooterColumn,
  type BentoTile,
  type FeatureCompareRow,
} from "@ai-design-system/ui";
import type { OpticalDockItem } from "@ai-design-system/effects";

const props = withDefaults(
  defineProps<{
    caseId: "apple" | "stripe" | "brutal-drop" | "ios-spatial";
    preview?: boolean;
  }>(),
  { preview: false },
);

const emit = defineEmits<{ action: [name: string] }>();

/* --- Apple · 流璃 · 光学产品画廊 --- */
const finishes = [
  { name: "月岩银", code: "LUMEN · SILVER", body: "微珠喷砂阳极氧化铝，反射率 41.6%" },
  { name: "深空钛", code: "LUMEN · TITANIUM", body: "五级拉丝钛金属外环，耐指纹疏油层" },
  { name: "冰川钴", code: "LUMEN · COBALT", body: "冷锻钴蓝玻璃背板，七层消光镀膜" },
] as const;

const finishIndex = ref(0);
const dockIndex = ref(0);
const specsOpen = ref(false);

const dockItems: OpticalDockItem[] = [
  { id: "optics", label: "非球面镜组" },
  { id: "home", label: "声学腔体" },
  { id: "search", label: "光线追迹" },
  { id: "settings", label: "桌面校准" },
];

const craftHighlights = [
  {
    eyebrow: "01 / 光学模组",
    title: "七片低色散非球面玻璃，边缘畸变低于 0.18%",
    detail: "独立悬浮镜筒吸收桌面微振，在阅读灯与正午自然光下维持均匀反差。",
  },
  {
    eyebrow: "02 / 声学结构",
    title: "双被动辐射器对称抵消谐振，底噪控制在 27.4 dBA",
    detail: "导音锥沿 360° 环形窄缝扩散，无需正对皇帝位即可获得清晰人声结像。",
  },
  {
    eyebrow: "03 / 镀膜校准",
    title: "纳米级氟化抗反射层，透光率提升至 98.7%",
    detail: "逐台写入出厂色温与频响补偿曲线，断电迁移后仍保留房间声学档案。",
  },
  {
    eyebrow: "04 / 连接制式",
    title: "单根 USB-C 一线供电与 24-bit / 96 kHz 无损传输",
    detail: "机身无外露螺丝，底部硅胶阻尼环稳固贴合胡桃木、岩板与金属台面。",
  },
] as const;

const currentHighlight = computed(() => craftHighlights[dockIndex.value] ?? craftHighlights[0]);

const appleFooterColumns: FooterColumn[] = [
  {
    title: "光学与声学",
    links: [
      { label: "LUMEN 01 台式终端", href: "#cases/apple" },
      { label: "非球面镜组白皮书", href: "#cases/apple" },
      { label: "房间声场自动标定", href: "#cases/apple" },
    ],
  },
  {
    title: "工艺与环境",
    links: [
      { label: "100% 再生铝材溯源", href: "#cases/apple" },
      { label: "模块化易拆解结构", href: "#cases/apple" },
      { label: "固件生命周期说明", href: "#cases/apple" },
    ],
  },
];

function selectFinish(index: number) {
  finishIndex.value = index;
  emit("action", `已切换镜身外观：${finishes[index].name}（${finishes[index].code}）`);
}

function onDockSelect(index: number, item: OpticalDockItem) {
  dockIndex.value = index;
  emit("action", `已聚焦工艺切面：${item.label}`);
}

/* --- Stripe · 织光 · 商业转化母版 --- */
const annual = ref(true);

const settlementVolume = computed(() => (annual.value ? 2846.35 : 1482.63));
const authRate = computed(() => (annual.value ? 99.64 : 99.42));

const stripeBentoTiles: BentoTile[] = [
  { id: "routing", title: "多收单行智能路由", tag: "99.64% 授权率", summary: "按响应延迟动态切流。" },
  { id: "hybrid-billing", title: "席位与用量混合计费", tag: "毫秒级计量", summary: "固定年费与 Token 超额统一出账。" },
  { id: "tax-compliance", title: "42 辖区税务计提", tag: "自动归档", summary: "按注册地计税并导出底稿。" },
  { id: "reconcile", title: "幂等回放与 T+1 平账", tag: "零差错账本", summary: "签名验真与流水去重。" },
];

const compareRows: FeatureCompareRow[] = [
  {
    feature: "全球收单币种与本地钱包",
    tiers: { 增长版: "36 种币种", 规模版: "135+ 币种与本地清算", 企业定制: "专属备付金账户" },
  },
  {
    feature: "混合订阅与按量阶梯计费",
    tiers: { 增长版: true, 规模版: true, 企业定制: true },
  },
  {
    feature: "多主体实时分账（Split Payouts）",
    tiers: { 增长版: false, 规模版: "最高 20 方分润", 企业定制: "不限层级与账期" },
  },
  {
    feature: "风控规则沙盒与争议举证自动化",
    tiers: { 增长版: "基础规则集", 规模版: "自定义特征权重", 企业定制: "独享模型实例" },
  },
];

function toggleCycle(isAnnual: boolean) {
  annual.value = isAnnual;
  emit(
    "action",
    isAnnual
      ? "已切换至年度合约测算：综合清结算费率下调 18.5%。"
      : "已切换至月度结算测算：按实际交易流水逐月出账。",
  );
}

function activateSandbox(sourceLabel: string) {
  emit("action", `已在本地生成沙盒清结算账本（来源：${sourceLabel}），未发起真实扣款。`);
}

const brutalReserved = ref(false);
const brutalPassUrl = ref("https://drop.pop-studio.example/ticket/POP-042");
const spatialPage = ref(1);
const spatialLiked = ref(false);
</script>

<template>
  <article v-if="caseId === 'apple'" class="case-apple-root">
    <div class="case-apple-sticky-shell">
      <header class="case-apple-header">
        <div class="case-brand-cluster">
          <strong>LUMEN / 01</strong>
          <span>桌面光学取景与全向声学终端</span>
        </div>
        <div class="case-inline-actions">
          <UiBadge tone="info">{{ finishes[finishIndex].name }}</UiBadge>
          <UiButton size="sm" variant="secondary" @click="specsOpen = true">
            精密规格
          </UiButton>
        </div>
      </header>
    </div>

    <section class="case-apple-hero">
      <span class="case-kicker">OPTICAL ACOUSTICS · EDITION 04</span>
      <h2>通透见微，静置生光。</h2>
      <p class="case-apple-lead">
        {{ finishes[finishIndex].body }}
      </p>

      <div class="case-apple-stage-wrap">
        <UiProgressiveBlur
          direction="bottom"
          :blur-px="16"
          :height="56"
          label="光学舞台底部渐进景深羽化"
        >
          <UiOrbitalMagnifier
            :title="finishes[finishIndex].code"
            :paused="preview"
            label="LUMEN 01 轨道光学放大舞台"
          />
        </UiProgressiveBlur>
      </div>

      <div class="case-swatch-bar" role="group" aria-label="镜身材质与配色">
        <button
          v-for="(item, idx) in finishes"
          :key="item.name"
          type="button"
          :aria-pressed="finishIndex === idx"
          @click="selectFinish(idx)"
        >
          <i :data-finish="idx" aria-hidden="true" />
          <span>{{ item.name }}</span>
        </button>
      </div>
    </section>

    <section class="case-apple-tagline-section" aria-label="核心工艺理念">
      <UiTaglineReveal
        text="七片低色散非球面镜组与一体成型阳极铝声学腔体精密同轴，在 27.4 分贝静谧底噪之上重现每一次呼吸与泛音细节。"
        max-width="680px"
        :progress="preview ? 1 : undefined"
        label="LUMEN 核心工艺理念"
      />
    </section>

    <section v-if="!preview" class="case-apple-dock-section" aria-label="光学工艺切面导览">
      <article class="case-apple-detail-card">
        <span class="case-kicker">{{ currentHighlight.eyebrow }}</span>
        <h3>{{ currentHighlight.title }}</h3>
        <p>{{ currentHighlight.detail }}</p>
      </article>

      <div class="case-apple-dock-frame">
        <UiLiquidGlassDock
          :items="dockItems"
          :active-index="dockIndex"
          :paused="preview"
          :auto-cycle="!preview"
          label="LUMEN 光学切面悬浮 Dock"
          @select="onDockSelect"
        />
      </div>
    </section>

    <UiSiteFooter
      v-if="!preview"
      brand="LUMEN Atelier"
      description="工业与光学版式演绎"
      :columns="appleFooterColumns"
      copyright="© 2026 LUMEN Design Study · 基于自有语义 Token 构建"
      variant="columns"
      label="产品画廊页脚"
    />

    <UiDialog
      v-if="!preview"
      v-model:open="specsOpen"
      title="LUMEN / 01 技术规格"
      description="光学画廊规格参数"
    >
      <dl class="case-specs">
        <div>
          <dt>外形尺寸</dt>
          <dd>164 × 164 × 82 mm（整机净重 618 g）</dd>
        </div>
        <div>
          <dt>当前选配外观</dt>
          <dd>{{ finishes[finishIndex].name }} · {{ finishes[finishIndex].code }}</dd>
        </div>
        <div>
          <dt>镜组与镀膜</dt>
          <dd>7 片非球面低色散玻璃 · 98.7% 透光率</dd>
        </div>
        <div>
          <dt>本底噪声</dt>
          <dd>27.4 dBA（1 米消声室实测标定）</dd>
        </div>
      </dl>
    </UiDialog>
  </article>

  <article v-else-if="caseId === 'stripe'" class="case-stripe-root">
    <header class="case-stripe-header">
      <div class="case-brand-cluster">
        <strong>weave.pay</strong>
        <span>全球订阅计费与多方实时清结算底座</span>
      </div>
      <UiBadge tone="success">清结算 P99 42.8 ms</UiBadge>
    </header>

    <section class="case-stripe-hero">
      <div class="case-stripe-mesh" aria-hidden="true" />
      <div class="case-stripe-offer">
        <span class="case-kicker">UNIFIED REVENUE LEDGER</span>
        <h2>一套复式账本，接通跨境收单与自动分账。</h2>
        <div class="case-stripe-primary-cta">
          <UiButton variant="primary" @click="activateSandbox('首屏主行动')">
            立即开通沙盒账本 →
          </UiButton>
          <span class="case-stripe-cta-note">含完整测试卡库与 Webhook 回放器 · 免绑卡</span>
        </div>
      </div>

      <aside class="case-stripe-telemetry" aria-label="实时清结算业务读数">
        <div class="case-line">
          <span class="case-kicker">LIVE LEDGER SNAPSHOT</span>
          <div class="case-segment" role="group" aria-label="结算测算周期">
            <button
              type="button"
              :aria-pressed="!annual"
              @click="toggleCycle(false)"
            >
              月度结算
            </button>
            <button
              type="button"
              :aria-pressed="annual"
              @click="toggleCycle(true)"
            >
              年度合约
            </button>
          </div>
        </div>

        <div class="case-stripe-counter-box">
          <span class="case-counter-label">当期清结算净额（折算人民币）</span>
          <div class="case-counter-value">
            <UiSlotCounter
              :value="settlementVolume"
              :decimals="2"
              prefix="¥ "
              suffix=" 万"
              label="当期清结算净额"
            />
          </div>
          <small>较上周期净增 +14.68% · 汇兑点差均值 0.37%</small>
        </div>

        <div class="case-stripe-submetrics">
          <div>
            <span>智能路由授权率</span>
            <strong>
              <UiSlotCounter
                :value="authRate"
                :decimals="2"
                suffix="%"
                label="智能路由授权率"
              />
            </strong>
          </div>
          <div>
            <span>拒付自动拦截率</span>
            <strong>94.82%</strong>
          </div>
          <div>
            <span>T+1 自动平账率</span>
            <strong>99.97%</strong>
          </div>
        </div>
      </aside>
    </section>

    <section v-if="!preview" class="case-stripe-section">
      <div class="case-section-head">
        <h3>围绕真实资金流构建的四项基础设施</h3>
        <span>按模块独立接入，共享同一套客户与账单主键</span>
      </div>
      <UiBentoGrid :tiles="stripeBentoTiles" label="清结算核心能力矩阵" />
    </section>

    <section v-if="!preview" class="case-stripe-section">
      <div class="case-section-head">
        <h3>透明阶梯定价与能力边界</h3>
        <span>{{ annual ? "当前展示年付合约折算月费（省 18.5%）" : "当前展示按月灵活结算标准价" }}</span>
      </div>

      <div class="case-stripe-tiers">
        <UiPricingTierCard
          name="增长版 Growth"
          :price="annual ? '¥1,580' : '¥1,940'"
          period="/ 月 + 0.45% 清算费"
          description="跨境 SaaS 与数字内容团队"
          :features="[
            '36 种收单币种与主流电子钱包',
            '固定订阅 + API 用量阶梯混合出账',
            '标准 Webhook 签名与幂等回放队列',
          ]"
          cta-label="试用增长版沙盒"
          @select="activateSandbox('增长版 Growth')"
        />
        <UiPricingTierCard
          name="规模版 Scale"
          :price="annual ? '¥4,680' : '¥5,740'"
          period="/ 月 + 0.28% 清算费"
          description="多区域分润与税务合规平台"
          :features="[
            '135+ 币种智能收单路由（+1.83% 授权率）',
            '最高 20 方实时分账与灵活账期冻结',
            '42 个税务辖区增值税自动计提与报表导出',
          ]"
          recommended
          cta-label="开通规模版沙盒"
          @select="activateSandbox('规模版 Scale')"
        />
      </div>

      <UiFeatureCompareTable
        :tier-names="['增长版', '规模版', '企业定制']"
        :rows="compareRows"
        label="清结算方案能力对比表"
      />
    </section>

    <div v-if="!preview" class="case-stripe-cta-wrap">
      <UiCtaBand
        eyebrow="DETERMINISTIC SANDBOX"
        title="15 分钟内在本地跑通第一笔跨境分账与税务回单"
        description="沙盒争议、退款与跨币种状态机"
        note="支持 Node.js、Go 与 Python 类型安全 SDK"
        layout="split"
        surface="contrast"
        label="开通沙盒行动区"
      >
        <template #actions>
          <UiButton variant="primary" @click="activateSandbox('底部收口横幅')">
            生成本地沙盒密钥 →
          </UiButton>
        </template>
      </UiCtaBand>
    </div>
  </article>

  <article v-else-if="caseId === 'brutal-drop'" class="case-stripe-shell" style="padding: 28px">
    <section class="case-stripe-hero">
      <div class="case-stripe-hero-copy">
        <span class="case-pill">波普 · 粗野扁平 · BATCH #042</span>
        <h1>420 台联名机械音箱 · 线下扫码快闪发售</h1>
        <p>
          高对比 2px 粗黑边界与零模糊硬偏移按压感，结合防误触右滑确认与本地生成的 ISO 二维码门票凭证。
        </p>
        <div class="form-stack" style="max-width: 420px; margin-top: 16px">
          <UiSlideToConfirm
            v-model="brutalReserved"
            label="向右滑动锁定发售名额"
            confirmed-label="名额已锁定 ✓ POP-042"
            @confirm="emit('action', '波普联名发售名额已锁定：POP-042')"
            @reset="emit('action', '已重置波普预订资格')"
          />
        </div>
      </div>

      <aside class="case-stripe-metric-stack" style="display: grid; justify-items: center; gap: 12px">
        <UiQrCode :value="brutalPassUrl" :size="152" :scanline="true" caption="线下快闪核验二维码（离线真解码）" />
        <UiBadge :tone="brutalReserved ? 'success' : 'warning'">
          {{ brutalReserved ? "核销凭据已生效" : "等待滑块锁定名额" }}
        </UiBadge>
      </aside>
    </section>

    <section v-if="!preview" class="case-stripe-section">
      <UiBentoGrid
        label="波普发售规格矩阵"
        :columns="3"
        :tiles="[
          { id: 'chassis', title: 'CNC 阳极黄铝合金外壳', tag: 'POP YELLOW', summary: '2.4mm 加厚腔体配实体拨杆与物理机械滚轮。' },
          { id: 'auth', title: '一机一码防黄牛凭证', tag: 'OFFLINE QR', summary: '前端零依赖实时生成核验矩阵，断网环境仍可扫码核销。' },
          { id: 'warranty', title: '两年整机直接换新', tag: 'STAMP SUPPORT', summary: '顺丰上门取件直换，免排队检测等待。' },
        ]"
      />
    </section>
  </article>

  <article v-else class="case-apple-shell" style="padding: 28px">
    <section class="case-apple-hero">
      <div class="case-apple-pill-row">
        <span class="case-pill">液态 · 流体光学 · SPATIAL DECK</span>
        <UiBadge tone="accent">第 {{ spatialPage + 1 }} / 4 声道</UiBadge>
      </div>
      <h1>沉浸声场与胶囊控制中心</h1>
      <p class="case-apple-lead">
        轻盈半透明悬浮胶囊承接实时运行状态，叠加高光动作按钮与弹性分页指示点。
      </p>

      <div style="display: grid; gap: 16px; justify-items: center; margin-top: 12px">
        <UiDynamicIsland
          status="live"
          title="空间母带 · 无损串流中"
          subtitle="24-bit / 96 kHz · 自适应降噪开启"
          default-expanded
        >
          <template #detail>当前正在播放第 {{ spatialPage + 1 }} 章节，支持方向键或圆点切换。</template>
          <template #actions>
            <UiLiquidActionButton size="sm" variant="primary" @click="emit('action', '切换空间音频校准方案')">
              应用声场校准
            </UiLiquidActionButton>
            <UiBookmarkToggle v-model="spatialLiked" icon="star" label="设为常用" :count="38" />
          </template>
        </UiDynamicIsland>

        <UiPaginationDots v-model="spatialPage" :total="4" label="空间音频章节" />
      </div>

      <div class="case-spatial-metrics">
        <div class="case-spatial-card">
          <span>当前声场通道</span>
          <strong>CH-0{{ spatialPage + 1 }} · {{ ['前置全景声', '环绕声像', '天空声道', '低频共振'][spatialPage] }}</strong>
          <small>声学相位校准误差 &lt; 0.12 ms</small>
        </div>
        <div class="case-spatial-card">
          <span>采样与动态范围</span>
          <strong>96 kHz / 24-bit</strong>
          <small>SNR 124 dB · 自适应耳道补偿</small>
        </div>
        <div class="case-spatial-card">
          <span>空间追踪模式</span>
          <strong>{{ spatialLiked ? '已锁定个人声场' : '实时头部追踪' }}</strong>
          <small>超低延迟光学陀螺仪融合</small>
        </div>
      </div>
    </section>
  </article>
</template>
