---
version: 27.102.2
name: Craft UI
author: OHLao
description: Multi-framework (Vue 3 & React 18/19) layered design system (@ai-design-system/*, L0–L4) with 4 curated primary themes (12 THEME_PACKS & 12 CSS language slices), 610 verified components (310 Vue + 300 React), disjoint primitives/domain/micro CSS slices, W3C DTCG tokens, 10 interaction & micro-data standards, and deterministic anti-slop & layer boundary gates.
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
  editorial-serif:
    fontFamily: Noto Serif SC Variable, Noto Serif SC, serif
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1.6
  reading-wenkai:
    fontFamily: LXGW WenKai, serif
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.8
  code-mono:
    fontFamily: IBM Plex Mono, ui-monospace, monospace
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5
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

# Craft UI · 设计契约

版本：`27.101.3`（2027-01-01 修订）

## 命名与单一事实源

| 维度 | 契约口径 |
| --- | --- |
| **组件库名称** | **`Craft UI`**（作者 `OHLao`，仓库 `ohlao/CraftUI`，包作用域 `@ai-design-system/{tokens,styles,effects,stream,ui,react}`） |
| **与云端工坊边界** | `craft.ohlao.cfd`（联合创意工坊）仅分发桌面/智能体在线皮肤包（`.craft-pack.json`），与本组件库代码解耦 |
| **令牌事实源** | [tokens.json](packages/tokens/tokens.json) · [appearance-presets.js](packages/tokens/appearance-presets.js) → 自动构建 [dtcg.tokens.json](packages/tokens/dtcg.tokens.json) 与 `tokens.css` |
| **分层架构与边界门禁** | [ARCHITECTURE-LAYERS.md](docs/ARCHITECTURE-LAYERS.md)（`L0–L4` 严格无环）：JS 子路径按 `./primitives` / `./domain` / `./charts` / `./kinetic` / `./ai` / `./effects` 分层（`./core` 向后兼容）；CSS 拆为互斥切片 `primitives.css` + `domain.css` + `micro.css`（`core.css` 等价兼容）+ `languages/shared.css` + 12 份纯增量 `languages/<design>.css` / `layered-core.css` / `layered.css`；由 `npm run check:layers` 守护 |
| **组件与样式事实源** | [registry/manifest.json](registry/manifest.json)（**610 组件：310 Vue + 300 React**）· [components.md](docs/components.md)；含 6 件触控微雕控件与 10 种 `UiBottomNav` 物理动效模式 |
| **样板与门禁** | **12 套整页工坊样板**解耦于 `apps/catalog/src/cases/`（零打入消费包）；由 `ui doctor`（含分层切片预算）、`check:layers` 与 `ui audit` / `ui optimize` 守护 |

---

## 十大交互、文案与信息架构铁律

所有界面、工坊样板与 AI 生成代码默认执行以下 10 条硬标准：

| # | 标准 | 核心做法 | 可执行判定标准（Pass / Fail） |
| --- | --- | --- | --- |
| 1 | **自解释** | 砍掉页头、面板、表单下解释界面的废话说明文；用视觉层级、占位示例、`<kbd>` 键位与 2–5 字精确动词自解释 | 遮住全部副标题后新用户 3 秒内仍能看懂主操作；非必要不传 `description`（确需风险/边界提示时 `<=60` 字） |
| 2 | **渐进式披露** | 首屏仅保留主任务舞台与高频操作；源码、高级参数、原始 JSON 与次级分类收进抽屉、浮层或折叠区按需展开 | 常规任务零展开一步完成；展开与收起保留草稿和焦点，不把校验报错或未保存态藏入折叠区 |
| 3 | **空间连续性** | 同级切换使用共享弹簧滑移胶囊，跨层展开与换肤仅驱动 GPU `transform` / `opacity` 或安全 `View Transition` | 切换页签、弹层或视口尺寸零硬切闪烁、零 CLS 跳动，保留各视图滚动位置与输入草稿 |
| 4 | **键盘优先与指令化** | 全局支持 `/` 聚焦搜索、`⌘K / Ctrl+K` 命令中心回车直接执行动作、`Esc` 逐层退出，关键按钮附克制 `<kbd>` 键位 | 纯键盘不碰鼠标即可完成检索、换肤、主动作与退出，且中文 IME 选字 `Enter` 零误提交 |
| 5 | **乐观更新** | 常规切换、保存、重置、归档与筛选本地 `0ms` 即时更新目标状态，后台异步同步，失败回滚并保留原草稿 | 点击后 `<=16ms` 即刻刷新视图，严禁用全屏阻塞 Loading 遮罩锁死连续操作 |
| 6 | **撤销优于确认** | 可逆删除、归档、重置与批量变更严禁弹确认框，默认直接生效并弹带悬停暂停倒计时的 `撤销` Toast（支持 `⌘Z / Ctrl+Z`） | 常规可逆流 `0` 个 `window.confirm` 或模态确认窗；仅不可逆毁灭性动作使用就近 `UiPopconfirm` 或长按 `holdDuration` |
| 7 | **边缘状态的同等打磨** | 空结果、首次加载骨架、失败/中断恢复与极长多语言文案按正式主舞台标准设计 | `0` 结果含纠错/意图推荐与一键清空；骨架等高 `0` 跳动；错误态保留草稿原地单键重试；`390px` 与 `1440px` 零溢出 |
| 8 | **上下文感知** | 持久化记忆框架视角（`Vue | React`）、外观主题、筛选条件与阅读锚点；页面下滚吸顶凝聚快捷动作 | 跨页或刷新无需重选框架与偏好；长流式内容上滚自动停跟并浮现“回到底部”入口 |
| 9 | **意图驱动** | 按用户“想完成什么任务”组织入口、命令面板与检索词映射，而非强迫记忆底层组件类名 | 命令面板与 `ui find` 支持按“撤销 / 键盘指令 / 渐进披露 / 空状态 / 信息重力”等意图词一步直达动作或原语 |
| 10 | **信息重力、单义单语与数据降噪** | 大号 KPI 必绑中文眉标；异构数据禁中点 `·` 拼汤，强制按 `L1–L4` 四级重力分层；单卡单义单语零回声；隐藏技术内脏；零值自动折叠并统一数字格式 | 见下方 **第 10 条铁律 5 项硬标准**（由 `ui audit` / `design_audit` 配合 4 层浏览器审校共同守护） |

### 第 10 条铁律 · 5 项硬标准（全项目通用）

1. **主指标必有眉标绑定（禁用裸奔主值）**：任何大号 KPI / 余额上方或左上必须贴身给出 `2–4` 字中文主指标名（如 `可用余额`），绝不把主值名字丢到下一行跟其他字段混排。
2. **严禁异构数据「中点拼汤」**：`·` 仅允许连接同层级、同语义的短词（如 `中文 · 14px`）；跨层信息强制按 **4 级重力** 拆开：
   - **L1 核心主值**：卡片唯一大数字 / 主标题；
   - **L2 独立副 KPI**：独立的微胶囊或对齐的 Key-Value 槽位（如 `缓存命中 74%`）；
   - **L3 实体身份与主操作**：脱敏 Key / 主操作按钮；
   - **L4 来源与新鲜度元数据**：最低对比度；时间戳必须自带动词（如 `12:33 同步`、`已于 12:28 刷新`），禁止裸放日期。
3. **单义单语、零回声**：同一状态在一张卡 / 一个顶栏只出现一次；中文主界面禁止无信息量的英文装饰词（`ACTIVE`、`STANDBY`、`NATIVE CHANNEL`、`OFFICIAL OAUTH`、`Weekly` 全部统一为自然中文，仅保留真实产品 / 协议专名如 `PRO`、`MCP`、`Responses`）。
4. **业务对象优先、隐藏技术内脏**：卡片主标题和摘要行禁止直接暴露原始哈希文件名、UUID `thread_id`、百字系统命令路径、内部皮肤 ID（如 `ohlao-muse` / `craft-material-light`）及“点击编辑配置”类教学废话，全部折叠进详情 / 悬停 / 编辑态。
5. **零值降噪与数字格式统一**：无采集数据的明细模块（如全 `0%` / `0ms`）自动折叠为单行提示，禁止空占半屏；全站金额、百分比、时间格式保持同一口径（统一千分位如 `\$41,366.60`、`tabular-nums`）。
6. **四项专业数据边界补丁**：
   - **三态数值诚实（`0` ≠ `未采集` ≠ `失败`）**：真实零值显示 `\$0.00` / `0%`；未采集或未配置显示 `—`（配低调 `尚未同步`）；刷新失败保留上次成功值并提示异常，严禁 `val ?? 0` 用 `0` 冒充未知或报错。
   - **异常穿透降噪（Exception-First）**：仅全正常 / 全 0 无数据明细允许折叠；任何报错、限流、余额预警、待审批或临床危急值必须穿透折叠直出首屏顶部。
   - **涨跌幅必带基线与语义极性**：禁止裸写 `+12.4%`，必须带周期（如 `较昨日 +12.4%`）；区分正向指标（命中率上升=绿）与负向指标（错误率/消耗/耗时上升=红），禁止所有 `+` 号无脑染绿。
   - **单位降级与同行齐平**：`$ / ¥ / .60 / % / ms` 降字号/降字重弱化，突出整数主干；同行 KPI 卡片 L1–L4 槽位等高对齐，表格数值列右对齐 + `tabular-nums`。

### 数值语义视觉编码（何时用裸数值 vs 何时做设计）

- **用「裸数值 / 纯文本」的 3 类场景**：无阈值、无配额上限、仅用于核对或常规明细的数字（如时间戳 `12:33 同步`、版本号、请求总数、表格常规列、全正常的 `0 异常` 计数），保持安静纯文本 + `tabular-nums`，绝不画蛇添足套胶囊或配图表。
- **需要「图形 / 组件设计」的 7 类核心数值**（仅把设计预算花在影响判断与动作的数值上）：

| 数值作用 | Craft UI 推荐组件 | 明确禁用 |
| --- | --- | --- |
| **核心存量 / 财务余额** | `UiStatCard` + `UiRollingNumber`（必填眉标 + 前缀/小数位弱化） | 塞进进度条/大圆环；金额四舍五入丢分 |
| **配额 / 容量 / 限额消耗** | 焦点窗口用 `UiQuotaGauge` + `UiQuotaAlertStrip`；行内/紧凑卡用 `UiProgress` | 只写 `18/30` 看不出余量；列表每行塞大饼图 |
| **实测 vs 目标线（达标对比）** | `UiBulletBar`（当前值 + 目标竖线 + 警戒区） | 孤立百分比看不出是否达标 |
| **构成占比 / 多维拆解** | 2–4 项用 `UiProportionBar` / `UiSplitArcChart`；>4 项用 `UiMetricBarChart` | 粗圆角彩虹甜甜圈图（`borderRadius: 999`） |
| **时间波动 / 周期排期** | 卡片内嵌 `UiSparkAreaChart`；分析区 `UiTrendChart` / `UiLiveSpreadChart`；重置日 `UiCalendarMonth` | 纯日期列表替代日历；卡内塞满带坐标轴缩微图 |
| **离散异常 / 待办队列** | 紧凑 `UiBadge`（仅异常/待办给语义色且可点筛选；`0` 异常静默） | 把 `0 异常` 做成 36px 巨字卡 |
| **身份属性 / 新鲜度** | `UiMetadataList` 或 L4 低对比次行（时间必带动词） | 用 `·` 把属性与 KPI 揉成中点汤 |

### 标签（Tag）与徽章（Badge）设计铁律

- **职责分家**：**Badge（`UiBadge` / `UiTaskLifecycleBadge`）**= 只读状态、数量或风险信号（默认不可点）；**Tag（`UiTag` / `UiTagInput`）**= 业务分类、筛选条件或可移除属性（支持点击筛选或 `×` 清除）。严禁拿只读 Badge 冒充按钮，也禁止给不可点胶囊加手型/悬停变色。
- **何时用**：① 实时风险与待办状态（报错/限流/待审批/运行中）；② 同列表中决定动作的高价值区分维度（最多 1–2 个，如 `PRO`、`主账号`）；③ 可交互已选筛选条件。
- **何时绝不用（反彩虹胶囊病）**：① 常规属性（时间、URL、版本号、脱敏 Key、字号、语言）直接纯文本，**不套胶囊**；② 单张卡片可见彩色胶囊**上限 `<= 2` 个**（最多 1 状态 Badge + 1 关键分类 Tag）；③ 列表 95% 为“正常/启用”时，**正常态静默灰或省略**，只把彩色留给预警/异常/焦点；④ 禁止与标题/绿点形成状态回声复读。
- **怎么用**：三档权重分明（高危 `danger` 高对比软底/圆点 → 关注 `warning/info` 柔和半透底+细框 → 分类 `neutral` 无彩浅灰/细框）；统一 `11–12px`、`font-weight: 500`、单行不折行（`2–4` 字中文 / `<=12` 字符专名）；状态徽章优先采用 **小圆角（`4–6px` / `--ui-badge-radius`）而非全圆药丸** 以防与按钮混淆，侧栏导航计数采用纯灰裸数字，同一个状态词全站锁死同一语义色；状态 Badge 固定锚定右上角或标题右侧首位。
- **仪表盘改版闭环与封顶微工艺（吸收 `unslop-dashboard` MIT 方法论）**：
  - **改前盘点契约（Data-Preservation Inventory）**：重构任何业务页前先清单化记录全部标签、数值、日期、状态与事件，交付前逐项核对确保 0 篡改、0 丢失，严禁捏造假数据或假折线图填补空槽（无真实时序就不画图）。
  - **5 层施工序与眯眼测试**：按 `间距 → 色彩 → 图标 → 字阶 → 微图与细节` 逐层打磨；页标题克制（`18/600`），主数字为眉标 `2.5–2.7×` 且保持**中性强墨**（语义色仅落 10% 极小锚点），眯眼测试时主数字必须第一个跳出；`UiStatCard` 微图支持 `sparkVariant="area" | "dots" | "ticks"` + `sparkFocusRange` 焦点区间着色。
  - **Searchable-ID 与首尾脱敏**：用户会拿来搜索核对的业务号（订单号/工单号）小号灰字贴标题右；内部 UUID/哈希直接隐藏；长 Key 保留首尾辨识段（`sk-live-•••9f2a`），禁止尾部盲截断。

---

## 两层主题体系（`THEME_PACKS` ↔ `design` 切片）

结构造型（`design`）、色板（`palette`）、材质（`material`）、肌理（`decoration`）、字体（`font`）与动效（`motion`）正交解耦，按两层暴露：

- **默认精选层（`UiAppearancePicker` 单屏零标签直出）**：**4 套主风格**（`paper` / `liquid` / `frost-gold` / `ink`）+ **6 颗点缀色**（`vermilion` / `ios` / `black-gold` / `jade` / `iris` / `neutral-black`）+ **3 套字体**（`geist` / `noto-serif` / `plex-mono`）+ 4 档字号、双密度与明暗/系统三态。
- **完整扩展层（`<UiTheme theme="...">` 与 `#compose`）**：**12 套 `THEME_PACKS`**、**12 套 `languages/<design>.css` 切片**、**22 套色板**、**9 套字体**、**7 种表面肌理**与 **14 种布局骨架**（`LEGACY_THEME_PACK_ALIASES` 自动兼容历史别名）。

| 层级 | 主题包 ID | 标准名称 | 底层切片（`languages/*.css`） | 默认色板 | 明暗与核心特征 | 历史兼容别名 |
| --- | --- | --- | --- | --- | --- | --- |
| ★ 精选 | `paper` | 素构 · 温润纸墨 | `astryx` | `vermilion` | 浅色 · 宣纸微纹 + 衬线标题 + 朱印按压 | `vermilion-paper`, `astryx-jade` |
| ★ 精选 | `liquid` | 液态 · 玻璃 | `ios` | `ios` | 浅色 · 凸弧折射镜片 + 清透双岛胶囊 | `ios-liquid-glass`, `ios-liquid-dark` |
| ★ 精选 | `frost-gold` | 霜降 · 黑金 | `glass` | `black-gold` | 深色锁态 · 曜石磨砂玻璃 + 香槟金拉丝棱线 | `black-gold`, `liquid-black-gold` |
| ★ 精选 | `ink` | 墨界 · 极简工程 | `geist` | `neutral-black` | 浅色 · 工程网格 + 1px 锐角发丝框 + 零阴影 | `clarity`, `geist`, `swiss-minimal` |
| 扩展 | `frost` | 霜降 · 冰川 | `glass` | `glacier` | 浅色 · 冰川琉璃磨砂 + 长虹棱纹 | `liquid-glass`, `liquid-glacier` |
| 扩展 | `wasteland` | 废土 · 工业重工 | `carbon` | `wasteland-industrial` | 深色 · 直角工业蓝图 + 等宽仪表 | `grid`, `carbon-blueprint` |
| 扩展 | `tonal` | 彩阶 · 质感层级 | `material` | `google` | 浅色 · 无硬框色调分层 + 胶囊指示器 | `google-m3-light`, `google-m3-dark` |
| 扩展 | `atelier` | 织光 · 柔光展陈 | `atelier` | `iris` | 浅色 · 舒展字阶 + 漫射光晕 + 立体按压 | `atelier-soft`, `atelier-iris` |
| 扩展 | `pop` | 波普 · 粗野扁平 | `brutal` | `pop` | 浅色 · 2px 纯黑实框 + 零模糊硬偏移影 | `pop-brutal` |
| 扩展 | `nexus` | 玄枢 · 商业中台 | `nexus` | `nexus` | 浅色 · 冷石灰阶 + 玄炭主墨高密驾驶舱 | `nexus-console` |
| 扩展 | `bento` | 便当 · 柔影卡片 | `bento` | `bento` | 浅色 · 暖白大圆角便当盒网格 + 柔影 | `bento-saas` |
| 扩展 | `obsidian` | 曜石 · 极光终端 | `obsidian` | `obsidian` | 深色 · 纯黑 OLED 终端 + 紫青极光描边 | `obsidian-oled` |
| 基线 | `design="base"` | 静序 · 纯平工作台 | `base` | `cobalt` / `default` | 浅/深通用 · 零阴影纯平分区 + 1px 细框 | — |

---

## 组件三级选型纪律（602 导出）

| 层级 | 场景占比与边界 | 核心导出示例 | 选型铁律 |
| --- | --- | --- | --- |
| **第一级：Core 主力件** | **日常 90% 页面必用**（后台、设置、CRUD、弹窗、外壳） | `UiTheme`, `UiAppearancePicker`, `UiButton`, `UiInput`, `UiSelect`, `UiSwitch`, `UiTabs`, `UiDialog`, `UiDrawer`, `UiPopconfirm`, `UiCommand`, `UiDataTable`, `UiPanel`, `UiAlert`, `UiToastProvider`, `UiEmptyState`, `UiSkeleton` 等 30 件 | 新建页面一律从第一级起步；分段切换用 `<UiTabs variant="segment" />`，横幅告警用 `<UiAlert>` |
| **第二级：AI 与工作台** | **流式会话、研发控制台与运营看板** | `UiAgentShell`, `UiChatMessage`, `UiThinkingBlock`, `UiApprovalCard`, `UiCritiqueCard`, `UiPreviewBanner`, `UiThemeTokenEditor`, `UiAiComposer`, `UiSlashCommandMenu`, `UiTaskLog`, `UiFilterBar`, `UiStatCard`, `UiBulkActionBar`, `UiShortcutKey`, `UiAsyncState` | 按真实流式会话、工具调用或高密筛选需求叠加；业务终态必须来自真实回执 |
| **第三级：行业与光学实验室** | **窄域业务、品牌首屏或交互画廊** | 10 大垂直业务域 + `UiLiquidGlassDock`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiMorphPopover`, `UiRotaryDial`, `UiPullCordSwitch` 及原创「栖间」空间原语 | **严格按需点选**：禁止往常规后台、表单或严肃医疗/财务页乱塞旋钮、拉绳或全屏 WebGL 着色器 |

---

## 材质、字体与十四种页面骨架

- **光学材质边界**：`material="liquid"`（`glassVariant="clear" | "regular" | "tinted"`，`transparency: 0–100`）采用 24 项 LRU 缓存圆角位移图，文字不入滤镜，仅用于悬浮栏/胶囊/短控件；密集表格与长文保持 `solid` 或低噪表面。`prefers-reduced-transparency` 自动回退实体底。
- **零位移与微交互纪律**：卡片 hover 严禁缩放或改变盒尺寸；滚轮/跳字数值（`UiSlotCounter` / `UiRollingNumber`）默认左对齐（`justify-self: start`）并在切换宽→窄数值（如“累计 → 今日”）后释放旧占位宽度，彻底杜绝数字漂移。
- **按需字体资源**：`font` / `headingFont` 支持 9 套字体栈（默认精选 `geist` / `noto-serif` / `plex-mono`），拉丁与 CJK 字距自动校准；核心包零捆绑字体二进制，宿主按需安装 `@fontsource/*`。
- **去 AI 味微排版与图标边界**：
  - 常规产品界面禁用装饰性中圆点（`•`）、按钮尾部箭头符号（`→`）与 UI 装饰 Emoji，靠间距、淡分隔线与统一矢量图标表达结构；
  - 字重默认使用 `400 / 500 / 600` 配合 3–4 级字阶与色彩对比度分层，禁止 `800–900` 重黑与默认 AI 紫蓝渐变（`ui optimize --fix` 自动收口至 `600 / font-semibold`）；
  - 高密管理后台、运维与临床控制中心坚持纯无衬线（代码/日志/金额列配等宽 `tabular-nums`）；`paper` 主题与长文展陈大标题保留衬线，正文与表单维持无衬线；
  - 全站严守单一矢量图标族：默认基线 **Lucide**，对外旗舰如需摆脱通用 AI 模板既视感可**整站切换 Phosphor / Tabler / 定制图标族**，严禁同页混用。
- **14 种 `UiLayout`（Vue）骨架**（切换 `pattern` 保留插槽状态，窄屏自动流式降级）：

| 骨架 `pattern` | 适用任务 | 空间结构 | 骨架 `pattern` | 适用任务 | 空间结构 |
| --- | --- | --- | --- | --- | --- |
| `sidebar` | 通用后台、资源管理 | 固定侧栏 + 连续工作面 | `split` | 登录、开户引导 | 单侧短表单 + 单侧视觉 |
| `topbar` | 轻量门户、客户入口 | 顶栏导航 + 宽幅内容 | `focused` | 二次验证、单项提交 | 窄幅居中单列最短路径 |
| `master-detail` | 工单、消息、审阅 | 常驻列表 + 右侧详情 | `conversation` | AI 助手、多轮客服 | 会话栏 + 限宽流 + 吸底输入 |
| `workbench` | 创作、代码/分析台 | 左资源 / 中主舞台 / 右属性 | `board` | 敏捷看板、状态流转 | 多列横向状态泳道 |
| `editorial` | 知识库、研究长文 | `65ch` 阅读列 + 章节目录 | `command-center` | 算力拓扑、运行监控 | 中央态势 + 遥测磁贴 + 事件流 |
| `bento` | 产品概览、能力矩阵 | 主焦点大卡 + 便当盒网格 | `showcase` | 品牌发布页、光学画廊 | 首屏舞台 + 规格转化收口 |
| `settings` | 账户与系统参数 | 分组二级导航 + 对齐表单 | `studio` | 音视频、多轨画布 | 中央画布 + 工具栏 + 时间轴 |

---

## 色彩四角色、几何与动效预算

### 1. 色彩与几何纪律

- **表面与对比度**：工作台用 `canvas → surface → raised → overlay` 中性表面与 `.ui-surface-block` 分区（拒绝卡片套卡片）；正文对比度 `>= 4.5:1`，控件边界 `>= 3:1`。
- **几何步进**：图标容器固定 `16 / 24 / 32 / 40px`；内嵌面板遵循同心圆角 `--ui-inner-radius: max(0px, calc(var(--ui-panel-radius) - var(--ui-inset)))`；数值与金额统一启用 `tabular-nums`。

| 颜色角色 | 令牌映射 | 约束边界 |
| --- | --- | --- |
| **中性底** | `canvas / surface / raised / soft / text / muted` | 承载 80%+ 工作面，明暗双模稳定可读 |
| **品牌与行动** | `accent / on-accent / accent-soft`（`palette`） | 仅用于主 CTA 与焦点指示，严禁铺满大卡片底色 |
| **结果与风险** | `info / success / warning / danger`（+ `soft`） | 配合明确文字传达状态，不随换肤改变风险含义 |
| **分类与身份** | `category-{blue,violet,teal,amber,rose,lime}-*` | 按稳定对象 ID 取色（`colorRecipes`），不用行索引取色 |

```vue
<UiPanel color="blue" title="资料归档">
  <UiAvatar name="OHLAO" color="blue" />
  <UiBadge color="blue">资料库</UiBadge>
  <UiProgress color="blue" label="同步进度" :value="72" />
  <UiBadge tone="success">已就绪</UiBadge>
</UiPanel>
```

### 2. 合成器动效预算

| 交互场景 | 代表实现 | 时长与性能红线 |
| --- | --- | --- |
| 直接按压与开关 | `UiButton`, `UiSwitch`, `:focus-visible` | `fast`（`120ms`）；禁用 `transition: all`，严禁引发布局抖动 |
| 浮层与抽屉进出 | `UiDialog`, `UiDrawer`, `UiMorphPopover` | 进入 `200–240ms` / 退出 `120ms`；`Esc` 逐层关闭并归还焦点 |
| 共享导航与换肤 | `UiTabs`（双弹簧胶囊）, `withThemeTransition` | 仅动画 `transform` / `opacity`；换肤联动安全 `View Transition` |
| 异步、撤销与流式 | `UiToastProvider`, `UiAsyncState`, `UiTaskLog` | 可撤销 Toast 悬停暂停倒计时；离屏/后台/`prefers-reduced-motion` 下 `0` 空转 |

---

## 吸收来源与合规边界

- **结构与无障碍基线**：参考 [Atlassian Color Roles](https://atlassian.design/foundations/color/)、[Radix Colors](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)、[WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)、[Linear](https://linear.app/now/behind-the-latest-design-refresh) 与 [Apple Materials](https://developer.apple.com/design/human-interface-guidelines/materials)，全部以自有组件与 CSS 独立实现。
- **2026 静奢工作台与高阶微工艺吸收（MIT / Apache-2.0）**：吸收 `emilkowalski/skills` 与 `pbakaus/impeccable`（`/polish`、`/quieter`、`/bolder`、零布局抖动与单主按钮纪律）、`midday-ai/midday` 与 `dubinc/dub`（95% 纯净中性画布 + `1px` 发丝边界 + 侧栏面包屑工作台 + `UiStatCard` 发丝 KPI 条与渐变微图 `sparkline`）、`barvian/number-flow`（`UiSlotCounter` 原生 `Intl.NumberFormat` 货币/紧凑格式滚轮）、`bklit`（`UiSparkAreaChart` 虚线微网格与焦点光晕）、`hiaaryan/sileo`（`UiToastProvider` 弹簧入场与顶缘微高光）、`family-drawer`（`@ai-design-system/effects` `observeFluidHeight` 平滑变高抽屉）、`soundcn`（`createTactileSoundController` 零音频文件 Web Audio 微声效）、`lochie/torph` 与 `web-haptics`（`computeMorphTextTokens` / 双端 `UiMorphText` + `triggerHaptic` 触觉震动）、`vercel/streamdown` 与 `vercel-labs/json-render`（`@ai-design-system/stream` `repairStreamingMarkdown` / `splitStreamingMarkdownBlocks` / `validateGenerativeUiSpec` + 双端 `UiGenerativeView`）、**Three.js WebGPU/TSL + TresJS/R3F + Blender 管线桥接**（`@ai-design-system/effects` `STUDIO_3D_LIGHTING_PRESETS` / `BLENDER_EXPORT_PROFILES` / `STUDIO_3D_QA_GATES` / `resolveStudio3DSceneConfig` / `validateStudio3DMetrics` / `detectWebGpuSupport`），以及 CSS Borders L4 渐进超椭圆圆角 `@supports (corner-shape: squircle)` 与 4 阶光学层级阴影（`--ui-shadow-optical-{sm,md,lg}` / `--ui-rim-top`），全部自研无冗余第三方依赖。
- **开源许可红线**：MIT 改编署名保留于 `THIRD_PARTY_NOTICES.md`（如 [Magic UI](https://magicui.design/)、[0kzh/glisse](https://github.com/0kzh/glisse)、[Shadcn Admin](https://github.com/satnaing/shadcn-admin)）；附带 Commons Clause 或商业付费限制的外部库仅作交互机制参考，严禁拷入源码。详见 [design-absorption.md](docs/design-absorption.md) 与 [verification.md](docs/verification.md)。
