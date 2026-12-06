import type { Theme } from "@ai-design-system/ui";

export type DesignCaseId =
  | "apple"
  | "stripe"
  | "vercel"
  | "linear"
  | "astryx"
  | "kinetic"
  | "claude"
  | "ibm";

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
    brand: "Apple",
    name: "流璃 · 光学产品画廊",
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
    brand: "Stripe",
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
    brand: "Vercel",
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
    brand: "Linear",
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
    brand: "Astryx",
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
    brand: "Kinetic",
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
    brand: "Claude",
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
    brand: "IBM / Carbon",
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
];
