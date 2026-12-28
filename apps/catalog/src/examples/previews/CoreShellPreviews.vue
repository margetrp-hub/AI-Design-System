<script lang="ts">
export const HANDLED_NAMES = [
  "UiAsyncState",
  "UiBottomNav",
  "UiBulkActionBar",
  "UiChangelogList",
  "UiChartCard",
  "UiCommand",
  "UiDateRangePicker",
  "UiDialog",
  "UiDrawer",
  "UiDropdownMenu",
  "UiErrorPage",
  "UiFaqAccordion",
  "UiFeatureCompareTable",
  "UiFilePicker",
  "UiFilterBar",
  "UiFoldedNote",
  "UiKeyValueEditor",
  "UiLayout",
  "UiLocaleSwitcher",
  "UiMobileSheet",
  "UiNotificationCenter",
  "UiPanel",
  "UiResizable",
  "UiSettingsSection",
  "UiShortcutHelpDialog",
  "UiSidebarNav",
  "UiSiteFooter",
  "UiTable",
  "UiTestimonialCard",
  "UiTheme",
  "UiToastProvider",
  "UiViewportFrame",
  "UiWizardShell",
] as const;
</script>

<script setup lang="ts">
import { ref } from "vue";
import {
  UiAsyncState,
  UiBadge,
  UiBottomNav,
  BOTTOM_NAV_KINETIC_VARIANTS,
  UiBulkActionBar,
  UiButton,
  UiChangelogList,
  UiChartCard,
  UiCommand,
  UiDateRangePicker,
  UiDialog,
  UiDrawer,
  UiDropdownMenu,
  UiErrorPage,
  UiFaqAccordion,
  UiFeatureCompareTable,
  UiFilePicker,
  UiFilterBar,
  UiFoldedNote,
  UiKeyValueEditor,
  UiLayout,
  UiLocaleSwitcher,
  UiMobileSheet,
  UiNotificationCenter,
  UiPanel,
  UiResizable,
  UiSelect,
  UiSettingsSection,
  UiShortcutHelpDialog,
  UiSidebarNav,
  UiSiteFooter,
  UiSwitch,
  UiTable,
  UiTabs,
  UiTestimonialCard,
  UiTheme,
  UiToastProvider,
  UiViewportFrame,
  UiWizardShell,
  type ActiveFilterChip,
  type BottomNavItem,
  type BottomNavSecondaryItem,
  type BottomNavVariant,
  type CategoryColor,
  type ChangelogEntry,
  type ChartLegendItem,
  type DateRangePreset,
  type DesignStyle,
  type FaqItem,
  type FeatureCompareRow,
  type FooterColumn,
  type FooterLink,
  type KeyValueEntry,
  type LayoutPattern,
  type Mode,
  type NotificationEntry,
  type Palette,
  type ShortcutBinding,
  type SidebarNavItem,
  type UiLocale,
  type UiMenuItem,
  type WizardStep,
} from "@ai-design-system/ui";

defineProps<{ name: string }>();

// UiAsyncState
const asyncStatus = ref<"idle" | "pending" | "refreshing" | "success" | "error" | "cancelled">("refreshing");
const asyncProgress = ref(64);
const asyncActionNote = ref("");

// UiBottomNav
const bottomNavVariant = ref<BottomNavVariant>("expand-pill");
const bottomNavActive = ref("home");
const bottomNavHint = ref("点击切换底部导航项");
const bottomNavClassicModes: ReadonlyArray<{ value: BottomNavVariant; label: string }> = [
  { value: "minimal", label: "极简" },
  { value: "floating", label: "悬浮" },
  { value: "grouped", label: "胶囊" },
  { value: "indicator", label: "指示线" },
  { value: "expandable", label: "展开" },
];
const bottomNavItems: BottomNavItem[] = [
  { id: "home", label: "首页", icon: "home" },
  { id: "explore", label: "发现", icon: "sparkles", badge: true },
  { id: "inbox", label: "消息", icon: "message", badge: "3" },
  { id: "fav", label: "收藏", icon: "bookmark" },
  { id: "mine", label: "我的", icon: "user" },
];
const bottomNavSecondary: BottomNavSecondaryItem[] = [
  { id: "sync", label: "同步配置" },
  { id: "cache", label: "清理缓存", danger: true },
];

