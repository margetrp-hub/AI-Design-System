---
version: 1.24.0
name: OHLao Craft UI
description: Multi-framework (Vue 3 & React 18/19) design system (@ai-design-system/*) featuring 4 curated primary themes (12 canonical THEME_PACKS & 12 CSS visual language slices), 479 verified exports (248 Vue + 231 React), W3C DTCG tokens, and deterministic anti-slop quality gates.
colors:
  primary: "#282828"
  on-primary: "#ffffff"
  secondary: "#61636c"
  accent: "#0e63e5"
  surface: "#ffffff"
  background: "#f1f2f4"
  border: "#dedfe4"
  glacier-accent: "#0e63e5"
  black-gold-dark: "#e2be68"
typography:
  display:
    fontFamily: Geist, Noto Sans SC, sans-serif
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.03em
  body-md:
    fontFamily: Geist, Noto Sans SC, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: 6px
  md: 10px
  lg: 16px
spacing:
  unit: 4px
  sm: 8px
  md: 16px
  lg: 24px
motion:
  fast:
    duration: 120ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  normal:
    duration: 200ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
  surface-panel:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    rounded: "{rounded.lg}"
---

# OHLao Craft UI · 设计契约

版本：`1.24.0`（2026-12-20 修订）。

## 命名与职责边界

- **组件库正式名称**：**`OHLao Craft UI`**（GitHub 仓库 `margetrp-hub/AI-Design-System`，npm 包作用域 `@ai-design-system/*`，含 `tokens` / `styles` / `effects` / `stream` / `ui` / `react` 六个同版本锁步包）。定位为跨项目 **Vue 3 与 React 18/19 源码组件、W3C DTCG 设计令牌、分层 CSS 视觉语言与 AI 工具链底座**。
- **与云端工坊的边界区分**：**`craft.ohlao.cfd`（联合创意工坊）** 是独立的云端在线主题/皮肤包与客户端创意装扮发布订阅站（分发 `.craft-pack.json` / `.nisoo-skin.json` 等在线皮肤资产），不承担跨框架 UI 组件库职责；两端共享审美标准但代码与分发解耦。
- **单一事实源**：设计令牌以 [tokens.json](packages/tokens/tokens.json) 与 [appearance-presets.js](packages/tokens/appearance-presets.js) 为唯一事实源（自动同步生成符合 W3C DTCG 规范的 [dtcg.tokens.json](packages/tokens/dtcg.tokens.json) 与 `tokens.css`）；组件接口以 [components.md](docs/components.md) 与 [registry/manifest.json](registry/manifest.json)（**479 导出：248 Vue + 231 React**）为准。核心样式由 `packages/styles/src/` 构建为 `core / languages / languages/<design>.css / effects / ai / studio`，内置 `native-controls.css` 与 `scrollbars.css`（兼容 Tailwind CSS v4 `layered.css`）；**12 套整页工坊样板**归属 `apps/catalog/src/cases/` 演示，不打入消费核心包，并由 `npm run ui -- audit` 反 AI Slop 审美门禁与 `npm run ui -- doctor` 核心体积预算门禁守护。验证记录见 [verification.md](docs/verification.md)。

---

## 主题与视觉语言：人话两层体系

换一个主色或改几个圆角不等于新风格。本库将结构造型（`design`）、色板（`palette`）、材质（`material`）、表面肌理（`decoration`）、字体（`font` / `headingFont`）、按钮手感（`buttonFeel`）与动效节奏（`motion`）正交解耦，并封装为开箱即用的主题包（`THEME_PACKS`），按两层暴露给使用者与 AI：

### 1. 默认精选层（开箱即用 · 零选择焦虑）

`UiAppearancePicker` 默认采用单屏零标签极简形态，直出日常体验最拔尖的 **4 套主风格 + 6 颗点缀色 + 3 套字体**（配 4 档字号 14–17px、舒适/紧凑 2 档密度与浅色/深色/跟随系统三态模式）：

- **4 套默认精选主风格（`CURATED_THEME_PACK_IDS` / `DEFAULT_BUNDLES`）**：
  1. **`paper`（素构 · 温润纸墨）**：宣纸微纹（`paper`）、人文衬线展示标题、朱砂红印章按压手感（底层 `design="astryx"` + `palette="vermilion"`），适合知识库、阅读写作与研究型智能体。
  2. **`liquid`（液态 · 玻璃）**：流体凸弧折射镜片、霜透磨砂与宽椭圆悬浮胶囊（底层 `design="ios"` + `palette="ios"`），适合空间感工作台、媒体控制与现代桌面壳。
  3. **`frost-gold`（霜降 · 黑金）**：深邃曜石霜透玻璃配 24K 香槟金拉丝棱线（底层 `design="glass"` + `palette="black-gold"`，默认深色锁定 `previewDarkLock: true`），适合高定品牌展厅、金融与旗舰控制台。
  4. **`ink`（墨界 · 极简工程）**：纯白工程坐标网格、锐角 1px 发丝边框与零阴影利落工作台（底层 `design="geist"` + `palette="neutral-black"`），适合研发平台、API 网关与高密度运维后台。
- **6 颗默认点缀色（`DEFAULT_PALETTES`）**：`vermilion`（朱砂红 `#B83828`）、`ios`（晴空蓝 `#007AFF`）、`black-gold`（鎏金 `#D4AF37`）、`jade`（翡翠绿 `#35765D`）、`iris`（暮紫 `#675BB2`）、`neutral-black`（炭墨 `#282828`），叠加于主风格之上而不破坏其几何解剖结构。
- **3 套默认字体（`DEFAULT_FONTS`）**：`geist`（现代无衬线）、`noto-serif`（中文衬线）、`plex-mono`（工程等宽）。

### 2. 完整扩展层（深度定制与 `#compose` 组合器全集）

当业务需要特定行业气质或独立品牌识别时，可通过 `<UiTheme theme="<packId>" />`、组合器（`#compose`）或 `ALL_*` 预设访问全量 **12 套主题包（`THEME_PACKS`）**、**12 套底层视觉语言切片（`languages/<design>.css`）**、**22 套色板（`ALL_PALETTES`）**、**9 套字体栈（`ALL_FONTS`）**、**7 种表面肌理**与 **14 种布局骨架**。

#### 主题包 ID（`THEME_PACKS`）↔ 底层 `design` 切片对照简表

为彻底消除“对外主题包名称”与“底层 CSS 切片 `data-ui-design` 标识”之间的双名困惑，全仓统一遵循下表映射（同时通过 `LEGACY_THEME_PACK_ALIASES` 100% 兼容历史别名）：

| 层级 | 主题包 ID（`<UiTheme theme="...">`） | 标准中文名称 | 底层视觉语言切片（`languages/<design>.css`） | 默认色板 `palette` | 默认明暗与材质特征 | 常见历史兼容别名（自动映射） |
| --- | --- | --- | --- | --- | --- | --- |
| ★ 默认精选 | `paper` | 素构 · 温润纸墨 | `astryx`（`astryx.css`） | `vermilion` | 浅色 · 宣纸微纹 + 衬线标题 + 印章按压 | `vermilion-paper`, `astryx-jade` |
| ★ 默认精选 | `liquid` | 液态 · 玻璃 | `ios`（`ios.css`） | `ios` | 浅色 · 液态折射 `liquid` + 清透胶囊 | `ios-liquid-glass`, `ios-liquid-dark` |
| ★ 默认精选 | `frost-gold` | 霜降 · 黑金 | `glass`（`glass.css`） | `black-gold` | 深色锁态 · 曜石磨砂玻璃 + 拉丝鎏金 | `black-gold`, `liquid-black-gold` |
| ★ 默认精选 | `ink` | 墨界 · 极简工程 | `geist`（`geist.css`） | `neutral-black` | 浅色 · 工程网格 + 零阴影锐角发丝框 | `clarity`, `geist`, `swiss-minimal` |
| 扩展主题包 | `frost` | 霜降 · 冰川 | `glass`（`glass.css`） | `glacier` | 浅色 · 冰川琉璃磨砂 + 棱纹玻璃 | `liquid-glass`, `liquid-glacier` |
| 扩展主题包 | `wasteland` | 废土 · 工业重工 | `carbon`（`carbon.css`） | `wasteland-industrial` | 深色 · 直角工业蓝图 + 等宽仪表 | `grid`, `carbon-blueprint` |
| 扩展主题包 | `tonal` | 彩阶 · 质感层级 | `material`（`material.css`） | `google` | 浅色 · 无硬框色调分层 + 胶囊激活态 | `google-m3-light`, `google-m3-dark` |
| 扩展主题包 | `atelier` | 织光 · 柔光展陈 | `atelier`（`atelier.css`） | `iris` | 浅色 · 舒展字阶 + 漫射光晕 + 立体按压 | `atelier-soft`, `atelier-iris` |
| 扩展主题包 | `pop` | 波普 · 粗野扁平 | `brutal`（`brutal.css`） | `pop` | 浅色 · 2px 纯黑实框 + 零模糊硬偏移影 | `pop-brutal` |
| 扩展主题包 | `nexus` | 玄枢 · 商业中台 | `nexus`（`nexus.css`） | `nexus` | 浅色 · 石面灰阶 + 玄炭主墨高密驾驶舱 | `nexus-console` |
| 扩展主题包 | `bento` | 便当 · 柔影卡片 | `bento`（`bento.css`） | `bento` | 浅色 · 暖白大圆角便当盒网格 + 柔影 | `bento-saas` |
| 扩展主题包 | `obsidian` | 曜石 · 极光终端 | `obsidian`（`obsidian.css`） | `obsidian` | 深色 · 纯黑 OLED 终端 + 紫青极光描边 | `obsidian-oled` |
| 基础零预设底板 | —（直接传 `design="base"`） | 静序 · 纯平工作台 | `base`（`base.css`） | `cobalt` / `default` | 浅/深通用 · 零阴影纯平色块 + 1px 细框 | — |

> 注：`frost`（冰川浅色）与 `frost-gold`（黑金深色）共用 `languages/glass.css` 几何与毛玻璃解剖规则，通过色板、明暗与拉丝/棱纹装饰区分；`languages/base.css` 为未指定主题包时的中性工作台基线，因此 **12 套 `THEME_PACKS`** 与 **12 份 `languages/<design>.css` 切片**共同构成完整主题矩阵。`console` / `workspace` / `warm` 仅作为底层结构种子保留向后兼容。

---

## 组件三级使用指南（479 导出分层选型）

全库共验证导出 **479 个生产组件（248 Vue + 231 React）**。为避免人和 AI 在平铺列表中迷失或将重度特效塞进常规业务后台，所有场景严格按三级优先级选用：

| 优先级层级 | 适用频率与场景 | 代表组件与子包入口 | 选型铁律 |
| --- | --- | --- | --- |
| **第一级：Core 主力基础件** | **日常 90% 页面必用**（通用后台、设置、CRUD 表格、表单弹窗、应用外壳） | `@ai-design-system/{ui,react}/core`：`UiTheme`、`UiAppearancePicker`、`UiButton`、`UiInput`、`UiTextarea`、`UiSelect`、`UiCheckbox`、`UiRadioGroup`、`UiSwitch`、`UiTabs`、`UiDialog`、`UiDrawer`、`UiPopover`、`UiPopconfirm`、`UiDropdownMenu`、`UiTooltip`、`UiDataTable`、`UiTable`、`UiPagination`、`UiPanel`、`UiBadge`、`UiAlert`、`UiToastProvider`、`UiEmptyState`、`UiSkeleton`、`UiLayout`（Vue）等约 30 个核心原语 | 新建常规页面**只从第一级起步**；分段切换统一用 `<UiTabs variant="segment" />`，区间滑块统一用 `<UiSlider>`，横幅告警统一用 `<UiAlert>` |
| **第二级：AI 与工作台套件** | **智能体对话、研发运维控制台与协作看板** | `/ai` 与 `/core` 工作台域：`UiAgentShell`、`UiChatMessage`、`UiThinkingBlock`、`UiApprovalCard`、`UiCitationList`、`UiAiComposer`、`UiSlashCommandMenu`、`UiAgentPlanBar`、`UiTaskLog`、`UiLogStreamPanel`、`UiKanbanBoard`、`UiStatCard`、`UiFilterBar`、`UiPageHeader`、`UiCommand`、`UiExpandableSearch` | 仅在存在真实流式会话、工具调用、命令流或高密筛选指标时引入；业务状态必须来自真实服务端回执 |
| **第三级：行业积木与光学/着色器实验室** | **窄域垂直业务、高转化营销首屏、品牌画廊或交互沙盒** | 垂直域（MaaS 网关、RBAC/2FA、财务对账、媒体对比 `UiDualCompare`、离线二维码 `UiQrCode`）及 `/effects`、`/studio`（`UiLiquidGlassDock`、`UiDitherCanvas`、`UiProgressiveBlur`、`UiMorphPopover`、`UiSlotCounter`、`UiRotaryDial`、`UiMagneticVernier`、`UiPullCordSwitch`、`UiElasticSlider`、`UiWaveLoader`、原创「栖间」空间组件等） | **按需克制点选**：严禁 AI 在常规管理后台、表单设置或医疗/财务严肃页面中无故堆砌物理旋钮、拉绳开关或全屏 WebGL 着色器 |

**整页工坊样板口径**：`apps/catalog/src/cases/design-cases.ts` 共维护 **12 套整页工坊样板**（含首批 8 套经典旗舰母版 `apple`、`stripe`、`vercel`、`linear`、`astryx`、`kinetic`、`claude`、`ibm` 以及 4 套扩展行业样板 `brutal-drop`、`nexus-command`、`ios-spatial`、`material-flow`，覆盖「产品展示 / 工作空间 / 内容与消费 / AI 与数据」4 大类），仅供在线工坊视口仿真与代码参考，零体积打入消费端 npm 包。

---

## 材质、字体与十四种页面骨架

### 玻璃、光学折射与透明度

`material="liquid"` 使用透底填充、凸弧边缘位移层与指针高光，`transparency` 取值 `0–100`（`0` 实体底，`100` 完全透明填充但保留轮廓与双菲涅尔高光）。`glass` 使用透明模糊材质；`frosted` 为较实的磨砂表面；`solid` 为实体表面。

`UiSurface` 和 `UiLayout` 导航内部的光学层独立生成圆角矩形法向位移图（24 项 LRU 缓存），SVG 仅处理背景，文字不进入位移滤镜。`glassVariant="clear"` 保留背景细节，`regular` 柔化背景以优先保障阅读。依据 [Apple Materials](https://developer.apple.com/design/human-interface-guidelines/materials)，悬浮导航、灵动岛与短控件是重点使用位置；长正文与密集数据表应保持稳定实体或低噪表面。Chromium 启用硬件加速位移折射，其他引擎平滑回退至 CSS 毛玻璃；`prefers-reduced-transparency` 下自动回退实体背景。

### 字体是按需可用资源

正文和标题分别由 `font` / `headingFont` 选择（全量 9 套：系统原生 `system`、`geist`、思源黑体 `noto-sans`、思源宋体 `noto-serif`、`plex-mono`、`manrope`、`space-grotesk`、`fraunces`、霞鹜文楷 `wenkai`）。拉丁字体自动由 Noto 中文补齐字形；当 `noto-serif` 或 `wenkai` 与紧凑拉丁语言搭配时自动校准标题字距。`@ai-design-system/ui` 与 `@ai-design-system/react` **不强绑字体二进制体积**，消费项目按需单独安装 `@fontsource/*` 包或回退系统字体栈，并保留对应 SIL OFL 许可。

### 可消费的十四种页面骨架

`UiLayout`（Vue）的 `header / navigation / default / aside / footer` 插槽由宿主持有内容，切换 `pattern` 不销毁内部输入状态，窄容器自动降级为纵向流式且保留全部 `aside` 可达性：

| 骨架 `pattern` | 适合什么任务 | 主要空间关系 |
| --- | --- | --- |
| `sidebar` | 管理后台、设置、资源管理 | 稳定侧栏导航 + 连续主工作区 |
| `topbar` | 模块较少的门户、客户入口 | 顶部横向导航 + 宽幅内容区 |
| `master-detail` | 工单、客户、消息、资产审阅 | 列表上下文常驻 + 右侧详情审阅 |
| `workbench` | AI 创作、代码/文档编辑、深度分析 | 左资源 / 中主任务 / 右属性或证据三栏 |
| `editorial` | 知识库、长文章、研究报告 | 限宽舒适阅读列 + 章节目录导航 |
| `bento` | 产品概览、能力矩阵展示 | 主焦点大卡 + 次级事实便当盒网格 |
| `settings` | 账户、通知与系统参数配置 | 分组二级导航 + 限宽对齐表单 |
| `split` | 开户引导、首次设置、品牌登录 | 一侧聚焦短表单，另一侧展示价值或视觉；手机顺序堆叠 |
| `focused` | 登录、二次验证、单项快速提交 | 单列窄幅居中聚焦，最短操作路径 |
| `conversation` | AI 助手、客服与多轮审阅 | 独立滚动会话列表 + 限宽消息流 + 吸底输入框 |
| `board` | 敏捷迭代、交付流转、多列看板 | 横向状态分列，窄屏局部横滚 |
| `command-center` | 算力拓扑、运行监控与指挥台 | 中央核心态势 + 两侧遥测磁贴 + 底部事件流 |
| `showcase` | 产品发布首页、光学与品牌画廊 | 首屏大幅视觉舞台 + 下屏规格对比与转化收口 |
| `studio` | 图像、音视频与多轨画布工具 | 中央创作画布 + 工具侧栏 + 底部时间线轨道 |

骨架不自带业务路由、鉴权或请求逻辑。参考来源包括 [Linear](https://linear.app/now/behind-the-latest-design-refresh)、[Carbon 2x Grid](https://carbondesignsystem.com/guidelines/2x-grid/overview/)、[Shadcn Admin](https://github.com/satnaing/shadcn-admin/tree/e16c87f213a5ba5e45964e9b67c792105ec74d26)（MIT）、[Tailark Blocks](https://github.com/tailark/blocks/tree/8139698115c1341bfd2e3e286c04bb4d8146f472)（MIT）与 [assistant-ui Thread](https://github.com/assistant-ui/assistant-ui/blob/7854908de003619397e9e30c578eb926246d2068/packages/ui/src/components/react/assistant-ui/elements/thread.aui.tsx)（MIT），均以自有组件与 CSS 独立实现；受自定义许可限制的第三方模板（如 Square UI）未纳入本库。

---

## 色彩分工、配对与动效纪律

### 气质与层次原则

稳定、清晰、有秩序感。工作台以多级中性表面（`canvas → surface → raised → overlay`）承载高密信息，辅以克制的 1px 发丝边界或明度分区（`.ui-surface-block`）；营销展示页可提高视觉张力，但不把整屏渐变、重阴影或循环动效强加为后台默认。没有机械的“60/30/10”死公式，色彩始终服从角色语义与 WCAG AA 对比度（正文 `>= 4.5:1`，控件边界与轨道 `>= 3:1`）。

### 颜色的四种分工

| 角色 | 对应实现 | 使用方式 |
| --- | --- | --- |
| 中性底 | `canvas / surface / raised / soft / text / muted` | 页面、输入与连续工作面；明暗双模均保持清晰层级与稳定对比 |
| 品牌与行动 | `accent / on-accent / accent-soft`，`UiTheme.palette` | 主按钮、激活态与关键焦点；按钮主次由操作优先级决定 |
| 结果与风险 | `info / success / warning / danger` 及各自 `soft` | `UiBadge`、`UiAlert`、`UiToastProvider`；配合明确状态文字，不随主题换色改变风险含义 |
| 分类与身份 | `category-{blue,violet,teal,amber,rose,lime}-{soft,ink,solid}` | 项目、团队、资源类型（可通过 `@ai-design-system/tokens` 的 `colorRecipes.workbench / soft / garden` 按稳定对象 ID 分配，不用行索引取色） |

```vue
<UiPanel color="blue" title="资料整理" description="同一项目的身份保持一致">
  <UiAvatar name="OHLAO" color="blue" />
  <UiBadge color="blue">资料项目</UiBadge>
  <UiProgress color="blue" label="整理进度" :value="72" />
  <UiBadge tone="success">已保存</UiBadge>
</UiPanel>
```

`UiPanel.color` 保留分类属性兼容，不自动绘制突兀的彩色顶线或标题底色；`UiBadge` 同时传入非 `neutral` 的 `tone` 与 `color` 时，状态语义 `tone` 优先。图标容器遵循固定步进（`16 / 24 / 32 / 40px`），内嵌面板遵循同心圆角推导（`--ui-inner-radius: max(0px, calc(var(--ui-panel-radius) - var(--ui-inset)))`），数值与金额统一启用 `tabular-nums`。

### 可复用动效与合成器性能边界

| 关系 | 实现 | 节奏与边界 |
| --- | --- | --- |
| 直接操作反馈 | `UiButton`、`UiSwitch`、选择态与焦点环 | `fast`（默认 `120ms`）；事件立即响应，边界零跳动，禁用 `transition: all` |
| 内容出现 / 退出 | `UiTransition`: `fade / slide / scale / page` | `normal` 进入（`200ms`）、`fast` 退出（`120ms`）；支持快速打断反向，退出即置 `inert` |
| 聚焦工作面 | `UiDialog` / `UiDrawer` / `UiMorphPopover` | `enter`（`240ms`）；顶层栈隔离处理 `Escape` 逐层关闭并精确归还触发器焦点 |
| 导航与指示器 | `UiTabs`（`trackDualSpringIndicator`）、`withThemeTransition` | 仅驱动合成器友好的 `transform` / `opacity`；整页换肤自动联动 View Transition 或瞬态防抖抑制闪烁 |
| 加载与异步结果 | `UiAsyncState`、`UiActionFeedbackButton`、`UiWaveLoader`、`UiTaskLog` | 成功态必须来自真实回执；未知时长禁造假百分比；离屏、后台标签页与 `prefers-reduced-motion: reduce` 下 `0` 空转开销 |

## 吸收依据与开源合规边界

- `EXTRACTED`：[Atlassian Color Roles](https://atlassian.design/foundations/color/)、[Radix Colors Scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) 与 [W3C WCAG 2.2 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) 指导语义色分层与非纯色状态传达。
- `EXTRACTED / THIRD-PARTY-ANALYSIS`：[awesome-design-md](https://github.com/VoltAgent/awesome-design-md/tree/fcc70284932276d085f01ef9f83edde90b1258cb)、[Astryx Themes](https://astryx.atmeta.com/themes)、[Apple Materials](https://developer.apple.com/design/human-interface-guidelines/materials)、[Magic UI](https://magicui.design/)（MIT 署名保留于 `THIRD_PARTY_NOTICES.md`）、[KitesMotion](https://kitesmotion.com/a/a-board-of-36-polished-ui-moments-978615) 与 [0kzh/glisse](https://github.com/0kzh/glisse)（MIT）提供结构比例与物理机制参考。
- `IMPLEMENTED / LOCAL-ONLY`：全部视觉语言、组件接口、WebGL 着色器与工坊「栖间」空间几何均为本仓库自有 MIT 实现，不包含外部品牌私有字体、商标、人物插画或受限商业模板。完整来源台账见 [design-absorption.md](docs/design-absorption.md) 与 [project-absorption-ledger.md](docs/project-absorption-ledger.md)。
