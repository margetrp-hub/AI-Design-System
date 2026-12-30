import {
  ALL_PALETTES,
  CURATED_THEME_PACK_IDS,
  THEME_PACKS,
  type DesignStyle,
  type Palette,
  type ThemePackName,
} from "@ai-design-system/ui";

export const skins = [
  { id: "console" },
  { id: "workspace" },
  { id: "warm" },
] as const;

export const palettes: Array<{ value: Palette; label: string; swatch: string }> =
  ALL_PALETTES.map((item) => ({
    value: item.value as Palette,
    label: item.label,
    swatch: item.swatch,
  }));

export interface CuratedFlagshipTheme {
  id: ThemePackName;
  label: string;
  badge: string;
  craftNote: string;
  description: string;
  design: DesignStyle;
  palette: Palette;
  mode: "light" | "dark";
  specimenGlyph: string;
  specimenMeta: string;
  swatches: readonly string[];
}

const FLAGSHIP_CRAFT_META: Record<
  string,
  { craftNote: string; specimenGlyph: string; specimenMeta: string }
> = {
  paper: {
    craftNote: "宣纸衬线 · 朱砂印",
    specimenGlyph: "文",
    specimenMeta: "Noto Serif · Paper",
  },
  liquid: {
    craftNote: "流体折射 · 悬浮双岛",
    specimenGlyph: "Aa",
    specimenMeta: "Liquid Lens · Clear",
  },
  "frost-gold": {
    craftNote: "曜石磨砂 · 24K 鎏金",
    specimenGlyph: "Au",
    specimenMeta: "Obsidian · 24K Rim",
  },
  ink: {
    craftNote: "坐标网格 · 1px 描边",
    specimenGlyph: "01",
    specimenMeta: "Geist · Sharp Grid",
  },
};

export const curatedFlagshipThemes: CuratedFlagshipTheme[] =
  CURATED_THEME_PACK_IDS.map((packId) => {
    const pack = THEME_PACKS[packId];
    const meta = FLAGSHIP_CRAFT_META[packId] ?? {
      craftNote: pack.label,
      specimenGlyph: "Aa",
      specimenMeta: pack.id,
    };
    return {
      id: pack.id as ThemePackName,
      label: pack.label,
      badge: pack.badge ?? pack.label,
      craftNote: meta.craftNote,
      description: meta.craftNote,
      design: pack.design as DesignStyle,
      palette: pack.palette as Palette,
      mode: pack.mode as "light" | "dark",
      specimenGlyph: meta.specimenGlyph,
      specimenMeta: meta.specimenMeta,
      swatches: pack.swatches ?? ["#f7f8fa", "#18191c", "#0d0e11", "#f2f3f6"],
    };
  });

export type CoreComponentPillar =
  | "inputs"
  | "choices"
  | "navigation"
  | "overlays"
  | "data";

export interface CoreComponentEntry {
  name: string;
  pillar: CoreComponentPillar;
  view: string;
  summary: string;
}

export const CORE_COMPONENT_PILLARS: ReadonlyArray<{
  id: "all" | CoreComponentPillar;
  label: string;
}> = [
  { id: "all", label: "全部 (30)" },
  { id: "inputs", label: "输入 (8)" },
  { id: "choices", label: "选择 (5)" },
  { id: "navigation", label: "导航 (6)" },
  { id: "overlays", label: "浮层 (6)" },
  { id: "data", label: "数据 (5)" },
];

