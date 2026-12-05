<script setup lang="ts">
import { ref } from "vue";
import {
  UiPanel,
  UiInput,
  UiCombobox,
  UiSelect,
  UiSwitch,
  UiSeparator,
  UiButton,
  UiAvatar,
  UiDropdownMenu,
  UiBadge,
  UiProgress,
  UiTabs,
  UiCtaBand,
  UiSiteFooter,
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
  UiBentoGrid,
  useToast,
} from "@ai-design-system/ui";
import { ArrowRight, ArrowUpRight, MoreHorizontal } from "@lucide/vue";
import { catalogCounts } from "../catalog-meta";
import CatalogSearchPanel from "./CatalogSearchPanel.vue";
import {
  demoName,
  demoScope,
  demoEnabled,
  demoFieldError,
  demoSavedMessage,
  demoProgress,
  demoOptions,
  demoMenus,
  saveDemoSettings,
} from "./demo-state";

const emit = defineEmits<{ navigate: [view: string] }>();
const toast = useToast();
const selection = ref("team");
const segment = ref("month");
const holdResult = ref("");
const deLang = ref(false);
const ctaLayout = ref<"split" | "centered" | "banner">("split");
const ctaSurface = ref<"plain" | "tinted" | "contrast">("tinted");
const footerVariant = ref<"columns" | "minimal" | "wordmark">("columns");
const demoModel = ref("gpt-4o");
const demoRateMin = ref(20);
const demoRateMax = ref(80);
const footerColumns = [
  {
    title: "组件与资产",
    links: [
      { label: "核心控件", href: "#overview" },
      { label: "视觉与特效", href: "#assets" },
      { label: "AI 交互流", href: "#ai" },
    ],
  },
  {
    title: "设计与工程",
    links: [
      { label: "参考锁定（DESIGN.md）", href: "#install" },
      { label: "安全与合规", href: "#install" },
    ],
  },
];
const footerLegal = [
  { label: "MIT 许可", href: "#install" },
  { label: "隐私说明", href: "#install" },
];
const filterSearch = ref("");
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
const vueCount = catalogCounts.vue;
const reactCount = catalogCounts.react;
const totalCount = catalogCounts.total;
</script>