// UiBulkActionBar
const bulkSelected = ref(4);
const bulkNote = ref("");

// UiChangelogList
const changelogEntries: ChangelogEntry[] = [
  { version: "v1.17.0", date: "2026-12-07", tag: "FEAT", summary: "7 层主题与真机预览齐平。" },
  { version: "v1.16.2", date: "2026-11-28", tag: "FIX", summary: "窄屏留白与高对比映射。" },
];

// UiChartCard
const chartMode = ref<"ready" | "loading" | "empty" | "error">("ready");
const chartLegend: ChartLegendItem[] = [
  { label: "成功率", color: "var(--ui-category-blue-solid)" },
  { label: "缓存命中", color: "var(--ui-category-teal-solid)" },
];

// UiCommand & UiDropdownMenu
const commandOpen = ref(false);
const commandSelected = ref("");
const commandItems: UiMenuItem[] = [
  { id: "new-space", label: "新建工作空间", shortcut: "⌘N" },
  { id: "switch-theme", label: "切换光学主题", shortcut: "⌘T" },
  { id: "export-tokens", label: "导出 Token 规范", shortcut: "⌘E" },
  { id: "danger-reset", label: "重置本地草稿", danger: true, separator: true },
];
const dropdownSelected = ref("");

// UiDateRangePicker
const rangeStart = ref("2026-12-01");
const rangeEnd = ref("2026-12-07");
const datePresets: DateRangePreset[] = [
  { id: "7d", label: "近 7 天", start: "2026-12-01", end: "2026-12-07" },
  { id: "30d", label: "近 30 天", start: "2026-11-08", end: "2026-12-07" },
];

// UiDialog & UiDrawer
const dialogOpen = ref(false);
const dialogSaved = ref(false);
const drawerOpen = ref(false);
const drawerSide = ref<"right" | "bottom">("right");

// UiErrorPage
const errorCode = ref<string | number>("503");
const errorStatus = ref("");

// UiFaqAccordion
const faqItems: FaqItem[] = [
  { id: "f1", question: "是否支持按单个视觉语言按需打包？", answer: "支持通过 @ai-design-system/styles/languages/<name>.css 独立引入。" },
  { id: "f2", question: "Vue 3 与 React 19 接口是否对齐？", answer: "双端共享同一套 CSS Token 与交互契约，并经过脚本自动门禁校验。" },
];

// UiFeatureCompareTable
const compareTiers = ["基础版", "专业版", "企业版"];
const compareRows: FeatureCompareRow[] = [
  { feature: "10 套视觉语言", tiers: { 基础版: true, 专业版: true, 企业版: true } },
  { feature: "光学液态折射", tiers: { 基础版: false, 专业版: true, 企业版: true } },
  { feature: "私有网关审计", tiers: { 基础版: false, 专业版: "配额", 企业版: true } },
];

// UiFilePicker
const pickedFiles = ref<File[]>([]);
const fileRejectMsg = ref("");

// UiFilterBar
const filterSearch = ref("");
const activeFilters = ref<ActiveFilterChip[]>([
  { id: "env", label: "环境", value: "生产" },
  { id: "lang", label: "风格", value: "ios" },
]);
function removeFilter(id: string) {
  activeFilters.value = activeFilters.value.filter((f) => f.id !== id);
}
function resetFilters() {
  activeFilters.value = [
    { id: "env", label: "环境", value: "生产" },
    { id: "lang", label: "风格", value: "ios" },
  ];
}

// UiFoldedNote
const foldedOpen = ref(false);

// UiKeyValueEditor
const kvEntries = ref<KeyValueEntry[]>([
  { id: "kv1", key: "API_TIMEOUT", value: "3000ms" },
  { id: "kv2", key: "GATEWAY_KEY", value: "sk-demo-8821", masked: true },
]);

// UiLayout
const layoutPattern = ref<LayoutPattern>("sidebar");

// UiLocaleSwitcher
const localeVal = ref<UiLocale>("zh-CN");
const localeVariant = ref<"segmented" | "select" | "pill">("segmented");

