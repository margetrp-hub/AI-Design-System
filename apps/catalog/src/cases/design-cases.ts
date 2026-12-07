import type { Theme } from "@ai-design-system/ui";

export type DesignCaseId =
  | "apple"
  | "stripe"
  | "vercel"
  | "linear"
  | "astryx"
  | "kinetic"
  | "claude"
  | "ibm"
  | "brutal-drop"
  | "nexus-command"
  | "ios-spatial"
  | "material-flow";

export interface DesignCaseDefinition {
  id: DesignCaseId;
  brand: string;
  name: string;
  category: "产品展示" | "工作空间" | "内容与消费" | "AI 与数据";
  description: string;
  signature: string[];
  action: string;
  components: string[];
  theme: Partial<Theme>;
  source: string;
}

const source = (slug: string) =>
  `https://github.com/VoltAgent/awesome-design-md/blob/fcc70284932276d085f01ef9f83edde90b1258cb/design-md/${slug}/DESIGN.md`;

export const designCases: readonly DesignCaseDefinition[] = [
  {
    id: "apple",
    brand: "液态光学",
    name: "霜降 · 光学产品画廊",
    category: "产品展示",
    description:
      "以居中光学产品舞台与渐进景深层叠留白，将镜组细节、配色选配与悬浮导览收束在同一条视线。",
    signature: [
      "轨道光学放大舞台与材质选色",
      "渐进景深羽化遮罩消除硬边",
      "逐词聚光标语与液态玻璃 Dock",
    ],
    action: "切换镜身外观、点按悬浮 Dock 与查看规格",
    components: [
      "UiOrbitalMagnifier",
      "UiLiquidGlassDock",
      "UiProgressiveBlur",
      "UiTaglineReveal",
      "UiSiteFooter",
      "UiDialog",
    ],
    theme: {
      design: "glass",
      palette: "cobalt",
      font: "system",
      headingFont: "system",
      mode: "light",
    },
    source: source("apple"),
  },
  {
    id: "stripe",
    brand: "光感商业",
    name: "织光 · 商业转化母版",
    category: "产品展示",
    description:
      "遵循单一核心价值与单一主行动原则，串联滚轮槽实时结算读数、便当盒能力矩阵与阶梯定价对比。",
    signature: [
      "斜切暖光色场与单一主行动收口",
      "十进制滚轮槽非整数清结算指标",
      "便当盒矩阵与多方案能力对比表",
    ],
    action: "切换年付周期、对比方案并生成沙盒账本",
    components: [
      "UiBentoGrid",
      "UiSlotCounter",
      "UiPricingTierCard",
      "UiFeatureCompareTable",
      "UiCtaBand",
      "UiButton",
    ],
    theme: {
      design: "atelier",
      palette: "iris",
      font: "manrope",
      headingFont: "manrope",
      mode: "light",
    },
    source: source("stripe"),
  },
  {
    id: "vercel",
    brand: "精密工程",
    name: "墨界 · 部署与网关中枢",
    category: "工作空间",
    description:
      "融合边缘构建流水线与只读数据网关面板，在单色坐标网格内统合光学命令栏、构建日志与接口示例。",
    signature: [
      "十字坐标与 1px 单色工程网格",
      "光学扫光命令栏与液态变形触发器",
      "流水线阶段条、实时日志流与网关示例",
    ],
    action: "模拟构建、失败后重试",
    components: [
      "UiOpticalCommandBar",
      "UiLiquidMorphButton",
      "UiPipelineStageBar",
      "UiLogStreamPanel",
      "UiCurlPreview",
      "UiButton",
      "UiBadge",
    ],
    theme: {
      design: "geist",
      palette: "neutral-black",
      mode: "dark",
    },
    source: source("vercel"),
  },
  {
    id: "linear",
    brand: "静序协作",
    name: "静序 · 敏捷协作工作台",
    category: "工作空间",
    description:
      "提纯暗色低噪协作空间，把双弹簧视图切换、状态分列看板、同心速记弹层与行内评审草稿融为一体。",
    signature: [
      "暗色低对比边界与高密度信息流",
      "双弹簧指示线视图与状态看板联动",
      "同心变形速记弹层、快捷键与行内评论",
    ],
    action: "切换迭代视图、跨列推进任务与提交评审意见",
    components: [
      "UiKanbanBoard",
      "UiTabs",
      "UiMorphPopover",
      "UiShortcutKey",
      "UiTextarea",
      "UiButton",
    ],
    theme: {
      design: "base",
      palette: "iris",
      mode: "dark",
    },
    source: source("linear.app"),
  },
  {
    id: "astryx",
    brand: "温润纸墨",
    name: "素构 · 精密光学选配台",
    category: "内容与消费",
    description:
      "以素构暖灰工作面与玉色刻度承载镜头按需装配，实时联动磁吸焦段游标、阻尼光圈旋钮与出厂标定单。",
    signature: [
      "精密磁吸焦段游标与光学阻尼旋钮",
      "卡片式卡口选择与分段镀膜切换",
      "步进滤镜口径与实时标定元数据表",
    ],
    action: "拨动焦段游标与光圈旋钮、选配卡口并确认标定单",
    components: [
      "UiMagneticVernier",
      "UiRotaryDial",
      "UiRadioGroup",
      "UiNumberInput",
      "UiMetadataList",
      "UiButton",
    ],
    theme: {
      design: "astryx",
      palette: "jade",
      decoration: "brushed",
      mode: "light",
    },
    source: "https://astryx.atmeta.com/themes",
  },
  {
    id: "kinetic",
    brand: "先锋着色器",
    name: "光域 · 着色器先锋画报",
    category: "内容与消费",
    description:
      "融合夜间声景母带与先锋运动企划，在有序抖动光影画布上编排焦点卡片、流光选集与四轨信号环。",
    signature: [
      "Bayer 有序抖动与半色调网点光影画布",
      "高反差焦点企划卡片与流光边框母带面板",
      "四轨空间声场信号轨道实时选通",
    ],
    action: "切换抖动网点模式、选择声像企划与切换信号轨道",
    components: [
      "UiDitherCanvas",
      "UiFocusCards",
      "UiGlowBorder",
      "UiSignalOrbit",
      "UiButton",
      "UiBadge",
    ],
    theme: {
      design: "geist",
      palette: "powder-blue",
      mode: "dark",
    },
    source: source("spotify"),
  },
  {
    id: "claude",
    brand: "纸感研究",
    name: "纸语 · Agent 思考伙伴",
    category: "AI 与数据",
    description:
      "温暖纸面与衬线标题承托可审计的 Agent 研究协作流，完整呈现推理链折叠、人工审批与文献溯源。",
    signature: [
      "暖纸衬线限宽阅读面与克制留白",
      "可展开多步推理链与风险分级审批卡",
      "带原文摘录溯源引用与跨视口草稿保持",
    ],
    action: "编辑议题草稿、展开推理链并审批写入请求",
    components: [
      "UiThinkingBlock",
      "UiApprovalCard",
      "UiCitationList",
      "UiTextarea",
      "UiButton",
      "UiBadge",
    ],
    theme: {
      design: "atelier",
      palette: "vermilion",
      decoration: "paper",
      headingFont: "noto-serif",
      mode: "light",
    },
    source: source("claude"),
  },
  {
    id: "ibm",
    brand: "工业蓝图",
    name: "格构 · 算力与数据总控",
    category: "AI 与数据",
    description:
      "合并企业云治理与多区域推理集群监控，在无圆角格构平面内集成陀螺谐振仪、遥测磁贴、可用性切片与节点表。",
    signature: [
      "方正无圆角 1px 连续暗色工程格构",
      "3D 陀螺谐振监测与实时阈值遥测磁贴",
      "多日可用性切片点检与可排序算力节点表",
    ],
    action: "检索与排序算力节点、点检可用性切片与切换调度策略",
    components: [
      "UiGyroResonator",
      "UiTelemetryTile",
      "UiUptimeCard",
      "UiDataTable",
      "UiBadge",
      "UiButton",
    ],
    theme: {
      design: "carbon",
      palette: "cobalt",
      mode: "dark",
    },
    source: source("ibm"),
  },
  {
    id: "brutal-drop",
    brand: "波普粗野",
    name: "波普 · 潮玩发售与交互沙盒",
    category: "产品展示",
    description:
      "以 2px 粗黑描边、零模糊硬偏移投影与波普明黄高对比结构承载限量发售活动与离线核销凭证。",
    signature: [
      "2px 纯黑描边与零模糊硬偏移立体按键",
      "防误触右滑锁定抢购 + 离线 ISO 二维码核验",
      "Bento 规格网格与高对比转化收口区",
    ],
    action: "右滑确认预订资格、切换线下核销码与点击 Bento 卡片",
    components: [
      "UiSlideToConfirm",
      "UiQrCode",
      "UiBentoGrid",
      "UiCtaBand",
      "UiBadge",
      "UiButton",
    ],
    theme: {
      design: "brutal",
      palette: "pop",
      buttonFeel: "stamp",
      mode: "light",
    },
    source: source("figma"),
  },
  {
    id: "nexus-command",
    brand: "玄枢中台",
    name: "玄枢 · 商业运营与对账指挥台",
    category: "工作空间",
    description:
      "冷石灰高密工程中台，将实时吞吐面积图、安全区间弧形表盘、节点心跳矩阵与结算印章收归同一工作面。",
    signature: [
      "冷石灰底板、玄炭主墨与顶边微亮层次",
      "流光趋势面积图与区域压差/负荷表盘",
      "边缘心跳 RTT 矩阵与一键对账签章回单",
    ],
    action: "检视节点 RTT 延迟、切换灵动任务岛并落印交易凭证",
    components: [
      "UiSparkAreaChart",
      "UiArcGauge",
      "UiHeartbeatMatrix",
      "UiDynamicIsland",
      "UiPaymentSeal",
      "UiUptimeCard",
    ],
    theme: {
      design: "nexus",
      palette: "nexus",
      density: "compact",
      mode: "light",
    },
    source: source("linear.app"),
  },
  {
    id: "ios-spatial",
    brand: "液态空间",
    name: "液态 · 流体媒体控制台",
    category: "内容与消费",
    description:
      "透明通透的流体表面配合多态灵动状态岛、指针高光胶囊按钮与弹性分页圆点，演绎媒体与设备控制台。",
    signature: [
      "高通透晴空蓝与多层折射胶囊工具面",
      "五态灵动状态岛实时展开播放详情",
      "收藏微粒开关与弹性分页圆点无缝联动",
    ],
    action: "展开灵动岛控制面板、切换分页页码并点击收藏",
    components: [
      "UiDynamicIsland",
      "UiLiquidActionButton",
      "UiPaginationDots",
      "UiBookmarkToggle",
      "UiButton",
    ],
    theme: {
      design: "ios",
      palette: "ios",
      material: "liquid",
      glassVariant: "clear",
      transparency: 54,
      mode: "light",
    },
    source: source("apple"),
  },
  {
    id: "material-flow",
    brand: "彩阶协作",
    name: "彩阶 · 团队发布审阅室",
    category: "工作空间",
    description:
      "无生硬边框的柔和材质分层，结合消息摇摆铃铛、四问状态机同步按钮与划线核对清单组织跨端发版评审。",
    signature: [
      "色阶分层容器、胶囊选态与彩阶蓝视觉体系",
      "触发→进度→完成→失败重试闭环按钮",
      "带 SVG 描边删除线的发版核对清单与消息提醒",
    ],
    action: "勾选清单项更新进度、触发同步状态机与推送提醒",
    components: [
      "UiAnimatedChecklist",
      "UiActionFeedbackButton",
      "UiNotificationBell",
      "UiTabs",
      "UiBadge",
    ],
    theme: {
      design: "material",
      palette: "google",
      mode: "light",
    },
    source: source("material"),
  },
];