<template>
  <h2 class="ui-sr-only">核心交互总览</h2>
  <div class="overview-grid">
    <UiPanel
      color="blue"
      title="每个细节，都能带走"
      description="表单、导航和反馈，来自同一个组件包。"
    >
      <div class="form-stack">
        <UiInput v-model="demoName" label="工作空间名称" :error="demoFieldError" />
        <div class="two-fields">
          <UiCombobox
            v-model="selection"
            label="空间类型"
            :options="demoOptions"
          />
          <UiSelect
            v-model="demoScope"
            label="访问范围"
            :options="[
              { value: 'private', label: '仅成员' },
              { value: 'public', label: '公开可见' },
            ]"
          />
        </div>
        <UiSwitch v-model="demoEnabled" label="启用活动提醒" />
        <UiSeparator />
        <div class="ui-actions">
          <UiButton variant="primary" @click="saveDemoSettings">
            保存设置 <ArrowRight />
          </UiButton>
          <UiButton @click="emit('navigate', 'forms')">查看表单组件</UiButton>
        </div>
        <p v-if="demoSavedMessage" class="demo-result" role="status">
          {{ demoSavedMessage }}
        </p>
      </div>
    </UiPanel>
    <UiPanel color="violet">
      <div class="profile-row">
        <UiAvatar name="OHLAO" fallback="OHLAO" size="lg" color="violet" />
        <div>
          <strong>设计工作空间</strong>
          <p class="muted small">让界面跟随任务，而不是模板。</p>
        </div>
        <UiDropdownMenu
          :items="demoMenus"
          label="空间操作"
          @select="toast.notify({ title: '已选择：' + $event })"
        >
          <UiButton variant="ghost" aria-label="空间操作">
            <MoreHorizontal />
          </UiButton>
        </UiDropdownMenu>
      </div>
      <div class="metric-row">
        <span class="metric-number">{{ vueCount }}<span>个</span></span>
        <div>
          <UiBadge tone="success">Vue 导出</UiBadge>
          <p class="muted small">包含主题与通知提供器</p>
        </div>
      </div>
      <UiProgress label="演示用量" :value="demoProgress" color="blue" />
      <UiSeparator />
      <UiTabs
        v-model="segment"
        label="用量时段"
        variant="segment"
        :items="[
          { value: 'week', label: '本周' },
          { value: 'month', label: '本月' },
          { value: 'year', label: '本年' },
        ]"
      >
        <template #default="{ value }">
          <p class="muted small">
            {{ value === "week" ? "本周" : value === "month" ? "本月" : "本年" }}视图 · 组件交互示例
          </p>
        </template>
      </UiTabs>
      <div class="ui-actions">
        <UiButton
          @click="
            toast.notify({
              title: '通知示例',
              description: '重要结果仍应保留在页面中。',
              tone: 'success',
            })
          "
        >
          显示通知
        </UiButton>
        <UiButton variant="ghost" @click="emit('navigate', 'overlays')">
          试试弹层 <ArrowUpRight />
        </UiButton>
      </div>
    </UiPanel>
    <UiPanel
      title="结构几何与交互韧性"
      description="统一 32px 图标档位、同心圆角、首行垂直居中与长按/多语言自适应"
    >
      <div class="ui-concentric">
        <div class="ui-panel-inset">
          <div class="ui-media-list">
            <div class="ui-media-row">
              <span class="ui-color-icon" data-color="blue" data-size="lg">
                <ArrowRight />
              </span>
              <div class="ui-media-copy">
                <strong>共享组件与同心圆角</strong>
                <small>内圆角由外圆角减去容器内边距自动推导（--ui-inner-radius），行内图标始终对齐首行文字中心。</small>
              </div>
            </div>
            <div class="ui-media-row">
              <span class="ui-color-icon" data-color="teal" data-size="lg">
                <MoreHorizontal />
              </span>
              <div class="ui-media-copy">
                <strong>多语言与长按防误触</strong>
                <small>长译文按钮启用 block 自适应增高不裁切；高危清理动作支持按满 1200ms 才触发确认。</small>
              </div>
            </div>
          </div>
        </div>
        <div class="ui-actions" style="margin-top: var(--ui-space-3)">
          <UiButton
            variant="secondary"
            size="sm"
            @click="deLang = !deLang"
          >
            {{ deLang ? "切换中文标签" : "切换德语长译文" }}
          </UiButton>
          <UiButton
            variant="danger"
            :hold-duration="1200"
            @hold-confirm="holdResult = '已完成长按确认重置。'"
          >
            按住 1.2 秒清空草稿
          </UiButton>
        </div>
        <div style="margin-top: var(--ui-space-3)">
          <UiButton variant="primary" block @click="holdResult = deLang ? 'Herunterladen und lokale Einstellungen synchronisieren' : '同步当前设计变量'">
            {{ deLang ? "Herunterladen und lokale Design-Tokens sofort synchronisieren" : "邀请团队成员协同" }}
          </UiButton>
        </div>
        <p v-if="holdResult" class="demo-result" role="status">
          {{ holdResult }}
        </p>
      </div>
    </UiPanel>
    <UiPanel
      style="grid-column: 1 / -1"
      title="官网全链路：高转化 CTA 与站点页脚"
      description="遵循 60/30/10 配色角色、text-wrap: balance 排版平衡与语义化多栏响应式页脚"
    >
      <div class="form-stack">
        <div class="two-fields">
          <UiSelect
            v-model="ctaLayout"
            label="CTA 布局"
            :options="[
              { value: 'split', label: '左右分栏 (split)' },
              { value: 'centered', label: '居中聚焦 (centered)' },
              { value: 'banner', label: '紧凑横幅 (banner)' },
            ]"
          />
          <UiSelect
            v-model="ctaSurface"
            label="CTA 表面对比"
            :options="[
              { value: 'tinted', label: '柔和底色 (tinted)' },
              { value: 'plain', label: '纯净白底 (plain)' },
              { value: 'contrast', label: '高对比强调 (contrast)' },
            ]"
          />
        </div>
        <UiCtaBand
          eyebrow="DESIGN-FIRST WORKFLOW"
          title="先锁定真实产品规范，再交付一致组件"
          description="通过 ui brief 生成参考锁定与决策台账，直接映射当前主题色阶与语义组件。"
          note="支持桌面与窄屏自动堆叠，主次按钮不截断"
          :layout="ctaLayout"
          :surface="ctaSurface"
        >
          <template #meta>
            <UiBadge tone="info">60/30/10 角色分离</UiBadge>
            <UiBadge tone="success">双端 API 对齐</UiBadge>
          </template>
          <template #actions>
            <UiButton variant="primary" @click="emit('navigate', 'install')">
              获取接入配方 <ArrowRight />
            </UiButton>
            <UiButton variant="secondary" @click="emit('navigate', 'assets')">
              浏览动态背景
            </UiButton>
          </template>
        </UiCtaBand>
        <UiTabs
          v-model="footerVariant"
          label="页脚变体"
          variant="segment"
          :items="[
            { value: 'columns', label: '多栏导航' },
            { value: 'minimal', label: '极简底栏' },
            { value: 'wordmark', label: '超大品牌字标' },
          ]"
        />
        <UiSiteFooter
          brand="OHLao Craft UI"
          description="跨 Vue 与 React 的受控语义组件与视觉语言底座。"
          :columns="footerVariant === 'minimal' ? [] : footerColumns"
          :legal="footerLegal"
          copyright="© 2026 OHLao Craft UI · MIT"
          :wordmark="footerVariant === 'wordmark' ? 'OHLAO CRAFT UI' : undefined"
          :variant="footerVariant"
        />
      </div>
    </UiPanel>
    <UiPanel
      style="grid-column: 1 / -1"
      title="业务数据与移动端五态底部导航"
      description="UiStatCard、UiFilterBar、UiDateRangePicker 与西瓜同学五种形态 UiBottomNav（安全区与 44px 触控）"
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
            period="v1.0.0"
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
      style="grid-column: 1 / -1; min-width: 0; max-width: 100%"
      title="v1.5.0 通用工作套件与上下左右滑动条优化"
      description="展示 MaaS 模型网关、区间滑条，以及基于 Modern Web Guidance 打造的渐隐/高对比自适应双向滚动条"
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
          style="max-width: 100%; min-width: 0; max-height: 110px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius); padding: 10px"
        >
          <div style="min-width: 720px; display: grid; gap: 6px; font-size: 12px; color: var(--ui-muted)">
            <strong>双向精细滚动区（.ui-scroll-both · 上下左右均可独立滑动且锁定滑槽宽度）</strong>
            <span>Row 01 · OHLao Craft UI v1.8.0 — Gateway / Workbench / Governance / Billing / Media / Shell 通用组件套件已就绪。</span>
            <span>Row 02 · 自动适配深浅色模式与系统高对比度，防止页面整体横向溢出，保持 320px 移动端视口稳态。</span>
            <span>Row 03 · Scrollbar corner transparent fallback & scroll-gutter: stable.</span>
          </div>
        </div>
        <UiBentoGrid
          :tiles="[
            { id: 't1', title: `${vueCount} Vue 组件`, summary: '覆盖核心工作台、MaaS 网关、数据平台与多模态收件箱', tag: 'CORE/AI' },
            { id: 't2', title: `${reactCount} React 组件`, summary: '零新增三方运行时依赖，全量 Typed Props 与 SSR 齐平', tag: 'PARITY' },
          ]"
        />
      </div>
    </UiPanel>
    <CatalogSearchPanel @navigate="emit('navigate', $event)" />
  </div>
</template>