export const CORE_30_COMPONENTS: ReadonlyArray<CoreComponentEntry> = [
  { name: "UiButton", pillar: "inputs", view: "forms", summary: "主次按钮 · 长按防误触" },
  { name: "UiInput", pillar: "inputs", view: "forms", summary: "单行输入 · 失焦校验" },
  { name: "UiTextarea", pillar: "inputs", view: "forms", summary: "多行文本 · 草稿保持" },
  { name: "UiSelect", pillar: "inputs", view: "forms", summary: "下拉选择" },
  { name: "UiCombobox", pillar: "inputs", view: "navigation", summary: "搜索过滤 · 失败重试" },
  { name: "UiNumberInput", pillar: "inputs", view: "controls", summary: "精确步进 · 多语言小数" },
  { name: "UiSwitch", pillar: "inputs", view: "controls", summary: "布尔开关" },
  { name: "UiCheckbox", pillar: "inputs", view: "forms", summary: "多选 · 半选" },
  { name: "UiRadioGroup", pillar: "choices", view: "forms", summary: "列表 · 卡片 · 分段单选" },
  { name: "UiSlider", pillar: "choices", view: "controls", summary: "单值与区间滑块" },
  { name: "UiDateRangePicker", pillar: "choices", view: "workbench", summary: "日期区间 · 快捷预设" },
  { name: "UiFilePicker", pillar: "choices", view: "forms", summary: "附件校验 · 保留已选" },
  { name: "UiField", pillar: "choices", view: "forms", summary: "字段容器 · 错误关联" },
  { name: "UiLayout", pillar: "navigation", view: "compose", summary: "14 种页面骨架" },
  { name: "UiTabs", pillar: "navigation", view: "navigation", summary: "弹性指示线 · 分段页签" },
  { name: "UiDropdownMenu", pillar: "navigation", view: "navigation", summary: "命令菜单 · 键盘导航" },
  { name: "UiBreadcrumbs", pillar: "navigation", view: "navigation", summary: "层级路径" },
  { name: "UiCommand", pillar: "navigation", view: "navigation", summary: "命令面板 · 模糊过滤" },
  { name: "UiAppearancePicker", pillar: "navigation", view: "themes", summary: "4 主风格 · 快捷换肤" },
  { name: "UiDialog", pillar: "overlays", view: "overlays", summary: "模态弹窗 · 草稿保护" },
  { name: "UiDrawer", pillar: "overlays", view: "overlays", summary: "侧边抽屉 · 底部面板" },
  { name: "UiPopover", pillar: "overlays", view: "overlays", summary: "就近设置浮层" },
  { name: "UiPopconfirm", pillar: "overlays", view: "overlays", summary: "就近气泡确认" },
  { name: "UiTooltip", pillar: "overlays", view: "overlays", summary: "悬停与聚焦提示" },
  { name: "UiToastProvider", pillar: "overlays", view: "feedback", summary: "可撤销通知 · ⌘Z" },
  { name: "UiDataTable", pillar: "data", view: "data", summary: "跨页勾选 · 排序筛选" },
  { name: "UiTable", pillar: "data", view: "data", summary: "轻量表格 · 数值对齐" },
  { name: "UiPanel", pillar: "data", view: "data", summary: "业务面板 · 分类色" },
  { name: "UiBadge", pillar: "data", view: "feedback", summary: "状态与分类徽标" },
  { name: "UiAlert", pillar: "data", view: "feedback", summary: "页内提示 · 原地重试" },
];

export interface NavigationHubItem {
  id: string;
  primaryId: string;
  label: string;
  shortLabel?: string;
  ids: string[];
  badge?: string;
}

export interface NavigationTier {
  id: string;
  label: string;
  defaultExpanded: boolean;
  hubs: NavigationHubItem[];
}

export const navigationTiers: NavigationTier[] = [
  {
    id: "start",
    label: "开始与定制",
    defaultExpanded: true,
    hubs: [
      {
        id: "overview",
        primaryId: "overview",
        label: "总览与精选",
        ids: ["overview"],
      },
      {
        id: "cases",
        primaryId: "cases",
        label: "整页样板",
        ids: ["cases"],
        badge: "12",
      },
      {
        id: "theme-studio",
        primaryId: "compose",
        label: "主题与组合器",
        ids: ["compose", "themes"],
      },
    ],
  },
  {
    id: "core",
    label: "日常主力控件",
    defaultExpanded: true,
    hubs: [
      {
        id: "forms",
        primaryId: "forms",
        label: "按钮与表单",
        ids: ["forms", "controls"],
      },
      {
        id: "nav-overlays",
        primaryId: "navigation",
        label: "导航与浮层",
        ids: ["navigation", "overlays"],
      },
      {
        id: "data-workbench",
        primaryId: "data",
        label: "数据与工作台",
        ids: ["data", "workbench"],
      },
      {
        id: "feedback-blocks",
        primaryId: "feedback",
        label: "状态与页面区块",
        ids: ["feedback", "blocks"],
      },
    ],
  },
  {
    id: "labs",
    label: "专项扩展与实验室",
    defaultExpanded: false,
    hubs: [
      {
        id: "ai-suite",
        primaryId: "ai",
        label: "AI 与流式套件",
        ids: ["ai", "agent", "logs"],
      },
      {
        id: "optics-lab",
        primaryId: "optical",
        label: "光学与动效实验室",
        ids: ["optical", "motion", "craft", "assets", "studio"],
      },
    ],
  },
];

