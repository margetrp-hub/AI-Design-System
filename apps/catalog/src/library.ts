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
    craftNote: "宣纸微纹 · 衬线展示标题 · 朱砂印章按压",
    specimenGlyph: "文",
    specimenMeta: "Noto Serif · Paper",
  },
  liquid: {
    craftNote: "流体折射镜片 · 悬浮双岛 · 晴空透底胶囊",
    specimenGlyph: "Aa",
    specimenMeta: "Liquid Lens · Clear",
  },
  "frost-gold": {
    craftNote: "曜石霜透磨砂 · 24K 鎏金棱线 · 暗色高定锁定",
    specimenGlyph: "Au",
    specimenMeta: "Obsidian · 24K Rim",
  },
  ink: {
    craftNote: "纯白坐标网格 · 1px 锐角描边 · 零阴影工程台",
    specimenGlyph: "01",
    specimenMeta: "Geist · Sharp Grid",
  },
};

export const curatedFlagshipThemes: CuratedFlagshipTheme[] =
  CURATED_THEME_PACK_IDS.map((packId) => {
    const pack = THEME_PACKS[packId];
    const meta = FLAGSHIP_CRAFT_META[packId] ?? {
      craftNote: pack.description ?? pack.label,
      specimenGlyph: "Aa",
      specimenMeta: pack.id,
    };
    return {
      id: pack.id as ThemePackName,
      label: pack.label,
      badge: pack.badge ?? pack.label,
      craftNote: meta.craftNote,
      description: pack.description ?? pack.label,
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
  { id: "all", label: "全部主力 (30)" },
  { id: "inputs", label: "输入与触发 (8)" },
  { id: "choices", label: "选择与校验 (5)" },
  { id: "navigation", label: "导航与外壳 (6)" },
  { id: "overlays", label: "浮层与通知 (6)" },
  { id: "data", label: "数据与状态 (5)" },
];

export const CORE_30_COMPONENTS: ReadonlyArray<CoreComponentEntry> = [
  { name: "UiButton", pillar: "inputs", view: "forms", summary: "主次分级、加载与长按防误触动作按钮" },
  { name: "UiInput", pillar: "inputs", view: "forms", summary: "单行输入、早奖励晚惩罚校验与前缀插槽" },
  { name: "UiTextarea", pillar: "inputs", view: "forms", summary: "多行文本编辑、字数提示与草稿保持" },
  { name: "UiSelect", pillar: "inputs", view: "forms", summary: "跨主题对齐的原生与增强下拉选择器" },
  { name: "UiCombobox", pillar: "inputs", view: "navigation", summary: "可搜索选项过滤、键盘导航与失败重试" },
  { name: "UiNumberInput", pillar: "inputs", view: "forms", summary: "精确步进、多语言小数与滚轮防误改数值框" },
  { name: "UiSwitch", pillar: "inputs", view: "forms", summary: "即时生效布尔开关与无障碍 switch 语义" },
  { name: "UiCheckbox", pillar: "inputs", view: "forms", summary: "多选与半选（mixed）状态复选框" },
  { name: "UiRadioGroup", pillar: "choices", view: "forms", summary: "列表、整面卡片与分段胶囊单选组" },
  { name: "UiSlider", pillar: "choices", view: "forms", summary: "单值与双端范围滑块及键盘步进" },
  { name: "UiDateRangePicker", pillar: "choices", view: "workbench", summary: "快捷时间段预设与起止日期范围选择" },
  { name: "UiFilePicker", pillar: "choices", view: "forms", summary: "类型与体积前置校验、失败保留已选附件" },
  { name: "UiField", pillar: "choices", view: "forms", summary: "统一标签、描述与错误关联的表单字段容器" },
  { name: "UiLayout", pillar: "navigation", view: "compose", summary: "14 种响应式页面骨架，切换保留插槽输入" },
  { name: "UiTabs", pillar: "navigation", view: "navigation", summary: "双弹簧弹性指示器与分段胶囊页签" },
  { name: "UiDropdownMenu", pillar: "navigation", view: "navigation", summary: "键盘可达命令菜单、禁用态与危险分隔" },
  { name: "UiBreadcrumbs", pillar: "navigation", view: "navigation", summary: "页面层级路径与当前位置语义导航" },
  { name: "UiCommand", pillar: "navigation", view: "navigation", summary: "快捷键唤起、模糊过滤与焦点归还命令面板" },
  { name: "UiAppearancePicker", pillar: "navigation", view: "themes", summary: "4 套精选主风格、点缀色与字号一站式换肤器" },
  { name: "UiDialog", pillar: "overlays", view: "overlays", summary: "模态对话框、未保存草稿拦截与嵌套关闭栈" },
  { name: "UiDrawer", pillar: "overlays", view: "overlays", summary: "右侧详情抽屉与移动端安全区底部面板" },
  { name: "UiPopover", pillar: "overlays", view: "overlays", summary: "贴近触发点的轻量设置与上下文浮层" },
  { name: "UiPopconfirm", pillar: "overlays", view: "overlays", summary: "破坏性微操作就近二次确认气泡" },
  { name: "UiTooltip", pillar: "overlays", view: "overlays", summary: "悬停与键盘聚焦双可达的紧凑文字说明" },
  { name: "UiToastProvider", pillar: "overlays", view: "feedback", summary: "带撤销回执、悬停暂停的全局轻量通知队列" },
  { name: "UiDataTable", pillar: "data", view: "data", summary: "跨页勾选保留、排序筛选、固定列与刷新恢复表格" },
  { name: "UiTable", pillar: "data", view: "data", summary: "轻量语义表格表面与等宽数字列对齐" },
  { name: "UiPanel", pillar: "data", view: "data", summary: "带标题、副标题与分类身份色的标准业务面板" },
  { name: "UiBadge", pillar: "data", view: "feedback", summary: "结果状态语义与对象分类色双重徽标" },
  { name: "UiAlert", pillar: "data", view: "feedback", summary: "页内常驻风险提示、失败原因与原地重试入口" },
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
        ids: ["forms"],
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
  {
    id: "cases",
    label: "整页样板",
    title: "整页样板",
    description:
      "按业务场景与视觉风格浏览 12 套完整样板，支持源码、AI 提示词与设计契约导出。",
    short: "12 套样板 · 源码与契约导出",
    count: 12,
  },
  {
    id: "logs",
    label: "终端与任务日志",
    title: "SSE 任务日志",
    description:
      "macOS 与 Windows 终端外观，支持流式日志、断线续传与取消恢复（浏览器模拟）。",
    short: "终端、任务与流式日志",
    count: 1,
  },
  {
    id: "ai",
    label: "AI 对话与助手",
    title: "AI 对话与页内改写",
    description:
      "文档上下文、改写 Diff 审阅、工具状态与流式中断恢复（浏览器模拟）。",
    short: "页面助手与流式 SSE",
    count: 3,
  },
  {
    id: "agent",
    label: "三态 Agent 工作台",
    title: "三态 Agent 工作台",
    description:
      "覆盖独立工作台、内嵌侧栏与轻量问答三态及计划审批、队列编排套件。",
    short: "三态外壳、计划审批与队列评测",
    count: 14,
  },
  {
    id: "assets",
    label: "背景与场景特效",
    title: "背景与场景特效",
    description:
      "登录角色、粒子光场、流光边框、关系轨道与命令坞，按需用于品牌封面。",
    short: "动态背景、登录角色与命令坞",
    count: 8,
  },
  {
    id: "optical",
    label: "光学玻璃与 WebGL2",
    title: "光学玻璃与 WebGL2",
    description:
      "实时调节液态玻璃凸透镜折射、色散、扫光命令栏与 3D 陀螺仪。",
    short: "液态玻璃 Dock、扫光命令与陀螺仪",
    count: 6,
  },
  {
    id: "studio",
    label: "栖间空间组件",
    title: "栖间 · 空间组件",
    description:
      "原创空间场景、几何角色伙伴、折页便签与轮播文字动效。",
    short: "原创空间、角色、折页与文字动效",
    count: 5,
  },
  {
    id: "overview",
    label: "总览与精选",
    title: "总览与精选",
    description: "4 套默认精选主风格一键切换，Core 30 日常主力组件 3 秒直达。",
    short: "主风格体验与 Core 30 速览",
    count: 0,
  },
  {
    id: "compose",
    label: "设计组合器",
    title: "设计组合器",
    description:
      "深度探索全部 12 套视觉风格、14 种页面骨架、22 款语义色板与材质透明度。",
    short: "12 套风格、页面骨架与导出",
    count: 2,
  },
  {
    id: "forms",
    label: "按钮与表单",
    title: "按钮与表单",
    description: "按钮、防误触确认、输入框、开关、滑块、步进器、附件与验证码。",
    short: "输入、开关、滑块与反馈确认",
    count: 18,
  },
  {
    id: "navigation",
    label: "选择与导航",
    title: "选择与导航",
    description: "搜索选择器、命令菜单、双弹簧页签、面包屑、可展开搜索与分页圆点。",
    short: "展开搜索、菜单、命令与页签",
    count: 9,
  },
  {
    id: "blocks",
    label: "页面区块与官网",
    title: "页面区块与官网",
    description: "整页分组设置、吸顶毛玻璃页头、高转化 CTA、多栏页脚与 Bento 网格。",
    short: "分组设置、页头、CTA、页脚与 Bento",
    count: 5,
  },
  {
    id: "workbench",
    label: "业务工作台套件",
    title: "业务工作台套件",
    description:
      "统计指标、筛选条、环境变量、排期看板、双屏对比与领域工作台积木。",
    short: "指标、筛选条、对比与工作台",
    count: 12,
  },
  {
    id: "overlays",
    label: "浮层与面板",
    title: "浮层与面板",
    description: "对话框草稿保护、侧边抽屉、底部面板、气泡确认与键盘焦点归还。",
    short: "对话框、抽屉、气泡确认与提示",
    count: 5,
  },
  {
    id: "feedback",
    label: "状态与反馈",
    title: "状态与反馈",
    description: "徽标、页内警告、全局通知、骨架进度、灵动状态岛与服务心跳矩阵。",
    short: "徽标、通知、进度与灵动状态岛",
    count: 14,
  },
  {
    id: "data",
    label: "数据与图表",
    title: "数据与图表",
    description: "全功能数据表、分页、信息摘要、趋势面积图、弧形仪表与离线二维码。",
    short: "数据表、摘要、趋势图与二维码",
    count: 10,
  },
  {
    id: "themes",
    label: "外观与语义色板",
    title: "外观选择器与语义色板",
    description:
      "顶栏外观选择器、亮暗双态对比、对象分类身份色与全量语义色板。",
    short: "外观卡片、亮暗对比与语义色",
    count: 1,
  },
  {
    id: "motion",
    label: "动效与过渡",
    title: "动效与过渡",
    description: "磁吸容器、触点涟漪、文字揭示、数字跳动、焦点光斑与微交互状态机。",
    short: "磁吸、涟漪与微交互图鉴",
    count: 10,
  },
  {
    id: "craft",
    label: "精工微交互与着色器",
    title: "精工微交互与着色器",
    description: "有序抖动与半色调画布、渐进羽化、变形浮层、滚轮跳字与阻尼旋钮原语。",
    short: "着色器画布、阻尼旋钮与拉绳开关",
    count: 9,
  },
  {
    id: "install",
    label: "安装与接入",
    title: "安装与接入",
    description: "选择 Vue 3 或 React 框架，复制分层样式、一键主题与 AI Skill 配置。",
    short: "包安装、分层 CSS 与 AI 接入",
    count: 0,
  },
];
export const components = [
  {
    name: "UiNumberInput",
    group: "forms",
    api: "v-model<number | undefined> / min / max / step / unit / locale / formatOptions",
    detail: "数量步进、键盘、空值、格式化与只读/错误状态；滚轮不改值",
  },
  {
    name: "UiMetadataList",
    group: "data",
    api: "items / label / emptyText / item.id slot",
    detail: "语义摘要、保留零值、缺失占位与窄容器重排",
  },
  {
    name: "UiSettingsSection",
    group: "blocks",
    api: "title / description / default slot",
    detail: "设置分组、短字段同行对齐、窄容器自动上下排列",
  },
  {
    name: "UiCtaBand",
    group: "blocks",
    api: "eyebrow / title / description / layout / surface / actions slot",
    detail: "左右分栏/居中/横幅高转化行动条与 60/30/10 对比表面",
  },
  {
    name: "UiSiteFooter",
    group: "blocks",
    api: "brand / description / columns / legal / variant / wordmark",
    detail: "多栏/极简/品牌超大字标语义化响应式站点页脚",
  },
  {
    name: "UiBentoGrid",
    group: "blocks",
    api: "tiles / columns",
    detail: "按权重分布的信息卡片网格，窄屏自动单列堆叠",
  },
  {
    name: "UiMotionSurface",
    group: "motion",
    api: "effect / disabled / default slot",
    detail: "倾斜、磁吸与揭示表面；触控和减少动态保持直接可用",
  },
  {
    name: "UiTextScramble",
    group: "motion",
    api: "text / replay / duration",
    detail: "按字素解码文字；完整文本可读、可复制",
  },
  {
    name: "UiTextReveal",
    group: "motion",
    api: "text / effect / by / replay / duration",
    detail: "逐字、逐词、逐行淡入/上浮/模糊；整段读屏与减少动态",
  },
  {
    name: "UiNumberTicker",
    group: "motion",
    api: "value / duration / decimals / locale / label",
    detail: "数字更新可中断衔接；准确终值直接提供读屏",
  },
  {
    name: "UiSpotlight",
    group: "motion",
    api: "label / disabled / default",
    detail: "指针光斑与键盘焦点反馈；不拦截内容操作",
  },
  {
    name: "UiMarquee",
    group: "motion",
    api: "items / label / v-model:paused / duration / reverse",
    detail: "可暂停流动条；悬停/焦点暂停、减少动态静态展开",
  },
  {
    name: "UiAsyncState",
    group: "motion",
    api: "status / label / progress / retainContent / cancellable / retry / cancel",
    detail: "首次加载、刷新保留内容、取消、失败与重试；状态由宿主回执决定",
  },
  {
    name: "UiDitherCanvas",
    group: "craft",
    api: "mode: bayer | halftone / color / intensity / paused / label",
    detail: "WebGL2 有序抖动与半色调网点光场画布，无 WebGL2 自动降级 Canvas 2D",
  },
  {
    name: "UiProgressiveBlur",
    group: "craft",
    api: "direction: top | bottom / blurPx / height / label / default slot",
    detail: "多层指数阶梯渐进景深羽化遮罩，消除毛玻璃硬边并兼容减少透明回退",
  },
  {
    name: "UiMorphPopover",
    group: "craft",
    api: "triggerLabel / v-model:open / label / default slot",
    detail: "胶囊按钮平滑变形展开为同心圆角操作面板，支持 Escape 与焦点归还",
  },
  {
    name: "UiSlotCounter",
    group: "craft",
    api: "value / decimals / prefix / suffix / label",
    detail: "十进制独立垂直滚轮槽数字跳字器，屏幕阅读器仅暴露单一准确终值",
  },
  {
    name: "UiRotaryDial",
    group: "craft",
    api: "v-model / min / max / step / unit / label / @change",
    detail: "精密仪器光学阻尼旋钮，兼具指针旋转拖拽与键盘方向键 slider 语义",
  },
  {
    name: "UiTaglineReveal",
    group: "craft",
    api: "text / maxWidth / progress",
    detail: "中段大字逐词聚光揭示，支持滚动自动点亮或 0..1 受控进度",
  },
  {
    name: "UiPullCordSwitch",
    group: "craft",
    api: "v-model / label / @change",
    detail: "带物理过冲回弹的手工拉绳拨动开关，提供 role='switch' 与键盘切换",
  },
  {
    name: "UiElasticSlider",
    group: "craft",
    api: "v-model / min / max / step / unit / label / @change",
    detail: "带过冲弹性形变胶囊与实时读数徽标的渐变轨道滑块",
  },
  {
    name: "UiWaveLoader",
    group: "craft",
    api: "variant / paused / label",
    detail: "五态声波与轨道脉冲指示器，支持无冲突暂停按钮与减少动态适配",
  },
  {
    name: "UiLayout",
    group: "compose",
    api: "pattern / header / navigation / default / aside / footer",
    detail: "十四种响应式页面骨架，内容由宿主插槽维护",
  },
  {
    name: "UiSurface",
    group: "compose",
    api: "decoration / material / default",
    detail: "按需使用渐变封面、棱纹与网格；装饰不拦截输入",
  },
  {
    name: "UiTransition",
    group: "motion",
    api: "preset / mode / appear / returnFocus / afterEnter / afterLeave",
    detail: "Vue 内容进出；退出时不可聚焦，快速反向恢复，减少动态",
  },
  {
    name: "UiSlider",
    group: "forms",
    api: "v-model<number[]> / min / max / step / @commit",
    detail: "单值与双端区间、键盘调节与提交时机",
  },
  {
    name: "UiPinInput",
    group: "forms",
    api: "v-model<string[]> / length / mask / @complete",
    detail: "数字分格、粘贴、前导零，完成输入不代表通过验证",
  },
  {
    name: "UiTagsInput",
    group: "forms",
    api: "v-model<string[]> / label / max",
    detail: "多个标签、去重、键盘删除与错误提示",
  },
  {
    name: "UiFilePicker",
    group: "forms",
    api: "v-model<File[]> / accept / maxBytes / maxFiles / @reject",
    detail: "拖放、选择、校验、保留原选择；上传由消费方负责",
  },
  {
    name: "UiCommand",
    group: "navigation",
    api: "v-model:open / items / @select",
    detail: "搜索、方向键、Enter、禁用命令和焦点返回",
  },
  {
    name: "UiResizable",
    group: "data",
    api: "label / defaultSize / minSize / first + second slots",
    detail: "拖动、键盘、重置；窄容器保留内容并堆叠",
  },
  {
    name: "UiButton",
    group: "forms",
    api: "variant / size / loading / block / holdDuration / @hold-confirm",
    detail: "原生动作、多语言自适应与可取消长按确认，默认 button 防误交",
  },
  {
    name: "UiInput",
    group: "forms",
    api: "v-model / label / hint / error",
    detail: "标签与错误关联；透传原生输入属性",
  },
  {
    name: "UiTextarea",
    group: "forms",
    api: "v-model / label / rows / error",
    detail: "多行输入与垂直调整，统一字段状态",
  },
  {
    name: "UiField",
    group: "forms",
    api: "label / hint / error / scoped slot",
    detail: "为自定义控件提供 id、describedby、invalid",
  },
  {
    name: "UiSelect",
    group: "forms",
    api: "v-model / label / options / placeholder / hint / error / required",
    detail: "少量选项的原生选择器，双端对齐占位、提示与错误校验",
  },
  {
    name: "UiRadioGroup",
    group: "forms",
    api: "v-model / options / variant: list | cards | segment / name / required",
    detail: "列表、整卡和分段互斥选择，共用方向键、表单语义与禁用项",
  },
  {
    name: "UiCheckbox",
    group: "forms",
    api: "v-model / label / hideLabel",
    detail: "勾选、半选、禁用及原生表单提交",
  },
  {
    name: "UiSwitch",
    group: "forms",
    api: "v-model / label / disabled",
    detail: "布尔选择；不暗含保存请求",
  },
  {
    name: "UiCopyButton",
    group: "forms",
    api: "text / label / @copied / @error",
    detail: "等待剪贴板回执，失败可重试，清理过时反馈",
  },
  {
    name: "UiCombobox",
    group: "navigation",
    api: "v-model / options / loading / error / remote",
    detail: "搜索、键盘、空结果、远程状态与重试事件",
  },
  {
    name: "UiDropdownMenu",
    group: "navigation",
    api: "items / label / @select",
    detail: "命令、分隔、禁用、危险项及焦点返回",
  },
  {
    name: "UiTabs",
    group: "navigation",
    api: "v-model / items / variant / slots",
    detail: "线条与分段样式，方向键及隐藏面板焦点隔离",
  },
  {
    name: "UiAccordion",
    group: "navigation",
    api: "v-model<string[]> / items / named slots",
    detail: "多项展开，动态高度和减少动态",
  },
  {
    name: "UiBreadcrumbs",
    group: "navigation",
    api: "items / label",
    detail: "原生链接及当前位置语义",
  },
  {
    name: "UiSeparator",
    group: "navigation",
    api: "label",
    detail: "可选文字的分隔线",
  },
  {
    name: "UiTooltip",
    group: "overlays",
    api: "text / side / delay / default slot",
    detail: "鼠标与键盘说明、碰撞处理",
  },
  {
    name: "UiPopover",
    group: "overlays",
    api: "v-model:open / label / trigger slot",
    detail: "交互浮层、主题继承、Escape 与触发点恢复",
  },
  {
    name: "UiPopconfirm",
    group: "overlays",
    api: "v-model:open / title / tone / confirmLabel / @confirm / @cancel",
    detail: "贴近触发点的二次确认气泡，避免视线跳到屏幕中央",
  },
  {
    name: "UiDialog",
    group: "overlays",
    api: "v-model:open / preventClose / closeRequest",
    detail: "焦点约束、草稿保护、明确取消与返回",
  },
  {
    name: "UiDrawer",
    group: "overlays",
    api: "v-model:open / side / preventClose",
    detail: "右侧或底部面板，复用对话框生命周期",
  },
  {
    name: "UiBadge",
    group: "feedback",
    api: "tone / color",
    detail: "文字状态，品牌与语义颜色分离",
  },
  {
    name: "UiAlert",
    group: "feedback",
    api: "title / description / tone / live / action slot",
    detail: "持续消息与就地恢复入口",
  },
  {
    name: "UiToastProvider",
    group: "feedback",
    api: "duration / useToast() / scoped slot",
    detail: "通知队列、暂停计时、关闭与清理",
  },
  {
    name: "UiProgress",
    group: "feedback",
    api: "label / value / max / color",
    detail: "确定或不确定进度；数值边界保护",
  },
  {
    name: "UiSkeleton",
    group: "feedback",
    api: "lines / avatar",
    detail: "加载占位与减少动态，排除装饰语义",
  },
  {
    name: "UiAvatar",
    group: "feedback",
    api: "name / src / size / color",
    detail: "图片失败回退，姓名标签",
  },
  {
    name: "UiEmptyState",
    group: "feedback",
    api: "title / description / default slot",
    detail: "空结果原因和下一步",
  },
  {
    name: "UiDataTable",
    group: "data",
    api: "rows / columns / rowKey / selected / sort / query / manual",
    detail: "本地处理或服务端接入，稳定 ID 选择、状态与重试",
  },
  {
    name: "UiTable",
    group: "data",
    api: "caption / head slot / default slot",
    detail: "原生表格语义与局部横向滚动",
  },
  {
    name: "UiPagination",
    group: "data",
    api: "v-model / v-model:pageSize / total",
    detail: "页码、每页条数、边界限制",
  },
  {
    name: "UiTheme",
    group: "themes",
    api: "skin / palette / design / mode / density / scale",
    detail: "隔离主题，继承到弹层",
  },
  {
    name: "UiAppearancePicker",
    group: "themes",
    api: "v-model:mode / design / palette / font / fontSize / density / bundles / inline",
    detail: "可视化主题卡片、精选组合、色票、密度与连续字号滑块选择器",
  },
  {
    name: "UiPageHeader",
    group: "blocks",
    api: "title / eyebrow / sticky / frosted / collapsible / autoHide / tintColor / windowDrag",
    detail: "吸顶 24px 毛玻璃、滚动收缩、背景取色反色与桌面端窗口拖拽区",
  },
  {
    name: "UiStatCard",
    group: "workbench",
    api: "label / value / unit / period / delta / deltaTone / emphasis / hint",
    detail: "等宽对齐业务 KPI 统计指标卡与涨跌徽章",
  },
  {
    name: "UiFilterBar",
    group: "workbench",
    api: "v-model:search / activeFilters / more slot / @remove-filter",
    detail: "搜索框、已选筛选标签条与可折叠高级筛选项",
  },
  {
    name: "UiDateRangePicker",
    group: "workbench",
    api: "v-model:start / v-model:end / presets / label",
    detail: "起止日期区间选择与快捷时间预设",
  },
  {
    name: "UiKeyValueEditor",
    group: "workbench",
    api: "v-model / label / masked",
    detail: "环境变量及结构化键值对增删改与密文掩码切换",
  },
  {
    name: "UiBulkActionBar",
    group: "workbench",
    api: "selectedCount / @clear / default slot",
    detail: "批量勾选后浮现的操作控制条与清除回调",
  },
  {
    name: "UiModelSelector",
    group: "workbench",
    api: "v-model / models / searchable",
    detail: "MaaS 模型规格、上下文窗口与定价标签选择器",
  },
  {
    name: "UiRateLimitBadge",
    group: "workbench",
    api: "metric / remaining / limit / resetSeconds",
    detail: "RPM / TPM 实时限流余量与重置倒计时徽章",
  },
  {
    name: "UiRangeSlider",
    group: "workbench",
    api: "v-model:start / v-model:end / label / unit",
    detail: "并发与配额安全阈值双端范围滑块",
  },
  {
    name: "UiBottomNav",
    group: "workbench",
    api: "v-model / items / variant / secondaryItems / @primary-action",
    detail: "移动端安全区适配的极简/悬浮/分组/指示线/展开五态底部导航",
  },
  {
    name: "UiChartCard",
    group: "workbench",
    api: "title / subtitle / legend / default slot",
    detail: "自动适配明暗图例色阶的主题自适应图表外框",
  },
  {
    name: "UiExpandableSearch",
    group: "navigation",
    api: "v-model / open / placeholder / clearable / collapseOnBlur / @submit",
    detail: "顶栏常态图标让位，点击 0.3s 展开输入框，Escape 返回焦点",
  },
  {
    name: "UiFocusCards",
    group: "data",
    api: "items / label / @select",
    detail: "桌面端一大两小非对称主次聚焦虚化；移动端自动单列主卡置顶",
  },
  {
    name: "UiFeatureCompareTable",
    group: "data",
    api: "tierNames / rows / label",
    detail: "附带零 JS 横向渐隐滑条的套餐或版本能力对比矩阵",
  },
  {
    name: "UiNotificationCenter",
    group: "feedback",
    api: "title / items / @markAllRead / @select",
    detail: "纵向滚动消息流、未读标识与一键全部已读",
  },
  {
    name: "UiUptimeCard",
    group: "feedback",
    api: "service / uptimePercent / status / slices",
    detail: "服务可用性切片历史柱状图与异常明细查看",
  },
  {
    name: "UiStatusIsland",
    group: "feedback",
    api: "title / status / summary / defaultExpanded / actions slot",
    detail: "悬浮胶囊动态任务状态岛，支持展开详情与动作",
  },
  {
    name: "UiPanel",
    group: "themes",
    api: "title / description / color / actions slot",
    detail: "连续工作面，统一边距和层次",
  },
  {
    name: "UiLiquidGlassDock",
    group: "optical",
    api: "items / activeIndex / paused / autoCycle / @select",
    detail: "WebGL2 胶囊 SDF + 单次 HiDPI 上传 + 22% 速度拉伸 + RGB 1.12/1.00/0.88 色散",
  },
  {
    name: "UiOpticalCommandBar",
    group: "optical",
    api: "commands / paused / @command",
    detail: "微点阵深黑画布 + 圆角矩形精确弧长高速巡航扫光与三拍节奏切换",
  },
  {
    name: "UiMagneticVernier",
    group: "optical",
    api: "minMm / maxMm / valueMm / paused / @change",
    detail: "49 根发丝刻度高斯磁吸拉长增亮、16.0–85.0 mm 读数与拖拽阻尼回弹",
  },
  {
    name: "UiOrbitalMagnifier",
    group: "optical",
    api: "title / paused",
    detail: "球面高度场 WebGL2 透镜沿 8 字利萨如轨迹巡航与悬停接管",
  },
  {
    name: "UiLiquidMorphButton",
    group: "optical",
    api: "phase / progress / paused / @phaseChange",
    detail: "陶瓷白底 Deploy / Syncing 波浪进度 / Complete 勾选光环弹性过冲变形胶囊",
  },
  {
    name: "UiGyroResonator",
    group: "optical",
    api: "paused",
    detail: "预分配 Float32Array 零 GC 三层 3D 轨道环、赤道刻度与 Z 轴景深彗尾光脉冲",
  },
  {
    name: "UiAiComposer",
    group: "ai",
    api: "v-model / context / busy / suggestions / @submit / @stop",
    detail: "支持上下文胶囊、快捷指令建议与流式中断控制的 AI 输入框",
  },
  {
    name: "UiGhostInput",
    group: "ai",
    api: "v-model / completion / suggestions / @accept / @submit",
    detail: "低打扰行内灰字幽灵补全输入框，支持 Tab 全接纳、右箭头逐词接纳与中文输入法保护",
  },
  {
    name: "UiAiSuggestion",
    group: "ai",
    api: "before / after / title / @apply / @dismiss",
    detail: "修订前后双栏对比与单步采用/忽略决策建议卡",
  },
  {
    name: "UiToolActivity",
    group: "ai",
    api: "title / status / description / detail / @cancel / @retry",
    detail: "实时任务状态追踪、执行详情折叠展开与断流重连重试按钮",
  },
  {
    name: "UiAgentShell",
    group: "agent",
    api: "mode: standalone | embedded | qa / title / subtitle / status",
    detail: "覆盖独立工作台、伴随侧栏与轻量问答三态布局的 Agent 容器外壳",
  },
  {
    name: "UiChatMessage",
    group: "agent",
    api: "role / author / timestamp / #thinking / #citations",
    detail: "用户与 Agent 对话消息气泡，内置思考块与引用来源插槽",
  },
  {
    name: "UiThinkingBlock",
    group: "agent",
    api: "title / durationLabel / status / steps / defaultOpen",
    detail: "可折叠推理链摘要块，展示步骤列表、耗时与进行状态",
  },
  {
    name: "UiApprovalCard",
    group: "agent",
    api: "title / description / risk / status / details / @approve / @reject",
    detail: "高危操作人机协同审批授权卡，明确参数差异与审批状态机",
  },
  {
    name: "UiCitationList",
    group: "agent",
    api: "items / variant",
    detail: "可溯源文档切片与运维手册引用列表，支持标签/卡片双布局",
  },
  {
    name: "UiCodeBlock",
    group: "agent",
    api: "language / title / code",
    detail: "等宽代码与配置文件片段高亮卡片，自带复制与横向滚动容器",
  },
  {
    name: "UiSlashCommandMenu",
    group: "agent",
    api: "open / items / @select / @close",
    detail: "斜杠指令与 @ 上下文引用分组菜单，支持快捷键标注与键盘选择",
  },
  {
    name: "UiAgentPlanBar",
    group: "agent",
    api: "title / steps",
    detail: "多步骤 Agent 执行计划进度条，统一完成/进行/待定状态表达",
  },
  {
    name: "UiMessageFeedback",
    group: "agent",
    api: "v-model / followUps / @reason / @follow-up / @regenerate",
    detail: "赞踩评价反馈、负面归因选择、追问建议与重新生成交互栏",
  },
  {
    name: "UiContextMeter",
    group: "agent",
    api: "used / limit / segments",
    detail: "分段展示系统提示、知识切片与对话占用的上下文 Token 仪表盘",
  },
  {
    name: "UiEvalScoreCard",
    group: "agent",
    api: "suiteName / score / passedCount / totalCount / delta",
    detail: "自动化评测集通过率、得分走势与基线回归指标卡片",
  },
  {
    name: "UiVoiceWaveBar",
    group: "agent",
    api: "active / durationLabel",
    detail: "多通道语音实时波形动画与时长计数指示条",
  },
  {
    name: "UiAgentQueue",
    group: "agent",
    api: "items",
    detail: "Multi-Agent 子任务协作队列、耗时与待审批状态监控表",
  },
  {
    name: "UiToolSchemaPreview",
    group: "agent",
    api: "toolName / description / parameters",
    detail: "工具函数入参类型、必填项校验与结构化 Schema 预览卡片",
  },
  {
    name: "UiSlideToConfirm",
    group: "forms",
    api: "v-model / label / confirmedLabel / threshold / @confirm / @reset",
    detail: "防误触滑动确认轨，支持拖拽与键盘确认、未达阈值弹回与重置",
  },
  {
    name: "UiLiquidActionButton",
    group: "forms",
    api: "variant / size / loading / disabled",
    detail: "指针坐标高光追踪的液态行动按钮，自动继承 10 套主题表面",
  },
  {
    name: "UiActionFeedbackButton",
    group: "forms",
    api: "state / variant / progress / @trigger / @retry / @cancel",
    detail: "四问状态机按钮：覆盖空闲触发、进度圆环、成功完成与失败原地重试",
  },
  {
    name: "UiBookmarkToggle",
    group: "forms",
    api: "v-model / icon / label / count",
    detail: "带微粒放射脉冲的收藏/点赞/星标切换按钮",
  },
  {
    name: "UiDynamicIsland",
    group: "feedback",
    api: "status / title / subtitle / progress / expandable / v-model:expanded",
    detail: "五态灵动状态岛，支持环形进度、声波与详情动作面板平滑展开",
  },
  {
    name: "UiPaymentSeal",
    group: "feedback",
    api: "status / amount / currency / referenceId / sealLabel",
    detail: "交易与审批印章确认卡，带核验摘要与 SVG 落印/失败动效",
  },
  {
    name: "UiHeartbeatMatrix",
    group: "feedback",
    api: "items / title / columns",
    detail: "高密度服务心跳与延迟色阶矩阵，点选查看节点实时 RTT 明细",
  },
  {
    name: "UiNotificationBell",
    group: "feedback",
    api: "count / max / ringing / @click",
    detail: "未读增量摇摆消息铃铛按钮，内置实时读屏提醒",
  },
  {
    name: "UiQrCode",
    group: "data",
    api: "value / size / ecc / scanline / caption",
    detail: "零依赖 ISO/IEC 18004 离线二维码矢量编码器，可选扫光线框",
  },
  {
    name: "UiSparkAreaChart",
    group: "data",
    api: "data / labels / title / unit / tone",
    detail: "平滑面积折线趋势图，支持末点指示与悬停/方向键十字准星读数",
  },
  {
    name: "UiArcGauge",
    group: "data",
    api: "value / min / max / safeRange / warningAt / dangerAt / unit",
    detail: "精密 SVG 弧形仪表盘，支持安全绿弧区间与越界语义变色",
  },
  {
    name: "UiPaginationDots",
    group: "navigation",
    api: "v-model / total / label",
    detail: "弹性胶囊分页圆点指示器，支持点击与左右方向键导航",
  },
  {
    name: "UiDualCompare",
    group: "workbench",
    api: "v-model:mode / v-model:position / beforeLabel / afterLabel",
    detail: "分屏滑块与并排对照双模式视觉对比器，支持按住看原样与 4% 键步",
  },
  {
    name: "UiAnimatedChecklist",
    group: "workbench",
    api: "v-model / title / showProgress",
    detail: "带 SVG 对勾描边、文字删除线与完成计数徽标的任务清单",
  },
  {
    name: "UiMagneticField",
    group: "motion",
    api: "strength / radius / tilt / disabled",
    detail: "磁吸与微倾物理交互容器，触控与减少动态环境自动静止",
  },
  {
    name: "UiRippleSurface",
    group: "motion",
    api: "disabled / bouncy / as",
    detail: "指针坐标扩散同心涟漪表面容器，支持轻压回弹",
  },
];