// UiMobileSheet
const sheetOpen = ref(false);
const sheetNote = ref("");

// UiNotificationCenter
const notifications = ref<NotificationEntry[]>([
  { id: "n1", title: "网关路由已切换", body: "主节点延迟稳定在 18ms", time: "2 分钟前", unread: true },
  { id: "n2", title: "令牌审计完成", body: "全部 6 套主题对比度通过校验", time: "1 小时前", unread: false },
]);
function markAllRead() {
  notifications.value = notifications.value.map((n) => ({ ...n, unread: false }));
}
function selectNotification(id: string) {
  notifications.value = notifications.value.map((n) => (n.id === id ? { ...n, unread: false } : n));
}

// UiPanel
const panelColor = ref<CategoryColor>("blue");

// UiSettingsSection
const settingsSync = ref(true);
const settingsDensity = ref("comfortable");

// UiShortcutHelpDialog
const shortcutOpen = ref(false);
const shortcutBindings: ShortcutBinding[] = [
  { action: "聚焦全局搜索", keys: ["/"] },
  { action: "打开快捷命令", keys: ["Ctrl", "K"] },
  { action: "切换深浅外观", keys: ["Alt", "D"] },
];

// UiSidebarNav
const sidebarActive = ref("overview");
const sidebarItems: SidebarNavItem[] = [
  { id: "overview", label: "运行概览" },
  { id: "routes", label: "路由规则", badge: 4 },
  { id: "audit", label: "审计日志", badge: "NEW" },
];

// UiSiteFooter
const footerVariant = ref<"columns" | "minimal" | "wordmark">("columns");
const footerCols: FooterColumn[] = [
  { title: "产品", links: [{ label: "核心组件", href: "#overview" }, { label: "光学引擎", href: "#glass" }] },
  { title: "规范", links: [{ label: "Tokens 指南", href: "#install" }] },
];
const footerLegal: FooterLink[] = [{ label: "MIT 许可", href: "#install" }];

// UiTable
const tableRows = [
  { id: "t1", service: "gateway-edge", region: "ap-east", status: "健康" },
  { id: "t2", service: "inference-v3", region: "us-west", status: "扩容中" },
  { id: "t3", service: "embed-worker", region: "eu-central", status: "健康" },
];

// UiTheme
const previewDesign = ref<DesignStyle>("ios");
const previewMode = ref<Mode>("light");
const previewPalette = ref<Palette>("ios");
const previewSwitch = ref(true);

// UiViewportFrame
const viewportSrc =
  "data:text/html;charset=utf-8," +
  encodeURIComponent(
    "<!doctype html><html><body style='margin:0;padding:24px;font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a'><h2 style='margin:0 0 8px'>视口画布样例</h2><p style='margin:0;color:#475569'>支持 390px 手机到 1920px 宽屏缩放与辅助网格。</p></body></html>",
  );

// UiWizardShell
const wizardStep = ref(0);
const wizardFinished = ref(false);
const wizardSteps: WizardStep[] = [
  { id: "step1", title: "选择底座" },
  { id: "step2", title: "配置令牌" },
  { id: "step3", title: "确认发布" },
];
</script>