export const navigationSections = navigationTiers.map((tier) => ({
  label: tier.label,
  defaultExpanded: tier.defaultExpanded,
  ids: tier.hubs.flatMap((hub) => hub.ids),
  hubs: tier.hubs,
}));

export const groups = [
  { id: "cases", label: "整页样板", title: "整页样板", description: "12 套样板 · 契约导出", short: "12 套样板", count: 12 },
  { id: "logs", label: "终端与任务日志", title: "SSE 任务日志", description: "双终端 · 流式恢复", short: "SSE 任务流", count: 1 },
  { id: "ai", label: "AI 对话与助手", title: "AI 对话与页内改写", description: "Diff 审阅 · 流式恢复", short: "改写与 SSE", count: 3 },
  { id: "agent", label: "三态 Agent 工作台", title: "三态 Agent 工作台", description: "三态外壳 · 计划审批", short: "外壳与审批", count: 14 },
  { id: "assets", label: "背景与场景特效", title: "背景与场景特效", description: "登录角色 · 粒子光场", short: "登录与光场", count: 8 },
  { id: "optical", label: "光学玻璃与 WebGL2", title: "光学玻璃与 WebGL2", description: "凸透镜折射 · 扫光", short: "折射与陀螺仪", count: 6 },
  { id: "studio", label: "栖间空间组件", title: "栖间 · 空间组件", description: "空间场景 · 角色便签", short: "空间与角色", count: 5 },
  { id: "overview", label: "总览与精选", title: "总览与精选", description: "4 主风格 · Core 30", short: "主风格与 Core 30", count: 0 },
  { id: "compose", label: "设计组合器", title: "设计组合器", description: "12 风格 · 14 骨架", short: "风格与骨架", count: 2 },
  { id: "forms", label: "按钮与表单", title: "按钮与表单", description: "输入 · 选择 · 校验", short: "输入与选择", count: 18 },
  { id: "controls", label: "六控件精工", title: "六控件精工", description: "开关 · 分段 · 滑块 · 步进 · 标签 · 验证码", short: "六控件", count: 6 },
  { id: "navigation", label: "选择与导航", title: "选择与导航", description: "搜索 · 菜单 · 页签", short: "菜单与页签", count: 9 },
  { id: "blocks", label: "页面区块与官网", title: "页面区块与官网", description: "设置 · 页头 · Bento", short: "设置与页头", count: 5 },
  { id: "workbench", label: "业务工作台套件", title: "业务工作台套件", description: "指标 · 筛选 · 批量", short: "指标与筛选", count: 12 },
  { id: "overlays", label: "浮层与面板", title: "浮层与面板", description: "弹窗 · 抽屉 · 气泡", short: "弹窗与抽屉", count: 5 },
  { id: "feedback", label: "状态与反馈", title: "状态与反馈", description: "通知 · 进度 · 状态岛", short: "通知与状态岛", count: 14 },
  { id: "data", label: "数据与图表", title: "数据与图表", description: "表格 · 图表 · 摘要", short: "表格与图表", count: 10 },
  { id: "themes", label: "外观与语义色板", title: "外观选择器与语义色板", description: "换肤器 · 语义色板", short: "换肤与色板", count: 1 },
  { id: "motion", label: "动效与过渡", title: "动效与过渡", description: "过渡 · 跳字 · 异步", short: "过渡与微交互", count: 10 },
  { id: "craft", label: "精工微交互与着色器", title: "精工微交互与着色器", description: "抖动 · 羽化 · 旋钮", short: "着色器与旋钮", count: 9 },
  { id: "install", label: "安装与接入", title: "安装与接入", description: "Vue 3 · React · Skill", short: "安装与 Skill", count: 0 },
];

export const components = [
  { name: "UiNumberInput", group: "controls", api: "v-model<number | undefined> / min / max / step / unit / size", detail: "数值步进器：长按连发、数字滚动、边界禁用" },
  { name: "UiMetadataList", group: "data", api: "items / label / emptyText / item.id slot", detail: "键值摘要、零值保留" },
  { name: "UiSettingsSection", group: "blocks", api: "title / description / default slot", detail: "分组设置、响应式重排" },
  { name: "UiCtaBand", group: "blocks", api: "eyebrow / title / layout / surface / actions slot", detail: "分栏/居中/横幅行动条" },
  { name: "UiSiteFooter", group: "blocks", api: "brand / columns / legal / variant / wordmark", detail: "多栏/极简/字标页脚" },
  { name: "UiBentoGrid", group: "blocks", api: "tiles / columns", detail: "主次权重卡片网格" },
  { name: "UiMotionSurface", group: "motion", api: "effect / disabled / default slot", detail: "倾斜与磁吸表面" },
  { name: "UiTextScramble", group: "motion", api: "text / replay / duration", detail: "字符解码标题" },
  { name: "UiTextReveal", group: "motion", api: "text / effect / by / replay / duration", detail: "逐字/词淡入上浮" },
  { name: "UiNumberTicker", group: "motion", api: "value / duration / decimals / locale / label", detail: "可中断数值过渡" },
  { name: "UiSpotlight", group: "motion", api: "label / disabled / default", detail: "指针与焦点光斑" },
  { name: "UiMarquee", group: "motion", api: "items / label / v-model:paused / duration", detail: "悬停暂停流动条" },
  { name: "UiAsyncState", group: "motion", api: "status / label / retainContent / cancellable / retry", detail: "骨架、保底刷新与重试" },
  { name: "UiDitherCanvas", group: "craft", api: "mode: bayer | halftone / color / paused", detail: "WebGL2 抖动与半色调" },
  { name: "UiProgressiveBlur", group: "craft", api: "direction / blurPx / height / default slot", detail: "阶梯景深羽化遮罩" },
  { name: "UiMorphPopover", group: "craft", api: "triggerLabel / v-model:open / default slot", detail: "同心圆角变形浮层" },
  { name: "UiSlotCounter", group: "craft", api: "value / decimals / prefix / suffix / label", detail: "十进制滚轮跳字器" },
  { name: "UiRotaryDial", group: "craft", api: "v-model / min / max / step / unit / label", detail: "光学阻尼旋钮" },
  { name: "UiTaglineReveal", group: "craft", api: "text / maxWidth / progress", detail: "逐词聚光揭示" },
  { name: "UiPullCordSwitch", group: "craft", api: "v-model / label / @change", detail: "物理拉绳开关" },
  { name: "UiElasticSlider", group: "craft", api: "v-model / min / max / step / unit / label", detail: "过冲弹性滑块" },
  { name: "UiWaveLoader", group: "craft", api: "variant / paused / label", detail: "五态声波加载器" },
  { name: "UiLayout", group: "compose", api: "pattern / header / navigation / default / aside / footer", detail: "14 种页面骨架" },
  { name: "UiSurface", group: "compose", api: "decoration / material / default", detail: "材质与装饰表面" },
  { name: "UiTransition", group: "motion", api: "preset / mode / returnFocus", detail: "进出过渡与焦点归还" },
  { name: "UiSlider", group: "controls", api: "v-model<number[]> / min / max / step / ticks / bubble / @commit", detail: "单/双端滑块：刻度吸附、值气泡" },
  { name: "UiPinInput", group: "controls", api: "v-model<string[]> / length / mask / separatorAfter / error / @complete", detail: "OTP：粘贴整串、错误抖动、掩码" },
  { name: "UiTagsInput", group: "controls", api: "v-model<string[]> / label / max / size", detail: "标签进出动画、粘贴拆分、去重提示" },
  { name: "UiFilePicker", group: "forms", api: "v-model<File[]> / accept / maxBytes / maxFiles", detail: "拖拽选择与前置校验" },
  { name: "UiCommand", group: "navigation", api: "v-model:open / items / @select", detail: "命令过滤与执行" },
  { name: "UiResizable", group: "data", api: "label / defaultSize / minSize / first + second slots", detail: "可调分栏与窄屏堆叠" },
  { name: "UiButton", group: "forms", api: "variant / size / loading / holdDuration / @hold-confirm", detail: "分级按钮与长按确认" },
  { name: "UiInput", group: "forms", api: "v-model / label / hint / error", detail: "单行输入与校验关联" },
  { name: "UiTextarea", group: "forms", api: "v-model / label / rows / error", detail: "多行文本输入" },
  { name: "UiField", group: "forms", api: "label / hint / error / scoped slot", detail: "自定义字段无障碍容器" },
  { name: "UiSelect", group: "forms", api: "v-model / label / options / error", detail: "跨主题下拉选择" },
  { name: "UiRadioGroup", group: "forms", api: "v-model / options / variant: list | cards | segment", detail: "列表/卡片/分段单选" },
  { name: "UiCheckbox", group: "forms", api: "v-model / label / hideLabel", detail: "复选与半选态" },
  { name: "UiSwitch", group: "controls", api: "v-model / label / size / showState / disabled", detail: "纯白滑块、按压拉伸、状态字" },
  { name: "UiSegmentedControl", group: "controls", api: "v-model / options(badge) / size / block / disabled", detail: "无灰底衬、选中白浮起、滑动指示器" },
  { name: "UiCopyButton", group: "forms", api: "text / label / @copied / @error", detail: "剪贴板复制与失败重试" },
  { name: "UiCombobox", group: "navigation", api: "v-model / options / loading / error / @retry", detail: "可搜索下拉与重试" },
  { name: "UiDropdownMenu", group: "navigation", api: "items / label / @select", detail: "下拉命令菜单" },
  { name: "UiTabs", group: "navigation", api: "v-model / items / variant / elastic / edgeFade", detail: "弹性下划线与分段页签" },
  { name: "UiAccordion", group: "navigation", api: "v-model<string[]> / items", detail: "折叠手风琴" },
  { name: "UiBreadcrumbs", group: "navigation", api: "items / label", detail: "面包屑路径" },
  { name: "UiSeparator", group: "navigation", api: "label", detail: "语义分隔线" },
  { name: "UiTooltip", group: "overlays", api: "text / side / delay / default slot", detail: "悬停与聚焦提示" },
  { name: "UiPopover", group: "overlays", api: "v-model:open / label / trigger slot", detail: "就近交互浮层" },
  { name: "UiPopconfirm", group: "overlays", api: "v-model:open / title / confirmLabel / @confirm", detail: "就近二次确认气泡" },
  { name: "UiDialog", group: "overlays", api: "v-model:open / preventClose / @close-request", detail: "模态框与草稿保护" },
  { name: "UiDrawer", group: "overlays", api: "v-model:open / side / preventClose", detail: "右侧与底部抽屉" },
  { name: "UiBadge", group: "feedback", api: "tone / color", detail: "状态与分类徽标" },
  { name: "UiAlert", group: "feedback", api: "title / description / tone / live / action slot", detail: "页内警告与重试" },
  { name: "UiToastProvider", group: "feedback", api: "duration / useToast()", detail: "轻量通知与 ⌘Z 撤销" },
  { name: "UiProgress", group: "feedback", api: "label / value / max / color", detail: "确定与未知进度条" },
  { name: "UiSkeleton", group: "feedback", api: "lines / avatar", detail: "等高骨架屏" },
  { name: "UiAvatar", group: "feedback", api: "name / src / size / color", detail: "头像与缩写回退" },
  { name: "UiEmptyState", group: "feedback", api: "title / description / illustration", detail: "空状态与恢复动作" },
  { name: "UiDataTable", group: "data", api: "rows / columns / rowKey / selected / sort / query", detail: "全功能数据表" },
  { name: "UiTable", group: "data", api: "caption / head slot / default slot", detail: "轻量语义表格" },
  { name: "UiPagination", group: "data", api: "v-model / v-model:pageSize / total", detail: "分页器" },
  { name: "UiTheme", group: "themes", api: "theme / design / palette / mode / density / scale", detail: "主题作用域与透传" },
  { name: "UiAppearancePicker", group: "themes", api: "v-model:mode / design / palette / font / density", detail: "可视化一站式换肤器" },
  { name: "UiPageHeader", group: "blocks", api: "title / eyebrow / sticky / frosted / collapsible", detail: "吸顶收缩反色页头" },
  { name: "UiStatCard", group: "workbench", api: "label / value / unit / delta / deltaTone", detail: "KPI 统计指标卡" },
  { name: "UiFilterBar", group: "workbench", api: "v-model:search / activeFilters / @remove-filter", detail: "多维筛选条" },
  { name: "UiDateRangePicker", group: "workbench", api: "v-model:start / v-model:end / presets", detail: "起止日期选择器" },
  { name: "UiKeyValueEditor", group: "workbench", api: "v-model / label / masked", detail: "环境变量键值编辑器" },
  { name: "UiBulkActionBar", group: "workbench", api: "selectedCount / @clear / default slot", detail: "批量操作控制条" },
  { name: "UiModelSelector", group: "workbench", api: "v-model / models / searchable", detail: "模型规格选择器" },
  { name: "UiRateLimitBadge", group: "workbench", api: "metric / remaining / limit / resetSeconds", detail: "限流余量徽章" },
  { name: "UiRangeSlider", group: "workbench", api: "v-model:start / v-model:end / unit", detail: "双端阈值滑块" },
  { name: "UiBottomNav", group: "workbench", api: "v-model / items / variant / secondaryItems", detail: "15 态动效底部导航（含 10 款物理动效）" },
  { name: "UiChartCard", group: "workbench", api: "title / subtitle / legend", detail: "图表容器卡片" },
  { name: "UiExpandableSearch", group: "navigation", api: "v-model / open / placeholder / @submit", detail: "顶栏可展开搜索" },
  { name: "UiFocusCards", group: "data", api: "items / label / @select", detail: "主次聚焦虚化卡组" },
  { name: "UiFeatureCompareTable", group: "data", api: "tierNames / rows / label", detail: "版本能力对比表" },
  { name: "UiNotificationCenter", group: "feedback", api: "title / items / @markAllRead", detail: "消息通知中心" },
  { name: "UiUptimeCard", group: "feedback", api: "service / uptimePercent / status / slices", detail: "服务可用性切片卡" },
  { name: "UiStatusIsland", group: "feedback", api: "title / status / summary", detail: "胶囊任务状态岛" },
  { name: "UiPanel", group: "themes", api: "title / description / color / actions slot", detail: "标准业务面板" },
  { name: "UiLiquidGlassDock", group: "optical", api: "items / activeIndex / paused / @select", detail: "WebGL2 液态悬浮坞" },
  { name: "UiOpticalCommandBar", group: "optical", api: "commands / paused / @command", detail: "弧长扫光命令栏" },
  { name: "UiMagneticVernier", group: "optical", api: "minMm / maxMm / valueMm / @change", detail: "高斯磁吸游标尺" },
  { name: "UiOrbitalMagnifier", group: "optical", api: "title / paused", detail: "球面色散放大镜" },
  { name: "UiLiquidMorphButton", group: "optical", api: "phase / progress / paused", detail: "三态液态变形胶囊" },
  { name: "UiGyroResonator", group: "optical", api: "paused", detail: "零 GC 3D 陀螺仪" },
  { name: "UiAiComposer", group: "ai", api: "v-model / context / busy / @submit / @stop", detail: "上下文 AI 输入框" },
  { name: "UiGhostInput", group: "ai", api: "v-model / suggestions / @accept", detail: "行内幽灵补全框" },
  { name: "UiAiSuggestion", group: "ai", api: "before / after / @apply / @dismiss", detail: "改写 Diff 建议卡" },
  { name: "UiToolActivity", group: "ai", api: "title / status / detail / @cancel / @retry", detail: "流式工具状态卡" },
  { name: "UiAgentShell", group: "agent", api: "mode: standalone | embedded | qa / status", detail: "三态 Agent 外壳" },
  { name: "UiChatMessage", group: "agent", api: "role / author / #thinking / #citations", detail: "对话气泡与引用" },
  { name: "UiThinkingBlock", group: "agent", api: "title / durationLabel / status / steps", detail: "可折叠推理链块" },
  { name: "UiApprovalCard", group: "agent", api: "title / risk / status / @approve / @reject", detail: "高危动作人机审批卡" },
  { name: "UiCitationList", group: "agent", api: "items / variant", detail: "溯源文档引用栏" },
  { name: "UiCodeBlock", group: "agent", api: "language / title / code", detail: "代码片段卡片" },
  { name: "UiSlashCommandMenu", group: "agent", api: "open / items / @select / @close", detail: "斜杠与 @ 引用菜单" },
  { name: "UiAgentPlanBar", group: "agent", api: "title / steps", detail: "多步执行计划条" },
  { name: "UiMessageFeedback", group: "agent", api: "v-model / followUps / @regenerate", detail: "赞踩与追问栏" },
  { name: "UiContextMeter", group: "agent", api: "used / limit / segments", detail: "上下文 Token 仪表" },
  { name: "UiEvalScoreCard", group: "agent", api: "suiteName / score / passedCount / delta", detail: "评测得分回归卡" },
  { name: "UiVoiceWaveBar", group: "agent", api: "active / durationLabel", detail: "实时语音波形条" },
  { name: "UiAgentQueue", group: "agent", api: "items", detail: "多智能体任务队列" },
  { name: "UiToolSchemaPreview", group: "agent", api: "toolName / parameters", detail: "工具入参 Schema 卡" },
  { name: "UiSlideToConfirm", group: "forms", api: "v-model / label / confirmedLabel", detail: "滑动防误触确认轨" },
  { name: "UiLiquidActionButton", group: "forms", api: "variant / size / loading", detail: "高光追踪液态按钮" },
  { name: "UiActionFeedbackButton", group: "forms", api: "state / variant / progress / @retry", detail: "四问状态机按钮" },
  { name: "UiBookmarkToggle", group: "forms", api: "v-model / icon / count", detail: "微粒脉冲收藏钮" },
  { name: "UiDynamicIsland", group: "feedback", api: "status / title / progress / expandable", detail: "五态灵动状态岛" },
  { name: "UiPaymentSeal", group: "feedback", api: "status / amount / sealLabel", detail: "交易审批落印卡" },
  { name: "UiHeartbeatMatrix", group: "feedback", api: "items / title / columns", detail: "服务心跳 RTT 矩阵" },
  { name: "UiNotificationBell", group: "feedback", api: "count / ringing / @click", detail: "摇摆消息铃铛" },
  { name: "UiQrCode", group: "data", api: "value / size / scanline", detail: "离线矢量二维码" },
  { name: "UiSparkAreaChart", group: "data", api: "data / labels / unit", detail: "十字准星趋势图" },
  { name: "UiArcGauge", group: "data", api: "value / min / max / safeRange", detail: "安全区间弧形仪表" },
  { name: "UiSplitArcChart", group: "data", api: "title / arcs / size / showTray / #center", detail: "双弧分段配额环图与内嵌读数托盘" },
  { name: "UiPaginationDots", group: "navigation", api: "v-model / total / label", detail: "胶囊分页圆点" },
  { name: "UiDualCompare", group: "workbench", api: "v-model:mode / v-model:position", detail: "分屏/并排视觉对比器" },
  { name: "UiAnimatedChecklist", group: "workbench", api: "v-model / title / showProgress", detail: "描边划线任务清单" },
  { name: "UiMagneticField", group: "motion", api: "strength / radius / tilt", detail: "磁吸微倾容器" },
  { name: "UiRippleSurface", group: "motion", api: "disabled / bouncy", detail: "触点涟漪表面" },
];