<template>
  <div v-if="name === 'UiAsyncState'" class="catalog-preview-stack">
    <UiTabs
      v-model="asyncStatus"
      label="异步状态切换"
      variant="segment"
      :items="[
        { value: 'pending', label: '加载' },
        { value: 'refreshing', label: '刷新' },
        { value: 'success', label: '成功' },
        { value: 'error', label: '失败' },
      ]"
    />
    <UiAsyncState
      :status="asyncStatus"
      label="配置同步"
      :progress="asyncProgress"
      :retain-content="asyncStatus === 'refreshing'"
      cancellable
      @retry="asyncStatus = 'success'; asyncActionNote = '已触发重试'"
      @cancel="asyncStatus = 'cancelled'; asyncActionNote = '已取消当前任务'"
    >
      <div style="padding: 8px 10px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius)">
        <strong>最新配置摘要</strong>
        <div class="small muted">477 项双端组件映射已校验</div>
      </div>
    </UiAsyncState>
    <span v-if="asyncActionNote" class="small muted">{{ asyncActionNote }}</span>
  </div>

  <div v-else-if="name === 'UiBottomNav'" class="catalog-preview-stack">
    <div style="display: flex; flex-wrap: wrap; gap: 6px" role="group" aria-label="10 款动效底栏切换">
      <UiButton
        v-for="v in BOTTOM_NAV_KINETIC_VARIANTS"
        :key="v.id"
        size="sm"
        :variant="bottomNavVariant === v.id ? 'primary' : 'secondary'"
        :aria-pressed="bottomNavVariant === v.id"
        @click="bottomNavVariant = v.id; bottomNavHint = `${v.index} · ${v.name}`"
      >
        {{ v.index }} {{ v.name }}
      </UiButton>
    </div>
    <div style="display: flex; flex-wrap: wrap; gap: 6px" role="group" aria-label="5 款经典底栏切换">
      <UiButton
        v-for="c in bottomNavClassicModes"
        :key="c.value"
        size="sm"
        :variant="bottomNavVariant === c.value ? 'primary' : 'ghost'"
        :aria-pressed="bottomNavVariant === c.value"
        @click="bottomNavVariant = c.value; bottomNavHint = `经典 · ${c.label}`"
      >
        {{ c.label }}
      </UiButton>
    </div>
    <div style="max-width: 420px; width: 100%; padding: 14px 4px 4px">
      <UiBottomNav
        v-model="bottomNavActive"
        :items="bottomNavItems"
        :variant="bottomNavVariant"
        primary-action-label="+"
        :secondary-items="bottomNavSecondary"
        @primary-action="bottomNavHint = '触发主悬浮按钮'"
        @select-secondary="bottomNavHint = `选择次级操作：${$event}`"
      />
    </div>
    <span class="small muted">当前：{{ bottomNavVariant }} · 选中：{{ bottomNavActive }} · {{ bottomNavHint }}</span>
  </div>

  <div v-else-if="name === 'UiBulkActionBar'" class="catalog-preview-stack">
    <UiBulkActionBar :selected-count="bulkSelected" @clear="bulkSelected = 0">
      <UiButton size="sm" variant="primary" @click="bulkNote = `已批量发布 ${bulkSelected} 项`">
        批量发布
      </UiButton>
    </UiBulkActionBar>
    <div class="ui-actions">
      <UiButton size="sm" variant="secondary" @click="bulkSelected = 4; bulkNote = ''">
        恢复勾选 4 项
      </UiButton>
      <span v-if="bulkNote" class="small muted">{{ bulkNote }}</span>
    </div>
  </div>

  <div v-else-if="name === 'UiChangelogList'" class="catalog-preview-stack">
    <UiChangelogList title="最近版本记录" :entries="changelogEntries" />
  </div>

  <div v-else-if="name === 'UiChartCard'" class="catalog-preview-stack">
    <UiTabs
      v-model="chartMode"
      label="图表状态"
      variant="segment"
      :items="[
        { value: 'ready', label: '有数据' },
        { value: 'loading', label: '加载中' },
        { value: 'empty', label: '空态' },
        { value: 'error', label: '错误' },
      ]"
    />
    <UiChartCard
      title="API 调用分布"
      subtitle="近 7 日实时采样"
      :loading="chartMode === 'loading'"
      :empty="chartMode === 'empty'"
      :error="chartMode === 'error' ? '指标流暂时不可用，请重试。' : undefined"
      :legend="chartLegend"
      @retry="chartMode = 'ready'"
    >
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; align-items: end; height: 84px">
        <div style="height: 52%; background: var(--ui-category-blue-solid); border-radius: 5px" />
        <div style="height: 80%; background: var(--ui-category-blue-solid); border-radius: 5px" />
        <div style="height: 66%; background: var(--ui-category-teal-solid); border-radius: 5px" />
        <div style="height: 94%; background: var(--ui-category-teal-solid); border-radius: 5px" />
      </div>
    </UiChartCard>
  </div>

  <div v-else-if="name === 'UiCommand'" class="catalog-preview-stack">
    <div class="ui-actions" style="justify-content: space-between">
      <UiCommand v-model:open="commandOpen" :items="commandItems" @select="commandSelected = $event">
        <template #trigger>
          <UiButton size="sm" variant="primary" @click="commandOpen = true">打开命令面板</UiButton>
        </template>
      </UiCommand>
      <span class="small muted">
        {{ commandSelected ? `已执行：${commandSelected}` : "点击打开或搜索命令" }}
      </span>
    </div>
  </div>

  <div v-else-if="name === 'UiDateRangePicker'" class="catalog-preview-stack">
    <UiDateRangePicker
      v-model:start="rangeStart"
      v-model:end="rangeEnd"
      label="统计时间窗口"
      :presets="datePresets"
    />
    <span class="small muted">当前区间：{{ rangeStart }} 至 {{ rangeEnd }}</span>
  </div>

  <div v-else-if="name === 'UiDialog'" class="catalog-preview-stack">
    <div class="ui-actions" style="justify-content: space-between">
      <UiDialog
        v-model:open="dialogOpen"
        title="发布网关配置"
      >
        <template #trigger>
          <UiButton size="sm" variant="primary">打开模态弹窗</UiButton>
        </template>
        <p class="small muted" style="margin: 0">无中断灰度切换。</p>
        <template #footer>
          <UiButton size="sm" variant="ghost" @click="dialogOpen = false">取消</UiButton>
          <UiButton size="sm" variant="primary" @click="dialogSaved = true; dialogOpen = false">
            确认发布
          </UiButton>
        </template>
      </UiDialog>
      <span class="small muted">{{ dialogSaved ? "已确认发布" : "点击打开弹窗" }}</span>
    </div>
  </div>

  <div v-else-if="name === 'UiDrawer'" class="catalog-preview-stack">
    <div class="ui-actions" style="justify-content: space-between">
      <UiTabs
        v-model="drawerSide"
        label="抽屉方向"
        variant="segment"
        :items="[
          { value: 'right', label: '右侧滑出' },
          { value: 'bottom', label: '底部弹出' },
        ]"
      />
      <UiDrawer
        v-model:open="drawerOpen"
        :side="drawerSide"
        title="节点检查抽屉"
      >
        <template #trigger>
          <UiButton size="sm" variant="primary">打开抽屉</UiButton>
        </template>
        <p class="small muted" style="margin: 0">Esc 关闭并归还焦点。</p>
        <template #footer>
          <UiButton size="sm" variant="primary" @click="drawerOpen = false">完成关闭</UiButton>
        </template>
      </UiDrawer>
    </div>
  </div>

  <div v-else-if="name === 'UiDropdownMenu'" class="catalog-preview-stack">
    <div class="ui-actions" style="justify-content: space-between">
      <UiDropdownMenu :items="commandItems" label="快捷操作菜单" @select="dropdownSelected = $event">
        <UiButton size="sm" variant="secondary">打开下拉菜单 ▾</UiButton>
      </UiDropdownMenu>
      <span class="small muted">
        {{ dropdownSelected ? `已选择：${dropdownSelected}` : "支持键盘方向键导航" }}
      </span>
    </div>
  </div>

  <div v-else-if="name === 'UiErrorPage'" class="catalog-preview-stack">
    <div class="ui-actions">
      <UiButton size="sm" :variant="errorCode === '404' ? 'primary' : 'ghost'" @click="errorCode = '404'">
        404
      </UiButton>
      <UiButton size="sm" :variant="errorCode === '503' ? 'primary' : 'ghost'" @click="errorCode = '503'">
        503
      </UiButton>
    </div>
    <UiErrorPage
      :code="errorCode"
      :title="errorCode === '404' ? '页面未找到' : '服务暂不可用'"
      description="请检查路径或点击重试"
      @home="errorStatus = '点击了返回首页'"
      @retry="errorStatus = '点击了重试加载'"
    />
    <span v-if="errorStatus" class="small muted">{{ errorStatus }}</span>
  </div>

  <div v-else-if="name === 'UiFaqAccordion'" class="catalog-preview-stack">
    <UiFaqAccordion title="常见问题速查" :items="faqItems" />
  </div>

  <div v-else-if="name === 'UiFeatureCompareTable'" class="catalog-preview-stack" style="min-width: 0; max-width: 100%">
    <UiFeatureCompareTable label="方案能力对比" :tier-names="compareTiers" :rows="compareRows" />
  </div>

  <div v-else-if="name === 'UiFilePicker'" class="catalog-preview-stack">
    <UiFilePicker
      v-model="pickedFiles"
      label="上传参考图或配置文件"
      accept=".json,.png,.jpg,.txt"
      :max-files="3"
      :max-bytes="2 * 1024 * 1024"
      @reject="fileRejectMsg = $event.join('；')"
    />
    <span class="small muted">
      {{ fileRejectMsg || `已选 ${pickedFiles.length} 个文件（单文件上限 2MB）` }}
    </span>
  </div>

  <div v-else-if="name === 'UiFilterBar'" class="catalog-preview-stack">
    <UiFilterBar
      v-model:search="filterSearch"
      :active-filters="activeFilters"
      @remove-filter="removeFilter"
      @clear-filters="activeFilters = []"
    >
      <template #more>
        <UiButton size="sm" variant="secondary" @click="resetFilters">恢复默认筛选条件</UiButton>
      </template>
    </UiFilterBar>
  </div>

  <div v-else-if="name === 'UiFoldedNote'" class="catalog-preview-stack">
    <UiFoldedNote v-model:open="foldedOpen" title="60 / 30 / 10 色彩角色分层">
      <p style="margin: 0">中性面 60%，主行动 10%。</p>
      <template #detail>
        <p class="small muted" style="margin: 0">浮层继承圆角与对比度。</p>
      </template>
    </UiFoldedNote>
  </div>

  <div v-else-if="name === 'UiKeyValueEditor'" class="catalog-preview-stack">
    <UiKeyValueEditor v-model="kvEntries" label="运行时环境变量" />
  </div>

  <div v-else-if="name === 'UiLayout'" class="catalog-preview-stack">
    <UiTabs
      v-model="layoutPattern"
      label="应用布局模式"
      variant="segment"
      :items="[
        { value: 'sidebar', label: '侧栏工作台' },
        { value: 'header-only', label: '单顶栏' },
        { value: 'conversation', label: '对话流' },
      ]"
    />
    <div style="max-width: 100%; min-width: 0; overflow: hidden; border: 1px solid var(--ui-border); border-radius: var(--ui-radius)">
      <UiLayout :pattern="layoutPattern" label="布局结构样例">
        <template #header>
          <span style="font-size: 12px; font-weight: 600">Header 顶栏</span>
        </template>
        <template v-if="layoutPattern === 'sidebar'" #navigation>
          <span class="small muted">Nav</span>
        </template>
        <div style="padding: 10px; font-size: 12px">主内容区域 ({{ layoutPattern }})</div>
        <template #footer>
          <span class="small muted">Footer 状态栏</span>
        </template>
      </UiLayout>
    </div>
  </div>

  <div v-else-if="name === 'UiLocaleSwitcher'" class="catalog-preview-stack">
    <UiTabs
      v-model="localeVariant"
      label="切换器形态"
      variant="segment"
      :items="[
        { value: 'segmented', label: '分段' },
        { value: 'pill', label: '胶囊' },
        { value: 'select', label: '下拉' },
      ]"
    />
    <UiLocaleSwitcher v-model="localeVal" :variant="localeVariant" />
    <span class="small muted">当前语言代码：{{ localeVal }}</span>
  </div>

  <div v-else-if="name === 'UiMobileSheet'" class="catalog-preview-stack">
    <div class="ui-actions" style="justify-content: space-between">
      <UiButton size="sm" variant="primary" @click="sheetOpen = true">打开移动端抽屉</UiButton>
      <span class="small muted">{{ sheetNote || "点击按钮唤起底部面板" }}</span>
    </div>
    <UiMobileSheet v-model:open="sheetOpen" title="移动端快捷操作">
      <div class="catalog-preview-stack" style="padding: 8px 0">
        <UiButton size="sm" variant="secondary" @click="sheetNote = '已执行刷新操作'; sheetOpen = false">
          刷新工作区数据
        </UiButton>
        <UiButton size="sm" variant="ghost" @click="sheetNote = '已导出诊断包'; sheetOpen = false">
          导出诊断日志
        </UiButton>
      </div>
    </UiMobileSheet>
  </div>

  <div v-else-if="name === 'UiNotificationCenter'" class="catalog-preview-stack">
    <UiNotificationCenter
      title="系统通知中心"
      :items="notifications"
      @mark-all-read="markAllRead"
      @select="selectNotification"
    />
  </div>

  <div v-else-if="name === 'UiPanel'" class="catalog-preview-stack">
    <UiSelect
      v-model="panelColor"
      label="语义分类色条"
      :options="[
        { value: 'blue', label: 'Blue 信息' },
        { value: 'teal', label: 'Teal 稳定' },
        { value: 'amber', label: 'Amber 提醒' },
        { value: 'purple', label: 'Purple 实验' },
      ]"
    />
    <UiPanel title="语义结构容器" description="内置标题、说明与可选顶部操作插槽" :color="panelColor">
      <template #actions>
        <UiBadge tone="info">{{ panelColor }}</UiBadge>
      </template>
      <p class="small muted" style="margin: 0">用于承载成组表单、指标与独立控制台模块。</p>
    </UiPanel>
  </div>

  <div v-else-if="name === 'UiResizable'" class="catalog-preview-stack">
    <div style="height: 160px; min-width: 0; max-width: 100%">
      <UiResizable label="分栏大小调节" :default-size="45" :min-size="25">
        <template #first>
          <div style="padding: 10px; font-size: 12px">左侧分栏（可拖动分隔线）</div>
        </template>
        <template #second>
          <div style="padding: 10px; font-size: 12px">右侧详情预览分栏</div>
        </template>
      </UiResizable>
    </div>
  </div>

  <div v-else-if="name === 'UiSettingsSection'" class="catalog-preview-stack">
    <UiSettingsSection title="工作台同步偏好" description="控制多端配置与密度同步">
      <UiSwitch v-model="settingsSync" label="自动同步最新主题设置" />
      <UiSelect
        v-model="settingsDensity"
        label="默认密度"
        :options="[
          { value: 'comfortable', label: '标准 comfortable' },
          { value: 'compact', label: '紧凑 compact' },
        ]"
      />
    </UiSettingsSection>
  </div>

  <div v-else-if="name === 'UiShortcutHelpDialog'" class="catalog-preview-stack">
    <div class="ui-actions" style="justify-content: space-between">
      <UiButton size="sm" variant="primary" @click="shortcutOpen = !shortcutOpen">
        {{ shortcutOpen ? "收起快捷键弹窗" : "打开快捷键速查" }}
      </UiButton>
      <span class="small muted">支持 Esc 快捷键关闭</span>
    </div>
    <UiShortcutHelpDialog v-model:open="shortcutOpen" title="常用操作快捷键" :bindings="shortcutBindings" />
  </div>

  <div v-else-if="name === 'UiSidebarNav'" class="catalog-preview-stack">
    <UiSidebarNav v-model:active-id="sidebarActive" label="侧栏导航" :items="sidebarItems" />
    <span class="small muted">当前激活节点：{{ sidebarActive }}</span>
  </div>

  <div v-else-if="name === 'UiSiteFooter'" class="catalog-preview-stack">
    <UiTabs
      v-model="footerVariant"
      label="页脚变体"
      variant="segment"
      :items="[
        { value: 'columns', label: '多栏' },
        { value: 'minimal', label: '极简' },
        { value: 'wordmark', label: '字标' },
      ]"
    />
    <div class="ui-scroll-x" style="max-width: 100%; min-width: 0">
      <UiSiteFooter
        brand="Craft UI"
        description="双端语义组件底座"
        :columns="footerVariant === 'minimal' ? [] : footerCols"
        :legal="footerLegal"
        copyright="© 2026 Craft UI · by OHLao"
        :wordmark="footerVariant === 'wordmark' ? 'CRAFT UI' : undefined"
        :variant="footerVariant"
      />
    </div>
  </div>

  <div v-else-if="name === 'UiTable'" class="catalog-preview-stack" style="min-width: 0; max-width: 100%">
    <UiTable caption="节点状态简表" sticky-header :max-height="170">
      <template #head>
        <tr>
          <th>服务名</th>
          <th>区域</th>
          <th>状态</th>
        </tr>
      </template>
      <tr v-for="row in tableRows" :key="row.id">
        <td>{{ row.service }}</td>
        <td>{{ row.region }}</td>
        <td>
          <UiBadge :tone="row.status === '健康' ? 'success' : 'warning'">{{ row.status }}</UiBadge>
        </td>
      </tr>
    </UiTable>
  </div>

  <div v-else-if="name === 'UiTestimonialCard'" class="catalog-preview-stack">
    <UiTestimonialCard
      quote="将 10 套视觉语言收敛到同一套语义组件后，跨团队样式返工率明显下降。"
      author="林致远"
      role="前端架构负责人"
      company="Nexus Cloud"
    />
  </div>

  <div v-else-if="name === 'UiTheme'" class="catalog-preview-stack">
    <div class="ui-actions">
      <UiButton size="sm" :variant="previewDesign === 'ios' ? 'primary' : 'ghost'" @click="previewDesign = 'ios'; previewPalette = 'ios'">
        液态 iOS
      </UiButton>
      <UiButton size="sm" :variant="previewDesign === 'geist' ? 'primary' : 'ghost'" @click="previewDesign = 'geist'; previewPalette = 'default'">
        墨界 Geist
      </UiButton>
      <UiButton size="sm" :variant="previewDesign === 'astryx' ? 'primary' : 'ghost'" @click="previewDesign = 'astryx'; previewPalette = 'default'">
        素构 Astryx
      </UiButton>
      <UiButton size="sm" variant="secondary" @click="previewMode = previewMode === 'light' ? 'dark' : 'light'">
        {{ previewMode === "light" ? "切暗色" : "切亮色" }}
      </UiButton>
    </div>
    <UiTheme :design="previewDesign" :mode="previewMode" :palette="previewPalette">
      <UiPanel :title="`局部主题域：${previewDesign} (${previewMode})`" description="子组件自动继承局部 UiTheme 令牌">
        <div class="ui-actions">
          <UiSwitch v-model="previewSwitch" label="跟随主题开关" />
          <UiButton size="sm" variant="primary">主按钮</UiButton>
        </div>
      </UiPanel>
    </UiTheme>
  </div>

  <div v-else-if="name === 'UiToastProvider'" class="catalog-preview-stack">
    <UiToastProvider :duration="3200" label="演示通知">
      <template #default="{ notify, clear }">
        <div class="ui-actions">
          <UiButton
            size="sm"
            variant="primary"
            @click="notify({ title: '配置已应用', description: '实时样式变量已更新。', tone: 'success' })"
          >
            触发成功 Toast
          </UiButton>
          <UiButton
            size="sm"
            variant="secondary"
            @click="notify({ title: '请求限流提醒', description: '当前 RPM 接近阈值。', tone: 'warning' })"
          >
            触发告警 Toast
          </UiButton>
          <UiButton size="sm" variant="ghost" @click="clear()">清空</UiButton>
        </div>
      </template>
    </UiToastProvider>
  </div>

  <div v-else-if="name === 'UiViewportFrame'" class="catalog-preview-stack" style="min-width: 0; max-width: 100%">
    <UiViewportFrame :src="viewportSrc" title="响应式视口预览框" />
  </div>

  <div v-else-if="name === 'UiWizardShell'" class="catalog-preview-stack">
    <UiWizardShell
      v-model:active-step="wizardStep"
      title="快速接入向导"
      :steps="wizardSteps"
      @finish="wizardFinished = true"
    >
      <p class="small muted" style="margin: 0">
        当前处于第 {{ wizardStep + 1 }} 步：{{ wizardSteps[wizardStep]?.title }}
      </p>
    </UiWizardShell>
    <span v-if="wizardFinished" class="small muted">已完成全部向导步骤（可点击上一步回退）</span>
  </div>
</template>
